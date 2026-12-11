import { useState, useEffect } from 'react';
import {
  enTexteAAAAMMJJ,
  bornesDuMois,
  bornesDeLaSemaine,
  enFrancais,
  enFrancaisMois,
} from '../outils/dates.js';
import { MOTIFS } from '../outils/motifs.js';
import { imprimerZone } from '../outils/impression.js';

const RecapMois = ({ connexion, surSessionExpiree }) => {
  const [ouvriers, setOuvriers] = useState([]);
  const [mois, setMois] = useState(enTexteAAAAMMJJ(new Date()).slice(0, 7));
  const [periode, setPeriode] = useState('mois');
  const [semaine, setSemaine] = useState(enTexteAAAAMMJJ(new Date()));
  const [ouvrierChoisi, setOuvrierChoisi] = useState('');
  const [journees, setJournees] = useState([]);
  const [absences, setAbsences] = useState([]);

  useEffect(() => {
    const chargerOuvriers = async () => {
      try {
        const reponse = await fetch('/api/personnes', {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        const personnes = await reponse.json();
        setOuvriers(
          personnes.filter((personne) => {
            return personne.role === 'ouvrier';
          }),
        );
      } catch {
        setOuvriers([]);
      }
    };
    chargerOuvriers();
  }, [connexion, surSessionExpiree]);

  // Les dates de la période choisie (mois ou semaine)
  const { debut, fin } =
    periode === 'mois' ? bornesDuMois(mois) : bornesDeLaSemaine(semaine);

  useEffect(() => {
    if (ouvrierChoisi === '') {
      return;
    }
    const chargerRecap = async () => {
      const entetes = { Authorization: `Bearer ${connexion.jeton}` };
      try {
        const reponseJournees = await fetch(
          `/api/personnes/${ouvrierChoisi}/journees?debut=${debut}&fin=${fin}`,
          { headers: entetes },
        );
        if (reponseJournees.status === 401) {
          surSessionExpiree();
          return;
        }
        setJournees(await reponseJournees.json());

        const reponseAbsences = await fetch(
          `/api/absences?debut=${debut}&fin=${fin}`,
          { headers: entetes },
        );
        const toutesLesAbsences = await reponseAbsences.json();
        setAbsences(
          toutesLesAbsences.filter((absence) => {
            return absence.personne_id === Number(ouvrierChoisi);
          }),
        );
      } catch {
        setJournees([]);
        setAbsences([]);
      }
    };
    chargerRecap();
  }, [connexion, debut, fin, ouvrierChoisi, surSessionExpiree]);

  // 1. Les jours à afficher : jours travaillés + jours d'absence, sans doublon, dans l'ordre
  const jours = [
    ...new Set([
      ...journees.map((journee) => {
        return journee.jour;
      }),
      ...absences.map((absence) => {
        return absence.jour;
      }),
    ]),
  ].sort();

  // 2. Les totaux du mois
  const totalHeures = journees.reduce((total, journee) => {
    const heuresDuJour = journee.lignes.reduce((sousTotal, ligne) => {
      return sousTotal + Number(ligne.heures);
    }, 0);
    return total + heuresDuJour;
  }, 0);
  const totalRoute = journees.reduce((total, journee) => {
    return total + Number(journee.route);
  }, 0);
  const nbRepas = journees.filter((journee) => {
    return journee.repas === true;
  }).length;

  // Le texte de la période, pour le titre : « octobre 2026 » ou « semaine du lundi 19 octobre au vendredi 23 octobre »
  const libellePeriode =
    periode === 'mois'
      ? enFrancaisMois(mois)
      : `semaine du ${enFrancais(debut)} au ${enFrancais(fin)}`;

  // Nombre → texte à la française pour Excel : 7.5 devient « 7,5 »
  const enNombreFrancais = (nombre) => {
    return String(nombre).replace('.', ',');
  };

  // Protège une cellule du CSV (faille 2 de l'audit) :
  // - un texte qui commence par = + - @ (ou une tabulation) serait lu comme une FORMULE par Excel :
  //   on ajoute une apostrophe devant, pour qu'il reste du texte ;
  // - la cellule est mise entre guillemets, et les guillemets à l'intérieur sont doublés :
  //   un ; ou un retour à la ligne dans un nom ne casse plus le tableau.
  const protegerCellule = (valeur) => {
    const texte = String(valeur);
    const sansFormule = /^[=+\-@\t\r]/.test(texte) ? `'${texte}` : texte;
    return `"${sansFormule.replaceAll('"', '""')}"`;
  };

  // Construit le texte du fichier CSV : une ligne par jour, puis la ligne Total.
  const construireCsv = () => {
    const lignes = ['Jour;Heures;Détail;Route;Repas;Absence'];

    jours.forEach((jour) => {
      const journee = journees.find((element) => {
        return element.jour === jour;
      });
      const absencesDuJour = absences.filter((absence) => {
        return absence.jour === jour;
      });

      const heuresDuJour =
        journee === undefined
          ? 0
          : journee.lignes.reduce((total, ligne) => {
              return total + Number(ligne.heures);
            }, 0);
      const detail =
        journee === undefined
          ? ''
          : journee.lignes
              .map((ligne) => {
                return `${ligne.chantier} – ${ligne.tache} ${enNombreFrancais(Number(ligne.heures))} h`;
              })
              .join(' / ')
              .replaceAll(';', ',');
      const route =
        journee === undefined ? '' : enNombreFrancais(Number(journee.route));
      const repas = journee !== undefined && journee.repas ? 'Oui' : '';
      const absence = absencesDuJour
        .map((element) => {
          const moment =
            element.demi_journee === 'matin' ? 'Matin' : 'Après-midi';
          return `${moment} : ${MOTIFS[element.motif]}`;
        })
        .join(' / ');

      const [annee, numeroMois, numeroJour] = jour.split('-');
      const date = `${numeroJour}/${numeroMois}/${annee}`;

      lignes.push(
        [date, enNombreFrancais(heuresDuJour), detail, route, repas, absence]
          .map(protegerCellule)
          .join(';'),
      );
    });

    lignes.push(
      [
        'Total',
        enNombreFrancais(totalHeures),
        '',
        enNombreFrancais(totalRoute),
        nbRepas,
        '',
      ]
        .map(protegerCellule)
        .join(';'),
    );

    return lignes.join('\r\n');
  };

  // Crée le fichier CSV dans le navigateur et le télécharge.
  const telechargerCsv = () => {
    const contenu = '\uFEFF' + construireCsv();
    const paquet = new Blob([contenu], { type: 'text/csv;charset=utf-8' });
    const adresse = URL.createObjectURL(paquet);

    const lien = document.createElement('a');
    lien.href = adresse;
    lien.download =
      periode === 'mois' ? `recap-${mois}.csv` : `recap-semaine-${debut}.csv`;
    lien.click();

    URL.revokeObjectURL(adresse);
  };

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Récapitulatif des heures</h2>
      <div className="mt-2 flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm">
          Période
          <select
            className="select select-sm"
            value={periode}
            onChange={(evenement) => {
              setPeriode(evenement.target.value);
            }}
          >
            <option value="mois">Mois</option>
            <option value="semaine">Semaine</option>
          </select>
        </label>
        {periode === 'mois' ? (
          <label className="flex flex-col text-sm">
            Mois
            <input
              type="month"
              className="input input-sm"
              value={mois}
              onChange={(evenement) => {
                setMois(evenement.target.value);
              }}
            />
          </label>
        ) : (
          <label className="flex flex-col text-sm">
            Un jour de la semaine
            <input
              type="date"
              className="input input-sm"
              value={semaine}
              onChange={(evenement) => {
                setSemaine(evenement.target.value);
              }}
            />
          </label>
        )}
        <label className="flex flex-col text-sm">
          Ouvrier
          <select
            className="select select-sm"
            value={ouvrierChoisi}
            onChange={(evenement) => {
              setOuvrierChoisi(evenement.target.value);
            }}
          >
            <option value="">Choisir un ouvrier</option>
            {ouvriers.map((ouvrier) => {
              return (
                <option key={ouvrier.id} value={ouvrier.id}>
                  {ouvrier.prenom}
                  {ouvrier.actif ? '' : ' (retiré)'}
                </option>
              );
            })}
          </select>
        </label>
        {ouvrierChoisi !== '' && jours.length > 0 && (
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              imprimerZone('recapitulatif');
            }}
          >
            Imprimer
          </button>
        )}
        {ouvrierChoisi !== '' && jours.length > 0 && (
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => {
              telechargerCsv();
            }}
          >
            Télécharger (CSV)
          </button>
        )}
      </div>

      {ouvrierChoisi !== '' && (
        <div id="recapitulatif" className="mt-4">
          <h3 className="text-lg font-semibold">
            Récapitulatif de{' '}
            {
              ouvriers.find((ouvrier) => {
                return ouvrier.id === Number(ouvrierChoisi);
              })?.prenom
            }{' '}
            — {libellePeriode}
          </h3>
          {jours.length === 0 ? (
            <p className="text-sm opacity-70">Rien de saisi ce mois-ci.</p>
          ) : (
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Jour</th>
                  <th>Chantier, tâche et heures</th>
                  <th>Route</th>
                  <th>Repas</th>
                  <th>Absence</th>
                </tr>
              </thead>
              <tbody>
                {jours.map((jour) => {
                  const journee = journees.find((element) => {
                    return element.jour === jour;
                  });
                  const absencesDuJour = absences.filter((absence) => {
                    return absence.jour === jour;
                  });
                  return (
                    <tr key={jour}>
                      <td className="whitespace-nowrap">{enFrancais(jour)}</td>
                      <td>
                        {journee !== undefined &&
                          journee.lignes.map((ligne) => {
                            return (
                              <div key={ligne.id}>
                                {ligne.chantier} – {ligne.tache} :{' '}
                                {Number(ligne.heures).toLocaleString('fr-FR')} h
                                {ligne.commentaire !== null &&
                                  ` (${ligne.commentaire})`}
                              </div>
                            );
                          })}
                      </td>
                      <td>
                        {journee !== undefined &&
                          `${Number(journee.route).toLocaleString('fr-FR')} h`}
                      </td>
                      <td>
                        {journee !== undefined && journee.repas ? 'Oui' : ''}
                      </td>
                      <td>
                        {absencesDuJour.map((absence) => {
                          return (
                            <div key={absence.id}>
                              {absence.demi_journee === 'matin'
                                ? 'Matin'
                                : 'Après-midi'}{' '}
                              : {MOTIFS[absence.motif]}
                            </div>
                          );
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th>Total</th>
                  <th>{totalHeures.toLocaleString('fr-FR')} h</th>
                  <th>{totalRoute.toLocaleString('fr-FR')} h</th>
                  <th>{nbRepas} repas</th>
                  <th></th>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      )}
    </section>
  );
};

export default RecapMois;

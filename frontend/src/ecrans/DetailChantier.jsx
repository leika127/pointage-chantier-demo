import { useState, useEffect } from 'react';
import {
  enTexteAAAAMMJJ,
  bornesDuMois,
  bornesDeLaSemaine,
  enFrancais,
  enFrancaisMois,
} from '../outils/dates.js';
import { imprimerZone } from '../outils/impression.js';

const DetailChantier = ({ connexion, surSessionExpiree }) => {
  const [chantiers, setChantiers] = useState([]);
  const [chantierChoisi, setChantierChoisi] = useState('');
  const [detail, setDetail] = useState(null);
  const [periode, setPeriode] = useState('tout');
  const [mois, setMois] = useState(enTexteAAAAMMJJ(new Date()).slice(0, 7));
  const [semaine, setSemaine] = useState(enTexteAAAAMMJJ(new Date()));

  // Les dates de la période choisie. « Depuis le début » : pas de dates (null)
  const calculerBornes = () => {
    if (periode === 'mois') {
      return bornesDuMois(mois);
    }
    if (periode === 'semaine') {
      return bornesDeLaSemaine(semaine);
    }
    return { debut: null, fin: null };
  };
  const { debut, fin } = calculerBornes();

  // Le texte de la période, pour le titre imprimé
  const calculerLibelle = () => {
    if (periode === 'mois') {
      return enFrancaisMois(mois);
    }
    if (periode === 'semaine') {
      return `semaine du ${enFrancais(debut)} au ${enFrancais(fin)}`;
    }
    return 'depuis le début';
  };
  const libellePeriode = calculerLibelle();

  useEffect(() => {
    const chargerChantiers = async () => {
      try {
        const reponse = await fetch('/api/chantiers', {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        setChantiers(await reponse.json());
      } catch {
        setChantiers([]);
      }
    };
    chargerChantiers();
  }, [connexion, surSessionExpiree]);

  // Charge le détail du chantier choisi, sur la période choisie
  useEffect(() => {
    if (chantierChoisi === '') {
      return;
    }
    const chargerDetail = async () => {
      // « Depuis le début » : pas de dates dans l'adresse
      const adresse =
        debut === null
          ? `/api/chantiers/${chantierChoisi}/detail`
          : `/api/chantiers/${chantierChoisi}/detail?debut=${debut}&fin=${fin}`;
      try {
        const reponse = await fetch(adresse, {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        if (reponse.ok === false) {
          setDetail(null);
          return;
        }
        setDetail(await reponse.json());
      } catch {
        setDetail(null);
      }
    };
    chargerDetail();
  }, [connexion, chantierChoisi, debut, fin, surSessionExpiree]);

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Détail d’un chantier</h2>
      <select
        className="select select-sm mt-2"
        value={chantierChoisi}
        onChange={(evenement) => {
          setChantierChoisi(evenement.target.value);
        }}
      >
        <option value="">Choisir un chantier</option>
        {chantiers.map((chantier) => {
          return (
            <option key={chantier.id} value={chantier.id}>
              {chantier.nom}
            </option>
          );
        })}
      </select>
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
            <option value="tout">Depuis le début</option>
            <option value="mois">Mois</option>
            <option value="semaine">Semaine</option>
          </select>
        </label>
        {periode === 'mois' && (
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
        )}
        {periode === 'semaine' && (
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
        {chantierChoisi !== '' && detail !== null && (
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              imprimerZone('detail-chantier');
            }}
          >
            Imprimer
          </button>
        )}
      </div>
      {chantierChoisi !== '' && detail !== null && (
        <div id="detail-chantier" className="mt-4">
          <h3 className="text-lg font-semibold">
            Chantier {detail.chantier.nom} — {libellePeriode}
          </h3>
          <p className="font-semibold">
            Total : {detail.total_heures.toLocaleString('fr-FR')} h
          </p>
          <div className="mt-2 flex flex-wrap gap-8">
            <table className="table table-sm w-auto">
              <thead>
                <tr>
                  <th>Tâche</th>
                  <th className="text-right">Heures</th>
                </tr>
              </thead>
              <tbody>
                {detail.par_tache.map((ligne) => {
                  return (
                    <tr key={ligne.tache}>
                      <td>{ligne.tache}</td>
                      <td className="text-right">
                        {ligne.heures.toLocaleString('fr-FR')} h
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <table className="table table-sm w-auto">
              <thead>
                <tr>
                  <th>Ouvrier</th>
                  <th className="text-right">Heures</th>
                </tr>
              </thead>
              <tbody>
                {detail.par_personne.map((ligne) => {
                  return (
                    <tr key={ligne.prenom}>
                      <td>{ligne.prenom}</td>
                      <td className="text-right">
                        {ligne.heures.toLocaleString('fr-FR')} h
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};

export default DetailChantier;

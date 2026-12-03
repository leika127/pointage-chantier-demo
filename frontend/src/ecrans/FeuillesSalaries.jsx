import { useState, useEffect } from 'react';
import { enFrancais } from '../outils/dates.js';

const FeuillesSalaries = ({
  connexion,
  jours,
  debut,
  fin,
  surSessionExpiree,
}) => {
  const [equipe, setEquipe] = useState([]);
  const [salarieId, setSalarieId] = useState('');
  const [journees, setJournees] = useState([]);

  useEffect(() => {
    const chargerEquipe = async () => {
      try {
        const reponse = await fetch('/api/personnes', {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        const donnees = await reponse.json();
        const salaries = donnees.filter((personne) => {
          return personne.actif === true && personne.role !== 'secretaire';
        });
        setEquipe(salaries);
      } catch {
        setEquipe([]);
      }
    };
    chargerEquipe();
  }, [connexion, surSessionExpiree]);

  useEffect(() => {
    if (salarieId === '') {
      return;
    }
    const chargerJournees = async () => {
      try {
        const adresse = `/api/personnes/${salarieId}/journees?debut=${debut}&fin=${fin}`;
        const reponse = await fetch(adresse, {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        setJournees(await reponse.json());
      } catch {
        setJournees([]);
      }
    };
    chargerJournees();
  }, [connexion, salarieId, debut, fin, surSessionExpiree]);

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Feuilles par salarié</h2>
      <select
        className="select select-bordered mt-2"
        value={salarieId}
        onChange={(evenement) => {
          setSalarieId(evenement.target.value);
        }}
      >
        <option value="">Choisir un salarié</option>
        {equipe.map((personne) => {
          return (
            <option key={personne.id} value={personne.id}>
              {personne.prenom}
            </option>
          );
        })}
      </select>
      {salarieId !== '' && (
        <table className="table mt-4">
          <thead>
            <tr>
              <th>Jour</th>
              <th>Lignes de travail</th>
              <th className="text-right">Route</th>
              <th className="text-center">Repas</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {jours.map((jour) => {
              const journee = journees.find((uneJournee) => {
                return uneJournee.jour === jour;
              });
              const lignes = journee === undefined ? [] : journee.lignes;
              const total = lignes.reduce((somme, ligne) => {
                return somme + Number(ligne.heures);
              }, 0);
              return (
                <tr key={jour}>
                  <td className="font-semibold first-letter:uppercase">
                    {enFrancais(jour)}
                  </td>
                  <td>
                    {lignes.length === 0
                      ? '—'
                      : lignes.map((ligne) => {
                          return (
                            <p key={ligne.id}>
                              {ligne.chantier} — {ligne.tache} —{' '}
                              {Number(ligne.heures).toLocaleString('fr-FR')} h
                            </p>
                          );
                        })}
                  </td>
                  <td className="text-right">
                    {journee === undefined
                      ? '—'
                      : `${Number(journee.route).toLocaleString('fr-FR')} h`}
                  </td>
                  <td className="text-center">
                    {journee !== undefined && journee.repas ? '✓' : '—'}
                  </td>
                  <td className="text-right font-semibold">
                    {total.toLocaleString('fr-FR')} h
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
};

export default FeuillesSalaries;

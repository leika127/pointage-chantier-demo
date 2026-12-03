import { useState, useEffect } from 'react';
import { enFrancais } from '../outils/dates.js';
import { MOTIFS } from '../outils/motifs.js';

const Absences = ({ connexion, jours, debut, fin, surSessionExpiree }) => {
  const [equipe, setEquipe] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [rechargement, setRechargement] = useState(0);

  useEffect(() => {
    const charger = async () => {
      try {
        const enTetes = { Authorization: `Bearer ${connexion.jeton}` };
        const reponseEquipe = await fetch('/api/personnes', {
          headers: enTetes,
        });
        const reponseAbsences = await fetch(
          `/api/absences?debut=${debut}&fin=${fin}`,
          { headers: enTetes },
        );
        if (reponseEquipe.status === 401 || reponseAbsences.status === 401) {
          surSessionExpiree();
          return;
        }
        const donneesEquipe = await reponseEquipe.json();
        setEquipe(
          donneesEquipe.filter((personne) => {
            return personne.actif === true && personne.role !== 'secretaire';
          }),
        );
        setAbsences(await reponseAbsences.json());
      } catch {
        setAbsences([]);
      }
    };
    charger();
  }, [connexion, debut, fin, rechargement, surSessionExpiree]);

  const trouverAbsence = (personneId, jour, demiJournee) => {
    return absences.find((absence) => {
      return (
        absence.personne_id === personneId &&
        absence.jour === jour &&
        absence.demi_journee === demiJournee
      );
    });
  };

  const changerAbsence = async (personneId, jour, demiJournee, motif) => {
    try {
      const reponse = await fetch('/api/absences', {
        method: motif === '' ? 'DELETE' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({
          personne_id: personneId,
          jour: jour,
          demi_journee: demiJournee,
          motif: motif,
        }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      setRechargement(rechargement + 1);
    } catch {
      setRechargement(rechargement + 1);
    }
  };

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Présences et absences</h2>
      <div className="overflow-x-auto">
        <table className="table table-sm mt-2">
          <thead>
            <tr>
              <th rowSpan={2}>Salarié</th>
              {jours.map((jour) => {
                return (
                  <th
                    key={jour}
                    colSpan={2}
                    className="text-center first-letter:uppercase"
                  >
                    {enFrancais(jour)}
                  </th>
                );
              })}
            </tr>
            <tr>
              {jours.map((jour) => {
                return [
                  <th key={`${jour}-matin`} className="text-center">
                    Matin
                  </th>,
                  <th key={`${jour}-apres_midi`} className="text-center">
                    Après-midi
                  </th>,
                ];
              })}
            </tr>
          </thead>
          <tbody>
            {equipe.map((personne) => {
              return (
                <tr key={personne.id}>
                  <td className="font-semibold">{personne.prenom}</td>
                  {jours.map((jour) => {
                    return ['matin', 'apres_midi'].map((demiJournee) => {
                      const absence = trouverAbsence(
                        personne.id,
                        jour,
                        demiJournee,
                      );
                      return (
                        <td
                          key={`${jour}-${demiJournee}`}
                          className="text-center"
                        >
                          <select
                            className={`select select-xs w-32 ${absence === undefined ? '' : 'text-error'}`}
                            value={absence === undefined ? '' : absence.motif}
                            onChange={(evenement) => {
                              changerAbsence(
                                personne.id,
                                jour,
                                demiJournee,
                                evenement.target.value,
                              );
                            }}
                          >
                            <option value="">Présent</option>
                            {Object.entries(MOTIFS).map(([code, texte]) => {
                              return (
                                <option key={code} value={code}>
                                  {texte}
                                </option>
                              );
                            })}
                          </select>
                        </td>
                      );
                    });
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default Absences;

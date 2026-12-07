import { useState, useEffect } from 'react';
import { joursDeLaSemaine, enFrancais } from '../outils/dates.js';
import MonJour from './MonJour.jsx';
import DetailChantier from './DetailChantier.jsx';
import RecapMois from './RecapMois.jsx';
import Chargement from '../composants/Chargement.jsx';

const MaSemaine = ({ connexion, surDeconnexion, surSessionExpiree }) => {
  const [journees, setJournees] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [jourChoisi, setJourChoisi] = useState(null);
  const [rechargement, setRechargement] = useState(0);
  const [decalageSemaines, setDecalageSemaines] = useState(0);
  const [voirHeuresEquipe, setVoirHeuresEquipe] = useState(false);

  // 0 = cette semaine, -1 = la semaine précédente, -2 = celle d'avant…
  const aujourdhui = new Date();
  const dateDeLaSemaine = new Date(
    aujourdhui.getFullYear(),
    aujourdhui.getMonth(),
    aujourdhui.getDate() + decalageSemaines * 7,
  );
  const jours = joursDeLaSemaine(dateDeLaSemaine);
  const debut = jours[0];
  const fin = jours[4];

  useEffect(() => {
    const chargerJournees = async () => {
      try {
        const adresse = `/api/personnes/${connexion.personne.id}/journees?debut=${debut}&fin=${fin}`;
        const reponse = await fetch(adresse, {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        if (reponse.ok === false) {
          throw new Error('Réponse du serveur en erreur');
        }
        const donnees = await reponse.json();
        setJournees(donnees);
      } catch {
        setErreur(true);
      } finally {
        setChargement(false);
      }
    };
    chargerJournees();
  }, [connexion, debut, fin, rechargement, surSessionExpiree]);

  const changerDeSemaine = (nouveauDecalage) => {
    setChargement(true);
    setErreur(false);
    setDecalageSemaines(nouveauDecalage);
  };

  const totalDuJour = (jour) => {
    const journee = journees.find((uneJournee) => {
      return uneJournee.jour === jour;
    });
    if (journee === undefined) {
      return null;
    }
    return journee.lignes.reduce((total, ligne) => {
      return total + Number(ligne.heures);
    }, 0);
  };

  const afficherContenu = () => {
    if (chargement) {
      return <Chargement />;
    }
    if (erreur) {
      return (
        <p className="mt-4 text-error">
          Impossible de charger votre semaine. Vérifiez votre connexion, puis
          rechargez la page.
        </p>
      );
    }
    return (
      <>
        <p className="mt-2 text-base-content/70">
          Semaine du {enFrancais(debut)} au {enFrancais(fin)}
        </p>
        <ul className="mt-4 flex flex-col gap-2">
          {jours.map((jour) => {
            const total = totalDuJour(jour);
            return (
              <li key={jour}>
                <button
                  type="button"
                  className="w-full flex justify-between items-center p-3 rounded-box bg-base-200 text-left"
                  onClick={() => {
                    setJourChoisi(jour);
                  }}
                >
                  <span className="font-semibold first-letter:uppercase">
                    {enFrancais(jour)}
                  </span>
                  <span>
                    {total === null
                      ? 'Pas encore rempli'
                      : `${total.toLocaleString('fr-FR')} h`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </>
    );
  };

  if (jourChoisi !== null) {
    const journeeChoisie = journees.find((uneJournee) => {
      return uneJournee.jour === jourChoisi;
    });
    return (
      <MonJour
        jour={jourChoisi}
        journee={journeeChoisie}
        connexion={connexion}
        surSessionExpiree={surSessionExpiree}
        surModification={() => {
          setRechargement(rechargement + 1);
        }}
        surRetour={() => {
          setJourChoisi(null);
        }}
      />
    );
  }

  // Écran « Heures de l'équipe » (seulement si la secrétaire a coché la case)
  if (voirHeuresEquipe === true) {
    return (
      <main className="p-4">
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => {
            setVoirHeuresEquipe(false);
          }}
        >
          ← Ma semaine
        </button>
        <DetailChantier
          connexion={connexion}
          surSessionExpiree={surSessionExpiree}
        />
        <RecapMois
          connexion={connexion}
          surSessionExpiree={surSessionExpiree}
        />
      </main>
    );
  }

  return (
    <main className="p-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          Bonjour {connexion.personne.prenom} !
        </h1>
        <div className="flex gap-2">
          {connexion.personne.voit_heures === true && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setVoirHeuresEquipe(true);
              }}
            >
              Heures de l'équipe
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              surDeconnexion();
            }}
          >
            Se déconnecter
          </button>
        </div>
      </div>

      <div className="flex justify-between items-center gap-2 mt-4">
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => {
            changerDeSemaine(decalageSemaines - 1);
          }}
        >
          ← Semaine précédente
        </button>
        {decalageSemaines !== 0 && (
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => {
              changerDeSemaine(0);
            }}
          >
            Cette semaine
          </button>
        )}
        <button
          type="button"
          className="btn btn-sm"
          disabled={decalageSemaines >= 0}
          onClick={() => {
            changerDeSemaine(decalageSemaines + 1);
          }}
        >
          Semaine suivante →
        </button>
      </div>

      {afficherContenu()}
    </main>
  );
};

export default MaSemaine;

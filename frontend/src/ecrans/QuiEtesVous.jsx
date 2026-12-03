import { useState, useEffect } from 'react';
import Chargement from '../composants/Chargement.jsx';
import FondLogo from '../composants/FondLogo.jsx';

const QuiEtesVous = ({ surChoix }) => {
  const [personnes, setPersonnes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    const chargerPersonnes = async () => {
      try {
        const reponse = await fetch('/api/connexion/personnes');
        if (reponse.ok === false) {
          throw new Error('Réponse du serveur en erreur');
        }
        const donnees = await reponse.json();
        setPersonnes(donnees);
      } catch {
        setErreur(true);
      } finally {
        setChargement(false);
      }
    };
    chargerPersonnes();
  }, []);

  const afficherContenu = () => {
    if (chargement) {
      return <Chargement />;
    }
    if (erreur) {
      return (
        <p className="mt-4 text-error">
          Impossible de charger la liste. Vérifiez votre connexion, puis
          rechargez la page.
        </p>
      );
    }
    if (personnes.length === 0) {
      return (
        <p className="mt-4">
          Aucun salarié pour le moment. Le secrétariat doit d’abord ajouter
          l’équipe.
        </p>
      );
    }
    return (
      <div className="flex flex-col gap-3 mt-4">
        {personnes.map((personne) => {
          return (
            <button
              key={personne.id}
              type="button"
              className="btn btn-lg btn-block max-w-sm justify-start border border-base-300 bg-transparent hover:bg-base-200/50"
              onClick={() => {
                surChoix(personne);
              }}
            >
              {personne.prenom}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <main className="p-4">
      <FondLogo>
        <h1 className="text-2xl font-bold">Qui êtes-vous ?</h1>
        <p>Touchez votre prénom pour remplir votre feuille d’heures.</p>

        {afficherContenu()}
      </FondLogo>
    </main>
  );
};

export default QuiEtesVous;

import { useState } from 'react';
import QuiEtesVous from './ecrans/QuiEtesVous.jsx';
import TapezVotreCode from './ecrans/TapezVotreCode.jsx';
import MaSemaine from './ecrans/MaSemaine.jsx';
import Secretariat from './ecrans/Secretariat.jsx';
import ChoisirCode from './ecrans/ChoisirCode.jsx';
import NouveauCodeParLien from './ecrans/NouveauCodeParLien.jsx';
import logo from './assets/logo-demo.svg';

// Relit la connexion gardée dans le navigateur (après un rechargement de la page).
const lireConnexionEnregistree = () => {
  try {
    const texte = localStorage.getItem('connexion');
    if (texte === null) {
      return null;
    }
    return JSON.parse(texte);
  } catch {
    return null;
  }
};

// Lit le jeton du lien « Code oublié ? » (…/?jeton=…), puis l'efface de la barre d'adresse.
// Renvoie null s'il n'y a pas de jeton.
const lireJetonDuLien = () => {
  const parametres = new URLSearchParams(window.location.search);
  const jeton = parametres.get('jeton');
  if (jeton !== null) {
    window.history.replaceState(null, '', window.location.pathname);
  }
  return jeton;
};

const App = () => {
  const [personneChoisie, setPersonneChoisie] = useState(null);
  const [connexion, setConnexion] = useState(lireConnexionEnregistree);
  const [messageSession, setMessageSession] = useState('');
  const [jetonLien, setJetonLien] = useState(lireJetonDuLien);

  const choisirPersonne = (personne) => {
    setPersonneChoisie(personne);
  };

  const revenirALaListe = () => {
    setPersonneChoisie(null);
    setMessageSession('');
  };

  const enregistrerConnexion = (donnees) => {
    try {
      localStorage.setItem('connexion', JSON.stringify(donnees));
    } catch {
      // Si le navigateur refuse, l'app marche quand même (sans mémoire).
    }
    setMessageSession('');
    setConnexion(donnees);
  };

  const codeChoisi = () => {
    const nouvelleConnexion = {
      ...connexion,
      personne: { ...connexion.personne, code_provisoire: false },
    };
    enregistrerConnexion(nouvelleConnexion);
  };

  const oublierConnexion = () => {
    try {
      localStorage.removeItem('connexion');
    } catch {
      // Rien à faire.
    }
  };

  const seDeconnecter = () => {
    oublierConnexion();
    setConnexion(null);
    setPersonneChoisie(null);
  };

  const sessionExpiree = () => {
    const personne = connexion.personne;
    oublierConnexion();
    setConnexion(null);
    setPersonneChoisie({ id: personne.id, prenom: personne.prenom });
    setMessageSession('Votre session a expiré. Reconnectez-vous.');
  };

  const afficherEcran = () => {
    // Ouvert par le lien de l'e-mail « Code oublié ? » : écran du nouveau code
    if (jetonLien !== null) {
      return (
        <NouveauCodeParLien
          jeton={jetonLien}
          surTermine={() => {
            setJetonLien(null);
          }}
        />
      );
    }
    if (connexion !== null) {
      if (connexion.personne.code_provisoire === true) {
        return (
          <ChoisirCode
            connexion={connexion}
            surCodeChoisi={codeChoisi}
            surSessionExpiree={sessionExpiree}
          />
        );
      }
      const role = connexion.personne.role;
      if (role === 'secretaire') {
        return (
          <Secretariat
            connexion={connexion}
            surDeconnexion={seDeconnecter}
            surSessionExpiree={sessionExpiree}
          />
        );
      }
      return (
        <MaSemaine
          connexion={connexion}
          surDeconnexion={seDeconnecter}
          surSessionExpiree={sessionExpiree}
        />
      );
    }
    if (personneChoisie === null) {
      return <QuiEtesVous surChoix={choisirPersonne} />;
    }
    return (
      <TapezVotreCode
        personne={personneChoisie}
        surRetour={revenirALaListe}
        surConnexion={enregistrerConnexion}
        messageDepart={messageSession}
      />
    );
  };

  return (
    <>
      <header className="flex items-center gap-3 border-b-4 border-primary bg-base-100 px-4 py-2">
        <img src={logo} alt="Peinture Démo" className="h-14 w-auto" />
        <p className="text-lg font-bold">Pointage chantier</p>
      </header>
      {afficherEcran()}
    </>
  );
};

export default App;

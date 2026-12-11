import { useState } from 'react';
import FondLogo from '../composants/FondLogo.jsx';

const TapezVotreCode = ({
  personne,
  surRetour,
  surConnexion,
  messageDepart,
}) => {
  const [code, setCode] = useState('');
  const [messageErreur, setMessageErreur] = useState(messageDepart);
  const [messageInfo, setMessageInfo] = useState('');

  const envoyerCode = async (evenement) => {
    evenement.preventDefault();
    setMessageErreur('');
    try {
      const reponse = await fetch('/api/connexion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personne_id: personne.id, code: code }),
      });
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setMessageErreur(donnees.erreur);
        setCode('');
        return;
      }
      surConnexion(donnees);
    } catch {
      setMessageErreur('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  // « Code oublié ? » : demande l'envoi d'un lien par e-mail
  const demanderLien = async () => {
    setMessageErreur('');
    setMessageInfo('');
    try {
      const reponse = await fetch('/api/connexion/code-oublie', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personne_id: personne.id }),
      });
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setMessageErreur(donnees.erreur);
        return;
      }
      setMessageInfo(
        `${donnees.message} Si vous n’avez pas d’e-mail enregistré, demandez un nouveau code à la secrétaire.`,
      );
    } catch {
      setMessageErreur('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  return (
    <main className="p-4">
      <FondLogo>
        <h1 className="text-2xl font-bold">Bonjour {personne.prenom} !</h1>
        <p>Tapez votre code à 4 chiffres.</p>

        <form onSubmit={envoyerCode}>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoComplete="off"
            className="input input-bordered input-lg w-full mt-4 text-center tracking-[0.5em]"
            value={code}
            onChange={(evenement) => {
              setCode(evenement.target.value);
            }}
          />

          {messageErreur !== '' && (
            <p className="mt-3 text-error">{messageErreur}</p>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-block mt-4"
            disabled={code.length !== 4}
          >
            Valider
          </button>
        </form>

        <button
          type="button"
          className="btn btn-ghost mt-6"
          onClick={() => {
            surRetour();
          }}
        >
          Ce n’est pas moi
        </button>

        <button
          type="button"
          className="btn btn-link btn-sm mt-2 block"
          onClick={() => {
            demanderLien();
          }}
        >
          Code oublié ?
        </button>

        {messageInfo !== '' && (
          <p className="mt-3 text-sm text-success">{messageInfo}</p>
        )}
      </FondLogo>
    </main>
  );
};

export default TapezVotreCode;

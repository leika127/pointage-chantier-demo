import { useState } from 'react';

// Écran ouvert par le lien reçu par e-mail (« Code oublié ? »).
// jeton : le jeton lu dans l'adresse ; surTermine : revenir à l'écran « Qui êtes-vous ? ».
const NouveauCodeParLien = ({ jeton, surTermine }) => {
  const [code, setCode] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [messageErreur, setMessageErreur] = useState('');
  const [messageReussite, setMessageReussite] = useState('');

  const enregistrerCode = async (evenement) => {
    evenement.preventDefault();
    setMessageErreur('');
    if (code !== confirmation) {
      setMessageErreur('Les deux codes ne sont pas identiques. Recommencez.');
      setConfirmation('');
      return;
    }
    try {
      const reponse = await fetch('/api/connexion/nouveau-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jeton: jeton, code: code }),
      });
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setMessageErreur(donnees.erreur);
        return;
      }
      setMessageReussite(donnees.message);
    } catch {
      setMessageErreur('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  // Après la réussite : le message et le bouton « Se connecter »
  if (messageReussite !== '') {
    return (
      <main className="p-4 max-w-md mx-auto">
        <p className="text-success">{messageReussite}</p>
        <button
          type="button"
          className="btn btn-primary btn-lg btn-block mt-6"
          onClick={() => {
            surTermine();
          }}
        >
          Se connecter
        </button>
      </main>
    );
  }

  return (
    <main className="p-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold">Choisissez votre nouveau code</h1>
      <p className="mt-2">
        Tapez un code à 4 chiffres, deux fois. Ne le donnez à personne.
      </p>

      <form onSubmit={enregistrerCode} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span>Votre nouveau code</span>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            pattern="\d{4}"
            required
            autoComplete="off"
            className="input input-bordered input-lg w-full text-center tracking-[0.5em]"
            value={code}
            onChange={(evenement) => {
              setCode(evenement.target.value);
            }}
          />
        </label>

        <label className="flex flex-col gap-1">
          <span>Retapez le code</span>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            pattern="\d{4}"
            required
            autoComplete="off"
            className="input input-bordered input-lg w-full text-center tracking-[0.5em]"
            value={confirmation}
            onChange={(evenement) => {
              setConfirmation(evenement.target.value);
            }}
          />
        </label>

        {messageErreur !== '' && <p className="text-error">{messageErreur}</p>}

        <button type="submit" className="btn btn-primary btn-lg">
          Enregistrer mon code
        </button>
      </form>
    </main>
  );
};

export default NouveauCodeParLien;

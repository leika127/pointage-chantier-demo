import { useState } from 'react';

const ChoisirCode = ({ connexion, surCodeChoisi, surSessionExpiree }) => {
  const [code, setCode] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [messageErreur, setMessageErreur] = useState('');
  const [email, setEmail] = useState('');

  const enregistrerCode = async (evenement) => {
    evenement.preventDefault();
    setMessageErreur('');
    if (code !== confirmation) {
      setMessageErreur('Les deux codes ne sont pas identiques. Recommencez.');
      setConfirmation('');
      return;
    }
    try {
      const reponse = await fetch('/api/personnes/moi/code', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ code: code, email: email }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setMessageErreur(donnees.erreur);
        return;
      }
      surCodeChoisi();
    } catch {
      setMessageErreur('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  return (
    <main className="p-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold">
        Bienvenue {connexion.personne.prenom} !
      </h1>
      <p className="mt-2">
        C’est votre première connexion. Choisissez votre code personnel à 4
        chiffres. Ne le donnez à personne.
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
          <span>Retapez-le pour confirmer</span>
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

        {connexion.personne.role === 'secretaire' && (
          <label className="flex flex-col gap-1">
            <span>Votre adresse e-mail (facultatif)</span>
            <input
              type="email"
              autoComplete="email"
              className="input input-bordered w-full"
              value={email}
              onChange={(evenement) => {
                setEmail(evenement.target.value);
              }}
            />
            <span className="text-xs opacity-70">
              Elle servira à recevoir un lien si vous oubliez votre code.
            </span>
          </label>
        )}

        {messageErreur !== '' && <p className="text-error">{messageErreur}</p>}

        <button type="submit" className="btn btn-primary btn-lg">
          Enregistrer mon code
        </button>
      </form>
    </main>
  );
};

export default ChoisirCode;

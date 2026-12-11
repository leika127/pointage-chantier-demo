import { useState } from 'react';

// Bloc « Mon compte » du secrétariat : ajouter, changer ou effacer son adresse e-mail.
// Elle sert à recevoir le lien « Code oublié ? ».
const MonCompte = ({ connexion, surSessionExpiree }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [enErreur, setEnErreur] = useState(false);

  const enregistrerEmail = async (evenement) => {
    evenement.preventDefault();
    setMessage('');
    try {
      const reponse = await fetch('/api/personnes/moi/email', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ email: email }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setEnErreur(true);
        setMessage(donnees.erreur);
        return;
      }
      setEnErreur(false);
      setMessage(
        donnees.email === null
          ? 'Adresse e-mail effacée.'
          : `Adresse enregistrée : ${donnees.email}`,
      );
      setEmail('');
    } catch {
      setEnErreur(true);
      setMessage('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Mon compte</h2>
      <p className="mt-1 text-sm opacity-70">
        Votre adresse e-mail sert à recevoir un lien si vous oubliez votre code.
        Tapez-la pour l’ajouter ou la changer. Laissez vide et enregistrez pour
        l’effacer.
      </p>
      <form
        onSubmit={enregistrerEmail}
        className="mt-3 flex flex-wrap items-end gap-2"
      >
        <label className="flex flex-col text-sm">
          Adresse e-mail
          <input
            type="email"
            autoComplete="email"
            className="input input-sm w-72"
            value={email}
            onChange={(evenement) => {
              setEmail(evenement.target.value);
            }}
          />
        </label>
        <button type="submit" className="btn btn-sm btn-primary">
          Enregistrer
        </button>
      </form>
      {message !== '' && (
        <p
          className={`mt-2 text-sm ${enErreur ? 'text-error' : 'text-success'}`}
        >
          {message}
        </p>
      )}
    </section>
  );
};

export default MonCompte;

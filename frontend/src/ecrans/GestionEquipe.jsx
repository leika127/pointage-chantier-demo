import { useState, useEffect } from 'react';

const ROLES = {
  ouvrier: 'Ouvrier',
  secretaire: 'Secrétaire',
};

const GestionEquipe = ({ connexion, surSessionExpiree }) => {
  const [equipe, setEquipe] = useState([]);
  const [rechargement, setRechargement] = useState(0);
  const [nouveauPrenom, setNouveauPrenom] = useState('');
  const [nouveauRole, setNouveauRole] = useState('ouvrier');
  const [nouveauCode, setNouveauCode] = useState('');
  const [messageAjout, setMessageAjout] = useState('');
  const [ajoutEnErreur, setAjoutEnErreur] = useState(false);
  const [personneEnCodage, setPersonneEnCodage] = useState(null);
  const [codeLigne, setCodeLigne] = useState('');
  const [messageCode, setMessageCode] = useState('');
  const [codeEnErreur, setCodeEnErreur] = useState(false);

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
        setEquipe(await reponse.json());
      } catch {
        setEquipe([]);
      }
    };
    chargerEquipe();
  }, [connexion, rechargement, surSessionExpiree]);

  // Donne ou retire l'autorisation de voir les heures de toute l'équipe
  const changerVoitHeures = async (personne) => {
    try {
      const reponse = await fetch(`/api/personnes/${personne.id}/voit-heures`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ voit_heures: !personne.voit_heures }),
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

  const changerEtat = async (personne) => {
    if (personne.actif) {
      const confirmation = window.confirm(
        `Retirer ${personne.prenom} de l’équipe ? Il ne pourra plus se connecter.`,
      );
      if (confirmation === false) {
        return;
      }
    }
    const action = personne.actif ? 'retirer' : 'reactiver';
    try {
      const reponse = await fetch(`/api/personnes/${personne.id}/${action}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${connexion.jeton}` },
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

  const changerCode = async (personne) => {
    if (/^\d{4}$/.test(codeLigne) === false) {
      setCodeEnErreur(true);
      setMessageCode('Le code doit contenir exactement 4 chiffres.');
      return;
    }
    try {
      const reponse = await fetch(`/api/personnes/${personne.id}/code`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ code: codeLigne }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setCodeEnErreur(true);
        setMessageCode(donnees.erreur);
        return;
      }
      setCodeEnErreur(false);
      setMessageCode(
        `Nouveau code enregistré pour ${personne.prenom}. ${personne.prenom} devra choisir son code à sa prochaine connexion.`,
      );
      setPersonneEnCodage(null);
      setCodeLigne('');
    } catch {
      setCodeEnErreur(true);
      setMessageCode('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const ajouterSalarie = async (evenement) => {
    evenement.preventDefault();
    try {
      const reponse = await fetch('/api/personnes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({
          prenom: nouveauPrenom,
          role: nouveauRole,
          code: nouveauCode,
        }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setAjoutEnErreur(true);
        setMessageAjout(donnees.erreur);
        return;
      }
      setAjoutEnErreur(false);
      setMessageAjout(
        `${donnees.prenom} a été ajouté. Donnez-lui son code provisoire : il choisira le sien à sa première connexion.`,
      );
      setNouveauPrenom('');
      setNouveauRole('ouvrier');
      setNouveauCode('');
      setRechargement(rechargement + 1);
    } catch {
      setAjoutEnErreur(true);
      setMessageAjout('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Gérer l’équipe</h2>
      <table className="table mt-2">
        <thead>
          <tr>
            <th>Prénom</th>
            <th>Rôle</th>
            <th>État</th>
            <th>Voit les heures</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {equipe.map((personne) => {
            return (
              <tr key={personne.id}>
                <td className="font-semibold">{personne.prenom}</td>
                <td>{ROLES[personne.role]}</td>
                <td>{personne.actif ? 'Actif' : 'Retiré'}</td>
                <td>
                  {personne.role === 'secretaire' ? (
                    'Toujours'
                  ) : (
                    <input
                      type="checkbox"
                      className="checkbox checkbox-sm checkbox-primary"
                      checked={personne.voit_heures}
                      onChange={() => {
                        changerVoitHeures(personne);
                      }}
                    />
                  )}
                </td>
                <td className="text-right">
                  {personneEnCodage === personne.id && (
                    <div className="mb-1 flex justify-end gap-1">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="4 chiffres"
                        autoComplete="off"
                        className="input input-xs w-24 text-center"
                        value={codeLigne}
                        onChange={(evenement) => {
                          setCodeLigne(evenement.target.value);
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-xs btn-primary"
                        onClick={() => {
                          changerCode(personne);
                        }}
                      >
                        Valider
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost"
                        onClick={() => {
                          setPersonneEnCodage(null);
                        }}
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                  {personne.actif && personneEnCodage !== personne.id && (
                    <button
                      type="button"
                      className="btn btn-xs btn-ghost mr-2"
                      onClick={() => {
                        setPersonneEnCodage(personne.id);
                        setCodeLigne('');
                        setMessageCode('');
                      }}
                    >
                      Nouveau code
                    </button>
                  )}
                  {personne.id !== connexion.personne.id && (
                    <button
                      type="button"
                      className={`btn btn-xs ${personne.actif ? 'btn-ghost text-error' : 'btn-primary'}`}
                      onClick={() => {
                        changerEtat(personne);
                      }}
                    >
                      {personne.actif ? 'Retirer' : 'Réactiver'}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {messageCode !== '' && (
        <p
          className={`mt-2 text-sm ${codeEnErreur ? 'text-error' : 'text-success'}`}
        >
          {messageCode}
        </p>
      )}
      <form
        onSubmit={ajouterSalarie}
        className="mt-6 flex flex-wrap items-end gap-2"
      >
        <h3 className="w-full font-semibold">Ajouter un salarié</h3>
        <p className="w-full text-xs opacity-70">
          Même prénom qu’un collègue ? Ajoutez l’initiale du nom : « Paul B. ».
        </p>
        <label className="flex flex-col text-sm">
          Prénom
          <input
            type="text"
            className="input input-sm"
            value={nouveauPrenom}
            onChange={(evenement) => {
              setNouveauPrenom(evenement.target.value);
            }}
            required
          />
        </label>
        <label className="flex flex-col text-sm">
          Rôle
          <select
            className="select select-sm"
            value={nouveauRole}
            onChange={(evenement) => {
              setNouveauRole(evenement.target.value);
            }}
          >
            <option value="ouvrier">Ouvrier</option>
            <option value="secretaire">Secrétaire</option>
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Code provisoire
          <input
            type="text"
            inputMode="numeric"
            className="input input-sm w-24"
            value={nouveauCode}
            onChange={(evenement) => {
              setNouveauCode(evenement.target.value);
            }}
            pattern="\d{4}"
            maxLength={4}
            title="4 chiffres"
            required
          />
        </label>
        <button type="submit" className="btn btn-sm btn-primary">
          Ajouter
        </button>
        {messageAjout !== '' && (
          <p
            className={`w-full text-sm ${ajoutEnErreur ? 'text-error' : 'text-success'}`}
          >
            {messageAjout}
          </p>
        )}
      </form>
    </section>
  );
};

export default GestionEquipe;

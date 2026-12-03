import { useState, useEffect } from 'react';

const GestionChantiers = ({ connexion, surSessionExpiree }) => {
  const [chantiers, setChantiers] = useState([]);
  const [chantiersDesactives, setChantiersDesactives] = useState([]);
  const [rechargement, setRechargement] = useState(0);
  const [chantierEnRenommage, setChantierEnRenommage] = useState(null);
  const [nomLigne, setNomLigne] = useState('');
  const [messageChantier, setMessageChantier] = useState('');
  const [chantierEnErreur, setChantierEnErreur] = useState(false);
  const [chantierADesactiver, setChantierADesactiver] = useState(null);
  const [nouveauNomChantier, setNouveauNomChantier] = useState('');

  useEffect(() => {
    const chargerChantiers = async () => {
      try {
        const reponse = await fetch('/api/chantiers', {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        setChantiers(await reponse.json());
        const reponseDesactives = await fetch('/api/chantiers/desactives', {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        setChantiersDesactives(await reponseDesactives.json());
      } catch {
        setChantiers([]);
      }
    };
    chargerChantiers();
  }, [connexion, rechargement, surSessionExpiree]);

  const renommerChantier = async (chantier) => {
    try {
      const reponse = await fetch(`/api/chantiers/${chantier.id}/renommer`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ nom: nomLigne }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setChantierEnErreur(true);
        setMessageChantier(donnees.erreur);
        return;
      }
      setChantierEnErreur(false);
      setMessageChantier(
        `Le chantier « ${chantier.nom} » s’appelle maintenant « ${donnees.nom} ».`,
      );
      setChantierEnRenommage(null);
      setNomLigne('');
      setRechargement(rechargement + 1);
    } catch {
      setChantierEnErreur(true);
      setMessageChantier('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const desactiverChantier = async (chantier) => {
    try {
      const reponse = await fetch(`/api/chantiers/${chantier.id}/desactiver`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${connexion.jeton}` },
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setChantierEnErreur(true);
        setMessageChantier(donnees.erreur);
        return;
      }
      setChantierEnErreur(false);
      setMessageChantier(
        `Le chantier « ${donnees.nom} » est désactivé : il n’est plus proposé aux ouvriers.`,
      );
      setChantierADesactiver(null);
      setRechargement(rechargement + 1);
    } catch {
      setChantierEnErreur(true);
      setMessageChantier('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const reactiverChantier = async (chantier) => {
    try {
      const reponse = await fetch(`/api/chantiers/${chantier.id}/reactiver`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${connexion.jeton}` },
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setChantierEnErreur(true);
        setMessageChantier(donnees.erreur);
        return;
      }
      setChantierEnErreur(false);
      setMessageChantier(`Le chantier « ${donnees.nom} » est réactivé.`);
      setRechargement(rechargement + 1);
    } catch {
      setChantierEnErreur(true);
      setMessageChantier('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const ajouterChantier = async (evenement) => {
    evenement.preventDefault();
    try {
      const reponse = await fetch('/api/chantiers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ nom: nouveauNomChantier }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setChantierEnErreur(true);
        setMessageChantier(donnees.erreur);
        return;
      }
      setChantierEnErreur(false);
      setMessageChantier(`Le chantier « ${donnees.nom} » a été ajouté.`);
      setNouveauNomChantier('');
      setRechargement(rechargement + 1);
    } catch {
      setChantierEnErreur(true);
      setMessageChantier('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Gérer les chantiers</h2>
      <table className="table mt-2">
        <thead>
          <tr>
            <th>Chantier</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {chantiers.map((chantier) => {
            return (
              <tr key={chantier.id}>
                <td className="font-semibold">{chantier.nom}</td>
                <td className="text-right">
                  {chantierADesactiver === chantier.id && (
                    <div className="flex items-center justify-end gap-1">
                      <span className="text-sm">Désactiver ce chantier ?</span>
                      <button
                        type="button"
                        className="btn btn-xs btn-error"
                        onClick={() => {
                          desactiverChantier(chantier);
                        }}
                      >
                        Oui
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost"
                        onClick={() => {
                          setChantierADesactiver(null);
                        }}
                      >
                        Non
                      </button>
                    </div>
                  )}
                  {chantierEnRenommage === chantier.id && (
                    <div className="flex justify-end gap-1">
                      <input
                        type="text"
                        className="input input-xs w-48"
                        value={nomLigne}
                        onChange={(evenement) => {
                          setNomLigne(evenement.target.value);
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-xs btn-primary"
                        onClick={() => {
                          renommerChantier(chantier);
                        }}
                      >
                        Valider
                      </button>
                      vérifies
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost"
                        onClick={() => {
                          setChantierEnRenommage(null);
                        }}
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                  {chantierEnRenommage !== chantier.id &&
                    chantierADesactiver !== chantier.id && (
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost"
                        onClick={() => {
                          setChantierEnRenommage(chantier.id);
                          setNomLigne(chantier.nom);
                          setMessageChantier('');
                        }}
                      >
                        Renommer
                      </button>
                    )}
                  {chantierEnRenommage !== chantier.id &&
                    chantierADesactiver !== chantier.id && (
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost text-error ml-1"
                        onClick={() => {
                          setChantierADesactiver(chantier.id);
                          setChantierEnRenommage(null);
                          setMessageChantier('');
                        }}
                      >
                        Désactiver
                      </button>
                    )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {messageChantier !== '' && (
        <p
          className={`mt-2 text-sm ${chantierEnErreur ? 'text-error' : 'text-success'}`}
        >
          {messageChantier}
        </p>
      )}
      <form
        onSubmit={ajouterChantier}
        className="mt-6 flex flex-wrap items-end gap-2"
      >
        <h3 className="w-full font-semibold">Ajouter un chantier</h3>
        <label className="flex flex-col text-sm">
          Nom du chantier
          <input
            type="text"
            className="input input-sm w-64"
            value={nouveauNomChantier}
            onChange={(evenement) => {
              setNouveauNomChantier(evenement.target.value);
            }}
            required
          />
        </label>
        <button type="submit" className="btn btn-sm btn-primary">
          Ajouter
        </button>
      </form>
      {chantiersDesactives.length > 0 && (
        <div className="mt-8">
          <h3 className="font-semibold">Chantiers désactivés</h3>
          <ul className="mt-2">
            {chantiersDesactives.map((chantier) => {
              return (
                <li
                  key={chantier.id}
                  className="flex items-center justify-between py-1"
                >
                  <span className="opacity-60">{chantier.nom}</span>
                  <button
                    type="button"
                    className="btn btn-xs btn-ghost"
                    onClick={() => {
                      reactiverChantier(chantier);
                    }}
                  >
                    Réactiver
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
};

export default GestionChantiers;

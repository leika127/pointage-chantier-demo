import { useState, useEffect } from 'react';

const GestionTaches = ({ connexion, surSessionExpiree }) => {
  const [taches, setTaches] = useState([]);
  const [tachesDesactives, setTachesDesactives] = useState([]);
  const [rechargement, setRechargement] = useState(0);
  const [tacheEnRenommage, setTacheEnRenommage] = useState(null);
  const [nomLigne, setNomLigne] = useState('');
  const [messageTache, setMessageTache] = useState('');
  const [tacheEnErreur, setTacheEnErreur] = useState(false);
  const [tacheADesactiver, setTacheADesactiver] = useState(null);
  const [nouveauNomTache, setNouveauNomTache] = useState('');

  useEffect(() => {
    const chargerTaches = async () => {
      try {
        const reponse = await fetch('/api/taches', {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        setTaches(await reponse.json());
        const reponseDesactives = await fetch('/api/taches/desactives', {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        setTachesDesactives(await reponseDesactives.json());
      } catch {
        setTaches([]);
      }
    };
    chargerTaches();
  }, [connexion, rechargement, surSessionExpiree]);

  const renommerTache = async (tache) => {
    try {
      const reponse = await fetch(`/api/taches/${tache.id}/renommer`, {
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
        setTacheEnErreur(true);
        setMessageTache(donnees.erreur);
        return;
      }
      setTacheEnErreur(false);
      setMessageTache(
        `La tâche « ${tache.nom} » s’appelle maintenant « ${donnees.nom} ».`,
      );
      setTacheEnRenommage(null);
      setNomLigne('');
      setRechargement(rechargement + 1);
    } catch {
      setTacheEnErreur(true);
      setMessageTache('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const desactiverTache = async (tache) => {
    try {
      const reponse = await fetch(`/api/taches/${tache.id}/desactiver`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${connexion.jeton}` },
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setTacheEnErreur(true);
        setMessageTache(donnees.erreur);
        return;
      }
      setTacheEnErreur(false);
      setMessageTache(
        `La tâche « ${donnees.nom} » est désactivée : elle n’est plus proposée aux ouvriers.`,
      );
      setTacheADesactiver(null);
      setRechargement(rechargement + 1);
    } catch {
      setTacheEnErreur(true);
      setMessageTache('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const reactiverTache = async (tache) => {
    try {
      const reponse = await fetch(`/api/taches/${tache.id}/reactiver`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${connexion.jeton}` },
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setTacheEnErreur(true);
        setMessageTache(donnees.erreur);
        return;
      }
      setTacheEnErreur(false);
      setMessageTache(`La tâche « ${donnees.nom} » est réactivée.`);
      setRechargement(rechargement + 1);
    } catch {
      setTacheEnErreur(true);
      setMessageTache('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const ajouterTache = async (evenement) => {
    evenement.preventDefault();
    try {
      const reponse = await fetch('/api/taches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ nom: nouveauNomTache }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setTacheEnErreur(true);
        setMessageTache(donnees.erreur);
        return;
      }
      setTacheEnErreur(false);
      setMessageTache(`La tâche « ${donnees.nom} » a été ajoutée.`);
      setNouveauNomTache('');
      setRechargement(rechargement + 1);
    } catch {
      setTacheEnErreur(true);
      setMessageTache('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Gérer les tâches</h2>
      <table className="table mt-2">
        <thead>
          <tr>
            <th>Tâche</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {taches.map((tache) => {
            return (
              <tr key={tache.id}>
                <td className="font-semibold">{tache.nom}</td>
                <td className="text-right">
                  {tacheADesactiver === tache.id && (
                    <div className="flex items-center justify-end gap-1">
                      <span className="text-sm">Désactiver cette tâche ?</span>
                      <button
                        type="button"
                        className="btn btn-xs btn-error"
                        onClick={() => {
                          desactiverTache(tache);
                        }}
                      >
                        Oui
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost"
                        onClick={() => {
                          setTacheADesactiver(null);
                        }}
                      >
                        Non
                      </button>
                    </div>
                  )}
                  {tacheEnRenommage === tache.id && (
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
                          renommerTache(tache);
                        }}
                      >
                        Valider
                      </button>
                      vérifies
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost"
                        onClick={() => {
                          setTacheEnRenommage(null);
                        }}
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                  {tacheEnRenommage !== tache.id &&
                    tacheADesactiver !== tache.id && (
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost"
                        onClick={() => {
                          setTacheEnRenommage(tache.id);
                          setNomLigne(tache.nom);
                          setMessageTache('');
                        }}
                      >
                        Renommer
                      </button>
                    )}
                  {tacheEnRenommage !== tache.id &&
                    tacheADesactiver !== tache.id && (
                      <button
                        type="button"
                        className="btn btn-xs btn-ghost text-error ml-1"
                        onClick={() => {
                          setTacheADesactiver(tache.id);
                          setTacheEnRenommage(null);
                          setMessageTache('');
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
      {messageTache !== '' && (
        <p
          className={`mt-2 text-sm ${tacheEnErreur ? 'text-error' : 'text-success'}`}
        >
          {messageTache}
        </p>
      )}
      <form
        onSubmit={ajouterTache}
        className="mt-6 flex flex-wrap items-end gap-2"
      >
        <h3 className="w-full font-semibold">Ajouter une tâche</h3>
        <label className="flex flex-col text-sm">
          Nom de la tâche
          <input
            type="text"
            className="input input-sm w-64"
            value={nouveauNomTache}
            onChange={(evenement) => {
              setNouveauNomTache(evenement.target.value);
            }}
            required
          />
        </label>
        <button type="submit" className="btn btn-sm btn-primary">
          Ajouter
        </button>
      </form>
      {tachesDesactives.length > 0 && (
        <div className="mt-8">
          <h3 className="font-semibold">Tâches désactivées</h3>
          <ul className="mt-2">
            {tachesDesactives.map((tache) => {
              return (
                <li
                  key={tache.id}
                  className="flex items-center justify-between py-1"
                >
                  <span className="opacity-60">{tache.nom}</span>
                  <button
                    type="button"
                    className="btn btn-xs btn-ghost"
                    onClick={() => {
                      reactiverTache(tache);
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

export default GestionTaches;

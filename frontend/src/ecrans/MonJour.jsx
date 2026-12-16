import { useState, useEffect } from 'react';
import { enFrancais } from '../outils/dates.js';

const MonJour = ({
  jour,
  journee,
  connexion,
  surRetour,
  surModification,
  surSessionExpiree,
}) => {
  const lignes = journee === undefined ? [] : journee.lignes;

  const total = lignes.reduce((somme, ligne) => {
    return somme + Number(ligne.heures);
  }, 0);

  const [route, setRoute] = useState(
    journee === undefined ? '0' : String(Number(journee.route)),
  );
  const [repas, setRepas] = useState(
    journee === undefined ? false : journee.repas,
  );
  const [message, setMessage] = useState('');

  const [chantiers, setChantiers] = useState([]);
  const [taches, setTaches] = useState([]);
  const [chantierId, setChantierId] = useState('');
  const [tacheId, setTacheId] = useState('');
  const [heures, setHeures] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [messageLigne, setMessageLigne] = useState('');
  const [ligneEnErreur, setLigneEnErreur] = useState(false);
  const [ligneEnModification, setLigneEnModification] = useState(null);
  const [formulaireChantierOuvert, setFormulaireChantierOuvert] =
    useState(false);
  const [nomNouveauChantier, setNomNouveauChantier] = useState('');
  const [messageChantier, setMessageChantier] = useState('');
  const [formulaireTacheOuvert, setFormulaireTacheOuvert] = useState(false);
  const [nomNouvelleTache, setNomNouvelleTache] = useState('');
  const [messageTache, setMessageTache] = useState('');

  useEffect(() => {
    const chargerListes = async () => {
      try {
        const enTetes = { Authorization: `Bearer ${connexion.jeton}` };
        const reponseChantiers = await fetch('/api/chantiers', {
          headers: enTetes,
        });
        const reponseTaches = await fetch('/api/taches', { headers: enTetes });
        if (reponseChantiers.status === 401 || reponseTaches.status === 401) {
          surSessionExpiree();
          return;
        }
        setChantiers(await reponseChantiers.json());
        setTaches(await reponseTaches.json());
      } catch {
        setMessage('Impossible de charger les chantiers et les tâches.');
      }
    };
    chargerListes();
  }, [connexion, surSessionExpiree]);

  const enregistrerRouteRepas = async (evenement) => {
    evenement.preventDefault();
    setMessage('');
    try {
      const adresse = `/api/personnes/${connexion.personne.id}/journees/${jour}`;
      const reponse = await fetch(adresse, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ route: Number(route), repas: repas }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setMessage(donnees.erreur);
        return;
      }
      setMessage('Enregistré ✓');
      surModification();
    } catch {
      setMessage('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const commencerModification = (ligne) => {
    setLigneEnModification(ligne.id);
    setChantierId(String(ligne.chantier_id));
    setTacheId(String(ligne.tache_id));
    setHeures(String(Number(ligne.heures)));
    setCommentaire(ligne.commentaire === null ? '' : ligne.commentaire);
    setMessageLigne('');
  };

  const annulerModification = () => {
    setLigneEnModification(null);
    setChantierId('');
    setTacheId('');
    setHeures('');
    setCommentaire('');
  };

  const creerChantier = async () => {
    setMessageChantier('');
    if (nomNouveauChantier.trim() === '') {
      setMessageChantier('Tapez le nom du chantier.');
      return;
    }
    try {
      const reponse = await fetch('/api/chantiers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ nom: nomNouveauChantier }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setMessageChantier(donnees.erreur);
        return;
      }
      // Le nouveau chantier est ajouté au menu, dans l'ordre alphabétique…
      setChantiers(
        [...chantiers, donnees].sort((a, b) => {
          return a.nom.localeCompare(b.nom, 'fr');
        }),
      );
      // …et il est sélectionné tout de suite.
      setChantierId(String(donnees.id));
      setNomNouveauChantier('');
      setFormulaireChantierOuvert(false);
    } catch {
      setMessageChantier('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const creerTache = async () => {
    setMessageTache('');
    if (nomNouvelleTache.trim() === '') {
      setMessageTache('Tapez le nom de la tâche.');
      return;
    }
    try {
      const reponse = await fetch('/api/taches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({ nom: nomNouvelleTache }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setMessageTache(donnees.erreur);
        return;
      }
      // La nouvelle tâche est ajoutée à la fin du menu (les tâches sont rangées par numéro)…
      setTaches([...taches, donnees]);
      // …et elle est sélectionnée tout de suite.
      setTacheId(String(donnees.id));
      setNomNouvelleTache('');
      setFormulaireTacheOuvert(false);
    } catch {
      setMessageTache('Un problème est survenu. Réessayez dans un instant.');
    }
  };

  const ajouterLigne = async (evenement) => {
    evenement.preventDefault();
    setMessageLigne('');
    try {
      const enModification = ligneEnModification !== null;
      const adresse = enModification
        ? `/api/lignes/${ligneEnModification}`
        : '/api/lignes';
      const reponse = await fetch(adresse, {
        method: enModification ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${connexion.jeton}`,
        },
        body: JSON.stringify({
          personne_id: connexion.personne.id,
          jour: jour,
          chantier_id: Number(chantierId),
          tache_id: Number(tacheId),
          heures: Number(heures),
          commentaire: commentaire.trim() === '' ? null : commentaire.trim(),
        }),
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      const donnees = await reponse.json();
      if (reponse.ok === false) {
        setMessageLigne(donnees.erreur);
        setLigneEnErreur(true);
        return;
      }
      setChantierId('');
      setTacheId('');
      setHeures('');
      setCommentaire('');
      setLigneEnModification(null);
      setMessageLigne(enModification ? 'Ligne modifiée ✓' : 'Ligne ajoutée ✓');
      setLigneEnErreur(false);
      surModification();
    } catch {
      setMessageLigne('Un problème est survenu. Réessayez dans un instant.');
      setLigneEnErreur(true);
    }
  };

  const supprimerLigne = async (idLigne) => {
    const confirmation = window.confirm('Supprimer cette ligne ?');
    if (confirmation === false) {
      return;
    }
    setMessageLigne('');
    try {
      const reponse = await fetch(`/api/lignes/${idLigne}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${connexion.jeton}` },
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      if (reponse.ok === false) {
        const donnees = await reponse.json();
        setMessageLigne(donnees.erreur);
        setLigneEnErreur(true);
        return;
      }
      setMessageLigne('Ligne supprimée ✓');
      setLigneEnErreur(false);
      surModification();
    } catch {
      setMessageLigne('Un problème est survenu. Réessayez dans un instant.');
      setLigneEnErreur(true);
    }
  };

  const afficherLignes = () => {
    if (lignes.length === 0) {
      return <p className="mt-4">Aucune ligne pour ce jour.</p>;
    }
    return (
      <ul className="mt-4 flex flex-col gap-2">
        {lignes.map((ligne) => {
          return (
            <li key={ligne.id} className="p-3 rounded-box bg-base-200">
              <div className="flex justify-between">
                <span className="font-semibold">{ligne.chantier}</span>
                <span>{Number(ligne.heures).toLocaleString('fr-FR')} h</span>
              </div>
              <p className="text-sm text-base-content/70">{ligne.tache}</p>
              {ligne.commentaire !== null && (
                <p className="text-sm italic">{ligne.commentaire}</p>
              )}
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => {
                    commencerModification(ligne);
                  }}
                >
                  Modifier
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost text-error"
                  onClick={() => {
                    supprimerLigne(ligne.id);
                  }}
                >
                  Supprimer
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <main className="p-4">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => {
          surRetour();
        }}
      >
        ← Retour à la semaine
      </button>

      <div className="flex justify-between items-center mt-2">
        <h1 className="text-2xl font-bold first-letter:uppercase">
          {enFrancais(jour)}
        </h1>
        <span className="text-lg">
          Total : {total.toLocaleString('fr-FR')} h
        </span>
      </div>

      {afficherLignes()}

      <form
        onSubmit={ajouterLigne}
        className="mt-6 p-4 rounded-box bg-base-200 flex flex-col gap-3"
      >
        <h2 className="font-bold">
          {ligneEnModification === null
            ? 'Ajouter une ligne'
            : 'Modifier la ligne'}
        </h2>

        <select
          className="select select-bordered w-full"
          required
          value={chantierId}
          onChange={(evenement) => {
            setChantierId(evenement.target.value);
          }}
        >
          <option value="">Choisir un chantier</option>
          {chantiers.map((chantier) => {
            return (
              <option key={chantier.id} value={chantier.id}>
                {chantier.nom}
              </option>
            );
          })}
        </select>

        {formulaireChantierOuvert ? (
          <div className="flex flex-col gap-2 rounded-box border border-base-300 p-3">
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder="Nom du nouveau chantier"
              value={nomNouveauChantier}
              onChange={(evenement) => {
                setNomNouveauChantier(evenement.target.value);
              }}
            />
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  creerChantier();
                }}
              >
                Créer
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setFormulaireChantierOuvert(false);
                  setNomNouveauChantier('');
                  setMessageChantier('');
                }}
              >
                Annuler
              </button>
            </div>
            {messageChantier !== '' && (
              <p className="text-sm text-error">{messageChantier}</p>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-link btn-sm self-start px-0"
            onClick={() => {
              setFormulaireChantierOuvert(true);
            }}
          >
            + Nouveau chantier
          </button>
        )}

        <select
          className="select select-bordered w-full"
          required
          value={tacheId}
          onChange={(evenement) => {
            setTacheId(evenement.target.value);
          }}
        >
          <option value="">Choisir une tâche</option>
          {taches.map((tache) => {
            return (
              <option key={tache.id} value={tache.id}>
                {tache.nom}
              </option>
            );
          })}
        </select>

        {formulaireTacheOuvert ? (
          <div className="flex flex-col gap-2 rounded-box border border-base-300 p-3">
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder="Nom de la nouvelle tâche"
              value={nomNouvelleTache}
              onChange={(evenement) => {
                setNomNouvelleTache(evenement.target.value);
              }}
            />
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  creerTache();
                }}
              >
                Créer
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setFormulaireTacheOuvert(false);
                  setNomNouvelleTache('');
                  setMessageTache('');
                }}
              >
                Annuler
              </button>
            </div>
            {messageTache !== '' && (
              <p className="text-sm text-error">{messageTache}</p>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-link btn-sm self-start px-0"
            onClick={() => {
              setFormulaireTacheOuvert(true);
            }}
          >
            + Nouvelle tâche
          </button>
        )}

        <input
          type="number"
          step="0.25"
          min="0.25"
          required
          max="24"
          inputMode="decimal"
          placeholder="Heures (ex. 3,5)"
          className="input input-bordered w-full"
          value={heures}
          onChange={(evenement) => {
            setHeures(evenement.target.value);
          }}
        />

        <input
          type="text"
          maxLength={255}
          placeholder="Commentaire (facultatif)"
          className="input input-bordered w-full"
          value={commentaire}
          onChange={(evenement) => {
            setCommentaire(evenement.target.value);
          }}
        />

        {messageLigne !== '' && (
          <p className={ligneEnErreur ? 'text-error' : 'text-success'}>
            {messageLigne}
          </p>
        )}

        <button type="submit" className="btn btn-primary">
          {ligneEnModification === null
            ? 'Ajouter la ligne'
            : 'Enregistrer la modification'}
        </button>
        {ligneEnModification !== null && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              annulerModification();
            }}
          >
            Annuler
          </button>
        )}
      </form>

      <form
        onSubmit={enregistrerRouteRepas}
        className="mt-6 p-4 rounded-box bg-base-200 flex flex-col gap-4"
      >
        <label className="flex justify-between items-center gap-4">
          <span>Route (aller-retour, en heures)</span>
          <input
            type="number"
            step="0.25"
            min="0"
            inputMode="decimal"
            className="input input-bordered w-24 text-right"
            value={route}
            onChange={(evenement) => {
              setRoute(evenement.target.value);
            }}
          />
        </label>

        <label className="flex justify-between items-center gap-4">
          <span>Repas</span>
          <input
            type="checkbox"
            className="toggle toggle-primary"
            checked={repas}
            onChange={(evenement) => {
              setRepas(evenement.target.checked);
            }}
          />
        </label>

        {message !== '' && <p className="text-sm">{message}</p>}

        <button type="submit" className="btn btn-primary">
          Enregistrer
        </button>
      </form>
    </main>
  );
};

export default MonJour;

import express from 'express';
import pool from '../db.js';
import autoriserRoles from '../middlewares/autoriserRoles.js';
import verifierId from '../middlewares/verifierId.js';
import premiereLettreMajuscule from '../outils/premiereLettreMajuscule.js';

const routeur = express.Router();
routeur.param('id', verifierId);

routeur.get('/', async (requete, reponse) => {
  try {
    const resultat = await pool.query(
      'SELECT id, nom FROM tache WHERE actif = TRUE ORDER BY id',
    );
    return reponse.json(resultat.rows);
  } catch (erreur) {
    console.error(erreur);
    return reponse.status(500).json({
      erreur: 'Un problème est survenu. Réessayez dans un instant.',
    });
  }
});

routeur.get(
  '/desactives',
  autoriserRoles('secretaire'),
  async (requete, reponse) => {
    try {
      const resultat = await pool.query(
        'SELECT id, nom FROM tache WHERE actif = FALSE ORDER BY id',
      );
      return reponse.json(resultat.rows);
    } catch (erreur) {
      console.error(erreur);
      return reponse.status(500).json({
        erreur: 'Un problème est survenu. Réessayez dans un instant.',
      });
    }
  },
);

routeur.post(
  '/',
  autoriserRoles('ouvrier', 'secretaire'),
  async (requete, reponse) => {
    try {
      const { nom } = requete.body;
      const resultat = await pool.query(
        'INSERT INTO tache (nom) VALUES ($1) RETURNING id, nom',
        [premiereLettreMajuscule(nom)],
      );
      return reponse.status(201).json(resultat.rows[0]);
    } catch (erreur) {
      if (erreur.code === '23505') {
        return reponse.status(409).json({ erreur: 'Cette tâche existe déjà.' });
      }
      if (erreur.code === '23514' || erreur.code === '23502') {
        return reponse.status(400).json({ erreur: 'Le nom est obligatoire.' });
      }
      console.error(erreur);
      return reponse
        .status(500)
        .json({
          erreur: 'Un problème est survenu. Réessayez dans un instant.',
        });
    }
  },
);

routeur.patch(
  '/:id/desactiver',
  autoriserRoles('secretaire'),
  async (requete, reponse) => {
    const idCible = Number(requete.params.id);

    try {
      const resultat = await pool.query(
        'UPDATE tache SET actif = FALSE WHERE id = $1 RETURNING id, nom',
        [idCible],
      );

      if (resultat.rows.length === 0) {
        return reponse.status(404).json({ erreur: 'Tâche introuvable.' });
      }

      return reponse.json(resultat.rows[0]);
    } catch (erreur) {
      console.error(erreur);
      return reponse.status(500).json({
        erreur: 'Un problème est survenu. Réessayez dans un instant.',
      });
    }
  },
);

routeur.patch(
  '/:id/reactiver',
  autoriserRoles('secretaire'),
  async (requete, reponse) => {
    const idCible = Number(requete.params.id);

    try {
      const resultat = await pool.query(
        'UPDATE tache SET actif = TRUE WHERE id = $1 RETURNING id, nom',
        [idCible],
      );

      if (resultat.rows.length === 0) {
        return reponse.status(404).json({ erreur: 'Tâche introuvable.' });
      }

      return reponse.json(resultat.rows[0]);
    } catch (erreur) {
      console.error(erreur);
      return reponse.status(500).json({
        erreur: 'Un problème est survenu. Réessayez dans un instant.',
      });
    }
  },
);

routeur.patch(
  '/:id/renommer',
  autoriserRoles('secretaire'),
  async (requete, reponse) => {
    const idCible = Number(requete.params.id);
    const { nom } = requete.body;

    try {
      const resultat = await pool.query(
        'UPDATE tache SET nom = $1 WHERE id = $2 RETURNING id, nom',
        [premiereLettreMajuscule(nom), idCible],
      );

      if (resultat.rows.length === 0) {
        return reponse.status(404).json({ erreur: 'Tâche introuvable.' });
      }

      return reponse.json(resultat.rows[0]);
    } catch (erreur) {
      if (erreur.code === '23505') {
        return reponse.status(409).json({ erreur: 'Cette tâche existe déjà.' });
      }
      if (erreur.code === '23514' || erreur.code === '23502') {
        return reponse.status(400).json({ erreur: 'Le nom est obligatoire.' });
      }
      console.error(erreur);
      return reponse.status(500).json({
        erreur: 'Un problème est survenu. Réessayez dans un instant.',
      });
    }
  },
);

export default routeur;

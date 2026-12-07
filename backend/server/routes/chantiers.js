import express from 'express';
import pool from '../db.js';
import autoriserRoles from '../middlewares/autoriserRoles.js';
import autoriserConsultation from '../middlewares/autoriserConsultation.js';
import verifierId from '../middlewares/verifierId.js';
import premiereLettreMajuscule from '../outils/premiereLettreMajuscule.js';

const routeur = express.Router();
routeur.param('id', verifierId);

routeur.get('/', async (requete, reponse) => {
  try {
    const resultat = await pool.query(
      'SELECT id, nom FROM chantier WHERE actif = TRUE ORDER BY nom',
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
        'SELECT id, nom FROM chantier WHERE actif = FALSE ORDER BY nom',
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

routeur.get('/:id/detail', autoriserConsultation, async (requete, reponse) => {
  const idCible = Number(requete.params.id);
  // Les dates de la période (facultatives) : null si elles sont absentes
  const debut = requete.query.debut || null;
  const fin = requete.query.fin || null;

  try {
    // 1. Le chantier lui-même (404 s'il n'existe pas)
    const resultatChantier = await pool.query(
      'SELECT id, nom, actif FROM chantier WHERE id = $1',
      [idCible],
    );
    if (resultatChantier.rows.length === 0) {
      return reponse.status(404).json({ erreur: 'Chantier introuvable.' });
    }

    // 2. Les heures par tâche
    const resultatTaches = await pool.query(
      'SELECT tache.nom AS tache, SUM(ligne_travail.heures) AS heures FROM ligne_travail JOIN tache ON ligne_travail.tache_id = tache.id JOIN journee ON ligne_travail.journee_id = journee.id WHERE ligne_travail.chantier_id = $1 AND ($2::date IS NULL OR journee.jour >= $2) AND ($3::date IS NULL OR journee.jour <= $3) GROUP BY tache.id, tache.nom ORDER BY tache.id',
      [idCible, debut, fin],
    );

    // 3. Les heures par ouvrier
    const resultatPersonnes = await pool.query(
      'SELECT personne.prenom, SUM(ligne_travail.heures) AS heures FROM ligne_travail JOIN journee ON ligne_travail.journee_id = journee.id JOIN personne ON journee.personne_id = personne.id WHERE ligne_travail.chantier_id = $1 AND ($2::date IS NULL OR journee.jour >= $2) AND ($3::date IS NULL OR journee.jour <= $3) GROUP BY personne.id, personne.prenom ORDER BY personne.prenom',
      [idCible, debut, fin],
    );

    // 4. Le total : on additionne les heures par tâche
    const totalHeures = resultatTaches.rows.reduce((total, ligne) => {
      return total + Number(ligne.heures);
    }, 0);

    return reponse.json({
      chantier: resultatChantier.rows[0],
      total_heures: totalHeures,
      par_tache: resultatTaches.rows.map((ligne) => {
        return { tache: ligne.tache, heures: Number(ligne.heures) };
      }),
      par_personne: resultatPersonnes.rows.map((ligne) => {
        return { prenom: ligne.prenom, heures: Number(ligne.heures) };
      }),
    });
  } catch (erreur) {
    // Une date de début ou de fin mal écrite, ou qui n'existe pas
    if (erreur.code === '22007' || erreur.code === '22008') {
      return reponse
        .status(400)
        .json({ erreur: 'Vérifiez les dates de début et de fin.' });
    }
    console.error(erreur);
    return reponse.status(500).json({
      erreur: 'Un problème est survenu. Réessayez dans un instant.',
    });
  }
});

routeur.post(
  '/',
  autoriserRoles('ouvrier', 'secretaire'),
  async (requete, reponse) => {
    try {
      const { nom } = requete.body;
      const resultat = await pool.query(
        'INSERT INTO chantier (nom, cree_par) VALUES ($1, $2) RETURNING id, nom',
        [premiereLettreMajuscule(nom), requete.utilisateur.id],
      );
      return reponse.status(201).json(resultat.rows[0]);
    } catch (erreur) {
      if (erreur.code === '23505') {
        return reponse.status(409).json({ erreur: 'Ce chantier existe déjà.' });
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

routeur.patch(
  '/:id/desactiver',
  autoriserRoles('secretaire'),
  async (requete, reponse) => {
    const idCible = Number(requete.params.id);

    try {
      const resultat = await pool.query(
        'UPDATE chantier SET actif = FALSE WHERE id = $1 RETURNING id, nom',
        [idCible],
      );

      if (resultat.rows.length === 0) {
        return reponse.status(404).json({ erreur: 'Chantier introuvable.' });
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
        'UPDATE chantier SET actif = TRUE WHERE id = $1 RETURNING id, nom',
        [idCible],
      );

      if (resultat.rows.length === 0) {
        return reponse.status(404).json({ erreur: 'Chantier introuvable.' });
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
    try {
      const { id } = requete.params;
      const { nom } = requete.body;

      const resultat = await pool.query(
        'UPDATE chantier SET nom = $1 WHERE id = $2 RETURNING id, nom',
        [premiereLettreMajuscule(nom), id],
      );

      if (resultat.rows.length === 0) {
        return reponse
          .status(404)
          .json({ erreur: 'Ce chantier n’existe pas.' });
      }

      return reponse.json(resultat.rows[0]);
    } catch (erreur) {
      if (erreur.code === '23505') {
        return reponse
          .status(409)
          .json({ erreur: 'Ce nom de chantier est déjà utilisé.' });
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

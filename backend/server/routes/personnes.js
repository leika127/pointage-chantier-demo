import express from 'express';
import bcrypt from 'bcrypt';
import pool from '../db.js';
import autoriserRoles from '../middlewares/autoriserRoles.js';
import autoriserConsultation from '../middlewares/autoriserConsultation.js';
import verifierId from '../middlewares/verifierId.js';

const routeur = express.Router();
routeur.param('id', verifierId);

routeur.get('/', autoriserConsultation, async (requete, reponse) => {
  try {
    const resultat = await pool.query(
      'SELECT id, prenom, role, actif, voit_heures FROM personne ORDER BY actif DESC, prenom',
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
  '/:id/journees',
  autoriserRoles('ouvrier', 'secretaire'),
  async (requete, reponse) => {
    if (
      requete.utilisateur.role === 'ouvrier' &&
      Number(requete.params.id) !== requete.utilisateur.id &&
      requete.utilisateur.voit_heures !== true
    ) {
      return reponse
        .status(403)
        .json({ erreur: "Vous n'avez pas le droit de faire cette action." });
    }
    if (!requete.query.debut || !requete.query.fin) {
      return reponse
        .status(400)
        .json({ erreur: 'Les dates de début et de fin sont obligatoires.' });
    }
    try {
      const valeurs = [
        requete.params.id,
        requete.query.debut,
        requete.query.fin,
      ];

      // 1. Les journées de la personne sur la période
      const resultatJournees = await pool.query(
        'SELECT id, jour, route, repas FROM journee WHERE personne_id = $1 AND jour BETWEEN $2 AND $3 ORDER BY jour',
        valeurs,
      );

      // 2. Les lignes de travail de ces journées, avec les noms du chantier et de la tâche
      const resultatLignes = await pool.query(
        'SELECT ligne_travail.id, ligne_travail.journee_id, ligne_travail.chantier_id, ligne_travail.tache_id, chantier.nom AS chantier, tache.nom AS tache, ligne_travail.heures, ligne_travail.commentaire FROM ligne_travail JOIN chantier ON ligne_travail.chantier_id = chantier.id JOIN tache ON ligne_travail.tache_id = tache.id JOIN journee ON ligne_travail.journee_id = journee.id WHERE journee.personne_id = $1 AND journee.jour BETWEEN $2 AND $3 ORDER BY journee.jour, ligne_travail.id',
        valeurs,
      );

      // 3. On range chaque ligne dans sa journée
      const journees = resultatJournees.rows.map((journee) => {
        const lignesDuJour = resultatLignes.rows.filter((ligne) => {
          return ligne.journee_id === journee.id;
        });
        return { ...journee, lignes: lignesDuJour };
      });

      return reponse.json(journees);
    } catch (erreur) {
      console.error(erreur);
      return reponse.status(500).json({
        erreur: 'Un problème est survenu. Réessayez dans un instant.',
      });
    }
  },
);

routeur.post('/', autoriserRoles('secretaire'), async (requete, reponse) => {
  const { prenom, role, code } = requete.body;

  if (!prenom || !role || !code) {
    return reponse
      .status(400)
      .json({ erreur: 'Le prénom, le rôle et le code sont obligatoires.' });
  }
  if (/^\d{4}$/.test(code) === false) {
    return reponse
      .status(400)
      .json({ erreur: 'Le code doit contenir 4 chiffres.' });
  }

  const prenomComplet = prenom.trim();
  if (prenomComplet.length === 0) {
    return reponse.status(400).json({ erreur: 'Le prénom est obligatoire.' });
  }

  const prenomNormalise = prenomComplet
    .split(' ')
    .filter((mot) => {
      return mot !== '';
    })
    .map((mot) => {
      return mot
        .split('-')
        .map((morceau) => {
          return (
            morceau.charAt(0).toUpperCase() + morceau.slice(1).toLowerCase()
          );
        })
        .join('-');
    })
    .join(' ');

  try {
    const codeHash = await bcrypt.hash(code, 10);
    const resultat = await pool.query(
      'INSERT INTO personne (prenom, role, code_hash) VALUES ($1, $2, $3) RETURNING id, prenom, role',
      [prenomNormalise, role, codeHash],
    );
    return reponse.status(201).json(resultat.rows[0]);
  } catch (erreur) {
    if (erreur.code === '23505') {
      return reponse
        .status(409)
        .json({ erreur: "Ce prénom existe déjà dans l'équipe." });
    }
    if (erreur.code === '23514') {
      return reponse.status(400).json({
        erreur: 'Choisissez un rôle : ouvrier ou secrétaire.',
      });
    }
    console.error(erreur);
    return reponse.status(500).json({
      erreur: 'Un problème est survenu. Réessayez dans un instant.',
    });
  }
});

routeur.put(
  '/:id/journees/:jour',
  autoriserRoles('ouvrier'),
  async (requete, reponse) => {
    if (
      requete.utilisateur.role === 'ouvrier' &&
      Number(requete.params.id) !== requete.utilisateur.id
    ) {
      return reponse
        .status(403)
        .json({ erreur: "Vous n'avez pas le droit de faire cette action." });
    }
    try {
      const { route, repas } = requete.body;
      const resultat = await pool.query(
        'INSERT INTO journee (personne_id, jour, route, repas) VALUES ($1, $2, $3, $4) ON CONFLICT (personne_id, jour) DO UPDATE SET route = EXCLUDED.route, repas = EXCLUDED.repas, date_modification = now() RETURNING id, jour, route, repas',
        [requete.params.id, requete.params.jour, route, repas],
      );
      return reponse.json(resultat.rows[0]);
    } catch (erreur) {
      if (
        erreur.code === '22007' ||
        erreur.code === '22008' ||
        erreur.code === '22P02' ||
        erreur.code === '23502' ||
        erreur.code === '23503' ||
        erreur.code === '23514'
      ) {
        return reponse
          .status(400)
          .json({ erreur: 'Vérifiez le jour, le temps de route et le repas.' });
      }
      console.error(erreur);
      return reponse.status(500).json({
        erreur: 'Un problème est survenu. Réessayez dans un instant.',
      });
    }
  },
);

routeur.patch(
  '/:id/retirer',
  autoriserRoles('secretaire'),
  async (requete, reponse) => {
    const idCible = Number(requete.params.id);
    const idConnecte = requete.utilisateur.id;

    if (idCible === idConnecte) {
      return reponse
        .status(400)
        .json({ erreur: 'Vous ne pouvez pas vous retirer vous-même.' });
    }

    try {
      const resultat = await pool.query(
        'UPDATE personne SET actif = FALSE WHERE id = $1 RETURNING id, prenom, role',
        [idCible],
      );

      if (resultat.rows.length === 0) {
        return reponse.status(404).json({ erreur: 'Salarié introuvable.' });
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
        'UPDATE personne SET actif = TRUE WHERE id = $1 RETURNING id, prenom, role',
        [idCible],
      );

      if (resultat.rows.length === 0) {
        return reponse.status(404).json({ erreur: 'Salarié introuvable.' });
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
  '/:id/voit-heures',
  autoriserRoles('secretaire'),
  async (requete, reponse) => {
    const idCible = Number(requete.params.id);
    const { voit_heures } = requete.body;

    // Seulement true ou false (pas "oui", pas 1, pas de champ vide)
    if (typeof voit_heures !== 'boolean') {
      return reponse
        .status(400)
        .json({ erreur: 'Indiquez true ou false pour voit_heures.' });
    }

    try {
      const resultat = await pool.query(
        'UPDATE personne SET voit_heures = $1 WHERE id = $2 RETURNING id, prenom, voit_heures',
        [voit_heures, idCible],
      );

      if (resultat.rows.length === 0) {
        return reponse.status(404).json({ erreur: 'Salarié introuvable.' });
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
  '/moi/code',
  autoriserRoles('ouvrier', 'secretaire'),
  async (requete, reponse) => {
    const { code, email } = requete.body;

    if (/^\d{4}$/.test(code) === false) {
      return reponse
        .status(400)
        .json({ erreur: 'Le code doit contenir 4 chiffres.' });
    }

    try {
      const codeHash = await bcrypt.hash(code, 10);
      const resultat = await pool.query(
        'UPDATE personne SET code_hash = $1, code_provisoire = false, email = COALESCE($2, email) WHERE id = $3 RETURNING id, prenom, role, code_provisoire',
        [codeHash, email || null, requete.utilisateur.id],
      );
      return reponse.json(resultat.rows[0]);
    } catch (erreur) {
      if (erreur.code === '23514') {
        return reponse
          .status(400)
          .json({ erreur: 'Vérifiez l’adresse e-mail.' });
      }
      console.error(erreur);
      return reponse.status(500).json({
        erreur: 'Un problème est survenu. Réessayez dans un instant.',
      });
    }
  },
);

routeur.patch(
  '/:id/code',
  autoriserRoles('secretaire'),
  async (requete, reponse) => {
    // 1. Récupérer les données
    const idCible = Number(requete.params.id);
    const { code } = requete.body;

    // 2. Vérifier le nouveau code
    if (!code) {
      return reponse.status(400).json({ erreur: 'Le code est obligatoire.' });
    }
    if (/^\d{4}$/.test(code) === false) {
      return reponse
        .status(400)
        .json({ erreur: 'Le code doit contenir 4 chiffres.' });
    }

    try {
      // 3. Hacher le nouveau code
      const codeHash = await bcrypt.hash(code, 10);

      // 4. Enregistrer le code haché
      const resultat = await pool.query(
        'UPDATE personne SET code_hash = $1, code_provisoire = TRUE WHERE id = $2 RETURNING id, prenom',
        [codeHash, idCible],
      );

      if (resultat.rows.length === 0) {
        return reponse.status(404).json({ erreur: 'Salarié introuvable.' });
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

export default routeur;

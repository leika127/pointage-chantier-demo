import express from 'express';
import pool from '../db.js';
import autoriserRoles from '../middlewares/autoriserRoles.js';
import verifierId from '../middlewares/verifierId.js';
import estJourAutorise from '../outils/estJourAutorise.js';
import verifierChantierEtTache from '../outils/verifierChantierEtTache.js';

const routeur = express.Router();
routeur.param('id', verifierId);

routeur.post('/', autoriserRoles('ouvrier'), async (requete, reponse) => {
  // Un ouvrier ne peut saisir que dans sa propre journée
  if (
    requete.utilisateur.role === 'ouvrier' &&
    Number(requete.body.personne_id) !== requete.utilisateur.id
  ) {
    return reponse
      .status(403)
      .json({ erreur: "Vous n'avez pas le droit de faire cette action." });
  }
  if (!requete.body.personne_id || !requete.body.jour) {
    return reponse
      .status(400)
      .json({ erreur: 'La personne et le jour sont obligatoires.' });
  }
  try {
    const { personne_id, jour, chantier_id, tache_id, heures, commentaire } =
      requete.body;

    // Pas dans le futur, et 31 jours en arrière au maximum
    const jourAutorise = await estJourAutorise(jour);
    if (jourAutorise !== true) {
      return reponse.status(400).json({
        erreur:
          'Vous pouvez saisir aujourd’hui et les 31 derniers jours, pas dans le futur.',
      });
    }
    // 12 heures maximum par journée, toutes lignes additionnées
    const resultatTotal = await pool.query(
      'SELECT COALESCE(SUM(ligne_travail.heures), 0) AS total FROM ligne_travail JOIN journee ON ligne_travail.journee_id = journee.id WHERE journee.personne_id = $1 AND journee.jour = $2',
      [personne_id, jour],
    );
    const dejaSaisi = Number(resultatTotal.rows[0].total);
    if (dejaSaisi + Number(heures) > 12) {
      return reponse.status(400).json({
        erreur: `Une journée ne peut pas dépasser 12 heures (déjà ${dejaSaisi} h saisies).`,
      });
    }
    // Chantier et tâche : ils doivent exister et être actifs
    const erreurChoix = await verifierChantierEtTache(chantier_id, tache_id);
    if (erreurChoix !== null) {
      return reponse.status(400).json({ erreur: erreurChoix });
    }

    // 1. Trouver ou créer la journée
    const resultatJournee = await pool.query(
      'INSERT INTO journee (personne_id, jour) VALUES ($1, $2) ON CONFLICT (personne_id, jour) DO UPDATE SET date_modification = now() RETURNING id',
      [personne_id, jour],
    );
    const journeeId = resultatJournee.rows[0].id;

    // 2. Créer la ligne de travail
    const resultatLigne = await pool.query(
      'INSERT INTO ligne_travail (journee_id, chantier_id, tache_id, heures, commentaire) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [journeeId, chantier_id, tache_id, heures, commentaire],
    );

    return reponse.status(201).json(resultatLigne.rows[0]);
  } catch (erreur) {
    // Un jour mal écrit, ou qui n'existe pas
    if (erreur.code === '22007' || erreur.code === '22008') {
      return reponse.status(400).json({ erreur: 'Vérifiez la date.' });
    }
    if (
      erreur.code === '23502' ||
      erreur.code === '23503' ||
      erreur.code === '23514' ||
      erreur.code === '22P02'
    ) {
      return reponse
        .status(400)
        .json({ erreur: 'Vérifiez les heures, le chantier et la tâche.' });
    }
    console.error(erreur);
    return reponse.status(500).json({
      erreur: 'Un problème est survenu. Réessayez dans un instant.',
    });
  }
});

routeur.delete('/:id', autoriserRoles('ouvrier'), async (requete, reponse) => {
  try {
    // 1. Trouver le propriétaire de la ligne
    const resultatProprietaire = await pool.query(
      'SELECT journee.personne_id, journee.jour::text AS jour FROM ligne_travail JOIN journee ON ligne_travail.journee_id = journee.id WHERE ligne_travail.id = $1',
      [requete.params.id],
    );
    const ligne = resultatProprietaire.rows[0];

    if (ligne === undefined) {
      return reponse.status(404).json({ erreur: 'Ligne introuvable.' });
    }

    // Un ouvrier ne peut supprimer que ses propres lignes
    if (
      requete.utilisateur.role === 'ouvrier' &&
      ligne.personne_id !== requete.utilisateur.id
    ) {
      return reponse
        .status(403)
        .json({ erreur: "Vous n'avez pas le droit de faire cette action." });
    }

    // Pas dans le futur, et 31 jours en arrière au maximum
    const jourAutorise = await estJourAutorise(ligne.jour);
    if (jourAutorise !== true) {
      return reponse.status(400).json({
        erreur: 'Vous pouvez modifier aujourd’hui et les 31 derniers jours.',
      });
    }

    // 2. Supprimer la ligne
    await pool.query('DELETE FROM ligne_travail WHERE id = $1', [
      requete.params.id,
    ]);

    return reponse.status(204).send();
  } catch (erreur) {
    console.error(erreur);
    return reponse.status(500).json({
      erreur: 'Un problème est survenu. Réessayez dans un instant.',
    });
  }
});

routeur.put('/:id', autoriserRoles('ouvrier'), async (requete, reponse) => {
  try {
    // 1. Trouver le propriétaire de la ligne (comme dans le DELETE)
    const resultatProprietaire = await pool.query(
      'SELECT journee.personne_id, journee.jour::text AS jour FROM ligne_travail JOIN journee ON ligne_travail.journee_id = journee.id WHERE ligne_travail.id = $1',
      [requete.params.id],
    );
    const ligne = resultatProprietaire.rows[0];

    if (ligne === undefined) {
      return reponse.status(404).json({ erreur: 'Ligne introuvable.' });
    }

    // 2. Un ouvrier ne peut modifier que ses propres lignes
    if (
      requete.utilisateur.role === 'ouvrier' &&
      ligne.personne_id !== requete.utilisateur.id
    ) {
      return reponse
        .status(403)
        .json({ erreur: "Vous n'avez pas le droit de faire cette action." });
    }

    // Pas dans le futur, et 31 jours en arrière au maximum
    const jourAutorise = await estJourAutorise(ligne.jour);
    if (jourAutorise !== true) {
      return reponse.status(400).json({
        erreur: 'Vous pouvez modifier aujourd’hui et les 31 derniers jours.',
      });
    }
    // 12 heures maximum par journée : les AUTRES lignes du jour + la nouvelle valeur
    const resultatTotal = await pool.query(
      'SELECT COALESCE(SUM(heures), 0) AS total FROM ligne_travail WHERE journee_id = (SELECT journee_id FROM ligne_travail WHERE id = $1) AND id <> $1',
      [requete.params.id],
    );
    const dejaSaisi = Number(resultatTotal.rows[0].total);
    if (dejaSaisi + Number(requete.body.heures) > 12) {
      return reponse.status(400).json({
        erreur: `Une journée ne peut pas dépasser 12 heures (déjà ${dejaSaisi} h sur les autres lignes).`,
      });
    }

    // Chantier et tâche : ils doivent exister et être actifs
    const erreurChoix = await verifierChantierEtTache(
      requete.body.chantier_id,
      requete.body.tache_id,
    );
    if (erreurChoix !== null) {
      return reponse.status(400).json({ erreur: erreurChoix });
    }

    // 3. Modifier la ligne
    const { chantier_id, tache_id, heures, commentaire } = requete.body;
    const resultat = await pool.query(
      'UPDATE ligne_travail SET chantier_id = $1, tache_id = $2, heures = $3, commentaire = $4 WHERE id = $5 RETURNING *',
      [chantier_id, tache_id, heures, commentaire, requete.params.id],
    );

    return reponse.json(resultat.rows[0]);
  } catch (erreur) {
    if (
      erreur.code === '23502' ||
      erreur.code === '23503' ||
      erreur.code === '23514' ||
      erreur.code === '22P02'
    ) {
      return reponse
        .status(400)
        .json({ erreur: 'Vérifiez les heures, le chantier et la tâche.' });
    }
    console.error(erreur);
    return reponse.status(500).json({
      erreur: 'Un problème est survenu. Réessayez dans un instant.',
    });
  }
});

export default routeur;

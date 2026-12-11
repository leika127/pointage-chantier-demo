import express from 'express';
import pool from '../db.js';
import autoriserRoles from '../middlewares/autoriserRoles.js';
import autoriserConsultation from '../middlewares/autoriserConsultation.js';

const routeur = express.Router();

routeur.get('/', autoriserConsultation, async (requete, reponse) => {
  if (!requete.query.debut || !requete.query.fin) {
    return reponse
      .status(400)
      .json({ erreur: 'Les dates de début et de fin sont obligatoires.' });
  }
  try {
    const resultat = await pool.query(
      'SELECT absence.id, absence.personne_id, personne.prenom, absence.jour, absence.demi_journee, absence.motif FROM absence JOIN personne ON absence.personne_id = personne.id WHERE absence.jour BETWEEN $1 AND $2 ORDER BY absence.jour, personne.prenom, absence.demi_journee DESC',
      [requete.query.debut, requete.query.fin],
    );
    return reponse.json(resultat.rows);
  } catch (erreur) {
    // Un jour mal écrit, ou qui n'existe pas
    if (erreur.code === '22007' || erreur.code === '22008') {
      return reponse.status(400).json({ erreur: 'Vérifiez la date.' });
    }
    console.error(erreur);
    return reponse
      .status(500)
      .json({ erreur: 'Un problème est survenu. Réessayez dans un instant.' });
  }
});

routeur.put('/', autoriserRoles('secretaire'), async (requete, reponse) => {
  try {
    const { personne_id, jour, demi_journee, motif } = requete.body;
    const resultat = await pool.query(
      'INSERT INTO absence (personne_id, jour, demi_journee, motif) VALUES ($1, $2, $3, $4) ON CONFLICT (personne_id, jour, demi_journee) DO UPDATE SET motif = EXCLUDED.motif RETURNING id, personne_id, jour, demi_journee, motif',
      [personne_id, jour, demi_journee, motif],
    );
    return reponse.json(resultat.rows[0]);
  } catch (erreur) {
    // Un jour mal écrit, ou qui n'existe pas
    if (erreur.code === '22007' || erreur.code === '22008') {
      return reponse.status(400).json({ erreur: 'Vérifiez la date.' });
    }
    if (
      erreur.code === '23502' ||
      erreur.code === '23503' ||
      erreur.code === '23514'
    ) {
      return reponse
        .status(400)
        .json({ erreur: 'Vérifiez le jour, la demi-journée et le motif.' });
    }
    console.error(erreur);
    return reponse
      .status(500)
      .json({ erreur: 'Un problème est survenu. Réessayez dans un instant.' });
  }
});

routeur.delete('/', autoriserRoles('secretaire'), async (requete, reponse) => {
  try {
    const { personne_id, jour, demi_journee } = requete.body;
    const resultat = await pool.query(
      'DELETE FROM absence WHERE personne_id = $1 AND jour = $2 AND demi_journee = $3',
      [personne_id, jour, demi_journee],
    );
    if (resultat.rowCount === 0) {
      return reponse.status(404).json({ erreur: 'Absence introuvable.' });
    }
    return reponse.status(204).send();
  } catch (erreur) {
    // Un jour mal écrit, ou qui n'existe pas
    if (erreur.code === '22007' || erreur.code === '22008') {
      return reponse.status(400).json({ erreur: 'Vérifiez la date.' });
    }
    console.error(erreur);
    return reponse
      .status(500)
      .json({ erreur: 'Un problème est survenu. Réessayez dans un instant.' });
  }
});

export default routeur;

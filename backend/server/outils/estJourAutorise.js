import pool from '../db.js';

// Un ouvrier peut saisir ou modifier les heures d'aujourd'hui
// et des 31 jours d'avant, jamais dans le futur (faille 8 de l'audit).
// « Aujourd'hui » est pris à l'heure de la France : la base est réglée sur l'heure UTC.
const estJourAutorise = async (jour) => {
  const resultat = await pool.query(
    "SELECT $1::date BETWEEN (now() AT TIME ZONE 'Europe/Paris')::date - 31 AND (now() AT TIME ZONE 'Europe/Paris')::date AS autorise",
    [jour],
  );
  return resultat.rows[0].autorise;
};

export default estJourAutorise;

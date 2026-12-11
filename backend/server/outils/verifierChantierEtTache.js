import pool from '../db.js';

// Un chantier ou une tâche désactivé(e) par la secrétaire ne reçoit plus d'heures
// (faille 8 de l'audit). Les heures déjà saisies restent.
// Renvoie le message d'erreur à afficher, ou null si tout va bien.
const verifierChantierEtTache = async (chantierId, tacheId) => {
  const resultat = await pool.query(
    'SELECT (SELECT actif FROM chantier WHERE id = $1) AS chantier_actif, (SELECT actif FROM tache WHERE id = $2) AS tache_actif',
    [chantierId, tacheId],
  );
  const { chantier_actif, tache_actif } = resultat.rows[0];

  if (chantier_actif !== true) {
    return 'Ce chantier n’existe pas ou n’est plus actif.';
  }
  if (tache_actif !== true) {
    return 'Cette tâche n’existe pas ou n’est plus active.';
  }
  return null;
};

export default verifierChantierEtTache;

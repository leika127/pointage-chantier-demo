import jwt from 'jsonwebtoken';
import pool from '../db.js';

// Renvoie le contenu du jeton s'il est valable (bonne signature, pas expiré), sinon null.
const lireJeton = (jeton) => {
  try {
    return jwt.verify(jeton, process.env.JWT_SECRET);
  } catch {
    return null;
  }
};

const verifierJeton = async (requete, reponse, suivant) => {
  const entete = requete.headers.authorization;

  if (entete === undefined || entete.startsWith('Bearer ') === false) {
    return reponse
      .status(401)
      .json({ erreur: 'Connectez-vous pour continuer.' });
  }

  const jeton = entete.slice(7);

  // 1. La signature du jeton
  const contenu = lireJeton(jeton);
  if (contenu === null) {
    return reponse
      .status(401)
      .json({ erreur: 'Votre session a expiré. Reconnectez-vous.' });
  }

  // 2. La personne existe-t-elle encore, et est-elle toujours active ?
  // Le rôle et voit_heures sont relus dans la base : un changement s'applique tout de suite.
  try {
    const resultat = await pool.query(
      'SELECT id, role, actif, voit_heures FROM personne WHERE id = $1',
      [contenu.id],
    );
    const personne = resultat.rows[0];
    if (personne === undefined || personne.actif === false) {
      return reponse
        .status(401)
        .json({
          erreur: 'Votre accès a été retiré. Voyez avec la secrétaire.',
        });
    }
    requete.utilisateur = {
      id: personne.id,
      role: personne.role,
      voit_heures: personne.voit_heures,
    };
    return suivant();
  } catch (erreur) {
    console.error(erreur);
    return reponse
      .status(500)
      .json({ erreur: 'Un problème est survenu. Réessayez dans un instant.' });
  }
};

export default verifierJeton;

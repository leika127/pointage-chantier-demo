import jwt from 'jsonwebtoken';

const verifierJeton = (requete, reponse, suivant) => {
  const entete = requete.headers.authorization;

  if (entete === undefined || entete.startsWith('Bearer ') === false) {
    return reponse.status(401).json({ erreur: 'Connectez-vous pour continuer.' });
  }

  const jeton = entete.slice(7);

  try {
    const contenu = jwt.verify(jeton, process.env.JWT_SECRET);
    requete.utilisateur = contenu;
    return suivant();
  } catch (erreur) {
    return reponse.status(401).json({ erreur: 'Votre session a expiré. Reconnectez-vous.' });
  }
};

export default verifierJeton;

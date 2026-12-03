// Refuse les adresses dont l'id n'est pas un nombre entier positif (ex. /api/lignes/abc).
const verifierId = (requete, reponse, suivant) => {
  if (/^\d+$/.test(requete.params.id) === false) {
    return reponse.status(400).json({ erreur: 'Ce numéro n’est pas valide.' });
  }
  return suivant();
};

export default verifierId;

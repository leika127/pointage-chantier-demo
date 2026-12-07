// Laisse passer la secrétaire, ou une personne qui a l'autorisation « voit_heures »
// (case cochée par la secrétaire dans « Gérer l'équipe »). Sinon : 403.
const autoriserConsultation = (requete, reponse, suivant) => {
  if (
    requete.utilisateur.role === 'secretaire' ||
    requete.utilisateur.voit_heures === true
  ) {
    return suivant();
  }
  return reponse
    .status(403)
    .json({ erreur: "Vous n'avez pas le droit de faire cette action." });
};

export default autoriserConsultation;

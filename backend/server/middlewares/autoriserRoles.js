import verifierId from '../middlewares/verifierId.js';

const autoriserRoles = (...rolesAutorises) => {
  return (requete, reponse, suivant) => {
    if (rolesAutorises.includes(requete.utilisateur.role) === false) {
      return reponse
        .status(403)
        .json({ erreur: "Vous n'avez pas le droit de faire cette action." });
    }
    return suivant();
  };
};

export default autoriserRoles;

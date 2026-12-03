// Met une majuscule à la 1re lettre d'un nom, sans toucher au reste.
// Exemple : '  mur ' → 'Mur' ; 'SARL Maison Bleue' reste 'SARL Maison Bleue'.
const premiereLettreMajuscule = (texte) => {
  if (typeof texte !== 'string') {
    return texte;
  }
  const texteNettoye = texte.trim();
  return texteNettoye.charAt(0).toUpperCase() + texteNettoye.slice(1);
};

export default premiereLettreMajuscule;

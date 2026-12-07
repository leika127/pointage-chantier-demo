// Transforme une date JavaScript en texte « AAAA-MM-JJ », le format de l'API.
export const enTexteAAAAMMJJ = (date) => {
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const jour = String(date.getDate()).padStart(2, '0');
  return `${annee}-${mois}-${jour}`;
};

// Renvoie les 5 jours (du lundi au vendredi) de la semaine qui contient « dateDuJour ».
export const joursDeLaSemaine = (dateDuJour) => {
  const numeroDuJour = dateDuJour.getDay(); // 0 = dimanche, 1 = lundi … 6 = samedi
  const ecartJusquAuLundi = numeroDuJour === 0 ? -6 : 1 - numeroDuJour;

  return [0, 1, 2, 3, 4].map((decalage) => {
    const jour = new Date(
      dateDuJour.getFullYear(),
      dateDuJour.getMonth(),
      dateDuJour.getDate() + ecartJusquAuLundi + decalage,
    );
    return enTexteAAAAMMJJ(jour);
  });
};

// Transforme « 2026-11-09 » en « lundi 9 novembre », pour l'affichage.
export const enFrancais = (texteAAAAMMJJ) => {
  const [annee, mois, jour] = texteAAAAMMJJ.split('-');
  const date = new Date(Number(annee), Number(mois) - 1, Number(jour));
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
};

// Transforme « 2026-10 » en « octobre 2026 », pour l'affichage.
export const enFrancaisMois = (texteMois) => {
  const [annee, numeroMois] = texteMois.split('-');
  return new Date(Number(annee), Number(numeroMois) - 1, 1).toLocaleDateString(
    'fr-FR',
    { month: 'long', year: 'numeric' },
  );
};

// Transforme « 2026-11 » en { debut: '2026-11-01', fin: '2026-11-30' }.
export const bornesDuMois = (texteMois) => {
  const [annee, mois] = texteMois.split('-');
  const premierJour = new Date(Number(annee), Number(mois) - 1, 1);
  const dernierJour = new Date(Number(annee), Number(mois), 0);
  return {
    debut: enTexteAAAAMMJJ(premierJour),
    fin: enTexteAAAAMMJJ(dernierJour),
  };
};

// Transforme « 2026-10-21 » en { debut: '2026-10-19', fin: '2026-10-23' } (du lundi au vendredi).
export const bornesDeLaSemaine = (texteDate) => {
  const [annee, mois, jour] = texteDate.split('-');
  const date = new Date(Number(annee), Number(mois) - 1, Number(jour));
  const jours = joursDeLaSemaine(date);
  return {
    debut: jours[0],
    fin: jours[4],
  };
};

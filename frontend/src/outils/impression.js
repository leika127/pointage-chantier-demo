// Imprime une seule zone de la page, repérée par son id.
// La classe « zone-impression » (voir index.css) est ajoutée juste le temps de l'impression.
export const imprimerZone = (idZone) => {
  const zone = document.getElementById(idZone);
  zone.classList.add('zone-impression');
  window.print();
  zone.classList.remove('zone-impression');
};

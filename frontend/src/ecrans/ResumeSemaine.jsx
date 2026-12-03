import { useState, useEffect } from 'react';

const ResumeSemaine = ({ connexion, debut, fin, surSessionExpiree }) => {
  const [totaux, setTotaux] = useState([]);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    const chargerTotaux = async () => {
      try {
        const reponse = await fetch(`/api/totaux?debut=${debut}&fin=${fin}`, {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        if (reponse.ok === false) {
          throw new Error('Réponse du serveur en erreur');
        }
        setErreur(false);
        setTotaux(await reponse.json());
      } catch {
        setErreur(true);
      }
    };
    chargerTotaux();
  }, [connexion, debut, fin, surSessionExpiree]);

  if (erreur) {
    return (
      <p className="mt-4 text-error">
        Impossible de charger les totaux. Rechargez la page.
      </p>
    );
  }

  return (
    <section className="mt-6">
      <h2 className="text-xl font-bold">Résumé de la semaine</h2>
      <table className="table mt-2">
        <thead>
          <tr>
            <th>Salarié</th>
            <th className="text-right">Heures</th>
            <th className="text-right">Route</th>
            <th className="text-right">Repas</th>
          </tr>
        </thead>
        <tbody>
          {totaux.map((total) => {
            return (
              <tr key={total.id}>
                <td className="font-semibold">{total.prenom}</td>
                <td className="text-right">
                  {total.total_heures.toLocaleString('fr-FR')} h
                </td>
                <td className="text-right">
                  {total.total_route.toLocaleString('fr-FR')} h
                </td>
                <td className="text-right">{total.nb_repas}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
};

export default ResumeSemaine;

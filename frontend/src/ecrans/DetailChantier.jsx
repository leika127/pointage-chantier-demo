import { useState, useEffect } from 'react';

const DetailChantier = ({ connexion, surSessionExpiree }) => {
  const [chantiers, setChantiers] = useState([]);
  const [chantierChoisi, setChantierChoisi] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    const chargerChantiers = async () => {
      try {
        const reponse = await fetch('/api/chantiers', {
          headers: { Authorization: `Bearer ${connexion.jeton}` },
        });
        if (reponse.status === 401) {
          surSessionExpiree();
          return;
        }
        setChantiers(await reponse.json());
      } catch {
        setChantiers([]);
      }
    };
    chargerChantiers();
  }, [connexion, surSessionExpiree]);

  const choisirChantier = async (idChantier) => {
    setChantierChoisi(idChantier);
    if (idChantier === '') {
      setDetail(null);
      return;
    }
    try {
      const reponse = await fetch(`/api/chantiers/${idChantier}/detail`, {
        headers: { Authorization: `Bearer ${connexion.jeton}` },
      });
      if (reponse.status === 401) {
        surSessionExpiree();
        return;
      }
      if (reponse.ok === false) {
        setDetail(null);
        return;
      }
      setDetail(await reponse.json());
    } catch {
      setDetail(null);
    }
  };

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Détail d’un chantier</h2>
      <select
        className="select select-sm mt-2"
        value={chantierChoisi}
        onChange={(evenement) => {
          choisirChantier(evenement.target.value);
        }}
      >
        <option value="">Choisir un chantier</option>
        {chantiers.map((chantier) => {
          return (
            <option key={chantier.id} value={chantier.id}>
              {chantier.nom}
            </option>
          );
        })}
      </select>
      {detail !== null && (
        <div className="mt-4">
          <p className="font-semibold">
            Total : {detail.total_heures.toLocaleString('fr-FR')} h
          </p>
          <div className="mt-2 flex flex-wrap gap-8">
            <table className="table table-sm w-auto">
              <thead>
                <tr>
                  <th>Tâche</th>
                  <th className="text-right">Heures</th>
                </tr>
              </thead>
              <tbody>
                {detail.par_tache.map((ligne) => {
                  return (
                    <tr key={ligne.tache}>
                      <td>{ligne.tache}</td>
                      <td className="text-right">
                        {ligne.heures.toLocaleString('fr-FR')} h
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <table className="table table-sm w-auto">
              <thead>
                <tr>
                  <th>Ouvrier</th>
                  <th className="text-right">Heures</th>
                </tr>
              </thead>
              <tbody>
                {detail.par_personne.map((ligne) => {
                  return (
                    <tr key={ligne.prenom}>
                      <td>{ligne.prenom}</td>
                      <td className="text-right">
                        {ligne.heures.toLocaleString('fr-FR')} h
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};

export default DetailChantier;

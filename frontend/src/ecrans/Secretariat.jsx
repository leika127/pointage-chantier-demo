import { useState } from 'react';
import { joursDeLaSemaine, enFrancais } from '../outils/dates.js';
import ResumeSemaine from './ResumeSemaine.jsx';
import FeuillesSalaries from './FeuillesSalaries.jsx';
import Absences from './Absences.jsx';
import GestionEquipe from './GestionEquipe.jsx';
import GestionChantiers from './GestionChantiers.jsx';
import GestionTaches from './GestionTaches.jsx';
import DetailChantier from './DetailChantier.jsx';
import RecapMois from './RecapMois.jsx';
import MonCompte from './MonCompte.jsx';

const Secretariat = ({ connexion, surDeconnexion, surSessionExpiree }) => {
  const [decalageSemaines, setDecalageSemaines] = useState(0);

  const aujourdhui = new Date();
  const dateDeLaSemaine = new Date(
    aujourdhui.getFullYear(),
    aujourdhui.getMonth(),
    aujourdhui.getDate() + decalageSemaines * 7,
  );
  const jours = joursDeLaSemaine(dateDeLaSemaine);
  const debut = jours[0];
  const fin = jours[4];

  return (
    <main className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Secrétariat</h1>
          <p className="text-base-content/70">
            Bonjour {connexion.personne.prenom} !
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => {
              surDeconnexion();
            }}
          >
            Se déconnecter
          </button>
        </div>
      </div>

      <div className="flex justify-between items-center gap-2 mt-6">
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => {
            setDecalageSemaines(decalageSemaines - 1);
          }}
        >
          ← Semaine précédente
        </button>
        <p className="font-semibold">
          Semaine du {enFrancais(debut)} au {enFrancais(fin)}
        </p>
        <button
          type="button"
          className="btn btn-sm"
          disabled={decalageSemaines >= 0}
          onClick={() => {
            setDecalageSemaines(decalageSemaines + 1);
          }}
        >
          Semaine suivante →
        </button>
      </div>

      <ResumeSemaine
        connexion={connexion}
        debut={debut}
        fin={fin}
        surSessionExpiree={surSessionExpiree}
      />
      <FeuillesSalaries
        connexion={connexion}
        jours={jours}
        debut={debut}
        fin={fin}
        surSessionExpiree={surSessionExpiree}
      />
      <Absences
        connexion={connexion}
        jours={jours}
        debut={debut}
        fin={fin}
        surSessionExpiree={surSessionExpiree}
      />
      <GestionEquipe
        connexion={connexion}
        surSessionExpiree={surSessionExpiree}
      />
      <GestionChantiers
        connexion={connexion}
        surSessionExpiree={surSessionExpiree}
      />
      <GestionTaches
        connexion={connexion}
        surSessionExpiree={surSessionExpiree}
      />
      <DetailChantier
        connexion={connexion}
        surSessionExpiree={surSessionExpiree}
      />
      <RecapMois connexion={connexion} surSessionExpiree={surSessionExpiree} />
      <MonCompte connexion={connexion} surSessionExpiree={surSessionExpiree} />
    </main>
  );
};

export default Secretariat;

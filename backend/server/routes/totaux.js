import express from 'express';
import pool from '../db.js';
import autoriserRoles from '../middlewares/autoriserRoles.js';

const routeur = express.Router();

routeur.get(
  '/',
  autoriserRoles('secretaire'),
  async (requete, reponse) => {
    if (!requete.query.debut || !requete.query.fin) {
      return reponse
        .status(400)
        .json({ erreur: 'Les dates de début et de fin sont obligatoires.' });
    }

    try {
      const periode = [requete.query.debut, requete.query.fin];

      // 1. Les salariés actifs
      const resultatPersonnes = await pool.query(
        "SELECT id, prenom FROM personne WHERE actif = TRUE AND role <> 'secretaire' ORDER BY prenom",
      );

      // 2. Les heures de travail, par personne
      const resultatHeures = await pool.query(
        'SELECT personne_id, SUM(heures) AS total_heures FROM ligne_travail JOIN journee ON ligne_travail.journee_id = journee.id WHERE journee.jour BETWEEN $1 AND $2 GROUP BY personne_id',
        periode,
      );

      // 3. La route et les repas, par personne
      const resultatJournees = await pool.query(
        'SELECT personne_id, SUM(route) AS total_route, COUNT(*) FILTER (WHERE repas) AS nb_repas FROM journee WHERE jour BETWEEN $1 AND $2 GROUP BY personne_id',
        periode,
      );

      // 4. Assembler les totaux de chaque salarié
      const totaux = resultatPersonnes.rows.map((personne) => {
        const sesHeures = resultatHeures.rows.find((ligne) => {
          return ligne.personne_id === personne.id;
        });
        const sesJournees = resultatJournees.rows.find((ligne) => {
          return ligne.personne_id === personne.id;
        });

        return {
          id: personne.id,
          prenom: personne.prenom,
          total_heures:
            sesHeures === undefined ? 0 : Number(sesHeures.total_heures),
          total_route:
            sesJournees === undefined ? 0 : Number(sesJournees.total_route),
          nb_repas:
            sesJournees === undefined ? 0 : Number(sesJournees.nb_repas),
        };
      });

      return reponse.json(totaux);
    } catch (erreur) {
      // Une date mal écrite, ou qui n'existe pas
      if (erreur.code === '22007' || erreur.code === '22008') {
        return reponse
          .status(400)
          .json({ erreur: 'Vérifiez les dates de début et de fin.' });
      }
      console.error(erreur);
      return reponse.status(500).json({
        erreur: 'Un problème est survenu. Réessayez dans un instant.',
      });
    }
  },
);

export default routeur;

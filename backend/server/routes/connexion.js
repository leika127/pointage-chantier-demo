import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db.js';

const routeur = express.Router();

routeur.get('/personnes', async (requete, reponse) => {
  try {
    const resultat = await pool.query(
      'SELECT id, prenom FROM personne WHERE actif = true ORDER BY prenom',
    );
    return reponse.json(resultat.rows);
  } catch (erreur) {
    console.error(erreur);
    return reponse
      .status(500)
      .json({ erreur: 'Un problème est survenu. Réessayez dans un instant.' });
  }
});

routeur.post('/', async (requete, reponse) => {
  try {
    const { personne_id, code } = requete.body;
    if (
      personne_id === undefined ||
      code === undefined ||
      /^\d+$/.test(personne_id) === false
    ) {
      return reponse
        .status(400)
        .json({ erreur: 'Choisissez votre nom et tapez votre code.' });
    }
    // 1. Chercher la personne active
    const resultat = await pool.query(
      'SELECT id, prenom, role, code_hash, code_provisoire, voit_heures FROM personne WHERE id = $1 AND actif = true',
      [personne_id],
    );

    const personne = resultat.rows[0];

    if (personne === undefined) {
      return reponse.status(401).json({ erreur: 'Code incorrect. Réessayez.' });
    }

    // 2. Vérifier le code
    const codeValide = await bcrypt.compare(code, personne.code_hash);

    if (codeValide === false) {
      return reponse.status(401).json({ erreur: 'Code incorrect. Réessayez.' });
    }

    // 3. Fabriquer le jeton, valable 12 heures
    const jeton = jwt.sign(
      {
        id: personne.id,
        role: personne.role,
        voit_heures: personne.voit_heures,
      },
      process.env.JWT_SECRET,
      { expiresIn: '12h' },
    );

    return reponse.json({
      jeton: jeton,
      personne: {
        id: personne.id,
        prenom: personne.prenom,
        role: personne.role,
        code_provisoire: personne.code_provisoire,
        voit_heures: personne.voit_heures,
      },
    });
  } catch (erreur) {
    console.error(erreur);
    return reponse
      .status(500)
      .json({ erreur: 'Un problème est survenu. Réessayez dans un instant.' });
  }
});

export default routeur;

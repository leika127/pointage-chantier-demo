import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import limiterConnexion from '../middlewares/limiterConnexion.js';
import limiterCodeOublie from '../middlewares/limiterCodeOublie.js';
import crypto from 'node:crypto';
import envoyerEmail from '../outils/envoyerEmail.js';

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

routeur.post('/', limiterConnexion, async (requete, reponse) => {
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
      'SELECT id, prenom, role, code_hash, code_provisoire, voit_heures, bloque_jusqua > now() AS bloque FROM personne WHERE id = $1 AND actif = true',
      [personne_id],
    );

    const personne = resultat.rows[0];

    if (personne === undefined) {
      return reponse.status(401).json({ erreur: 'Code incorrect. Réessayez.' });
    }

    // Compte bloqué après trop de codes faux (faille 3 de l'audit)
    if (personne.bloque === true) {
      return reponse.status(429).json({
        erreur: 'Trop d’essais pour ce compte. Réessayez dans 15 minutes.',
      });
    }

    // 2. Vérifier le code
    const codeValide = await bcrypt.compare(code, personne.code_hash);

    if (codeValide === false) {
      // On compte l'échec ; au 5e, le compte est bloqué 15 minutes
      const resultatEchec = await pool.query(
        `UPDATE personne
        SET echecs_connexion = CASE WHEN echecs_connexion + 1 >= 5 THEN 0 ELSE echecs_connexion + 1 END,
        bloque_jusqua = CASE WHEN echecs_connexion + 1 >= 5 THEN now() + interval '15 minutes' ELSE bloque_jusqua END
        WHERE id = $1
        RETURNING bloque_jusqua > now() AS bloque`,
        [personne.id],
      );
      if (resultatEchec.rows[0].bloque === true) {
        console.warn(
          `Compte bloqué 15 minutes après 5 codes faux : personne ${personne.id}`,
        );
      }
      return reponse.status(401).json({ erreur: 'Code incorrect. Réessayez.' });
    }
    // Code bon : on efface les échecs et un ancien blocage
    await pool.query(
      'UPDATE personne SET echecs_connexion = 0, bloque_jusqua = NULL WHERE id = $1',
      [personne.id],
    );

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
// Code oublié : envoie un lien pour choisir un nouveau code, à l'adresse e-mail enregistrée.
// La réponse est toujours la même, pour ne pas révéler qui a une adresse e-mail.
routeur.post('/code-oublie', limiterCodeOublie, async (requete, reponse) => {
  const message =
    'Si une adresse e-mail est enregistrée pour ce compte, un lien vient d’y être envoyé. Pensez à regarder dans les courriers indésirables.';
  try {
    const { personne_id } = requete.body;
    if (personne_id === undefined || /^\d+$/.test(personne_id) === false) {
      return reponse.status(400).json({ erreur: 'Choisissez votre nom.' });
    }

    // 1. Le jeton secret (envoyé dans le lien) et son empreinte (gardée dans la base)
    const jeton = crypto.randomBytes(32).toString('hex');
    const empreinte = crypto.createHash('sha256').update(jeton).digest('hex');

    // 2. On l'enregistre, valable 30 minutes, seulement si la personne est active et a un e-mail
    const resultat = await pool.query(
      "UPDATE personne SET reinit_hash = $1, reinit_expire = now() + interval '30 minutes' WHERE id = $2 AND actif = true AND email IS NOT NULL RETURNING email",
      [empreinte, personne_id],
    );
    if (resultat.rows.length === 0) {
      return reponse.json({ message: message });
    }

    // 3. On envoie le lien par e-mail
    const adresseApp = process.env.APP_URL || 'http://localhost:5173';
    await envoyerEmail({
      destinataire: resultat.rows[0].email,
      sujet: 'Pointage chantier : choisir un nouveau code',
      texte: `Bonjour,

Pour choisir un nouveau code, ouvrez ce lien dans les 30 minutes :
${adresseApp}/?jeton=${jeton}

Si vous n'avez rien demandé, ignorez ce message : votre code actuel ne change pas.`,
    });
    return reponse.json({ message: message });
  } catch (erreur) {
    console.error(erreur);
    return reponse
      .status(500)
      .json({ erreur: 'Un problème est survenu. Réessayez dans un instant.' });
  }
});
// Nouveau code choisi depuis le lien reçu par e-mail.
// Le lien ne sert qu'une fois : le jeton est effacé dès que le code est changé.
routeur.post('/nouveau-code', limiterConnexion, async (requete, reponse) => {
  try {
    const { jeton, code } = requete.body;
    if (typeof jeton !== 'string' || /^\d{4}$/.test(code) === false) {
      return reponse
        .status(400)
        .json({ erreur: 'Le code doit contenir 4 chiffres.' });
    }

    const empreinte = crypto.createHash('sha256').update(jeton).digest('hex');
    const codeHash = await bcrypt.hash(code, 10);

    const resultat = await pool.query(
      'UPDATE personne SET code_hash = $1, code_provisoire = false, reinit_hash = NULL, reinit_expire = NULL, echecs_connexion = 0, bloque_jusqua = NULL WHERE reinit_hash = $2 AND reinit_expire > now() AND actif = true RETURNING prenom',
      [codeHash, empreinte],
    );
    if (resultat.rows.length === 0) {
      return reponse.status(400).json({
        erreur:
          'Ce lien n’est plus valable. Demandez-en un nouveau avec « Code oublié ? ».',
      });
    }

    return reponse.json({
      message: `C’est noté, ${resultat.rows[0].prenom} : votre nouveau code est enregistré. Vous pouvez vous connecter.`,
    });
  } catch (erreur) {
    console.error(erreur);
    return reponse
      .status(500)
      .json({ erreur: 'Un problème est survenu. Réessayez dans un instant.' });
  }
});

export default routeur;

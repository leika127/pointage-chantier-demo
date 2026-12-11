import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import routeurTaches from './routes/taches.js';
import routeurChantiers from './routes/chantiers.js';
import routeurPersonnes from './routes/personnes.js';
import routeurLignes from './routes/lignes.js';
import routeurAbsences from './routes/absences.js';
import routeurConnexion from './routes/connexion.js';
import verifierJeton from './middlewares/verifierJeton.js';
import routeurTotaux from './routes/totaux.js';

const app = express();
// En-têtes de sécurité : pas d'affichage de l'app dans le cadre d'un autre site,
// sources autorisées (CSP), X-Powered-By retiré…
app.use(helmet());
const port = process.env.PORT;

app.use(express.json());
app.use('/api/connexion', routeurConnexion);
app.use('/api/taches', verifierJeton, routeurTaches);
app.use('/api/chantiers', verifierJeton, routeurChantiers);
app.use('/api/personnes', verifierJeton, routeurPersonnes);
app.use('/api/lignes', verifierJeton, routeurLignes);
app.use('/api/absences', verifierJeton, routeurAbsences);
app.use('/api/totaux', verifierJeton, routeurTotaux);
// Vérification rapide : l'API répond-elle ? (sans jeton)
app.get('/api/sante', (requete, reponse) => {
  return reponse.json({ message: 'API pointage chantier en ligne' });
});

// Une adresse /api/… inconnue : erreur 404 en JSON
app.use('/api', (requete, reponse) => {
  return reponse.status(404).json({ erreur: 'Adresse inconnue.' });
});

app.listen(port, () => {
  console.log(`serveur démarré sur http://localhost:${port}`);
  return;
});

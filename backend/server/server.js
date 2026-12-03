import 'dotenv/config';
import express from 'express';
import routeurTaches from './routes/taches.js';
import routeurChantiers from './routes/chantiers.js';
import routeurPersonnes from './routes/personnes.js';
import routeurLignes from './routes/lignes.js';
import routeurAbsences from './routes/absences.js';
import routeurConnexion from './routes/connexion.js';
import verifierJeton from './middlewares/verifierJeton.js';
import routeurTotaux from './routes/totaux.js';

const app = express();
const port = process.env.PORT;

app.use(express.json());
app.use('/api/connexion', routeurConnexion);
app.use('/api/taches', verifierJeton, routeurTaches);
app.use('/api/chantiers', verifierJeton, routeurChantiers);
app.use('/api/personnes', verifierJeton, routeurPersonnes);
app.use('/api/lignes', verifierJeton, routeurLignes);
app.use('/api/absences', verifierJeton, routeurAbsences);
app.use('/api/totaux', verifierJeton, routeurTotaux);
app.get('/', (requete, reponse) => {
  return reponse.json({ message: 'API pointage chantier en ligne' });
});

app.listen(port, () => {
  console.log(`serveur démarré sur http://localhost:${port}`);
  return;
});

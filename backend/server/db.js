import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;
// Les colonnes DATE (code 1082) sont renvoyées telles quelles, en texte 'AAAA-MM-JJ'
pg.types.setTypeParser(1082, (valeur) => {
  return valeur;
});

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

export default pool;

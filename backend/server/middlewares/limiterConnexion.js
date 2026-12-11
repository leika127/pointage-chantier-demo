import { rateLimit } from 'express-rate-limit';

// Protège la connexion contre les essais de codes en série :
// au plus 5 codes faux en 15 minutes depuis une même adresse IP.
// Ensuite, réponse 429 jusqu'à la fin des 15 minutes.
const limiterConnexion = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { erreur: 'Trop d’essais. Réessayez dans 15 minutes.' },
});

export default limiterConnexion;

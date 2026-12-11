import { rateLimit } from 'express-rate-limit';

// « Code oublié » : au plus 3 demandes en 15 minutes depuis une même adresse IP,
// pour ne pas inonder la boîte e-mail ni épuiser le quota gratuit de Brevo.
// Toutes les demandes comptent (pas de skipSuccessfulRequests : la route répond toujours 200).
const limiterCodeOublie = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { erreur: 'Trop de demandes. Réessayez dans 15 minutes.' },
});

export default limiterCodeOublie;

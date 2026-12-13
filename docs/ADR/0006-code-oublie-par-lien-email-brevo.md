# 0006. Gérer le « Code oublié ? » par un lien à usage unique envoyé avec l'API de Brevo

- **Statut** : Accepté
- **Date** : 08/12/2026

## Contexte

Un ouvrier qui oublie son code demande un « Nouveau code » à la secrétaire. Mais **la secrétaire elle-même** n'a personne pour lui en redonner un. Il faut un moyen sûr de retrouver l'accès, sans développeur. L'hébergeur gratuit choisi pour la mise en ligne bloque l'envoi d'e-mails en SMTP.

## Décision

- L'écran du code propose **« Code oublié ? »** à tout le monde, avec la **même réponse** pour tous, qu'il y ait une adresse e-mail ou non (pour ne pas révéler qui en a une).
- L'API crée un **jeton au hasard** (`crypto.randomBytes(32)`), ne garde en base que son **empreinte SHA-256** (`personne.reinit_hash`) et une date limite de **30 minutes** (`reinit_expire`).
- Le lien `APP_URL/?jeton=…` est envoyé par l'**API HTTP de Brevo** (clé `BREVO_API_KEY`). L'application lit le jeton puis l'**efface** de la barre d'adresse.
- Le lien ne sert **qu'une fois** : `POST /api/connexion/nouveau-code` efface l'empreinte dans la même requête `UPDATE` qui change le code.
- Tout changement de code (soi-même ou « Nouveau code ») efface aussi un lien en cours (faille 6 de l'audit).
- 3 demandes au plus en 15 minutes par adresse IP (`limiterCodeOublie`).

## Conséquences

- ✅ La secrétaire retrouve son accès seule.
- ✅ Une fuite de la base ne donne pas de lien utilisable (seulement des empreintes).
- ✅ Un lien volé expire vite, et ne sert qu'une fois.
- ⚠️ Sans nom de domaine, Brevo envoie depuis une adresse `…brevosend.com` : l'e-mail peut arriver dans les **indésirables**.
- ⚠️ La clé Brevo est **désactivée après 90 jours sans servir**, et elle a une date d'expiration : tester « Code oublié ? » régulièrement, et renouveler la clé avant.
- ⚠️ En développement, sans `BREVO_API_KEY`, l'e-mail est affiché dans le terminal : ne jamais publier ces journaux.

## Solutions écartées

- **SMTP (Gmail, etc.)** : bloqué par l'hébergeur gratuit.
- **Question secrète** : facile à deviner, et à retenir en plus du code.
- **Code envoyé par SMS** : payant.

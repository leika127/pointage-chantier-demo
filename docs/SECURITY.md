# Politique de sécurité — Pointage chantier (version de démonstration)

Ce dépôt est une **copie anonymisée** d'une application réelle, utilisée par une entreprise de peinture. Ce document dit **comment l'application est protégée**, **comment signaler un problème** et **quoi faire en cas d'incident**. Le détail de l'audit de sécurité est dans [audit.md](audit.md), et les choix techniques dans les [ADR](ADR/README.md).

La démo tourne **uniquement en local** (Docker) avec des **données fictives**. Les mesures propres à la mise en ligne du projet réel (hébergement, HTTPS, compte de base limité, gestion des clés en production) ne sont pas décrites ici.

## Versions suivies

| Version | Corrections de sécurité |
|---|---|
| `main` | ✅ oui, reprises du projet réel |
| `dev` | ✅ oui, avant la fusion dans `main` |
| anciennes versions | ❌ non |

## Signaler une vulnérabilité

- **Ne pas** décrire la faille dans un ticket public (*issue*).
- Prévenir **directement le développeur** par un message privé sur GitHub (compte `leika127`), en donnant : ce qui a été fait, ce qui a été vu, et si possible le message d'erreur.
- Une faille trouvée dans la démo concerne **aussi** le projet réel : elle y sera corrigée en priorité, puis reportée ici.
- **Ne jamais** joindre un code, un mot de passe ou une clé à un signalement.

## Mesures de sécurité en place

### Connexion et comptes

- Code personnel à 4 chiffres, **haché** avec `bcrypt`, jamais renvoyé par l'API ([ADR 0003](ADR/0003-connexion-prenom-code-4-chiffres-jwt.md)).
- Code **provisoire** donné par la secrétaire, à changer à la 1re connexion ; l'ancien code est exigé pour tout changement ensuite.
- Jeton JWT signé, valable 12 heures ; la personne, son rôle et ses droits sont **relus dans la base à chaque requête** ([ADR 0004](ADR/0004-droits-relus-en-base-a-chaque-requete.md)).
- **Limite des essais** : 5 erreurs en 15 minutes par adresse IP, et blocage de 15 minutes d'un compte après 5 codes faux de suite ([ADR 0007](ADR/0007-limiter-les-essais-ip-et-compte.md)).
- **« Code oublié ? »** : lien à usage unique, valable 30 minutes, seule son empreinte SHA-256 est gardée ; même réponse pour tout le monde ([ADR 0006](ADR/0006-code-oublie-par-lien-email-brevo.md)). En local, sans clé Brevo, l'e-mail est affiché dans le terminal du backend.

### Droits

- 2 rôles (`ouvrier`, `secretaire`) et une autorisation de lecture `voit_heures` ([ADR 0002](ADR/0002-pas-de-role-patron-autorisation-voit-heures.md)).
- Un ouvrier ne voit et ne modifie que **sa** journée (contrôle du propriétaire, 403 sinon).
- Règles de saisie vérifiées par l'API : 31 jours, 12 h par jour, chantiers et tâches actifs ([ADR 0008](ADR/0008-regles-de-saisie-cote-serveur.md)).

### Données

- Requêtes SQL **paramétrées** : pas d'injection SQL.
- Minimisation : l'écran public « Qui êtes-vous ? » ne reçoit que `id` et `prenom`.
- Export CSV protégé contre l'injection de formules.

### Navigateur

- En-têtes de sécurité par `helmet` : CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy` ; `X-Powered-By` retiré.
- Aucun CORS ouvert : en développement, le proxy de Vite transmet les appels à l'API.

### Vérifications automatiques

- **Intégration continue** (GitHub Actions, [`ci.yml`](../.github/workflows/ci.yml)) à chaque push et Pull Request vers `dev` ou `main` : ESLint, construction du site, syntaxe du backend, `npm audit` des dépendances de production, scripts SQL sur une base jetable, puis tests de fumée de l'API (401, 403, 400, en-têtes de sécurité).

## Règles pour les secrets

| Secret | Où il vit | Jamais |
|---|---|---|
| `backend/.env` (mots de passe de la base locale, `JWT_SECRET`) | sur le poste du développeur, ignoré par Git | dans le dépôt, un chat, une capture |
| Lien « Code oublié ? » affiché dans le terminal | le terminal, le temps du test | dans un message ou une capture (masquer le jeton) |
| Codes personnels | dans la tête de chacun | notés, donnés à quelqu'un d'autre |

Règle générale : **un secret qui a circulé (chat, capture, fichier envoyé) est remplacé.** Le code `1234` est réservé aux données de démonstration.

## Que faire en cas d'incident

| Situation | Action dans l'application |
|---|---|
| **Un salarié quitte l'entreprise** | « Gérer l'équipe » → **Retirer** : l'accès est coupé tout de suite, ses heures restent. |
| **Un code a été vu ou donné** | « Gérer l'équipe » → **Nouveau code**, puis la personne choisit un nouveau code. |
| **Un compte est bloqué** (5 codes faux) | Ouvrier : **Nouveau code** par la secrétaire. Secrétaire : attendre 15 minutes, ou « Code oublié ? ». |
| **Téléphone perdu ou volé** | **Nouveau code** pour la personne, puis **Retirer** et **Réactiver** pour couper tout de suite le jeton du téléphone. |
| **`JWT_SECRET` divulgué** | le remplacer dans `backend/.env` et relancer l'API : tous les jetons deviennent invalides, chacun se reconnecte. |

## Entretien régulier

| Quand | Quoi |
|---|---|
| Tous les mois | `npm outdated` et `npm audit` (racine, `backend`, `frontend`), sur une branche, puis tests ; jamais `npm audit fix --force` |
| À chaque évolution du projet réel | reporter les corrections dans la démo, en gardant les données fictives |
| Après une grosse évolution | refaire un audit et le noter dans [audit.md](audit.md) |

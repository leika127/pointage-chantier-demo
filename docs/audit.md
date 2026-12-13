# Audit de sécurité — Pointage chantier

| | |
|---|---|
| **Application** | Pointage chantier (projet réel pour une entreprise de peinture ; cette démo en reprend le code) |
| **Date de l'audit** | 09/12/2026 |
| **Corrections** | du 09/12/2026 au 11/12/2026 (releases 9 à 16) |
| **Réalisé par** | le développeur du projet, avec l'aide de Claude (Anthropic) |
| **Résultat** | **8 failles trouvées, 8 corrigées et testées.** 3 risques résiduels acceptés et surveillés. |

> **Version de démonstration** : cet audit a été réalisé sur l'application réelle, en ligne. Toutes les corrections du **code** (failles 1 à 6 et 8) sont reprises dans cette démo. La faille 7 et les points marqués « mise en ligne » concernent l'hébergement du projet réel, qui n'est pas repris ici.

---

## 1. Périmètre

- **L'API** Express (`backend/server`) : connexion, jetons, rôles, contrôle du propriétaire, toutes les routes.
- **L'interface** React (`frontend/src`) : affichage des données, stockage local, export CSV, impression.
- **La mise en ligne** : hébergeur (service web, variables d'environnement, en-têtes HTTP), base de données en ligne (comptes), Brevo (e-mails).
- **Le dépôt Git** : présence de secrets, fichiers ignorés.

Hors périmètre : la sécurité des téléphones et de l'ordinateur de l'entreprise, et celle de l'hébergeur, de la base en ligne et de Brevo eux-mêmes.

## 2. Méthode

1. **Relecture du code**, route par route, avec une grille inspirée de l'**OWASP Top 10** : contrôle d'accès, authentification, injection, configuration, données sensibles, dépendances.
2. **Tests sans risque sur l'application en ligne** : uniquement des requêtes qui ne modifient aucune donnée réelle (jetons falsifiés, adresses inexistantes, en-têtes HTTP, fichiers sensibles, CORS).
3. **Tests d'attaque en local** (base Docker, données de test) avec REST Client (`backend/requetes.http`), pour chaque faille : le test **échoue avant** la correction et **réussit après**.
4. **Vérification en ligne** après chaque release, sans toucher aux codes ni aux feuilles réelles de l'équipe.

Échelle de gravité utilisée :

| Gravité | Sens |
|---|---|
| 🔴 Élevée | accès à des données ou à des actions qui ne devraient pas l'être, facile à exploiter |
| 🟠 Moyenne | exploitable dans un cas précis (vol de jeton, fichier piégé, faille ailleurs dans le code) |
| 🟡 Faible | pas d'accès indu, mais des données fausses ou des erreurs 500 |

## 3. Ce qui était déjà solide

| Point contrôlé | Résultat |
|---|---|
| Jeton falsifié, modifié ou expiré | refusé (401) : signature vérifiée avec `JWT_SECRET` |
| Injection SQL | aucune : toutes les requêtes sont **paramétrées** (`$1`, `$2`…) |
| Injection de script (XSS) | aucune : React **échappe** tout ce qu'il affiche ; aucun `dangerouslySetInnerHTML` |
| Codes personnels | **hachés** avec `bcrypt` ; `code_hash` jamais renvoyé par l'API |
| Fichiers secrets (`/.env`, `/backend/.env`…) | inaccessibles en ligne : seuls les fichiers du site construit sont servis |
| CORS | pas ouvert : le site et l'API ont la même adresse |
| Secrets dans Git | aucun : `.env` et la sauvegarde sont dans `.gitignore` |
| Contrôle des rôles et du propriétaire | un ouvrier ne voit et ne saisit que **sa** journée (403 sinon) |
| Transport (mise en ligne) | HTTPS partout, connexion à la base chiffrée et vérifiée (`sslmode=verify-full`) |
| Limite des essais par adresse IP | en place depuis le 08/12/2026 |

## 4. Failles trouvées et corrections

| N° | Faille | Gravité | Correction | Release | Date |
|---|---|---|---|---|---|
| 1 | Accès gardé jusqu'à 12 h après « Retirer » | 🔴 Élevée | droits relus dans la base à chaque requête | 9 | 09/12 |
| 2 | Injection de formule dans l'export CSV | 🟠 Moyenne | cellules protégées (`protegerCellule`) | 10 | 09/12 |
| 3 | Essais de codes depuis beaucoup d'adresses IP | 🔴 Élevée | blocage **par compte** après 5 codes faux | 14 | 10/12 |
| 4 | En-têtes de sécurité HTTP absents | 🟠 Moyenne | `helmet` | 11 | 09/12 |
| 5 | Changer son code sans donner l'ancien | 🟠 Moyenne | `ancien_code` exigé + limiteur | 12 | 09/12 |
| 6 | Lien « Code oublié ? » encore valable après un changement de code | 🟠 Moyenne | lien effacé à chaque changement de code | 12 | 09/12 |
| 7 | Compte propriétaire de la base utilisé par l'application (mise en ligne) | 🟠 Moyenne | compte de base limité | configuration | 11/12 |
| 8 | Contrôles de saisie manquants, erreurs 500 | 🟡 Faible | règles vérifiées par l'API | 15 | 10/12 |

### Faille 1 — Accès gardé après « Retirer » 🔴

- **Constat** : `verifierJeton` lisait le rôle et les droits **dans le jeton**, valable 12 heures.
- **Scénario** : un salarié quitte l'entreprise ; la secrétaire le retire ; il peut encore consulter et saisir pendant 12 heures.
- **Correction** : `verifierJeton` relit la personne (`id`, `role`, `actif`, `voit_heures`) à chaque requête ; retiré → 401 « Votre accès a été retiré. Voyez avec la secrétaire. ». Voir [ADR 0004](ADR/0004-droits-relus-en-base-a-chaque-requete.md).
- **Test** : connexion de Paul, « Retirer », puis requête avec l'ancien jeton → 401.

### Faille 2 — Injection de formule dans le CSV 🟠

- **Constat** : l'export CSV du récapitulatif recopiait les noms de chantiers tels quels.
- **Scénario** : un chantier nommé `=1+1` (ou une formule plus dangereuse) est **exécuté** par Excel à l'ouverture du fichier.
- **Correction** : `protegerCellule` dans `RecapMois.jsx` : chaque cellule entre guillemets (guillemets internes doublés) et une apostrophe devant un texte qui commence par `=`, `+`, `-`, `@`, une tabulation ou un retour chariot.
- **Test** : avec LibreOffice, `=1+1` affichait 2 avant, du texte après ; les nombres restent des nombres. À confirmer sur l'Excel de la secrétaire.

### Faille 3 — Essais de codes depuis beaucoup d'adresses IP 🔴

- **Constat** : 10 000 codes possibles, et une limite **par adresse IP** seulement.
- **Scénario** : un pirate connaît les prénoms (écran public « Qui êtes-vous ? ») et change d'adresse IP pour essayer tous les codes d'un salarié.
- **Correction** : colonnes `echecs_connexion` et `bloque_jusqua` ; au 5e code faux, compte bloqué 15 minutes, **même pour le bon code** ; message dans les journaux. Voir [ADR 0007](ADR/0007-limiter-les-essais-ip-et-compte.md).
- **Test** : 5 codes faux → « Compte bloqué » dans les journaux ; bon code → 429 « pour ce compte » avec `RateLimit: r=4` (preuve que ce n'est pas le limiteur IP) ; fin seule après 15 minutes ; déblocage par le lien et par « Nouveau code ».

### Faille 4 — En-têtes de sécurité absents 🟠

- **Constat** : aucune protection du navigateur activée ; `X-Powered-By: Express` révélait la technologie.
- **Scénario** : affichage de l'application dans le cadre d'un autre site (clickjacking), chargement de scripts venus d'ailleurs en cas d'injection.
- **Correction** : `helmet` 9 dans `server.js`, avant les routes : HSTS, CSP (`default-src 'self'`), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` ; `X-Powered-By` retiré.
- **Test** : en-têtes vérifiés en ligne ; aucune erreur CSP dans la console ; logo, impression et CSV fonctionnent.

### Faille 5 — Changer son code sans l'ancien 🟠

- **Constat** : `PATCH /personnes/moi/code` acceptait un nouveau code avec le seul jeton.
- **Scénario** : quelqu'un trouve un téléphone resté connecté et change le code du salarié, qui perd son accès.
- **Correction** : `ancien_code` exigé dès que le code n'est plus provisoire (400 « Votre code actuel est incorrect. »), et `limiterConnexion` sur cette route.
- **Test** : avec le code actuel → 200 ; sans → 400 ; code actuel faux → 400 ; 1re connexion (code provisoire) → toujours possible sans l'ancien.

### Faille 6 — Lien « Code oublié ? » valable après un changement de code 🟠

- **Constat** : un lien demandé restait valable 30 minutes, même si le code était changé autrement entre-temps.
- **Scénario** : un e-mail de réinitialisation lu par un tiers permet de reprendre le compte après que la personne a déjà changé son code.
- **Correction** : `reinit_hash` et `reinit_expire` effacés par **tout** changement de code (`/moi/code` et « Nouveau code »). Voir [ADR 0006](ADR/0006-code-oublie-par-lien-email-brevo.md).
- **Test** : lien demandé, puis « Nouveau code » pour la secrétaire, puis lien utilisé → 400 « Ce lien n'est plus valable… ».

### Faille 7 — Compte propriétaire de la base utilisé par l'application 🟠 (mise en ligne)

- **Constat** : en ligne, l'application se connectait à la base avec le compte **propriétaire**, qui peut supprimer des tables et créer des comptes.
- **Scénario** : en cas de faille dans le code, l'attaquant obtient tous les pouvoirs sur la base.
- **Correction** : un compte limité aux **lignes** des tables (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, et les séquences) ; le mot de passe du compte propriétaire a été changé et n'est pas conservé (principe du **moindre privilège**).
- **Test** : droits vérifiés avec `has_table_privilege` (`TRUNCATE` refusé), puis lecture, ajout, modification et suppression testés en ligne.
- **Dans la démo** : non repris, car la démo tourne uniquement en local avec Docker.

### Faille 8 — Contrôles de saisie manquants 🟡

- **Constat** : n'importe quelle date (1900, 2099), un chantier ou une tâche désactivé, plusieurs lignes dépassant 24 h par jour acceptés ; une date mal écrite (`2026-02-30`, `abc`) provoquait une erreur 500.
- **Scénario** : récapitulatif faux pour la secrétaire, ou heures saisies à l'avance.
- **Correction** : aujourd'hui et 31 jours en arrière (heure de France), 12 h au plus par jour, chantier et tâche actifs, dates et heures invalides → 400. Voir [ADR 0008](ADR/0008-regles-de-saisie-cote-serveur.md).
- **Test** : 32 tests (S1 à S32 dans `requetes.http`), dont les bornes exactes (31 jours accepté, 12 h tout juste acceptées).

## 5. Risques résiduels acceptés

| Risque | Pourquoi il est accepté | Surveillance |
|---|---|---|
| **Code à 4 chiffres** | choix de simplicité pour le chantier ; blocage par compte et par IP, journaux | passer à 6 chiffres si des blocages suspects apparaissent dans les journaux |
| **2 failles « moderate » dans `minimatch`** (via `nodemon`) | outil de développement seulement, jamais en ligne ; le correctif proposé rétrograde `nodemon` | `npm outdated` et `npm audit` une fois par mois dans `backend` |
| **Jeton dans le `localStorage`** | lisible seulement par un script injecté : React échappe tout, la CSP bloque les scripts externes | toute nouvelle bibliothèque d'affichage est vérifiée |
| **Temps de réponse de « Code oublié ? »** | un peu plus long quand un e-mail part : peut indiquer qui a une adresse e-mail. Seule la secrétaire en a une, ce qui n'apprend rien | — |
| **Liste des prénoms publique** | nécessaire à l'écran « Qui êtes-vous ? » ; ne contient que `id` et `prenom` | — |

## 6. Recommandations pour la suite

1. **Tous les mois** : `npm outdated` et `npm audit` dans la racine, `backend` et `frontend` ; jamais `npm audit fix --force`.
2. **Tous les 2 mois** : tester « Code oublié ? » (sinon la clé Brevo se désactive après 90 jours) ; renouveler la clé avant son expiration.
3. **Au lancement** : vérifier que la secrétaire a une adresse e-mail dans « Mon compte » ; surveiller les journaux du serveur (`permission denied`, `Compte bloqué`).
4. **Avant chaque nouvelle colonne** : migration sur la base en ligne **avant** la release.
5. **Nom de domaine** : authentifier l'envoi des e-mails (DNS) pour qu'ils n'arrivent plus dans les indésirables.
6. **Refaire un audit** après chaque grosse évolution (nouveau rôle, nouvelle donnée personnelle, nouveau service).

Voir aussi la [politique de sécurité](SECURITY.md) et les [décisions d'architecture](ADR/README.md).

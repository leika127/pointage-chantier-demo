# 🖌️ Pointage chantier

Application web de **pointage des heures sur chantier**, développée pour une **vraie entreprise de peinture** afin de remplacer sa feuille d'heures papier.

> 🚧 **Statut : en phase de finalisation.** Un test en conditions réelles avec l'équipe de l'entreprise est prévu prochainement.

> ℹ️ **Version de démonstration.** Ce dépôt est une copie anonymisée du projet. Le nom de l'entreprise, son logo, les prénoms des salariés et les noms des chantiers ont été remplacés par des données fictives (« Peinture Démo », Alex, Sam, Jordan, Léo, Camille…). Le code est identique à celui du projet réel.

---

## 🎯 Contexte

Dans l'entreprise, chaque ouvrier remplissait chaque semaine une feuille papier : chantiers, heures par tâche, temps de route et repas. La secrétaire recopiait ensuite ces informations.

J'ai mené le projet **de A à Z**, en solo, en parallèle de ma formation à Ada Tech School :
- **recueil des besoins** avec le dirigeant : règles de saisie (heures au quart d'heure, route en aller-retour par jour, repas oui / non…), rôles et accès ;
- **prototype**, validé par l'entreprise ;
- **conception** de la base de données et de l'API ;
- **développement** du back-end et du front-end ;
- **ajustements** au fil des retours de l'entreprise (par exemple, le retrait d'un rôle « patron » devenu inutile, et la confirmation du rôle de la secrétaire).

## ✨ Fonctionnalités

### 👷 Ouvrier (sur smartphone)
- Connexion simple : choix de son prénom, puis **code à 4 chiffres**. Le code provisoire est remplacé par un code personnel à la première connexion.
- Lien **« Code oublié ? »** : un lien de réinitialisation est envoyé par e-mail (valable 30 minutes) à la personne qui a enregistré son adresse.
- **Ma semaine** : les 5 jours avec le total d'heures, et la navigation de semaine en semaine.
- **Mon jour** : ajouter, modifier ou supprimer des lignes (chantier, tâche, heures au quart d'heure, commentaire). Une journée peut couvrir plusieurs chantiers.
- Saisie du **temps de route** et du **repas** pour chaque jour.
- Création d'un **nouveau chantier** ou d'une **nouvelle tâche** directement depuis sa journée (renommer et désactiver restent réservés au secrétariat).
- **Chef d'équipe** : un ouvrier autorisé par le secrétariat peut aussi **consulter les heures de l'équipe** (détail des chantiers et récapitulatif des heures), sans rien pouvoir modifier.

### 🗂️ Secrétariat
- **Résumé de la semaine** : heures, route et repas par salarié.
- **Feuilles par salarié** : le détail de la semaine de chaque ouvrier.
- **Présences et absences** par demi-journée, avec un motif.
- **Gestion de l'équipe** : ajouter, retirer ou réactiver un salarié, réinitialiser un code, et donner à un ouvrier l'autorisation de **voir les heures** de l'équipe.
- **Gestion des chantiers et des tâches** : ajouter, renommer, désactiver, réactiver.
- **Détail d'un chantier** : total des heures, par tâche et par ouvrier, depuis le début, sur un mois ou sur une semaine, **imprimable**.
- **Récapitulatif des heures** par ouvrier, sur un mois ou sur une semaine, **imprimable** (une page) et **exportable en CSV** pour Excel.
- **Mon compte** : la secrétaire enregistre ou modifie son adresse e-mail, utilisée pour « Code oublié ? ».

## 🔐 Sécurité

Le projet réel a fait l'objet d'un **audit de sécurité** (tests sur l'application et relecture du code). Toutes les corrections du code sont reprises dans cette démo. Rapport complet : [`docs/audit.md`](docs/audit.md) ; politique de sécurité : [`docs/SECURITY.md`](docs/SECURITY.md).

**Connexion et comptes**
- Codes **hachés** avec bcrypt : jamais stockés en clair.
- Authentification par **jeton JWT**, qui expire au bout de 12 h. L'utilisateur est alors renvoyé vers l'écran de connexion.
- **Limite des essais** : 5 codes faux en 15 minutes par adresse IP (`express-rate-limit`), puis **blocage du compte pendant 15 minutes** après 5 codes faux, même depuis plusieurs appareils.
- Changer son code exige **l'ancien code**, et passe par la même limite d'essais.
- « Code oublié ? » : le lien contient un jeton à usage unique, valable 30 minutes, dont **seule l'empreinte SHA-256** est gardée en base. La réponse est toujours la même, pour ne pas révéler qui a une adresse e-mail, et les demandes sont limitées à 3 en 15 minutes. Changer un code rend inutilisable tout lien demandé avant.

**Droits**
- **Contrôle des rôles** avec un middleware `autoriserRoles` (ouvrier / secrétaire).
- **Droits relus dans la base à chaque requête** (`verifierJeton`) : un salarié retiré perd l'accès **immédiatement**, même si son jeton est encore valable.
- **Autorisation de consultation** (`voit_heures`) vérifiée par un middleware `autoriserConsultation` : un ouvrier autorisé peut lire les heures de l'équipe, mais jamais les modifier.
- **Contrôle du propriétaire** : un ouvrier ne peut voir et modifier que **ses propres** journées (sinon : réponse 403).

**Données**
- **Contrôles de saisie** côté serveur : dates vérifiées, saisie limitée à aujourd'hui et aux 31 derniers jours (jamais dans le futur), **12 h maximum par journée**, chantier et tâche obligatoirement existants et actifs.
- **Export CSV protégé contre l'injection de formules** : une cellule qui commence par `=`, `+`, `-` ou `@` ne peut pas être exécutée par Excel.
- Erreurs PostgreSQL interceptées pour renvoyer des messages clairs en français.

**Serveur**
- **En-têtes de sécurité** avec `helmet` (CSP, protection contre l'affichage dans le cadre d'un autre site, `X-Powered-By` retiré…).
- Requêtes SQL **paramétrées** (pas d'injection SQL).
- Secrets (base de données, clé JWT) dans un fichier `.env` qui n'est jamais commité.

## 🛠️ Stack technique

| Partie | Technologies |
|---|---|
| Front-end | React 19, Vite, Tailwind CSS 4, daisyUI 5 |
| Back-end | Node.js, Express 5, `pg`, bcrypt, jsonwebtoken, helmet, express-rate-limit |
| Base de données | PostgreSQL (Docker Compose) |
| Documentation et tests | OpenAPI 3.1 (`swagger.json`, 35 routes), REST Client (`backend/requetes.http`, plus de 200 requêtes de test) |
| Outils | Git / GitHub (branches `main`, `dev` et sous-branches, Pull Requests, Conventional Commits), GitHub Actions (CI), concurrently |

## 📁 Organisation du projet

```
pointage-chantier/
├── backend/
│   ├── server/
│   │   ├── routes/        # connexion, personnes, lignes, chantiers, taches, totaux, absences
│   │   ├── middlewares/   # verifierJeton, autoriserRoles, autoriserConsultation, verifierId, limiterConnexion, limiterCodeOublie
│   │   └── outils/
│   ├── requetes.http      # tests de l'API (extension REST Client de VS Code)
│   └── .env.exemple       # modèle du fichier .env
├── frontend/
│   └── src/
│       ├── ecrans/        # un fichier par écran (MaSemaine, MonJour, Secretariat…)
│       └── composants/
├── sql/
│   ├── migration_up.sql / migration_down.sql
│   ├── seed.sql           # données de départ (fictives)
│   └── test/test.sql      # jeu de données de test (fictif)
├── docs/
│   ├── ADR/               # décisions d'architecture
│   ├── conception/        # MCD et MLD (Merise)
│   ├── audit.md           # audit de sécurité et corrections
│   └── SECURITY.md        # politique de sécurité
├── .github/workflows/ci.yml  # intégration continue (GitHub Actions)
├── swagger.json           # documentation OpenAPI de l'API
└── docker-compose.yml
```

## 📚 Documentation du projet

| Fichier | Contenu |
|---|---|
| [`docs/conception/MCD.md`](docs/conception/MCD.md) | **MCD** (Merise) : règles de gestion, diagramme entités-associations, cardinalités, dictionnaire des données |
| [`docs/conception/MLD.md`](docs/conception/MLD.md) | **MLD** : tables, clés primaires et étrangères, contraintes d'intégrité (le MPD est `sql/migration_up.sql`) |
| [`docs/ADR/`](docs/ADR/README.md) | **décisions d'architecture** (ADR) : une fiche par choix important (contexte, décision, conséquences, solutions écartées) |
| [`docs/audit.md`](docs/audit.md) | **audit de sécurité** : méthode, points solides, les 8 failles (constat, scénario, correction, test), risques résiduels acceptés |
| [`docs/SECURITY.md`](docs/SECURITY.md) | **politique de sécurité** : signaler une faille, mesures en place, règles pour les secrets, incidents |
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | **intégration continue** : à chaque push et Pull Request vers `dev` ou `main`, ESLint et construction du frontend, syntaxe et `npm audit` du backend, scripts SQL sur un PostgreSQL jetable, puis tests de fumée de l'API |

## 🚀 Lancer le projet en local

**Prérequis** : Docker Desktop et Node.js.

1. **Créer le fichier `.env`** à partir du modèle, puis le remplir :
   ```bash
   cp backend/.env.exemple backend/.env
   ```
   - Mettre les mêmes valeurs pour `DB_USER` / `POSTGRES_USER`, `DB_PASSWORD` / `POSTGRES_PASSWORD` et `DB_NAME` / `POSTGRES_DB`.
   - Garder `PORT=3001` et `DB_PORT=5433`.
   - Générer une clé pour `JWT_SECRET` :
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```

2. **Lancer la base de données.** Au premier démarrage, elle est créée et remplie automatiquement.
   ```bash
   docker compose up -d
   ```

3. **Installer les dépendances**, à la racine puis dans chaque dossier :
   ```bash
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

4. **Lancer l'API et l'interface en une seule commande** (depuis la racine) :
   ```bash
   npm run dev
   ```
   - API : http://localhost:3001
   - Application : http://localhost:5173

5. **Se connecter** avec les comptes de démonstration : par exemple **Alex** (ouvrier) ou **Camille** (secrétaire). Le code de test est `1234`.
   Pour tester l'accès chef d'équipe : connecté en tant que Camille, cochez « Voit les heures » pour Alex dans « Gérer l'équipe », puis reconnectez-vous avec Alex : le bouton « Heures de l'équipe » apparaît dans « Ma semaine ».
   Pour tester « Code oublié ? » : enregistrez une adresse e-mail dans « Mon compte » (Camille), puis cliquez sur « Code oublié ? ». En local, aucun e-mail n'est envoyé : le lien s'affiche dans le terminal du backend.

## 📖 Documentation de l'API

Ouvrir https://editor.swagger.io, puis *File* → *Import file*, et choisir `swagger.json`.

# 0014. Organiser le code par rôle de fichier, sans couches controllers et services

- **Statut** : Accepté
- **Date** : novembre 2026, complété le 10/12/2026 (dossier `outils/` du backend)

> Inspiré de l'ADR 0004 du projet d'équipe « Courses Collaboratives » (20/10/2026). Ici, la décision est **différente** pour le backend : voir « Solutions écartées ».

## Contexte

Le projet a un seul développeur, 6 tables, 35 routes et un petit nombre d'écrans. Il faut savoir **où chercher** chaque chose (une route, un contrôle de droits, une requête SQL, un écran), sans multiplier les fichiers.

## Décision

### Backend : `backend/server/`

```
backend/server/
├── routes/        ← un fichier par ressource de l'API (absences, chantiers, connexion,
│                    lignes, personnes, taches, totaux) : contrôles, SQL et réponse
├── middlewares/   ← ce qui passe AVANT une route : jeton, rôles, consultation, id, limiteurs
├── outils/        ← fonctions partagées entre routes : e-mail, majuscule, fenêtre de saisie,
│                    chantier et tâche actifs
├── db.js          ← connexion à PostgreSQL (pool)
└── server.js      ← création d'Express, helmet, branchement des routes, site construit
```

- Une route garde **ensemble** ses contrôles, sa requête SQL paramétrée et sa réponse.
- Dès qu'une règle sert à **2 routes ou plus**, elle part dans `middlewares/` (si elle se place avant la route) ou dans `outils/` (si elle est appelée dans la route) : principe **DRY**.

### Frontend : `frontend/src/`

```
frontend/src/
├── ecrans/        ← un fichier par écran ou par bloc du secrétariat (QuiEtesVous, MaSemaine,
│                    MonJour, Secretariat, GestionEquipe, RecapMois…)
├── composants/    ← petits composants réutilisés (Chargement, FondLogo)
├── outils/        ← fonctions sans affichage (dates, impression, motifs)
├── assets/        ← images (logo)
├── App.jsx        ← composant racine : bandeau et choix de l'écran
└── main.jsx       ← point d'entrée
```

- Un composant = un fichier `.jsx` en **PascalCase** (`MonJour.jsx`) ; les fonctions et les variables en **camelCase** et en **français**.
- Les routes de l'API sont en **kebab-case** (`/nouveau-code`, `/voit-heures`).

### Le reste

- `sql/` : `migration_up.sql`, `migration_down.sql`, `seed.sql` et `test/test.sql` (jamais en production).
- `docs/` : ADR, conception (MCD, MLD), audit, politique de sécurité.
- `swagger.json` à la racine : documentation OpenAPI des routes.

## Conséquences

- ✅ On trouve vite : un problème de droits → `middlewares/`, une route → `routes/<ressource>.js`, un écran → `ecrans/`.
- ✅ Peu de fichiers à ouvrir pour suivre une route de bout en bout.
- ⚠️ Les fichiers de routes grossissent (`personnes.js` dépasse 400 lignes) : si une ressource devient trop lourde, extraire ses requêtes SQL ou sa logique dans `outils/`, ou passer aux couches (nouvel ADR).
- ⚠️ La logique métier n'est pas séparée de la couche HTTP : moins facile à tester sans démarrer le serveur.

## Solutions écartées

- **Architecture en couches** (`routes`, `controllers`, `services`, `models`), choisie dans le projet d'équipe : pertinente pour une équipe de 3 qui se partage les fichiers, mais ici elle aurait multiplié par 4 les fichiers pour 35 routes simples, avec un seul développeur.
- **Tous les composants React dans `components/`** : ici, les écrans et les petits composants réutilisés n'ont pas le même rôle, d'où 2 dossiers.

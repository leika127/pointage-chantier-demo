# 0001. Construire l'application avec Express, PostgreSQL et React

- **Statut** : Accepté
- **Date** : novembre 2026

## Contexte

L'entreprise Peinture Démo remplit ses heures sur une feuille papier. L'application doit être utilisée **sur un téléphone** par les ouvriers, sur un **ordinateur** par la secrétaire, et être maintenue par un seul développeur en formation (Titre Pro CDA). Les données sont fortement **liées** entre elles : personnes, journées, lignes de travail, chantiers, tâches, absences.

## Décision

- **Base de données** : PostgreSQL (version 18), lancée avec Docker en développement.
- **API** : Node.js et Express, avec la bibliothèque `pg` et des requêtes SQL écrites à la main, **toujours paramétrées** (`$1`, `$2`…).
- **Interface** : React 19 avec Vite 8, Tailwind CSS 4 et daisyUI 5, aux couleurs de l'entreprise.
- Un seul dépôt Git, avec les dossiers `backend`, `frontend` et `sql`, et une commande unique `npm run dev` (avec `concurrently`).

## Conséquences

- ✅ Une base relationnelle garantit la cohérence (clés étrangères, `CHECK`, `UNIQUE`) **en plus** des contrôles de l'API.
- ✅ Les requêtes paramétrées protègent contre l'**injection SQL**.
- ✅ Une seule langue (JavaScript) pour l'API et l'interface.
- ✅ Pile vue en formation : maintenable par le développeur.
- ⚠️ Pas d'ORM : chaque requête SQL est écrite et relue à la main.
- ⚠️ Pas d'application mobile native : c'est un site, utilisable dans le navigateur du téléphone (installable sur l'écran d'accueil).

## Solutions écartées

- **Application mobile native** (Android, iOS) : 2 applications à maintenir, une publication sur les magasins d'applications, et la secrétaire a quand même besoin d'un écran d'ordinateur.
- **Tableur partagé** (Excel, Google Sheets) : pas de contrôle des droits par personne, pas de contrôle de saisie, erreurs faciles.
- **Base NoSQL** (MongoDB) : les données sont très reliées ; les totaux (`SUM`, `GROUP BY`) sont naturels en SQL.

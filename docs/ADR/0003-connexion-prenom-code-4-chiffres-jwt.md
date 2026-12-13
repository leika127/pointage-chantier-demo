# 0003. Se connecter par prénom et code à 4 chiffres, avec un jeton JWT de 12 heures

- **Statut** : Accepté
- **Date** : novembre 2026

## Contexte

Les ouvriers se connectent **sur un chantier**, souvent avec des gants, sur un téléphone, parfois partagé. Un identifiant et un mot de passe longs seraient vite oubliés, recopiés sur un papier, ou abandonnés au profit de la feuille papier. L'équipe est petite (5 personnes) et les données sont des heures de travail, pas des données bancaires.

## Décision

- **Connexion en 2 temps** : l'écran « Qui êtes-vous ? » montre les prénoms des salariés **actifs** (`GET /api/connexion/personnes`, qui ne renvoie que `id` et `prenom`), puis on tape un **code à 4 chiffres**.
- Le code est stocké **haché** avec `bcrypt` (coût 10), jamais en clair ; `code_hash` n'est **jamais** renvoyé par l'API.
- La secrétaire donne un **code provisoire** ; à la 1re connexion, chacun choisit son code (`code_provisoire`).
- Après la connexion, l'API renvoie un **jeton JWT** signé avec `JWT_SECRET`, valable **12 heures** (une journée de travail), envoyé ensuite dans l'en-tête `Authorization: Bearer …`.
- Le jeton est gardé dans le `localStorage` du navigateur (clé `connexion`), effacé à la déconnexion.

## Conséquences

- ✅ Très simple pour les ouvriers : on touche son prénom, on tape 4 chiffres.
- ✅ Pas de session à garder côté serveur : le jeton se vérifie seul.
- ⚠️ Seulement **10 000 codes possibles** : il faut limiter les essais (ADR 0007).
- ⚠️ La liste des prénoms est **publique** : un pirate sait qui viser. C'est accepté, car elle ne contient que des prénoms, et le blocage par compte (ADR 0007) répond à ce risque.
- ⚠️ Un jeton dans le `localStorage` serait lisible par un script injecté (XSS). Risque réduit : React échappe tout ce qu'il affiche, et la CSP de `helmet` interdit les scripts venant d'ailleurs.
- ⚠️ Un jeton ne peut pas être « annulé » avant 12 heures : c'est pourquoi les droits sont relus dans la base à chaque requête (ADR 0004).

## Solutions écartées

- **Adresse e-mail et mot de passe** : la plupart des ouvriers n'utiliseraient pas d'e-mail pour ça, et les mots de passe seraient notés sur un papier.
- **Code à 6 chiffres** : plus sûr (1 000 000 de possibilités), mais plus pénible sur un chantier. Garde en réserve si les blocages ne suffisent pas.
- **Session côté serveur avec cookie** : plus de réglages (cookies `SameSite`, CSRF) pour un gain faible ici.

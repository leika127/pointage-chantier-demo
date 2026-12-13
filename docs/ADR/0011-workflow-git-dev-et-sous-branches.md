# 0011. Travailler avec une branche `dev` et des sous-branches (Gitflow simplifié)

- **Statut** : Accepté
- **Date** : 25/11/2026

> Adapté de l'ADR 0001 du projet d'équipe « Courses Collaboratives » (13/10/2026), appliqué ici à un projet mené seul.

## Contexte

Le projet est développé par **une seule personne**, mais il doit être :

- **en ligne** et utilisé par l'entreprise : la version servie aux salariés doit toujours fonctionner ;
- **présenté au Titre Pro CDA** : l'historique doit montrer une méthode de travail professionnelle, la même qu'en équipe.

Dans le projet réel, l'hébergeur déploie automatiquement la branche `main` à chaque changement. Une erreur poussée sur `main` arriverait donc directement chez les salariés.

Comparaison faite dans le projet d'équipe : **GitHub Flow** (une seule branche `main` et des branches courtes) est plus simple, **Gitflow** sépare le travail en cours de la version livrée.

## Décision

Un **Gitflow simplifié** :

```
main   ← la version qui marche (mise en ligne dans le projet réel)
 └─ dev   ← le travail en cours, rassemblé et testé
     ├─ feature/…  fix/…  docs/…  chore/…   ← une sous-branche par tâche
```

- On ne travaille **jamais directement** sur `main` ni sur `dev`.
- Une sous-branche = **une tâche**, créée depuis `dev` à jour ([ADR 0013](0013-nommage-des-branches.md) pour les noms).
- Sous-branche → `dev` : **Pull Request**, fusion en **Squash and merge** (un seul commit propre par tâche), branche supprimée.
- `dev` → `main` : une **release** (« chore(release): version N »), fusion en **Create a merge commit**, puis `git merge main` dans `dev` pour que les 2 branches repartent du même point.
- Pas de branche `release/…` séparée : `dev` joue ce rôle.
- **Relecture** : pas de 2e développeur ; la relecture se fait sur la PR elle-même (différences, tests listés dans la description), et la **CI** doit être verte avant toute fusion (`.github/workflows/ci.yml`).

## Conséquences

- ✅ `main` ne reçoit que du travail déjà testé sur `dev` : la version en ligne reste stable.
- ✅ Chaque mise en ligne est une release numérotée, facile à retrouver (et à annuler).
- ✅ Un historique lisible : un commit par tâche dans `dev`, une fusion par release dans `main`.
- ✅ Les mêmes habitudes qu'en équipe, prêtes pour l'alternance.
- ⚠️ Plus d'étapes pour une petite modification (branche, PR, fusion, pull, suppression de la branche).
- ⚠️ Après un Squash and merge, la branche locale se supprime avec `git branch -D` (majuscule).
- ⚠️ Sans 2e relecteur, la qualité repose sur les tests et la CI.

## Solutions écartées

- **Travailler directement sur `main`** : chaque erreur partirait en ligne.
- **GitHub Flow** (`main` + branches courtes) : adapté au déploiement continu, mais ici chaque fusion dans `main` déclenche une mise en ligne ; une étape `dev` laisse le temps de tester plusieurs tâches ensemble.
- **Gitflow complet** (branches `release/…` et `hotfix/…`) : trop lourd pour un développeur seul.

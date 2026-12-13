# 0013. Nommer les branches d'après le type de commit

- **Statut** : Accepté
- **Date** : 25/11/2026

> Adapté de l'ADR 0003 du projet d'équipe « Courses Collaboratives » (14/10/2026).

## Contexte

Avec une sous-branche par tâche ([ADR 0011](0011-workflow-git-dev-et-sous-branches.md)), il faut reconnaître une branche à son nom, dans GitHub comme dans le terminal, et savoir tout de suite quel type de commit elle produira.

## Décision

Format : **`type/description-courte`**, en minuscules, mots séparés par des tirets, sans accent.

| Préfixe | Type de commit ([ADR 0012](0012-conventional-commits.md)) | Exemple réel |
|---|---|---|
| `feature/` | `feat` | `feature/ajout-salarie` |
| `fix/` | `fix` | `fix/blocage-par-compte`, `fix/controles-saisie` |
| `docs/` | `docs` | `docs/audit-securite` |
| `style/` | `style` | |
| `refactor/` | `refactor` | |
| `test/` | `test` | |
| `chore/` | `chore` | `chore/maj-dependances` |
| `ci/` | `ci` | |

- Branches permanentes : **`main`** et **`dev`** seulement.
- Une branche est **supprimée** après sa fusion (sur GitHub automatiquement, en local avec `git branch -D`, puis `git fetch --prune`).

## Conséquences

- ✅ Le nom de la branche annonce le titre de la PR et le commit final.
- ✅ La liste des branches reste courte : seulement le travail en cours.
- ⚠️ **Différence avec le projet d'équipe** : ici, les nouvelles fonctions utilisent `feature/` (et non `feat/`), comme noté dans le README depuis le 25/11/2026.

## Solutions écartées

- **Noms libres** (`essai`, `correction2`) : on ne sait plus ce que contient la branche.
- **Numéro de ticket dans le nom** : le projet n'utilise pas d'outil de tickets.

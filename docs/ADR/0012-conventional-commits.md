# 0012. Écrire les commits et les titres de PR au format Conventional Commits

- **Statut** : Accepté
- **Date** : 25/11/2026

> Adapté de l'ADR 0002 du projet d'équipe « Courses Collaboratives » (13/10/2026).

## Contexte

Les premiers commits du projet avaient des messages libres (« Ajoute la section Git et GitHub au README »). Avec des dizaines de PR et de releases, il faut savoir **d'un coup d'œil** ce que fait chaque commit, et rédiger les descriptions de release sans tout relire.

## Décision

Tous les messages de commit **et** les titres de PR suivent les **Conventional Commits** :

```
type(portée): description
```

- **type** :

  | Type | Quand |
  |---|---|
  | `feat` | nouvelle fonction |
  | `fix` | correction d'un comportement (y compris une faille de sécurité) |
  | `docs` | documentation seulement (README, `docs/`, `swagger.json`) |
  | `style` | mise en forme du code, sans changement de fonctionnement |
  | `refactor` | réorganisation du code sans changer ce qu'il fait |
  | `test` | ajout ou modification des tests (`requetes.http`) |
  | `chore` | outils, dépendances, configuration, releases (`chore(release): version N`) |
  | `ci` | intégration continue (`.github/workflows/`) |

- **portée** (facultative) : la partie concernée (`equipe`, `jour`, `saisie`, `securite`, `readme`, `deps`…).
- **description** : à l'**impératif**, en français, en minuscule, sans point final (« ajouter », pas « ajouté »).
- Un 2e `-m` donne le **corps** du message : le pourquoi et le détail.
- La **description de PR** a 3 parties : **Quoi** (ou Problème), **Pourquoi** (ou Solution), **Tests**.

## Conséquences

- ✅ Historique lisible : `git log --oneline` montre le type de chaque changement.
- ✅ Descriptions de release faciles à écrire : on regroupe les titres par type.
- ✅ Le type de commit donne le préfixe de la branche ([ADR 0013](0013-nommage-des-branches.md)).
- ⚠️ Les 3 premiers commits (25/11/2026) ne suivent pas encore la convention : on ne réécrit pas l'historique.
- ⚠️ Avec le Squash and merge, c'est le **titre de la PR** qui devient le message du commit dans `dev` : il doit être soigné.

## Solutions écartées

- **Messages libres** : illisibles à grande échelle.
- **Outil de contrôle automatique** (commitlint, hook Git) : utile en équipe, superflu pour un développeur seul pour l'instant.

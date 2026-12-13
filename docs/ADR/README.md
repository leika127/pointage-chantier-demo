# Décisions d'architecture (ADR)

Un **ADR** (*Architecture Decision Record*, « fiche de décision d'architecture ») garde la trace d'**une** décision importante : le problème, le choix fait, ce qu'il apporte, ce qu'il coûte, et les solutions écartées. Il répond, des mois plus tard, à la question « pourquoi c'est fait comme ça ? ».

**Règles :**

- un fichier par décision, numéroté dans l'ordre (`0001-…`, `0002-…`) ;
- on ne modifie pas une décision ancienne : si elle change, on écrit un **nouvel** ADR et on passe l'ancien en statut « Remplacé par 00XX » ;
- statuts possibles : **Proposé**, **Accepté**, **Remplacé**, **Abandonné**.

## Liste des décisions

> **Version de démonstration** : ces décisions sont celles du projet réel. Les ADR 0005 et 0009 concernent uniquement la mise en ligne du projet réel ; ils ne sont pas repris ici. Les numéros sont conservés pour rester identiques au projet réel.

| N° | Décision | Statut | Date |
|---|---|---|---|
| [0001](0001-pile-express-postgresql-react.md) | Pile technique : Express, PostgreSQL et React | Accepté | 11/2026 |
| [0002](0002-pas-de-role-patron-autorisation-voit-heures.md) | 2 rôles seulement, et une autorisation `voit_heures` au lieu d'un rôle « chef d'équipe » | Accepté | 23/11/2026, 07/12/2026 |
| [0003](0003-connexion-prenom-code-4-chiffres-jwt.md) | Connexion par prénom et code à 4 chiffres, jeton JWT de 12 heures | Accepté | 11/2026 |
| [0004](0004-droits-relus-en-base-a-chaque-requete.md) | Rôle et droits relus dans la base à chaque requête | Accepté | 09/12/2026 |
| 0005 | Hébergement de la version en ligne | *propre au projet réel, non repris dans la démo* | 08/12/2026 |
| [0006](0006-code-oublie-par-lien-email-brevo.md) | « Code oublié ? » par lien à usage unique envoyé avec l'API de Brevo | Accepté | 08/12/2026 |
| [0007](0007-limiter-les-essais-ip-et-compte.md) | Limiter les essais de code par adresse IP **et** par compte | Accepté | 08/12/2026, 10/12/2026 |
| [0008](0008-regles-de-saisie-cote-serveur.md) | Règles de saisie contrôlées par le serveur (31 jours, 12 h, chantiers actifs) | Accepté | 10/12/2026 |
| 0009 | Compte de base de données limité pour la version en ligne | *propre au projet réel, non repris dans la démo* | 11/12/2026 |
| [0010](0010-collation-francaise.md) | Tri à la française par la collation des colonnes | Accepté | 08/12/2026 |
| [0011](0011-workflow-git-dev-et-sous-branches.md) | Workflow Git : `dev` et des sous-branches (Gitflow simplifié) | Accepté | 25/11/2026 |
| [0012](0012-conventional-commits.md) | Commits et titres de PR au format Conventional Commits | Accepté | 25/11/2026 |
| [0013](0013-nommage-des-branches.md) | Nom des branches d'après le type de commit | Accepté | 25/11/2026 |
| [0014](0014-structure-du-projet.md) | Organisation du code par rôle de fichier, sans couches controllers et services | Accepté | 11/2026, 10/12/2026 |

## Modèle pour un nouvel ADR

```markdown
# 00XX. Titre de la décision (un verbe à l'infinitif)

- **Statut** : Proposé
- **Date** : JJ/MM/AAAA

## Contexte

Le problème, les contraintes, ce qui oblige à choisir.

## Décision

Ce qu'on fait, en une ou deux phrases, puis les détails.

## Conséquences

- ✅ ce que ça apporte ;
- ⚠️ ce que ça coûte ou ce qu'il faut surveiller.

## Solutions écartées

- l'autre solution, et pourquoi elle n'a pas été retenue.
```

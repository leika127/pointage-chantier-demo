# 0008. Contrôler les règles de saisie dans l'API, pas seulement dans l'interface

- **Statut** : Accepté
- **Date** : 10/12/2026 (faille 8 de l'audit)

## Contexte

L'interface guide la saisie, mais n'importe qui peut appeler l'API directement (avec un jeton valable). L'audit a trouvé des saisies acceptées alors qu'elles n'avaient pas de sens : n'importe quelle date (1900, 2099), un chantier désactivé, 3 lignes de 10 heures le même jour, et des dates mal écrites qui provoquaient une erreur 500.

## Décision

Choix faits avec le développeur le 10/12/2026 :

| Règle | Où |
|---|---|
| Un ouvrier saisit, modifie ou supprime ses heures, sa route et ses repas d'**aujourd'hui** et des **31 derniers jours**, jamais dans le futur | `outils/estJourAutorise.js`, appelé par `POST`, `PUT`, `DELETE /lignes` et `PUT /personnes/:id/journees/:jour` |
| « Aujourd'hui » est calculé **à l'heure de France** : `(now() AT TIME ZONE 'Europe/Paris')::date` | requête SQL, car la base est en UTC |
| **12 heures au plus** par journée, toutes lignes additionnées (en modification : les **autres** lignes + la nouvelle valeur) | `POST` et `PUT /lignes` |
| Chantier et tâche doivent **exister et être actifs** | `outils/verifierChantierEtTache.js` |
| Date mal écrite ou impossible → 400 « Vérifiez la date. » ; heures non numériques → 400 | codes PostgreSQL `22007`, `22008`, `22P02` dans les `catch` |

Les comparaisons de sécurité refusent **par défaut** : on n'accepte que `=== true`, et on refuse avec `!== true` (ce qui refuse aussi `null`).

## Conséquences

- ✅ Le récapitulatif de la secrétaire ne contient plus d'heures impossibles.
- ✅ Plus d'erreur 500 sur une simple faute de saisie.
- ✅ L'interface affiche déjà le message d'erreur de l'API : rien à changer côté React.
- ⚠️ Un oubli de plus de 31 jours ne peut plus être saisi : à noter à part (la secrétaire ne saisit pas d'heures).
- ⚠️ Un ouvrier ne peut plus modifier une ligne posée sur un chantier désactivé depuis : il la supprime et la ressaisit.
- ⚠️ Les tests utilisent des dates **relatives** (`{{$localDatetime 'YYYY-MM-DD' -1 d}}`), pour rester valables avec le temps.

## Solutions écartées

- **Contrôles seulement dans React** : contournables en appelant l'API directement.
- **Contraintes `CHECK` dans la base** pour la fenêtre de 31 jours : une contrainte ne peut pas dépendre de la date du jour, et elle bloquerait aussi la secrétaire et les données de test.

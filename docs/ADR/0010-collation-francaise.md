# 0010. Trier à la française avec la collation des colonnes

- **Statut** : Accepté
- **Date** : 08/12/2026

## Contexte

En ligne, un prénom accentué comme « Émilie » apparaissait **après** « Zoé » dans la liste des prénoms. La base en ligne trie avec la collation `C` (ordre des codes informatiques : lettres accentuées à la fin), alors que la base Docker triait correctement.

## Décision

Les colonnes de texte affichées en liste utilisent la collation française d'ICU, fixée **sur la colonne** :

- `personne.prenom`, `chantier.nom`, `tache.nom` : `VARCHAR(255) COLLATE "fr-x-icu"`.

Appliqué dans `sql/migration_up.sql`, et par `ALTER TABLE … ALTER COLUMN … TYPE VARCHAR(255) COLLATE "fr-x-icu"` sur Docker et sur la base en ligne.

## Conséquences

- ✅ Tous les `ORDER BY` trient à la française, sans modifier les requêtes.
- ✅ Même résultat sur Docker et sur la base en ligne, quelle que soit la collation de la base.
- ⚠️ À penser pour toute nouvelle colonne de texte triée.

## Solutions écartées

- **`ORDER BY prenom COLLATE "fr-x-icu"`** dans chaque requête : facile à oublier.
- **Trier en JavaScript** : à refaire dans chaque écran.

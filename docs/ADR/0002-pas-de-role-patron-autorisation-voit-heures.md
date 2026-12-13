# 0002. Garder 2 rôles, et donner une autorisation `voit_heures` plutôt qu'un rôle « chef d'équipe »

- **Statut** : Accepté
- **Date** : 23/11/2026 (retrait du rôle patron), 07/12/2026 (autorisation `voit_heures`)

## Contexte

Le projet prévoyait au départ 3 rôles : ouvrier, secrétaire et patron. Le 23/11/2026, l'entreprise a précisé que l'application sert **d'abord aux ouvriers**, pour remplacer la feuille papier, et que c'est la **secrétaire** qui gère tout. Le rôle de la secrétaire a été confirmé le 02/12/2026.

Ensuite, Alex, ouvrier et chef d'équipe, a eu besoin de **voir** le détail des chantiers et le récapitulatif des heures de l'équipe, comme la secrétaire, **sans** rien pouvoir modifier.

## Décision

- **2 rôles seulement** : `ouvrier` et `secretaire` (`CHECK (role IN ('secretaire', 'ouvrier'))`).
- Pour Alex : **pas de 3e rôle**, mais une **autorisation** en plus de son rôle d'ouvrier : la colonne `personne.voit_heures` (`BOOLEAN NOT NULL DEFAULT FALSE`), que la secrétaire coche dans « Gérer l'équipe ».
- Le middleware `autoriserConsultation` laisse passer la secrétaire **ou** une personne avec `voit_heures = true`, seulement sur des routes de **lecture** (`GET`).

## Conséquences

- ✅ Principe du **moindre privilège** : Alex voit, mais ne peut ni modifier ni gérer l'équipe.
- ✅ La secrétaire donne ou retire l'autorisation elle-même, sans développeur.
- ✅ Le retrait s'applique **tout de suite**, car les droits sont relus à chaque requête (ADR 0004).
- ⚠️ Si l'entreprise demande un jour qu'Alex **renomme** ou **désactive** des chantiers, il faudra un vrai rôle « chef d'équipe » (piste notée dans le README).
- ⚠️ La secrétaire **consulte** les lignes de travail mais ne les saisit pas : décision à revoir avec l'entreprise après la période de test.

## Solutions écartées

- **Rôle « patron »** : plus demandé par l'entreprise. Une sauvegarde du projet avant ce changement existe (`_sauvegarde_avant_retrait_patron/`, non publiée).
- **Rôle « chef d'équipe »** : il aurait fallu dupliquer les droits de lecture dans chaque route, pour une seule personne et un besoin de lecture seule.

# 0004. Relire la personne dans la base à chaque requête

- **Statut** : Accepté
- **Date** : 09/12/2026 (faille 1 de l'audit)

## Contexte

Au départ, `verifierJeton` lisait l'`id`, le `role` et `voit_heures` **dans le jeton**. Un jeton reste valable 12 heures. Conséquence trouvée pendant l'audit : un salarié **retiré** par la secrétaire gardait son accès jusqu'à 12 heures, et un changement de `voit_heures` ne s'appliquait qu'à la reconnexion.

## Décision

À chaque requête protégée, `verifierJeton` :

1. vérifie la signature et l'expiration du jeton (sinon 401 « Votre session a expiré. Reconnectez-vous. ») ;
2. relit la personne dans la base : `SELECT id, role, actif, voit_heures FROM personne WHERE id = $1` ;
3. refuse si elle n'existe plus ou si `actif = false` (401 « Votre accès a été retiré. Voyez avec la secrétaire. ») ;
4. range dans `requete.utilisateur` le rôle et `voit_heures` **venus de la base**, pas ceux du jeton.

## Conséquences

- ✅ « Retirer » coupe l'accès **immédiatement**.
- ✅ Un changement de rôle ou de `voit_heures` s'applique à la requête suivante.
- ✅ Un jeton ancien ne donne jamais plus de droits que ceux d'aujourd'hui.
- ⚠️ Une requête SQL de plus à chaque appel : négligeable pour 5 utilisateurs (recherche par clé primaire).
- ⚠️ Dans l'interface, le bouton « Heures de l'équipe » n'apparaît ou ne disparaît qu'à la prochaine connexion (l'API, elle, refuse déjà).

## Solutions écartées

- **Jeton plus court** (15 minutes) avec un jeton de renouvellement : plus complexe, et l'accès restait ouvert jusqu'à 15 minutes.
- **Liste noire de jetons** : il faut la stocker, et elle ne règle pas les changements de droits.

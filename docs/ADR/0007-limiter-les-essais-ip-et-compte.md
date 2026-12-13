# 0007. Limiter les essais de code par adresse IP et par compte

- **Statut** : Accepté
- **Date** : 08/12/2026 (par adresse IP), 10/12/2026 (par compte, faille 3 de l'audit)

## Contexte

Avec un code à 4 chiffres (ADR 0003), il n'y a que 10 000 possibilités. Un premier limiteur par **adresse IP** a été mis en place. L'audit a montré qu'un pirate qui **change d'adresse IP** (machines louées, réseaux mobiles) pouvait continuer à essayer sur le même prénom.

## Décision

**2 limites, l'une après l'autre :**

1. **Par adresse IP** (`limiterConnexion`, `express-rate-limit`) : 5 réponses d'erreur en 15 minutes, puis 429 « Trop d'essais. Réessayez dans 15 minutes. ». Les connexions réussies ne comptent pas. Aussi utilisé sur le changement de code (`/moi/code`) et le lien « Code oublié ? ».
2. **Par compte** (colonnes `personne.echecs_connexion` et `personne.bloque_jusqua`) :
   - compte bloqué → 429 « Trop d'essais pour ce compte. Réessayez dans 15 minutes. », **avant** de vérifier le code (même le bon code est refusé) ;
   - code faux → compteur + 1 ; au **5e**, blocage de 15 minutes et compteur remis à 0, le tout dans **un seul** `UPDATE` (pas de course entre 2 essais simultanés) ;
   - code bon → compteur à 0 ;
   - chaque blocage écrit `Compte bloqué 15 minutes après 5 codes faux : personne N` dans les journaux du serveur (sans jamais écrire le code tapé).
- « Nouveau code » de la secrétaire et le lien « Code oublié ? » **débloquent** tout de suite.

## Conséquences

- ✅ Au mieux 480 essais par jour sur un compte : une dizaine de jours d'attaque sans arrêt en moyenne pour trouver 1 code sur 10 000, et l'attaque est visible dans les journaux.
- ✅ Rien ne change pour un salarié qui se trompe une ou deux fois.
- ⚠️ Un plaisantin peut **bloquer** un collègue exprès (5 codes faux) : la secrétaire le débloque avec « Nouveau code ».
- ⚠️ La **secrétaire** bloquée n'a que l'attente ou « Code oublié ? » : elle doit avoir une adresse e-mail enregistrée.
- ⚠️ Pour tester en local, les 2 limites se mélangent : lire le message (« pour ce compte » ou non) et l'en-tête `RateLimit: … r=…`.

## Solutions écartées

- **Limite par IP seule** : contournable en changeant d'adresse.
- **Blocage définitif** après N erreurs : trop facile à utiliser pour bloquer quelqu'un.
- **CAPTCHA** : pénible sur un téléphone au chantier, et service externe à ajouter.
- **Code à 6 chiffres** : voir ADR 0003, gardé en réserve.

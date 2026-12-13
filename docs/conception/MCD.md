# MCD — Modèle conceptuel de données

Le **MCD** (méthode Merise) décrit les **données** de l'application et leurs **liens**, sans parler de technique : pas de type SQL, pas de clé étrangère. Il se lit avec les **règles de gestion**, qui viennent des besoins de l'entreprise Peinture Démo.

Suite de la conception : [MLD](MLD.md) (le modèle logique), puis le **MPD**, c'est-à-dire le code SQL réel : [`sql/migration_up.sql`](../../sql/migration_up.sql).

## 1. Règles de gestion

| N° | Règle |
|---|---|
| RG1 | Une **personne** est un salarié de l'entreprise. Elle a un **rôle** : ouvrier ou secrétaire. |
| RG2 | Une personne peut être **retirée** (elle quitte l'entreprise) : elle ne peut plus se connecter, mais ses heures sont gardées. |
| RG3 | Une personne peut recevoir l'autorisation de **voir les heures** de l'équipe (chef d'équipe), sans changer de rôle. |
| RG4 | Un ouvrier remplit une **journée** par jour travaillé ; une personne a **au plus une** journée par date. |
| RG5 | Une journée porte le **temps de route** (aller-retour, en heures) et le **repas** (oui ou non). |
| RG6 | Une journée contient **zéro, une ou plusieurs lignes de travail**. Une ligne de travail appartient à **une seule** journée. |
| RG7 | Une ligne de travail porte sur **un seul chantier** et **une seule tâche**, avec un nombre d'**heures** (plus de 0, au plus 24) et un **commentaire** facultatif. |
| RG8 | Un chantier ou une tâche peut apparaître dans **zéro ou plusieurs** lignes de travail. |
| RG9 | Un chantier est **créé par** une personne (ouvrier ou secrétaire). Une personne peut créer zéro ou plusieurs chantiers. |
| RG10 | Un chantier ou une tâche peut être **désactivé** : il ne reçoit plus d'heures, les anciennes restent. Deux chantiers (ou deux tâches) ne peuvent pas avoir le même nom. |
| RG11 | La secrétaire enregistre les **absences** par **demi-journée** (matin ou après-midi), avec un **motif** : congés payés, médical, formation, justifiée, non justifiée. |
| RG12 | Une personne a **au plus une** absence par date et par demi-journée. |
| RG13 | Deux personnes ne peuvent pas avoir le même prénom (on ajoute l'initiale du nom : « Paul B. »). |

## 2. Diagramme

Rectangles : les **entités** (avec leur identifiant en premier). Ovales : les **associations**. Sur chaque trait, la **cardinalité** (minimum, maximum) du côté de l'entité.

```mermaid
flowchart LR
    PERSONNE["<b>PERSONNE</b><br>───────────<br><u>id_personne</u><br>prénom<br>code (haché)<br>rôle<br>actif<br>code provisoire<br>voit les heures<br>e-mail<br>lien de réinitialisation<br>fin du lien<br>échecs de connexion<br>bloqué jusqu'à"]
    JOURNEE["<b>JOURNÉE</b><br>───────────<br><u>id_journee</u><br>jour<br>route<br>repas<br>date de modification"]
    LIGNE["<b>LIGNE DE TRAVAIL</b><br>───────────<br><u>id_ligne</u><br>heures<br>commentaire"]
    CHANTIER["<b>CHANTIER</b><br>───────────<br><u>id_chantier</u><br>nom<br>actif<br>date de création"]
    TACHE["<b>TÂCHE</b><br>───────────<br><u>id_tache</u><br>nom<br>actif"]
    ABSENCE["<b>ABSENCE</b><br>───────────<br><u>id_absence</u><br>jour<br>demi-journée<br>motif"]

    REMPLIR([REMPLIR])
    CONTENIR([CONTENIR])
    CONCERNER([CONCERNER])
    PORTER([PORTER SUR])
    CREER([CRÉER])
    ETRE_ABSENT([ÊTRE ABSENT])

    PERSONNE ---|"0,n"| REMPLIR
    REMPLIR ---|"1,1"| JOURNEE
    JOURNEE ---|"0,n"| CONTENIR
    CONTENIR ---|"1,1"| LIGNE
    LIGNE ---|"1,1"| CONCERNER
    CONCERNER ---|"0,n"| CHANTIER
    LIGNE ---|"1,1"| PORTER
    PORTER ---|"0,n"| TACHE
    PERSONNE ---|"0,n"| CREER
    CREER ---|"1,1"| CHANTIER
    PERSONNE ---|"0,n"| ETRE_ABSENT
    ETRE_ABSENT ---|"1,1"| ABSENCE
```

GitHub dessine ce diagramme directement. Dans VS Code, il faut une extension d'aperçu Mermaid (par exemple « Markdown Preview Mermaid Support »).

## 3. Lecture des cardinalités

| Association | Lecture |
|---|---|
| PERSONNE **0,n** — REMPLIR — **1,1** JOURNÉE | une personne remplit **0 ou plusieurs** journées ; une journée est remplie par **1 et 1 seule** personne |
| JOURNÉE **0,n** — CONTENIR — **1,1** LIGNE | une journée contient **0 ou plusieurs** lignes (une journée peut n'avoir que la route et le repas) ; une ligne appartient à **1 seule** journée |
| LIGNE **1,1** — CONCERNER — **0,n** CHANTIER | une ligne concerne **1 seul** chantier ; un chantier est concerné par **0 ou plusieurs** lignes |
| LIGNE **1,1** — PORTER SUR — **0,n** TÂCHE | une ligne porte sur **1 seule** tâche ; une tâche est utilisée par **0 ou plusieurs** lignes |
| PERSONNE **0,n** — CRÉER — **1,1** CHANTIER | une personne crée **0 ou plusieurs** chantiers ; un chantier est créé par **1 seule** personne |
| PERSONNE **0,n** — ÊTRE ABSENT — **1,1** ABSENCE | une personne a **0 ou plusieurs** absences ; une absence concerne **1 seule** personne |

**Choix de conception** : la ligne de travail est une **entité**, et pas une association ternaire entre JOURNÉE, CHANTIER et TÂCHE. Un ouvrier peut en effet saisir **2 lignes** pour le même chantier et la même tâche le même jour (le matin et l'après-midi, avec 2 commentaires différents) : il lui faut donc son propre identifiant.

## 4. Dictionnaire des données

| Donnée | Entité | Type | Contrainte | Exemple |
|---|---|---|---|---|
| prénom | PERSONNE | texte (255) | obligatoire, non vide, unique (sans tenir compte des majuscules) | Alex |
| code (haché) | PERSONNE | texte (255) | obligatoire ; empreinte `bcrypt`, jamais le code en clair | `$2b$10$…` |
| rôle | PERSONNE | texte (20) | `ouvrier` ou `secretaire` ; par défaut `ouvrier` | ouvrier |
| actif | PERSONNE | booléen | par défaut vrai ; faux = retiré | vrai |
| code provisoire | PERSONNE | booléen | par défaut vrai ; faux après le choix du code | faux |
| voit les heures | PERSONNE | booléen | par défaut faux | vrai (Alex) |
| e-mail | PERSONNE | texte (255) | facultatif ; si présent, forme `x@y.z` | secretaire@exemple.fr |
| lien de réinitialisation | PERSONNE | texte (64) | facultatif ; empreinte SHA-256 du jeton « Code oublié ? » | |
| fin du lien | PERSONNE | date et heure | facultative ; 30 minutes après la demande | |
| échecs de connexion | PERSONNE | entier | par défaut 0 ; remis à 0 au 5e échec et à chaque connexion réussie | 2 |
| bloqué jusqu'à | PERSONNE | date et heure | facultative ; vide = pas bloqué | |
| jour | JOURNÉE | date | obligatoire ; unique par personne | 2026-12-10 |
| route | JOURNÉE | décimal (4,2) | 0 ou plus, en heures ; par défaut 0 | 0,50 |
| repas | JOURNÉE | booléen | par défaut faux | vrai |
| date de modification | JOURNÉE | date et heure | remplie automatiquement | |
| heures | LIGNE DE TRAVAIL | décimal (4,2) | plus de 0 et au plus 24 | 3,50 |
| commentaire | LIGNE DE TRAVAIL | texte (255) | facultatif ; non vide s'il est présent | reprise des angles |
| nom | CHANTIER, TÂCHE | texte (255) | obligatoire, non vide, unique (sans tenir compte des majuscules), trié à la française | Les Tilleuls |
| actif | CHANTIER, TÂCHE | booléen | par défaut vrai ; faux = désactivé | vrai |
| date de création | CHANTIER | date et heure | remplie automatiquement | |
| jour | ABSENCE | date | obligatoire | 2026-10-28 |
| demi-journée | ABSENCE | texte (20) | `matin` ou `apres_midi` | matin |
| motif | ABSENCE | texte (20) | `conge_paye`, `medical`, `formation`, `justifiee` ou `non_justifiee` | formation |

Règles vérifiées par l'API et non par la base (voir l'[ADR 0008](../ADR/0008-regles-de-saisie-cote-serveur.md)) : 12 heures au plus par journée, saisie limitée aux 31 derniers jours, chantier et tâche actifs pour une nouvelle ligne.

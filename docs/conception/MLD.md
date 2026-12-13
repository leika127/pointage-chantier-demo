# MLD — Modèle logique de données

Le **MLD** traduit le [MCD](MCD.md) en **tables relationnelles** : chaque entité devient une table, chaque identifiant une **clé primaire**, et chaque association de type **1,1 — 0,n** devient une **clé étrangère** du côté **1,1**.

Le **MPD** (modèle physique), c'est-à-dire le code SQL réellement exécuté par PostgreSQL 18, est [`sql/migration_up.sql`](../../sql/migration_up.sql).

## 1. Notation textuelle

Clé primaire <ins>soulignée</ins>, clé étrangère précédée de **#**.

- **personne** (<ins>id</ins>, prenom, code_hash, role, actif, code_provisoire, voit_heures, reinit_hash, reinit_expire, echecs_connexion, bloque_jusqua, email)
- **chantier** (<ins>id</ins>, nom, actif, **#cree_par**, date_creation)
- **tache** (<ins>id</ins>, nom, actif)
- **journee** (<ins>id</ins>, **#personne_id**, jour, route, repas, date_modification)
- **ligne_travail** (<ins>id</ins>, **#journee_id**, **#chantier_id**, **#tache_id**, heures, commentaire)
- **absence** (<ins>id</ins>, **#personne_id**, jour, demi_journee, motif)

## 2. Passage du MCD au MLD

| Association du MCD | Cardinalités | Devient |
|---|---|---|
| PERSONNE — REMPLIR — JOURNÉE | 0,n — 1,1 | `journee.personne_id` → `personne.id` |
| JOURNÉE — CONTENIR — LIGNE DE TRAVAIL | 0,n — 1,1 | `ligne_travail.journee_id` → `journee.id` |
| LIGNE DE TRAVAIL — CONCERNER — CHANTIER | 1,1 — 0,n | `ligne_travail.chantier_id` → `chantier.id` |
| LIGNE DE TRAVAIL — PORTER SUR — TÂCHE | 1,1 — 0,n | `ligne_travail.tache_id` → `tache.id` |
| PERSONNE — CRÉER — CHANTIER | 0,n — 1,1 | `chantier.cree_par` → `personne.id` |
| PERSONNE — ÊTRE ABSENT — ABSENCE | 0,n — 1,1 | `absence.personne_id` → `personne.id` |

Aucune association **0,n — 0,n** : il n'y a donc pas de table de liaison.

## 3. Diagramme

```mermaid
erDiagram
    personne ||--o{ journee : "remplit"
    personne ||--o{ absence : "est absent"
    personne ||--o{ chantier : "crée (cree_par)"
    journee ||--o{ ligne_travail : "contient"
    chantier ||--o{ ligne_travail : "concerne"
    tache ||--o{ ligne_travail : "porte sur"

    personne {
        SERIAL id PK
        VARCHAR prenom UK "fr-x-icu, non vide"
        VARCHAR code_hash "bcrypt"
        VARCHAR role "ouvrier ou secretaire"
        BOOLEAN actif "défaut TRUE"
        BOOLEAN code_provisoire "défaut TRUE"
        BOOLEAN voit_heures "défaut FALSE"
        VARCHAR reinit_hash "SHA-256, facultatif"
        TIMESTAMPTZ reinit_expire "facultatif"
        INTEGER echecs_connexion "défaut 0"
        TIMESTAMPTZ bloque_jusqua "facultatif"
        VARCHAR email "facultatif"
    }
    chantier {
        SERIAL id PK
        VARCHAR nom UK "fr-x-icu, non vide"
        BOOLEAN actif "défaut TRUE"
        INTEGER cree_par FK
        TIMESTAMPTZ date_creation "défaut now()"
    }
    tache {
        SERIAL id PK
        VARCHAR nom UK "fr-x-icu, non vide"
        BOOLEAN actif "défaut TRUE"
    }
    journee {
        SERIAL id PK
        INTEGER personne_id FK "UNIQUE avec jour"
        DATE jour
        NUMERIC route "0 ou plus"
        BOOLEAN repas "défaut FALSE"
        TIMESTAMPTZ date_modification "défaut now()"
    }
    ligne_travail {
        SERIAL id PK
        INTEGER journee_id FK
        INTEGER chantier_id FK
        INTEGER tache_id FK
        NUMERIC heures "plus de 0, au plus 24"
        VARCHAR commentaire "facultatif, non vide"
    }
    absence {
        SERIAL id PK
        INTEGER personne_id FK "UNIQUE avec jour et demi_journee"
        DATE jour
        VARCHAR demi_journee "matin ou apres_midi"
        VARCHAR motif "5 motifs"
    }
```

GitHub dessine ce diagramme directement. Dans VS Code, il faut une extension d'aperçu Mermaid (par exemple « Markdown Preview Mermaid Support »).

## 4. Contraintes d'intégrité

| Table | Contrainte | Rôle |
|---|---|---|
| personne | `UNIQUE INDEX (lower(prenom))` | pas 2 prénoms identiques, même avec des majuscules différentes (RG13) |
| personne | `CHECK (role IN ('secretaire', 'ouvrier'))` | 2 rôles seulement (RG1) |
| personne | `CHECK (email IS NULL OR email LIKE '%_@_%._%')` | une adresse a la forme `x@y.z` |
| chantier, tache | `UNIQUE INDEX (lower(nom))` | pas de doublon de nom (RG10) |
| journee | `UNIQUE (personne_id, jour)` | une seule journée par personne et par date (RG4) |
| journee | `CHECK (route >= 0)` | pas de route négative |
| ligne_travail | `CHECK (heures > 0 AND heures <= 24)` | heures possibles (RG7) |
| absence | `UNIQUE (personne_id, jour, demi_journee)` | une seule absence par demi-journée (RG12) |
| absence | `CHECK` sur `demi_journee` et `motif` | valeurs autorisées seulement (RG11) |
| toutes | `REFERENCES` (clés étrangères) | impossible de pointer vers une ligne qui n'existe pas |
| prenom, nom | `COLLATE "fr-x-icu"` | tri à la française ([ADR 0010](../ADR/0010-collation-francaise.md)) |

**Pas de suppression en cascade** : une personne, un chantier ou une tâche n'est jamais supprimé, seulement **désactivé** (`actif = FALSE`). Les heures passées restent toujours rattachées à leur salarié, leur chantier et leur tâche.

**Ordre de création des tables** (imposé par les clés étrangères) : `personne`, `chantier`, `tache`, `journee`, `absence`, `ligne_travail`. La suppression ([`sql/migration_down.sql`](../../sql/migration_down.sql)) se fait dans l'ordre **inverse**.

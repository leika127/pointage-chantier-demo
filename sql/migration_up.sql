CREATE TABLE personne (
  id SERIAL PRIMARY KEY,
  prenom VARCHAR(255) COLLATE "fr-x-icu" NOT NULL CHECK (length(trim(prenom)) > 0),
  code_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'ouvrier' CHECK (role IN ('secretaire', 'ouvrier')),
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  code_provisoire BOOLEAN NOT NULL DEFAULT TRUE,
  voit_heures BOOLEAN NOT NULL DEFAULT FALSE,
  reinit_hash VARCHAR(64),
  reinit_expire TIMESTAMPTZ,
  echecs_connexion INTEGER NOT NULL DEFAULT 0,
  bloque_jusqua TIMESTAMPTZ,
  email VARCHAR(255) CHECK (
    email IS NULL
    OR email LIKE '%_@_%._%'
  )
);
CREATE UNIQUE INDEX idx_personne_prenom_lower ON personne (lower(prenom));
CREATE TABLE chantier (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(255) COLLATE "fr-x-icu" NOT NULL CHECK (length(trim(nom)) > 0),
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  cree_par INTEGER NOT NULL REFERENCES personne(id),
  date_creation TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_chantier_nom_lower ON chantier (lower(nom));
CREATE TABLE tache (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(255) COLLATE "fr-x-icu" NOT NULL CHECK (length(trim(nom)) > 0),
  actif BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE UNIQUE INDEX idx_tache_nom_lower ON tache (lower(nom));
CREATE TABLE journee (
  id SERIAL PRIMARY KEY,
  personne_id INTEGER NOT NULL REFERENCES personne(id),
  jour DATE NOT NULL,
  route NUMERIC(4, 2) NOT NULL DEFAULT 0 CHECK (route >= 0),
  repas BOOLEAN NOT NULL DEFAULT FALSE,
  date_modification TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (personne_id, jour)
);
CREATE TABLE absence (
  id SERIAL PRIMARY KEY,
  personne_id INTEGER NOT NULL REFERENCES personne(id),
  jour DATE NOT NULL,
  demi_journee VARCHAR(20) NOT NULL CHECK (demi_journee IN ('matin', 'apres_midi')),
  motif VARCHAR(20) NOT NULL CHECK (
    motif IN (
      'conge_paye',
      'medical',
      'formation',
      'justifiee',
      'non_justifiee'
    )
  ),
  UNIQUE (personne_id, jour, demi_journee)
);
CREATE TABLE ligne_travail (
  id SERIAL PRIMARY KEY,
  journee_id INTEGER NOT NULL REFERENCES journee(id),
  chantier_id INTEGER NOT NULL REFERENCES chantier(id),
  tache_id INTEGER NOT NULL REFERENCES tache(id),
  heures NUMERIC(4, 2) NOT NULL CHECK (
    heures > 0
    AND heures <= 24
  ),
  commentaire VARCHAR(255) CHECK (length(trim(commentaire)) > 0)
);
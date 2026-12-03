INSERT INTO personne (prenom, code_hash, role)
VALUES (
    'Alex',
    '$2b$10$fWsEgHJf7BOtYqNMEjUerucqMkxnP3RLKsW3Nc0DSIepj0fAM0UAO',
    'ouvrier'
  ),
  (
    'Sam',
    '$2b$10$fWsEgHJf7BOtYqNMEjUerucqMkxnP3RLKsW3Nc0DSIepj0fAM0UAO',
    'ouvrier'
  ),
  (
    'Jordan',
    '$2b$10$fWsEgHJf7BOtYqNMEjUerucqMkxnP3RLKsW3Nc0DSIepj0fAM0UAO',
    'ouvrier'
  ),
  (
    'Léo',
    '$2b$10$fWsEgHJf7BOtYqNMEjUerucqMkxnP3RLKsW3Nc0DSIepj0fAM0UAO',
    'ouvrier'
  ),
  (
    'Camille',
    '$2b$10$fWsEgHJf7BOtYqNMEjUerucqMkxnP3RLKsW3Nc0DSIepj0fAM0UAO',
    'secretaire'
  );
INSERT INTO tache (nom)
VALUES ('Plafond'),
  ('Murs'),
  ('Sols'),
  ('Façade'),
  ('Boiserie'),
  ('Traitement toitures'),
  ('Cachage / protection de chantier'),
  ('Autre');
INSERT INTO chantier (nom, cree_par)
VALUES ('Les Tilleuls', 5),
  ('Maison Bleue', 1),
  ('Les Glycines', 2);
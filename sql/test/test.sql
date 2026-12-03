-- =========================================================
-- Semaine de test : du lundi 19 au vendredi 23 octobre 2026
-- =========================================================
-- Journées (id 1 à 18, dans l'ordre d'écriture)
INSERT INTO journee (personne_id, jour, route, repas)
VALUES -- Alex (personne 1)
  (1, '2026-10-19', 0.50, TRUE),
  -- journée 1
  (1, '2026-10-20', 1.00, TRUE),
  -- journée 2
  (1, '2026-10-21', 0.75, TRUE),
  -- journée 3
  (1, '2026-10-22', 1.00, TRUE),
  -- journée 4
  (1, '2026-10-23', 0.50, FALSE),
  -- journée 5 (matin seulement)
  -- Sam (personne 2), absent le mardi
  (2, '2026-10-19', 0.75, TRUE),
  -- journée 6
  (2, '2026-10-21', 0.75, TRUE),
  -- journée 7
  (2, '2026-10-22', 1.25, TRUE),
  -- journée 8
  (2, '2026-10-23', 1.25, TRUE),
  -- journée 9
  -- Jordan (personne 3), absent le vendredi
  (3, '2026-10-19', 0.50, TRUE),
  -- journée 10
  (3, '2026-10-20', 0.50, TRUE),
  -- journée 11
  (3, '2026-10-21', 0.50, TRUE),
  -- journée 12
  (3, '2026-10-22', 0.75, TRUE),
  -- journée 13
  -- Léo (personne 4)
  (4, '2026-10-19', 1.00, TRUE),
  -- journée 14
  (4, '2026-10-20', 1.00, TRUE),
  -- journée 15
  (4, '2026-10-21', 0.75, TRUE),
  -- journée 16
  (4, '2026-10-22', 0.50, FALSE),
  -- journée 17 (après-midi seulement)
  (4, '2026-10-23', 0.50, TRUE);
-- journée 18
-- Absences
INSERT INTO absence (personne_id, jour, demi_journee, motif)
VALUES (2, '2026-10-20', 'matin', 'formation'),
  (2, '2026-10-20', 'apres_midi', 'formation'),
  (3, '2026-10-23', 'matin', 'medical'),
  (3, '2026-10-23', 'apres_midi', 'medical'),
  (4, '2026-10-22', 'matin', 'medical'),
  (1, '2026-10-23', 'apres_midi', 'conge_paye');
-- Lignes de travail : (journée, chantier, tâche, heures, commentaire)
INSERT INTO ligne_travail (
    journee_id,
    chantier_id,
    tache_id,
    heures,
    commentaire
  )
VALUES -- Alex
  (1, 1, 1, 4.00, NULL),
  -- lun : Les Tilleuls, Plafond
  (1, 1, 2, 3.50, NULL),
  -- lun : Les Tilleuls, Murs
  (2, 1, 2, 4.00, NULL),
  -- mar : Les Tilleuls, Murs
  (2, 2, 8, 1.50, 'Ponçage portail'),
  -- mar : Maison Bleue, Autre
  (2, 2, 8, 1.75, 'Rebouchage fissures'),
  -- mar : Maison Bleue, Autre (2e « Autre » le même jour)
  (3, 2, 4, 7.50, NULL),
  -- mer : Maison Bleue, Façade
  (4, 1, 7, 0.75, NULL),
  -- jeu : Les Tilleuls, Cachage
  (4, 1, 1, 3.50, NULL),
  -- jeu : Les Tilleuls, Plafond
  (4, 1, 2, 3.25, NULL),
  -- jeu : Les Tilleuls, Murs
  (5, 3, 3, 3.50, NULL),
  -- ven matin : Les Glycines, Sols
  -- Sam
  (6, 2, 4, 7.50, NULL),
  -- lun : Maison Bleue, Façade
  (7, 2, 4, 4.00, NULL),
  -- mer : Maison Bleue, Façade
  (7, 2, 5, 3.50, NULL),
  -- mer : Maison Bleue, Boiserie
  (8, 3, 6, 7.50, NULL),
  -- jeu : Les Glycines, Traitement toitures
  (9, 3, 6, 4.00, NULL),
  -- ven : Les Glycines, Traitement toitures
  (9, 3, 8, 3.00, 'Nettoyage chantier'),
  -- ven : Les Glycines, Autre
  -- Jordan
  (10, 1, 7, 1.00, NULL),
  -- lun : Les Tilleuls, Cachage
  (10, 1, 1, 6.50, NULL),
  -- lun : Les Tilleuls, Plafond
  (11, 1, 1, 7.50, NULL),
  -- mar : Les Tilleuls, Plafond
  (12, 1, 2, 5.00, NULL),
  -- mer : Les Tilleuls, Murs
  (12, 1, 8, 2.50, 'Lessivage'),
  -- mer : Les Tilleuls, Autre
  (13, 2, 5, 7.50, NULL),
  -- jeu : Maison Bleue, Boiserie
  -- Léo
  (14, 3, 7, 1.50, NULL),
  -- lun : Les Glycines, Cachage
  (14, 3, 3, 6.00, NULL),
  -- lun : Les Glycines, Sols
  (15, 3, 3, 7.50, NULL),
  -- mar : Les Glycines, Sols
  (16, 2, 4, 7.50, NULL),
  -- mer : Maison Bleue, Façade
  (17, 1, 2, 3.75, NULL),
  -- jeu après-midi : Les Tilleuls, Murs
  (18, 1, 2, 4.00, NULL),
  -- ven : Les Tilleuls, Murs
  (18, 1, 5, 3.50, NULL);
-- ven : Les Tilleuls, Boiserie
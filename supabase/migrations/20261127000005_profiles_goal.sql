-- Module profil : objectif de l'utilisateur (oriente les calculs de l'étape 3).
-- Colonne facultative : les profils existants restent valides.

alter table public.profiles
  add column goal text
    check (goal in ('lose_fat', 'maintain', 'gain_muscle'));

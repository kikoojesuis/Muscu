-- Module entraînement : durée de la séance, en minutes. Facultative.

alter table public.workouts
  add column duration_min smallint check (duration_min between 1 and 600);

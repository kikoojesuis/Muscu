-- Droits d'accès à l'API (Data API) pour les utilisateurs connectés.
--
-- Ce projet n'expose pas automatiquement les nouvelles tables : sans GRANT,
-- le rôle `authenticated` ne peut rien lire ni écrire, même avec une
-- politique RLS. Les droits ci-dessous ouvrent l'accès à la table ; la RLS
-- filtre ensuite ligne par ligne (chacun ne voit que ses données).
-- `anon` (visiteur non connecté) ne reçoit aucun droit.

-- Profil : pas de suppression, il disparaît avec le compte (on delete cascade).
grant select, insert, update on public.profiles to authenticated;

grant select, insert, update, delete on
  public.food_entries,
  public.weight_entries,
  public.body_measurements,
  public.exercises,
  public.workouts,
  public.workout_sets
to authenticated;

-- Vérifie l'isolation des données par la Row Level Security.
--
-- Sans effet de bord : tout se passe dans un seul bloc DO qui se termine
-- par une exception, ce qui annule TOUT (utilisateurs fictifs compris).
-- Le rapport est dans le message d'erreur « RLS_REPORT ».
--
--   npx supabase db query --remote -f supabase/checks/rls_isolation.sql

do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  wid uuid;
  eid uuid;
  n int;
  failures int := 0;
  report text := '';
  t text;
begin
  -- Deux comptes fictifs (le trigger crée leur profil).
  insert into auth.users (id, instance_id, aud, role, email)
  values
    (a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rls-a@test.invalid'),
    (b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rls-b@test.invalid');

  -- ===== Utilisateur A saisit une donnée dans chaque table =====
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  update public.profiles set height_cm = 180, goal = 'maintain' where id = a;
  insert into public.food_entries (name, calories) values ('Repas de A', 500);
  insert into public.weight_entries (weight_kg) values (80);
  insert into public.body_measurements (waist_cm) values (85);
  insert into public.workouts (name) values ('Séance de A') returning id into wid;
  insert into public.exercises (name) values ('Squat de A') returning id into eid;
  insert into public.workout_sets (workout_id, exercise_id, set_index, reps, weight_kg)
  values (wid, eid, 1, 10, 60);

  select count(*) into n from public.food_entries;
  report := report || format(E'\nA voit ses repas : %s (attendu 1)', n);
  if n <> 1 then failures := failures + 1; end if;

  -- ===== Utilisateur B ne doit rien voir ni pouvoir modifier =====
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;

  foreach t in array array['food_entries', 'weight_entries', 'body_measurements', 'workouts', 'exercises', 'workout_sets'] loop
    execute format('select count(*) from public.%I', t) into n;
    report := report || format(E'\nB lit %s : %s ligne(s) (attendu 0)', t, n);
    if n <> 0 then failures := failures + 1; end if;

    execute format('delete from public.%I', t);
    get diagnostics n = row_count;
    report := report || format(' · supprime : %s (attendu 0)', n);
    if n <> 0 then failures := failures + 1; end if;
  end loop;

  select count(*) into n from public.profiles;
  report := report || format(E'\nB lit profiles : %s ligne(s) (attendu 1, le sien)', n);
  if n <> 1 then failures := failures + 1; end if;

  update public.profiles set height_cm = 150 where id = a;
  get diagnostics n = row_count;
  report := report || format(E'\nB modifie le profil de A : %s ligne(s) (attendu 0)', n);
  if n <> 0 then failures := failures + 1; end if;

  update public.food_entries set calories = 1;
  get diagnostics n = row_count;
  report := report || format(E'\nB modifie les repas : %s ligne(s) (attendu 0)', n);
  if n <> 0 then failures := failures + 1; end if;

  -- B tente d'écrire au nom de A.
  begin
    insert into public.food_entries (user_id, name, calories) values (a, 'Usurpation', 1);
    report := report || E'\nÉCHEC : B a inséré un repas au nom de A';
    failures := failures + 1;
  exception when insufficient_privilege then
    report := report || E'\nB insère au nom de A : refusé (RLS)';
  end;

  -- B tente d'ajouter une série à la séance de A.
  begin
    insert into public.workout_sets (workout_id, exercise_id, set_index, reps, weight_kg)
    values (wid, eid, 2, 10, 60);
    report := report || E'\nÉCHEC : B a ajouté une série à la séance de A';
    failures := failures + 1;
  exception when foreign_key_violation or insufficient_privilege then
    report := report || E'\nB ajoute une série à la séance de A : refusé';
  end;

  -- ===== Visiteur anonyme (clé publique sans session) =====
  reset role;
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  set local role anon;
  foreach t in array array['profiles', 'food_entries', 'weight_entries', 'body_measurements', 'workouts', 'exercises', 'workout_sets'] loop
    begin
      execute format('select count(*) from public.%I', t) into n;
      report := report || format(E'\nÉCHEC : anon lit %s (%s lignes)', t, n);
      failures := failures + 1;
    exception when insufficient_privilege then
      report := report || format(E'\nanon lit %s : refusé', t);
    end;
  end loop;

  reset role;
  -- Annule tout ce qui précède et affiche le rapport.
  raise exception 'RLS_REPORT % — % échec(s)%', case when failures = 0 then 'OK' else 'KO' end, failures, report;
end;
$$;

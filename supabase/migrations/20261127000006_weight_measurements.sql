-- Module poids : mensurations (tour de taille, poitrine, hanches, bras, cuisse, cou).
-- Une mesure par jour et par utilisateur ; au moins une valeur renseignée.

create table public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  measured_on date not null default current_date,
  waist_cm numeric(5, 1) check (waist_cm between 30 and 250),
  chest_cm numeric(5, 1) check (chest_cm between 40 and 250),
  hips_cm numeric(5, 1) check (hips_cm between 40 and 250),
  arm_cm numeric(4, 1) check (arm_cm between 10 and 100),
  thigh_cm numeric(5, 1) check (thigh_cm between 20 and 150),
  neck_cm numeric(4, 1) check (neck_cm between 20 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, measured_on),
  check (num_nonnulls(waist_cm, chest_cm, hips_cm, arm_cm, thigh_cm, neck_cm) > 0)
);

create trigger body_measurements_set_updated_at
  before update on public.body_measurements
  for each row execute function public.set_updated_at();

alter table public.body_measurements enable row level security;
revoke all on public.body_measurements from anon;

create policy "body_measurements_select_own" on public.body_measurements
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "body_measurements_insert_own" on public.body_measurements
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "body_measurements_update_own" on public.body_measurements
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "body_measurements_delete_own" on public.body_measurements
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Module profil : données nécessaires au calcul de la dépense énergétique
-- (métabolisme de base + niveau d'activité) et objectifs.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  sex text check (sex in ('male', 'female')),
  birth_date date check (birth_date > '1900-01-01'),
  height_cm numeric(5, 1) check (height_cm between 80 and 260),
  activity_level text not null default 'moderate'
    check (activity_level in ('sedentary', 'light', 'moderate', 'active', 'very_active')),
  target_weight_kg numeric(5, 2) check (target_weight_kg between 25 and 400),
  daily_calorie_target integer check (daily_calorie_target between 800 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Crée le profil vide à l'inscription.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS : chacun ne voit et ne modifie que son profil.
alter table public.profiles enable row level security;
revoke all on public.profiles from anon;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Pas de politique delete : le profil est supprimé avec le compte (cascade).

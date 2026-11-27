-- Module nutrition : journal alimentaire (apport calorique).

create table public.food_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  eaten_on date not null default current_date,
  meal text not null default 'snack'
    check (meal in ('breakfast', 'lunch', 'dinner', 'snack')),
  name text not null check (char_length(name) between 1 and 120),
  calories integer not null check (calories between 0 and 10000),
  protein_g numeric(6, 1) check (protein_g >= 0),
  carbs_g numeric(6, 1) check (carbs_g >= 0),
  fat_g numeric(6, 1) check (fat_g >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index food_entries_user_date_idx on public.food_entries (user_id, eaten_on desc);

create trigger food_entries_set_updated_at
  before update on public.food_entries
  for each row execute function public.set_updated_at();

alter table public.food_entries enable row level security;
revoke all on public.food_entries from anon;

create policy "food_entries_select_own" on public.food_entries
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "food_entries_insert_own" on public.food_entries
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "food_entries_update_own" on public.food_entries
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "food_entries_delete_own" on public.food_entries
  for delete to authenticated using ((select auth.uid()) = user_id);

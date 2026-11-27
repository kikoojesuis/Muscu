-- Module poids : pesées (tendance, perte de gras, projection).

create table public.weight_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  measured_on date not null default current_date,
  weight_kg numeric(5, 2) not null check (weight_kg between 25 and 400),
  body_fat_pct numeric(4, 1) check (body_fat_pct between 2 and 70),
  note text check (char_length(note) <= 280),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, measured_on)
);

create trigger weight_entries_set_updated_at
  before update on public.weight_entries
  for each row execute function public.set_updated_at();

alter table public.weight_entries enable row level security;
revoke all on public.weight_entries from anon;

create policy "weight_entries_select_own" on public.weight_entries
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "weight_entries_insert_own" on public.weight_entries
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "weight_entries_update_own" on public.weight_entries
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "weight_entries_delete_own" on public.weight_entries
  for delete to authenticated using ((select auth.uid()) = user_id);

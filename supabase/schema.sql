-- Souboj cukroví: the votes table (run once in Supabase → SQL Editor).
-- One row = one person's finished ballot: 21 duels plus up to 7 Finále duels (21–28).
-- The public (anon) key may only read and add rows; nobody can change or
-- delete votes through the app. The owner clears test rows in the dashboard.
create table public.ballots (
  id bigint generated always as identity primary key,
  client_id uuid not null unique,  -- made on the phone, so a retried save is recognised
  name text not null check (char_length(name) between 1 and 40),
  votes jsonb not null check (jsonb_typeof(votes) = 'array' and jsonb_array_length(votes) between 21 and 28), -- [[winnerId, loserId], …]
  created_at timestamptz not null default now()
);
alter table public.ballots enable row level security;
create policy "Anyone can read" on public.ballots for select to anon using (true);
create policy "Anyone can add a vote" on public.ballots for insert to anon with check (true);
grant select, insert on public.ballots to anon;

-- 2026-12-19, Finále: an existing table was changed once with
--   alter table public.ballots drop constraint ballots_votes_check;
--   alter table public.ballots add constraint ballots_votes_check
--     check (jsonb_typeof(votes) = 'array' and jsonb_array_length(votes) between 21 and 28);

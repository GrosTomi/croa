-- Classement de « Croâ Défense » (mode sans fin et niveau du jour)
-- À coller dans Supabase > SQL Editor > New query, puis « Run ». Même projet que Lame.

create table if not exists public.croa_scores (
  id          uuid not null default auth.uid() references auth.users(id) on delete cascade,
  board       text not null check (char_length(board) between 1 and 40),   -- "L12" = niveau 12 en sans fin, "D2026-11-30" = niveau du jour
  name        text not null check (char_length(name) between 3 and 16),
  score       integer not null default 0 check (score between 0 and 100000),
  updated_at  timestamptz not null default now(),
  primary key (id, board)
);
create index if not exists croa_scores_board on public.croa_scores (board, score desc);

alter table public.croa_scores enable row level security;
drop policy if exists "croa lecture" on public.croa_scores;
create policy "croa lecture" on public.croa_scores for select using (true);
drop policy if exists "croa ajout" on public.croa_scores;
create policy "croa ajout" on public.croa_scores for insert to authenticated with check (auth.uid() = id);
drop policy if exists "croa maj" on public.croa_scores;
create policy "croa maj" on public.croa_scores for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Placement des grenouilles du joueur (pour revoir les « fantômes » du classement)
alter table public.croa_scores add column if not exists build jsonb check (build is null or pg_column_size(build) < 4000);

-- On garde toujours le meilleur score (et le placement qui va avec)
create or replace function public.croa_keep_best() returns trigger language plpgsql as $$
begin
  if new.score < old.score then
    new.score := old.score;
    new.build := old.build;
  end if;
  return new;
end $$;
drop trigger if exists croa_keep_best on public.croa_scores;
create trigger croa_keep_best before update on public.croa_scores for each row execute function public.croa_keep_best();

-- ===== Statistiques anonymes de fin de partie =====
-- Chaque fin de niveau envoie : niveau, mode, victoire, vague atteinte, têtards restants, durée, etc.
-- Personne ne peut les lire depuis le jeu : seulement toi, dans Supabase.
create table if not exists public.croa_events (
  n           bigint generated always as identity primary key,
  uid         uuid default auth.uid(),
  at          timestamptz not null default now(),
  v           smallint,
  level       smallint,
  mode        text check (char_length(mode) <= 12),
  won         boolean,
  wave        smallint,
  waves       smallint,
  tad         smallint,
  max_tad     smallint,
  secs        integer,
  frogs       smallint,
  hero        smallint,
  powers      smallint,
  heat        smallint
);
alter table public.croa_events enable row level security;
drop policy if exists "croa events ajout" on public.croa_events;
create policy "croa events ajout" on public.croa_events for insert to authenticated with check (auth.uid() = uid);

-- Résumé par niveau (mode normal) : à lancer dans le SQL Editor quand tu veux voir où les joueurs bloquent
create or replace view public.croa_level_stats with (security_invoker = true) as
select level + 1 as niveau, count(*) as parties, round(100.0 * avg(case when won then 1 else 0 end)) as pct_victoires,
       round(avg(wave)) as vague_moyenne, round(avg(secs) / 60.0) as minutes_moyennes, round(avg(tad)) as tetards_moyens
from public.croa_events where mode = 'normal' group by level order by level;
-- select * from croa_level_stats;

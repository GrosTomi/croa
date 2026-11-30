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

-- On garde toujours le meilleur score
create or replace function public.croa_keep_best() returns trigger language plpgsql as $$
begin
  new.score := greatest(new.score, old.score);
  return new;
end $$;
drop trigger if exists croa_keep_best on public.croa_scores;
create trigger croa_keep_best before update on public.croa_scores for each row execute function public.croa_keep_best();

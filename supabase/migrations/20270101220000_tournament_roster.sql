-- Giocatori scritti a mano dagli amministratori del torneo: servono a chi gioca senza essere iscritto al sito.
-- Solo nome e, se c'è, numero di maglia. Li vedono gli iscritti al sito, come le squadre e i risultati.
create table public.tournament_roster (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  team_id uuid not null,
  name text not null check (char_length(btrim(name)) between 2 and 60),
  number smallint check (number between 0 and 999),
  created_at timestamptz not null default now(),
  foreign key (tournament_id, team_id) references public.tournament_teams (tournament_id, id) on delete cascade
);
create unique index tournament_roster_name_key on public.tournament_roster (team_id, lower(btrim(name)));
create index tournament_roster_tournament_idx on public.tournament_roster (tournament_id, team_id);
revoke all on public.tournament_roster from anon, authenticated;
grant select, delete, insert (tournament_id, team_id, name, number) on public.tournament_roster to authenticated;
alter table public.tournament_roster enable row level security;
create policy "roster: lettura" on public.tournament_roster for select to authenticated using (true);
create policy "roster: aggiunta degli amministratori" on public.tournament_roster for insert to authenticated
  with check (public.edits_tournament(tournament_id));
create policy "roster: rimozione degli amministratori" on public.tournament_roster for delete to authenticated
  using (public.edits_tournament(tournament_id));

-- Al massimo 40 giocatori scritti a mano per squadra. Il blocco evita che due aggiunte insieme superino il limite.
create function public.limit_roster()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.tournament_teams t where t.id = new.team_id for update;
  if (select count(*) from public.tournament_roster r where r.team_id = new.team_id) >= 40 then
    raise exception 'Una squadra può avere al massimo 40 giocatori' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.limit_roster() from public, anon, authenticated;
create trigger tournament_roster_limit before insert on public.tournament_roster
  for each row execute function public.limit_roster();

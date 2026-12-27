-- The Stadium: tornei con squadre, calendario, risultati e voto al migliore in campo.
-- La classifica non si salva: l'app la calcola dai risultati.
create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 3 and 80),
  sport text not null check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis')),
  city text not null default '' check (char_length(city) <= 80),
  country text not null default '' check (char_length(country) <= 80),
  description text not null default '' check (char_length(description) <= 1000),
  prize text not null default '' check (char_length(prize) <= 200),
  sponsor text not null default '' check (char_length(sponsor) <= 120),
  starts_on date,
  points_win smallint not null default 3 check (points_win between 1 and 10),
  points_draw smallint not null default 1 check (points_draw between 0 and 10),
  join_open boolean not null default true,
  created_at timestamptz not null default now(),
  check (points_draw <= points_win)
);
create index tournaments_created_idx on public.tournaments (created_at desc);
create index tournaments_owner_idx on public.tournaments (owner_id);

create table public.tournament_teams (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 60),
  created_at timestamptz not null default now(),
  unique (tournament_id, id)
);
create unique index tournament_teams_name_key on public.tournament_teams (tournament_id, lower(btrim(name)));

-- Una persona gioca in una sola squadra per torneo.
create table public.tournament_players (
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  team_id uuid not null,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (tournament_id, user_id),
  foreign key (tournament_id, team_id) references public.tournament_teams (tournament_id, id) on delete cascade
);
create index tournament_players_team_idx on public.tournament_players (tournament_id, team_id);
create index tournament_players_user_idx on public.tournament_players (user_id);

-- Le squadre con partite in calendario non si eliminano; il controllo è rinviato
-- a fine transazione così l'eliminazione dell'intero torneo resta possibile.
create table public.tournament_matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  round smallint not null check (round between 1 and 200),
  home_team uuid not null,
  away_team uuid not null,
  played_at timestamptz,
  venue text not null default '' check (char_length(venue) <= 120),
  home_score smallint check (home_score between 0 and 999),
  away_score smallint check (away_score between 0 and 999),
  check (home_team <> away_team),
  check ((home_score is null) = (away_score is null)),
  unique (tournament_id, id),
  unique (tournament_id, round, home_team, away_team),
  foreign key (tournament_id, home_team) references public.tournament_teams (tournament_id, id) deferrable initially deferred,
  foreign key (tournament_id, away_team) references public.tournament_teams (tournament_id, id) deferrable initially deferred
);
create index tournament_matches_away_idx on public.tournament_matches (tournament_id, away_team);
create index tournament_matches_home_idx on public.tournament_matches (tournament_id, home_team);

create table public.match_votes (
  tournament_id uuid not null,
  match_id uuid not null,
  voter_id uuid not null,
  player_id uuid not null,
  primary key (match_id, voter_id),
  check (voter_id <> player_id),
  foreign key (tournament_id, match_id) references public.tournament_matches (tournament_id, id) on delete cascade,
  foreign key (tournament_id, voter_id) references public.tournament_players (tournament_id, user_id) on delete cascade,
  foreign key (tournament_id, player_id) references public.tournament_players (tournament_id, user_id) on delete cascade
);
create index match_votes_match_idx on public.match_votes (tournament_id, match_id);
create index match_votes_voter_idx on public.match_votes (tournament_id, voter_id);
create index match_votes_player_idx on public.match_votes (tournament_id, player_id);

create function public.owns_tournament(p_tournament uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.tournaments t where t.id = p_tournament and t.owner_id = (select auth.uid())); $$;

-- Al massimo 32 squadre per torneo.
create function public.limit_tournament_teams()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.tournaments t where t.id = new.tournament_id for update;
  if (select count(*) from public.tournament_teams t where t.tournament_id = new.tournament_id) >= 32 then
    raise exception 'Un torneo può avere al massimo 32 squadre' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger tournament_teams_limit before insert on public.tournament_teams
  for each row execute function public.limit_tournament_teams();

-- Votano solo i giocatori del torneo, a partita conclusa, un giocatore delle due squadre.
create function public.vote_mvp(p_match uuid, p_player uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_tournament uuid;
begin
  select m.tournament_id into v_tournament
  from public.tournament_matches m
  join public.tournament_players p on p.tournament_id = m.tournament_id
    and p.user_id = p_player and p.team_id in (m.home_team, m.away_team)
  join public.tournament_players v on v.tournament_id = m.tournament_id and v.user_id = (select auth.uid())
  where m.id = p_match and m.home_score is not null and p_player <> v.user_id;
  if v_tournament is null then
    raise exception 'Voto non consentito' using errcode = '42501';
  end if;
  insert into public.match_votes (tournament_id, match_id, voter_id, player_id)
  values (v_tournament, p_match, (select auth.uid()), p_player)
  on conflict (match_id, voter_id) do update set player_id = excluded.player_id;
end;
$$;

-- Solo i totali: chi ha votato chi non è visibile a nessuno.
create function public.mvp_votes(p_tournament uuid)
returns table (match_id uuid, player_id uuid, votes bigint)
language sql stable security definer set search_path = ''
as $$
  select v.match_id, v.player_id, count(*) from public.match_votes v
  where v.tournament_id = p_tournament group by v.match_id, v.player_id;
$$;

revoke all on function public.owns_tournament(uuid) from public, anon, authenticated;
revoke all on function public.limit_tournament_teams() from public, anon, authenticated;
revoke all on function public.vote_mvp(uuid, uuid) from public, anon, authenticated;
revoke all on function public.mvp_votes(uuid) from public, anon, authenticated;
grant execute on function public.owns_tournament(uuid) to authenticated;
grant execute on function public.vote_mvp(uuid, uuid) to authenticated;
grant execute on function public.mvp_votes(uuid) to authenticated;

revoke all on public.tournaments, public.tournament_teams, public.tournament_players,
  public.tournament_matches, public.match_votes from anon, authenticated;
grant select, delete,
  insert (name, sport, city, country, description, prize, sponsor, starts_on, points_win, points_draw),
  update (name, city, country, description, prize, sponsor, starts_on, points_win, points_draw, join_open)
  on public.tournaments to authenticated;
grant select, delete, insert (tournament_id, name), update (name) on public.tournament_teams to authenticated;
grant select, delete, insert (tournament_id, team_id) on public.tournament_players to authenticated;
grant select, delete, insert (tournament_id, round, home_team, away_team, played_at, venue),
  update (round, played_at, venue, home_score, away_score) on public.tournament_matches to authenticated;
grant select on public.match_votes to authenticated;

alter table public.tournaments enable row level security;
alter table public.tournament_teams enable row level security;
alter table public.tournament_players enable row level security;
alter table public.tournament_matches enable row level security;
alter table public.match_votes enable row level security;

-- I tornei sono visibili a tutti gli utenti registrati; li crea solo un maggiorenne.
create policy "tournaments: lettura" on public.tournaments for select to authenticated using (true);
create policy "tournaments: creazione di maggiorenni" on public.tournaments for insert to authenticated
  with check (owner_id = (select auth.uid()) and public.can_go_live());
create policy "tournaments: modifica propria" on public.tournaments for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "tournaments: eliminazione propria" on public.tournaments for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy "teams: lettura" on public.tournament_teams for select to authenticated using (true);
create policy "teams: creazione organizzatore" on public.tournament_teams for insert to authenticated
  with check (public.owns_tournament(tournament_id));
create policy "teams: modifica organizzatore" on public.tournament_teams for update to authenticated
  using (public.owns_tournament(tournament_id)) with check (public.owns_tournament(tournament_id));
create policy "teams: eliminazione organizzatore" on public.tournament_teams for delete to authenticated
  using (public.owns_tournament(tournament_id));

create policy "matches: lettura" on public.tournament_matches for select to authenticated using (true);
create policy "matches: creazione organizzatore" on public.tournament_matches for insert to authenticated
  with check (public.owns_tournament(tournament_id));
create policy "matches: modifica organizzatore" on public.tournament_matches for update to authenticated
  using (public.owns_tournament(tournament_id)) with check (public.owns_tournament(tournament_id));
create policy "matches: eliminazione organizzatore" on public.tournament_matches for delete to authenticated
  using (public.owns_tournament(tournament_id));

create policy "players: lettura" on public.tournament_players for select to authenticated using (true);
create policy "players: iscrizione propria" on public.tournament_players for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.tournaments t where t.id = tournament_id and t.join_open));
create policy "players: uscita propria o rimozione" on public.tournament_players for delete to authenticated
  using (user_id = (select auth.uid()) or public.owns_tournament(tournament_id));

create policy "votes: lettura dei propri" on public.match_votes for select to authenticated
  using (voter_id = (select auth.uid()));

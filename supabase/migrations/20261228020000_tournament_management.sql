-- Tornei: 3 amministratori, richieste di iscrizione, playoff, coppe, edizioni.
set local check_function_bodies = off;

alter table public.tournaments
  add column season smallint not null default 1 check (season between 1 and 500),
  add column finished_at timestamptz,
  add column champion text check (char_length(champion) <= 60);

-- ---- Amministratori: chi crea il torneo più altri 2 ----
create table public.tournament_admins (
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (tournament_id, user_id)
);
create index tournament_admins_user_idx on public.tournament_admins (user_id);

create function public.manages_tournament(p_tournament uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select not public.is_suspended((select auth.uid())) and (public.owns_tournament(p_tournament)
    or exists (select 1 from public.tournament_admins a where a.tournament_id = p_tournament and a.user_id = (select auth.uid())));
$$;
-- Un torneo concluso non si tocca: prima va riaperto o rinnovato.
create function public.edits_tournament(p_tournament uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.manages_tournament(p_tournament)
    and exists (select 1 from public.tournaments t where t.id = p_tournament and t.finished_at is null);
$$;

-- ---- Richieste di iscrizione ----
create table public.tournament_requests (
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  team_id uuid not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (tournament_id, user_id),
  foreign key (tournament_id, team_id) references public.tournament_teams (tournament_id, id) on delete cascade
);
create index tournament_requests_team_idx on public.tournament_requests (tournament_id, team_id);
create index tournament_requests_user_idx on public.tournament_requests (user_id);

-- ---- Edizioni concluse: solo nomi delle squadre e risultati ----
create table public.tournament_seasons (
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  season smallint not null,
  champion text not null,
  finished_at timestamptz not null,
  data jsonb not null,
  primary key (tournament_id, season)
);

-- ---- Playoff ----
alter table public.tournament_matches
  add column stage text not null default 'league' check (stage in ('league','playoff')),
  add column slot smallint check (slot between 1 and 16),
  add column home_extra smallint check (home_extra between 0 and 99),
  add column away_extra smallint check (away_extra between 0 and 99),
  alter column home_team drop not null,
  alter column away_team drop not null,
  drop constraint tournament_matches_tournament_id_round_home_team_away_team_key,
  add constraint tournament_matches_pair_key unique (tournament_id, stage, round, home_team, away_team),
  add constraint tournament_matches_teams_check
    check ((home_team is not null and away_team is not null) or (stage = 'playoff' and home_score is null)),
  add constraint tournament_matches_playoff_slot_check check ((stage = 'playoff') = (slot is not null)),
  add constraint tournament_matches_extra_check check ((home_extra is null) = (away_extra is null)),
  -- Negli scontri diretti qualcuno passa sempre: in parità serve lo spareggio, altrimenti non si indica.
  add constraint tournament_matches_winner_check check (
    case when stage = 'playoff' and home_score is not null and home_score = away_score
      then home_extra is not null and home_extra <> away_extra
      else home_extra is null end);
create unique index tournament_matches_slot_key on public.tournament_matches (tournament_id, round, slot) where stage = 'playoff';

create function public.advance_playoff()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_winner uuid := case
    when new.home_score is null then null
    when new.home_score > new.away_score or (new.home_score = new.away_score and new.home_extra > new.away_extra) then new.home_team
    else new.away_team end;
  v_next public.tournament_matches;
begin
  select * into v_next from public.tournament_matches m
  where m.tournament_id = new.tournament_id and m.stage = 'playoff' and m.round = new.round + 1 and m.slot = (new.slot + 1) / 2 for update;
  if not found or v_winner is not distinct from (case when new.slot % 2 = 1 then v_next.home_team else v_next.away_team end) then
    return null;
  end if;
  if v_next.home_score is not null then
    raise exception 'Il turno successivo è già stato giocato' using errcode = 'P0001';
  end if;
  update public.tournament_matches m set
    home_team = case when new.slot % 2 = 1 then v_winner else m.home_team end,
    away_team = case when new.slot % 2 = 0 then v_winner else m.away_team end
  where m.id = v_next.id;
  return null;
end;
$$;
create trigger tournament_matches_advance
  after update of home_score, away_score, home_extra, away_extra on public.tournament_matches
  for each row when (new.stage = 'playoff') execute function public.advance_playoff();

-- p_teams: dalla prima alla più bassa in classifica. La prima incontra l'ultima; le prime due solo in finale.
create function public.create_playoffs(p_tournament uuid, p_teams uuid[])
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_size integer := coalesce(cardinality(p_teams), 0);
  v_seeds integer[] := array[1];
  v_round integer := 1;
begin
  if not public.edits_tournament(p_tournament) then
    raise exception 'Non sei amministratore del torneo' using errcode = '42501';
  end if;
  if v_size not in (2, 4, 8, 16, 32)
     or (select count(*) from public.tournament_teams t where t.tournament_id = p_tournament and t.id = any (p_teams)) <> v_size then
    raise exception 'Squadre non valide' using errcode = '22023';
  end if;
  perform 1 from public.tournaments t where t.id = p_tournament for update;
  if exists (select 1 from public.tournament_matches m where m.tournament_id = p_tournament and m.stage = 'playoff') then
    raise exception 'I playoff ci sono già' using errcode = '23505';
  end if;
  while cardinality(v_seeds) < v_size loop
    select array_agg(x.seed order by s.n, x.k) into v_seeds
    from unnest(v_seeds) with ordinality s (seed, n)
    cross join lateral (values (1, s.seed), (2, 2 * cardinality(v_seeds) + 1 - s.seed)) x (k, seed);
  end loop;
  insert into public.tournament_matches (tournament_id, stage, round, slot, home_team, away_team)
  select p_tournament, 'playoff', 1, n, p_teams[v_seeds[2 * n - 1]], p_teams[v_seeds[2 * n]] from generate_series(1, v_size / 2) n;
  while v_size > 2 loop
    v_size := v_size / 2;
    v_round := v_round + 1;
    insert into public.tournament_matches (tournament_id, stage, round, slot)
    select p_tournament, 'playoff', v_round, n from generate_series(1, v_size / 2) n;
  end loop;
end;
$$;

-- ---- Avvisi ----
alter table public.notifications add column tournament_id uuid references public.tournaments (id) on delete cascade;
create index notifications_tournament_idx on public.notifications (tournament_id);
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in ('follow','like','comment','result','cup',
  'removed','suspended','report_closed','join_request','join_accepted','join_rejected','admin_added'));
create unique index notifications_tournament_once_idx on public.notifications (user_id, actor_id, kind, tournament_id)
  where kind in ('join_request','join_accepted','join_rejected','admin_added');

-- Lo stesso avviso dalla stessa persona torna al massimo una volta al giorno.
create function public.notify_tournament(p_user uuid, p_kind text, p_tournament uuid)
returns void language sql security definer set search_path = ''
as $$
  insert into public.notifications as n (user_id, actor_id, kind, tournament_id)
  select p_user, (select auth.uid()), p_kind, p_tournament
  where p_user is distinct from (select auth.uid())
    and not exists (select 1 from public.user_blocks b where b.blocker_id = p_user and b.blocked_id = (select auth.uid()))
  on conflict (user_id, actor_id, kind, tournament_id) where kind in ('join_request','join_accepted','join_rejected','admin_added')
  do update set created_at = now(), read_at = null where n.created_at < now() - interval '1 day';
$$;

-- ---- Operazioni ----
create function public.request_join(p_tournament uuid, p_team uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
begin
  if public.is_suspended(v_me) then
    raise exception 'Account sospeso' using errcode = 'P0403';
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_me)
     or not exists (select 1 from public.tournament_teams t where t.tournament_id = p_tournament and t.id = p_team)
     or not exists (select 1 from public.tournaments t where t.id = p_tournament and t.finished_at is null
       and (t.join_open or public.manages_tournament(t.id))) then
    raise exception 'Iscrizioni chiuse' using errcode = '42501';
  end if;
  if exists (select 1 from public.tournament_players p where p.tournament_id = p_tournament and p.user_id = v_me) then
    raise exception 'Sei già in una squadra' using errcode = '23505';
  end if;
  if public.manages_tournament(p_tournament) then
    insert into public.tournament_players (tournament_id, team_id, user_id) values (p_tournament, p_team, v_me);
    delete from public.tournament_requests r where r.tournament_id = p_tournament and r.user_id = v_me;
    return true;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('requests' || v_me::text, 0));
  if (select count(*) from public.tournament_requests r where r.user_id = v_me and r.tournament_id <> p_tournament) >= 20 then
    raise exception 'Troppe richieste in attesa' using errcode = '54000';
  end if;
  insert into public.tournament_requests (tournament_id, team_id, user_id) values (p_tournament, p_team, v_me)
  on conflict (tournament_id, user_id) do update set team_id = excluded.team_id;
  perform public.notify_tournament(x.id, 'join_request', p_tournament)
  from (select t.owner_id as id from public.tournaments t where t.id = p_tournament
    union select a.user_id from public.tournament_admins a where a.tournament_id = p_tournament) x;
  return false;
end;
$$;

-- Chi chiede di iscriversi mostra il proprio username agli amministratori, anche con il profilo privato.
create function public.join_requests(p_tournament uuid)
returns table (user_id uuid, username text, team_id uuid, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select r.user_id, p.username::text, r.team_id, r.created_at
  from public.tournament_requests r join public.profiles p on p.id = r.user_id
  where r.tournament_id = p_tournament and public.manages_tournament(p_tournament) and not public.is_suspended(r.user_id)
  order by r.created_at;
$$;

create function public.answer_request(p_tournament uuid, p_user uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_team uuid;
begin
  if not public.edits_tournament(p_tournament) then
    raise exception 'Non sei amministratore del torneo' using errcode = '42501';
  end if;
  delete from public.tournament_requests r where r.tournament_id = p_tournament and r.user_id = p_user returning r.team_id into v_team;
  if v_team is null then
    raise exception 'Richiesta non più presente' using errcode = '22023';
  end if;
  if p_accept then
    insert into public.tournament_players (tournament_id, team_id, user_id) values (p_tournament, v_team, p_user);
  end if;
  perform public.notify_tournament(p_user, case when p_accept then 'join_accepted' else 'join_rejected' end, p_tournament);
end;
$$;

create function public.add_tournament_admin(p_tournament uuid, p_username text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_user uuid;
begin
  if not public.owns_tournament(p_tournament) or public.is_suspended(v_me) then
    raise exception 'Solo l’organizzatore sceglie gli amministratori' using errcode = '42501';
  end if;
  -- Stesso errore in ogni caso: non rivela se la persona è minorenne, privata o ha bloccato l'organizzatore.
  select p.id into v_user from public.profiles p
  where lower(p.username::text) = lower(ltrim(btrim(p_username), '@')) and p.id <> v_me and public.is_adult(p.id) and not public.is_suspended(p.id)
    and (p.is_public or exists (select 1 from public.tournament_players t where t.tournament_id = p_tournament and t.user_id = p.id))
    and not exists (select 1 from public.user_blocks b
      where (b.blocker_id = p.id and b.blocked_id = v_me) or (b.blocker_id = v_me and b.blocked_id = p.id));
  if v_user is null then
    raise exception 'Persona non disponibile' using errcode = '22023';
  end if;
  perform 1 from public.tournaments t where t.id = p_tournament for update;
  if (select count(*) from public.tournament_admins a where a.tournament_id = p_tournament) >= 2 then
    raise exception 'Al massimo 3 amministratori' using errcode = '23514';
  end if;
  insert into public.tournament_admins (tournament_id, user_id) values (p_tournament, v_user);
  perform public.notify_tournament(v_user, 'admin_added', p_tournament);
end;
$$;

-- p_champion null: riapre il torneo.
create function public.finish_tournament(p_tournament uuid, p_champion uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_name text;
  v_final public.tournament_matches;
begin
  if not public.manages_tournament(p_tournament) then
    raise exception 'Non sei amministratore del torneo' using errcode = '42501';
  end if;
  if p_champion is null then
    update public.tournaments t set finished_at = null, champion = null where t.id = p_tournament;
    return;
  end if;
  select t.name into v_name from public.tournament_teams t where t.tournament_id = p_tournament and t.id = p_champion;
  select * into v_final from public.tournament_matches m
  where m.tournament_id = p_tournament and m.stage = 'playoff' order by m.round desc limit 1;
  if v_name is null or not exists (select 1 from public.tournament_matches m where m.tournament_id = p_tournament and m.home_score is not null)
     or (v_final.id is not null and p_champion is distinct from (case
       when v_final.home_score is null then null
       when v_final.home_score > v_final.away_score or (v_final.home_score = v_final.away_score and v_final.home_extra > v_final.away_extra) then v_final.home_team
       else v_final.away_team end)) then
    raise exception 'Vincitore non valido' using errcode = '22023';
  end if;
  update public.tournaments t set finished_at = now(), champion = v_name where t.id = p_tournament and t.finished_at is null;
  delete from public.tournament_requests r where r.tournament_id = p_tournament;
end;
$$;

-- Nuova edizione: squadre, giocatori, amministratori e coppe restano; i risultati vanno nell'albo d'oro.
create function public.renew_tournament(p_tournament uuid, p_starts_on date)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  t public.tournaments;
begin
  if not public.manages_tournament(p_tournament) then
    raise exception 'Non sei amministratore del torneo' using errcode = '42501';
  end if;
  select * into t from public.tournaments x where x.id = p_tournament for update;
  if t.finished_at is null then
    raise exception 'Prima concludi il torneo' using errcode = '22023';
  end if;
  insert into public.tournament_seasons (tournament_id, season, champion, finished_at, data)
  values (t.id, t.season, t.champion, t.finished_at, jsonb_build_object(
    'points_win', t.points_win, 'points_draw', t.points_draw,
    'teams', (select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name)) from public.tournament_teams x where x.tournament_id = t.id),
    'matches', (select jsonb_agg(jsonb_build_object('id', m.id, 'stage', m.stage, 'round', m.round, 'slot', m.slot, 'home_team', m.home_team,
      'away_team', m.away_team, 'home_score', m.home_score, 'away_score', m.away_score, 'home_extra', m.home_extra, 'away_extra', m.away_extra)
      order by m.stage, m.round, m.slot) from public.tournament_matches m where m.tournament_id = t.id)));
  delete from public.tournament_matches m where m.tournament_id = t.id;
  update public.tournaments x set season = x.season + 1, finished_at = null, champion = null, starts_on = p_starts_on where x.id = t.id;
end;
$$;

-- ---- Coppe ai tornei: restano per sempre, anche dopo il rinnovo ----
alter table public.cups add column tournament_id uuid references public.tournaments (id) on delete cascade;
alter table public.cups drop constraint cups_check;
alter table public.cups add constraint cups_check check (num_nonnulls(post_id, venue_id, recipient_id, tournament_id) = 1);
drop index public.cups_once_a_day_idx;
create unique index cups_once_a_day_idx on public.cups (giver_id, day, post_id, venue_id, recipient_id, tournament_id) nulls not distinct;
create index cups_tournament_idx on public.cups (tournament_id);

create or replace function public.give_cup(p_kind text, p_target uuid)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_today date := public.cup_day(v_me);
  v_person uuid;
  v_used integer;
begin
  -- Due richieste contemporanee dello stesso utente non superano il limite.
  perform pg_advisory_xact_lock(hashtextextended('cups' || v_me::text, 0));
  if p_kind = 'post' then
    select p.author_id into v_person from public.posts p where p.id = p_target;
  elsif p_kind = 'user' then
    v_person := p_target;
  elsif p_kind = 'tournament' then
    select t.owner_id into v_person from public.tournaments t where t.id = p_target;
    if v_person is null or public.manages_tournament(p_target) then
      raise exception 'Destinatario non valido' using errcode = '42501';
    end if;
  elsif p_kind is distinct from 'venue' or not exists (select 1 from public.venues v where v.id = p_target) then
    raise exception 'Destinatario non valido' using errcode = '42501';
  end if;
  if p_kind in ('post','user') and (v_person = v_me
      or not exists (select 1 from public.profiles p where p.id = v_person and p.is_public)
      or exists (select 1 from public.user_blocks b
        where (b.blocker_id = v_person and b.blocked_id = v_me) or (b.blocker_id = v_me and b.blocked_id = v_person))) then
    raise exception 'Destinatario non valido' using errcode = '42501';
  end if;
  select count(*) into v_used from public.cups c where c.giver_id = v_me and c.day = v_today;
  if v_used >= 3 then
    raise exception 'Hai già usato le 3 coppe di oggi' using errcode = 'P0001';
  end if;
  insert into public.cups (giver_id, day, post_id, venue_id, recipient_id, tournament_id) values (v_me, v_today,
    case when p_kind = 'post' then p_target end, case when p_kind = 'venue' then p_target end,
    case when p_kind = 'user' then p_target end, case when p_kind = 'tournament' then p_target end);
  if p_kind = 'tournament' then
    insert into public.notifications (user_id, actor_id, kind, tournament_id)
    select v_person, v_me, 'cup', p_target
    where not exists (select 1 from public.user_blocks b where b.blocker_id = v_person and b.blocked_id = v_me)
      and not exists (select 1 from public.profile_private v where v.id = v_person and 'cup' = any (v.muted_notifications));
  elsif p_kind <> 'venue' then
    perform public.notify_user(v_person, 'cup', case when p_kind = 'post' then p_target end, null);
  end if;
  return 2 - v_used;
end;
$$;

drop function public.cup_totals(uuid[], uuid[]);
create function public.cup_totals(p_posts uuid[], p_users uuid[], p_tournaments uuid[] default '{}')
returns table (target uuid, total bigint, given boolean)
language sql stable security definer set search_path = ''
as $$
  with today as (select public.cup_day((select auth.uid())) as day, (select auth.uid()) as me)
  select p.id, count(c.id), coalesce(bool_or(c.giver_id = t.me and c.day = t.day), false)
  from public.posts p join public.profiles a on a.id = p.author_id cross join today t
  left join public.cups c on c.post_id = p.id
  where p.id = any (p_posts[1:300]) and (a.is_public or a.id = t.me)
  group by p.id
  union all
  select u.id,
    (select count(*) from public.cups c where c.recipient_id = u.id)
      + (select count(*) from public.cups c join public.posts p on p.id = c.post_id where p.author_id = u.id),
    exists (select 1 from public.cups c where c.recipient_id = u.id and c.giver_id = t.me and c.day = t.day)
  from public.profiles u cross join today t
  where u.id = any (p_users[1:300]) and (u.is_public or u.id = t.me)
  union all
  select x.id, count(c.id), coalesce(bool_or(c.giver_id = t.me and c.day = t.day), false)
  from public.tournaments x cross join today t left join public.cups c on c.tournament_id = x.id
  where x.id = any (p_tournaments[1:300])
  group by x.id;
$$;

create or replace function public.my_other_data()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'coppe_date', (select coalesce(jsonb_agg(jsonb_build_object('giorno', c.day, 'post', c.post_id, 'campo', c.venue_id,
        'utente', c.recipient_id, 'torneo', c.tournament_id) order by c.created_at), '[]') from public.cups c where c.giver_id = (select auth.uid())),
    'tornei_amministrati', (select coalesce(jsonb_agg(a.tournament_id), '[]') from public.tournament_admins a where a.user_id = (select auth.uid())),
    'richieste_ai_tornei', (select coalesce(jsonb_agg(to_jsonb(r) - 'user_id'), '[]') from public.tournament_requests r where r.user_id = (select auth.uid())),
    'campi_proposti', (select coalesce(jsonb_agg(to_jsonb(v) - 'created_by' order by v.created_at), '[]')
      from public.venues v where v.created_by = (select auth.uid())),
    'fuso_orario', (select z.zone from public.cup_zones z where z.user_id = (select auth.uid())),
    'giorni_di_utilizzo', (select coalesce(jsonb_agg(a.day order by a.day), '[]')
      from public.activity_days a where a.user_id = (select auth.uid())));
$$;

-- Chi elimina l'account lascia i tornei al suo amministratore più vecchio, se c'è.
create or replace function public.delete_account()
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_login numeric := (select max((a ->> 'timestamp')::numeric)
    from jsonb_array_elements(coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb -> 'amr', '[]')) a);
begin
  if v_me is null or v_login is null or v_login < extract(epoch from now() - interval '10 minutes') then
    raise exception 'Conferma di nuovo la password' using errcode = '42501';
  end if;
  -- Anche un account sospeso può eliminarsi: il controllo sulle modifiche ai tornei non si applica qui.
  perform set_config('stadium.deleting', '1', true);
  update public.tournaments t set owner_id = x.user_id
  from (select distinct on (a.tournament_id) a.tournament_id, a.user_id from public.tournament_admins a
    where not public.is_suspended(a.user_id) order by a.tournament_id, a.created_at) x
  where t.id = x.tournament_id and t.owner_id = v_me;
  delete from public.tournament_admins a using public.tournaments t where t.id = a.tournament_id and t.owner_id = a.user_id;
  delete from auth.users u where u.id = v_me;
end;
$$;
create or replace function public.deny_suspended()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if public.is_suspended((select auth.uid())) and coalesce(current_setting('stadium.deleting', true), '') <> '1' then
    raise exception 'Account sospeso' using errcode = 'P0403';
  end if;
  return new;
end;
$$;

-- ---- Permessi ----
revoke all on public.tournament_admins, public.tournament_requests, public.tournament_seasons from anon, authenticated;
grant select, delete on public.tournament_admins, public.tournament_requests to authenticated;
grant select on public.tournament_seasons to authenticated;
revoke insert (tournament_id, team_id) on public.tournament_players from authenticated;
revoke update (round) on public.tournament_matches from authenticated;
grant update (home_extra, away_extra) on public.tournament_matches to authenticated;
alter table public.tournament_admins enable row level security;
alter table public.tournament_requests enable row level security;
alter table public.tournament_seasons enable row level security;

create policy "tournament_admins: lettura" on public.tournament_admins for select to authenticated using (true);
create policy "tournament_admins: rimozione dell'organizzatore o rinuncia" on public.tournament_admins for delete to authenticated
  using (user_id = (select auth.uid()) or public.owns_tournament(tournament_id));
create policy "tournament_requests: lettura propria" on public.tournament_requests for select to authenticated
  using (user_id = (select auth.uid()));
create policy "tournament_requests: ritiro della propria" on public.tournament_requests for delete to authenticated
  using (user_id = (select auth.uid()));
create policy "tournament_seasons: lettura" on public.tournament_seasons for select to authenticated using (true);

drop policy "players: iscrizione propria" on public.tournament_players;
alter policy "players: uscita propria o rimozione" on public.tournament_players
  using (user_id = (select auth.uid()) or public.edits_tournament(tournament_id));
alter policy "tournaments: modifica propria" on public.tournaments
  using (public.manages_tournament(id)) with check (public.manages_tournament(id));
alter policy "teams: creazione organizzatore" on public.tournament_teams with check (public.edits_tournament(tournament_id));
alter policy "teams: modifica organizzatore" on public.tournament_teams
  using (public.edits_tournament(tournament_id)) with check (public.edits_tournament(tournament_id));
alter policy "teams: eliminazione organizzatore" on public.tournament_teams using (public.edits_tournament(tournament_id));
alter policy "matches: creazione organizzatore" on public.tournament_matches with check (public.edits_tournament(tournament_id));
alter policy "matches: modifica organizzatore" on public.tournament_matches
  using (public.edits_tournament(tournament_id)) with check (public.edits_tournament(tournament_id));
alter policy "matches: eliminazione organizzatore" on public.tournament_matches using (public.edits_tournament(tournament_id));

revoke all on function public.manages_tournament(uuid), public.edits_tournament(uuid), public.advance_playoff(),
  public.create_playoffs(uuid, uuid[]), public.notify_tournament(uuid, text, uuid), public.request_join(uuid, uuid),
  public.join_requests(uuid), public.answer_request(uuid, uuid, boolean), public.add_tournament_admin(uuid, text),
  public.finish_tournament(uuid, uuid), public.renew_tournament(uuid, date), public.cup_totals(uuid[], uuid[], uuid[])
  from public, anon, authenticated;
grant execute on function public.manages_tournament(uuid), public.edits_tournament(uuid), public.create_playoffs(uuid, uuid[]),
  public.request_join(uuid, uuid), public.join_requests(uuid), public.answer_request(uuid, uuid, boolean),
  public.add_tournament_admin(uuid, text), public.finish_tournament(uuid, uuid), public.renew_tournament(uuid, date),
  public.cup_totals(uuid[], uuid[], uuid[]) to authenticated;

-- Ruoli nel torneo, delega per le dirette, arbitri e risultati contestati.
set local check_function_bodies = off;

-- ---- Ruoli: l'arbitro non appartiene a una squadra ----
alter table public.tournament_players
  add column role text not null default 'player' check (role in ('player','coach','staff','referee')),
  add column can_stream boolean not null default false,
  alter column team_id drop not null,
  add constraint tournament_players_team_check check ((role = 'referee') = (team_id is null));
alter table public.tournament_requests
  add column role text not null default 'player' check (role in ('player','coach','staff','referee')),
  alter column team_id drop not null,
  add constraint tournament_requests_team_check check ((role = 'referee') = (team_id is null));

grant update (role) on public.tournament_players to authenticated;
create policy "players: ruolo deciso dagli amministratori" on public.tournament_players for update to authenticated
  using (public.edits_tournament(tournament_id)) with check (public.edits_tournament(tournament_id));

drop function public.request_join(uuid, uuid);
create function public.request_join(p_tournament uuid, p_team uuid, p_role text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_manager boolean := public.manages_tournament(p_tournament);
begin
  if public.is_suspended(v_me) then
    raise exception 'Account sospeso' using errcode = 'P0403';
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_me)
     or (p_role <> 'referee' and not exists (select 1 from public.tournament_teams t where t.tournament_id = p_tournament and t.id = p_team))
     or (p_role = 'referee' and v_manager) -- L'arbitro controlla gli amministratori: non può essere uno di loro.
     or not exists (select 1 from public.tournaments t where t.id = p_tournament and t.finished_at is null and (t.join_open or v_manager)) then
    raise exception 'Iscrizioni chiuse' using errcode = '42501';
  end if;
  if exists (select 1 from public.tournament_players p where p.tournament_id = p_tournament and p.user_id = v_me) then
    raise exception 'Partecipi già al torneo' using errcode = '23505';
  end if;
  if v_manager then
    insert into public.tournament_players (tournament_id, team_id, user_id, role) values (p_tournament, p_team, v_me, p_role);
    delete from public.tournament_requests r where r.tournament_id = p_tournament and r.user_id = v_me;
    return true;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('requests' || v_me::text, 0));
  if (select count(*) from public.tournament_requests r where r.user_id = v_me and r.tournament_id <> p_tournament) >= 20 then
    raise exception 'Troppe richieste in attesa' using errcode = '54000';
  end if;
  insert into public.tournament_requests (tournament_id, team_id, user_id, role)
  values (p_tournament, case when p_role <> 'referee' then p_team end, v_me, p_role)
  on conflict (tournament_id, user_id) do update set team_id = excluded.team_id, role = excluded.role;
  perform public.notify_tournament(x.id, 'join_request', p_tournament)
  from (select t.owner_id as id from public.tournaments t where t.id = p_tournament
    union select a.user_id from public.tournament_admins a where a.tournament_id = p_tournament) x;
  return false;
end;
$$;

drop function public.join_requests(uuid);
create function public.join_requests(p_tournament uuid)
returns table (user_id uuid, username text, team_id uuid, role text, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select r.user_id, p.username::text, r.team_id, r.role, r.created_at
  from public.tournament_requests r join public.profiles p on p.id = r.user_id
  where r.tournament_id = p_tournament and public.manages_tournament(p_tournament) and not public.is_suspended(r.user_id)
  order by r.created_at;
$$;

-- Username dei partecipanti per gli amministratori: con il profilo privato non saprebbero chi hanno accettato.
create function public.member_names(p_tournament uuid)
returns table (user_id uuid, username text)
language sql stable security definer set search_path = ''
as $$
  select t.user_id, p.username::text from public.tournament_players t join public.profiles p on p.id = t.user_id
  where t.tournament_id = p_tournament and public.manages_tournament(p_tournament);
$$;

create or replace function public.answer_request(p_tournament uuid, p_user uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_request public.tournament_requests;
begin
  if not public.edits_tournament(p_tournament) then
    raise exception 'Non sei amministratore del torneo' using errcode = '42501';
  end if;
  delete from public.tournament_requests r where r.tournament_id = p_tournament and r.user_id = p_user returning * into v_request;
  if v_request.user_id is null then
    raise exception 'Richiesta non più presente' using errcode = '22023';
  end if;
  if p_accept then
    insert into public.tournament_players (tournament_id, team_id, user_id, role) values (p_tournament, v_request.team_id, p_user, v_request.role);
  end if;
  perform public.notify_tournament(p_user, case when p_accept then 'join_accepted' else 'join_rejected' end, p_tournament);
end;
$$;

-- Il migliore in campo è un giocatore, non un allenatore o un dirigente.
create or replace function public.vote_mvp(p_match uuid, p_player uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_tournament uuid;
begin
  select m.tournament_id into v_tournament
  from public.tournament_matches m
  join public.tournament_players p on p.tournament_id = m.tournament_id
    and p.user_id = p_player and p.role = 'player' and p.team_id in (m.home_team, m.away_team)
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

-- ---- Avvisi ----
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in ('follow','like','comment','result','cup',
  'removed','suspended','report_closed','join_request','join_accepted','join_rejected','admin_added',
  'streamer_added','result_report','result_review','result_report_closed','result_corrected'));

-- ---- Delega per le dirette ----
create function public.set_streamer(p_tournament uuid, p_user uuid, p_allowed boolean)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.edits_tournament(p_tournament) then
    raise exception 'Non sei amministratore del torneo' using errcode = '42501';
  end if;
  -- Trasmettono solo i maggiorenni; l'errore è generico per non rivelare l'età.
  if p_allowed and not public.is_adult(p_user) then
    raise exception 'Persona non delegabile' using errcode = '22023';
  end if;
  update public.tournament_players p set can_stream = p_allowed
  where p.tournament_id = p_tournament and p.user_id = p_user and p.can_stream <> p_allowed;
  if found and p_allowed then
    perform public.notify_tournament(p_user, 'streamer_added', p_tournament);
  end if;
end;
$$;

create or replace function public.set_match_live(p_match uuid, p_provider text, p_ref text, p_allowed boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_tournament uuid := (select m.tournament_id from public.tournament_matches m where m.id = p_match);
begin
  if v_tournament is null or not public.can_go_live() or public.is_suspended(v_me) or not (public.edits_tournament(v_tournament)
      or exists (select 1 from public.tournament_players p join public.tournaments t on t.id = p.tournament_id
        where p.tournament_id = v_tournament and p.user_id = v_me and p.can_stream and t.finished_at is null)) then
    raise exception 'Non puoi trasmettere in questo torneo' using errcode = '42501';
  end if;
  if p_provider is null then
    delete from public.match_lives l where l.match_id = p_match;
    return;
  end if;
  if p_allowed is not true then
    raise exception 'Serve la conferma dei permessi' using errcode = '22023';
  end if;
  insert into public.match_lives (match_id, tournament_id, provider, ref, added_by)
  values (p_match, v_tournament, p_provider, p_ref, v_me)
  on conflict (match_id) do update set provider = excluded.provider, ref = excluded.ref, added_by = excluded.added_by, created_at = now();
end;
$$;

-- ---- Risultati contestati dagli arbitri ----
-- verified: deciso da The Stadium dopo una contestazione; gli amministratori non possono più cambiarlo.
alter table public.tournament_matches add column verified boolean not null default false;

create table public.result_reports (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  match_id uuid not null references public.tournament_matches (id) on delete cascade,
  referee_id uuid references public.profiles (id) on delete set null,
  home_score smallint not null check (home_score between 0 and 999),
  away_score smallint not null check (away_score between 0 and 999),
  home_extra smallint check (home_extra between 0 and 99),
  away_extra smallint check (away_extra between 0 and 99),
  note text not null check (char_length(btrim(note)) between 3 and 300),
  status text not null default 'open' check (status in ('open','accepted','rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create unique index result_reports_once_idx on public.result_reports (match_id, referee_id) where status = 'open';
create index result_reports_open_idx on public.result_reports (created_at) where status = 'open';
create index result_reports_tournament_idx on public.result_reports (tournament_id);
create index result_reports_referee_idx on public.result_reports (referee_id);
revoke all on public.result_reports from anon, authenticated;
grant select on public.result_reports to authenticated;
alter table public.result_reports enable row level security;
create policy "result_reports: arbitro e amministratori" on public.result_reports for select to authenticated
  using (referee_id = (select auth.uid()) or public.manages_tournament(tournament_id));

create function public.report_result(p_match uuid, p_home integer, p_away integer, p_home_extra integer, p_away_extra integer, p_note text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  m public.tournament_matches;
begin
  select * into m from public.tournament_matches x where x.id = p_match;
  if m.id is null or public.is_suspended(v_me) or public.manages_tournament(m.tournament_id) or not exists (select 1 from public.tournament_players p
      where p.tournament_id = m.tournament_id and p.user_id = v_me and p.role = 'referee') then
    raise exception 'Solo gli arbitri del torneo' using errcode = '42501';
  end if;
  -- Serve un risultato già inserito, non ancora verificato e diverso da quello proposto; in uno scontro diretto qualcuno deve passare.
  if m.home_score is null or m.verified or p_home is null or p_away is null
     or (p_home, p_away, p_home_extra, p_away_extra) is not distinct from (m.home_score::integer, m.away_score::integer, m.home_extra::integer, m.away_extra::integer)
     or (case when m.stage = 'playoff' and p_home = p_away then p_home_extra is null or p_away_extra is null or p_home_extra = p_away_extra
          else p_home_extra is not null or p_away_extra is not null end) then
    raise exception 'Risultato proposto non valido' using errcode = '22023';
  end if;
  if (select count(*) from public.result_reports r where r.referee_id = v_me and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'Troppe segnalazioni' using errcode = '54000';
  end if;
  insert into public.result_reports (tournament_id, match_id, referee_id, home_score, away_score, home_extra, away_extra, note)
  values (m.tournament_id, m.id, v_me, p_home, p_away, p_home_extra, p_away_extra, btrim(p_note));
  insert into public.notifications (user_id, actor_id, kind, tournament_id)
  select x.id, v_me, 'result_report', m.tournament_id from (select t.owner_id as id from public.tournaments t where t.id = m.tournament_id
    union select a.user_id from public.tournament_admins a where a.tournament_id = m.tournament_id) x;
  insert into public.notifications (user_id, actor_id, kind, tournament_id)
  select a.user_id, v_me, 'result_review', m.tournament_id from public.app_admins a where a.user_id <> v_me;
end;
$$;

-- Se un amministratore corregge come dice l'arbitro, la segnalazione si chiude da sola.
create function public.check_result_change()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if old.verified and current_user = 'authenticated'
     and (new.home_score, new.away_score, new.home_extra, new.away_extra) is distinct from (old.home_score, old.away_score, old.home_extra, old.away_extra) then
    raise exception 'Risultato confermato da The Stadium' using errcode = '55000';
  end if;
  return new;
end;
$$;
create trigger tournament_matches_verified before update of home_score, away_score, home_extra, away_extra on public.tournament_matches
  for each row execute function public.check_result_change();

create function public.close_result_reports()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  with closed as (
    update public.result_reports r set status = 'accepted', decided_at = now()
    where r.match_id = new.id and r.status = 'open' and r.home_score = new.home_score and r.away_score = new.away_score
      and r.home_extra is not distinct from new.home_extra and r.away_extra is not distinct from new.away_extra
    returning r.referee_id)
  insert into public.notifications (user_id, kind, tournament_id, detail)
  select c.referee_id, 'result_report_closed', new.tournament_id, 'accept' from closed c where c.referee_id is not null;
  return null;
end;
$$;
create trigger tournament_matches_reports after update of home_score, away_score, home_extra, away_extra on public.tournament_matches
  for each row execute function public.close_result_reports();

create function public.list_result_reports()
returns table (id uuid, tournament_id uuid, tournament text, home text, away text, home_score smallint, away_score smallint, home_extra smallint, away_extra smallint,
  new_home smallint, new_away smallint, new_home_extra smallint, new_away_extra smallint, note text, referee text, organizer text, created_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  return query
  select r.id, t.id, t.name, h.name, a.name, m.home_score, m.away_score, m.home_extra, m.away_extra,
    r.home_score, r.away_score, r.home_extra, r.away_extra, r.note, f.username::text, o.username::text, r.created_at
  from public.result_reports r join public.tournament_matches m on m.id = r.match_id join public.tournaments t on t.id = r.tournament_id
  left join public.tournament_teams h on h.id = m.home_team left join public.tournament_teams a on a.id = m.away_team
  left join public.profiles f on f.id = r.referee_id join public.profiles o on o.id = t.owner_id
  where r.status = 'open' order by r.created_at limit 100;
end;
$$;

-- Accettata: il risultato cambia ed è bloccato; un torneo già concluso si riapre, perché il vincitore può cambiare.
create function public.resolve_result(p_report uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  r public.result_reports;
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  select * into r from public.result_reports x where x.id = p_report and x.status = 'open' for update;
  if r.id is null then
    raise exception 'Segnalazione già chiusa' using errcode = '22023';
  end if;
  if p_accept then
    update public.tournament_matches m set home_score = r.home_score, away_score = r.away_score, home_extra = r.home_extra, away_extra = r.away_extra
    where m.id = r.match_id;
    update public.tournaments t set finished_at = null, champion = null where t.id = r.tournament_id and t.finished_at is not null;
    insert into public.notifications (user_id, kind, tournament_id)
    select x.id, 'result_corrected', r.tournament_id from (select t.owner_id as id from public.tournaments t where t.id = r.tournament_id
      union select a.user_id from public.tournament_admins a where a.tournament_id = r.tournament_id) x;
  end if;
  -- Confermato o corretto: da qui in poi il risultato non si cambia più.
  update public.tournament_matches m set verified = true where m.id = r.match_id;
  with closed as (
    update public.result_reports x set status = 'rejected', decided_at = now() where x.match_id = r.match_id and x.status = 'open' returning x.referee_id)
  insert into public.notifications (user_id, kind, tournament_id, detail)
  select c.referee_id, 'result_report_closed', r.tournament_id, 'reject' from closed c where c.referee_id is not null;
end;
$$;

-- Una partita verificata non si elimina da sola (i playoff si eliminano tutti insieme).
alter policy "matches: eliminazione organizzatore" on public.tournament_matches
  using (public.edits_tournament(tournament_id) and (stage = 'playoff' or not verified));

-- Con una contestazione aperta l'edizione non si archivia.
create function public.keep_open_reports()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.result_reports r where r.tournament_id = new.tournament_id and r.status = 'open') then
    raise exception 'Ci sono risultati contestati' using errcode = '55000';
  end if;
  return new;
end;
$$;
create trigger tournament_seasons_reports before insert on public.tournament_seasons
  for each row execute function public.keep_open_reports();

revoke all on function public.request_join(uuid, uuid, text), public.join_requests(uuid), public.member_names(uuid), public.set_streamer(uuid, uuid, boolean),
  public.report_result(uuid, integer, integer, integer, integer, text), public.check_result_change(), public.close_result_reports(),
  public.list_result_reports(), public.resolve_result(uuid, boolean), public.keep_open_reports() from public, anon, authenticated;
grant execute on function public.request_join(uuid, uuid, text), public.join_requests(uuid), public.member_names(uuid), public.set_streamer(uuid, uuid, boolean),
  public.report_result(uuid, integer, integer, integer, integer, text), public.list_result_reports(), public.resolve_result(uuid, boolean) to authenticated;

-- Dirette delle partite nei tornei e regali: uno per utente a diretta, si accumulano sul torneo.
create table public.match_lives (
  match_id uuid primary key references public.tournament_matches (id) on delete cascade,
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  provider text not null check (provider in ('youtube','twitch')),
  ref text not null,
  -- Chi ha confermato di avere il permesso di trasmettere: non visibile agli altri utenti.
  added_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (case provider when 'youtube' then ref ~ '^[A-Za-z0-9_-]{11}$' else ref ~ '^[a-z0-9_]{3,25}$' end)
);
create index match_lives_tournament_idx on public.match_lives (tournament_id);
create index match_lives_created_idx on public.match_lives (created_at desc);
create index match_lives_added_by_idx on public.match_lives (added_by);

-- match_id diventa null quando la partita passa all'albo d'oro: i regali restano al torneo.
create table public.live_gifts (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  match_id uuid references public.tournament_matches (id) on delete set null,
  giver_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('star','fire','clap','drum','crown')),
  created_at timestamptz not null default now(),
  unique (giver_id, match_id)
);
create index live_gifts_tournament_idx on public.live_gifts (tournament_id, kind);
create index live_gifts_match_idx on public.live_gifts (match_id);

revoke all on public.match_lives, public.live_gifts from anon, authenticated;
grant select (match_id, tournament_id, provider, ref, created_at) on public.match_lives to authenticated;
grant select on public.live_gifts to authenticated;
alter table public.match_lives enable row level security;
alter table public.live_gifts enable row level security;
create policy "match_lives: lettura" on public.match_lives for select to authenticated using (true);
create policy "live_gifts: lettura dei propri" on public.live_gifts for select to authenticated
  using (giver_id = (select auth.uid()));

-- In diretta: da mezz'ora prima a 10 ore dopo l'orario (o l'aggiunta del link), finché non c'è il risultato.
create function public.match_is_live(p_match uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.match_lives l join public.tournament_matches m on m.id = l.match_id
    where l.match_id = p_match and m.home_score is null
      and now() between coalesce(m.played_at, l.created_at) - interval '30 minutes' and coalesce(m.played_at, l.created_at) + interval '10 hours');
$$;

-- p_provider null: toglie la diretta. p_allowed: conferma di avere il permesso di trasmettere.
create function public.set_match_live(p_match uuid, p_provider text, p_ref text, p_allowed boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_tournament uuid := (select m.tournament_id from public.tournament_matches m where m.id = p_match);
begin
  if v_tournament is null or not public.edits_tournament(v_tournament) or not public.can_go_live() then
    raise exception 'Non sei amministratore del torneo' using errcode = '42501';
  end if;
  if p_provider is null then
    delete from public.match_lives l where l.match_id = p_match;
    return;
  end if;
  if p_allowed is not true then
    raise exception 'Serve la conferma dei permessi' using errcode = '22023';
  end if;
  insert into public.match_lives (match_id, tournament_id, provider, ref, added_by)
  values (p_match, v_tournament, p_provider, p_ref, (select auth.uid()))
  on conflict (match_id) do update set provider = excluded.provider, ref = excluded.ref, added_by = excluded.added_by, created_at = now();
end;
$$;

create function public.give_gift(p_match uuid, p_kind text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_tournament uuid := (select l.tournament_id from public.match_lives l where l.match_id = p_match);
begin
  if public.is_suspended(v_me) then
    raise exception 'Account sospeso' using errcode = 'P0403';
  end if;
  if v_tournament is null or not public.match_is_live(p_match) or public.manages_tournament(v_tournament)
     or not exists (select 1 from public.profiles p where p.id = v_me) then
    raise exception 'Regalo non consentito' using errcode = '42501';
  end if;
  insert into public.live_gifts (tournament_id, match_id, giver_id, kind) values (v_tournament, p_match, v_me, p_kind);
end;
$$;

create function public.tournament_gifts(p_tournament uuid)
returns table (kind text, total bigint)
language sql stable security definer set search_path = ''
as $$
  select g.kind, count(*) from public.live_gifts g where g.tournament_id = p_tournament group by g.kind;
$$;

-- Partite in diretta adesso, per la pagina iniziale.
create function public.live_matches()
returns table (tournament_id uuid, match_id uuid, tournament text, sport text, home text, away text, provider text, ref text, starts_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select t.id, m.id, t.name, t.sport, h.name, a.name, l.provider, l.ref, coalesce(m.played_at, l.created_at)
  from public.match_lives l join public.tournament_matches m on m.id = l.match_id join public.tournaments t on t.id = l.tournament_id
  left join public.tournament_teams h on h.id = m.home_team left join public.tournament_teams a on a.id = m.away_team
  where (select auth.uid()) is not null and public.match_is_live(m.id) and not public.is_suspended(t.owner_id)
    and not exists (select 1 from public.user_blocks b where (b.blocker_id = t.owner_id and b.blocked_id = (select auth.uid()))
      or (b.blocker_id = (select auth.uid()) and b.blocked_id = t.owner_id))
  order by coalesce(m.played_at, l.created_at) desc limit 20;
$$;

create or replace function public.my_other_data()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'coppe_date', (select coalesce(jsonb_agg(jsonb_build_object('giorno', c.day, 'post', c.post_id, 'campo', c.venue_id,
        'utente', c.recipient_id, 'torneo', c.tournament_id) order by c.created_at), '[]') from public.cups c where c.giver_id = (select auth.uid())),
    'regali_dati', (select coalesce(jsonb_agg(to_jsonb(g) - 'giver_id' - 'id' order by g.created_at), '[]') from public.live_gifts g where g.giver_id = (select auth.uid())),
    'dirette_di_partite', (select coalesce(jsonb_agg(to_jsonb(l) - 'added_by' order by l.created_at), '[]') from public.match_lives l where l.added_by = (select auth.uid())),
    'tornei_amministrati', (select coalesce(jsonb_agg(a.tournament_id), '[]') from public.tournament_admins a where a.user_id = (select auth.uid())),
    'richieste_ai_tornei', (select coalesce(jsonb_agg(to_jsonb(r) - 'user_id'), '[]') from public.tournament_requests r where r.user_id = (select auth.uid())),
    'campi_proposti', (select coalesce(jsonb_agg(to_jsonb(v) - 'created_by' order by v.created_at), '[]')
      from public.venues v where v.created_by = (select auth.uid())),
    'fuso_orario', (select z.zone from public.cup_zones z where z.user_id = (select auth.uid())),
    'giorni_di_utilizzo', (select coalesce(jsonb_agg(a.day order by a.day), '[]')
      from public.activity_days a where a.user_id = (select auth.uid())));
$$;

revoke all on function public.match_is_live(uuid), public.set_match_live(uuid, text, text, boolean), public.give_gift(uuid, text),
  public.tournament_gifts(uuid), public.live_matches() from public, anon, authenticated;
grant execute on function public.set_match_live(uuid, text, text, boolean), public.give_gift(uuid, text),
  public.tournament_gifts(uuid), public.live_matches() to authenticated;

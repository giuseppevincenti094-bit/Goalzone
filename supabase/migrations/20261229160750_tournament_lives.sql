-- Una diretta può appartenere a un torneo: la vedono tutti e ogni spettatore può fare un regalo al torneo.
alter table public.live_streams add column tournament_id uuid references public.tournaments (id) on delete set null;
create index live_streams_tournament_idx on public.live_streams (tournament_id, started_at desc) where tournament_id is not null;
grant insert (tournament_id) on public.live_streams to authenticated;

-- Trasmettono per il torneo i suoi amministratori e le persone delegate, finché è in corso.
create function public.streams_tournament(p_tournament uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.edits_tournament(p_tournament)
    or exists (select 1 from public.tournament_players p join public.tournaments t on t.id = p.tournament_id
      where p.tournament_id = p_tournament and p.user_id = (select auth.uid()) and p.can_stream and t.finished_at is null);
$$;
create function public.my_live_tournaments()
returns table (id uuid, name text) language sql stable security definer set search_path = ''
as $$
  select t.id, t.name from public.tournaments t
  where t.finished_at is null and public.can_go_live() and (t.owner_id = (select auth.uid())
    or exists (select 1 from public.tournament_admins a where a.tournament_id = t.id and a.user_id = (select auth.uid()))
    or exists (select 1 from public.tournament_players p where p.tournament_id = t.id and p.user_id = (select auth.uid()) and p.can_stream))
  order by t.created_at desc;
$$;

alter policy "live_streams: avvio di maggiorenni" on public.live_streams
  with check (author_id = (select auth.uid()) and public.can_go_live()
    and (tournament_id is null or public.streams_tournament(tournament_id)));
alter policy "live_streams: proprie o attive di profili pubblici" on public.live_streams
  using (author_id = (select auth.uid()) or (ended_at is null and started_at > now() - interval '12 hours'
    and (tournament_id is not null or public.can_view(author_id))));

-- ---- Regali: uno per spettatore a diretta ----
alter table public.live_gifts add column stream_id uuid references public.live_streams (id) on delete set null;
create unique index live_gifts_stream_idx on public.live_gifts (stream_id, giver_id);

create function public.give_stream_gift(p_stream uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_tournament uuid;
begin
  if public.is_suspended(v_me) then
    raise exception 'Account sospeso' using errcode = 'P0403';
  end if;
  select l.tournament_id into v_tournament from public.live_streams l
  where l.id = p_stream and l.ended_at is null and l.started_at > now() - interval '12 hours'
    and l.author_id <> v_me and public.can_show(l.author_id, l.id);
  if v_tournament is null or public.manages_tournament(v_tournament)
     or not exists (select 1 from public.profiles p where p.id = v_me) then
    raise exception 'Regalo non consentito' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('gifts' || v_me::text, 0));
  -- Se la diretta cade e riparte entro 2 ore vale ancora come la stessa.
  if exists (select 1 from public.live_gifts g where g.giver_id = v_me and g.tournament_id = v_tournament
      and (g.stream_id = p_stream or (g.match_id is null and g.created_at > now() - interval '2 hours'))) then
    raise exception 'Regalo già fatto' using errcode = '23505';
  end if;
  insert into public.live_gifts (tournament_id, stream_id, giver_id) values (v_tournament, p_stream, v_me);
end;
$$;

revoke all on function public.streams_tournament(uuid), public.my_live_tournaments(), public.give_stream_gift(uuid) from public, anon, authenticated;
grant execute on function public.streams_tournament(uuid), public.my_live_tournaments(), public.give_stream_gift(uuid) to authenticated;

-- Un solo tipo di regalo.
drop function public.give_gift(uuid, text);
drop function public.tournament_gifts(uuid);
alter table public.live_gifts drop column kind;
create index live_gifts_tournament_idx on public.live_gifts (tournament_id);

create function public.give_gift(p_match uuid)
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
  insert into public.live_gifts (tournament_id, match_id, giver_id) values (v_tournament, p_match, v_me);
end;
$$;
create function public.tournament_gifts(p_tournament uuid)
returns bigint language sql stable security definer set search_path = ''
as $$ select count(*) from public.live_gifts g where g.tournament_id = p_tournament; $$;

revoke all on function public.give_gift(uuid), public.tournament_gifts(uuid) from public, anon, authenticated;
grant execute on function public.give_gift(uuid), public.tournament_gifts(uuid) to authenticated;

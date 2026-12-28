-- Anche chi organizza o amministra un torneo può dargli una coppa: una al giorno (cups_once_a_day_idx),
-- presa dalle sue 3. Chi la dà al proprio torneo non riceve l'avviso.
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
    if v_person is null then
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
    where v_person <> v_me
      and not exists (select 1 from public.user_blocks b where b.blocker_id = v_person and b.blocked_id = v_me)
      and not exists (select 1 from public.profile_private v where v.id = v_person and 'cup' = any (v.muted_notifications));
  elsif p_kind <> 'venue' then
    perform public.notify_user(v_person, 'cup', case when p_kind = 'post' then p_target end, null);
  end if;
  return 2 - v_used;
end;
$$;

-- The Stadium: le coppe tornano 3 a mezzanotte nel fuso orario di ciascun utente.
-- Ogni data del calendario vale 3 coppe: cambiare fuso non ne crea altre. Il fuso si
-- può cambiare una volta ogni 24 ore, così non si torna indietro a usare quelle scadute.
create table public.cup_zones (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  zone text not null,
  changed_at timestamptz not null default now()
);
revoke all on public.cup_zones from anon, authenticated;
alter table public.cup_zones enable row level security;
alter table public.cups alter column day drop default;

create function public.cup_day(p_user uuid)
returns date language sql stable security definer set search_path = ''
as $$
  select (now() at time zone coalesce(
    (select z.zone from public.cup_zones z where z.user_id = p_user), 'Europe/Rome'))::date;
$$;

-- Registra il fuso del dispositivo e restituisce quello in uso. I nomi non validi sono ignorati.
create function public.set_time_zone(p_zone text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_zone text;
begin
  select z.zone into v_zone from public.cup_zones z where z.user_id = v_me;
  if p_zone is distinct from v_zone and exists (select 1 from pg_catalog.pg_timezone_names n where n.name = p_zone) then
    insert into public.cup_zones as z (user_id, zone)
    select p.id, p_zone from public.profiles p where p.id = v_me
    on conflict (user_id) do update set zone = excluded.zone, changed_at = now()
      where z.changed_at < now() - interval '24 hours'
    returning z.zone into v_zone;
    if v_zone is null then
      select z.zone into v_zone from public.cup_zones z where z.user_id = v_me;
    end if;
  end if;
  return coalesce(v_zone, 'Europe/Rome');
end;
$$;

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
  elsif p_kind is distinct from 'venue' or not exists (select 1 from public.venues v where v.id = p_target) then
    raise exception 'Destinatario non valido' using errcode = '42501';
  end if;
  if p_kind <> 'venue' and (v_person = v_me
      or not exists (select 1 from public.profiles p where p.id = v_person and p.is_public)
      or exists (select 1 from public.user_blocks b
        where (b.blocker_id = v_person and b.blocked_id = v_me) or (b.blocker_id = v_me and b.blocked_id = v_person))) then
    raise exception 'Destinatario non valido' using errcode = '42501';
  end if;
  select count(*) into v_used from public.cups c where c.giver_id = v_me and c.day = v_today;
  if v_used >= 3 then
    raise exception 'Hai già usato le 3 coppe di oggi' using errcode = 'P0001';
  end if;
  insert into public.cups (giver_id, day, post_id, venue_id, recipient_id) values (v_me, v_today,
    case when p_kind = 'post' then p_target end, case when p_kind = 'venue' then p_target end,
    case when p_kind = 'user' then p_target end);
  if p_kind <> 'venue' then
    perform public.notify_user(v_person, 'cup', case when p_kind = 'post' then p_target end, null);
  end if;
  return 2 - v_used;
end;
$$;

create or replace function public.cups_left()
returns integer language sql stable security definer set search_path = ''
as $$
  select (3 - count(*))::integer from public.cups c
  where c.giver_id = (select auth.uid()) and c.day = (select public.cup_day((select auth.uid())));
$$;

create or replace function public.cup_totals(p_posts uuid[], p_users uuid[])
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
  where u.id = any (p_users[1:300]) and (u.is_public or u.id = t.me);
$$;

create or replace function public.list_venues(p_text text)
returns table (id uuid, name text, sport text, city text, country text, address text, total bigint, given boolean)
language sql stable security definer set search_path = ''
as $$
  select v.id, v.name, v.sport, v.city, v.country, v.address, count(c.id),
    coalesce(bool_or(c.giver_id = (select auth.uid()) and c.day = (select public.cup_day((select auth.uid())))), false)
  from public.venues v left join public.cups c on c.venue_id = v.id
  where not exists (select 1 from regexp_split_to_table(lower(left(btrim(p_text), 100)), '\s+') w
    where position(w in lower(concat_ws(' ', v.name, v.sport, v.city, v.country, v.address))) = 0)
  group by v.id order by count(c.id) desc, lower(v.name) limit 100;
$$;

revoke all on function public.cup_day(uuid) from public, anon, authenticated;
revoke all on function public.set_time_zone(text) from public, anon, authenticated;
grant execute on function public.set_time_zone(text) to authenticated;

-- The Stadium: campi sportivi proposti dagli utenti e 3 coppe al giorno per premiare post, campi e utenti.
-- Il giorno è quello italiano. Le coppe disponibili si calcolano dalle assegnazioni
-- di oggi: a mezzanotte tornano 3 da sole e quelle non usate non si accumulano.
create table public.venues (
  id uuid primary key default gen_random_uuid(),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  name text not null check (char_length(btrim(name)) between 2 and 100),
  sport text not null check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis')),
  city text not null check (char_length(btrim(city)) between 2 and 80),
  country text not null check (char_length(btrim(country)) between 2 and 80),
  address text not null default '' check (char_length(address) <= 160),
  created_at timestamptz not null default now()
);
create unique index venues_once_idx on public.venues (lower(btrim(name)), lower(btrim(city)), lower(btrim(country)), sport);
create index venues_creator_idx on public.venues (created_by, created_at);

create table public.cups (
  id uuid primary key default gen_random_uuid(),
  giver_id uuid not null references public.profiles (id) on delete cascade,
  day date not null default (now() at time zone 'Europe/Rome')::date,
  post_id uuid references public.posts (id) on delete cascade,
  venue_id uuid references public.venues (id) on delete cascade,
  recipient_id uuid references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, venue_id, recipient_id) = 1),
  check (recipient_id is distinct from giver_id)
);
-- Allo stesso post, campo o utente si dà al massimo una coppa al giorno.
create unique index cups_once_a_day_idx on public.cups (giver_id, day, post_id, venue_id, recipient_id) nulls not distinct;
create index cups_post_idx on public.cups (post_id);
create index cups_venue_idx on public.cups (venue_id);
create index cups_recipient_idx on public.cups (recipient_id);

-- Le coppe avvisano chi le riceve, anche in giorni diversi.
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check
  check (kind in ('follow','like','comment','result','cup'));
drop index public.notifications_once_idx;
create unique index notifications_once_idx on public.notifications (user_id, actor_id, kind, post_id, match_id)
  nulls not distinct where kind not in ('comment','cup');

-- Al massimo 5 campi proposti al giorno per utente.
create function public.limit_venues()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('venues' || new.created_by::text, 0));
  if (select count(*) from public.venues v
      where v.created_by = new.created_by and v.created_at > now() - interval '1 day') >= 5 then
    raise exception 'Puoi proporre al massimo 5 campi al giorno' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger venues_limit before insert on public.venues
  for each row execute function public.limit_venues();

-- Assegna una coppa e restituisce quante ne restano oggi.
create function public.give_cup(p_kind text, p_target uuid)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_today date := (now() at time zone 'Europe/Rome')::date;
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

create function public.cups_left()
returns integer language sql stable security definer set search_path = ''
as $$
  select (3 - count(*))::integer from public.cups c
  where c.giver_id = (select auth.uid()) and c.day = (now() at time zone 'Europe/Rome')::date;
$$;

-- Solo totali e se chi chiede ha già premiato oggi. Il totale di un utente
-- comprende le coppe ricevute dai suoi post. I profili privati restano esclusi.
create function public.cup_totals(p_posts uuid[], p_users uuid[])
returns table (target uuid, total bigint, given boolean)
language sql stable security definer set search_path = ''
as $$
  with today as (select (now() at time zone 'Europe/Rome')::date as day, (select auth.uid()) as me)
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

-- Campi ordinati per coppe ricevute. Chi li ha proposti non viene mostrato.
create function public.list_venues(p_text text)
returns table (id uuid, name text, sport text, city text, country text, address text, total bigint, given boolean)
language sql stable security definer set search_path = ''
as $$
  select v.id, v.name, v.sport, v.city, v.country, v.address, count(c.id),
    coalesce(bool_or(c.giver_id = (select auth.uid()) and c.day = (now() at time zone 'Europe/Rome')::date), false)
  from public.venues v left join public.cups c on c.venue_id = v.id
  where not exists (select 1 from regexp_split_to_table(lower(left(btrim(p_text), 100)), '\s+') w
    where position(w in lower(concat_ws(' ', v.name, v.sport, v.city, v.country, v.address))) = 0)
  group by v.id order by count(c.id) desc, lower(v.name) limit 100;
$$;

create function public.delete_venue(p_venue uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  delete from public.venues v where v.id = p_venue;
end;
$$;

revoke all on function public.limit_venues() from public, anon, authenticated;
revoke all on function public.give_cup(text, uuid) from public, anon, authenticated;
revoke all on function public.cups_left() from public, anon, authenticated;
revoke all on function public.cup_totals(uuid[], uuid[]) from public, anon, authenticated;
revoke all on function public.list_venues(text) from public, anon, authenticated;
revoke all on function public.delete_venue(uuid) from public, anon, authenticated;
grant execute on function public.give_cup(text, uuid) to authenticated;
grant execute on function public.cups_left() to authenticated;
grant execute on function public.cup_totals(uuid[], uuid[]) to authenticated;
grant execute on function public.list_venues(text) to authenticated;
grant execute on function public.delete_venue(uuid) to authenticated;

-- Le coppe si assegnano solo con give_cup(); i campi si leggono solo con list_venues().
revoke all on public.venues, public.cups from anon, authenticated;
grant insert (name, sport, city, country, address) on public.venues to authenticated;
alter table public.venues enable row level security;
alter table public.cups enable row level security;
create policy "venues: proposta propria" on public.venues for insert to authenticated
  with check (created_by = (select auth.uid()));

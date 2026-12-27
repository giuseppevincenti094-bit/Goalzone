-- The Stadium: numeri del sito, solo totali e solo per gli amministratori.
-- Gli amministratori si aggiungono esclusivamente dalla dashboard:
--   insert into public.app_admins (user_id) values ('<id utente>');
create table public.app_admins (
  user_id uuid primary key references public.profiles (id) on delete cascade
);
-- Un solo segno per utente al giorno: nessun orario, pagina o dispositivo.
create table public.activity_days (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);
create index activity_days_day_idx on public.activity_days (day);

revoke all on public.app_admins, public.activity_days from anon, authenticated;
alter table public.app_admins enable row level security;
alter table public.activity_days enable row level security;

create function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.app_admins a where a.user_id = (select auth.uid())); $$;

-- Segna la visita di oggi e cancella quelle proprie più vecchie di 6 mesi.
create function public.record_visit()
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Europe/Rome')::date;
begin
  insert into public.activity_days (user_id, day)
  select p.id, v_today from public.profiles p where p.id = (select auth.uid())
  on conflict do nothing;
  delete from public.activity_days a where a.user_id = (select auth.uid()) and a.day < v_today - 180;
end;
$$;

create function public.site_stats()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Europe/Rome')::date;
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'new7', (select count(*) from public.profiles p where (p.created_at at time zone 'Europe/Rome')::date > v_today - 7),
    'active1', (select count(*) from public.activity_days a where a.day = v_today),
    'active7', (select count(distinct a.user_id) from public.activity_days a where a.day > v_today - 7),
    'active30', (select count(distinct a.user_id) from public.activity_days a where a.day > v_today - 30),
    -- Chi si è iscritto da 7 a 180 giorni fa ed è tornato almeno una settimana dopo.
    'returnBase', (select count(*) from public.profiles p
      where (p.created_at at time zone 'Europe/Rome')::date between v_today - 180 and v_today - 7),
    'returned', (select count(*) from public.profiles p
      where (p.created_at at time zone 'Europe/Rome')::date between v_today - 180 and v_today - 7
        and exists (select 1 from public.activity_days a where a.user_id = p.id
          and a.day >= (p.created_at at time zone 'Europe/Rome')::date + 7)),
    'posts7', (select count(*) from public.posts p where p.created_at > now() - interval '7 days'),
    'tournaments', (select count(*) from public.tournaments),
    'players', (select count(distinct t.user_id) from public.tournament_players t),
    'days', (select jsonb_agg(jsonb_build_object('day', d.day,
        'signups', (select count(*) from public.profiles p where (p.created_at at time zone 'Europe/Rome')::date = d.day),
        'active', (select count(*) from public.activity_days a where a.day = d.day)) order by d.day)
      from (select (v_today - n) as day from generate_series(0, 13) n) d));
end;
$$;

revoke all on function public.is_admin() from public, anon, authenticated;
revoke all on function public.record_visit() from public, anon, authenticated;
revoke all on function public.site_stats() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.record_visit() to authenticated;
grant execute on function public.site_stats() to authenticated;

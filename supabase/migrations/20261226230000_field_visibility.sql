-- The Stadium: l'utente sceglie quali dati mostrare.
-- I dati completi stanno in profile_private, leggibile solo dal proprietario.
-- profiles contiene soltanto la copia dei dati che l'utente ha scelto di mostrare:
-- la RLS filtra le righe e non le colonne, quindi nasconderli nell'app non basta.
alter table public.profile_private
  add column first_name text not null default '' check (char_length(first_name) <= 80),
  add column last_name text not null default '' check (char_length(last_name) <= 80),
  add column sport text check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis')),
  add column role text not null default '' check (char_length(role) <= 40),
  add column show_name boolean not null default false,
  add column show_sport boolean not null default false,
  add column show_role boolean not null default false;
alter table public.profiles add column location text not null default '' check (char_length(location) <= 210);

-- Chi è già registrato mantiene visibili nome, sport e ruolo, come prima. Paese e
-- città non sono mai stati mostrati: restano nascosti finché non lo sceglie.
update public.profile_private v
set first_name = p.first_name, last_name = p.last_name, sport = p.sport, role = p.role,
    show_name = true, show_sport = true, show_role = true, show_location = false
from public.profiles p where p.id = v.id;

create function public.sync_public_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set
    first_name = case when new.show_name then new.first_name else '' end,
    last_name = case when new.show_name then new.last_name else '' end,
    sport = case when new.show_sport then new.sport end,
    role = case when new.show_role then new.role else '' end,
    location = case when new.show_location then concat_ws(', ', nullif(new.city, ''), nullif(new.country, '')) else '' end
  where id = new.id;
  return null;
end;
$$;
revoke all on function public.sync_public_profile() from public, anon, authenticated;

create trigger profile_private_sync
  after insert or update on public.profile_private
  for each row execute function public.sync_public_profile();

-- La copia pubblica si aggiorna solo tramite il trigger.
revoke update (first_name, last_name, sport, role) on public.profiles from authenticated;
grant update (first_name, last_name, sport, role, show_name, show_sport, show_role)
  on public.profile_private to authenticated;

create or replace function public.create_profile_for_user(p_id uuid, p_meta jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  m jsonb := coalesce(p_meta, '{}'::jsonb);
begin
  insert into public.profiles (id, username, is_public)
  values (
    p_id,
    -- Gli utenti creati senza username (es. dalla dashboard) ne ricevono uno provvisorio.
    coalesce(nullif(ltrim(btrim(m ->> 'username'), '@'), ''),
             'user_' || left(replace(p_id::text, '-', ''), 16)),
    coalesce((m ->> 'is_public')::boolean, false)
  );
  insert into public.profile_private
    (id, first_name, last_name, sport, role, birth_date, country, city,
     show_name, show_sport, show_role, show_location, allow_messages, terms_accepted_at)
  values (
    p_id,
    coalesce(btrim(m ->> 'first_name'), ''),
    coalesce(btrim(m ->> 'last_name'), ''),
    nullif(m ->> 'sport', ''),
    coalesce(m ->> 'role', ''),
    nullif(m ->> 'birth_date', '')::date,
    coalesce(m ->> 'country', ''),
    coalesce(btrim(m ->> 'city'), ''),
    coalesce((m ->> 'show_name')::boolean, false),
    coalesce((m ->> 'show_sport')::boolean, false),
    coalesce((m ->> 'show_role')::boolean, false),
    coalesce((m ->> 'show_location')::boolean, false),
    coalesce((m ->> 'allow_messages')::boolean, false),
    case when (m ->> 'terms_accepted')::boolean then now() end
  );
end;
$$;

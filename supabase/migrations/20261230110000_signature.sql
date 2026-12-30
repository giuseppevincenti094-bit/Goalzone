-- Firma dei documenti all'iscrizione: nome scritto, versione dei documenti e data (terms_accepted_at).
-- La legge solo il titolare dell'account; nessuno la può modificare dal sito (i permessi di modifica sono per colonna).
alter table public.profile_private add column terms_version text, add column terms_signature text;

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
     show_name, show_sport, show_role, show_location, allow_messages, terms_accepted_at,
     terms_version, terms_signature)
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
    case when (m ->> 'terms_accepted')::boolean then now() end,
    left(m ->> 'terms_version', 20),
    nullif(left(btrim(m ->> 'terms_signature'), 120), '')
  );
end;
$$;

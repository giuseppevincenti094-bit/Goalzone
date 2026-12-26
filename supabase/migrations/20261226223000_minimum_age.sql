-- The Stadium: età minima 14 anni, controllata anche dal server.
-- È un trigger perché un vincolo CHECK non può dipendere dalla data odierna.
create function public.check_minimum_age()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.birth_date > (current_date - interval '14 years')::date then
    raise exception 'Età minima 14 anni' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.check_minimum_age() from public, anon, authenticated;

create trigger profile_private_minimum_age
  before insert or update of birth_date on public.profile_private
  for each row execute function public.check_minimum_age();

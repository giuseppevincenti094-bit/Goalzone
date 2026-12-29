-- «Sponsorizzato da The Stadium»: premio in euro per il torneo, lo divide l’organizzatore. Lo assegna solo chi gestisce il sito.
alter table public.tournaments add column sponsored_prize integer check (sponsored_prize between 1 and 10000);

create function public.set_sponsorship(p_tournament uuid, p_euro integer)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  update public.tournaments set sponsored_prize = p_euro
  where id = p_tournament and (p_euro is null or finished_at is null);
  if not found then
    raise exception 'Torneo concluso o inesistente' using errcode = '22023';
  end if;
end;
$$;
revoke all on function public.set_sponsorship(uuid, integer) from public, anon, authenticated;
grant execute on function public.set_sponsorship(uuid, integer) to authenticated;

-- La sponsorizzazione vale per una sola edizione: quella nuova riparte senza.
create function public.reset_sponsorship()
returns trigger language plpgsql set search_path = ''
as $$ begin new.sponsored_prize := null; return new; end; $$;
revoke all on function public.reset_sponsorship() from public, anon, authenticated;
create trigger tournaments_reset_sponsorship before update of season on public.tournaments
  for each row when (new.season <> old.season) execute function public.reset_sponsorship();

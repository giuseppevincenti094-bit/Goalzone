-- The Stadium: impostazioni. Avvisi disattivabili, copia dei dati e cancellazione dell'account.
alter table public.profile_private add column muted_notifications text[] not null default '{}'
  check (muted_notifications <@ array['follow','like','comment','result','cup']);
grant update (muted_notifications) on public.profile_private to authenticated;

create or replace function public.notify_user(p_user uuid, p_kind text, p_post uuid, p_match uuid)
returns void language sql security definer set search_path = ''
as $$
  insert into public.notifications (user_id, actor_id, kind, post_id, match_id)
  select p_user, (select auth.uid()), p_kind, p_post, p_match
  where p_user is distinct from (select auth.uid())
    and not exists (select 1 from public.user_blocks b
      where b.blocker_id = p_user and b.blocked_id = (select auth.uid()))
    and not exists (select 1 from public.profile_private v
      where v.id = p_user and p_kind = any (v.muted_notifications))
  on conflict do nothing;
$$;

-- Dati propri che le policy non lasciano leggere direttamente, per la copia dei dati.
create function public.my_other_data()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'coppe_date', (select coalesce(jsonb_agg(jsonb_build_object('giorno', c.day, 'post', c.post_id, 'campo', c.venue_id,
        'utente', c.recipient_id) order by c.created_at), '[]') from public.cups c where c.giver_id = (select auth.uid())),
    'campi_proposti', (select coalesce(jsonb_agg(to_jsonb(v) - 'created_by' order by v.created_at), '[]')
      from public.venues v where v.created_by = (select auth.uid())),
    'fuso_orario', (select z.zone from public.cup_zones z where z.user_id = (select auth.uid())),
    'giorni_di_utilizzo', (select coalesce(jsonb_agg(a.day order by a.day), '[]')
      from public.activity_days a where a.user_id = (select auth.uid())));
$$;

-- Elimina l'account di chi chiama e, a cascata, i suoi dati. Serve un accesso fatto
-- negli ultimi 10 minuti: una sessione lasciata aperta non basta.
create function public.delete_account()
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_login numeric := (select max((a ->> 'timestamp')::numeric)
    from jsonb_array_elements(coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb -> 'amr', '[]')) a);
begin
  if v_me is null or v_login is null or v_login < extract(epoch from now() - interval '10 minutes') then
    raise exception 'Conferma di nuovo la password' using errcode = '42501';
  end if;
  delete from auth.users u where u.id = v_me;
end;
$$;

revoke all on function public.my_other_data() from public, anon, authenticated;
revoke all on function public.delete_account() from public, anon, authenticated;
grant execute on function public.my_other_data() to authenticated;
grant execute on function public.delete_account() to authenticated;

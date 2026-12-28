-- Negozio: chi vuole vendere chiede a The Stadium di inserire il suo e-commerce.
-- Contatti e testo li leggono solo chi li ha scritti e chi gestisce il sito.
create table public.shop_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  shop_name text not null check (char_length(btrim(shop_name)) between 2 and 80),
  link text not null default '' check (link = '' or (link ~ '^https?://[^\s"<>]+$' and char_length(link) <= 300)),
  contact text not null check (char_length(btrim(contact)) between 5 and 200),
  message text not null check (char_length(btrim(message)) between 10 and 2000),
  created_at timestamptz not null default now()
);
create index shop_requests_user_idx on public.shop_requests (user_id);
revoke all on public.shop_requests from anon, authenticated;
grant select, delete on public.shop_requests to authenticated;
alter table public.shop_requests enable row level security;
create policy "shop_requests: lettura propria" on public.shop_requests for select to authenticated
  using (user_id = (select auth.uid()));
create policy "shop_requests: ritiro" on public.shop_requests for delete to authenticated
  using (user_id = (select auth.uid()));
create trigger shop_requests_suspended before insert on public.shop_requests
  for each row execute function public.deny_suspended();

alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in ('follow','like','comment','result','cup',
  'removed','suspended','report_closed','join_request','join_accepted','join_rejected','admin_added','streamer_added',
  'result_report','result_review','result_report_closed','result_corrected','follow_request','follow_accepted','tournament_follow','tournament_post',
  'shop_request'));

create function public.send_shop_request(p_name text, p_link text, p_contact text, p_message text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
begin
  if v_me is null or not public.is_adult(v_me) then
    raise exception 'Riservato ai maggiorenni' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('shop_request' || v_me, 0));
  if (select count(*) from public.shop_requests r where r.user_id = v_me) >= 3 then
    raise exception 'Troppe richieste in attesa' using errcode = '54000';
  end if;
  insert into public.shop_requests (user_id, shop_name, link, contact, message)
  values (v_me, btrim(p_name), btrim(coalesce(p_link, '')), btrim(p_contact), btrim(p_message));
  -- Un solo avviso non letto per persona: inviare e ritirare più volte non riempie le notifiche.
  insert into public.notifications (user_id, actor_id, kind)
  select a.user_id, v_me, 'shop_request' from public.app_admins a
  where a.user_id <> v_me and not exists (select 1 from public.notifications n
    where n.user_id = a.user_id and n.actor_id = v_me and n.kind = 'shop_request' and n.read_at is null);
end;
$$;

create function public.list_shop_requests()
returns table (id uuid, user_id uuid, username text, shop_name text, link text, contact text, message text, created_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  return query select r.id, r.user_id, p.username, r.shop_name, r.link, r.contact, r.message, r.created_at
    from public.shop_requests r join public.profiles p on p.id = r.user_id order by r.created_at;
end;
$$;

create function public.close_shop_request(p_request uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  delete from public.shop_requests r where r.id = p_request;
end;
$$;
revoke all on function public.send_shop_request(text, text, text, text), public.list_shop_requests(), public.close_shop_request(uuid) from public, anon, authenticated;
grant execute on function public.send_shop_request(text, text, text, text), public.list_shop_requests(), public.close_shop_request(uuid) to authenticated;

-- Segnalazioni chiuse da oltre 12 mesi: cancellate da sole, come promette l'informativa. Parte con le visite al sito.
create function public.purge_closed_reports()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.reports r where r.status <> 'open' and r.decided_at < now() - interval '12 months';
  delete from public.result_reports r where r.status <> 'open' and r.decided_at < now() - interval '12 months';
  return null;
end;
$$;
revoke all on function public.purge_closed_reports() from public, anon, authenticated;
create trigger activity_days_purge_reports after insert on public.activity_days
  for each statement execute function public.purge_closed_reports();

-- Profilo privato: la scheda si trova, ma post, storie e dirette li vede solo chi è stato accettato.
-- Chi vuole seguire un profilo privato invia una richiesta. I profili privati di maggiorenni e minorenni
-- non si vedono tra loro.
create table public.follow_requests (
  requester_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  target_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (requester_id, target_id),
  check (requester_id <> target_id)
);
create index follow_requests_target_idx on public.follow_requests (target_id, created_at desc);
create index profiles_created_idx on public.profiles (created_at desc);
revoke all on public.follow_requests from anon, authenticated;
grant select, delete on public.follow_requests to authenticated;
alter table public.follow_requests enable row level security;
create policy "follow_requests: lettura delle proprie" on public.follow_requests for select to authenticated
  using ((select auth.uid()) in (requester_id, target_id));
create policy "follow_requests: ritiro o rifiuto" on public.follow_requests for delete to authenticated
  using ((select auth.uid()) in (requester_id, target_id));

-- Può vedere i contenuti: propri, di un profilo pubblico o di chi lo ha accettato.
create function public.can_view(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce(p_user = (select auth.uid()), false)
    or exists (select 1 from public.profiles p where p.id = p_user and p.is_public)
    or exists (select 1 from public.follows f where f.follower_id = (select auth.uid()) and f.followed_id = p_user);
$$;

-- Un profilo privato si trova solo nella propria fascia d'età. Non rivela l'età di chi è pubblico.
create function public.can_find(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = p_user and (p.is_public or p.id = (select auth.uid())
    or public.is_adult(p.id) = public.is_adult((select auth.uid()))));
$$;

alter policy "profiles: lettura propria o pubblica" on public.profiles
  using (is_public or id = (select auth.uid()) or public.can_find(id));
alter policy "posts: lettura propria o di profili pubblici" on public.posts using (public.can_view(author_id));
alter policy "stories: lettura propria o attiva di profili pubblici" on public.stories
  using (author_id = (select auth.uid()) or (expires_at > now() and public.can_view(author_id)));
alter policy "live_streams: proprie o attive di profili pubblici" on public.live_streams
  using (author_id = (select auth.uid())
    or (ended_at is null and started_at > now() - interval '12 hours' and public.can_view(author_id)));

-- ---- Avvisi ----
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in ('follow','like','comment','result','cup',
  'removed','suspended','report_closed','join_request','join_accepted','join_rejected','admin_added','streamer_added',
  'result_report','result_review','result_report_closed','result_corrected','follow_request','follow_accepted'));
create unique index notifications_follow_once_idx on public.notifications (user_id, actor_id, kind)
  where kind in ('follow_request','follow_accepted');

-- ---- Richieste ----
-- true: lo segue già da subito (profilo pubblico); false: richiesta inviata.
create function public.request_follow(p_user uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_public boolean;
begin
  if public.is_suspended(v_me) then
    raise exception 'Account sospeso' using errcode = 'P0403';
  end if;
  select p.is_public into v_public from public.profiles p
  where p.id = p_user and p.id <> v_me and not public.is_suspended(p.id)
    and (p.is_public or public.is_adult(p.id) = public.is_adult(v_me))
    and not exists (select 1 from public.user_blocks b
      where (b.blocker_id = p.id and b.blocked_id = v_me) or (b.blocker_id = v_me and b.blocked_id = p.id));
  if v_public is null or not exists (select 1 from public.profiles p where p.id = v_me) then
    raise exception 'Utente non disponibile' using errcode = '42501';
  end if;
  if exists (select 1 from public.follows f where f.follower_id = v_me and f.followed_id = p_user) then
    return true;
  end if;
  if v_public then
    insert into public.follows (follower_id, followed_id) values (v_me, p_user) on conflict do nothing;
    delete from public.follow_requests r where r.requester_id = v_me and r.target_id = p_user;
    return true;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('follow_requests' || v_me::text, 0));
  if (select count(*) from public.follow_requests r where r.requester_id = v_me) >= 200 then
    raise exception 'Troppe richieste in attesa' using errcode = '54000';
  end if;
  insert into public.follow_requests (requester_id, target_id) values (v_me, p_user) on conflict do nothing;
  if found then
    perform public.notify_user(p_user, 'follow_request', null, null);
  end if;
  return false;
end;
$$;

create function public.answer_follow(p_user uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
begin
  delete from public.follow_requests r where r.requester_id = p_user and r.target_id = v_me;
  if not found then
    raise exception 'Richiesta non più presente' using errcode = '22023';
  end if;
  if p_accept then
    insert into public.follows (follower_id, followed_id) values (p_user, v_me) on conflict do nothing;
    perform public.notify_user(p_user, 'follow_accepted', null, null);
  end if;
end;
$$;

-- «Nuovi amici»: iscritti non ancora seguiti, dai più recenti, della stessa fascia d'età (maggiorenni o minorenni).
create function public.new_people()
returns table (user_id uuid, requested boolean)
language sql stable security definer set search_path = ''
as $$
  select p.id, exists (select 1 from public.follow_requests r where r.requester_id = (select auth.uid()) and r.target_id = p.id)
  from public.profiles p
  where p.id <> (select auth.uid())
    and public.is_adult(p.id) = public.is_adult((select auth.uid()))
    and public.can_show(p.id, p.id) and not public.is_suspended(p.id)
    and not exists (select 1 from public.follows f where f.follower_id = (select auth.uid()) and f.followed_id = p.id)
  order by p.created_at desc limit 60;
$$;

-- ---- Funzioni che guardavano solo se il profilo è pubblico ----
CREATE OR REPLACE FUNCTION public.unfollow_on_block()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  delete from public.follows f
  where (f.follower_id = new.blocker_id and f.followed_id = new.blocked_id)
     or (f.follower_id = new.blocked_id and f.followed_id = new.blocker_id);
  delete from public.follow_requests r
  where (r.requester_id = new.blocker_id and r.target_id = new.blocked_id)
     or (r.requester_id = new.blocked_id and r.target_id = new.blocker_id);
  return null;
end;
$function$;

CREATE OR REPLACE FUNCTION public.can_message(p_user uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select p_user <> (select auth.uid())
    and public.is_adult(p_user) = public.is_adult((select auth.uid()))
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = p_user and b.blocked_id = (select auth.uid()))
         or (b.blocker_id = (select auth.uid()) and b.blocked_id = p_user))
    and (
      exists (
        select 1 from public.profiles p join public.profile_private v on v.id = p.id
        where p.id = p_user and public.can_view(p.id) and v.allow_messages)
      or exists (
        select 1 from public.messages m
        where m.sender_id = p_user and m.recipient_id = (select auth.uid()))
    );
$function$;

CREATE OR REPLACE FUNCTION public.follow_counts(p_user uuid)
 RETURNS TABLE(followers bigint, following bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select (select count(*) from public.follows f where f.followed_id = p.id),
         (select count(*) from public.follows f where f.follower_id = p.id)
  from public.profiles p
  where p.id = p_user and public.can_find(p.id);
$function$;

CREATE OR REPLACE FUNCTION public.cup_totals(p_posts uuid[], p_users uuid[], p_tournaments uuid[] DEFAULT '{}'::uuid[])
 RETURNS TABLE(target uuid, total bigint, given boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with today as (select public.cup_day((select auth.uid())) as day, (select auth.uid()) as me)
  select p.id, count(c.id), coalesce(bool_or(c.giver_id = t.me and c.day = t.day), false)
  from public.posts p join public.profiles a on a.id = p.author_id cross join today t
  left join public.cups c on c.post_id = p.id
  where p.id = any (p_posts[1:300]) and public.can_view(a.id)
  group by p.id
  union all
  select u.id,
    (select count(*) from public.cups c where c.recipient_id = u.id)
      + (select count(*) from public.cups c join public.posts p on p.id = c.post_id where p.author_id = u.id),
    exists (select 1 from public.cups c where c.recipient_id = u.id and c.giver_id = t.me and c.day = t.day)
  from public.profiles u cross join today t
  where u.id = any (p_users[1:300]) and public.can_view(u.id)
  union all
  select x.id, count(c.id), coalesce(bool_or(c.giver_id = t.me and c.day = t.day), false)
  from public.tournaments x cross join today t left join public.cups c on c.tournament_id = x.id
  where x.id = any (p_tournaments[1:300])
  group by x.id;
$function$;

CREATE OR REPLACE FUNCTION public.give_cup(p_kind text, p_target uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
      or not public.can_view(v_person)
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
$function$;

CREATE OR REPLACE FUNCTION public.report_content(p_kind text, p_target uuid, p_reason text, p_note text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_me uuid := (select auth.uid());
  v_user uuid;
  v_content jsonb;
  v_count integer;
begin
  if p_kind = 'post' then
    select p.author_id, jsonb_build_object('text', concat_ws(E'\n', nullif(p.text, ''), nullif(p.place, '')), 'link', nullif(p.link, ''), 'files', (select count(*) from public.post_attachments a where a.post_id = p.id))
      into v_user, v_content from public.posts p join public.profiles a on a.id = p.author_id where p.id = p_target and public.can_view(a.id);
  elsif p_kind = 'comment' then
    select c.author_id, jsonb_build_object('text', c.text) into v_user, v_content from public.post_comments c where c.id = p_target;
  elsif p_kind = 'story' then
    select s.author_id, jsonb_build_object('text', s.type) into v_user, v_content from public.stories s where s.id = p_target;
  elsif p_kind = 'live' then
    select l.author_id, jsonb_build_object('text', l.title, 'link', l.provider || ' ' || l.video_ref) into v_user, v_content from public.live_streams l where l.id = p_target;
  elsif p_kind = 'message' then -- Solo chi l'ha ricevuto.
    select m.sender_id, jsonb_build_object('text', m.text) into v_user, v_content from public.messages m where m.id = p_target and m.recipient_id = v_me;
  elsif p_kind = 'tournament' then
    select t.owner_id, jsonb_build_object('text', concat_ws(E'\n', t.name, t.prize, t.sponsor, t.description)) into v_user, v_content from public.tournaments t where t.id = p_target;
  elsif p_kind = 'venue' then
    select v.created_by, jsonb_build_object('text', concat_ws(', ', v.name, v.address, v.city, v.country)) into v_user, v_content from public.venues v where v.id = p_target;
  elsif p_kind = 'user' then
    select p.id, jsonb_build_object('text', concat_ws(' ', '@' || p.username, p.first_name, p.last_name)) into v_user, v_content from public.profiles p where p.id = p_target;
  end if;
  if v_content is null or v_user = v_me then
    raise exception 'Contenuto non segnalabile' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('reports' || v_me::text, 0));
  if (select count(*) from public.reports r where r.reporter_id = v_me and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'Troppe segnalazioni' using errcode = '54000';
  end if;
  insert into public.reports (reporter_id, kind, target, target_user, reason, note, content)
  values (v_me, p_kind, p_target, v_user, p_reason, btrim(coalesce(p_note, '')), v_content)
  on conflict do nothing;
  -- Nascosto subito se riguarda minori; altrimenti dopo 3 persone diverse con account
  -- creati da almeno 3 giorni, così un gruppo di profili nuovi non può censurare gli altri.
  if p_kind in ('post','comment','story','live') then
    select count(distinct r.reporter_id) into v_count
    from public.reports r join public.profiles p on p.id = r.reporter_id
    where r.kind = p_kind and r.target = p_target and r.status = 'open' and p.created_at < now() - interval '3 days';
    if v_count >= 3 or (p_reason = 'minors' and v_count >= 1) then
      insert into public.hidden_content (target) values (p_target) on conflict do nothing;
    end if;
  end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public.my_other_data()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    'coppe_date', (select coalesce(jsonb_agg(jsonb_build_object('giorno', c.day, 'post', c.post_id, 'campo', c.venue_id,
        'utente', c.recipient_id, 'torneo', c.tournament_id) order by c.created_at), '[]') from public.cups c where c.giver_id = (select auth.uid())),
    'regali_dati', (select coalesce(jsonb_agg(to_jsonb(g) - 'giver_id' - 'id' order by g.created_at), '[]') from public.live_gifts g where g.giver_id = (select auth.uid())),
    'dirette_di_partite', (select coalesce(jsonb_agg(to_jsonb(l) - 'added_by' order by l.created_at), '[]') from public.match_lives l where l.added_by = (select auth.uid())),
    'tornei_amministrati', (select coalesce(jsonb_agg(a.tournament_id), '[]') from public.tournament_admins a where a.user_id = (select auth.uid())),
    'richieste_ai_tornei', (select coalesce(jsonb_agg(to_jsonb(r) - 'user_id'), '[]') from public.tournament_requests r where r.user_id = (select auth.uid())),
    'richieste_di_seguire', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.follow_requests r where (select auth.uid()) in (r.requester_id, r.target_id)),
    'campi_proposti', (select coalesce(jsonb_agg(to_jsonb(v) - 'created_by' order by v.created_at), '[]')
      from public.venues v where v.created_by = (select auth.uid())),
    'fuso_orario', (select z.zone from public.cup_zones z where z.user_id = (select auth.uid())),
    'giorni_di_utilizzo', (select coalesce(jsonb_agg(a.day order by a.day), '[]')
      from public.activity_days a where a.user_id = (select auth.uid())));
$function$;

revoke all on function public.can_view(uuid), public.can_find(uuid), public.request_follow(uuid), public.answer_follow(uuid, boolean), public.new_people()
  from public, anon, authenticated;
grant execute on function public.can_view(uuid), public.can_find(uuid), public.request_follow(uuid), public.answer_follow(uuid, boolean), public.new_people()
  to authenticated;

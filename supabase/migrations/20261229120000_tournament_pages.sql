-- Il torneo come un profilo: foto, Bacheca, Galleria e follower. Pubblicano gli amministratori, vedono tutti gli iscritti.
alter table public.tournaments add column avatar_path text; -- Si cambia solo con set_tournament_photo.
create index tournaments_avatar_idx on public.tournaments (avatar_path) where avatar_path is not null;
alter table public.posts add column tournament_id uuid references public.tournaments (id) on delete cascade;
create index posts_tournament_idx on public.posts (tournament_id, page, created_at desc) where tournament_id is not null;
grant insert (tournament_id) on public.posts to authenticated;

-- I post del torneo sono pubblici come il torneo, anche se chi li scrive ha un profilo privato.
alter policy "posts: lettura propria o di profili pubblici" on public.posts using (tournament_id is not null or public.can_view(author_id));
alter policy "posts: creazione propria" on public.posts
  with check (author_id = (select auth.uid()) and (tournament_id is null or public.manages_tournament(tournament_id)));
alter policy "posts: modifica propria" on public.posts
  using (author_id = (select auth.uid()) and (tournament_id is null or public.manages_tournament(tournament_id)))
  with check (author_id = (select auth.uid()) and (tournament_id is null or public.manages_tournament(tournament_id)));
alter policy "posts: eliminazione propria" on public.posts
  using (author_id = (select auth.uid()) or (tournament_id is not null and public.manages_tournament(tournament_id)));

create policy "post-media: lettura foto dei tornei" on storage.objects for select to authenticated
  using (bucket_id = 'post-media' and exists (select 1 from public.tournaments t where t.avatar_path = objects.name));

-- La foto deve stare nella cartella di chi la carica: nessuno può rendere pubblico il file di un altro.
create function public.set_tournament_photo(p_tournament uuid, p_path text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.manages_tournament(p_tournament) or public.is_suspended((select auth.uid()))
     or (p_path is not null and p_path not like (select auth.uid())::text || '/avatar/%') then
    raise exception 'Operazione non consentita' using errcode = '42501';
  end if;
  update public.tournaments set avatar_path = p_path where id = p_tournament;
end;
$$;

-- ---- Follower del torneo: il numero lo vedono tutti, l'elenco solo gli amministratori ----
create table public.tournament_follows (
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (tournament_id, user_id)
);
create index tournament_follows_user_idx on public.tournament_follows (user_id);
revoke all on public.tournament_follows from anon, authenticated;
grant select, insert (tournament_id), delete on public.tournament_follows to authenticated;
alter table public.tournament_follows enable row level security;
create policy "tournament_follows: lettura propria o degli amministratori" on public.tournament_follows for select to authenticated
  using (user_id = (select auth.uid()) or public.manages_tournament(tournament_id));
create policy "tournament_follows: creazione propria" on public.tournament_follows for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "tournament_follows: eliminazione propria" on public.tournament_follows for delete to authenticated
  using (user_id = (select auth.uid()));

create function public.tournament_followers(p_tournament uuid)
returns bigint language sql stable security definer set search_path = ''
as $$ select count(*) from public.tournament_follows f where f.tournament_id = p_tournament; $$;

-- ---- Avvisi ----
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in ('follow','like','comment','result','cup',
  'removed','suspended','report_closed','join_request','join_accepted','join_rejected','admin_added','streamer_added',
  'result_report','result_review','result_report_closed','result_corrected','follow_request','follow_accepted','tournament_follow','tournament_post'));
create function public.notify_tournament_follow()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.notifications (user_id, actor_id, kind, tournament_id)
  select t.owner_id, new.user_id, 'tournament_follow', t.id from public.tournaments t
  where t.id = new.tournament_id and t.owner_id <> new.user_id
    and not exists (select 1 from public.user_blocks b where b.blocker_id = t.owner_id and b.blocked_id = new.user_id)
    and not exists (select 1 from public.profile_private v where v.id = t.owner_id and 'follow' = any (v.muted_notifications))
    and not exists (select 1 from public.notifications n where n.user_id = t.owner_id and n.actor_id = new.user_id
      and n.kind = 'tournament_follow' and n.tournament_id = t.id);
  return null;
end;
$$;
create trigger tournament_follows_notify after insert on public.tournament_follows
  for each row execute function public.notify_tournament_follow();

-- Un solo avviso non letto per torneo: chi segue non viene sommerso.
create function public.notify_tournament_post()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.notifications (user_id, kind, tournament_id, detail)
  select f.user_id, 'tournament_post', t.id, t.name
  from public.tournament_follows f join public.tournaments t on t.id = f.tournament_id
  where f.tournament_id = new.tournament_id and f.user_id <> new.author_id
    and not exists (select 1 from public.user_blocks b where (b.blocker_id = f.user_id and b.blocked_id = new.author_id)
      or (b.blocker_id = new.author_id and b.blocked_id = f.user_id))
    and not exists (select 1 from public.notifications n where n.user_id = f.user_id and n.kind = 'tournament_post'
      and n.tournament_id = t.id and n.read_at is null);
  return null;
end;
$$;
create trigger posts_notify_tournament after insert on public.posts
  for each row when (new.tournament_id is not null) execute function public.notify_tournament_post();

-- ---- Pubblicazione, coppe, segnalazioni e copia dei dati ----
drop function public.save_post(uuid, text, jsonb, text, text, text, text);
create function public.save_post(p_id uuid, p_text text, p_attachments jsonb, p_lang text default '',
  p_page text default 'wall', p_place text default '', p_link text default '', p_tournament uuid default null)
returns void language plpgsql security invoker set search_path = ''
as $$
declare
  v_files integer := jsonb_array_length(coalesce(p_attachments, '[]'::jsonb));
  v_page text;
begin
  if btrim(coalesce(p_text, '')) = '' and v_files = 0 then
    raise exception 'Il post è vuoto' using errcode = '22023';
  end if;
  update public.posts set text = coalesce(p_text, ''), lang = coalesce(p_lang, ''),
    place = btrim(coalesce(p_place, '')), link = btrim(coalesce(p_link, ''))
  where id = p_id and author_id = (select auth.uid()) returning page into v_page;
  if not found then
    insert into public.posts (id, text, lang, page, place, link, tournament_id)
    values (p_id, coalesce(p_text, ''), coalesce(p_lang, ''), coalesce(p_page, 'wall'), btrim(coalesce(p_place, '')), btrim(coalesce(p_link, '')), p_tournament)
    returning page into v_page;
  end if;
  if v_page = 'gallery' and v_files not between 1 and 10 then
    raise exception 'In Galleria servono da 1 a 10 foto o video' using errcode = '22023';
  end if;
  delete from public.post_attachments where post_id = p_id;
  insert into public.post_attachments (path, post_id, type, name, position)
  select a.value ->> 'path', p_id, a.value ->> 'type', a.value ->> 'name', a.ordinality
  from jsonb_array_elements(coalesce(p_attachments, '[]'::jsonb)) with ordinality as a;
end;
$$;
revoke all on function public.save_post(uuid, text, jsonb, text, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.save_post(uuid, text, jsonb, text, text, text, text, uuid) to authenticated;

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
  where p.id = any (p_posts[1:300]) and (p.tournament_id is not null or public.can_view(a.id))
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
  v_open boolean := false; -- Post di un torneo: li vedono tutti.
begin
  -- Due richieste contemporanee dello stesso utente non superano il limite.
  perform pg_advisory_xact_lock(hashtextextended('cups' || v_me::text, 0));
  if p_kind = 'post' then
    select p.author_id, p.tournament_id is not null into v_person, v_open from public.posts p where p.id = p_target;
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
      or not (v_open or public.can_view(v_person))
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
      into v_user, v_content from public.posts p join public.profiles a on a.id = p.author_id where p.id = p_target and (p.tournament_id is not null or public.can_view(a.id));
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
    'tornei_seguiti', (select coalesce(jsonb_agg(f.tournament_id), '[]') from public.tournament_follows f where f.user_id = (select auth.uid())),
    'richieste_di_seguire', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.follow_requests r where (select auth.uid()) in (r.requester_id, r.target_id)),
    'campi_proposti', (select coalesce(jsonb_agg(to_jsonb(v) - 'created_by' order by v.created_at), '[]')
      from public.venues v where v.created_by = (select auth.uid())),
    'fuso_orario', (select z.zone from public.cup_zones z where z.user_id = (select auth.uid())),
    'giorni_di_utilizzo', (select coalesce(jsonb_agg(a.day order by a.day), '[]')
      from public.activity_days a where a.user_id = (select auth.uid())));
$function$;

revoke all on function public.set_tournament_photo(uuid, text), public.tournament_followers(uuid),
  public.notify_tournament_follow(), public.notify_tournament_post() from public, anon, authenticated;
grant execute on function public.set_tournament_photo(uuid, text), public.tournament_followers(uuid) to authenticated;

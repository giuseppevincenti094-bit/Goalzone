-- The Stadium: età minima 16 anni (diversa dove la legge lo chiede), Paesi in codice ISO,
-- segnalazioni, moderazione e sospensioni.

-- ---------------------------------------------------------------------------
-- Paesi ed età. Le eccezioni stanno in una tabella: si cambiano senza toccare l'app.
-- Senza eccezione: 16 anni, registrazioni aperte.
-- ---------------------------------------------------------------------------
create table public.country_rules (
  code text primary key check (code ~ '^[A-Z]{2}$'),
  minimum_age integer not null default 16 check (minimum_age between 16 and 21),
  is_open boolean not null default true
);
-- 18 anni dove la legge sui dati chiede il consenso dei genitori per tutti i minorenni.
insert into public.country_rules (code, minimum_age) values ('IN', 18), ('ZA', 18), ('NG', 18), ('KE', 18);
revoke all on public.country_rules from anon, authenticated;
grant select on public.country_rules to anon, authenticated;
alter table public.country_rules enable row level security;
create policy "country_rules: lettura" on public.country_rules for select to anon, authenticated using (true);

update public.profile_private set country = case country
  when 'Italia' then 'IT' when 'Francia' then 'FR' when 'Spagna' then 'ES' when 'Inghilterra' then 'GB'
  when 'Germania' then 'DE' when 'Stati Uniti' then 'US' else '' end
where country !~ '^[A-Z]{2}$' and country <> '';
alter table public.profile_private add constraint profile_private_country_code check (country = '' or country ~ '^[A-Z]{2}$');

-- Vale per le nuove iscrizioni e per chi cambia Paese o data: gli account già creati restano validi.
create or replace function public.check_minimum_age()
returns trigger language plpgsql set search_path = ''
as $$
declare
  v_rule public.country_rules;
begin
  if tg_op = 'UPDATE' and new.birth_date is not distinct from old.birth_date and new.country = old.country then
    return new;
  end if;
  select * into v_rule from public.country_rules r where r.code = new.country;
  if tg_op = 'INSERT' and new.terms_accepted_at is not null and (new.birth_date is null or new.country = '') then
    raise exception 'Indica Paese e data di nascita' using errcode = '23514';
  end if;
  if tg_op = 'INSERT' and not coalesce(v_rule.is_open, true) then
    raise exception 'Registrazioni non ancora aperte in questo Paese' using errcode = '23514';
  end if;
  if new.birth_date > (current_date - make_interval(years => coalesce(v_rule.minimum_age, 16)))::date then
    raise exception 'Età minima non raggiunta' using errcode = '23514';
  end if;
  return new;
end;
$$;
drop trigger profile_private_minimum_age on public.profile_private;
create trigger profile_private_minimum_age
  before insert or update of birth_date, country on public.profile_private
  for each row execute function public.check_minimum_age();

-- Città e Paese dei minorenni non sono mai pubblici, qualunque scelta facciano.
create or replace function public.sync_public_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  update public.profiles set
    first_name = case when new.show_name then new.first_name else '' end,
    last_name = case when new.show_name then new.last_name else '' end,
    sport = case when new.show_sport then new.sport end,
    role = case when new.show_role then new.role else '' end,
    location = case when new.show_location and coalesce(new.birth_date <= (current_date - interval '18 years')::date, false)
      then concat_ws(', ', nullif(new.city, ''), nullif(new.country, '')) else '' end
  where id = new.id;
  return null;
end;
$$;
update public.profile_private set country = country;

-- ---------------------------------------------------------------------------
-- Sospensioni
-- ---------------------------------------------------------------------------
create table public.suspensions (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  reason text not null,
  until timestamptz, -- null: senza scadenza
  created_at timestamptz not null default now()
);
revoke all on public.suspensions from anon, authenticated;
grant select on public.suspensions to authenticated;
alter table public.suspensions enable row level security;
create policy "suspensions: lettura propria" on public.suspensions for select to authenticated
  using (user_id = (select auth.uid()));

create function public.is_suspended(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.suspensions s where s.user_id = p_user and (s.until is null or s.until > now()));
$$;

-- È un trigger, non una policy, perché deve valere anche dentro le funzioni.
create function public.deny_suspended()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if public.is_suspended((select auth.uid())) then
    raise exception 'Account sospeso' using errcode = 'P0403';
  end if;
  return new;
end;
$$;
create trigger posts_suspended before insert or update on public.posts for each row execute function public.deny_suspended();
create trigger post_comments_suspended before insert on public.post_comments for each row execute function public.deny_suspended();
create trigger post_likes_suspended before insert on public.post_likes for each row execute function public.deny_suspended();
create trigger stories_suspended before insert on public.stories for each row execute function public.deny_suspended();
create trigger live_streams_suspended before insert on public.live_streams for each row execute function public.deny_suspended();
create trigger messages_suspended before insert on public.messages for each row execute function public.deny_suspended();
create trigger follows_suspended before insert on public.follows for each row execute function public.deny_suspended();
create trigger tournaments_suspended before insert or update on public.tournaments for each row execute function public.deny_suspended();
create trigger venues_suspended before insert on public.venues for each row execute function public.deny_suspended();
create trigger cups_suspended before insert on public.cups for each row execute function public.deny_suspended();

-- Limiti orari contro spam e account automatici.
create function public.limit_per_hour()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || (select auth.uid())::text, 0));
  execute format('select count(*) from public.%I where %I = $1 and created_at > now() - interval ''1 hour''', tg_table_name, tg_argv[0])
    into v_count using (select auth.uid());
  if v_count >= tg_argv[1]::integer then
    raise exception 'Troppe pubblicazioni in poco tempo' using errcode = '54000';
  end if;
  return new;
end;
$$;
create trigger posts_limit before insert on public.posts for each row execute function public.limit_per_hour('author_id', '20');
create trigger post_comments_limit before insert on public.post_comments for each row execute function public.limit_per_hour('author_id', '60');
create trigger stories_limit before insert on public.stories for each row execute function public.limit_per_hour('author_id', '20');
create trigger follows_limit before insert on public.follows for each row execute function public.limit_per_hour('follower_id', '100');

-- ---------------------------------------------------------------------------
-- Segnalazioni
-- ---------------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles (id) on delete set null,
  kind text not null check (kind in ('user','post','comment','story','live','message','tournament','venue')),
  target uuid not null,
  target_user uuid references public.profiles (id) on delete set null,
  reason text not null check (reason in ('minors','sexual','violence','hate','harassment','selfharm','scam','privacy','copyright','other')),
  note text not null default '' check (char_length(note) <= 500),
  content jsonb not null,
  status text not null default 'open' check (status in ('open','rejected','removed','suspended')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create unique index reports_once_idx on public.reports (reporter_id, kind, target) where status = 'open';
create index reports_target_idx on public.reports (kind, target);
create index reports_open_idx on public.reports (created_at) where status = 'open';
create index reports_target_user_idx on public.reports (target_user);

-- Contenuti nascosti in attesa di controllo.
create table public.hidden_content (
  target uuid primary key,
  created_at timestamptz not null default now()
);
revoke all on public.reports, public.hidden_content from anon, authenticated;
alter table public.reports enable row level security;
alter table public.hidden_content enable row level security;

-- Chi vede un contenuto: l'autore sempre; gli altri no se è nascosto, se l'autore è
-- sospeso o se uno dei due ha bloccato l'altro.
create function public.can_show(p_author uuid, p_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select p_author = (select auth.uid()) or (
    not exists (select 1 from public.user_blocks b
      where (b.blocker_id = p_author and b.blocked_id = (select auth.uid()))
         or (b.blocker_id = (select auth.uid()) and b.blocked_id = p_author))
    and (public.is_admin() or (
      not exists (select 1 from public.hidden_content h where h.target = p_id)
      and not public.is_suspended(p_author))));
$$;
create policy "posts: nascosti, sospesi e bloccati" on public.posts as restrictive for select to authenticated
  using (public.can_show(author_id, id));
create policy "post_comments: nascosti, sospesi e bloccati" on public.post_comments as restrictive for select to authenticated
  using (public.can_show(author_id, id));
create policy "stories: nascoste, sospesi e bloccati" on public.stories as restrictive for select to authenticated
  using (public.can_show(author_id, id));
create policy "live_streams: nascoste, sospesi e bloccati" on public.live_streams as restrictive for select to authenticated
  using (public.can_show(author_id, id));
create policy "profiles: sospesi" on public.profiles as restrictive for select to authenticated
  using (id = (select auth.uid()) or not public.is_suspended(id) or public.is_admin());

-- Registra una segnalazione con una copia del testo, utile se l'autore poi lo cancella.
create function public.report_content(p_kind text, p_target uuid, p_reason text, p_note text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_user uuid;
  v_content jsonb;
  v_count integer;
begin
  if p_kind = 'post' then
    select p.author_id, jsonb_build_object('text', p.text, 'files', (select count(*) from public.post_attachments a where a.post_id = p.id))
      into v_user, v_content from public.posts p join public.profiles a on a.id = p.author_id where p.id = p_target and a.is_public;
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
$$;

-- Avvisi all'autore e a chi ha segnalato.
alter table public.notifications add column detail text not null default '' check (char_length(detail) <= 600);
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check
  check (kind in ('follow','like','comment','result','cup','removed','suspended','report_closed'));
drop index public.notifications_once_idx;
create unique index notifications_once_idx on public.notifications (user_id, actor_id, kind, post_id, match_id)
  nulls not distinct where kind in ('follow','like','result');

-- Una riga per contenuto segnalato: prima i casi più gravi, poi i più vecchi.
create function public.list_reports()
returns table (kind text, target uuid, target_user uuid, username text, content jsonb, reasons text[], notes text[],
  people bigint, first_at timestamptz, is_hidden boolean, past_removals bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  return query
  select r.kind, r.target, (array_agg(r.target_user))[1],
    (select p.username from public.profiles p where p.id = (array_agg(r.target_user))[1]),
    (array_agg(r.content order by r.created_at))[1], array_agg(distinct r.reason),
    array_remove(array_agg(nullif(r.note, '')), null), count(*), min(r.created_at),
    exists (select 1 from public.hidden_content h where h.target = r.target),
    (select count(distinct x.target) from public.reports x
      where x.target_user = (array_agg(r.target_user))[1] and x.status in ('removed','suspended'))
  from public.reports r where r.status = 'open'
  group by r.kind, r.target
  order by bool_or(r.reason in ('minors','selfharm')) desc, count(*) >= 3 desc, min(r.created_at)
  limit 100;
end;
$$;

-- p_action: 'reject' (il contenuto resta), 'remove', 'suspend' (rimuove e sospende; p_days null = senza scadenza).
create function public.resolve_report(p_kind text, p_target uuid, p_action text, p_reason text, p_days integer)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid;
  v_reason text := left(btrim(coalesce(p_reason, '')), 300);
  v_until timestamptz := now() + make_interval(days => p_days);
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  if p_action not in ('reject','remove','suspend') or (p_action <> 'reject' and v_reason = '')
     or (p_action = 'remove' and p_kind = 'user') then
    raise exception 'Decisione non valida' using errcode = '22023';
  end if;
  select r.target_user into v_user from public.reports r where r.kind = p_kind and r.target = p_target and r.status = 'open' limit 1;
  if not found then
    raise exception 'Segnalazione già chiusa' using errcode = '22023';
  end if;
  if p_action = 'suspend' and (v_user is null or exists (select 1 from public.app_admins a where a.user_id = v_user)) then
    raise exception 'Utente non sospendibile' using errcode = '22023';
  end if;
  insert into public.notifications (user_id, kind, detail)
  select distinct r.reporter_id, 'report_closed', p_action from public.reports r
  where r.kind = p_kind and r.target = p_target and r.status = 'open' and r.reporter_id is not null;
  update public.reports r set decided_at = now(),
    status = case p_action when 'reject' then 'rejected' when 'remove' then 'removed' else 'suspended' end
  where r.kind = p_kind and r.target = p_target and r.status = 'open';
  delete from public.hidden_content h where h.target = p_target;
  if p_action = 'reject' then return; end if;

  case p_kind
    when 'post' then delete from public.posts x where x.id = p_target;
    when 'comment' then delete from public.post_comments x where x.id = p_target;
    when 'story' then delete from public.stories x where x.id = p_target;
    when 'live' then delete from public.live_streams x where x.id = p_target;
    when 'message' then delete from public.messages x where x.id = p_target;
    when 'tournament' then delete from public.tournaments x where x.id = p_target;
    when 'venue' then delete from public.venues x where x.id = p_target;
    else null;
  end case;
  if v_user is null then return; end if;
  if p_action = 'suspend' then
    insert into public.suspensions (user_id, reason, until) values (v_user, v_reason, v_until)
    on conflict (user_id) do update set reason = excluded.reason, until = excluded.until, created_at = now();
    insert into public.notifications (user_id, kind, detail) values (v_user, 'suspended', v_reason);
  else
    insert into public.notifications (user_id, kind, detail) values (v_user, 'removed', v_reason);
  end if;
end;
$$;

create function public.list_suspended()
returns table (user_id uuid, username text, reason text, until timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  return query select s.user_id, p.username, s.reason, s.until from public.suspensions s
    join public.profiles p on p.id = s.user_id where s.until is null or s.until > now() order by s.created_at desc;
end;
$$;
create function public.lift_suspension(p_user uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Riservato agli amministratori' using errcode = '42501';
  end if;
  delete from public.suspensions s where s.user_id = p_user;
end;
$$;

revoke all on function public.is_suspended(uuid), public.deny_suspended(), public.limit_per_hour(), public.can_show(uuid, uuid),
  public.report_content(text, uuid, text, text), public.list_reports(), public.resolve_report(text, uuid, text, text, integer),
  public.list_suspended(), public.lift_suspension(uuid) from public, anon, authenticated;
-- Usate dalle policy di lettura.
grant execute on function public.is_suspended(uuid), public.can_show(uuid, uuid) to authenticated;
grant execute on function public.report_content(text, uuid, text, text), public.list_reports(),
  public.resolve_report(text, uuid, text, text, integer), public.list_suspended(), public.lift_suspension(uuid) to authenticated;

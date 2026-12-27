-- The Stadium: sezione «Per te». Ordina i post in base ai gusti, con regole semplici e spiegabili.
alter table public.posts
  add column sport text check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis')),
  add column lang text not null default '' check (lang ~ '^([a-z]{2})?$');
grant insert (sport, lang), update (sport, lang) on public.posts to authenticated;

drop function public.save_post(uuid, text, jsonb);
create function public.save_post(p_id uuid, p_text text, p_attachments jsonb, p_sport text default null, p_lang text default '')
returns void language plpgsql security invoker set search_path = ''
as $$
begin
  if btrim(coalesce(p_text, '')) = '' and jsonb_array_length(coalesce(p_attachments, '[]'::jsonb)) = 0 then
    raise exception 'Il post è vuoto' using errcode = '22023';
  end if;
  update public.posts set text = coalesce(p_text, ''), sport = nullif(p_sport, ''), lang = coalesce(p_lang, '')
  where id = p_id and author_id = (select auth.uid());
  if not found then
    insert into public.posts (id, text, sport, lang) values (p_id, coalesce(p_text, ''), nullif(p_sport, ''), coalesce(p_lang, ''));
  end if;
  delete from public.post_attachments where post_id = p_id;
  insert into public.post_attachments (path, post_id, type, name, position)
  select a.value ->> 'path', p_id, a.value ->> 'type', a.value ->> 'name', a.ordinality
  from jsonb_array_elements(coalesce(p_attachments, '[]'::jsonb)) with ordinality as a;
end;
$$;

-- feed_sports: sport scelti (null: non ancora scelti). personal_feed null: attivo per i maggiorenni, spento per i minorenni.
alter table public.profile_private
  add column feed_sports text[] check (feed_sports <@ array['calcio','basket','rugby','baseball','cricket','hockey','tennis']),
  add column personal_feed boolean;
grant update (feed_sports, personal_feed) on public.profile_private to authenticated;

-- Post già visti e post non graditi. Li legge solo l'utente a cui si riferiscono.
create table public.post_views (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  times integer not null default 1,
  seen_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create index post_views_post_idx on public.post_views (post_id);
create table public.post_dislikes (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create index post_dislikes_post_idx on public.post_dislikes (post_id);
revoke all on public.post_views, public.post_dislikes from anon, authenticated;
grant select on public.post_views to authenticated;
grant select, insert (post_id), delete on public.post_dislikes to authenticated;
alter table public.post_views enable row level security;
alter table public.post_dislikes enable row level security;
create policy "post_views: lettura propria" on public.post_views for select to authenticated using (user_id = (select auth.uid()));
create policy "post_dislikes: lettura propria" on public.post_dislikes for select to authenticated using (user_id = (select auth.uid()));
create policy "post_dislikes: creazione propria" on public.post_dislikes for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id));
create policy "post_dislikes: eliminazione propria" on public.post_dislikes for delete to authenticated using (user_id = (select auth.uid()));

create function public.feed_is_personal(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce((select coalesce(v.personal_feed, public.is_adult(v.id)) from public.profile_private v where v.id = p_user), false);
$$;

create function public.mark_seen(p_posts uuid[])
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
begin
  if not public.feed_is_personal(v_me) then return; end if;
  insert into public.post_views as v (user_id, post_id)
  select v_me, p.id from public.posts p where p.id = any (p_posts[1:100]) and p.author_id <> v_me
  on conflict (user_id, post_id) do update set times = v.times + 1, seen_at = now()
    where v.seen_at < now() - interval '30 minutes';
  delete from public.post_views v where v.user_id = v_me and v.seen_at < now() - interval '30 days';
end;
$$;

create function public.reset_feed()
returns void language sql security definer set search_path = ''
as $$
  delete from public.post_views v where v.user_id = (select auth.uid());
  delete from public.post_dislikes d where d.user_id = (select auth.uid());
  update public.profile_private set feed_sports = null where id = (select auth.uid());
$$;

-- Punteggio di ogni post = somma di pochi elementi leggibili:
--   persona seguita 3 • gusti (Mi piace, commenti e coppe dati all'autore) fino a 3 • sport scelto 2
--   apprezzamento degli altri (cresce sempre meno) • lingua 0,7 • novità (si dimezza ogni giorno) fino a 4
--   autore iscritto da poco 0,8 • un po' di caso, diverso ogni giorno, fino a 1,2
--   già visto -3 o -5 • autore o sport con «Non mi interessa» fino a -4
--   ogni altro post dello stesso autore -1,5, dello stesso sport -0,15: così i contenuti variano
-- Con la personalizzazione spenta non si usano gusti e post già visti.
-- Ai maggiorenni non si propongono minorenni che non seguono.
create function public.for_you(p_lang text)
returns table (post_id uuid, reason text)
language sql stable security definer set search_path = ''
as $$
  with me as materialized (
    select v.id, public.feed_is_personal(v.id) as personal, public.is_adult(v.id) as adult,
      coalesce(v.feed_sports, array_remove(array[v.sport], null)) as sports
    from public.profile_private v where v.id = (select auth.uid())
  ), candidates as materialized (
    select p.id, p.author_id, p.created_at, p.lang, coalesce(p.sport, a.sport) as sport, a.created_at as joined,
      exists (select 1 from public.follows f where f.follower_id = me.id and f.followed_id = p.author_id) as followed
    from public.posts p join public.profiles a on a.id = p.author_id cross join me
    where a.is_public and p.author_id <> me.id
      and not exists (select 1 from public.post_dislikes d where d.user_id = me.id and d.post_id = p.id)
      and (select count(distinct r.reporter_id) from public.reports r where r.kind = 'post' and r.target = p.id and r.status = 'open') < 2
      and public.can_show(p.author_id, p.id)
    order by p.created_at desc limit 400
  ), taste as materialized ( -- Ultimi 90 giorni.
    select t.author_id, sum(t.points) as points from me, lateral (
      select p.author_id, 1 as points from public.post_likes l join public.posts p on p.id = l.post_id
        where l.user_id = me.id and p.created_at > now() - interval '90 days'
      union all select p.author_id, 2 from public.post_comments c join public.posts p on p.id = c.post_id
        where c.author_id = me.id and c.created_at > now() - interval '90 days'
      union all select coalesce(c.recipient_id, p.author_id), 3 from public.cups c left join public.posts p on p.id = c.post_id
        where c.giver_id = me.id and c.venue_id is null and c.created_at > now() - interval '90 days'
    ) t where me.personal group by t.author_id
  ), distaste as materialized (
    select p.author_id, coalesce(p.sport, a.sport) as sport from public.post_dislikes d join public.posts p on p.id = d.post_id
      join public.profiles a on a.id = p.author_id where d.user_id = (select auth.uid())
  ), parts as (
    select c.*, coalesce(t.points, 0) as points, coalesce(c.sport = any (me.sports), false) as sport_match,
      (select count(*) from public.post_likes l where l.post_id = c.id)
        + 2 * (select count(distinct x.author_id) from public.post_comments x where x.post_id = c.id)
        + 3 * (select count(*) from public.cups k where k.post_id = c.id) as liked,
      case when me.personal then coalesce((select v.times from public.post_views v where v.user_id = me.id and v.post_id = c.id), 0) else 0 end as seen,
      (select count(*) from distaste x where x.author_id = c.author_id) as bad_author,
      (select count(*) from distaste x where x.sport = c.sport) as bad_sport
    from candidates c cross join me left join taste t on t.author_id = c.author_id
    where c.followed or not me.adult or public.is_adult(c.author_id)
  ), scored as (
    select x.*, 3 * x.followed::int + least(x.points, 6) * 0.5 + 2 * x.sport_match::int
      + 0.8 * ln(1 + x.liked) + 0.7 * (x.lang = p_lang)::int
      + 4 * power(0.5, extract(epoch from now() - x.created_at) / 86400)
      + 0.8 * (x.joined > now() - interval '14 days')::int
      + 1.2 * (abs(hashtext(x.id::text || (select auth.uid())::text || current_date::text)::bigint) % 1000) / 1000.0
      - case when x.seen = 0 then 0 when x.seen = 1 then 3 else 5 end
      - least(4, 2 * x.bad_author) - least(1.5, 0.5 * x.bad_sport) as base
    from parts x
  ), varied as (
    select s.*, s.base - 1.5 * (row_number() over (partition by s.author_id order by s.base desc) - 1)
      - 0.15 * (row_number() over (partition by s.sport order by s.base desc) - 1) as score
    from scored s
  )
  select v.id, case when v.followed then 'followed' when v.points >= 2 then 'taste' when v.sport_match then 'sport:' || v.sport
    when v.liked >= 5 then 'popular' when v.joined > now() - interval '14 days' then 'newcomer' else 'discover' end
  from varied v order by v.score desc, v.created_at desc limit 60;
$$;

-- Persone da seguire: stessa fascia d'età, sport in comune e più attive.
create function public.suggest_people()
returns table (user_id uuid, reason text)
language sql stable security definer set search_path = ''
as $$
  with me as (
    select v.id, public.is_adult(v.id) as adult, coalesce(v.feed_sports, array_remove(array[v.sport], null)) as sports
    from public.profile_private v where v.id = (select auth.uid())
  ), active as materialized ( -- Autori degli ultimi 1000 post: resta veloce anche con molti iscritti.
    select x.author_id, count(*) as posts from (select author_id from public.posts order by created_at desc limit 1000) x group by x.author_id)
  select p.id, case when p.sport = any (me.sports) then 'sport:' || p.sport else 'discover' end
  from active a join public.profiles p on p.id = a.author_id cross join me
  where p.is_public and p.id <> me.id and public.is_adult(p.id) = me.adult and public.can_show(p.id, p.id)
    and not exists (select 1 from public.follows f where f.follower_id = me.id and f.followed_id = p.id)
  order by coalesce(p.sport = any (me.sports), false) desc, a.posts desc, p.created_at desc
  limit 8;
$$;

revoke all on function public.save_post(uuid, text, jsonb, text, text), public.feed_is_personal(uuid), public.mark_seen(uuid[]),
  public.reset_feed(), public.for_you(text), public.suggest_people() from public, anon, authenticated;
grant execute on function public.save_post(uuid, text, jsonb, text, text), public.mark_seen(uuid[]), public.reset_feed(),
  public.for_you(text), public.suggest_people() to authenticated;

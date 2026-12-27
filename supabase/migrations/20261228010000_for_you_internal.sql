-- The Stadium: «Per te» lavora senza chiedere nulla all'utente. Lo sport di un post si ricava dal
-- testo e gli sport preferiti da profilo, Mi piace, commenti e coppe.
drop function public.for_you(text);
drop function public.suggest_people();
drop function public.reset_feed();
drop table public.post_dislikes;
alter table public.profile_private drop column feed_sports;
-- personal_feed resta per chi chiede di non essere profilato (diritto di opposizione): si imposta dalla dashboard.
revoke update (personal_feed) on public.profile_private from authenticated;

create function public.guess_sport(p_text text)
returns text language sql immutable set search_path = ''
as $$
  -- Parole italiane, inglesi, spagnole e portoghesi. Se i segnali sono pari non sceglie.
  with found as (
    select s.sport, (select count(*) from regexp_matches(lower(p_text), s.words, 'g')) as hits from (values
      ('calcio', '\m(calcio|calcetto|futsal|soccer|f[uú]tbol|futebol|calciatore|calciatrice|rigore|penalty|serie a|champions league|messi|ronaldo|mbapp[eé])\M'),
      ('basket', '\m(basket|basketball|pallacanestro|baloncesto|basquete|nba|canestro|schiacciata|dunk|lebron|lebronjames|curry)\M'),
      ('tennis', '\m(tennis|tenis|t[eê]nis|racchetta|wimbledon|roland garros|atp|wta|sinner|alcaraz|djokovic)\M'),
      ('rugby', '\m(rugby|mischia|scrum|sei nazioni|six nations|all blacks)\M'),
      ('cricket', '\m(cricket|cr[ií]quet|wicket|batsman|bowler|ipl|kohli)\M'),
      ('hockey', '\m(hockey|nhl|puck|stanley cup)\M'),
      ('baseball', '\m(baseball|b[eé]isbol|beisebol|home run|fuoricampo|mlb|softball)\M')) s (sport, words)
  ), best as (select sport, hits, rank() over (order by hits desc) as place from found where hits > 0)
  select min(sport) from best where place = 1 having count(*) = 1;
$$;
create function public.set_post_sport()
returns trigger language plpgsql set search_path = ''
as $$ begin new.sport := public.guess_sport(new.text); return new; end; $$;
create trigger posts_sport before insert or update of text on public.posts
  for each row execute function public.set_post_sport();
revoke insert (sport), update (sport) on public.posts from authenticated;

drop function public.save_post(uuid, text, jsonb, text, text);
create function public.save_post(p_id uuid, p_text text, p_attachments jsonb, p_lang text default '')
returns void language plpgsql security invoker set search_path = ''
as $$
begin
  if btrim(coalesce(p_text, '')) = '' and jsonb_array_length(coalesce(p_attachments, '[]'::jsonb)) = 0 then
    raise exception 'Il post è vuoto' using errcode = '22023';
  end if;
  update public.posts set text = coalesce(p_text, ''), lang = coalesce(p_lang, '')
  where id = p_id and author_id = (select auth.uid());
  if not found then
    insert into public.posts (id, text, lang) values (p_id, coalesce(p_text, ''), coalesce(p_lang, ''));
  end if;
  delete from public.post_attachments where post_id = p_id;
  insert into public.post_attachments (path, post_id, type, name, position)
  select a.value ->> 'path', p_id, a.value ->> 'type', a.value ->> 'name', a.ordinality
  from jsonb_array_elements(coalesce(p_attachments, '[]'::jsonb)) with ordinality as a;
end;
$$;

-- Sport del profilo più, se la personalizzazione è attiva, i 3 più apprezzati negli ultimi 90 giorni.
create function public.liked_sports()
returns text[] language sql stable security definer set search_path = ''
as $$
  with mine as (
    select v.id, v.sport, public.feed_is_personal(v.id) as personal from public.profile_private v where v.id = (select auth.uid())
  ), signals as (
    select coalesce(p.sport, a.sport) as sport, s.points from mine cross join lateral (
      select l.post_id, 1 as points from public.post_likes l where l.user_id = mine.id
      union all select c.post_id, 2 from public.post_comments c where c.author_id = mine.id
      union all select c.post_id, 3 from public.cups c where c.giver_id = mine.id and c.post_id is not null) s
    join public.posts p on p.id = s.post_id join public.profiles a on a.id = p.author_id
    where mine.personal and p.author_id <> mine.id and p.created_at > now() - interval '90 days'
  ), top as (
    select sport from signals where sport is not null group by sport having sum(points) >= 3 order by sum(points) desc limit 3)
  select coalesce(array_agg(distinct x.sport), '{}') from (select sport from top union select sport from mine where sport is not null) x;
$$;

-- Come prima, senza motivi e senza «Non mi interessa». Punteggio: persona seguita 3 • gusti fino a 3 •
-- sport preferito 2 • apprezzamento degli altri • lingua 0,7 • novità fino a 4 • nuovo iscritto 0,8 •
-- caso fino a 1,2 • già visto -3 o -5 • ripetizioni: stesso autore -1,5, stesso sport -0,15.
create function public.for_you(p_lang text)
returns table (post_id uuid)
language sql stable security definer set search_path = ''
as $$
  with me as materialized (
    select v.id, public.feed_is_personal(v.id) as personal, public.is_adult(v.id) as adult,
      public.liked_sports() as sports
    from public.profile_private v where v.id = (select auth.uid())
  ), candidates as materialized (
    select p.id, p.author_id, p.created_at, p.lang, coalesce(p.sport, a.sport) as sport, a.created_at as joined,
      exists (select 1 from public.follows f where f.follower_id = me.id and f.followed_id = p.author_id) as followed
    from public.posts p join public.profiles a on a.id = p.author_id cross join me
    where a.is_public and p.author_id <> me.id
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
  ), parts as (
    select c.*, coalesce(t.points, 0) as points, coalesce(c.sport = any (me.sports), false) as sport_match,
      (select count(*) from public.post_likes l where l.post_id = c.id)
        + 2 * (select count(distinct x.author_id) from public.post_comments x where x.post_id = c.id)
        + 3 * (select count(*) from public.cups k where k.post_id = c.id) as liked,
      case when me.personal then coalesce((select v.times from public.post_views v where v.user_id = me.id and v.post_id = c.id), 0) else 0 end as seen
    from candidates c cross join me left join taste t on t.author_id = c.author_id
    where c.followed or not me.adult or public.is_adult(c.author_id)
  ), scored as (
    select x.*, 3 * x.followed::int + least(x.points, 6) * 0.5 + 2 * x.sport_match::int
      + 0.8 * ln(1 + x.liked) + 0.7 * (x.lang = p_lang)::int
      + 4 * power(0.5, extract(epoch from now() - x.created_at) / 86400)
      + 0.8 * (x.joined > now() - interval '14 days')::int
      + 1.2 * (abs(hashtext(x.id::text || (select auth.uid())::text || current_date::text)::bigint) % 1000) / 1000.0
      - case when x.seen = 0 then 0 when x.seen = 1 then 3 else 5 end as base
    from parts x
  ), varied as (
    select s.*, s.base - 1.5 * (row_number() over (partition by s.author_id order by s.base desc) - 1)
      - 0.15 * (row_number() over (partition by s.sport order by s.base desc) - 1) as score
    from scored s
  )
  select v.id
  from varied v order by v.score desc, v.created_at desc limit 60;
$$;

create function public.suggest_people()
returns table (user_id uuid)
language sql stable security definer set search_path = ''
as $$
  with me as (
    select v.id, public.is_adult(v.id) as adult, public.liked_sports() as sports
    from public.profile_private v where v.id = (select auth.uid())
  ), active as materialized ( -- Autori degli ultimi 1000 post: resta veloce anche con molti iscritti.
    select x.author_id, count(*) as posts from (select author_id from public.posts order by created_at desc limit 1000) x group by x.author_id)
  select p.id
  from active a join public.profiles p on p.id = a.author_id cross join me
  where p.is_public and p.id <> me.id and public.is_adult(p.id) = me.adult and public.can_show(p.id, p.id)
    and not exists (select 1 from public.follows f where f.follower_id = me.id and f.followed_id = p.id)
  order by coalesce(p.sport = any (me.sports), false) desc, a.posts desc, p.created_at desc
  limit 8;
$$;

revoke all on function public.guess_sport(text), public.set_post_sport(), public.save_post(uuid, text, jsonb, text), public.liked_sports(),
  public.for_you(text), public.suggest_people() from public, anon, authenticated;
grant execute on function public.guess_sport(text), public.save_post(uuid, text, jsonb, text), public.for_you(text), public.suggest_people() to authenticated;
update public.posts set text = text;

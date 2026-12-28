-- The Stadium: due pagine nel profilo. «Bacheca» (wall) mostra i post uno sotto l'altro;
-- «Galleria» (gallery) mostra foto e video in una griglia, con descrizione, luogo e link.
-- Solo aggiunte: i post esistenti restano in Bacheca.
alter table public.posts
  add column page text not null default 'wall' check (page in ('wall','gallery')),
  add column place text not null default '' check (char_length(place) <= 120),
  add column link text not null default '' check (link = '' or (link ~* '^https?://[^[:space:]]+$' and char_length(link) <= 500));
create index posts_author_page_idx on public.posts (author_id, page, created_at desc);
-- La pagina si sceglie alla creazione e non cambia più.
grant insert (page, place, link), update (place, link) on public.posts to authenticated;

drop function public.save_post(uuid, text, jsonb, text);
create function public.save_post(p_id uuid, p_text text, p_attachments jsonb, p_lang text default '',
  p_page text default 'wall', p_place text default '', p_link text default '')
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
    insert into public.posts (id, text, lang, page, place, link)
    values (p_id, coalesce(p_text, ''), coalesce(p_lang, ''), coalesce(p_page, 'wall'), btrim(coalesce(p_place, '')), btrim(coalesce(p_link, '')))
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
revoke all on function public.save_post(uuid, text, jsonb, text, text, text, text) from public, anon, authenticated;
grant execute on function public.save_post(uuid, text, jsonb, text, text, text, text) to authenticated;

-- Chi modera vede anche il luogo e il link del post segnalato.
create or replace function public.report_content(p_kind text, p_target uuid, p_reason text, p_note text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_user uuid;
  v_content jsonb;
  v_count integer;
begin
  if p_kind = 'post' then
    select p.author_id, jsonb_build_object('text', concat_ws(E'\n', nullif(p.text, ''), nullif(p.place, '')), 'link', nullif(p.link, ''), 'files', (select count(*) from public.post_attachments a where a.post_id = p.id))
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

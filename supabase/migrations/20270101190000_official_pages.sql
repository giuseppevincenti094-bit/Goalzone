-- Pagine a tema curate da The Stadium: le vedono tutti gli iscritti. Pubblicano gli amministratori del sito
-- e, se una pagina viene affidata a un iscritto, anche lui: in quel caso la pagina mostra «Gestita da @nome».
create table public.official_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  icon text not null,
  sport text,
  description text not null check (length(description) <= 200),
  avatar_path text,
  position smallint not null,
  manager_id uuid references public.profiles (id) on delete set null
);
create index official_pages_manager_idx on public.official_pages (manager_id) where manager_id is not null;
revoke all on public.official_pages from anon, authenticated;
grant select on public.official_pages to authenticated;
alter table public.official_pages enable row level security;
create policy "official_pages: lettura" on public.official_pages for select to authenticated using (true);
insert into public.official_pages (slug, name, icon, sport, description, position) values
  ('calcio', 'Calcio', '⚽', 'calcio', 'Calcio a 5, a 7 e a 11: domande, regole e storie di chi gioca.', 1),
  ('basket', 'Basket', '🏀', 'basket', 'Campetti, palestre e tornei di basket.', 2),
  ('pallavolo', 'Pallavolo', '🏐', 'pallavolo', 'Pallavolo in palestra e sulla spiaggia.', 3),
  ('padel', 'Padel', '🏓', 'padel', 'Regole semplici e compagni di gioco per il padel.', 4),
  ('tennis', 'Tennis', '🎾', 'tennis', 'Curiosità e regole del tennis spiegate facili.', 5),
  ('cricket', 'Cricket', '🏏', 'cricket', 'Il cricket per chi lo ama e per chi lo scopre.', 6),
  ('tornei', 'Tornei', '🏆', null, 'Idee e consigli per chi organizza tornei.', 7),
  ('campi', 'Campi', '🏟️', null, 'I campi sportivi da scoprire, in ogni Paese.', 8),
  ('allenamento', 'Allenamento', '💪', null, 'Consigli generali per giocare meglio e con prudenza.', 9),
  ('foto', 'Foto', '📸', null, 'Le vostre foto di sport, scelte ogni settimana.', 10);

create function public.manages_official(p_page uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.is_admin() or (not public.is_suspended((select auth.uid()))
    and exists (select 1 from public.official_pages p where p.id = p_page and p.manager_id = (select auth.uid())));
$$;
revoke all on function public.manages_official(uuid) from public, anon;
grant execute on function public.manages_official(uuid) to authenticated;

-- Descrizione e foto del profilo: le cambia solo chi lo gestisce. La foto deve stare nella sua cartella.
create function public.update_official_page(p_page uuid, p_description text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.manages_official(p_page) then raise exception 'Operazione non consentita' using errcode = '42501'; end if;
  update public.official_pages set description = btrim(coalesce(p_description, '')) where id = p_page;
end;
$$;
create function public.set_official_photo(p_page uuid, p_path text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.manages_official(p_page) or (p_path is not null and p_path not like (select auth.uid())::text || '/avatar/%') then
    raise exception 'Operazione non consentita' using errcode = '42501';
  end if;
  update public.official_pages set avatar_path = p_path where id = p_page;
end;
$$;
revoke all on function public.update_official_page(uuid, text) from public, anon;
revoke all on function public.set_official_photo(uuid, text) from public, anon;
grant execute on function public.update_official_page(uuid, text) to authenticated;
grant execute on function public.set_official_photo(uuid, text) to authenticated;
create policy "post-media: lettura foto dei profili a tema" on storage.objects for select to authenticated
  using (bucket_id = 'post-media' and exists (select 1 from public.official_pages p where p.avatar_path = objects.name));

alter table public.posts add column official_id uuid references public.official_pages (id) on delete cascade,
  add constraint posts_one_page check (tournament_id is null or official_id is null);
create index posts_official_idx on public.posts (official_id, page, created_at desc) where official_id is not null;
grant insert (official_id) on public.posts to authenticated;
alter policy "posts: lettura propria o di profili pubblici" on public.posts
  using (tournament_id is not null or official_id is not null or public.can_view(author_id));
alter policy "posts: creazione propria" on public.posts
  with check (author_id = (select auth.uid()) and (tournament_id is null or public.manages_tournament(tournament_id))
    and (official_id is null or public.manages_official(official_id)));
alter policy "posts: modifica propria" on public.posts
  using (author_id = (select auth.uid()) and (tournament_id is null or public.manages_tournament(tournament_id))
    and (official_id is null or public.manages_official(official_id)))
  with check (author_id = (select auth.uid()) and (tournament_id is null or public.manages_tournament(tournament_id))
    and (official_id is null or public.manages_official(official_id)));
alter policy "posts: eliminazione propria" on public.posts
  using (author_id = (select auth.uid()) or (tournament_id is not null and public.manages_tournament(tournament_id))
    or (official_id is not null and public.manages_official(official_id)));

drop function public.save_post(uuid, text, jsonb, text, text, text, text, uuid);
create function public.save_post(p_id uuid, p_text text, p_attachments jsonb, p_lang text default '',
  p_page text default 'wall', p_place text default '', p_link text default '', p_tournament uuid default null, p_official uuid default null)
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
    insert into public.posts (id, text, lang, page, place, link, tournament_id, official_id)
    values (p_id, coalesce(p_text, ''), coalesce(p_lang, ''), coalesce(p_page, 'wall'), btrim(coalesce(p_place, '')), btrim(coalesce(p_link, '')), p_tournament, p_official)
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
revoke all on function public.save_post(uuid, text, jsonb, text, text, text, text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.save_post(uuid, text, jsonb, text, text, text, text, uuid, uuid) to authenticated;

-- ---- Follower: il numero lo vedono tutti, chi segue lo sa solo l'interessato ----
create table public.official_follows (
  page_id uuid not null references public.official_pages (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (page_id, user_id)
);
create index official_follows_user_idx on public.official_follows (user_id);
revoke all on public.official_follows from anon, authenticated;
grant select, insert (page_id), delete on public.official_follows to authenticated;
alter table public.official_follows enable row level security;
create policy "official_follows: lettura propria" on public.official_follows for select to authenticated using (user_id = (select auth.uid()));
create policy "official_follows: creazione propria" on public.official_follows for insert to authenticated with check (user_id = (select auth.uid()));
create policy "official_follows: eliminazione propria" on public.official_follows for delete to authenticated using (user_id = (select auth.uid()));

create function public.list_official_pages()
returns table (id uuid, slug text, name text, icon text, sport text, description text, followers bigint, following boolean, manager text, managed boolean, avatar_path text)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.slug, p.name, p.icon, p.sport, p.description,
    (select count(*) from public.official_follows f where f.page_id = p.id),
    exists (select 1 from public.official_follows f where f.page_id = p.id and f.user_id = (select auth.uid())),
    (select m.username from public.profiles m where m.id = p.manager_id), public.manages_official(p.id), p.avatar_path
  from public.official_pages p order by p.position;
$$;
revoke all on function public.list_official_pages() from public, anon;
grant execute on function public.list_official_pages() to authenticated;

-- Un solo avviso non letto per pagina: chi segue non viene sommerso.
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in ('follow','like','comment','result','cup',
  'removed','suspended','report_closed','join_request','join_accepted','join_rejected','admin_added','streamer_added',
  'result_report','result_review','result_report_closed','result_corrected','follow_request','follow_accepted','tournament_follow','tournament_post',
  'shop_request','official_post'));
create function public.notify_official_post()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.notifications (user_id, kind, detail)
  select f.user_id, 'official_post', p.name
  from public.official_follows f join public.official_pages p on p.id = f.page_id
  where f.page_id = new.official_id and f.user_id <> new.author_id
    and not exists (select 1 from public.notifications n where n.user_id = f.user_id and n.kind = 'official_post'
      and n.detail = p.name and n.read_at is null);
  return null;
end;
$$;
revoke all on function public.notify_official_post() from public, anon, authenticated;
create trigger posts_notify_official after insert on public.posts
  for each row when (new.official_id is not null) execute function public.notify_official_post();

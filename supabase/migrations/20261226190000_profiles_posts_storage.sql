-- Goalzone / STADIUM: profili, post, allegati, like e commenti.
-- Solo aggiunte: non modifica né elimina oggetti o dati esistenti.

-- ---------------------------------------------------------------------------
-- Tabelle
-- ---------------------------------------------------------------------------

-- Dati mostrabili alla community (se is_public).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_.]{3,24}$'),
  first_name text not null default '' check (char_length(first_name) <= 80),
  last_name text not null default '' check (char_length(last_name) <= 80),
  sport text check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis')),
  role text not null default '' check (char_length(role) <= 40),
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index profiles_username_key on public.profiles (lower(username));

-- Dati personali e preferenze: visibili soltanto al proprietario. Sono separati
-- da profiles perché la RLS filtra le righe, non le colonne.
create table public.profile_private (
  id uuid primary key references public.profiles (id) on delete cascade,
  birth_date date,
  country text not null default '' check (char_length(country) <= 80),
  city text not null default '' check (char_length(city) <= 120),
  show_location boolean not null default false,
  allow_messages boolean not null default false,
  terms_accepted_at timestamptz
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  text text not null default '' check (char_length(text) <= 5000),
  created_at timestamptz not null default now()
);
create index posts_created_at_idx on public.posts (created_at desc);
create index posts_author_idx on public.posts (author_id, created_at desc);

create table public.post_attachments (
  path text primary key,
  post_id uuid not null references public.posts (id) on delete cascade,
  type text not null check (type in ('image','video')),
  name text not null check (char_length(name) between 1 and 255),
  position smallint not null default 0
);
create index post_attachments_post_idx on public.post_attachments (post_id, position);

create table public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  primary key (post_id, user_id)
);
create index post_likes_user_idx on public.post_likes (user_id);

create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index post_comments_post_idx on public.post_comments (post_id, created_at desc);
create index post_comments_author_idx on public.post_comments (author_id);

-- ---------------------------------------------------------------------------
-- Creazione del profilo alla registrazione
-- ---------------------------------------------------------------------------

-- Con la conferma email attiva il client non ha ancora una sessione dopo la
-- registrazione: il profilo nasce quindi da un trigger. I metadati arrivano dal
-- client e sono validati dai vincoli delle tabelle.
create function public.create_profile_for_user(p_id uuid, p_meta jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  m jsonb := coalesce(p_meta, '{}'::jsonb);
begin
  insert into public.profiles (id, username, first_name, last_name, sport, role, is_public)
  values (
    p_id,
    -- Gli utenti creati senza username (es. dalla dashboard) ne ricevono uno provvisorio.
    coalesce(nullif(ltrim(btrim(m ->> 'username'), '@'), ''),
             'user_' || left(replace(p_id::text, '-', ''), 16)),
    coalesce(btrim(m ->> 'first_name'), ''),
    coalesce(btrim(m ->> 'last_name'), ''),
    nullif(m ->> 'sport', ''),
    coalesce(m ->> 'role', ''),
    coalesce((m ->> 'is_public')::boolean, false)
  );
  insert into public.profile_private
    (id, birth_date, country, city, show_location, allow_messages, terms_accepted_at)
  values (
    p_id,
    nullif(m ->> 'birth_date', '')::date,
    coalesce(m ->> 'country', ''),
    coalesce(btrim(m ->> 'city'), ''),
    coalesce((m ->> 'show_location')::boolean, false),
    coalesce((m ->> 'allow_messages')::boolean, false),
    case when (m ->> 'terms_accepted')::boolean then now() end
  );
end;
$$;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.create_profile_for_user(new.id, new.raw_user_meta_data);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Eventuali utenti già registrati ricevono un profilo vuoto e privato, da
-- completare nell'app. auth.users viene soltanto letta.
select public.create_profile_for_user(u.id, '{}'::jsonb) from auth.users u;

-- ---------------------------------------------------------------------------
-- Funzioni chiamate dall'app
-- ---------------------------------------------------------------------------

-- Serve prima della registrazione, quindi anche ad anon. Restituisce solo un
-- booleano, senza esporre alcun dato del profilo.
create function public.username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.profiles
    where lower(username) = lower(ltrim(btrim(p_username), '@'))
  );
$$;

-- Crea o aggiorna un post insieme ai suoi allegati in un'unica transazione.
-- SECURITY INVOKER: valgono le policy RLS dell'utente che la chiama.
create function public.save_post(p_id uuid, p_text text, p_attachments jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if btrim(coalesce(p_text, '')) = '' and jsonb_array_length(coalesce(p_attachments, '[]'::jsonb)) = 0 then
    raise exception 'Il post è vuoto' using errcode = '22023';
  end if;

  update public.posts set text = coalesce(p_text, '')
  where id = p_id and author_id = (select auth.uid());
  if not found then
    insert into public.posts (id, text) values (p_id, coalesce(p_text, ''));
  end if;

  delete from public.post_attachments where post_id = p_id;
  insert into public.post_attachments (path, post_id, type, name, position)
  select a.value ->> 'path', p_id, a.value ->> 'type', a.value ->> 'name', a.ordinality
  from jsonb_array_elements(coalesce(p_attachments, '[]'::jsonb)) with ordinality as a;
end;
$$;

revoke all on function public.create_profile_for_user(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.username_available(text) from public, anon, authenticated;
revoke all on function public.save_post(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.save_post(uuid, text, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Privilegi: nessun accesso anonimo, scrittura limitata alle colonne utili
-- ---------------------------------------------------------------------------

revoke all on public.profiles, public.profile_private, public.posts,
  public.post_attachments, public.post_likes, public.post_comments
  from anon, authenticated;

grant select on public.profiles, public.profile_private, public.posts,
  public.post_attachments, public.post_likes, public.post_comments to authenticated;
grant update (username, first_name, last_name, sport, role, is_public)
  on public.profiles to authenticated;
grant update (birth_date, country, city, show_location, allow_messages)
  on public.profile_private to authenticated;
grant insert (id, text), update (text), delete on public.posts to authenticated;
grant insert, delete on public.post_attachments to authenticated;
grant insert (post_id), delete on public.post_likes to authenticated;
grant insert (post_id, text), delete on public.post_comments to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.profile_private enable row level security;
alter table public.posts enable row level security;
alter table public.post_attachments enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;

create policy "profiles: lettura propria o pubblica" on public.profiles
  for select to authenticated
  using (is_public or id = (select auth.uid()));
create policy "profiles: modifica propria" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "profile_private: lettura propria" on public.profile_private
  for select to authenticated using (id = (select auth.uid()));
create policy "profile_private: modifica propria" on public.profile_private
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Un post è leggibile dall'autore e, se il suo profilo è pubblico, dalla community.
create policy "posts: lettura propria o di profili pubblici" on public.posts
  for select to authenticated
  using (
    author_id = (select auth.uid())
    or exists (select 1 from public.profiles p where p.id = author_id and p.is_public)
  );
create policy "posts: creazione propria" on public.posts
  for insert to authenticated with check (author_id = (select auth.uid()));
create policy "posts: modifica propria" on public.posts
  for update to authenticated
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
create policy "posts: eliminazione propria" on public.posts
  for delete to authenticated using (author_id = (select auth.uid()));

-- Le sottoquery su posts applicano a loro volta la RLS di posts.
create policy "post_attachments: lettura con il post" on public.post_attachments
  for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
-- Il percorso deve stare nella cartella dell'utente: altrimenti si potrebbe
-- "allegare" il file privato di un altro e ottenerne così la lettura.
create policy "post_attachments: creazione propria" on public.post_attachments
  for insert to authenticated
  with check (
    split_part(path, '/', 1) = (select auth.uid())::text
    and exists (select 1 from public.posts p where p.id = post_id and p.author_id = (select auth.uid()))
  );
create policy "post_attachments: eliminazione propria" on public.post_attachments
  for delete to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.author_id = (select auth.uid())));

create policy "post_likes: lettura con il post" on public.post_likes
  for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy "post_likes: creazione propria" on public.post_likes
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_id)
  );
create policy "post_likes: eliminazione propria" on public.post_likes
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "post_comments: lettura con il post" on public.post_comments
  for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy "post_comments: creazione propria" on public.post_comments
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_id)
  );
create policy "post_comments: eliminazione propria" on public.post_comments
  for delete to authenticated using (author_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Storage: bucket privato, file in <id utente>/<id post>/<file>
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-media', 'post-media', false, 52428800, array[
  'image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic',
  'video/mp4','video/webm','video/quicktime'
]);

create policy "post-media: caricamento nella propria cartella" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'post-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "post-media: lettura propria o con il post" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'post-media'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (select 1 from public.post_attachments a where a.path = objects.name)
    )
  );
create policy "post-media: eliminazione propria" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'post-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

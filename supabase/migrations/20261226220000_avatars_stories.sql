-- The Stadium: foto profilo e storie di 24 ore.
-- Solo aggiunte. I file stanno nel bucket privato post-media, nella cartella
-- dell'utente: caricamento ed eliminazione sono già regolati dalle sue policy.

-- Il percorso deve stare nella cartella dell'utente: altrimenti si potrebbe
-- rendere leggibile il file privato di un altro.
alter table public.profiles add column avatar_path text
  check (split_part(avatar_path, '/', 1) = id::text);
grant update (avatar_path) on public.profiles to authenticated;

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  path text not null unique,
  type text not null check (type in ('image','video')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours'
);
create index stories_author_idx on public.stories (author_id, created_at);
create index stories_expires_idx on public.stories (expires_at);

revoke all on public.stories from anon, authenticated;
grant select, delete on public.stories to authenticated;
-- La scadenza non è scrivibile dal client.
grant insert (path, type) on public.stories to authenticated;

alter table public.stories enable row level security;

-- L'autore vede anche le proprie storie scadute, per poterne eliminare i file.
create policy "stories: lettura propria o attiva di profili pubblici" on public.stories
  for select to authenticated
  using (
    author_id = (select auth.uid())
    or (expires_at > now()
        and exists (select 1 from public.profiles p where p.id = author_id and p.is_public))
  );
create policy "stories: creazione propria" on public.stories
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and split_part(path, '/', 1) = (select auth.uid())::text
  );
create policy "stories: eliminazione propria" on public.stories
  for delete to authenticated using (author_id = (select auth.uid()));

-- Le sottoquery applicano la RLS di profiles e stories.
create policy "post-media: lettura foto profilo e storie" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'post-media'
    and (
      exists (select 1 from public.profiles p where p.avatar_path = objects.name)
      or exists (select 1 from public.stories s where s.path = objects.name)
    )
  );
create index profiles_avatar_idx on public.profiles (avatar_path) where avatar_path is not null;

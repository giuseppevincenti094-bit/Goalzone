-- The Stadium: seguire altri utenti; niente messaggi tra maggiorenni e minorenni.
create table public.follows (
  follower_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  followed_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);
create index follows_followed_idx on public.follows (followed_id, created_at desc);

-- Si seguono solo profili pubblici, mai se uno dei due ha bloccato l'altro.
create function public.can_follow(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = p_user and p.is_public)
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = p_user and b.blocked_id = (select auth.uid()))
         or (b.blocker_id = (select auth.uid()) and b.blocked_id = p_user));
$$;

-- Solo i numeri, e solo per profili visibili a chi chiede.
create function public.follow_counts(p_user uuid)
returns table (followers bigint, following bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select (select count(*) from public.follows f where f.followed_id = p.id),
         (select count(*) from public.follows f where f.follower_id = p.id)
  from public.profiles p
  where p.id = p_user and (p.is_public or p.id = (select auth.uid()));
$$;

-- Bloccare qualcuno interrompe anche il seguirsi, in entrambe le direzioni.
create function public.unfollow_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.follows f
  where (f.follower_id = new.blocker_id and f.followed_id = new.blocked_id)
     or (f.follower_id = new.blocked_id and f.followed_id = new.blocker_id);
  return null;
end;
$$;
create trigger user_blocks_unfollow after insert on public.user_blocks
  for each row execute function public.unfollow_on_block();

revoke all on function public.can_follow(uuid) from public, anon, authenticated;
revoke all on function public.follow_counts(uuid) from public, anon, authenticated;
revoke all on function public.unfollow_on_block() from public, anon, authenticated;
grant execute on function public.can_follow(uuid) to authenticated;
grant execute on function public.follow_counts(uuid) to authenticated;

revoke all on public.follows from anon, authenticated;
grant select, insert (followed_id), delete on public.follows to authenticated;
alter table public.follows enable row level security;
create policy "follows: lettura delle proprie relazioni" on public.follows
  for select to authenticated
  using (follower_id = (select auth.uid()) or followed_id = (select auth.uid()));
create policy "follows: creazione propria" on public.follows
  for insert to authenticated
  with check (follower_id = (select auth.uid()) and public.can_follow(followed_id));
-- Si può smettere di seguire e anche rimuovere un proprio follower.
create policy "follows: eliminazione delle proprie relazioni" on public.follows
  for delete to authenticated
  using (follower_id = (select auth.uid()) or followed_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Messaggi solo tra maggiorenni o solo tra minorenni. Chi non ha una data di
-- nascita è trattato come minorenne.
-- ---------------------------------------------------------------------------
create function public.is_adult(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select v.birth_date <= (current_date - interval '18 years')::date
                   from public.profile_private v where v.id = p_user), false);
$$;
revoke all on function public.is_adult(uuid) from public, anon, authenticated;

create or replace function public.can_message(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_user <> (select auth.uid())
    and public.is_adult(p_user) = public.is_adult((select auth.uid()))
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = p_user and b.blocked_id = (select auth.uid()))
         or (b.blocker_id = (select auth.uid()) and b.blocked_id = p_user))
    and (
      exists (
        select 1 from public.profiles p join public.profile_private v on v.id = p.id
        where p.id = p_user and p.is_public and v.allow_messages)
      or exists (
        select 1 from public.messages m
        where m.sender_id = p_user and m.recipient_id = (select auth.uid()))
    );
$$;

-- La data di nascita non si cambia dall'app dopo la registrazione: altrimenti
-- basterebbe modificarla per aggirare il limite. Correzioni solo dalla dashboard.
create function public.lock_birth_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' and old.birth_date is not null
     and new.birth_date is distinct from old.birth_date then
    raise exception 'La data di nascita non è modificabile' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.lock_birth_date() from public, anon, authenticated;
create trigger profile_private_lock_birth_date before update of birth_date on public.profile_private
  for each row execute function public.lock_birth_date();

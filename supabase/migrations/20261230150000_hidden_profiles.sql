-- Account di prova: chi li usa continua a entrare, ma gli altri non li vedono.
-- Li vede solo chi ha già un rapporto con loro (si seguono o si sono scritti), così le chat restano leggibili.
-- Nascondere: insert into public.hidden_profiles (user_id) select id from public.profiles where username = '...';
-- Mostrare di nuovo: delete from public.hidden_profiles where user_id = (select id from public.profiles where username = '...');
create table public.hidden_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
revoke all on public.hidden_profiles from anon, authenticated;
alter table public.hidden_profiles enable row level security;

create function public.is_hidden(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.hidden_profiles h where h.user_id = p_user)
    and p_user is distinct from (select auth.uid())
    and not exists (select 1 from public.follows f
      where (f.follower_id = p_user and f.followed_id = (select auth.uid()))
         or (f.follower_id = (select auth.uid()) and f.followed_id = p_user))
    and not exists (select 1 from public.messages m
      where (m.sender_id = p_user and m.recipient_id = (select auth.uid()))
         or (m.sender_id = (select auth.uid()) and m.recipient_id = p_user));
$$;
revoke all on function public.is_hidden(uuid) from public, anon;
grant execute on function public.is_hidden(uuid) to authenticated;

create policy "profiles: nascosti" on public.profiles as restrictive for select to authenticated
  using (not public.is_hidden(id));

create or replace function public.can_show(p_author uuid, p_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select p_author = (select auth.uid()) or (
    not public.is_hidden(p_author)
    and not exists (select 1 from public.user_blocks b
      where (b.blocker_id = p_author and b.blocked_id = (select auth.uid()))
         or (b.blocker_id = (select auth.uid()) and b.blocked_id = p_author))
    and (public.is_admin() or (
      not exists (select 1 from public.hidden_content h where h.target = p_id)
      and not public.is_suspended(p_author))));
$$;

create or replace function public.can_view(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce(p_user = (select auth.uid()), false)
    or exists (select 1 from public.profiles p where p.id = p_user and p.is_public and not public.is_hidden(p.id))
    or exists (select 1 from public.follows f where f.follower_id = (select auth.uid()) and f.followed_id = p_user);
$$;

create or replace function public.can_find(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = p_user and not public.is_hidden(p.id)
    and (p.is_public or p.id = (select auth.uid())
      or public.is_adult(p.id) = public.is_adult((select auth.uid()))));
$$;

-- «Nuovi amici»: gli account di prova non compaiono mai, a nessuno.
create or replace function public.new_people()
returns table (user_id uuid, requested boolean) language sql stable security definer set search_path = ''
as $$
  select p.id, exists (select 1 from public.follow_requests r where r.requester_id = (select auth.uid()) and r.target_id = p.id)
  from public.profiles p
  where p.id <> (select auth.uid())
    and not exists (select 1 from public.hidden_profiles h where h.user_id = p.id)
    and public.is_adult(p.id) = public.is_adult((select auth.uid()))
    and public.can_show(p.id, p.id) and not public.is_suspended(p.id)
    and not exists (select 1 from public.follows f where f.follower_id = (select auth.uid()) and f.followed_id = p.id)
  order by p.created_at desc limit 60;
$$;

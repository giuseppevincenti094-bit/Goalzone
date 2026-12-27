-- The Stadium: notifiche create dal database; il client può solo leggerle, segnarle lette o eliminarle.
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('follow','like','comment','result')),
  post_id uuid references public.posts (id) on delete cascade,
  match_id uuid references public.tournament_matches (id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_actor_idx on public.notifications (actor_id);
create index notifications_post_idx on public.notifications (post_id);
create index notifications_match_idx on public.notifications (match_id);
-- Togliere e rimettere un like (o un segui) non crea un'altra notifica.
create unique index notifications_once_idx on public.notifications (user_id, actor_id, kind, post_id, match_id)
  nulls not distinct where kind <> 'comment';

create function public.notify_user(p_user uuid, p_kind text, p_post uuid, p_match uuid)
returns void language sql security definer set search_path = ''
as $$
  insert into public.notifications (user_id, actor_id, kind, post_id, match_id)
  select p_user, (select auth.uid()), p_kind, p_post, p_match
  where p_user is distinct from (select auth.uid())
    and not exists (select 1 from public.user_blocks b
      where b.blocker_id = p_user and b.blocked_id = (select auth.uid()))
  on conflict do nothing;
$$;

create function public.notify_follow() returns trigger language plpgsql security definer set search_path = ''
as $$ begin perform public.notify_user(new.followed_id, 'follow', null, null); return null; end; $$;
create trigger follows_notify after insert on public.follows
  for each row execute function public.notify_follow();

create function public.notify_post() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform public.notify_user((select p.author_id from public.posts p where p.id = new.post_id), tg_argv[0], new.post_id, null);
  return null;
end;
$$;
create trigger post_likes_notify after insert on public.post_likes
  for each row execute function public.notify_post('like');
create trigger post_comments_notify after insert on public.post_comments
  for each row execute function public.notify_post('comment');

create function public.notify_result() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform public.notify_user(p.user_id, 'result', null, new.id) from public.tournament_players p
  where p.tournament_id = new.tournament_id and p.team_id in (new.home_team, new.away_team);
  return null;
end;
$$;
create trigger tournament_matches_notify after update of home_score on public.tournament_matches
  for each row when (old.home_score is null and new.home_score is not null)
  execute function public.notify_result();

revoke all on function public.notify_user(uuid, text, uuid, uuid) from public, anon, authenticated;
revoke all on function public.notify_follow() from public, anon, authenticated;
revoke all on function public.notify_post() from public, anon, authenticated;
revoke all on function public.notify_result() from public, anon, authenticated;

revoke all on public.notifications from anon, authenticated;
grant select, delete, update (read_at) on public.notifications to authenticated;
alter table public.notifications enable row level security;
create policy "notifications: lettura propria" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "notifications: modifica propria" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "notifications: eliminazione propria" on public.notifications for delete to authenticated
  using (user_id = (select auth.uid()));

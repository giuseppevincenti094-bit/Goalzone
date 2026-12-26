-- The Stadium: messaggi diretti tra due utenti e blocco.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (sender_id <> recipient_id)
);
create index messages_sender_idx on public.messages (sender_id, recipient_id, created_at desc);
create index messages_recipient_idx on public.messages (recipient_id, sender_id, created_at desc);

create table public.user_blocks (
  blocker_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index user_blocks_blocked_idx on public.user_blocks (blocked_id);

-- Si può scrivere a chi ha il profilo pubblico e accetta messaggi, oppure
-- rispondere a chi ha già scritto; mai se uno dei due ha bloccato l'altro.
-- SECURITY DEFINER perché legge preferenze e blocchi altrui: restituisce solo un sì o un no.
create function public.can_message(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_user <> (select auth.uid())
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

-- Antispam: al massimo 20 messaggi al minuto per mittente.
create function public.limit_messages()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.messages m
      where m.sender_id = new.sender_id and m.created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Troppi messaggi' using errcode = '54000';
  end if;
  return new;
end;
$$;
create trigger messages_limit before insert on public.messages
  for each row execute function public.limit_messages();

-- Un riquadro per ogni persona con cui si è scambiato almeno un messaggio.
-- SECURITY INVOKER: valgono le policy di chi la chiama.
create function public.conversations()
returns table (user_id uuid, username text, first_name text, last_name text, avatar_path text,
  last_text text, last_at timestamptz, last_mine boolean, unread bigint, blocked boolean)
language sql
stable
security invoker
set search_path = ''
as $$
  with mine as (
    select case when m.sender_id = (select auth.uid()) then m.recipient_id else m.sender_id end as other, m.*
    from public.messages m
  ), latest as (
    select distinct on (other) other, text, created_at, sender_id
    from mine order by other, created_at desc
  )
  select l.other, p.username, p.first_name, p.last_name, p.avatar_path,
    l.text, l.created_at, l.sender_id = (select auth.uid()),
    (select count(*) from mine x where x.other = l.other and x.sender_id = l.other and x.read_at is null),
    exists (select 1 from public.user_blocks b where b.blocked_id = l.other)
  from latest l left join public.profiles p on p.id = l.other
  order by l.created_at desc
  limit 100;
$$;

revoke all on function public.can_message(uuid) from public, anon, authenticated;
revoke all on function public.limit_messages() from public, anon, authenticated;
revoke all on function public.conversations() from public, anon, authenticated;
grant execute on function public.can_message(uuid) to authenticated;
grant execute on function public.conversations() to authenticated;

revoke all on public.messages, public.user_blocks from anon, authenticated;
grant select, insert (recipient_id, text), update (read_at) on public.messages to authenticated;
grant select, insert (blocked_id), delete on public.user_blocks to authenticated;

alter table public.messages enable row level security;
alter table public.user_blocks enable row level security;

create policy "messages: lettura di mittente e destinatario" on public.messages
  for select to authenticated
  using (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()));
create policy "messages: invio a chi accetta" on public.messages
  for insert to authenticated
  with check (sender_id = (select auth.uid()) and public.can_message(recipient_id));
create policy "messages: il destinatario segna come letto" on public.messages
  for update to authenticated
  using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));

-- Chi è bloccato non può scoprirlo leggendo la tabella.
create policy "user_blocks: lettura propria" on public.user_blocks
  for select to authenticated using (blocker_id = (select auth.uid()));
create policy "user_blocks: creazione propria" on public.user_blocks
  for insert to authenticated with check (blocker_id = (select auth.uid()));
create policy "user_blocks: eliminazione propria" on public.user_blocks
  for delete to authenticated using (blocker_id = (select auth.uid()));

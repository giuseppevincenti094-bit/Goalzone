-- The Stadium: dirette trasmesse su YouTube o Twitch e mostrate nell'app.
-- Si salva solo il codice del video o del canale, mai un indirizzo libero.
create table public.live_streams (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  provider text not null check (provider in ('youtube','twitch')),
  video_ref text not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  check (case provider when 'youtube' then video_ref ~ '^[A-Za-z0-9_-]{11}$'
                       else video_ref ~ '^[a-z0-9_]{3,25}$' end)
);
-- Una sola diretta attiva per utente.
create unique index live_streams_active_idx on public.live_streams (author_id) where ended_at is null;
create index live_streams_started_idx on public.live_streams (started_at desc) where ended_at is null;

-- Solo i maggiorenni possono andare in diretta. Risponde solo per chi chiama.
create function public.can_go_live()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$ select public.is_adult((select auth.uid())); $$;
revoke all on function public.can_go_live() from public, anon, authenticated;
grant execute on function public.can_go_live() to authenticated;

revoke all on public.live_streams from anon, authenticated;
grant select, insert (provider, video_ref, title), update (ended_at) on public.live_streams to authenticated;
alter table public.live_streams enable row level security;

-- Le dirette dimenticate aperte spariscono da sole dopo 12 ore.
create policy "live_streams: proprie o attive di profili pubblici" on public.live_streams
  for select to authenticated
  using (
    author_id = (select auth.uid())
    or (ended_at is null and started_at > now() - interval '12 hours'
        and exists (select 1 from public.profiles p where p.id = author_id and p.is_public))
  );
create policy "live_streams: avvio di maggiorenni" on public.live_streams
  for insert to authenticated
  with check (author_id = (select auth.uid()) and public.can_go_live());
create policy "live_streams: chiusura propria" on public.live_streams
  for update to authenticated
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));

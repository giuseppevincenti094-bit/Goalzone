-- Pallavolo e padel tra gli sport di profili, tornei, campi e post.
alter table public.profiles drop constraint profiles_sport_check, add constraint profiles_sport_check
  check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis','pallavolo','padel'));
alter table public.profile_private drop constraint profile_private_sport_check, add constraint profile_private_sport_check
  check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis','pallavolo','padel'));
alter table public.tournaments drop constraint tournaments_sport_check, add constraint tournaments_sport_check
  check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis','pallavolo','padel'));
alter table public.venues drop constraint venues_sport_check, add constraint venues_sport_check
  check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis','pallavolo','padel'));
alter table public.posts drop constraint posts_sport_check, add constraint posts_sport_check
  check (sport in ('calcio','basket','rugby','baseball','cricket','hockey','tennis','pallavolo','padel'));

create or replace function public.guess_sport(p_text text)
returns text language sql immutable set search_path = ''
as $$
  -- Parole italiane, inglesi, spagnole, portoghesi e francesi. Se i segnali sono pari non sceglie.
  with found as (
    select s.sport, (select count(*) from regexp_matches(lower(p_text), s.words, 'g')) as hits from (values
      ('calcio', '\m(calcio|calcetto|futsal|soccer|football|f[uú]tbol|futebol|calciatore|calciatrice|rigore|penalty|serie a|champions league|messi|ronaldo|mbapp[eé])\M'),
      ('basket', '\m(basket|basketball|pallacanestro|baloncesto|basquete|nba|canestro|schiacciata|dunk|lebron|lebronjames|curry)\M'),
      ('tennis', '\m(tennis|tenis|t[eê]nis|racchetta|wimbledon|roland garros|atp|wta|sinner|alcaraz|djokovic)\M'),
      ('pallavolo', '\m(pallavolo|pallavolista|volley|volleyball|voleibol|v[oô]lei|beach volley|palleggiatore|palleggiatrice)\M'),
      ('padel', '\m(p[aá]del|padelista)\M'),
      ('rugby', '\m(rugby|mischia|scrum|sei nazioni|six nations|all blacks)\M'),
      ('cricket', '\m(cricket|cr[ií]quet|wicket|batsman|bowler|ipl|kohli)\M'),
      ('hockey', '\m(hockey|nhl|puck|stanley cup)\M'),
      ('baseball', '\m(baseball|b[eé]isbol|beisebol|home run|fuoricampo|mlb|softball)\M')) s (sport, words)
  ), best as (select sport, hits, rank() over (order by hits desc) as place from found where hits > 0)
  select min(sport) from best where place = 1 having count(*) = 1;
$$;

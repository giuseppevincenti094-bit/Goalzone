// Applica le migrazioni reali a un Postgres in memoria (PGlite) e verifica
// trigger, privilegi e policy con utenti fittizi. Non contatta Supabase.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const ANNA = '00000000-0000-4000-8000-00000000000a';
const BRUNO = '00000000-0000-4000-8000-00000000000b';   // profilo privato
const CARLA = '00000000-0000-4000-8000-00000000000c';
const PRE = '00000000-0000-4000-8000-0000000000ff';     // esisteva prima della migrazione
const post = n => `10000000-0000-4000-8000-00000000000${n}`;
const file = (user, name) => `${user}/${post(1)}/${name}`;

const root = new URL('../', import.meta.url);
let db;

const signUp = (id, username, isPublic, extra = {}) => db.query(
  'insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)',
  [id, `${id}@example.test`, JSON.stringify({
    username, first_name: 'Nome', last_name: 'Cognome', sport: 'calcio', role: 'Atleta',
    city: 'Milano', country: 'IT', birth_date: '1990-01-02',
    is_public: isPublic, terms_accepted: true, ...extra
  })]);

// Esegue una query come utente autenticato, o come anon se user è null.
const as = (user, sql, params = []) => db.transaction(async tx => {
  await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user ?? '']);
  await tx.exec(`set local role ${user ? 'authenticated' : 'anon'}`);
  return tx.query(sql, params);
});
const denied = (promise, code = '42501') => assert.rejects(promise, error => {
  assert.equal(error.code, code, error.message);
  return true;
});
const savePost = (user, id, text, attachments = []) =>
  as(user, 'select public.save_post($1, $2, $3)', [id, text, JSON.stringify(attachments)]);
const upload = (user, path) =>
  as(user, "insert into storage.objects (bucket_id, name) values ('post-media', $1)", [path]);

before(async () => {
  db = new PGlite();
  await db.exec(readFileSync(new URL('tests/stub-supabase.sql', root), 'utf8'));
  await db.query('insert into auth.users (id, email) values ($1, $2)', [PRE, 'pre@example.test']);
  const dir = new URL('supabase/migrations/', root);
  for (const name of readdirSync(dir).sort()) {
    await db.exec(readFileSync(new URL(name, dir), 'utf8'));
  }
  await signUp(ANNA, '@anna', true);
  await signUp(BRUNO, 'bruno', false);
  await signUp(CARLA, 'carla', true);
  await savePost(ANNA, post(1), 'Post di Anna');
  await savePost(BRUNO, post(2), 'Post privato di Bruno');
});
after(() => db.close());

test('RLS attiva su tutte le tabelle pubbliche', async () => {
  const { rows } = await db.query(
    "select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity");
  assert.deepEqual(rows, []);
});

test('la registrazione crea profilo e dati privati', async () => {
  const { rows: [profile] } = await as(ANNA, 'select * from profiles where id = $1', [ANNA]);
  assert.equal(profile.username, 'anna');
  assert.equal(profile.is_public, true);
  const { rows: [priv] } = await as(ANNA, 'select city, terms_accepted_at from profile_private');
  assert.equal(priv.city, 'Milano');
  assert.ok(priv.terms_accepted_at);
});

test('un utente preesistente riceve un profilo provvisorio e privato', async () => {
  const { rows: [profile] } = await as(PRE, 'select * from profiles where id = $1', [PRE]);
  assert.match(profile.username, /^user_/);
  assert.equal(profile.is_public, false);
});

test('username unico senza distinguere maiuscole; dati non validi respinti', async () => {
  const id = '00000000-0000-4000-8000-00000000000d';
  await denied(signUp(id, 'ANNA', true), '23505');
  await denied(signUp(id, 'x y', true), '23514');
  await denied(signUp(id, 'dario', true, { sport: 'scacchi' }), '23514');
  const available = async name =>
    (await as(null, 'select username_available($1) as ok', [name])).rows[0].ok;
  assert.equal(await available('@Anna'), false);
  assert.equal(await available('dario'), true);
});

test('anon non legge né scrive alcuna tabella', async () => {
  for (const table of ['profiles', 'profile_private', 'posts', 'post_attachments', 'post_likes', 'post_comments']) {
    await denied(as(null, `select * from ${table}`));
  }
  await denied(as(null, "insert into posts (text) values ('x')"));
  await denied(savePost(null, post(9), 'x'));
  await denied(upload(null, file(ANNA, 'x.png')));
});

test('le funzioni interne non sono richiamabili dal client', async () => {
  await denied(as(ANNA, "select create_profile_for_user($1, '{}')", [ANNA]));
  await denied(as(ANNA, "select notify_tournament($1, 'admin_added', $1)", [ANNA]));
});

test('profili: schede visibili, dati personali no', async () => {
  const { rows } = await as(CARLA, 'select username from profiles order by username');
  assert.deepEqual(rows.map(r => r.username), ['anna', 'bruno', 'carla'], 'anche la scheda dei profili privati; chi non ha una data di nascita non si trova');
  const priv = await as(CARLA, 'select id from profile_private');
  assert.deepEqual(priv.rows.map(r => r.id), [CARLA]);
});

test('profili: si modifica solo il proprio e solo le colonne previste', async () => {
  assert.equal((await as(CARLA, 'update profiles set is_public = true where id = $1', [CARLA])).affectedRows, 1);
  assert.equal((await as(CARLA, 'update profiles set is_public = false where id = $1', [ANNA])).affectedRows, 0);
  await denied(as(CARLA, "update profiles set role = 'Tifoso' where id = $1", [CARLA]));
  assert.equal((await as(CARLA, "update profile_private set city = 'X' where id = $1", [ANNA])).affectedRows, 0);
  await denied(as(CARLA, 'update profiles set id = $1', [ANNA]));
  await denied(as(CARLA, 'delete from profiles where id = $1', [CARLA]));
});

test('post: lettura secondo la visibilità del profilo', async () => {
  const ids = async user => (await as(user, 'select id from posts order by id')).rows.map(r => r.id);
  assert.deepEqual(await ids(CARLA), [post(1)]);
  assert.deepEqual(await ids(BRUNO), [post(1), post(2)]);
});

test('post: nessuno modifica, elimina o firma post altrui', async () => {
  assert.equal((await as(CARLA, "update posts set text = 'X' where id = $1", [post(1)])).affectedRows, 0);
  assert.equal((await as(CARLA, 'delete from posts where id = $1', [post(1)])).affectedRows, 0);
  await denied(savePost(CARLA, post(1), 'X'), '23505');
  await denied(as(CARLA, "insert into posts (author_id, text) values ($1, 'X')", [ANNA]));
  const { rows: [row] } = await as(ANNA, 'select text from posts where id = $1', [post(1)]);
  assert.equal(row.text, 'Post di Anna');
});

test('post: vuoto respinto, modifica propria consentita', async () => {
  await denied(savePost(ANNA, post(3), '  '), '22023');
  await savePost(ANNA, post(3), 'Prima');
  await savePost(ANNA, post(3), 'Dopo');
  const { rows } = await as(ANNA, 'select text from posts where id = $1', [post(3)]);
  assert.deepEqual(rows, [{ text: 'Dopo' }]);
  await as(ANNA, 'delete from posts where id = $1', [post(3)]);
});

test('like e commenti: solo a proprio nome e solo su post visibili', async () => {
  await as(CARLA, 'insert into post_likes (post_id) values ($1)', [post(1)]);
  await denied(as(CARLA, 'insert into post_likes (post_id) values ($1)', [post(1)]), '23505');
  await denied(as(CARLA, 'insert into post_likes (post_id) values ($1)', [post(2)]));
  await denied(as(CARLA, 'insert into post_likes (post_id, user_id) values ($1, $2)', [post(1), BRUNO]));
  await as(CARLA, "insert into post_comments (post_id, text) values ($1, 'Brava')", [post(1)]);
  await denied(as(CARLA, "insert into post_comments (post_id, text) values ($1, 'X')", [post(2)]));
  await denied(as(CARLA, "insert into post_comments (post_id, author_id, text) values ($1, $2, 'X')", [post(1), ANNA]));
  assert.equal((await as(BRUNO, 'delete from post_comments')).affectedRows, 0);
  assert.equal((await as(BRUNO, 'delete from post_likes')).affectedRows, 0);
  const { rows } = await as(ANNA, 'select author_id, text from post_comments');
  assert.deepEqual(rows, [{ author_id: CARLA, text: 'Brava' }]);
});

test('storage: bucket privato e file isolati', async () => {
  const { rows: [bucket] } = await db.query("select public from storage.buckets where id = 'post-media'");
  assert.equal(bucket.public, false);
  const visible = async (user, path) =>
    (await as(user, 'select 1 from storage.objects where name = $1', [path])).rows.length === 1;

  const shared = file(ANNA, 'foto.png');
  await upload(ANNA, shared);
  await denied(upload(CARLA, file(ANNA, 'intruso.png')));
  assert.equal(await visible(CARLA, shared), false, 'non leggibile prima della pubblicazione');
  await savePost(ANNA, post(1), 'Post di Anna', [{ path: shared, type: 'image', name: 'foto.png' }]);
  assert.equal(await visible(CARLA, shared), true, 'leggibile con il post pubblico');
  assert.equal(await visible(null, shared), false);

  const secret = `${BRUNO}/${post(2)}/privata.png`;
  await upload(BRUNO, secret);
  await savePost(BRUNO, post(2), 'Privato', [{ path: secret, type: 'image', name: 'p.png' }]);
  assert.equal(await visible(CARLA, secret), false);

  assert.equal((await as(CARLA, 'delete from storage.objects where name = $1', [shared])).affectedRows, 0);
  assert.equal((await as(ANNA, 'delete from storage.objects where name = $1', [shared])).affectedRows, 1);
});

test('storage: non si legge un file altrui allegandolo a un proprio post', async () => {
  const secret = `${BRUNO}/${post(2)}/segreta.png`;
  await upload(BRUNO, secret);
  await denied(savePost(CARLA, post(4), 'furto', [{ path: secret, type: 'image', name: 's.png' }]));
  await denied(as(CARLA,
    "insert into post_attachments (path, post_id, type, name) values ($1, $2, 'image', 'x')",
    [`${CARLA}/x.png`, post(1)]));
});

test('rendere privato il profilo nasconde subito i post', async () => {
  await as(ANNA, 'update profiles set is_public = false where id = $1', [ANNA]);
  assert.equal((await as(CARLA, 'select id from posts')).rows.length, 0);
  assert.equal((await as(CARLA, 'select text from post_comments')).rows.length, 0);
  await as(ANNA, 'update profiles set is_public = true where id = $1', [ANNA]);
});

test('foto profilo: solo la propria, visibile con la scheda', async () => {
  const photo = `${ANNA}/avatar/a.jpg`;
  const visible = async user =>
    (await as(user, 'select 1 from storage.objects where name = $1', [photo])).rows.length === 1;
  await upload(ANNA, photo);
  assert.equal(await visible(CARLA), false);
  await as(ANNA, 'update profiles set avatar_path = $2 where id = $1', [ANNA, photo]);
  assert.equal(await visible(CARLA), true);
  await denied(as(CARLA, 'update profiles set avatar_path = $2 where id = $1', [CARLA, `${BRUNO}/x.jpg`]), '23514');
  await as(ANNA, 'update profiles set is_public = false where id = $1', [ANNA]);
  assert.equal(await visible(CARLA), true, 'anche con il profilo privato');
  await as(ANNA, 'update profiles set is_public = true where id = $1', [ANNA]);
});

test('storie: visibili 24 ore, solo di profili pubblici, senza scritture altrui', async () => {
  const path = `${ANNA}/stories/s.jpg`;
  const add = (user, file) => as(user, "insert into stories (path, type) values ($1, 'image')", [file]);
  const count = async (user, sql = 'select 1 from stories') => (await as(user, sql)).rows.length;
  const files = `select 1 from storage.objects where name = '${path}'`;
  await upload(ANNA, path);
  await add(ANNA, path);
  await add(BRUNO, `${BRUNO}/stories/b.jpg`);
  assert.equal(await count(CARLA), 1, 'vede Anna, non il profilo privato di Bruno');
  assert.equal(await count(CARLA, files), 1);
  await denied(as(null, 'select 1 from stories'));
  await denied(add(CARLA, `${BRUNO}/stories/furto.jpg`));
  await denied(as(CARLA, "insert into stories (path, type, expires_at) values ($1, 'image', 'infinity')", [`${CARLA}/x.jpg`]));
  assert.equal((await as(CARLA, 'delete from stories')).affectedRows, 0);
  await db.query("update stories set expires_at = now() - interval '1 second'");
  assert.equal(await count(CARLA), 0, 'scaduta');
  assert.equal(await count(CARLA, files), 0, 'anche il file');
  assert.equal(await count(ANNA), 1, "l'autrice può eliminarla");
  assert.equal((await as(ANNA, 'delete from stories')).affectedRows, 1);
});

test('età minima: sotto i 16 anni registrazione e modifica respinte', async () => {
  const id = '00000000-0000-4000-8000-0000000000e1';
  const { rows: [d] } = await db.query(
    "select (current_date - interval '16 years')::date::text as ok, (current_date - interval '16 years' + interval '1 day')::date::text as young");
  await denied(signUp(id, 'giovane', true, { birth_date: d.young }), '23514');
  await denied(as(CARLA, 'update profile_private set birth_date = $2 where id = $1', [CARLA, d.ok]));
  await signUp(id, 'giovane', true, { birth_date: d.ok });
  assert.equal((await as(id, 'select 1 from profile_private')).rows.length, 1);
});

test('visibilità: gli altri leggono solo i dati che l’utente ha scelto', async () => {
  const id = '00000000-0000-4000-8000-0000000000e2';
  const seen = async () => (await as(CARLA,
    'select first_name, last_name, sport, role, location from profiles where id = $1', [id])).rows[0];
  await signUp(id, 'elisa', true, { show_sport: true });
  assert.deepEqual(await seen(), { first_name: '', last_name: '', sport: 'calcio', role: '', location: '' });
  await as(id, 'update profile_private set show_sport = false, show_name = true, show_location = true');
  assert.deepEqual(await seen(),
    { first_name: 'Nome', last_name: 'Cognome', sport: null, role: '', location: 'Milano, IT' });
  const { rows: [own] } = await as(id, 'select sport, role from profile_private');
  assert.deepEqual(own, { sport: 'calcio', role: 'Atleta' }, 'i dati nascosti restano al proprietario');
  assert.equal((await as(CARLA, 'select 1 from profile_private where id = $1', [id])).rows.length, 0);
});

test('messaggi: privati, solo a chi accetta, con blocco e antispam', async () => {
  const send = (from, to, text = 'Ciao') => as(from, 'insert into messages (recipient_id, text) values ($1, $2)', [to, text]);
  const count = async user => (await as(user, 'select 1 from messages')).rows.length;
  await denied(send(CARLA, ANNA));
  await as(ANNA, 'update profile_private set allow_messages = true');
  await send(CARLA, ANNA, 'Prima');
  await send(ANNA, CARLA, 'Risposta');
  assert.deepEqual([await count(ANNA), await count(CARLA), await count(BRUNO)], [2, 2, 0]);
  await denied(as(null, 'select 1 from messages'));
  await denied(as(BRUNO, 'insert into messages (sender_id, recipient_id, text) values ($1, $2, $3)', [CARLA, ANNA, 'falso']));
  await denied(as(CARLA, "update messages set text = 'X'"));
  await denied(send(ANNA, BRUNO), '42501');

  const { rows: [chat] } = await as(ANNA, 'select * from conversations()');
  assert.deepEqual([chat.user_id, chat.last_text, chat.last_mine, chat.unread], [CARLA, 'Risposta', true, 1]);
  assert.equal((await as(ANNA, 'update messages set read_at = now() where sender_id = $1', [CARLA])).affectedRows, 1);
  assert.equal((await as(CARLA, 'update messages set read_at = now() where sender_id = $1', [CARLA])).affectedRows, 0);

  await as(ANNA, 'insert into user_blocks (blocked_id) values ($1)', [CARLA]);
  await denied(send(CARLA, ANNA));
  await denied(send(ANNA, CARLA));
  assert.equal((await as(CARLA, 'select 1 from user_blocks')).rows.length, 0);
  assert.equal((await as(CARLA, 'delete from user_blocks')).affectedRows, 0);
  await as(ANNA, 'delete from user_blocks');

  for (let i = 0; i < 19; i++) await send(CARLA, ANNA, `n${i}`);
  await denied(send(CARLA, ANNA), '54000');
});

test('messaggi: mai tra maggiorenni e minorenni', async () => {
  const minor = '00000000-0000-4000-8000-0000000000e3';
  const teen = '00000000-0000-4000-8000-0000000000e4';
  const { rows: [{ d }] } = await db.query("select (current_date - interval '16 years')::date::text as d");
  await signUp(minor, 'minore', true, { birth_date: d, allow_messages: true });
  await signUp(teen, 'coetaneo', true, { birth_date: d, allow_messages: true });
  const send = (from, to) => as(from, "insert into messages (recipient_id, text) values ($1, 'Ciao')", [to]);
  await denied(send(ANNA, minor));
  await denied(send(minor, ANNA));
  await send(teen, minor);
  await denied(as(CARLA, 'select is_adult($1)', [minor]));
});

test('segui: solo profili pubblici, numeri visibili ma non gli elenchi altrui', async () => {
  const follow = (from, to) => as(from, 'insert into follows (followed_id) values ($1)', [to]);
  const counts = async (user, of) => (await as(user, 'select * from follow_counts($1)', [of])).rows[0];
  await follow(CARLA, ANNA);
  await denied(follow(CARLA, ANNA), '23505');
  await denied(follow(CARLA, BRUNO));
  await denied(as(CARLA, 'insert into follows (follower_id, followed_id) values ($1, $2)', [BRUNO, ANNA]));
  assert.deepEqual(await counts(BRUNO, ANNA), { followers: 1, following: 0 });
  assert.deepEqual(await counts(CARLA, BRUNO), { followers: 0, following: 0 });
  assert.equal((await as(BRUNO, 'select 1 from follows')).rows.length, 0);
  assert.equal((await as(BRUNO, 'delete from follows')).affectedRows, 0);
  await denied(as(null, 'select * from follow_counts($1)', [ANNA]));
  await as(ANNA, 'insert into user_blocks (blocked_id) values ($1)', [CARLA]);
  assert.deepEqual(await counts(ANNA, ANNA), { followers: 0, following: 0 });
  await denied(follow(CARLA, ANNA));
  await as(ANNA, 'delete from user_blocks');
});

test('dirette: solo maggiorenni, solo YouTube o Twitch, una alla volta', async () => {
  const minor = '00000000-0000-4000-8000-0000000000e3';
  const live = (user, provider, ref) =>
    as(user, "insert into live_streams (provider, video_ref, title) values ($1, $2, 'Finale')", [provider, ref]);
  const count = async user => (await as(user, 'select 1 from live_streams')).rows.length;
  await denied(live(minor, 'twitch', 'canale_prova'));
  await denied(live(ANNA, 'youtube', 'https://male.example'), '23514');
  await denied(live(ANNA, 'altro', 'canale_prova'), '23514');
  await live(ANNA, 'youtube', 'dQw4w9WgXcQ');
  await denied(live(ANNA, 'twitch', 'canale_prova'), '23505');
  await live(BRUNO, 'twitch', 'canale_prova');
  assert.equal(await count(CARLA), 1, 'non vede il profilo privato di Bruno');
  await denied(as(null, 'select 1 from live_streams'));
  assert.equal((await as(CARLA, 'update live_streams set ended_at = now()')).affectedRows, 0);
  await denied(as(ANNA, "update live_streams set video_ref = 'aaaaaaaaaaa'"));
  await as(ANNA, 'update live_streams set ended_at = now()');
  assert.equal(await count(CARLA), 0);
});

test('tornei: gestione solo all’organizzatore maggiorenne, iscrizione e voto personali', async () => {
  const minor = '00000000-0000-4000-8000-0000000000e3';
  const create = user => as(user, "insert into tournaments (name, sport) values ('Coppa Prova', 'calcio') returning id");
  await denied(create(minor));
  await denied(create(null));
  await denied(as(CARLA, "insert into tournaments (owner_id, name, sport) values ($1, 'Falso', 'calcio')", [ANNA]));
  const cup = (await create(ANNA)).rows[0].id;
  const addTeam = async (user, name) =>
    (await as(user, 'insert into tournament_teams (tournament_id, name) values ($1, $2) returning id', [cup, name])).rows[0].id;
  const lions = await addTeam(ANNA, 'Leoni');
  const hawks = await addTeam(ANNA, 'Falchi');
  await denied(addTeam(CARLA, 'Intrusi'));
  await denied(addTeam(ANNA, ' leoni '), '23505');
  const match = (await as(ANNA, `insert into tournament_matches (tournament_id, round, home_team, away_team)
    values ($1, 1, $2, $3) returning id`, [cup, lions, hawks])).rows[0].id;
  assert.equal((await as(CARLA, 'select 1 from tournament_matches')).rows.length, 1);
  assert.equal((await as(CARLA, 'update tournament_matches set home_score = 9, away_score = 0')).affectedRows, 0);
  assert.equal((await as(CARLA, 'update tournaments set name = $1', ['Rubato'])).affectedRows, 0);
  assert.equal((await as(CARLA, 'delete from tournaments')).affectedRows, 0);
  await denied(as(null, 'select 1 from tournaments'));

  const join = (user, team) => as(user, "select request_join($1, $2, 'player') as done", [cup, team]);
  const answer = (user, person, accept) => as(user, 'select answer_request($1, $2, $3)', [cup, person, accept]);
  await denied(as(CARLA, 'insert into tournament_players (tournament_id, team_id) values ($1, $2)', [cup, lions]));
  assert.equal((await join(CARLA, hawks)).rows[0].done, false);
  await join(CARLA, lions); // cambia squadra: resta una sola richiesta
  await join(minor, hawks);
  await join(BRUNO, hawks);
  assert.equal((await as(CARLA, 'select 1 from tournament_players')).rows.length, 0, 'senza risposta non è iscritta');
  assert.equal((await as(CARLA, 'select 1 from tournament_requests')).rows.length, 1);
  assert.equal((await as(CARLA, 'select 1 from join_requests($1)', [cup])).rows.length, 0);
  assert.deepEqual((await as(ANNA, 'select username from join_requests($1) order by 1', [cup])).rows.map(r => r.username).includes('bruno'), true);
  assert.equal((await as(ANNA, "select 1 from notifications where kind = 'join_request'")).rows.length, 3);
  await denied(answer(CARLA, CARLA, true));
  await answer(ANNA, CARLA, true);
  await answer(ANNA, minor, true);
  await answer(ANNA, BRUNO, false);
  await denied(answer(ANNA, BRUNO, true), '22023');
  assert.equal((await as(CARLA, "select 1 from notifications where kind = 'join_accepted' and tournament_id = $1", [cup])).rows.length, 1);
  assert.equal((await as(BRUNO, "select 1 from notifications where kind = 'join_rejected'")).rows.length, 1);
  await denied(join(CARLA, hawks), '23505');
  await as(ANNA, 'update tournaments set join_open = false');
  await denied(join(BRUNO, hawks));

  const vote = (user, player) => as(user, 'select vote_mvp($1, $2)', [match, player]);
  await denied(vote(CARLA, minor), '42501'); // partita non ancora giocata
  await denied(as(ANNA, 'update tournament_matches set home_score = 1'), '23514');
  await as(ANNA, 'update tournament_matches set home_score = 2, away_score = 1');
  await vote(CARLA, minor);
  await vote(CARLA, minor); // cambiare o ripetere il voto non lo raddoppia
  await denied(vote(CARLA, CARLA));
  await denied(vote(BRUNO, CARLA));
  await denied(as(CARLA, `insert into match_votes values ($1, $2, $3, $4)`, [cup, match, CARLA, minor]));
  assert.deepEqual((await as(BRUNO, 'select votes from mvp_votes($1)', [cup])).rows, [{ votes: 1 }]);
  assert.equal((await as(ANNA, 'select 1 from match_votes')).rows.length, 0);

  // Il risultato avvisa i giocatori delle due squadre, una volta sola.
  await as(ANNA, 'update tournament_matches set home_score = 3, away_score = 1');
  assert.equal((await as(CARLA, "select 1 from notifications where kind = 'result'")).rows.length, 1);
  assert.equal((await as(minor, "select 1 from notifications where kind = 'result'")).rows.length, 1);

  await denied(as(ANNA, 'delete from tournament_teams where id = $1', [lions]), '23503');
  await as(CARLA, 'delete from tournament_players where user_id = $1', [CARLA]);
  assert.equal((await as(BRUNO, 'select 1 from mvp_votes($1)', [cup])).rows.length, 0);
  await as(ANNA, 'delete from tournaments where id = $1', [cup]);
  assert.equal((await db.query('select 1 from tournament_teams')).rows.length, 0);
});

test('tornei: al massimo 32 squadre', async () => {
  const cup = (await as(ANNA, "insert into tournaments (name, sport) values ('Grande', 'basket') returning id")).rows[0].id;
  const add = n => as(ANNA, `insert into tournament_teams (tournament_id, name)
    select $1, 'Squadra ' || g from generate_series(1, ${n}) g`, [cup]);
  await denied(add(33), '23514');
  await add(32);
  await as(ANNA, 'delete from tournaments');
});

test('tornei: 3 amministratori, playoff, coppe, rinnovo', async () => {
  const minor = '00000000-0000-4000-8000-0000000000e3';
  const [DINO, EVA] = ['00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000a2'];
  await signUp(DINO, 'dino_t', true);
  await signUp(EVA, 'eva_t', true);
  const cup = (await as(ANNA, "insert into tournaments (name, sport) values ('Playoff', 'calcio') returning id")).rows[0].id;
  const admin = (user, name) => as(user, 'select add_tournament_admin($1, $2)', [cup, name]);
  await denied(admin(CARLA, 'carla'));
  await denied(admin(ANNA, 'bruno'), '22023'); // profilo privato
  const minorName = (await db.query('select username from profiles where id = $1', [minor])).rows[0].username;
  await denied(admin(ANNA, minorName), '22023');
  await admin(ANNA, '@Carla');
  await denied(admin(CARLA, 'dino_t'));
  await admin(ANNA, 'dino_t');
  await denied(admin(ANNA, 'eva_t'), '23514');
  await denied(as(EVA, 'insert into tournament_admins values ($1, $2)', [cup, EVA]));
  assert.equal((await as(EVA, 'delete from tournament_admins')).affectedRows, 0);

  // Un amministratore gestisce tutto, ma non elimina il torneo.
  const teams = (await as(CARLA, `insert into tournament_teams (tournament_id, name)
    select $1, 'S' || g from generate_series(1, 9) g returning id`, [cup])).rows.map(r => r.id);
  assert.equal((await as(CARLA, 'delete from tournaments where id = $1', [cup])).affectedRows, 0);
  assert.equal((await as(CARLA, "update tournaments set prize = 'Trofeo' where id = $1", [cup])).affectedRows, 1);
  await denied(as(EVA, "insert into tournament_teams (tournament_id, name) values ($1, 'Intrusi')", [cup]));
  assert.equal((await as(DINO, "select request_join($1, $2, 'player') as done", [cup, teams[0]])).rows[0].done, true);

  const playoffs = (user, list) => as(user, 'select create_playoffs($1, $2::uuid[])', [cup, `{${list}}`]);
  await denied(playoffs(EVA, teams.slice(0, 4)));
  await denied(playoffs(CARLA, teams.slice(0, 3)), '22023');
  await denied(playoffs(CARLA, [teams[0], teams[0]]), '22023');
  await playoffs(CARLA, teams.slice(0, 8));
  await denied(playoffs(CARLA, teams.slice(0, 2)), '23505');
  const bracket = async () => (await as(EVA, `select id, round, slot, home_team, away_team from tournament_matches
    where tournament_id = $1 and stage = 'playoff' order by round, slot`, [cup])).rows;
  let games = await bracket();
  assert.equal(games.length, 7);
  const seed = id => teams.indexOf(id) + 1;
  assert.deepEqual(games.slice(0, 4).map(g => [seed(g.home_team), seed(g.away_team)]), [[1, 8], [4, 5], [2, 7], [3, 6]]);
  assert.equal(games[6].home_team, null);

  const score = (user, i, values) => as(user, `update tournament_matches set home_score = $2, away_score = $3, home_extra = $4, away_extra = $5 where id = $1`,
    [games[i].id, ...values]);
  assert.equal((await score(EVA, 0, [1, 0, null, null])).affectedRows, 0);
  await denied(score(CARLA, 6, [1, 0, null, null]), '23514'); // finaliste non ancora note
  await denied(score(CARLA, 0, [1, 1, null, null]), '23514'); // parità senza spareggio
  await denied(score(CARLA, 0, [1, 1, 3, 3]), '23514');
  await denied(score(CARLA, 0, [2, 1, 3, 2]), '23514');
  await denied(as(CARLA, 'update tournament_matches set home_team = $2 where id = $1', [games[6].id, teams[8]]));
  await score(CARLA, 0, [1, 1, 3, 4]); // passa la 8
  await score(DINO, 1, [2, 0, null, null]); // passa la 4
  await score(ANNA, 2, [0, 1, null, null]); // passa la 7
  await score(ANNA, 3, [1, 0, null, null]); // passa la 3
  games = await bracket();
  assert.deepEqual(games.slice(4, 6).map(g => [seed(g.home_team), seed(g.away_team)]), [[8, 4], [7, 3]]);
  await score(ANNA, 0, [2, 1, null, null]); // risultato corretto: ora passa la 1
  assert.equal(seed((await bracket())[4].home_team), 1);
  await score(ANNA, 4, [1, 0, null, null]);
  await denied(score(ANNA, 0, [0, 1, null, null]), 'P0001'); // la semifinale è già giocata
  await score(ANNA, 0, [3, 1, null, null]); // stesso vincitore: si può
  await score(ANNA, 5, [1, 0, null, null]);
  const finish = (user, team) => as(user, 'select finish_tournament($1, $2)', [cup, team]);
  await denied(finish(ANNA, teams[0]), '22023'); // finale da giocare
  await score(ANNA, 6, [0, 2, null, null]);
  await denied(finish(EVA, teams[6]));
  await denied(finish(CARLA, teams[0]), '22023'); // ha perso la finale

  // Coppe: una al giorno a testa, anche dagli amministratori; restano dopo il rinnovo.
  const give = user => as(user, "select give_cup('tournament', $1)", [cup]);
  const total = async user => (await as(user, "select total::int, given from cup_totals('{}', '{}', $1::uuid[])", [`{${cup}}`])).rows[0];
  await give(ANNA);
  await denied(give(ANNA), '23505');
  await give(CARLA);
  await give(EVA);
  await denied(give(EVA), '23505');
  assert.deepEqual(await total(EVA), { total: 3, given: true });
  assert.equal((await as(ANNA, "select 1 from notifications where kind = 'cup' and tournament_id = $1", [cup])).rows.length, 2); // non per la propria coppa

  const renew = user => as(user, "select renew_tournament($1, '2027-09-01')", [cup]);
  await denied(renew(ANNA), '22023');
  await finish(CARLA, teams[6]);
  assert.equal((await score(ANNA, 6, [5, 0, null, null])).affectedRows, 0, 'torneo concluso: risultati bloccati');
  await denied(as(EVA, "select request_join($1, $2, 'player')", [cup, teams[0]]));
  await finish(CARLA, null); // riaperto
  assert.equal((await score(ANNA, 6, [0, 3, null, null])).affectedRows, 1);
  await finish(CARLA, teams[6]);
  await denied(renew(EVA));
  await renew(CARLA);
  const now = (await as(EVA, 'select season, finished_at, champion from tournaments where id = $1', [cup])).rows[0];
  assert.deepEqual(now, { season: 2, finished_at: null, champion: null });
  const past = (await as(EVA, `select season, champion, jsonb_array_length(data -> 'matches')::int as games from tournament_seasons where tournament_id = $1`, [cup])).rows;
  assert.equal(past[0].champion, 'S7');
  assert.equal(past[0].games, 7);
  await denied(as(ANNA, 'delete from tournament_seasons'));
  assert.equal((await bracket()).length, 0);
  assert.equal((await as(EVA, 'select 1 from tournament_teams where tournament_id = $1', [cup])).rows.length, 9);
  assert.equal((await total(ANNA)).total, 3);

  // Un amministratore può rinunciare; chi elimina l'account lascia il torneo all'altro.
  await as(CARLA, 'delete from tournament_admins where tournament_id = $1 and user_id = $2', [cup, CARLA]);
  await db.query("update tournaments set owner_id = $2 where id = $1", [cup, EVA]);
  await db.transaction(async tx => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claims', $2, true)",
      [EVA, JSON.stringify({ sub: EVA, amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) }] })]);
    await tx.exec('set local role authenticated');
    await tx.query('select delete_account()');
  });
  assert.equal((await db.query('select owner_id from tournaments where id = $1', [cup])).rows[0].owner_id, DINO);
  assert.equal((await as(DINO, 'delete from tournaments where id = $1', [cup])).affectedRows, 1);
  await db.query('delete from auth.users where id = any($1::uuid[])', [`{${DINO},${EVA}}`]);
});

test('dirette delle partite: solo amministratori; regali: uno a diretta, restano al torneo', async () => {
  const minor = '00000000-0000-4000-8000-0000000000e3';
  const cup = (await as(ANNA, "insert into tournaments (name, sport) values ('Live', 'calcio') returning id")).rows[0].id;
  const [a, b] = (await as(ANNA, "insert into tournament_teams (tournament_id, name) values ($1, 'A1'), ($1, 'B1') returning id", [cup])).rows.map(r => r.id);
  const addMatch = async round => (await as(ANNA, `insert into tournament_matches (tournament_id, round, home_team, away_team)
    values ($1, $2, $3, $4) returning id`, [cup, round, a, b])).rows[0].id;
  const [first, second] = [await addMatch(1), await addMatch(2)];
  const live = (user, match, ref = 'abcdefghijk', allowed = true, provider = 'youtube') =>
    as(user, 'select set_match_live($1, $2, $3, $4)', [match, provider, ref, allowed]);
  const gift = (user, match) => as(user, 'select give_gift($1)', [match]);
  const totals = async user => (await as(user, 'select tournament_gifts($1)::int as total', [cup])).rows[0].total;

  await denied(live(CARLA, first));
  await denied(live(ANNA, first, 'abcdefghijk', false), '22023');
  await denied(live(ANNA, first, 'https://x'), '23514');
  await denied(gift(CARLA, first)); // nessuna diretta
  await live(ANNA, first);
  assert.equal((await as(CARLA, 'select match_id, provider, ref from match_lives')).rows.length, 1);
  await denied(as(CARLA, 'select added_by from match_lives'));
  await denied(as(ANNA, 'delete from match_lives'));
  await denied(as(null, 'select ref from match_lives'));
  await denied(as(null, 'select * from live_matches()'));
  assert.deepEqual((await as(CARLA, 'select tournament, home, away from live_matches()')).rows, [{ tournament: 'Live', home: 'A1', away: 'B1' }]);

  await denied(gift(ANNA, first)); // chi gestisce il torneo no
  await gift(CARLA, first);
  await denied(gift(CARLA, first), '23505');
  await gift(minor, first);
  await gift(BRUNO, first);
  await denied(as(CARLA, "insert into live_gifts (tournament_id, match_id, giver_id) values ($1, $2, $3)", [cup, second, CARLA]));
  assert.equal((await as(CARLA, 'select 1 from live_gifts')).rows.length, 1, 'ognuno vede solo i propri');
  await as(ANNA, 'select set_match_live($1, null, null, false)', [first]);
  await live(ANNA, first, 'zzzzzzzzzzz');
  await denied(gift(CARLA, first), '23505'); // cambiare il link non dà un altro regalo

  await live(ANNA, second);
  await as(ANNA, "update tournament_matches set played_at = now() + interval '2 days' where id = $1", [second]);
  await denied(gift(CARLA, second)); // non ancora iniziata
  assert.equal((await as(CARLA, 'select 1 from live_matches()')).rows.length, 1);
  await as(ANNA, 'update tournament_matches set played_at = now(), home_score = null where id = $1', [second]);
  await gift(CARLA, second);
  await as(ANNA, 'update tournament_matches set home_score = 1, away_score = 0 where id = $1', [first]);
  await denied(gift(minor, first));
  assert.equal(await totals(CARLA), 4);

  await as(ANNA, 'select finish_tournament($1, $2)', [cup, a]);
  await denied(live(ANNA, second));
  await as(ANNA, 'select renew_tournament($1, null)', [cup]);
  assert.equal((await as(CARLA, 'select match_id from match_lives')).rows.length, 0);
  assert.equal(await totals(CARLA), 4, 'dopo il rinnovo i regali restano');
  await as(ANNA, 'delete from tournaments where id = $1', [cup]);
  assert.equal((await db.query('select 1 from live_gifts')).rows.length, 0);
});

test('ruoli, delega per le dirette, arbitri e risultati contestati', async () => {
  const minor = '00000000-0000-4000-8000-0000000000e3';
  const [REF, COACH, BOSS] = ['1', '2', '3'].map(n => `00000000-0000-4000-8000-0000000000b${n}`);
  await signUp(REF, 'ref_t', true);
  await signUp(COACH, 'coach_t', true);
  await signUp(BOSS, 'boss_t', true);
  await db.query('insert into app_admins values ($1)', [BOSS]);
  const cup = (await as(ANNA, "insert into tournaments (name, sport) values ('Ruoli', 'calcio') returning id")).rows[0].id;
  const [a, b] = (await as(ANNA, "insert into tournament_teams (tournament_id, name) values ($1, 'A1'), ($1, 'B1') returning id", [cup])).rows.map(r => r.id);
  const match = (await as(ANNA, `insert into tournament_matches (tournament_id, round, home_team, away_team) values ($1, 1, $2, $3) returning id`, [cup, a, b])).rows[0].id;
  const join = (user, team, role) => as(user, 'select request_join($1, $2, $3)', [cup, team, role]);
  const answer = user => as(ANNA, 'select answer_request($1, $2, true)', [cup, user]);

  await denied(join(ANNA, null, 'referee')); // chi gestisce non può arbitrare
  await denied(join(CARLA, a, 'capo'), '23514');
  await denied(join(CARLA, null, 'player'));
  await join(REF, a, 'referee'); // l'arbitro non ha squadra, anche se la indica
  await join(COACH, a, 'coach');
  await join(CARLA, a, 'player');
  await join(minor, b, 'player');
  for (const user of [REF, COACH, CARLA, minor]) await answer(user);
  assert.equal((await as(ANNA, 'select 1 from member_names($1)', [cup])).rows.length, 4);
  assert.equal((await as(CARLA, 'select 1 from member_names($1)', [cup])).rows.length, 0);
  const roles = Object.fromEntries((await as(BRUNO, 'select user_id, role, team_id from tournament_players where tournament_id = $1', [cup])).rows.map(r => [r.user_id, r]));
  assert.deepEqual([roles[REF].role, roles[REF].team_id, roles[COACH].role], ['referee', null, 'coach']);
  assert.equal((await as(CARLA, "update tournament_players set role = 'staff' where user_id = $1", [CARLA])).affectedRows, 0);
  assert.equal((await as(ANNA, "update tournament_players set role = 'staff' where user_id = $1 and tournament_id = $2", [COACH, cup])).affectedRows, 1);
  await denied(as(ANNA, "update tournament_players set role = 'referee' where user_id = $1 and tournament_id = $2", [COACH, cup]), '23514');
  await denied(as(ANNA, 'update tournament_players set can_stream = true'));

  // Delega: solo gli amministratori, solo a maggiorenni che partecipano.
  const delegate = (user, person, on = true) => as(user, 'select set_streamer($1, $2, $3)', [cup, person, on]);
  const live = user => as(user, "select set_match_live($1, 'youtube', 'abcdefghijk', true)", [match]);
  await denied(live(REF));
  await denied(delegate(CARLA, CARLA));
  await denied(delegate(ANNA, minor), '22023');
  await delegate(ANNA, REF);
  assert.equal((await as(REF, "select 1 from notifications where kind = 'streamer_added'")).rows.length, 1);
  await live(REF);
  assert.equal((await as(REF, 'update tournament_matches set home_score = 5, away_score = 0')).affectedRows, 0, 'la delega vale solo per la diretta');
  await delegate(ANNA, REF, false);
  await denied(live(REF));

  // Contestazione.
  const report = (user, values, note = 'Gol annullato') => as(user, 'select report_result($1, $2, $3, $4, $5, $6)', [match, ...values, note]);
  const score = (h, w) => as(ANNA, 'update tournament_matches set home_score = $2, away_score = $3 where id = $1', [match, h, w]);
  await denied(report(REF, [1, 1, null, null]), '22023'); // nessun risultato da contestare
  await score(2, 1);
  await denied(as(CARLA, 'select vote_mvp($1, $2)', [match, COACH]));
  await denied(report(CARLA, [1, 1, null, null]));
  await denied(report(ANNA, [1, 1, null, null]));
  await denied(report(REF, [2, 1, null, null]), '22023');
  await denied(report(REF, [1, 1, 3, 2]), '22023');
  await denied(report(REF, [1, 1, null, null], ' '), '23514');
  await report(REF, [1, 1, null, null]);
  await denied(report(REF, [0, 1, null, null]), '23505');
  await denied(as(REF, "insert into result_reports (tournament_id, match_id, home_score, away_score, note) values ($1, $2, 1, 1, 'xxx')", [cup, match]));
  assert.equal((await as(CARLA, 'select 1 from result_reports')).rows.length, 0);
  assert.equal((await as(ANNA, 'select 1 from result_reports')).rows.length, 1);
  assert.equal((await as(ANNA, "select 1 from notifications where kind = 'result_report'")).rows.length, 1);
  assert.equal((await as(BOSS, "select 1 from notifications where kind = 'result_review'")).rows.length, 1);
  await denied(as(ANNA, 'select * from list_result_reports()'));
  await as(ANNA, 'select finish_tournament($1, $2)', [cup, a]);
  await denied(as(ANNA, 'select renew_tournament($1, null)', [cup]), '55000');
  await as(ANNA, 'select finish_tournament($1, null)', [cup]);

  // L'amministratore corregge da solo: si chiude senza bloccare il risultato.
  await score(1, 1);
  assert.equal((await as(REF, "select 1 from result_reports where status = 'accepted'")).rows.length, 1);
  await score(3, 0);
  await report(REF, [3, 1, null, null]);
  const [item] = (await as(BOSS, 'select id, home, new_away::int, referee, organizer from list_result_reports()')).rows;
  assert.deepEqual([item.home, item.new_away, item.referee, item.organizer], ['A1', 1, 'ref_t', 'anna']);
  await as(ANNA, 'select finish_tournament($1, $2)', [cup, a]);
  await denied(as(ANNA, 'select resolve_result($1, true)', [item.id]));
  await as(BOSS, 'select resolve_result($1, true)', [item.id]);
  await denied(as(BOSS, 'select resolve_result($1, true)', [item.id]), '22023');
  assert.deepEqual((await as(CARLA, 'select home_score::int, away_score::int, verified from tournament_matches where id = $1', [match])).rows, [{ home_score: 3, away_score: 1, verified: true }]);
  assert.equal((await as(CARLA, 'select finished_at from tournaments where id = $1', [cup])).rows[0].finished_at, null);
  await denied(score(9, 0), '55000');
  assert.equal((await as(ANNA, 'delete from tournament_matches where id = $1', [match])).affectedRows, 0);
  assert.equal((await as(ANNA, "update tournament_matches set venue = 'Campo 2' where id = $1", [match])).affectedRows, 1);
  await denied(report(REF, [0, 0, null, null]), '22023');
  assert.equal((await as(REF, "select 1 from notifications where kind = 'result_report_closed' and detail = 'accept'")).rows.length, 2);
  assert.equal((await as(ANNA, "select 1 from notifications where kind = 'result_corrected'")).rows.length, 1);
  await as(ANNA, 'delete from tournaments where id = $1', [cup]);
  await db.query('delete from auth.users where id = any($1::uuid[])', [`{${REF},${COACH},${BOSS}}`]);
});

test('notifiche: create dal database, private, senza doppioni e senza bloccati', async () => {
  await db.query('delete from notifications');
  const mine = async user => (await as(user, 'select kind from notifications order by kind')).rows.map(row => row.kind);
  const like = user => as(user, 'insert into post_likes (post_id) values ($1)', [post(1)]);
  const unlike = user => as(user, 'delete from post_likes where post_id = $1 and user_id = $2', [post(1), user]);
  await unlike(CARLA); await unlike(ANNA);
  await like(CARLA); await unlike(CARLA); await like(CARLA);
  await like(ANNA);
  await as(CARLA, "insert into post_comments (post_id, text) values ($1, 'Bravo')", [post(1)]);
  await as(CARLA, 'insert into follows (followed_id) values ($1)', [ANNA]);
  assert.deepEqual(await mine(ANNA), ['comment', 'follow', 'like']);
  assert.deepEqual(await mine(CARLA), []);
  await denied(as(CARLA, "insert into notifications (user_id, kind) values ($1, 'like')", [ANNA]));
  await denied(as(CARLA, "select notify_user($1, 'like', null, null)", [ANNA]));
  await denied(as(ANNA, "update notifications set kind = 'like'"));
  assert.equal((await as(CARLA, 'update notifications set read_at = now()')).affectedRows, 0);
  assert.equal((await as(ANNA, 'update notifications set read_at = now()')).affectedRows, 3);
  await as(ANNA, 'insert into user_blocks (blocked_id) values ($1)', [CARLA]);
  await db.query('delete from notifications');
  await unlike(CARLA); await like(CARLA).catch(() => {});
  assert.deepEqual(await mine(ANNA), []);
  await as(ANNA, 'delete from user_blocks');
});

test('numeri del sito: solo amministratori, solo totali', async () => {
  await as(ANNA, 'select record_visit()');
  await as(ANNA, 'select record_visit()');
  await denied(as(null, 'select record_visit()'));
  await denied(as(ANNA, 'select site_stats()'));
  await denied(as(ANNA, 'select 1 from activity_days'));
  await denied(as(ANNA, 'insert into app_admins values ($1)', [ANNA]));
  await db.query('insert into app_admins values ($1)', [ANNA]);
  const { rows: [stats] } = await as(ANNA, `select (s->>'active1')::int as active, (s->>'returnBase')::int as base,
    jsonb_array_length(s->'days') as days from (select site_stats() as s) x`);
  assert.deepEqual(stats, { active: 1, base: 0, days: 14 });
  assert.equal((await as(CARLA, 'select is_admin() as a')).rows[0].a, false);
});

test('coppe: 3 al giorno, non cumulabili, mai a sé stessi', async () => {
  const give = async (user, kind, target) => (await as(user, 'select give_cup($1, $2) as n', [kind, target])).rows[0].n;
  const left = async user => (await as(user, 'select cups_left() as n')).rows[0].n;
  const minor = '00000000-0000-4000-8000-0000000000e3';
  await db.query('delete from notifications');
  await db.query('delete from cups');
  await as(CARLA, "insert into venues (name, sport, city, country) values ('Campo Centrale', 'calcio', 'Milano', 'Italia')");
  await denied(as(ANNA, "insert into venues (name, sport, city, country) values (' campo centrale', 'calcio', 'milano', 'Italia')"), '23505');
  await denied(as(null, "select * from list_venues('')"));
  const [venue] = (await as(ANNA, "select * from list_venues('milano calcio')")).rows;
  assert.equal(venue.name, 'Campo Centrale');
  assert.equal((await as(ANNA, "select * from list_venues('roma')")).rows.length, 0);

  assert.equal(await left(CARLA), 3);
  assert.equal(await give(CARLA, 'post', post(1)), 2);
  await denied(give(CARLA, 'post', post(1)), '23505');
  assert.equal(await left(CARLA), 2, 'una coppa rifiutata non si consuma');
  await denied(give(CARLA, 'user', CARLA));
  await denied(give(CARLA, 'user', BRUNO));       // profilo privato
  await denied(give(CARLA, 'post', post(2)));     // post privato
  await denied(give(CARLA, 'venue', post(1)));
  await denied(give(CARLA, 'altro', ANNA));
  await denied(give(ANNA, 'post', post(1)));      // post proprio
  assert.equal(await give(CARLA, 'user', ANNA), 1);
  assert.equal(await give(CARLA, 'venue', venue.id), 0);
  await denied(give(CARLA, 'user', minor), 'P0001');
  await denied(as(CARLA, 'insert into cups (giver_id, recipient_id) values ($1, $2)', [CARLA, ANNA]));
  await denied(as(CARLA, 'select 1 from cups'));
  await denied(give(null, 'user', ANNA));

  const total = async (user, posts, users) => (await as(user, 'select total::int, given from cup_totals($1::uuid[], $2::uuid[])', [`{${posts}}`, `{${users}}`])).rows;
  assert.deepEqual(await total(CARLA, [post(1)], []), [{ total: 1, given: true }]);
  assert.deepEqual(await total(ANNA, [], [ANNA]), [{ total: 2, given: false }], 'coppa diretta più quella del post');
  assert.deepEqual(await total(CARLA, [post(2)], [BRUNO]), []);
  assert.equal((await as(ANNA, "select 1 from notifications where kind = 'cup'")).rows.length, 2);

  // Il giorno dopo tornano 3, non 3 più quelle avanzate.
  await db.query('delete from cups where venue_id is not null');
  assert.equal(await left(CARLA), 1);
  await db.query('update cups set day = day - 1');
  assert.equal(await left(CARLA), 3);
  assert.equal(await give(CARLA, 'post', post(1)), 2);
  assert.deepEqual(await total(CARLA, [post(1)], []), [{ total: 2, given: true }]);

  await denied(as(CARLA, 'select delete_venue($1)', [venue.id]));
  await as(ANNA, 'select delete_venue($1)', [venue.id]); // amministratrice
  const add = n => as(CARLA, "insert into venues (name, sport, city, country) values ($1, 'calcio', 'Roma', 'Italia')", ['Campo ' + n]);
  for (const n of [1, 2, 3, 4, 5]) await add(n);
  await denied(add(6), 'P0001');
  await db.query('delete from venues');
  await db.query('delete from cups');
});

test('coppe: la giornata segue il fuso dell’utente, senza coppe in più cambiandolo', async () => {
  const zone = async (user, name) => (await as(user, 'select set_time_zone($1) as z', [name])).rows[0].z;
  const left = async user => (await as(user, 'select cups_left() as n')).rows[0].n;
  const day = async (user, name) => (await db.query(
    `select cup_day($1) = (now() at time zone $2)::date as ok`, [user, name])).rows[0].ok;
  await db.query('delete from cups');
  assert.equal(await day(CARLA, 'Europe/Rome'), true, 'fuso italiano finché non è noto');
  assert.equal(await zone(CARLA, 'Non/Esiste'), 'Europe/Rome');
  assert.equal(await zone(CARLA, 'Pacific/Kiritimati'), 'Pacific/Kiritimati');
  assert.equal(await day(CARLA, 'Pacific/Kiritimati'), true);
  await as(CARLA, "select give_cup('user', $1)", [ANNA]);
  assert.equal(await left(CARLA), 2);
  assert.equal(await zone(CARLA, 'Pacific/Pago_Pago'), 'Pacific/Kiritimati', 'un cambio ogni 24 ore');
  await db.query("update cup_zones set changed_at = now() - interval '25 hours'");
  assert.equal(await zone(CARLA, 'Pacific/Pago_Pago'), 'Pacific/Pago_Pago');
  assert.equal(await left(CARLA), 3, 'là è un altro giorno');
  await db.query("update cup_zones set changed_at = now() - interval '25 hours'");
  await zone(CARLA, 'Pacific/Kiritimati');
  assert.equal(await left(CARLA), 2, 'tornando non si recuperano le coppe usate');
  await denied(as(null, "select set_time_zone('Asia/Kolkata')"));
  await denied(as(CARLA, 'select cup_day($1)', [ANNA]));
  await denied(as(CARLA, 'select 1 from cup_zones'));
  await db.query('delete from cups');
});

test('impostazioni: avvisi disattivati, copia dei dati e cancellazione dell’account', async () => {
  const DARIO = '00000000-0000-4000-8000-0000000000d1';
  await signUp(DARIO, 'dario', true);
  await savePost(DARIO, post(8), 'Post di Dario');
  await as(DARIO, "update profile_private set muted_notifications = '{like}' where id = $1", [DARIO]);
  await denied(as(DARIO, "update profile_private set muted_notifications = '{altro}' where id = $1", [DARIO]), '23514');
  await as(CARLA, 'insert into post_likes (post_id) values ($1)', [post(8)]);
  await as(CARLA, "insert into post_comments (post_id, text) values ($1, '👏')", [post(8)]);
  const { rows } = await as(DARIO, 'select kind from notifications');
  assert.deepEqual(rows.map(row => row.kind), ['comment']);

  await as(DARIO, "select give_cup('user', $1)", [CARLA]);
  const given = async user => (await as(user, "select jsonb_array_length(my_other_data() -> 'coppe_date') as n")).rows[0].n;
  assert.equal(await given(DARIO), 1);
  assert.equal(await given(CARLA), 0);
  await denied(as(null, 'select my_other_data()'));

  const remove = (user, age) => db.transaction(async tx => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(
      { sub: user, amr: age === null ? undefined : [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) - age }] })]);
    await tx.exec('set local role authenticated');
    await tx.query('select delete_account()');
  });
  await denied(remove(DARIO, null));
  await denied(remove(DARIO, 3600));
  await denied(as(null, 'select delete_account()'));
  await remove(DARIO, 5);
  const count = async sql => (await db.query(`select count(*)::int as n from ${sql}`, [DARIO])).rows[0].n;
  assert.equal(await count('auth.users where id = $1'), 0);
  assert.equal(await count('profiles where id = $1'), 0);
  assert.equal(await count('posts where author_id = $1'), 0);
  assert.equal(await count('cups where giver_id = $1'), 0);
  assert.equal((await db.query('select count(*)::int as n from profiles where id = $1', [CARLA])).rows[0].n, 1);
});

test('Paesi: 18 anni in India, Paese obbligatorio, iscrizioni chiudibili, posizione dei minorenni nascosta', async () => {
  const id = n => `00000000-0000-4000-8000-0000000001${n}`;
  const { rows: [d] } = await db.query("select (current_date - interval '17 years')::date::text as teen, (current_date - interval '18 years')::date::text as adult");
  await denied(signUp(id('01'), 'india17', true, { country: 'IN', birth_date: d.teen }), '23514');
  await signUp(id('01'), 'india18', true, { country: 'IN', birth_date: d.adult });
  await denied(signUp(id('02'), 'senza_paese', true, { country: '' }), '23514');
  await denied(signUp(id('02'), 'nome_paese', true, { country: 'Italia' }), '23514');
  await db.query("insert into country_rules (code, is_open) values ('ZZ', false)");
  await denied(signUp(id('02'), 'chiuso', true, { country: 'ZZ' }), '23514');
  await signUp(id('02'), 'teen', true, { birth_date: d.teen, show_location: true });
  assert.equal((await as(ANNA, 'select location from profiles where id = $1', [id('02')])).rows[0].location, '');
  await denied(as(id('02'), "update profile_private set country = 'IN' where id = $1", [id('02')]), '23514');
  await as(id('02'), "update profile_private set country = 'IT', city = 'Roma', birth_date = $2 where id = $1", [id('02'), d.teen]);
  assert.equal((await as(null, "select minimum_age from country_rules where code = 'IN'")).rows[0].minimum_age, 18);
  await denied(as(ANNA, "update country_rules set minimum_age = 16"));
});

test('segnalazioni: nascondere, rimuovere, sospendere, avvisare', async () => {
  const id = n => `00000000-0000-4000-8000-0000000002${n}`;
  const [EVA, FEDE, GAIA, HUGO] = ['01', '02', '03', '04'].map(id);
  for (const [user, name] of [[EVA, 'eva'], [FEDE, 'fede'], [GAIA, 'gaia'], [HUGO, 'hugo']]) await signUp(user, name, true, { allow_messages: true });
  await db.query("update profiles set created_at = now() - interval '10 days' where username in ('eva', 'fede', 'gaia')");
  await savePost(HUGO, post(9), 'Post offensivo');
  const report = (user, kind, target, reason = 'hate') => as(user, 'select report_content($1, $2, $3, $4)', [kind, target, reason, 'nota']);
  const sees = async user => (await as(user, 'select 1 from posts where id = $1', [post(9)])).rows.length;
  await denied(report(HUGO, 'post', post(9)));
  await denied(report(null, 'post', post(9)));
  await denied(as(EVA, 'select 1 from reports'));
  await denied(as(EVA, 'select list_reports()'));
  await denied(as(EVA, "select resolve_report('post', $1, 'remove', 'x', null)", [post(9)]));
  await denied(as(EVA, 'select lift_suspension($1)', [HUGO]));
  await report(EVA, 'post', post(9));
  await report(EVA, 'post', post(9));
  await report(FEDE, 'post', post(9));
  assert.equal(await sees(CARLA), 1, 'due segnalazioni non bastano');
  await report(GAIA, 'post', post(9));
  assert.equal(await sees(CARLA), 0, 'nascosto dopo tre persone');
  assert.equal(await sees(HUGO), 1, 'l’autore lo vede');
  assert.equal(await sees(ANNA), 1, 'l’amministratore lo vede');
  const { rows: [item] } = await as(ANNA, 'select kind, username, people::int, is_hidden from list_reports()');
  assert.deepEqual(item, { kind: 'post', username: 'hugo', people: 3, is_hidden: true });

  await as(ANNA, "select resolve_report('post', $1, 'reject', '', null)", [post(9)]);
  assert.equal(await sees(CARLA), 1, 'di nuovo visibile');
  assert.equal((await as(EVA, "select detail from notifications where kind = 'report_closed'")).rows[0].detail, 'reject');

  await report(EVA, 'post', post(9), 'minors');
  assert.equal(await sees(CARLA), 0, 'i casi sui minori si nascondono subito');
  await denied(as(ANNA, "select resolve_report('post', $1, 'suspend', '', 7)", [post(9)]), '22023');
  await as(ANNA, "select resolve_report('post', $1, 'suspend', 'Contenuto vietato', 7)", [post(9)]);
  assert.equal((await db.query('select 1 from posts where id = $1', [post(9)])).rows.length, 0);
  assert.equal((await as(HUGO, 'select reason from suspensions')).rows[0].reason, 'Contenuto vietato');
  assert.equal((await as(EVA, 'select 1 from suspensions')).rows.length, 0);
  assert.equal((await as(HUGO, "select detail from notifications where kind = 'suspended'")).rows[0].detail, 'Contenuto vietato');
  assert.equal((await as(EVA, 'select 1 from profiles where id = $1', [HUGO])).rows.length, 0, 'profilo sospeso nascosto');
  await denied(savePost(HUGO, '10000000-0000-4000-8000-000000000099', 'ancora'), 'P0403');
  await denied(as(HUGO, 'insert into post_comments (post_id, text) values ($1, $2)', [post(1), 'x']), 'P0403');
  await denied(as(HUGO, "select give_cup('user', $1)", [EVA]), 'P0403');
  await as(ANNA, 'select lift_suspension($1)', [HUGO]);
  await savePost(HUGO, '10000000-0000-4000-8000-000000000099', 'sono tornato');

  // Un messaggio può segnalarlo solo chi l'ha ricevuto; un amministratore non è sospendibile.
  await as(HUGO, 'insert into messages (recipient_id, text) values ($1, $2)', [EVA, 'messaggio']);
  const { rows: [message] } = await db.query('select id from messages where sender_id = $1', [HUGO]);
  await denied(report(FEDE, 'message', message.id));
  await report(EVA, 'message', message.id, 'harassment');
  await as(ANNA, "select resolve_report('message', $1, 'remove', 'Molestie', null)", [message.id]);
  await report(EVA, 'user', ANNA, 'other');
  await denied(as(ANNA, "select resolve_report('user', $1, 'suspend', 'x', 1)", [ANNA]), '22023');

  // Chi è bloccato e chi blocca non vedono più i contenuti l'uno dell'altro.
  await as(EVA, 'insert into user_blocks (blocked_id) values ($1)', [HUGO]);
  const count = async (user, author) => (await as(user, 'select 1 from posts where author_id = $1', [author])).rows.length;
  assert.equal(await count(EVA, HUGO), 0);
  assert.equal(await count(FEDE, HUGO), 1);

  await denied(as(GAIA, "insert into post_comments (post_id, text) select $1, 'x' from generate_series(1, 61)", [post(1)]), '54000');
});

test('«Per te»: gusti ricavati da soli, varietà, post visti, minorenni', async () => {
  const id = n => `00000000-0000-4000-8000-0000000003${n}`;
  const pid = n => `30000000-0000-4000-8000-0000000000${n}`;
  const [IO, UNO, DUE, TRE, TEEN] = ['01', '02', '03', '04', '05'].map(id);
  const { rows: [d] } = await db.query("select (current_date - interval '17 years')::date::text as teen");
  for (const [user, name] of [[IO, 'ioio'], [UNO, 'uno'], [DUE, 'due'], [TRE, 'tre']]) await signUp(user, name, true, { sport: '' });
  await signUp(TEEN, 'teen2', true, { sport: '', birth_date: d.teen });
  await db.exec("update profiles set created_at = now() - interval '60 days' where username in ('ioio','uno','due','tre','teen2')");
  const post = (user, n, text) => as(user, 'select save_post($1, $2, $3, $4)', [pid(n), text, '[]', 'it']);
  await post(UNO, 11, 'Che schiacciata! #basket'); await post(UNO, 12, 'LeBron in NBA'); await post(UNO, 13, 'Baloncesto hoy');
  await post(DUE, 21, 'Finale di tennis'); await post(DUE, 22, 'Allenamento di tenis'); await post(TRE, 31, 'Partita di calcio');
  await post(TEEN, 41, 'calcio'); await post(IO, 51, 'mio');
  const sports = (await db.query("select string_agg(coalesce(sport, '-'), ',' order by id) as s from posts where id::text like '3%'")).rows[0].s;
  assert.equal(sports, 'basket,basket,basket,tennis,tennis,calcio,calcio,-');
  assert.equal((await db.query("select guess_sport('calcio e tennis') as s")).rows[0].s, null, 'nel dubbio non sceglie');
  await denied(as(UNO, "update posts set sport = 'rugby' where id = $1", [pid(11)]));
  const feed = async (user = IO) => (await as(user, "select post_id from for_you('it')")).rows
    .filter(row => row.post_id.startsWith('3')).map(row => row.post_id.slice(-2));

  assert.equal((await feed()).length, 6);
  assert.ok(!(await feed()).some(n => ['51', '41'].includes(n)), 'né i propri né i minorenni non seguiti');
  await as(IO, 'insert into post_comments (post_id, text) values ($1, $2)', [pid(21), 'bravo']);
  await as(IO, 'insert into post_likes (post_id) values ($1)', [pid(21)]);
  assert.ok((await feed())[0].startsWith('2'), 'impara dai gesti');

  await as(IO, 'insert into follows (followed_id) values ($1)', [UNO]);
  assert.ok((await feed()).slice(0, 4).some(n => n.startsWith('2')), 'un solo autore non occupa tutto l’inizio');
  const first = (await feed())[0];
  await as(IO, 'select mark_seen($1::uuid[])', [`{${pid(first)}}`]);
  assert.notEqual((await feed())[0], first, 'il post già visto scende');
  assert.equal((await as(UNO, 'select 1 from post_views')).rows.length, 0);
  await denied(as(IO, 'insert into post_views (user_id, post_id) values ($1, $2)', [IO, pid(31)]));
  await denied(as(IO, 'update profile_private set personal_feed = true where id = $1', [IO]));

  await db.query('update profile_private set personal_feed = false where id = $1', [IO]);
  await as(IO, 'select mark_seen($1::uuid[])', [`{${pid(31)}}`]);
  assert.equal((await as(IO, 'select 1 from post_views where post_id = $1', [pid(31)])).rows.length, 0, 'chi si oppone non è tracciato');
  await as(TEEN, 'select mark_seen($1::uuid[])', [`{${pid(31)}}`]);
  assert.equal((await as(TEEN, 'select 1 from post_views')).rows.length, 0, 'spento per i minorenni');

  const mine = (await as(IO, 'select user_id from suggest_people()')).rows.map(row => row.user_id);
  assert.ok(mine.includes(DUE) && !mine.includes(UNO) && !mine.includes(TEEN) && !mine.includes(IO));
  await as(IO, 'insert into user_blocks (blocked_id) values ($1)', [TRE]);
  assert.ok(!(await feed()).includes('31'));
  await denied(as(null, "select for_you('it')"));
  await denied(as(IO, 'select liked_sports()'));
});

test('pagine del profilo: Bacheca e Galleria', async () => {
  const id = '10000000-0000-4000-8000-0000000000aa';
  const photo = { path: `${ANNA}/${id}/a.jpg`, type: 'image', name: 'a.jpg' };
  const save = (user, page, files, place = '', link = '') => as(user,
    "select public.save_post($1, 'Foto', $2, 'it', $3, $4, $5)", [id, JSON.stringify(files), page, place, link]);
  const read = async user => (await as(user, 'select page, place, link from posts where id = $1', [id])).rows;
  await denied(save(ANNA, 'gallery', []), '22023');                               // serve almeno un file
  await denied(save(ANNA, 'altro', [photo]), '23514');
  await denied(save(ANNA, 'gallery', [photo], '', 'javascript:alert(1)'), '23514');
  await denied(save(ANNA, 'gallery', [photo], 'x'.repeat(121)), '23514');
  await denied(save(null, 'gallery', [photo]));
  await save(ANNA, 'gallery', [photo], ' San Siro ', 'https://esempio.it/x');
  assert.deepEqual(await read(CARLA), [{ page: 'gallery', place: 'San Siro', link: 'https://esempio.it/x' }]);
  await save(ANNA, 'wall', [photo], 'Roma');                                      // la pagina non cambia
  assert.deepEqual(await read(ANNA), [{ page: 'gallery', place: 'Roma', link: '' }]);
  await denied(as(ANNA, "update posts set page = 'wall' where id = $1", [id]));
  assert.equal((await as(ANNA, 'select page from posts where id = $1', [post(1)])).rows[0].page, 'wall');
  await as(ANNA, 'delete from posts where id = $1', [id]);
});

test('profilo privato: si trova, ma i contenuti li vede solo chi è accettato', async () => {
  const id = n => `00000000-0000-4000-8000-0000000007${n}`;
  const [PIA, UGO, TEO, MIA] = ['01', '02', '03', '04'].map(id);
  await signUp(PIA, 'pia', false, { allow_messages: true });
  await signUp(UGO, 'ugo', true);
  await signUp(TEO, 'teo', true);
  const teen = new Date(); teen.setFullYear(teen.getFullYear() - 17);
  await signUp(MIA, 'mia', false, { birth_date: teen.toISOString().slice(0, 10) });
  const item = '10000000-0000-4000-8000-0000000007aa';
  const photo = `${PIA}/${item}/a.jpg`;
  await upload(PIA, photo);
  await savePost(PIA, item, 'Solo amici', [{ path: photo, type: 'image', name: 'a.jpg' }]);
  await as(PIA, "insert into stories (path, type) values ($1, 'image')", [`${PIA}/stories/s.jpg`]);
  const sees = async user => (await as(user, `select (select count(*) from posts where author_id = $1)::int as p, (select count(*) from stories where author_id = $1)::int as s,
    (select count(*) from post_attachments where post_id = $2)::int as a, (select count(*) from storage.objects where name = $3)::int as f,
    (select count(*) from profiles where id = $1)::int as c`, [PIA, item, photo])).rows[0];
  const card = { p: 0, s: 0, a: 0, f: 0, c: 1 };
  const all = { p: 1, s: 1, a: 1, f: 1, c: 1 };
  const ask = async (user, target) => (await as(user, 'select request_follow($1) as now', [target])).rows[0].now;
  const answer = (user, from, yes) => as(user, 'select answer_follow($1, $2)', [from, yes]);
  const news = async (user, kind) => (await as(user, 'select 1 from notifications where kind = $1', [kind])).rows.length;
  const people = async user => (await as(user, 'select * from new_people()')).rows;

  assert.deepEqual(await sees(UGO), card);
  await denied(as(UGO, 'insert into follows (followed_id) values ($1)', [PIA]));            // niente scorciatoie
  await denied(as(UGO, 'insert into follow_requests (target_id) values ($1)', [PIA]));
  await denied(as(UGO, 'insert into post_likes (post_id) values ($1)', [item]));
  await denied(as(UGO, "select give_cup('post', $1)", [item]));
  assert.equal((await as(UGO, 'select can_message($1) as m', [PIA])).rows[0].m, false);
  assert.equal(await ask(UGO, PIA), false);
  assert.equal(await ask(UGO, PIA), false);                                                  // ripetuta: un solo avviso
  assert.equal(await news(PIA, 'follow_request'), 1);
  assert.deepEqual(await sees(UGO), card, 'la richiesta da sola non basta');
  assert.equal((await as(TEO, 'select 1 from follow_requests')).rows.length, 0);
  await denied(answer(UGO, UGO, true), '22023');                                             // non si accetta da solo
  await denied(answer(TEO, UGO, true), '22023');
  assert.equal((await people(UGO)).find(row => row.user_id === PIA).requested, true);
  await answer(PIA, UGO, true);
  assert.deepEqual(await sees(UGO), all);
  assert.deepEqual(await sees(TEO), card);
  assert.equal(await news(UGO, 'follow_accepted'), 1);
  assert.equal((await as(UGO, 'select can_message($1) as m', [PIA])).rows[0].m, true);
  assert.ok(!(await people(UGO)).some(row => row.user_id === PIA));
  await as(PIA, 'delete from follows where follower_id = $1', [UGO]);                        // follower rimosso
  assert.deepEqual(await sees(UGO), card);

  await ask(TEO, PIA);
  await answer(PIA, TEO, false);
  assert.deepEqual(await sees(TEO), card);
  assert.equal(await news(TEO, 'follow_accepted'), 0);
  assert.equal(await ask(PIA, TEO), true, 'profilo pubblico: subito');
  await ask(TEO, PIA);
  await as(PIA, 'insert into user_blocks (blocked_id) values ($1)', [TEO]);
  assert.equal((await as(PIA, 'select 1 from follow_requests')).rows.length, 0);
  await denied(ask(TEO, PIA));

  // Un minorenne con profilo privato non è trovato né contattato dagli adulti.
  assert.equal((await as(UGO, 'select 1 from profiles where id = $1', [MIA])).rows.length, 0);
  await denied(ask(UGO, MIA));
  assert.ok(!(await people(UGO)).some(row => row.user_id === MIA));
  assert.equal((await as(UGO, 'select can_find($1) as f', [MIA])).rows[0].f, false);
  await denied(as(null, 'select * from new_people()'));
  await denied(as(null, 'select request_follow($1)', [PIA]));
});

test('torneo come profilo: pubblicano gli amministratori, vedono tutti, i follower sono riservati', async () => {
  const id = n => `00000000-0000-4000-8000-0000000008a${n}`;
  const [ORG, AIUTO, FAN, ALTRO] = [1, 2, 3, 4].map(id);
  await signUp(ORG, 'orga', false); // profilo privato
  await signUp(AIUTO, 'aiuto', true);
  await signUp(FAN, 'fan', true);
  await signUp(ALTRO, 'altro', true);
  const cup = (await as(ORG, "insert into tournaments (name, sport) values ('Coppa Profilo', 'calcio') returning id")).rows[0].id;
  await as(ORG, 'select add_tournament_admin($1, $2)', [cup, 'aiuto']);
  const item = n => `10000000-0000-4000-8000-0000000008a${n}`;
  const publish = (user, post, text, files = [], page = 'wall') => as(user, 'select save_post(p_id => $1, p_text => $2, p_attachments => $3, p_page => $4, p_tournament => $5)',
    [post, text, JSON.stringify(files), page, cup]);
  const count = async (user, sql, params = []) => (await as(user, `select count(*)::int as n from ${sql}`, params)).rows[0].n;
  const followers = async user => (await as(user, 'select tournament_followers($1)::int as n', [cup])).rows[0].n;

  await as(FAN, 'insert into tournament_follows (tournament_id) values ($1)', [cup]);
  await denied(as(ALTRO, 'insert into tournament_follows (tournament_id, user_id) values ($1, $2)', [cup, FAN]));
  assert.equal(await followers(ALTRO), 1);
  assert.equal(await count(ALTRO, 'tournament_follows'), 0, 'elenco nascosto agli altri');
  assert.equal(await count(AIUTO, 'tournament_follows'), 1);
  assert.equal(await count(ORG, "notifications where kind = 'tournament_follow'"), 1);
  await as(FAN, 'delete from tournament_follows');
  await as(FAN, 'insert into tournament_follows (tournament_id) values ($1)', [cup]);
  assert.equal(await count(ORG, "notifications where kind = 'tournament_follow'"), 1, 'un solo avviso');

  // Post del torneo: visibili a tutti anche se chi scrive ha il profilo privato; quelli personali no.
  const photo = `${ORG}/${item(1)}/a.jpg`;
  await upload(ORG, photo);
  await publish(ORG, item(1), 'Si parte!', [{ path: photo, type: 'image', name: 'a.jpg' }], 'gallery');
  await savePost(ORG, item(2), 'Personale');
  await publish(AIUTO, item(3), 'Da un amministratore');
  assert.equal(await count(ALTRO, 'posts where author_id = $1', [ORG]), 1);
  assert.equal(await count(ALTRO, 'storage.objects where name = $1', [photo]), 1);
  assert.equal(await count(FAN, "notifications where kind = 'tournament_post'"), 1, 'un solo avviso non letto');
  assert.equal(await count(ALTRO, "notifications where kind = 'tournament_post'"), 0);
  await as(ALTRO, 'insert into post_likes (post_id) values ($1)', [item(1)]);
  await as(ALTRO, "select give_cup('post', $1)", [item(1)]);
  assert.equal((await as(ALTRO, "select total::int as n from cup_totals(array[$1]::uuid[], '{}')", [item(1)])).rows[0].n, 1);
  await denied(as(ALTRO, "select give_cup('post', $1)", [item(2)]));
  await as(ALTRO, "select report_content('post', $1, 'other', 'prova')", [item(1)]);

  await denied(publish(ALTRO, item(4), 'Falso'));
  await denied(as(ALTRO, 'update posts set tournament_id = $1', [cup]));
  assert.equal((await as(ALTRO, 'delete from posts where id = $1 returning id', [item(3)])).rows.length, 0);
  await denied(publish(ORG, item(3), 'Riscritto da un altro'), '23505');
  await publish(AIUTO, item(3), 'Corretto');

  // Foto del torneo: solo dalla propria cartella e solo dagli amministratori.
  const logo = `${AIUTO}/avatar/logo.jpg`;
  const secret = `${BRUNO}/avatar/privata.jpg`;
  await upload(AIUTO, logo);
  await denied(as(ALTRO, 'select set_tournament_photo($1, $2)', [cup, `${ALTRO}/avatar/x.jpg`]));
  await denied(as(AIUTO, 'select set_tournament_photo($1, $2)', [cup, secret]));
  await denied(as(AIUTO, 'update tournaments set avatar_path = $1', [secret]));
  assert.equal(await count(ALTRO, 'storage.objects where name = $1', [logo]), 0);
  await as(AIUTO, 'select set_tournament_photo($1, $2)', [cup, logo]);
  assert.equal(await count(ALTRO, 'storage.objects where name = $1', [logo]), 1);

  // Chi non è più amministratore non modifica i post del torneo; l'organizzatore può toglierli.
  await as(ORG, 'delete from tournament_admins where user_id = $1', [AIUTO]);
  await denied(publish(AIUTO, item(3), 'Ancora io'));
  assert.equal((await as(ORG, 'delete from posts where id = $1 returning id', [item(3)])).rows.length, 1);
  assert.equal((await as(FAN, 'select my_other_data() as d')).rows[0].d.tornei_seguiti[0], cup);
  await denied(as(null, 'select tournament_followers($1)', [cup]));
  await as(ORG, 'delete from tournaments where id = $1', [cup]);
  assert.equal(await count(ORG, 'posts where author_id = $1', [ORG]), 1, 'resta il post personale');
});

test('diretta collegata a un torneo: visibile a tutti, un solo regalo per spettatore', async () => {
  const id = n => `00000000-0000-4000-8000-0000000009a${n}`;
  const [ORG, SPET, DELE, ALTRO] = [1, 2, 3, 4].map(id);
  await signUp(ORG, 'orgdiretta', false); // profilo privato
  await signUp(SPET, 'spettatore', true);
  await signUp(DELE, 'delegato', true);
  await signUp(ALTRO, 'altrodiretta', true);
  const create = async name => (await as(ORG, 'insert into tournaments (name, sport) values ($1, $2) returning id', [name, 'calcio'])).rows[0].id;
  const cup = await create('Coppa Dirette');
  const other = await create('Altra Coppa');
  const start = async (user, tournament) => {
    await as(user, 'update live_streams set ended_at = now() where author_id = $1 and ended_at is null', [user]);
    return (await as(user, "insert into live_streams (provider, video_ref, title, tournament_id) values ('twitch', 'canale_uno', 'Finale', $1) returning id", [tournament])).rows[0].id;
  };
  const sees = async (user, live) => (await as(user, 'select 1 from live_streams where id = $1', [live])).rows.length;
  const gift = (user, live) => as(user, 'select give_stream_gift($1)', [live]);
  const total = async () => Number((await as(ALTRO, 'select tournament_gifts($1) as n', [cup])).rows[0].n);

  await denied(start(ALTRO, cup));
  assert.equal((await as(ALTRO, 'select * from my_live_tournaments()')).rows.length, 0);
  assert.equal((await as(ORG, 'select * from my_live_tournaments()')).rows.length, 2);

  const personal = await start(ORG, null);
  assert.equal(await sees(SPET, personal), 0, 'privato e senza torneo: nascosta');
  await denied(gift(SPET, personal));

  const live = await start(ORG, cup);
  assert.equal(await sees(SPET, live), 1);
  await gift(SPET, live);
  await denied(gift(SPET, live), '23505');
  await denied(gift(ORG, live));
  await denied(as(SPET, 'insert into live_gifts (tournament_id, stream_id, giver_id) values ($1, $2, $3)', [cup, live, SPET]));
  await denied(as(SPET, 'update live_streams set tournament_id = $1', [other]));
  await gift(ALTRO, live);
  assert.equal(await total(), 2);

  // Diretta caduta e ripartita: niente secondo regalo. In un altro torneo sì.
  const again = await start(ORG, cup);
  await denied(gift(SPET, live));                      // conclusa
  await denied(gift(SPET, again), '23505');
  await db.query("update live_gifts set created_at = now() - interval '3 hours' where giver_id = $1", [SPET]);
  await gift(SPET, again);
  assert.equal(await total(), 3);
  await gift(SPET, await start(ORG, other));

  // Un partecipante delegato può trasmettere, ma non regalare a sé stesso.
  await db.query('insert into tournament_players (tournament_id, user_id, role, can_stream) values ($1, $2, $3, true)', [cup, DELE, 'referee']);
  const byDelegate = await start(DELE, cup);
  await denied(gift(DELE, byDelegate));
  await gift(ALTRO, byDelegate).catch(error => assert.equal(error.code, '23505'));
  await as(SPET, 'insert into user_blocks (blocked_id) values ($1)', [DELE]);
  await denied(gift(SPET, byDelegate));
  await denied(as(null, 'select give_stream_gift($1)', [byDelegate]));
  await db.query("update tournaments set finished_at = now(), champion = 'x' where id = $1", [cup]);
  await denied(start(DELE, cup));
});

test('pallavolo e padel: tornei, campi e sport ricavato dal testo', async () => {
  const guess = async text => (await db.query('select guess_sport($1) as s', [text])).rows[0].s;
  for (const [text, sport] of [['Stasera pallavolo!', 'pallavolo'], ['Match de volley', 'pallavolo'], ['Partita di padel', 'padel'], ['Pádel mañana', 'padel'], ['Tennis e padel', null]]) assert.equal(await guess(text), sport, text);
  for (const sport of ['pallavolo', 'padel']) await as(ANNA, 'insert into tournaments (name, sport) values ($1, $2)', ['Coppa ' + sport, sport]);
  await denied(as(ANNA, "insert into tournaments (name, sport) values ('Coppa', 'scacchi')"), '23514');
});

test('sponsorizzazione: solo chi gestisce il sito, una sola edizione', async () => {
  const cup = (await as(ANNA, "insert into tournaments (name, sport) values ('Coppa Sponsor', 'padel') returning id")).rows[0].id;
  const prize = async () => (await as(BRUNO, 'select sponsored_prize as p from tournaments where id = $1', [cup])).rows[0].p;
  await db.query('delete from app_admins');
  await denied(as(ANNA, 'select set_sponsorship($1, 200)', [cup]));
  await denied(as(ANNA, 'update tournaments set sponsored_prize = 200 where id = $1', [cup]));
  await denied(as(ANNA, "insert into tournaments (name, sport, sponsored_prize) values ('Finta', 'padel', 200)"));
  await denied(as(null, 'select set_sponsorship($1, 200)', [cup]));
  await db.query('insert into app_admins values ($1)', [BRUNO]);
  await denied(as(BRUNO, 'select set_sponsorship($1, 0)', [cup]), '23514');
  await as(BRUNO, 'select set_sponsorship($1, 200)', [cup]);
  assert.equal(await prize(), 200);
  await db.query("update tournaments set finished_at = now(), champion = 'x' where id = $1", [cup]);
  await denied(as(BRUNO, 'select set_sponsorship($1, 500)', [cup]), '22023');
  assert.equal(await prize(), 200, 'resta sul torneo concluso');
  await db.query('update tournaments set season = season + 1, finished_at = null, champion = null where id = $1', [cup]);
  assert.equal(await prize(), null, 'la nuova edizione riparte senza');
  await db.query('delete from app_admins');
});

test('negozio: la richiesta la leggono solo chi la invia e chi gestisce il sito', async () => {
  const send = (user, name = 'Bottega Sport', link = '', contact = 'anna@example.test', text = 'Vendo maglie e scarpe') =>
    as(user, 'select send_shop_request($1, $2, $3, $4)', [name, link, contact, text]);
  const read = async user => (await as(user, 'select id, shop_name from shop_requests')).rows;
  await db.query('delete from app_admins');
  await db.query('insert into app_admins values ($1)', [BRUNO]);
  await send(ANNA, ' Bottega Sport ', 'https://www.esempio.it/');
  assert.deepEqual((await read(ANNA)).map(row => row.shop_name), ['Bottega Sport']);
  assert.equal((await read(CARLA)).length, 0);
  await denied(read(null));
  await denied(send(null));
  await denied(as(CARLA, "insert into shop_requests (user_id, shop_name, contact, message) values ($1, 'Finto', 'x@x.it', 'testo lungo abbastanza')", [ANNA]));
  await denied(as(ANNA, "update shop_requests set shop_name = 'Altro'"));
  await denied(send(ANNA, 'Negozio', 'javascript:alert(1)'), '23514');
  await denied(send(ANNA, 'Negozio', '', 'x'), '23514');
  await denied(send(ANNA, 'Negozio', '', 'a@b.it', 'corto'), '23514');
  await send(ANNA); await send(ANNA);
  await denied(send(ANNA), '54000');
  assert.equal((await as(BRUNO, "select 1 from notifications where kind = 'shop_request'")).rows.length, 1);
  await denied(as(ANNA, 'select * from list_shop_requests()'));
  const { rows: list } = await as(BRUNO, 'select * from list_shop_requests()');
  assert.equal(list.length, 3);
  assert.equal(list[0].username, 'anna');
  await denied(as(ANNA, 'select close_shop_request($1)', [list[0].id]));
  await as(CARLA, 'delete from shop_requests');
  assert.equal((await read(ANNA)).length, 3);
  await as(BRUNO, 'select close_shop_request($1)', [list[0].id]);
  await as(ANNA, 'delete from shop_requests where id = $1', [list[1].id]);
  assert.equal((await read(ANNA)).length, 1);
  const TEEN = '00000000-0000-4000-8000-0000005009e1';
  await signUp(TEEN, 'teenshop', true, {birth_date:`${new Date().getFullYear() - 17}-01-02`});
  await denied(send(TEEN));
  await db.query("insert into suspensions (user_id, reason) values ($1, 'prova')", [CARLA]);
  await denied(send(CARLA), 'P0403');
  await db.query('delete from suspensions where user_id = $1', [CARLA]);
  await db.query('delete from app_admins');
});

test('segnalazioni chiuse da oltre 12 mesi: cancellate alla prima visita', async () => {
  const add = (status, age) => db.query(`insert into reports (kind, target, reason, content, status, decided_at)
    values ('post', gen_random_uuid(), 'other', '{"text":"vecchia"}', $1, now() - $2::interval)`, [status, age]);
  await add('removed', '13 months'); await add('rejected', '11 months'); await add('open', '13 months');
  await db.query('delete from activity_days where user_id = $1', [ANNA]);
  await as(ANNA, 'select record_visit()');
  const { rows } = await db.query("select status from reports where content->>'text' = 'vecchia' order by status");
  assert.deepEqual(rows.map(row => row.status), ['open', 'rejected']);
});

test('Paesi chiusi: niente nuove iscrizioni, gli altri restano aperti', async () => {
  const { rows } = await db.query("select code from country_rules where not is_open and code <> 'ZZ' order by code");
  assert.deepEqual(rows.map(row => row.code), ['AE', 'GA', 'GB', 'TR']);
  await denied(signUp('00000000-0000-4000-8000-0000006009e1', 'londra', true, {country:'GB'}), '23514');
  await signUp('00000000-0000-4000-8000-0000006009e2', 'parigi', true, {country:'FR'});
});

test('firma dei documenti: salvata, privata e non modificabile', async () => {
  const id = '00000000-0000-4000-8000-0000006009e3';
  await signUp(id, 'firmataria', true, {terms_version:'2026-12-30', terms_signature:'  Sara Neri '});
  const { rows: [row] } = await as(id, 'select terms_version, terms_signature, terms_accepted_at from profile_private');
  assert.equal(row.terms_version, '2026-12-30');
  assert.equal(row.terms_signature, 'Sara Neri');
  assert.ok(row.terms_accepted_at);
  assert.equal((await as(ANNA, 'select 1 from profile_private where id = $1', [id])).rows.length, 0);
  await denied(as(id, "update profile_private set terms_signature = 'Altro Nome'"));
  await denied(as(id, "update profile_private set terms_version = 'x'"));
});

test('account di prova nascosti: li vede solo chi li conosce già, loro entrano come prima', async () => {
  const [TEST, NEW, FRIEND] = ['a', 'b', 'c'].map(n => `00000000-0000-4000-8000-0000007009e${n}`);
  await signUp(TEST, 'provaamico', true); await signUp(NEW, 'azienda', true); await signUp(FRIEND, 'conoscente', true);
  await savePost(TEST, '10000000-0000-4000-8000-0000000070a1', 'prova');
  await as(FRIEND, 'select request_follow($1)', [TEST]);
  const sees = async (user, sql) => (await as(user, sql, [TEST])).rows.length;
  const profile = 'select 1 from profiles where id = $1', posts = 'select 1 from posts where author_id = $1';
  const people = 'select 1 from new_people() where user_id = $1', count = 'select 1 from follow_counts($1)';
  for(const sql of [profile, posts, people, count]) assert.equal(await sees(NEW, sql), 1);
  await db.query('insert into hidden_profiles (user_id) values ($1)', [TEST]);
  await db.query('insert into app_admins (user_id) values ($1)', [NEW]);
  for(const sql of [profile, posts, people, count]) assert.equal(await sees(NEW, sql), 0);
  await db.query('delete from app_admins');
  for(const sql of [profile, posts, people, count]) assert.equal(await sees(NEW, sql), 0);
  assert.equal((await as(NEW, 'select can_message($1) as ok', [TEST])).rows[0].ok, false);
  for(const sql of [profile, posts]) assert.equal(await sees(FRIEND, sql), 1);
  for(const sql of [profile, posts]) assert.equal(await sees(TEST, sql), 1);
  await denied(as(NEW, 'select 1 from hidden_profiles'));
  await denied(as(null, 'select is_hidden($1)', [TEST]));
  await db.query('delete from hidden_profiles');
  for(const sql of [profile, posts, people]) assert.equal(await sees(NEW, sql), 1);
});

test('pagine ufficiali: pubblica solo l’amministratore, tutti vedono, seguono e ricevono un avviso', async () => {
  const [ADMIN, USER, OTHER] = ['a', 'b', 'c'].map(n => `00000000-0000-4000-8000-0000007019e${n}`);
  await signUp(ADMIN, 'gestore', false); await signUp(USER, 'lettore', true); await signUp(OTHER, 'curioso', true);
  await db.query('insert into app_admins (user_id) values ($1)', [ADMIN]);
  const pages = (await as(USER, 'select * from list_official_pages()')).rows;
  assert.equal(pages.length, 10);
  const page = pages[0].id, id = n => `10000000-0000-4000-8000-00000007190${n}`;
  const publish = (user, n, extra = '') => as(user, `select save_post(p_id => $1, p_text => $2, p_attachments => '[]', p_official => $3 ${extra})`, [id(n), 'Titolo\nTesto', page]);
  await denied(publish(USER, 1));
  await denied(as(USER, "insert into official_pages (slug, name, icon, description, position) values ('x','x','x','x',1)"));
  await as(USER, 'insert into official_follows (page_id) values ($1)', [page]);
  await publish(ADMIN, 1); await publish(ADMIN, 2);
  // Chi gestisce ha un profilo privato: i post delle pagine si vedono lo stesso, quelli personali no.
  await savePost(ADMIN, id(3), 'personale');
  assert.deepEqual((await as(USER, 'select official_id from posts where author_id = $1', [ADMIN])).rows.map(row => row.official_id), [page, page]);
  const notes = (await as(USER, "select detail from notifications where kind = 'official_post'")).rows;
  assert.deepEqual(notes, [{detail:pages[0].name}]);
  const mine = (await as(USER, 'select * from list_official_pages()')).rows[0], theirs = (await as(OTHER, 'select * from list_official_pages()')).rows[0];
  assert.deepEqual([Number(mine.followers), mine.following, Number(theirs.followers), theirs.following], [1, true, 1, false]);
  assert.equal((await as(OTHER, 'select 1 from official_follows')).rows.length, 0);
  // Pagina affidata a un iscritto: pubblica solo lì, si vede il suo nome e non può passarla ad altri.
  await denied(as(OTHER, 'update official_pages set manager_id = auth.uid()'));
  await db.query('update official_pages set manager_id = $1 where id = $2', [OTHER, page]);
  await publish(OTHER, 4);
  await denied(as(OTHER, `select save_post(p_id => $1, p_text => 'x', p_attachments => '[]', p_official => $2)`, [id(5), pages[1].id]));
  await denied(publish(USER, 6));
  const given = (await as(OTHER, 'select * from list_official_pages()')).rows;
  assert.deepEqual([given[0].manager, given[0].managed, given[1].manager, given[1].managed], ['curioso', true, null, false]);
  assert.equal((await as(USER, 'select * from list_official_pages()')).rows[0].managed, false);
  await as(OTHER, 'select update_official_page($1, $2)', [page, ' Nuova descrizione ']);
  await as(OTHER, 'select set_official_photo($1, $2)', [page, `${OTHER}/avatar/x.jpg`]);
  await denied(as(OTHER, 'select set_official_photo($1, $2)', [page, `${USER}/avatar/x.jpg`]));
  for(const user of [USER, null]){
    await denied(as(user, 'select update_official_page($1, $2)', [page, 'x']));
    await denied(as(user, 'select set_official_photo($1, null)', [page]));
  }
  const edited = (await as(USER, 'select * from list_official_pages()')).rows[0];
  assert.deepEqual([edited.description, edited.avatar_path], ['Nuova descrizione', `${OTHER}/avatar/x.jpg`]);
  await db.query('update official_pages set manager_id = null');
  await denied(publish(OTHER, 7));
  await denied(as(null, 'select list_official_pages()'));
  // I primi 20 post si inseriscono una volta sola, due per pagina.
  await db.query('delete from posts where official_id is not null');
  const seed = readFileSync(new URL('../supabase/primi_post.sql', import.meta.url), 'utf8');
  await db.exec(seed); await db.exec(seed);
  const counts = (await db.query('select count(*)::int as n from posts where official_id is not null group by official_id')).rows;
  assert.equal(counts.length, 10); assert.ok(counts.every(row => row.n === 2));
  assert.ok((await db.query("select bool_and(position(chr(10) in text) > 0 and position('\\n' in text) = 0) as ok from posts where official_id is not null")).rows[0].ok);
  await db.query('delete from posts where official_id is not null'); await db.query('delete from app_admins');
});

test('giocatori scritti a mano: solo gli amministratori di un torneo in corso, al massimo 40 per squadra', async () => {
  const [CAPO, ALTRA] = ['1', '2'].map(n => `00000000-0000-4000-8000-0000007020e${n}`);
  await signUp(CAPO, 'capo_rosa', true); await signUp(ALTRA, 'altra_rosa', true);
  const cup = '20000000-0000-4000-8000-000000702001', other = '20000000-0000-4000-8000-000000702002';
  for(const [id, owner] of [[cup, CAPO], [other, ALTRA]]) await db.query("insert into tournaments (id, owner_id, name, sport) values ($1, $2, 'Torneo rosa', 'calcio')", [id, owner]);
  const team = (await db.query("insert into tournament_teams (tournament_id, name) values ($1, 'Aquile') returning id", [cup])).rows[0].id;
  const add = (user, name, number = null, tournament = cup) => as(user, 'insert into tournament_roster (tournament_id, team_id, name, number) values ($1, $2, $3, $4)', [tournament, team, name, number]);
  await add(CAPO, 'Mario R.', 10);
  await denied(add(CAPO, ' mario r. '), '23505');
  await denied(add(ALTRA, 'Intruso'));
  await denied(add(ALTRA, 'Intruso', null, other), '23503'); // squadra di un altro torneo
  await denied(add(null, 'Anonimo'));
  await denied(add(CAPO, 'x'), '23514');
  assert.deepEqual((await as(ALTRA, 'select name, number from tournament_roster where tournament_id = $1', [cup])).rows, [{name:'Mario R.', number:10}]);
  await as(ALTRA, 'delete from tournament_roster where tournament_id = $1', [cup]);
  assert.equal((await db.query('select 1 from tournament_roster where tournament_id = $1', [cup])).rows.length, 1);
  await as(CAPO, "insert into tournament_roster (tournament_id, team_id, name) select $1, $2, 'Gioc ' || n from generate_series(2, 40) n", [cup, team]);
  await denied(add(CAPO, 'Di troppo'), '23514');
  await as(CAPO, "delete from tournament_roster where name = 'Gioc 40'");
  await db.query("update tournaments set finished_at = now(), champion = 'Aquile' where id = $1", [cup]);
  await denied(add(CAPO, 'Tardi'));
  await db.query('delete from tournaments where id in ($1, $2)', [cup, other]);
  assert.equal((await db.query('select 1 from tournament_roster where team_id = $1', [team])).rows.length, 0);
});

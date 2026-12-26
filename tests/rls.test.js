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
    city: 'Milano', country: 'Italia', birth_date: '1990-01-02',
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
});

test('profili: pubblici visibili, privati e dati personali no', async () => {
  const { rows } = await as(CARLA, 'select username from profiles order by username');
  assert.deepEqual(rows.map(r => r.username), ['anna', 'carla']);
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

test('foto profilo: solo la propria, visibile con il profilo pubblico', async () => {
  const photo = `${ANNA}/avatar/a.jpg`;
  const visible = async user =>
    (await as(user, 'select 1 from storage.objects where name = $1', [photo])).rows.length === 1;
  await upload(ANNA, photo);
  assert.equal(await visible(CARLA), false);
  await as(ANNA, 'update profiles set avatar_path = $2 where id = $1', [ANNA, photo]);
  assert.equal(await visible(CARLA), true);
  await denied(as(CARLA, 'update profiles set avatar_path = $2 where id = $1', [CARLA, `${BRUNO}/x.jpg`]), '23514');
  await as(ANNA, 'update profiles set is_public = false where id = $1', [ANNA]);
  assert.equal(await visible(CARLA), false);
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

test('età minima: sotto i 14 anni registrazione e modifica respinte', async () => {
  const id = '00000000-0000-4000-8000-0000000000e1';
  const { rows: [d] } = await db.query(
    "select (current_date - interval '14 years')::date::text as ok, (current_date - interval '14 years' + interval '1 day')::date::text as young");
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
    { first_name: 'Nome', last_name: 'Cognome', sport: null, role: '', location: 'Milano, Italia' });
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
  assert.equal(await counts(CARLA, BRUNO), undefined, 'profilo privato');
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

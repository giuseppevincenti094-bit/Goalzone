// Prova supabase-api.js contro un progetto Supabase di SVILUPPO con due utenti
// fittizi già confermati. Saltato se mancano le variabili SUPABASE_TEST_*.
// Crea ed elimina soltanto i propri post; rende pubblico il profilo A e privato B.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import '../supabase-api.js';

const env = process.env;
const required = ['SUPABASE_TEST_URL', 'SUPABASE_TEST_PUBLISHABLE_KEY', 'SUPABASE_TEST_EMAIL_A',
  'SUPABASE_TEST_EMAIL_B', 'SUPABASE_TEST_PASSWORD'];
const missing = required.filter(name => !env[name]);

test('due utenti reali: post, allegati, like, commenti e isolamento',
  { skip: missing.length ? `mancano ${missing.join(', ')}` : false }, async () => {
    const config = readFileSync(new URL('../supabase-config.js', import.meta.url), 'utf8');
    assert.ok(!config.includes(new URL(env.SUPABASE_TEST_URL).host),
      'SUPABASE_TEST_URL è il progetto usato dall’app: servirebbe un progetto di sviluppo.');

    const connect = () => createClient(env.SUPABASE_TEST_URL, env.SUPABASE_TEST_PUBLISHABLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } });
    const [a, b] = [connect(), connect()].map(globalThis.createGoalzoneApi);
    const anon = connect();

    await assert.rejects(a.signIn(env.SUPABASE_TEST_EMAIL_A, 'password-errata'), /Email o password errata/);
    await a.signIn(env.SUPABASE_TEST_EMAIL_A, env.SUPABASE_TEST_PASSWORD);
    await b.signIn(env.SUPABASE_TEST_EMAIL_B, env.SUPABASE_TEST_PASSWORD);
    const setPublic = async (api, publicProfile) => {
      const account = await api.loadAccount();
      await api.updateAccount({ ...account, privacy: { ...account.privacy, publicProfile } });
      return api.loadAccount();
    };
    const accountA = await setPublic(a, true);
    const accountB = await setPublic(b, false);
    assert.equal(accountA.privacy.publicProfile, true);

    const png = new File([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])], 'foto.png', { type: 'image/png' });
    const [idA, idB] = [crypto.randomUUID(), crypto.randomUUID()];
    const find = async (api, id) => (await api.listPosts()).find(post => post.id === id);
    try {
      await a.savePost({ id: idA, text: 'Post di prova A', attachments: [{ type: 'image', name: 'foto.png', file: png }] });
      await b.savePost({ id: idB, text: 'Post di prova B', attachments: [{ type: 'image', name: 'foto.png', file: png }] });

      const seenByB = await find(b, idA);
      assert.equal(seenByB.own, false);
      assert.equal((await fetch(seenByB.attachments[0].url)).status, 200);
      assert.equal(await find(a, idB), undefined, 'il post del profilo privato non è visibile');

      await b.setLike(idA, true);
      await b.addComment(idA, 'Commento di prova');
      const liked = await find(a, idA);
      assert.deepEqual([liked.likes, liked.liked], [1, false]);
      assert.equal(liked.comments[0].author, 'Utente privato');
      await b.setLike(idA, false);
      assert.equal((await find(a, idA)).likes, 0);

      // Accessi negati.
      const pathB = (await find(b, idB)).attachments[0].path;
      assert.ok((await a.client.storage.from('post-media').download(pathB)).error, 'file privato non scaricabile');
      assert.ok((await a.client.storage.from('post-media')
        .upload(`${accountB.id}/intruso.png`, png, { contentType: 'image/png' })).error, 'cartella altrui non scrivibile');
      await assert.rejects(b.deletePost(seenByB));
      await assert.rejects(b.savePost({ id: idA, text: 'X', attachments: [] }));
      assert.equal((await b.client.from('profile_private').select('id').eq('id', accountA.id)).data.length, 0);
      assert.ok((await anon.from('posts').select('id')).error, 'anon non legge');
      assert.ok((await anon.from('posts').insert({ text: 'X' })).error, 'anon non scrive');
      assert.equal((await find(a, idA)).text, 'Post di prova A');

      // Modifica: l'allegato rimosso sparisce anche dallo Storage.
      const before = await find(a, idA);
      await a.savePost({ id: idA, text: 'Aggiornato', attachments: [] }, before);
      assert.deepEqual((await find(a, idA)).attachments, []);
      assert.ok((await a.client.storage.from('post-media').download(before.attachments[0].path)).error);
    } finally {
      for (const [api, id] of [[a, idA], [b, idB]]) {
        const post = await find(api, id);
        if (post) await api.deletePost(post);
        await api.signOut();
      }
    }
  });

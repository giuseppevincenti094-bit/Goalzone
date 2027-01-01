import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkLegal, configSource } from '../scripts/build.mjs';

const url = 'https://esempio.supabase.co';
const jwt = role => `x.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.x`;

test('la build accetta solo chiavi pubblicabili', () => {
  assert.equal(configSource({}), null);
  assert.match(configSource({ SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x' }), /sb_publishable_x/);
  assert.match(configSource({ SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: jwt('anon') }), /esempio/);
  for (const key of ['sb_secret_x', jwt('service_role'), 'altro']) {
    assert.throws(() => configSource({ SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key }), /pubblicabile/);
  }
  assert.throws(() => configSource({ SUPABASE_URL: url }), /sia SUPABASE_URL/);
});

test('il frontend non contiene chiavi segrete', () => {
  for (const file of ['index.html', 'campi.html', 'tornei.js', 'dirette.js', 'coppe.js', 'emoji.js', 'fotocamera.js', 'impostazioni.js', 'formazione.js', 'paesi.js', 'i18n.js', 'traduzioni.js', 'sicurezza.js', 'amici.js', 'pagine.js', 'ufficiali.js', 'benvenuto.js', 'negozio.js', 'legale.js', 'app.js', 'schermo.js', 'sw.js', 'supabase-api.js', 'verifica.js', 'supabase-config.js']) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /sb_secret_[A-Za-z0-9]|eyJ[A-Za-z0-9_-]{20,}/, file);
  }
});

test('la produzione rifiuta informativa e termini incompleti', () => {
  const draft = 'Titolare: [DA COMPILARE: nome]';
  assert.throws(() => checkLegal(draft, 'privacy.html', { VERCEL_ENV: 'production' }), /da compilare/);
  checkLegal(draft, 'privacy.html', { VERCEL_ENV: 'preview' });
  checkLegal('Titolare: Nome', 'privacy.html', { VERCEL_ENV: 'production' });
});

test('tornei: calendario completo e classifica corretta', async () => {
  await import('../tornei.js');
  for (const n of [2, 5, 16]) {
    const matches = globalThis.roundRobin([...Array(n).keys()], false);
    assert.equal(new Set(matches.map(m => [m.home, m.away].sort().join())).size, n * (n - 1) / 2);
    for (const { round } of matches) {
      const busy = matches.filter(m => m.round === round).flatMap(m => [m.home, m.away]);
      assert.equal(new Set(busy).size, busy.length);
    }
  }
  const match = (home_team, away_team, home_score, away_score) => ({ home_team, away_team, home_score, away_score });
  const table = globalThis.tournamentStandings([{ id: 1, name: 'A' }, { id: 2, name: 'B' }, { id: 3, name: 'C' }],
    [match(1, 2, 2, 0), match(2, 3, 1, 1), match(1, 3, null, null)], 3, 1);
  assert.deepEqual(table.map(row => [row.name, row.points, row.played]), [['A', 3, 1], ['C', 1, 1], ['B', 1, 2]]);
});

test('l’anteprima dei link usa un’immagine esistente', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const image = page.match(/og:image" content="https:\/\/thestadium\.live\/([^"]+)"/)[1];
  assert.ok(readFileSync(new URL(`../${image}`, import.meta.url)).length > 1000);
});

test('traduzioni: ogni frase ha tutte le lingue e gli stessi segnaposto', async () => {
  await import('../traduzioni.js');
  const slots = text => [...new Set(text.match(/\{\d\}/g) || [])].sort().join();
  for (const [source, versions] of Object.entries(globalThis.STADIUM_TEXTS)) assert.equal(versions.filter(Boolean).length, 5, source);
  for (const [source, ...versions] of globalThis.STADIUM_PATTERNS) {
    assert.equal(versions.filter(Boolean).length, 5, source);
    // I messaggi di errore generici non ripetono la parte variabile.
    if (/^(Impossibile \{0\}|\{0\} non )/.test(source)) continue;
    for (const text of versions) assert.equal(slots(text), slots(source), source);
  }
});

test('libreria di Supabase: stessa impronta nella pagina e nella pubblicazione, file alterati rifiutati', async () => {
  const { LIBRARY, checkLibrary } = await import('../scripts/build.mjs');
  const page = (await import('node:fs')).readFileSync('index.html', 'utf8');
  assert.ok(page.includes(`<script src="./supabase.js" integrity="${LIBRARY.integrity}"></script>`));
  assert.throws(() => checkLibrary('alterata'), /impronta/);
  assert.doesNotMatch(page, /googleapis|gstatic|jsdelivr/);
});

test('la versione dei documenti firmata all’iscrizione è la data di termini e privacy', () => {
  const version = /LEGAL_VERSION = '(.+?)'/.exec(readFileSync('index.html', 'utf8'))[1];
  const [year, month, day] = version.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('it-IT', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
  for (const page of ['termini.html', 'privacy.html']) assert.ok(readFileSync(page, 'utf8').includes(date), page);
});

test('pagine pubbliche: guide complete, link interni validi, calendario corretto', async () => {
  const { guidePages, readGuides } = await import('../scripts/guide.mjs');
  const script = readFileSync('guide/calendario.js', 'utf8');
  const guides = readGuides(readFileSync('guide/testi.txt', 'utf8'));
  const files = guidePages(guides, script);
  assert.ok(guides.length >= 15);
  const paths = new Set(['/', '/campi.html', '/privacy.html', '/termini.html', '/guide/stile.css', ...Object.keys(files).map(file => '/' + file.replace('index.html', ''))]);
  for (const [file, html] of Object.entries(files)) {
    for (const [, href] of html.matchAll(/href="(\/[^"#]*)"/g)) assert.ok(paths.has(href) || href.startsWith('/icons/'), `${file}: ${href}`);
    if (file.endsWith('.html')) { assert.equal(html.match(/<h1/g).length, 1, file); assert.ok(!/\*\*|^## /m.test(html), file); }
  }
  for (const guide of guides) assert.ok(guide.body.join(' ').split(/\s+/).length > 380 && guide.description.length < 170, guide.slug);
  const roundRobin = new Function(script + ';return roundRobin;')();
  for (let n = 3; n <= 20; n++) {
    const teams = Array.from({ length: n }, (_, i) => 'S' + i), rounds = roundRobin(teams, false), met = new Set();
    assert.equal(rounds.length, n % 2 ? n : n - 1);
    for (const { matches, rest } of rounds) {
      assert.deepEqual([...matches.flat(), ...(rest ? [rest] : [])].sort(), [...teams].sort());
      for (const pair of matches) met.add([...pair].sort().join());
    }
    assert.equal(met.size, n * (n - 1) / 2);
    assert.equal(roundRobin(teams, true).length, rounds.length * 2);
  }
});

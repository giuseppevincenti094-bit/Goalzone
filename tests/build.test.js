import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { configSource } from '../scripts/build.mjs';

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
  for (const file of ['index.html', 'supabase-api.js', 'supabase-config.js']) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /sb_secret_[A-Za-z0-9]|eyJ[A-Za-z0-9_-]{20,}/, file);
  }
});

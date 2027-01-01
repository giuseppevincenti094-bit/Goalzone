// Copia in dist/ i soli file dell'app. Se SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY
// sono impostate, sostituiscono i valori di supabase-config.js: così gli ambienti
// Preview e Production possono usare progetti Supabase diversi.
import { createHash } from 'node:crypto';
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { writeGuides } from './guide.mjs';

// Chiave pubblica del controllo anti-robot di thestadium.live (Cloudflare Turnstile). La chiave segreta sta solo in Supabase.
export const TURNSTILE_SITE_KEY = '0x4AAAAAAHJT3wFzITt4FzRX';

export function configSource(env) {
  const captchaKey = env.TURNSTILE_SITE_KEY?.trim();
  const url = env.SUPABASE_URL?.trim();
  const key = env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url && !key) {
    if (captchaKey) throw new Error('TURNSTILE_SITE_KEY richiede anche SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY.');
    return null;
  }
  if (!url || !key) throw new Error('Imposta sia SUPABASE_URL sia SUPABASE_PUBLISHABLE_KEY, oppure nessuna delle due.');
  if (new URL(url).protocol !== 'https:') throw new Error('SUPABASE_URL deve iniziare con https://');
  // Il file generato è pubblico: accetta solo chiavi pubblicabili (o la vecchia chiave anon).
  if (!key.startsWith('sb_publishable_') && jwtRole(key) !== 'anon') {
    throw new Error('SUPABASE_PUBLISHABLE_KEY non è una chiave pubblicabile: non usare chiavi segrete nel frontend.');
  }
  return `window.STADIUM_SUPABASE = ${JSON.stringify({ url, publishableKey: key, ...(captchaKey && { captchaKey }) })};\n`;
}

// Impedisce di pubblicare in produzione informativa e termini incompleti.
export function checkLegal(text, file, env) {
  if (env.VERCEL_ENV === 'production' && text.includes('[DA COMPILARE')) {
    throw new Error(`${file} contiene parti da compilare: completala prima di pubblicare.`);
  }
}

// Libreria di Supabase: la scarica il server di pubblicazione, così il telefono degli utenti non contatta altri siti.
// L'impronta (la stessa scritta in index.html) garantisce che il file non sia stato cambiato.
export const LIBRARY = {
  url: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js',
  integrity: 'sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p'
};
export function checkLibrary(content) {
  const found = 'sha384-' + createHash('sha384').update(content).digest('base64');
  if (found !== LIBRARY.integrity) throw new Error('La libreria di Supabase non corrisponde all’impronta attesa.');
  return content;
}

function jwtRole(key) {
  try {
    return JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role;
  } catch {
    return null;
  }
}

if (import.meta.main ?? process.argv[1]?.endsWith('build.mjs')) {
  const config = configSource({ ...(process.env.SUPABASE_URL && { TURNSTILE_SITE_KEY }), ...process.env });
  const legal = ['privacy.html', 'termini.html'];
  for (const file of legal) checkLegal(readFileSync(file, 'utf8'), file, process.env);
  rmSync('dist', { recursive: true, force: true });
  mkdirSync('dist');
  for (const file of ['index.html', 'supabase-api.js', 'verifica.js', 'supabase-config.js', 'campi.html', 'prova-antirobot.html', 'tornei.js', 'dirette.js', 'coppe.js', 'emoji.js', 'fotocamera.js', 'impostazioni.js', 'formazione.js', 'paesi.js', 'i18n.js', 'traduzioni.js', 'sicurezza.js', 'amici.js', 'pagine.js', 'ufficiali.js', 'benvenuto.js', 'negozio.js', 'legale.js', 'app.js', 'schermo.js', 'sw.js', 'manifest.webmanifest', ...legal]) copyFileSync(file, `dist/${file}`);
  cpSync('icons', 'dist/icons', { recursive: true });
  cpSync('fonts', 'dist/fonts', { recursive: true });
  writeGuides('dist');
  try {
    const response = await fetch(LIBRARY.url);
    if (!response.ok) throw new Error(`Libreria di Supabase non scaricata (${response.status}).`);
    writeFileSync('dist/supabase.js', checkLibrary(Buffer.from(await response.arrayBuffer())));
  } catch (error) {
    if (process.env.VERCEL) throw error; // online meglio nessuna pubblicazione che un sito rotto
    console.warn('Prova in locale senza libreria di Supabase:', error.message);
  }
  if (config) writeFileSync('dist/supabase-config.js', config);
  console.log(config ? 'dist/ creata con la configurazione delle variabili d’ambiente' : 'dist/ creata con supabase-config.js del repository');
}

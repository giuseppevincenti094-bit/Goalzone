// Pagine pubbliche (senza accesso): guide, creatore di calendari, «Chi siamo», sitemap e robots.
// I testi stanno in guide/testi.txt. Formato: «=== nome | categoria | simbolo», titolo, descrizione, poi il testo.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://thestadium.live';
const UPDATED = '2027-01-01';
const esc = text => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const inline = text => esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');

export function toHtml(lines) {
  const out = [];
  const take = (i, test) => { let end = i; while (end < lines.length && test(lines[end])) end++; return end; };
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (line.startsWith('## ')) { out.push(`<h2>${inline(line.slice(3))}</h2>`); i++; }
    else if (line.startsWith('- ')) {
      const end = take(i, item => item.startsWith('- '));
      out.push(`<ul>${lines.slice(i, end).map(item => `<li>${inline(item.slice(2))}</li>`).join('')}</ul>`); i = end;
    } else if (line.startsWith('> ')) {
      const end = take(i, item => item.startsWith('> '));
      out.push(`<blockquote>${lines.slice(i, end).map(item => `<p>${inline(item.slice(2))}</p>`).join('')}</blockquote>`); i = end;
    } else if (line.startsWith('| ')) {
      const end = take(i, item => item.startsWith('| '));
      const [head, ...rows] = lines.slice(i, end).map(item => item.slice(2).split('|').map(cell => inline(cell.trim())));
      out.push(`<div class="table"><table><thead><tr>${head.map(cell => `<th scope="col">${cell}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); i = end;
    } else { if (line.trim()) out.push(`<p>${inline(line)}</p>`); i++; }
  }
  return out.join('\n');
}

export function readGuides(source) {
  return source.replace(/\r\n/g, '\n').split(/^=== /m).slice(1).map(block => {
    const [head, title, description, ...body] = block.trimEnd().split('\n');
    const [slug, topic, icon] = head.split('|').map(part => part.trim());
    return { slug, topic, icon, title, description, body, minutes: Math.max(2, Math.round(body.join(' ').split(/\s+/).length / 200)) };
  });
}

const NAV = [['/guide/', 'Guide'], ['/guide/calendario/', 'Crea calendario'], ['/chi-siamo/', 'Chi siamo'], ['/campi.html', 'Per i campi']];
function page({ path, title, description, main, schema, script = '' }) {
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<link rel="icon" href="/icons/icona-32.png">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${SITE}/icons/anteprima.jpg"><meta property="og:url" content="${SITE}${path}"><meta property="og:locale" content="it_IT">
<link rel="stylesheet" href="/guide/stile.css">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#contenuto">Vai al contenuto</a>
<header><div class="bar"><a class="brand" href="/guide/"><img src="/icons/icona-64.png" alt="" width="36" height="36"><span>THE STADIUM</span></a>
<nav aria-label="Navigazione">${NAV.map(([href, label]) => `<a href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
<a class="button" href="/">Entra o iscriviti</a></div></header>
<main id="contenuto">${main}</main>
<footer><div><p><strong>The Stadium</strong>: la community dello sport. Chi organizza un torneo può gestirlo qui gratis: squadre, calendario, risultati, foto e video.</p>
<p><a href="/guide/">Guide</a> <a href="/guide/calendario/">Crea calendario</a> <a href="/chi-siamo/">Chi siamo e contatti</a> <a href="/privacy.html">Privacy</a> <a href="/termini.html">Termini</a></p></div></footer>
${script}
</body>
</html>
`;
}

const card = guide => `<a class="guide" href="/guide/${guide.slug}/"><span class="icon" aria-hidden="true">${guide.icon}</span><span><strong>${esc(guide.title)}</strong><span>${esc(guide.description)}</span><small>${guide.topic} · ${guide.minutes} min di lettura</small></span></a>`;

export function guidePages(guides, calendarScript) {
  const files = {};
  const topics = [...new Set(guides.map(guide => guide.topic))];
  files['guide/index.html'] = page({ path: '/guide/', title: 'Guide per organizzare tornei e giocare meglio | The Stadium',
    description: 'Guide gratuite e in italiano semplice per organizzare tornei di calcetto, basket, pallavolo e padel, con regole, tabelle ed esempi pronti.',
    main: `<h1>Guide per chi gioca e per chi organizza</h1>
<p class="lead">Regole spiegate facili, tabelle pronte ed esempi da copiare. Tutto gratis e senza iscrizione.</p>
<p class="note">Queste guide sono per chi organizza un torneo per conto proprio. The Stadium non organizza i tornei: offre gli strumenti per gestirli online.</p>
<a class="tool" href="/guide/calendario/"><span class="icon" aria-hidden="true">📅</span><span><strong>Crea il calendario del tuo torneo</strong><span>Scrivi le squadre e ottieni turni, campi e orari. Poi lo stampi o lo copi.</span></span></a>
${topics.map(topic => `<h2>${topic === 'Tornei' ? 'Organizzare un torneo' : topic === 'Sport' ? 'Conoscere gli sport' : topic}</h2><div class="guides">${guides.filter(guide => guide.topic === topic).map(card).join('')}</div>`).join('\n')}` });
  for (const guide of guides) {
    const path = `/guide/${guide.slug}/`;
    const more = [...guides.filter(item => item !== guide && item.topic === guide.topic), ...guides.filter(item => item.topic !== guide.topic)].slice(0, 3);
    files[`guide/${guide.slug}/index.html`] = page({ path, title: `${guide.title} | The Stadium`, description: guide.description,
      schema: { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, inLanguage: 'it', dateModified: UPDATED, author: { '@type': 'Organization', name: 'The Stadium', url: `${SITE}/chi-siamo/` }, mainEntityOfPage: SITE + path },
      main: `<article><p class="crumb"><a href="/guide/">Guide</a> › ${guide.topic}</p><h1>${esc(guide.title)}</h1><p class="lead">${esc(guide.description)}</p>
<p class="meta">A cura di <a href="/chi-siamo/">The Stadium</a> · Aggiornata il 1 gennaio 2027 · ${guide.minutes} min di lettura</p>
${toHtml(guide.body)}
<p class="note">The Stadium non organizza i tornei: offre gratis gli strumenti per gestirli online. Hai trovato un errore o vuoi aggiungere un consiglio? Scrivi a <a href="mailto:info@thestadium.live">info@thestadium.live</a>.</p></article>
<section><h2>Continua a leggere</h2><div class="guides">${more.map(card).join('')}</div></section>` });
  }
  files['guide/calendario/index.html'] = page({ path: '/guide/calendario/', title: 'Crea il calendario di un torneo gratis: turni, campi e orari | The Stadium',
    description: 'Inserisci le squadre, il numero di campi e la durata delle partite: il calendario tutti contro tutti è pronto da stampare o copiare.',
    script: `<script>${calendarScript}</script>`,
    main: `<h1>Crea il calendario del tuo torneo</h1><p class="lead">Scrivi le squadre, una per riga. Il calendario fa incontrare tutte le squadre tra loro e assegna campo e orario.</p>
<form id="form"><label>Squadre (da 3 a 20)<textarea id="teams" rows="7">Aquile
Lupi
Falchi
Tigri
Orsi
Leoni</textarea></label>
<div class="fields"><label>Campi<input id="courts" type="number" min="1" max="10" value="2"></label><label>Minuti per partita, pausa compresa<input id="minutes" type="number" min="5" max="240" value="40"></label><label>Orario di inizio<input id="start" type="time" value="09:00"></label></div>
<label class="check"><input id="twice" type="checkbox"> Andata e ritorno</label><button class="button" type="submit">Crea calendario</button><p id="error" role="alert"></p></form>
<section id="result" aria-live="polite"></section>
<div class="actions" id="actions" hidden><button class="button" type="button" id="print">Stampa</button><button class="button light" type="button" id="copy">Copia il testo</button></div>
<article><h2>Come funziona</h2><p>Lo strumento usa il metodo del girone all’italiana: una squadra resta ferma e le altre ruotano di un posto a ogni turno. Così ognuna incontra tutte le altre una volta sola e in ogni turno nessuna gioca due partite.</p>
<p>Se le squadre sono dispari, a ogni turno una riposa. Se i campi non bastano per giocare insieme tutte le partite di un turno, il calendario le divide in più orari. Il turno successivo inizia quando il precedente è finito.</p>
<h2>Consigli prima di stamparlo</h2><ul><li>Nei minuti per partita metti anche intervallo e cambio squadre: per due tempi da 15 minuti conta circa 40 minuti.</li><li>Controlla che chi gioca l’ultima partita di un turno non sia anche nella prima del turno dopo: se serve, scambia l’ordine.</li><li>Per tornei con tante squadre fai più gironi e crea un calendario per ciascuno.</li></ul>
<p>Non sai quale formula scegliere? Leggi <a href="/guide/girone-o-eliminazione/">Girone o eliminazione diretta</a>. Per calcolare il costo del campo c’è <a href="/guide/quante-ore-di-campo/">Quante ore di campo servono</a>.</p>
<p class="note">I nomi che scrivi restano sul tuo dispositivo: non li riceviamo e non li salviamo.</p></article>` });
  files['chi-siamo/index.html'] = page({ path: '/chi-siamo/', title: 'Chi siamo e contatti | The Stadium', description: 'Che cos’è The Stadium, chi lo gestisce, come prepariamo le guide e come contattarci.',
    main: `<article><h1>Chi siamo</h1><p class="lead">The Stadium è una community italiana per chi fa sport, dal torneo tra amici alla squadra del quartiere.</p>
<h2>Cosa si può fare</h2><p>Chi organizza un torneo può creare gratis la sua pagina, pubblicare partite e risultati, condividere foto e video e seguire altri sportivi. Il sito è nato alla fine del 2026 ed è ancora agli inizi: aggiungiamo funzioni e contenuti un po’ alla volta.</p>
<h2>Chi lo gestisce</h2><p>Il sito è gestito da Giuseppe Vincenti, dall’Italia. Non siamo una federazione.</p>
<h2>Non organizziamo noi i tornei</h2><p>The Stadium mette a disposizione gli strumenti: la pagina del torneo, le squadre, il calendario, i risultati e la classifica. Ogni torneo è creato e gestito dal suo organizzatore, che si occupa di campo, iscrizioni, quote, assicurazione, sicurezza e premi.</p>
<h2>Chi scrive nei profili a tema</h2><p>I post dei profili Calcio, Basket, Pallavolo, Padel, Tennis, Cricket, Tornei, Campi, Allenamento e Foto sono curati da The Stadium. Se un profilo è affidato a un iscritto, il suo nome è scritto sul profilo.</p>
<h2>Come prepariamo le guide</h2><p>Le guide sono scritte per The Stadium, con l’aiuto di strumenti di intelligenza artificiale. Esempi, tabelle e calcoli sono nostri. Le regole degli sport possono cambiare: per le gare ufficiali vale sempre il regolamento della federazione. Se trovi un errore lo correggiamo.</p>
<h2>Come si sostiene il sito</h2><p>The Stadium è gratuito. Può ospitare pubblicità, sempre riconoscibile. Gli inserzionisti non decidono che cosa scriviamo nelle guide.</p>
<h2>Contatti</h2><p>Email: <a href="mailto:info@thestadium.live">info@thestadium.live</a></p><p>Gestisci un campo sportivo? Parti dalla pagina <a href="/campi.html">Per i campi</a>.</p></article>` });
  const urls = ['/', ...Object.keys(files).map(file => '/' + file.replace('index.html', '')), '/campi.html', '/privacy.html', '/termini.html'];
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `<url><loc>${SITE}${url}</loc></url>`).join('\n')}\n</urlset>\n`;
  files['robots.txt'] = `User-agent: *\nAllow: /\nDisallow: /prova-antirobot.html\n\nSitemap: ${SITE}/sitemap.xml\n`;
  return files;
}

// Home pubblica: la Home come un social per chi non ha ancora fatto l'accesso. Mostra solo contenuti nostri, mai utenti o numeri finti.
const ORDER = ['regole-calcio-a-5', 'CALENDARIO', 'padel-americano', 'riscaldamento-prima-della-partita', 'regole-basket-3x3', 'organizzare-torneo-calcetto', 'torneo-pallavolo-amatoriale', 'foto-e-video-del-torneo', 'cricket-per-principianti', 'squadre-a-pari-punti'];
// Ogni post esce a nome della pagina a tema più adatta, chi le cura è scritto in «Chi siamo».
const PAGES = { calcio: ['Calcio', '⚽'], basket: ['Basket', '🏀'], volley: ['Pallavolo', '🏐'], padel: ['Padel', '🏓'], cricket: ['Cricket', '🏏'], tornei: ['Tornei', '🏆'], gym: ['Allenamento', '💪'], foto: ['Foto', '📸'] };
const OWNER = { 'regole-calcio-a-5': 'calcio', 'organizzare-torneo-calcetto': 'calcio', 'regole-basket-3x3': 'basket', 'torneo-pallavolo-amatoriale': 'volley', 'padel-americano': 'padel', 'cricket-per-principianti': 'cricket', 'riscaldamento-prima-della-partita': 'gym', 'foto-e-video-del-torneo': 'foto' };
const svg = (d, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${d}</svg>`;
const ICON = {
  like: svg('<path d="M12 20s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.4-7 10-7 10z"/>', 20), comment: svg('<path d="M21 12a8 8 0 01-8 8H4l2-3a8 8 0 1115-5z"/>', 20), share: svg('<path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M12 15V4M8 8l4-4 4 4"/>', 20),
  home: svg('<path d="M3 10.500L12 3l9 7.500V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>'), chat: svg('<path d="M21 15a3 3 0 01-3 3H8l-5 3V6a3 3 0 013-3h12a3 3 0 013 3z"/>'), gym: svg('<path d="M7 6v12M17 6v12M3.500 9v6M20.500 9v6M7 12h10"/>'), cup: svg('<path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 01-10 0zM7 6H3v2a4 4 0 004 4M17 6h4v2a4 4 0 01-4 4"/>'), me: svg('<circle cx="12" cy="8" r="4"/><path d="M4 20c1.800-4 5-6 8-6s6.200 2 8 6"/>')
};
export function publicHome(guides) {
  const posts = [...guides.map(guide => ({ ...guide, href: `/guide/${guide.slug}/`, more: 'Leggi tutto' })),
    { slug: 'CALENDARIO', topic: 'Tornei', icon: '📅', title: 'Crea il calendario del tuo torneo', description: 'Scrivi le squadre e ottieni turni, campi e orari. Poi lo stampi o lo copi.', href: '/guide/calendario/', more: 'Crea calendario' }];
  const rank = post => { const i = ORDER.indexOf(post.slug); return i < 0 ? 99 : i; };
  posts.sort((a, b) => rank(a) - rank(b));
  const join = (label, icon, mode = 'register') => `<button type="button" onclick="leavePublicHome('${mode}')">${icon}<span>${label}</span></button>`;
  return `<div id="publicHome" class="public-home">
<header><img src="/icons/icona-64.png" alt="" width="36" height="36"><h1>STADIUM</h1><button type="button" class="btn-soft" onclick="leavePublicHome('login')">Accedi</button><button type="button" class="btn-gold" onclick="leavePublicHome('register')">Registrati</button></header>
<div class="ph-feed">
<button type="button" class="ph-write" onclick="leavePublicHome('register')"><span>+</span>A cosa giochi oggi?</button>
${posts.map((post, i) => `<article class="ph-post" lang="it">
<div class="ph-author"><span aria-hidden="true">${PAGES[OWNER[post.slug] || 'tornei'][1]}</span><div><b>${PAGES[OWNER[post.slug] || 'tornei'][0]}</b></div></div>
<a class="ph-cover c${i % 5}" href="${post.href}" data-raw><span aria-hidden="true">${post.icon}</span><h2>${esc(post.title)}</h2></a>
<p data-raw>${esc(post.description)}</p><a class="ph-more" href="${post.href}">${post.more}</a>
<div class="ph-actions">${join('Mi piace', ICON.like)}${join('Commenta', ICON.comment)}<button type="button" onclick="sharePublicPost(this)" data-path="${post.href}">${ICON.share}<span>Condividi</span></button></div>
</article>${i === 2 || i === 7 ? `\n<aside class="ph-ad" data-public-ad="${i === 2 ? 0 : 1}" aria-label="Pubblicità"><small>Pubblicità</small><div><b>La tua pubblicità qui</b><p>Fai conoscere la tua attività agli sportivi di STADIUM: info@thestadium.live</p><a href="mailto:info@thestadium.live?subject=Pubblicit%C3%A0%20su%20The%20Stadium">Scrivici</a></div></aside>` : ''}`).join('\n')}
<footer><a href="/chi-siamo/">Chi siamo</a><a href="/guide/">Guide</a><a href="/privacy.html">Privacy</a><a href="/termini.html">Termini</a></footer>
</div>
<nav aria-label="Navigazione principale"><button type="button" class="on" onclick="document.getElementById('publicHome').scrollTo({top:0,behavior:'smooth'})">${ICON.home}<span>Home</span></button>${join('Messaggi', ICON.chat)}${join('Allenamento', ICON.gym)}${join('Tornei', ICON.cup)}${join('Profilo', ICON.me)}</nav>
</div>`;
}

export function writeGuides(target = 'dist') {
  const files = guidePages(readGuides(readFileSync('guide/testi.txt', 'utf8')), readFileSync('guide/calendario.js', 'utf8'));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(`${target}/${file}`.replace(/\/[^/]*$/, ''), { recursive: true });
    writeFileSync(`${target}/${file}`, content);
  }
  const index = readFileSync(`${target}/index.html`, 'utf8');
  if (!index.includes('<!-- HOME PUBBLICA -->')) throw new Error('Manca il segnaposto della Home pubblica in index.html');
  writeFileSync(`${target}/index.html`, index.replace('<!-- HOME PUBBLICA -->', () => publicHome(readGuides(readFileSync('guide/testi.txt', 'utf8')))));
  copyFileSync('guide/stile.css', `${target}/guide/stile.css`);
  return Object.keys(files);
}

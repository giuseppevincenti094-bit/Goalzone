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

const NAV = [['/guide/', 'Guide'], ['/guide/calendario/', 'Crea calendario'], ['/chi-siamo/', 'Chi siamo'], ['/campi.html', 'Per i campi'], ['/negozi/', 'Per i negozi']];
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
<p><a href="/guide/">Guide</a> <a href="/guide/calendario/">Crea calendario</a> <a href="/chi-siamo/">Chi siamo e contatti</a> <a href="/negozi/">Per i negozi</a> <a href="/privacy.html">Privacy</a> <a href="/termini.html">Termini</a></p></div></footer>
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
  files['negozi/index.html'] = page({ path: '/negozi/', title: 'Affilia il tuo negozio a The Stadium | Articoli sportivi', description: 'Hai un negozio di articoli sportivi? Affiliati a The Stadium per vendere i tuoi prodotti sul nostro sito. Ecco come inviare la richiesta.',
    main: `<article><h1>Affilia il tuo negozio a The Stadium</h1><p class="lead">Vendi abbigliamento, attrezzatura o accessori per lo sport? I negozi possono affiliarsi a noi per vendere i loro prodotti sul nostro sito.</p>
<p class="note">Le richieste di affiliazione sono aperte. Le vendite sul sito non sono ancora attive: partiranno con i primi negozi affiliati, e ogni negozio vedrà le condizioni prima di accettare.</p>
<h2>A chi si rivolge</h2><ul><li>Negozi di articoli sportivi, anche piccoli e di quartiere.</li><li>Marchi di abbigliamento e divise per squadre.</li><li>Produttori di palloni, coppe, medaglie e attrezzatura.</li><li>Artigiani che personalizzano maglie e accessori.</li></ul>
<p>Per inviare la richiesta bisogna avere almeno 18 anni.</p>
<h2>Come funziona l’affiliazione</h2><ul><li><strong>Ci mandi la richiesta</strong> con i dati del tuo negozio.</li><li><strong>La valutiamo</strong> e ti rispondiamo ai contatti che hai indicato.</li><li><strong>Concordiamo insieme le condizioni.</strong> Non ci sono pacchetti obbligatori.</li><li><strong>Il tuo negozio entra nella pagina Negozio</strong>, davanti a chi fa sport.</li></ul>
<p>L’affiliazione è una collaborazione per vendere online: il tuo negozio resta tuo, con il suo nome e la sua gestione.</p>
<h2>Come inviare la richiesta</h2><ul><li><a href="/">Iscriviti o entra</a> in The Stadium: è gratis.</li><li>Apri <strong>Negozio</strong> nella barra in basso.</li><li>Premi <strong>«Vuoi vendere i tuoi prodotti?»</strong>.</li><li>Scrivi nome del negozio, sito, contatti e un messaggio.</li></ul>
<p>I contatti e il messaggio li legge solo chi gestisce The Stadium. Puoi ritirare la richiesta quando vuoi. Inviarla non costa nulla, ma non garantisce l’inserimento.</p>
<h2>Cosa scrivere nel messaggio</h2><p>Una richiesta chiara si valuta più in fretta. Ecco le informazioni utili:</p>
<div class="table"><table><thead><tr><th scope="col">Informazione</th><th scope="col">Esempio</th></tr></thead><tbody><tr><td>Cosa vendi</td><td>Divise personalizzate per calcio e pallavolo</td></tr><tr><td>Dove spedisci</td><td>Italia, Francia e Spagna</td></tr><tr><td>Tempi medi</td><td>Consegna in 10 giorni lavorativi</td></tr><tr><td>Ordine minimo</td><td>Nessuno, oppure 10 pezzi</td></tr><tr><td>Cosa proponi</td><td>Uno sconto per le squadre iscritte a un torneo</td></tr></tbody></table></div>
<h2>Altri modi per collaborare</h2><p>Oltre all’affiliazione, possiamo parlare di spazi pubblicitari sul sito e di premi per i tornei creati dagli organizzatori. Non ci sono pacchetti obbligatori: partiamo da quello che serve a te.</p>
<h2>Cosa non accettiamo</h2><p>Scommesse, alcol, tabacco, farmaci, prodotti contraffatti e sostanze per migliorare le prestazioni. Sul sito ci sono anche ragazzi dai 16 anni.</p>
<h2>Hai una domanda?</h2><p>Scrivi a <a href="mailto:info@thestadium.live?subject=Negozio%20su%20The%20Stadium">info@thestadium.live</a> con oggetto «Negozio su The Stadium».</p></article>` });
  files['chi-siamo/index.html'] = page({ path: '/chi-siamo/', title: 'Chi siamo e contatti | The Stadium', description: 'Che cos’è The Stadium, chi lo gestisce, come prepariamo le guide e come contattarci.',
    main: `<article><h1>Chi siamo</h1><p class="lead">The Stadium è una community italiana per chi fa sport, dal torneo tra amici alla squadra del quartiere.</p>
<h2>Cosa si può fare</h2><p>Chi organizza un torneo può creare gratis la sua pagina, pubblicare partite e risultati, condividere foto e video e seguire altri sportivi. I negozi di articoli sportivi possono <a href="/negozi/">affiliarsi a noi</a> per vendere sul nostro sito. Il sito è nato alla fine del 2026 ed è ancora agli inizi: aggiungiamo funzioni e contenuti un po’ alla volta.</p>
<h2>Chi lo gestisce</h2><p>Il sito è gestito da Giuseppe Vincenti, dall’Italia. Non siamo una federazione.</p>
<h2>Non organizziamo noi i tornei</h2><p>The Stadium mette a disposizione gli strumenti: la pagina del torneo, le squadre, il calendario, i risultati e la classifica. Ogni torneo è creato e gestito dal suo organizzatore, che si occupa di campo, iscrizioni, quote, assicurazione, sicurezza e premi.</p>
<h2>Come prepariamo le guide</h2><p>Le guide sono scritte per The Stadium, con l’aiuto di strumenti di intelligenza artificiale, e controllate da una persona prima della pubblicazione. Esempi, tabelle e calcoli sono nostri. Le regole degli sport possono cambiare: per le gare ufficiali vale sempre il regolamento della federazione. Se trovi un errore lo correggiamo.</p>
<h2>Come si sostiene il sito</h2><p>The Stadium è gratuito. Può ospitare pubblicità, sempre riconoscibile. Gli inserzionisti non decidono che cosa scriviamo nelle guide.</p>
<h2>Contatti</h2><p>Email: <a href="mailto:info@thestadium.live">info@thestadium.live</a></p><p>Gestisci un campo sportivo? Parti dalla pagina <a href="/campi.html">Per i campi</a>.</p></article>` });
  const urls = ['/', ...Object.keys(files).map(file => '/' + file.replace('index.html', '')), '/campi.html', '/privacy.html', '/termini.html'];
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `<url><loc>${SITE}${url}</loc></url>`).join('\n')}\n</urlset>\n`;
  files['robots.txt'] = `User-agent: *\nAllow: /\nDisallow: /prova-antirobot.html\n\nSitemap: ${SITE}/sitemap.xml\n`;
  return files;
}

export function writeGuides(target = 'dist') {
  const files = guidePages(readGuides(readFileSync('guide/testi.txt', 'utf8')), readFileSync('guide/calendario.js', 'utf8'));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(`${target}/${file}`.replace(/\/[^/]*$/, ''), { recursive: true });
    writeFileSync(`${target}/${file}`, content);
  }
  copyFileSync('guide/stile.css', `${target}/guide/stile.css`);
  return Object.keys(files);
}

// Dirette delle partite dei tornei: lettore, regali e guida per trasmettere.
// Il video resta su YouTube o Twitch e si carica solo quando qualcuno preme per guardarlo.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml), cupButton di coppe.js e reportButton di sicurezza.js.
(() => {
  const esc = escapePostHtml;
  const box = $('#matchLiveModal');
  const HOUR = 3600000;
  let shown = null;
  let homeRequest = 0;

  const site = live => live.provider === 'youtube' ? 'YouTube' : 'Twitch';
  const address = live => live.provider === 'youtube' ? `https://www.youtube.com/watch?v=${live.ref}` : `https://www.twitch.tv/${live.ref}`;

  // Come match_is_live() nel database: 'soon', 'live', 'replay' o null (canale Twitch a partita finita).
  globalThis.liveState = function(match){
    if(!match.live) return null;
    const start = new Date(match.played_at || match.live.created_at).getTime();
    if(match.home_score === null){
      if(Date.now() < start - HOUR / 2) return 'soon';
      if(Date.now() <= start + 10 * HOUR) return 'live';
    }
    return match.live.provider === 'youtube' ? 'replay' : null;
  };
  globalThis.liveButton = function(match){
    const label = {soon:'📅 Diretta in programma', live:'🔴 Guarda la diretta', replay:'▶ Rivedi la partita'}[liveState(match)];
    return label ? `<div class="cup-actions"><button class="${liveState(match) === 'live' ? 'btn-gold' : 'btn-soft'}" data-do="watch" data-id="${match.id}">${label}</button></div>` : '';
  };

  // Diretta Twitch sui telefoni: a tutto schermo, in orizzontale se lo schermo è stretto.
  // Sotto i 344 punti non ci sarebbero i 300 di altezza richiesti da Twitch: resta il link.
  globalThis.canWideLive = () => Math.min(screen.width, innerWidth) >= 344;
  globalThis.openWideLive = function(ref, title){
    const frame = document.createElement('iframe');
    frame.src = `https://player.twitch.tv/?channel=${ref}&parent=${location.hostname}`;
    frame.title = title;
    frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    $('#wideLiveTitle').textContent = title;
    $('#wideLivePlayer').replaceChildren(frame);
    $('#wideLiveModal').classList.add('open');
  };
  globalThis.closeWideLive = function(){
    $('#wideLiveModal').classList.remove('open');
    $('#wideLivePlayer').replaceChildren(); // Ferma il video.
  };

  // «🎁 Premi»: un solo pulsante che apre coppe e regali del torneo.
  // gift: contenuto della riga dei regali; hint: c'è un regalo da fare.
  globalThis.awardsHtml = ({tournamentId, gifts, gift = '', hint = false, open = false}) => `<details class="awards" ${open ? 'open' : ''}><summary class="btn-soft">🎁 <span>Premi</span>${hint ? '<span class="cup-badge">1</span>' : ''}</summary>
    <div class="award-row"><b>Coppe</b><span class="award-count" data-cup="${tournamentId}" data-kind="count" data-own><span>0</span></span>${cupButton('tournament', tournamentId, false, 'btn-soft')}</div>
    <div class="award-row"><b>Regali</b><span class="award-count">${gifts ?? '…'}</span>${gift || '<span class="award-icon">🎁</span>'}</div>
    <p class="cup-note">I regali si ricevono durante le dirette: ogni spettatore può farne uno per ogni diretta. Sono gratuiti e senza valore in denaro.</p></details>`;

  // item: {matchId oppure liveId, tournamentId, tournament, home, away, title, live, state, manager, gifted, gifts}
  globalThis.openMatchLive = async function(item){
    shown = item;
    const {live} = item;
    // Twitch richiede almeno 400x300: sugli schermi più stretti si apre a tutto schermo.
    const fits = live.provider === 'youtube' || innerWidth >= 480;
    $('#matchLiveContent').innerHTML = `<div class="live-head"><div><b data-raw>${esc(item.tournament)}</b><span data-raw>${esc(item.liveId ? item.title : `${item.home || '…'} – ${item.away || '…'}`)}</span></div>
        <button class="btn-soft" data-live="close" aria-label="Chiudi">✕</button></div>
      <div id="matchLivePlayer"></div>
      ${fits ? '' : canWideLive() ? '<button class="btn-gold" data-live="wide" style="width:100%;padding:22px;font-size:14px">▶ Guarda la diretta (carica contenuti di Twitch)</button>' : '<p class="cup-note">Su questo schermo la diretta si apre direttamente su Twitch. Poi torna qui per il tuo regalo.</p>'}
      <div class="quick-actions"><a class="btn-soft" href="${esc(address(live))}" target="_blank" rel="noopener noreferrer">Apri su ${site(live)}</a>
        ${item.manager ? '' : reportButton('tournament', item.tournamentId)}</div>
      <div id="matchLiveGift"></div>`;
    if(fits){
      const frame = document.createElement('iframe');
      frame.src = live.provider === 'youtube' ? `https://www.youtube-nocookie.com/embed/${live.ref}?autoplay=1&playsinline=1`
        : `https://player.twitch.tv/?channel=${live.ref}&parent=${location.hostname}`;
      frame.title = `Diretta di ${item.tournament}`;
      frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      $('#matchLivePlayer').append(frame);
    }
    showGift();
    box.classList.add('open');
    try {
      const [gifted, gifts] = await Promise.all([stadiumApi.giftedLives(item.tournamentId), stadiumApi.tournamentGifts(item.tournamentId)]);
      if(shown !== item) return;
      Object.assign(item, {gifted:gifted.includes(item.liveId || item.matchId), gifts});
      showGift();
    } catch(error) {
      console.error('Regali non caricati:', error.cause || error);
    }
  };

  // Diretta collegata a un torneo, aperta dalla Home o dalla pagina del torneo.
  globalThis.watchTournamentLive = async function(live, button, onGift){
    if(button) button.disabled = true;
    try {
      const manager = live.own || await stadiumApi.managesTournament(live.tournament.id);
      await openMatchLive({liveId:live.id, tournamentId:live.tournament.id, tournament:live.tournament.name, title:live.title, live, state:'live', manager, onGift});
    } catch(error) {
      console.error('Diretta non aperta:', error.cause || error);
      toast(error.message);
    } finally {
      if(button) button.disabled = false;
    }
  };

  function showGift(){
    const {tournamentId, state, manager, gifted, gifts} = shown;
    const free = state === 'live' && !manager && gifted === false;
    const open = $('#matchLiveGift .awards')?.open ?? true; // Regalo e coppa subito visibili.
    $('#matchLiveGift').innerHTML = awardsHtml({tournamentId, gifts, open, hint:free,
      gift:free ? '<button class="btn-gold" data-live="gift" aria-label="Fai un regalo" title="Fai un regalo">🎁</button>' : gifted && !manager ? '<button class="btn-soft" disabled aria-label="Regalo inviato ✓" title="Regalo inviato ✓">🎁 ✓</button>' : ''});
    loadCupTotals([], [], [tournamentId]);
  }

  function close(){
    shown = null;
    box.classList.remove('open');
    $('#matchLiveContent').replaceChildren(); // Ferma il video.
  }
  globalThis.closeMatchLive = close;

  async function gift(button){
    const item = shown;
    button.disabled = true;
    try {
      await stadiumApi.giveGift(item);
      item.gifted = true;
      item.gifts = (item.gifts || 0) + 1;
      toast('Regalo inviato 🎁');
      item.onGift?.();
    } catch(error) {
      console.error('Regalo non inviato:', error.cause || error);
      if(error.code === '23505') item.gifted = true;
      toast(error.message);
    }
    if(shown === item) showGift();
  }

  box.addEventListener('click', event => {
    if(event.target === box) return close();
    const button = event.target.closest('[data-live]');
    if(button?.dataset.live === 'close') close();
    else if(button?.dataset.live === 'gift') gift(button);
    else if(button?.dataset.live === 'wide') openWideLive(shown.live.ref, shown.tournament);
  });

  // ---- Partite in diretta nella pagina iniziale ----
  globalThis.refreshMatchLives = async function(){
    const mine = ++homeRequest;
    try {
      const rows = currentAccount ? await stadiumApi.liveMatches() : [];
      if(mine !== homeRequest) return;
      $('#matchLives').innerHTML = rows.map((row, i) => `<article class="card feed-card"><div class="live-head"><span class="cup-icon">${sportIcon(row.sport)}</span><div><b data-raw>${esc(row.tournament)}</b><span data-raw>${esc(row.home || '…')} – ${esc(row.away || '…')}</span></div>
          <span class="badge-live"><span class="dot"></span>IN DIRETTA</span></div>
        <div class="cup-actions"><button class="btn-gold" data-watch="${i}">🔴 Guarda la diretta</button><button class="btn-soft" data-tournament="${row.tournament_id}">Vai al torneo</button></div></article>`).join('');
      $('#matchLives').onclick = async event => {
        const {watch, tournament} = event.target.closest('button')?.dataset || {};
        if(tournament){ goTab('my-tournaments'); openTournaments(tournament, 'calendar'); }
        if(!watch) return;
        const row = rows[watch];
        const button = event.target.closest('button');
        button.disabled = true;
        try {
          const manager = await stadiumApi.managesTournament(row.tournament_id);
          openMatchLive({matchId:row.match_id, tournamentId:row.tournament_id, tournament:row.tournament, home:row.home, away:row.away, live:row, state:'live', manager});
        } catch(error) { toast(error.message); }
        finally { button.disabled = false; }
      };
    } catch(error) {
      console.error('Partite in diretta non caricate:', error.cause || error);
    }
  };

  // ---- Guida ----
  const steps = list => `<ol>${list.map(text => `<li>${text}</li>`).join('')}</ol>`;
  const GUIDE = [
    ['Prima della partita', steps(['Chiedi il permesso all’organizzatore, al campo e ai giocatori. Se ci sono minorenni serve quello scritto dei genitori.',
      'Attiva le dirette almeno il giorno prima: la prima volta possono servire 24 ore.', 'Prepara telefono carico, caricatore portatile, treppiede e una buona connessione.',
      'Fai una prova di un minuto e controlla immagine e audio.'])],
    ['YouTube dal telefono', '<p class="cup-note">Servono almeno 50 iscritti al canale e 16 anni compiuti.</p>' + steps(['Apri l’app YouTube, premi «Crea» (+) e poi «Dal vivo».',
      'Scrivi il titolo, per esempio «Leoni – Falchi», e scegli «Pubblico» o «Non in elenco». Se scegli «Privato» nessuno la vedrà.', 'Metti il telefono in orizzontale e avvia la diretta.', 'Premi «Condividi» e copia il link.'])],
    ['YouTube con meno di 50 iscritti', '<p class="cup-note">Il minimo di iscritti vale solo per l’app YouTube sul telefono.</p>' + steps(['Dal computer apri youtube.com, premi «Crea» e poi «Trasmetti dal vivo».',
      'Puoi usare la webcam, oppure un’app di trasmissione sul telefono con la «chiave di streaming» che trovi in quella pagina.', 'La chiave è come una password: dalla solo a chi riprende la partita.', 'Copia il link della diretta.'])],
    ['Twitch', '<p class="cup-note">Non serve un minimo di iscritti.</p>' + steps(['Crea un account Twitch e attiva la verifica in due passaggi.', 'Apri l’app Twitch, tocca la tua foto e avvia la diretta con la fotocamera.', 'Copia il link del tuo canale: twitch.tv/iltuonome.'])],
    ['Metti la diretta su The Stadium', steps(['Apri il torneo e vai su «Calendario» o «Playoff».', 'Sotto la partita premi «Aggiungi la diretta», incolla il link e conferma di avere il permesso.',
      'Se la partita ha data e ora, la diretta compare anche nella Home da mezz’ora prima.', 'Non sei amministratore? Chiedi a uno di loro di delegarti, oppure mandagli il link.']) + '<p class="cup-note">Se la diretta riguarda tutto il torneo, premi «Diretta» nella Home o nella pagina del torneo e scegli il torneo: ogni spettatore potrà fargli un regalo.</p>'],
    ['Se il video non si vede', steps(['Controlla che la diretta sia iniziata e non sia «Privata».', 'In YouTube Studio, nei dettagli del video, attiva «Consenti incorporamento».', 'Gli spettatori possono sempre premere «Apri su YouTube».'])],
    ['Cosa non si può trasmettere', steps(['Partite professionistiche o riprese dalla TV o da un altro sito.', 'Persone che non hanno dato il consenso.', 'Musica di altri: YouTube può bloccare la diretta.'])]
  ];
  globalThis.openLiveGuide = function(){
    $('#liveGuideContent').innerHTML = GUIDE.map(([title, body], i) => `<details class="live-guide" ${i ? '' : 'open'}><summary>${title}</summary>${body}</details>`).join('');
    $('#liveGuideModal').classList.add('open');
  };
})();

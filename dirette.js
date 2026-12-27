// Dirette delle partite dei tornei: lettore, regali e guida per trasmettere.
// Il video resta su YouTube o Twitch e si carica solo quando qualcuno preme per guardarlo.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml), cupButton di coppe.js e reportButton di sicurezza.js.
(() => {
  const esc = escapePostHtml;
  const box = $('#matchLiveModal');
  const KINDS = {star:['⭐', 'Stella'], fire:['🔥', 'Fuoco'], clap:['👏', 'Applauso'], drum:['🥁', 'Tamburo'], crown:['👑', 'Corona']};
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

  globalThis.giftsHtml = function(gifts){
    const total = gifts.reduce((sum, gift) => sum + gift.total, 0);
    return total ? `<div class="card feed-card gift-total"><b>🎁 Regali ricevuti: ${total}</b><span data-raw>${Object.entries(KINDS).map(([kind, [icon]]) => {
      const count = gifts.find(gift => gift.kind === kind)?.total;
      return count ? `<span>${icon} ${count}</span>` : '';
    }).join('')}</span></div>` : '';
  };

  // item: {matchId, tournamentId, tournament, home, away, live, state, manager, gifted}
  globalThis.openMatchLive = async function(item){
    shown = item;
    const {live} = item;
    // Twitch richiede almeno 400x300: sugli schermi più stretti si apre il suo sito.
    const fits = live.provider === 'youtube' || innerWidth >= 480;
    $('#matchLiveContent').innerHTML = `<div class="live-head"><div><b data-raw>${esc(item.tournament)}</b><span data-raw>${esc(item.home || '…')} – ${esc(item.away || '…')}</span></div>
        <button class="btn-soft" data-live="close" aria-label="Chiudi">✕</button></div>
      <div id="matchLivePlayer"></div>
      ${fits ? '' : '<p class="cup-note">Su questo schermo la diretta si apre direttamente su Twitch. Poi torna qui per il tuo regalo.</p>'}
      <div class="quick-actions"><a class="btn-soft" href="${esc(address(live))}" target="_blank" rel="noopener noreferrer">Apri su ${site(live)}</a>
        ${item.manager ? '' : cupButton('tournament', item.tournamentId, false, 'btn-soft') + reportButton('tournament', item.tournamentId)}</div>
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
    if(!item.manager) loadCupTotals([], [], [item.tournamentId]);
    if(item.gifted === undefined && !item.manager && item.state === 'live'){
      try {
        const gifted = await stadiumApi.giftedMatches(item.tournamentId);
        if(shown !== item) return;
        item.gifted = gifted.includes(item.matchId);
        showGift();
      } catch(error) {
        console.error('Regali non caricati:', error.cause || error);
      }
    }
  };

  function showGift(){
    const {state, manager, gifted} = shown;
    $('#matchLiveGift').innerHTML = state !== 'live' ? '' : manager ? '<p class="cup-note">🎁 Gli spettatori possono fare un regalo al tuo torneo durante la diretta.</p>'
      : gifted ? '<p class="cup-note">🎁 Regalo inviato. Grazie! Ne avrai un altro alla prossima diretta.</p>'
      : `<div class="gift-box"><b>🎁 Hai un regalo per questo torneo</b><div class="gift-choice">${Object.entries(KINDS).map(([kind, [icon, label]]) => `<button data-live="gift" data-id="${kind}"><i>${icon}</i><span>${label}</span></button>`).join('')}</div>
        <p class="cup-note">È gratis: uno per ogni diretta. È un segno di apprezzamento, senza valore in denaro.</p></div>`;
  }

  function close(){
    shown = null;
    box.classList.remove('open');
    $('#matchLiveContent').replaceChildren(); // Ferma il video.
  }
  globalThis.closeMatchLive = close;

  async function gift(kind){
    const item = shown;
    $('#matchLiveGift').querySelectorAll('button').forEach(button => button.disabled = true);
    try {
      await stadiumApi.giveGift(item.matchId, kind);
      item.gifted = true;
      toast(`Regalo inviato ${KINDS[kind][0]}`);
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
    else if(button?.dataset.live === 'gift') gift(button.dataset.id);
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
    ['Metti la diretta su The Stadium', steps(['Apri il torneo di cui sei amministratore e vai su «Calendario» o «Playoff».', 'Sotto la partita premi «Aggiungi la diretta», incolla il link e conferma di avere il permesso.',
      'Se la partita ha data e ora, la diretta compare anche nella Home da mezz’ora prima.', 'Non sei amministratore? Manda il link a uno di loro.']) + '<p class="cup-note">Per una diretta che non riguarda un torneo usa il pulsante «Diretta» nella Home.</p>'],
    ['Se il video non si vede', steps(['Controlla che la diretta sia iniziata e non sia «Privata».', 'In YouTube Studio, nei dettagli del video, attiva «Consenti incorporamento».', 'Gli spettatori possono sempre premere «Apri su YouTube».'])],
    ['Cosa non si può trasmettere', steps(['Partite professionistiche o riprese dalla TV o da un altro sito.', 'Persone che non hanno dato il consenso.', 'Musica di altri: YouTube può bloccare la diretta.'])]
  ];
  globalThis.openLiveGuide = function(){
    $('#liveGuideContent').innerHTML = GUIDE.map(([title, body], i) => `<details class="live-guide" ${i ? '' : 'open'}><summary>${title}</summary>${body}</details>`).join('');
    $('#liveGuideModal').classList.add('open');
  };
})();

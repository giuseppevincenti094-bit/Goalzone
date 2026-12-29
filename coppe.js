// Coppe: 3 al giorno per premiare post, campi e utenti. Il limite è applicato dal database.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml) e sportIcon di tornei.js.
(() => {
  const esc = escapePostHtml;
  const totals = new Map(); // id -> {total, given}
  const pending = new Set();
  const root = $('#venuesRoot');
  let left = null;
  let venues = null;
  let query = '';
  let adding = false;
  let admin = false;
  let request = 0;
  let searchTimer = null;
  let zone = 'Europe/Rome'; // fuso registrato nel database
  let cupDay = '';

  const today = () => new Date().toLocaleDateString('sv-SE', {timeZone:zone});

  function cupState(kind, id){
    const {total = 0, given = false} = totals.get(id) || {};
    if(kind === 'count') return {total, given, label:`${total}`};
    if(kind === 'tournament' || kind === 'user') return {total, given, label:given ? '✓' : ''}; // Solo il simbolo: il numero è accanto.
    return {total, given, label:given ? kind === 'post' ? `${total} ✓` : `${total} • premiato oggi` : `${total}`};
  }

  // Pulsante aggiornato sul posto, senza ridisegnare i post.
  globalThis.cupButton = function(kind, id, own = false, style = 'f-act'){
    const {given, label, total} = cupState(kind, id);
    return `<button class="${style} cup-button ${given ? 'on' : ''}" data-cup="${id}" data-kind="${kind}" ${own ? 'data-own disabled' : ''} ${given ? 'disabled' : ''}
      title="${own ? 'Coppe ricevute' : 'Dai una coppa'}" aria-label="${own ? 'Coppe ricevute' : 'Dai una coppa. Ricevute'}: ${total}">🏆 <span>${label}</span></button>`;
  };

  // Coppe del torneo: il numero ricevuto; toccandolo si dà una coppa.
  const chipLabel = ({total, given}) => given ? `${total} ✓` : `${total}`;
  globalThis.cupChip = function(id){
    const state = cupState('tournament', id);
    return `<button class="cup-stat cup-button ${state.given ? 'on' : ''}" data-cup="${id}" data-kind="tournament" data-total ${state.given ? 'disabled' : ''}
      title="Dai una coppa" aria-label="Dai una coppa. Ricevute: ${state.total}">🏆 <span>${chipLabel(state)}</span></button>`;
  };

  function showCups(){
    for(const button of document.querySelectorAll('[data-cup]')){
      const {total, given, label} = cupState(button.dataset.kind, button.dataset.cup);
      button.querySelector('span').textContent = 'total' in button.dataset ? chipLabel({total, given}) : label;
      button.classList.toggle('on', given);
      button.disabled = 'own' in button.dataset || given || pending.has(button.dataset.cup);
      button.setAttribute('aria-label', `${'own' in button.dataset ? 'Coppe ricevute' : 'Dai una coppa. Ricevute'}: ${total}`);
    }
    $('#cupsHeader').textContent = left === null ? '–/3' : `${left}/3`;
    $('#cupsModalLeft').textContent = left === null ? '' : left ? `Oggi ${left === 1 ? 'te ne resta 1' : `te ne restano ${left}`}` : 'Le hai usate tutte: tornano a mezzanotte';
    if(currentAccount) $('#profileCups').textContent = totals.get(currentAccount.id)?.total ?? 0;
  }

  globalThis.loadCupTotals = async function(posts, users = [], tournaments = []){
    if(!posts.length && !users.length && !tournaments.length) return;
    try {
      const rows = await stadiumApi.cupTotals(posts, users, tournaments);
      if(!currentAccount) return;
      rows.forEach(row => totals.set(row.target, row));
      showCups();
    } catch(error) {
      console.error('Coppe non caricate:', error.cause || error);
    }
  };

  globalThis.refreshCups = async function(){
    try {
      zone = await stadiumApi.setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
      cupDay = today();
      const value = await stadiumApi.cupsLeft();
      if(!currentAccount) return;
      left = value;
      showCups();
    } catch(error) {
      console.error('Coppe disponibili non caricate:', error.cause || error);
    }
    if(currentAccount) loadCupTotals([], [currentAccount.id]);
  };

  async function give(button){
    const {cup:id, kind} = button.dataset;
    if(pending.has(id)) return;
    if(left === 0){ toast('Hai già usato le 3 coppe di oggi: tornano a mezzanotte'); return; }
    pending.add(id);
    showCups();
    try {
      left = await stadiumApi.giveCup(kind, id);
      totals.set(id, {total:(totals.get(id)?.total || 0) + 1, given:true});
      const venue = venues?.find(item => item.id === id);
      if(venue) Object.assign(venue, totals.get(id));
      toast(left ? `Coppa assegnata! ${left === 1 ? 'Te ne resta 1' : `Te ne restano ${left}`} per oggi` : 'Coppa assegnata! Le prossime 3 arrivano a mezzanotte');
    } catch(error) {
      console.error('Coppa non assegnata:', error.cause || error);
      toast(error.message);
      refreshCups();
    } finally {
      pending.delete(id);
      showCups();
    }
  }

  // ---- Campi ----

  globalThis.showArena = function(name){
    const isVenues = name === 'venues';
    $('#tournamentsRoot').hidden = isVenues;
    root.hidden = !isVenues;
    $('#arenaTournaments').classList.toggle('on', !isVenues);
    $('#arenaVenues').classList.toggle('on', isVenues);
    if(isVenues) loadVenues();
  };

  globalThis.openVenues = function(text = ''){
    query = text;
    venues = null;
    adding = false;
    goTab('my-tournaments');
    showArena('venues');
  };

  async function loadVenues(){
    const mine = ++request;
    if(!venues) root.innerHTML = '<div class="card feed-card">Caricamento…</div>';
    try {
      const [rows, isAdmin] = await Promise.all([stadiumApi.listVenues(query), stadiumApi.isAdmin()]);
      if(mine !== request || !currentAccount) return;
      const first = !venues;
      venues = rows;
      admin = isAdmin;
      rows.forEach(row => totals.set(row.id, {total:row.total, given:row.given}));
      if(first) render(); else renderList();
    } catch(error) {
      if(mine !== request) return;
      console.error('Campi non caricati:', error.cause || error);
      root.innerHTML = `<div class="card feed-card">${esc(error.message)}</div>`;
    }
  }

  function render(){
    const field = (label, control) => `<label class="signup-field">${label}${control}</label>`;
    root.innerHTML = `<div class="sec-head"><div class="sec-title">Campi</div><button class="btn-gold" data-venue="add">➕ Aggiungi campo</button></div>
      ${adding ? `<form class="card feed-card cup-form"><b>Aggiungi un campo</b>
        ${field('Nome del campo', '<input name="name" maxlength="100" placeholder="Campo comunale">')}
        ${field('Sport', `<select name="sport">${['calcio','basket','pallavolo','padel','tennis','rugby','cricket','hockey','baseball'].map(sport => `<option value="${sport}" ${sport === currentAccount.sport ? 'selected' : ''}>${sport[0].toUpperCase() + sport.slice(1)}</option>`).join('')}</select>`)}
        <div class="cup-two">${field('Città', '<input name="city" maxlength="80">')}${field('Nazione', '<input name="country" maxlength="80" list="countryList">')}</div>
        ${field('Indirizzo o zona (facoltativo)', '<input name="address" maxlength="160">')}
        <p class="cup-note">Aggiungi solo campi sportivi reali. Non scrivere numeri di telefono o indirizzi di case private.</p>
        <div class="cup-error" role="alert"></div>
        <div class="cup-actions"><button class="btn-gold">Aggiungi</button><button type="button" class="btn-soft" data-venue="cancel">Annulla</button></div></form>` : ''}
      <input id="venueSearch" class="venue-search" type="search" maxlength="100" placeholder="Cerca per nome, città o sport" aria-label="Cerca un campo" value="${esc(query)}">
      <div id="venueList"></div>`;
    renderList();
  }

  function renderList(){
    $('#venueList').innerHTML = venues.map(venue => {
      const where = [venue.address, venue.city, venue.country].filter(Boolean).join(', ');
      return `<article class="card feed-card"><div class="cup-banner" style="margin:0"><span class="cup-icon">${sportIcon(venue.sport)}</span>
        <div class="cup-main"><b>${esc(venue.name)}</b><span>${esc(where)}</span></div></div>
        <div class="cup-actions">${cupButton('venue', venue.id, false, 'btn-soft')}
          <a class="btn-soft" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.name + ' ' + where)}">Mappa</a>
          ${reportButton('venue', venue.id)}
          ${admin ? `<button class="btn-soft" data-venue="delete" data-id="${venue.id}">Elimina</button>` : ''}</div></article>`;
    }).join('') || `<div class="card feed-card">${query ? 'Nessun campo trovato.' : 'Ancora nessun campo.'} Puoi aggiungerlo tu.</div>`;
  }

  document.addEventListener('click', async event => {
    const cup = event.target.closest('[data-cup]');
    if(cup && !cup.disabled) return give(cup);
    const button = event.target.closest('[data-venue]');
    if(!button) return;
    if(button.dataset.venue === 'delete'){
      if(!confirm('Eliminare il campo e le coppe ricevute?')) return;
      try {
        await stadiumApi.deleteVenue(button.dataset.id);
        toast('Campo eliminato');
        await loadVenues();
      } catch(error) {
        console.error('Campo non eliminato:', error.cause || error);
        toast(error.message);
      }
      return;
    }
    adding = button.dataset.venue === 'add';
    render();
    if(adding) root.querySelector('[name=name]').focus();
  });
  root.addEventListener('input', event => {
    if(event.target.id !== 'venueSearch') return;
    query = event.target.value.trim();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadVenues, 300);
  });
  root.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    const error = form.querySelector('.cup-error');
    error.textContent = [values.name, values.city, values.country].some(value => value.length < 2) ? 'Scrivi nome, città e nazione.' : '';
    if(error.textContent) return;
    const button = form.querySelector('.btn-gold');
    setBusy(button, true);
    try {
      await stadiumApi.addVenue(values);
      toast('Campo aggiunto');
      adding = false;
      query = values.name;
      venues = null;
      await loadVenues();
    } catch(failure) {
      console.error('Campo non aggiunto:', failure.cause || failure);
      error.textContent = failure.message;
    } finally {
      if(button.isConnected) setBusy(button, false);
    }
  });

  // A mezzanotte, nel fuso dell'utente, le coppe tornano 3 anche se la pagina resta aperta.
  const checkDay = () => {
    if(document.hidden || !currentAccount || !cupDay || cupDay === today()) return;
    totals.forEach(value => value.given = false);
    refreshCups();
  };
  setInterval(checkDay, 30000);
  document.addEventListener('visibilitychange', checkDay);

  globalThis.clearCups = () => {
    request++;
    totals.clear();
    left = venues = null;
    cupDay = '';
    adding = false;
    query = '';
    root.replaceChildren();
    showCups();
  };
})();

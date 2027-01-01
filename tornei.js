// Tornei: elenco, classifica, calendario, playoff, squadre, voto al migliore in campo e gestione per gli amministratori.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml, personName, avatarContent, openPerson).

// Classifica calcolata dai risultati: punti, differenza, realizzati, nome.
globalThis.tournamentStandings = function(teams, matches, win, draw){
  const rows = new Map(teams.map(team => [team.id, {id:team.id, name:team.name, played:0, won:0, drawn:0, lost:0, scored:0, conceded:0, points:0}]));
  for(const match of matches){
    if(match.home_score === null || match.stage === 'playoff') continue;
    for(const [team, own, other] of [[match.home_team, match.home_score, match.away_score], [match.away_team, match.away_score, match.home_score]]){
      const row = rows.get(team);
      row.played++; row.scored += own; row.conceded += other;
      if(own > other){ row.won++; row.points += win; }
      else if(own === other){ row.drawn++; row.points += draw; }
      else row.lost++;
    }
  }
  return [...rows.values()].sort((a, b) => b.points - a.points
    || (b.scored - b.conceded) - (a.scored - a.conceded) || b.scored - a.scored || a.name.localeCompare(b.name, 'it'));
};

// Girone all'italiana: ogni squadra gioca al massimo una volta per giornata.
globalThis.roundRobin = function(ids, homeAndAway){
  const teams = ids.length % 2 ? [...ids, null] : [...ids];
  const rounds = teams.length - 1;
  const matches = [];
  for(let round = 0; round < rounds; round++){
    for(let i = 0; i < teams.length / 2; i++){
      const pair = [teams[i], teams[teams.length - 1 - i]];
      if(pair.includes(null)) continue;
      const [home, away] = (i ? i % 2 : round % 2) ? pair.reverse() : pair;
      matches.push({round:round + 1, home, away});
    }
    teams.splice(1, 0, teams.pop());
  }
  return homeAndAway
    ? [...matches, ...matches.map(match => ({round:match.round + rounds, home:match.away, away:match.home}))]
    : matches;
};

// Chi passa il turno in uno scontro diretto; null se non è ancora giocato.
globalThis.playoffWinner = match => match.home_score === null ? null
  : match.home_score > match.away_score || (match.home_score === match.away_score && match.home_extra > match.away_extra) ? match.home_team : match.away_team;

if(globalThis.document) (() => {
  const SPORT_LIST = {calcio:['⚽','Calcio',3,1], basket:['🏀','Basket',2,0], pallavolo:['🏐','Pallavolo',3,0], padel:['🏓','Padel',1,0], rugby:['🏉','Rugby',4,2], baseball:['⚾','Baseball',2,1],
    cricket:['🏏','Cricket',2,1], hockey:['🏒','Hockey',3,1], tennis:['🎾','Tennis',1,0]};
  const TABS = {posts:'📰 Post', followers:'👥 Follower', standings:'Classifica', calendar:'Calendario', playoff:'Playoff', teams:'Squadre', lineup:'Formazione', info:'Informazioni', seasons:'Albo d’oro', manage:'⚙️ Gestione'};
  const ROLES = {player:'Giocatore', coach:'Allenatore', staff:'Dirigente o altro', referee:'Arbitro'};
  const esc = escapePostHtml;
  const root = $('#tournamentsRoot');
  let list = null;
  let cup = null;
  let tab = 'posts';
  let fans = null; // follower del torneo aperto, solo per gli amministratori
  let pages = null; // Bacheca e Galleria del torneo aperto: {key, node}
  let editing = false;
  let lineTeam = null;
  let rosterTeam = null; // ultima squadra scelta per aggiungere giocatori
  let section = null; // parte della Gestione da aprire subito: teams, roster o match
  let demoSport = null;
  let request = 0;

  const localInput = value => {
    if(!value) return '';
    const date = new Date(value);
    return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  };
  const place = item => [item.city, item.country].filter(Boolean).join(', ');
  const day = value => new Date(value + 'T12:00').toLocaleDateString(stadiumLocale(), {day:'numeric', month:'long', year:'numeric'});
  const field = (label, control) => `<label class="signup-field">${label}${control}</label>`;
  const isOwner = () => !!cup && cup.owner_id === currentAccount?.id;
  const isManager = () => isOwner() || !!cup?.admins.some(admin => admin.user_id === currentAccount?.id);
  const canEdit = () => isManager() && !cup.finished_at; // Un torneo concluso si riapre o si rinnova.
  const league = () => cup.matches.filter(match => match.stage !== 'playoff');
  const playoffs = () => cup.matches.filter(match => match.stage === 'playoff');
  const ranking = () => tournamentStandings(cup.teams, cup.matches, cup.points_win, cup.points_draw);
  const roundName = (round, total) => ['Finale', 'Semifinali', 'Quarti di finale', 'Ottavi di finale', 'Sedicesimi di finale'][total - round];
  const me = () => cup.players.find(player => player.user_id === currentAccount.id);
  const rosterOf = team => (cup.roster || []).filter(person => person.team_id === team);
  const shirt = person => person.number === null || person.number === undefined ? '' : `<span class="cup-shirt" data-raw>${person.number}</span>`;
  const myTeam = () => me()?.team_id;
  const canStream = () => canEdit() || (!!me()?.can_stream && !cup.finished_at);
  const teamName = id => cup.teams.find(team => team.id === id)?.name || '';
  const playerName = player => player.person ? personName(player.person) : player.username ? '@' + player.username : 'Profilo privato';

  // Il riquadro per scrivere è uno solo: prima di ridisegnare torna nella Home.
  function paint(html){
    if(root.contains($('#postComposer'))) showOwnPages(false);
    root.innerHTML = html;
  }
  const logo = item => item.avatarUrl ? `<span class="cup-icon has-photo"><img src="${esc(item.avatarUrl)}" alt=""></span>` : `<span class="cup-icon">${SPORT_LIST[item.sport][0]}</span>`;

  function closePages(){
    pages = null;
    closeProfilePages('cup');
  }
  function showPages(){
    const info = {id:cup.id, name:cup.name, manager:isManager()};
    const key = `${cup.id} ${info.manager}`;
    const known = pages?.key === key;
    if(!known) pages = {key, node:document.createElement('div')};
    root.querySelector('[data-cup-pages]').append(pages.node);
    if(known) resumeProfilePages('cup', info);
    else openProfilePages('cup', pages.node, null, info);
  }

  async function loadFans(){
    const id = cup.id;
    try {
      const people = await stadiumApi.tournamentFans(id);
      if(cup?.id !== id) return;
      fans = people;
      if(tab === 'followers' && !editing) render();
    } catch(error) {
      console.error('Follower del torneo non caricati:', error.cause || error);
      toast(error.message);
    }
  }
  function followers(){
    if(!fans) return '<div class="card feed-card">Caricamento…</div>';
    const hidden = cup.followers - fans.length;
    return `<div class="card feed-card"><b>Chi segue il torneo</b>${fans.map(person => `<div class="friend-row"><button class="friend-open" data-do="person" data-id="${person.id}">${personRow(person)}</button></div>`).join('')
      || '<p class="cup-note">Ancora nessun follower. Condividi il torneo per farlo conoscere.</p>'}
      ${fans.length && hidden > 0 && fans.length < 200 ? '<p class="cup-note">Alcuni follower hanno un profilo privato e non compaiono.</p>' : ''}</div>`;
  }

  async function open(id = null, wanted = null){
    const mine = ++request;
    if(!id){ cup = null; editing = false; }
    if(!cup || cup.id !== id) paint('<div class="card feed-card">Caricamento…</div>');
    try {
      const data = id ? await (id.startsWith('demo-') ? example(id.slice(5)) : stadiumApi.getTournament(id)) : await stadiumApi.listTournaments('');
      if(mine !== request || !currentAccount) return;
      if(id && !data){ toast('Torneo non trovato'); return open(); }
      if(id){
        fans = null;
        if(cup?.id !== id){ section = rosterTeam = null; tab = 'posts'; editing = false; lineTeam = null; }
        cup = data;
        if(wanted) tab = wanted;
      } else list = data;
      render();
      if(!cup?.demo) loadCupTotals([], [], id ? [id] : list.map(item => item.id));
    } catch(error) {
      if(mine !== request) return;
      console.error('Tornei non caricati:', error.cause || error);
      paint(`<div class="card feed-card">${esc(error.message)}</div>`);
    }
  }

  function render(){
    // Le sezioni di «Gestione» aperte restano aperte dopo una modifica.
    const title = section => section.querySelector('summary').textContent;
    const opened = [...root.querySelectorAll('details.cup-section[open]')].map(title);
    paint(editing ? form() : cup ? detail() : index());
    if(pages && pages.key.split(' ')[0] !== cup?.id) closePages();
    if(root.querySelector('[data-cup-pages]')) showPages();
    if(tab === 'followers' && cup && !editing && !fans) loadFans();
    root.querySelectorAll('details.cup-section').forEach(section => { if(opened.includes(title(section))) section.open = true; });
  }

  const example = sport => demoTournament(sport, ...SPORT_LIST[sport].slice(2));

  // Anteprima con dati inventati, sempre indicata come esempio.
  function preview(){
    const real = cup;
    demoSport ??= SPORT_LIST[currentAccount.sport] ? currentAccount.sport : 'calcio';
    cup = example(demoSport);
    const html = `<h3 class="cup-title">Come appare un torneo</h3><div class="card feed-card"><span class="demo-tag">ESEMPIO</span>
      <p class="cup-note">Squadre, giocatori e risultati sono inventati.</p>
      <div class="demo-sports">${Object.entries(SPORT_LIST).map(([key, value]) => `<button class="${key === demoSport ? 'on' : ''}" data-do="demoSport" data-id="${key}" aria-label="${value[1]}" aria-pressed="${key === demoSport}" title="${value[1]}">${value[0]}</button>`).join('')}</div>
      <b>Formazione dei ${esc(cup.teams[0].name)}</b>${lineupHtml(cup.sport, squad(cup.teams[0].id))}
      <button class="btn-gold" data-do="open" data-id="${cup.id}">Apri l’esempio completo</button></div>
      <h3 class="cup-title">Classifica di esempio</h3>${standings()}<h3 class="cup-title">Playoff di esempio</h3><div class="card feed-card">${bracket()}</div>`;
    cup = real;
    return html;
  }

  const squad = team => rosterOf(team).map(({name, number}) => ({name, number:number ?? undefined})).concat(cup.players.filter(player => player.team_id === team && player.role === 'player').map(player => ({number:player.number, name:playerName(player)})));

  function lineup(){
    if(!cup.teams.length) return '<div class="card feed-card">Ancora nessuna squadra.</div>';
    if(!cup.teams.some(team => team.id === lineTeam)) lineTeam = myTeam() || cup.teams[0].id;
    return `<div class="card feed-card"><div class="cup-match" style="border:none;margin:0;padding:0">${field('Squadra', `<select data-line>${cup.teams.map(team => `<option value="${team.id}" ${team.id === lineTeam ? 'selected' : ''}>${esc(team.name)}</option>`).join('')}</select>`)}</div>
      ${lineupHtml(cup.sport, squad(lineTeam))}
      ${cup.demo ? '' : '<p class="cup-note">Posizioni indicative: i giocatori sono messi in campo nell’ordine dell’elenco.</p>'}</div>`;
  }

  // Coppe ricevute, aggiornate da coppe.js.
  const countHtml = id => `<span class="cup-count" data-cup="${id}" data-kind="post" data-own>🏆 <span>0</span></span>`;

  const sponsored = item => item.sponsored_prize ? `<span class="cup-prize">🏅 <span>Sponsorizzato da The Stadium</span> • <span>Fase finale</span> • ${item.sponsored_prize} €</span>` : '';

  function index(){
    const card = item => `<button class="card cup-card" data-do="open" data-id="${item.id}">
      ${logo(item)}
      <span class="cup-main"><b>${esc(item.name)}</b><span>${esc([SPORT_LIST[item.sport][1], place(item)].filter(Boolean).join(' • '))}</span>
      <span>${item.teams} squadre • ${item.players} partecipanti${item.prize ? ' • Premio: ' + esc(item.prize) : ''}</span>
      <span>${countHtml(item.id)}${item.season > 1 ? ` • Edizione ${item.season}` : ''}${item.finished_at ? ` • Concluso: ha vinto ${esc(item.champion)}` : ''}</span>${sponsored(item)}</span><span aria-hidden="true">›</span></button>`;
    const mine = list.filter(item => item.mine);
    const others = list.filter(item => !item.mine);
    return `<div class="sec-head"><div class="sec-title">Tornei</div>
        ${isAdult(currentAccount.birthDate) ? '<button class="btn-gold" data-do="new">➕ Crea torneo</button>' : ''}</div>
      <div class="card feed-card"><b>🏅 <span>Tornei sponsorizzati da The Stadium</span></b>${SPONSOR_TEXT.map(text => `<p class="cup-note">${text}</p>`).join('')}</div>
      ${mine.length ? `<h3 class="cup-title">I miei tornei</h3>${mine.map(card).join('')}` : ''}
      <h3 class="cup-title">${mine.length ? 'Altri tornei' : 'Tutti i tornei'}</h3>
      ${others.map(card).join('') || '<div class="card feed-card">Ancora nessun torneo. Il primo può essere il tuo.</div>'}
      ${preview()}`;
  }

  function form(){
    const item = cup || {name:'', sport:currentAccount.sport || 'calcio', city:'', country:'', description:'', prize:'', sponsor:'', starts_on:'', join_open:true};
    const [win, draw] = cup ? [cup.points_win, cup.points_draw] : SPORT_LIST[item.sport].slice(2);
    const text = (name, label, max, placeholder = '') => field(label, `<input name="${name}" maxlength="${max}" value="${esc(item[name] || '')}" placeholder="${placeholder}">`);
    return `<form class="card feed-card cup-form" data-form="cup">
      <b>${cup ? 'Modifica torneo' : 'Nuovo torneo'}</b>
      <p class="cup-note">${cup ? 'Qui cambi nome, date e premio. Squadre, giocatori e partite si aggiungono dalla pagina del torneo.' : 'Il torneo è già iniziato? Va bene: dopo averlo creato puoi aggiungere squadre, giocatori e anche le partite già giocate con il risultato.'}</p>
      ${text('name', 'Nome', 80, 'Coppa di quartiere')}
      ${cup ? '' : field('Sport', `<select name="sport">${Object.entries(SPORT_LIST).map(([key, value]) => `<option value="${key}" ${key === item.sport ? 'selected' : ''}>${value[1]}</option>`).join('')}</select>`)}
      <div class="cup-two">${text('city', 'Città', 80)}${text('country', 'Nazione', 80).replace('<input ', '<input list="countryList" ')}</div>
      ${field('Data di inizio', `<input type="date" name="starts_on" value="${item.starts_on || ''}">`)}
      <div class="cup-two">${field('Punti vittoria', `<input type="number" name="points_win" min="1" max="10" value="${win}">`)}${field('Punti pareggio', `<input type="number" name="points_draw" min="0" max="10" value="${draw}">`)}</div>
      ${text('prize', 'Premio (facoltativo)', 200, 'Trofeo e 200 €')}
      ${text('sponsor', 'Sponsor (facoltativo)', 120, 'Nome dell’attività')}
      ${field('Regolamento e note', `<textarea name="description" maxlength="1000" rows="5">${esc(item.description)}</textarea>`)}
      ${cup ? `<label class="cup-check"><input type="checkbox" name="join_open" ${item.join_open ? 'checked' : ''}> Accetta richieste di iscrizione</label>` : ''}
      <p class="cup-note">Classifica e risultati sono visibili a tutti gli iscritti al sito; li modificano solo gli amministratori. Premi e quote li gestisci tu, fuori da The Stadium, rispettando le regole del tuo Paese.</p>
      <div class="cup-error" role="alert"></div>
      <div class="cup-actions"><button class="btn-gold">${cup ? 'Salva' : 'Crea torneo'}</button><button type="button" class="btn-soft" data-do="cancel">Annulla</button></div>
    </form>`;
  }

  // Pallino in alto a destra del riquadro: apre i comandi, uno per pallino.
  function options(manager){
    const round = (icon, label) => `<span class="round" aria-hidden="true">${icon}</span><small>${label}</small>`;
    const item = (action, icon, label, id = '') => `<button class="round-item" data-do="${action}" data-id="${id}">${round(icon, label)}</button>`;
    const waiting = manager ? cup.requests.length : 0;
    return `<details class="cup-menu"><summary aria-label="Opzioni" title="Opzioni">⚙️${waiting ? `<span class="cup-badge">${waiting}</span>` : ''}</summary><div class="round-list">
      ${manager ? item('edit', '✏️', 'Modifica') + item('photo', '📷', cup.avatarUrl ? 'Cambia foto' : 'Aggiungi foto') + (cup.avatarUrl ? item('removePhoto', '🗑️', 'Togli foto') : '')
        + item('tab', '🛠️', 'Gestione', 'manage') : ''}
      ${item('share', '🔗', 'Condividi')}
      ${!manager && cup.owner ? item('write', '✉️', 'Scrivi') : ''}
      ${siteAdmin && !cup.finished_at ? item('sponsor', '🏅', 'Sponsorizza') : ''}
      ${manager ? '' : reportButton('tournament', cup.id, 'round-item', round('🚩', 'Segnala'))}</div>
      ${manager ? '<input type="file" accept="image/*" data-photo hidden>' : ''}</details>`;
  }

  function detail(){
    const shown = {posts:!cup.demo, followers:isManager(), seasons:cup.seasons.length, manage:isManager()};
    if(tab in shown && !shown[tab]) tab = cup.demo ? 'standings' : 'posts';
    const manager = isManager();
    return `<button class="btn-soft" data-do="back">‹ Tutti i tornei</button>
      <div class="card feed-card cup-banner">
        ${logo(cup)}
        <div class="cup-main"><b>${esc(cup.name)}</b><span>${esc([SPORT_LIST[cup.sport][1], place(cup), cup.starts_on ? 'dal ' + day(cup.starts_on) : ''].filter(Boolean).join(' • '))}</span>
        ${cup.season > 1 ? `<span>Edizione ${cup.season}</span>` : ''}
        ${cup.prize ? `<span>Premio: ${esc(cup.prize)}</span>` : ''}${cup.sponsor ? `<span class="cup-sponsor">SPONSOR • ${esc(cup.sponsor)}</span>` : ''}${sponsored(cup)}
        ${manager ? '<span class="cup-role"><span class="demo-tag">Sei amministratore</span></span>' : ''}
        ${cup.demo ? '' : `<div class="cup-stats"><span><b class="cup-fans">${cup.followers}</b> follower</span>${cupChip(cup.id)}
          <button class="cup-stat" data-do="gifts" title="Regali ricevuti" aria-label="Regali ricevuti">🎁 <span>${cup.gifts ?? 0}</span></button></div>`}</div>
        ${cup.demo ? '' : options(manager)}
      </div>
      ${cup.finished_at ? `<div class="card cup-champion"><span>🏆 Vincitore</span><b data-raw>${esc(cup.champion)}</b></div>` : ''}
      ${cup.demo ? '<p class="cup-note"><span class="demo-tag">ESEMPIO</span> Squadre, giocatori e risultati sono inventati.</p>'
        : manager ? '' : `<div class="quick-actions"><button class="${cup.following ? 'btn-soft' : 'btn-gold'}" data-do="follow">${cup.following ? '✓ Segui già' : '➕ Segui'}</button></div>`}
      ${canEdit() ? `<div class="card feed-card cup-build"><b>Completa il torneo</b><div class="cup-build-row">
        ${[['teams', '👥', 'Squadre', cup.teams.length], ['roster', '🏃', 'Giocatori', (cup.roster || []).length + cup.players.filter(person => person.role === 'player').length], ['match', '📅', 'Partite', cup.matches.length]]
          .map(([key, icon, label, count]) => `<button data-do="go" data-id="${key}"><span aria-hidden="true">${icon}</span><b data-raw>${count}</b><span>${label}</span><small>➕ Aggiungi</small></button>`).join('')}</div></div>` : ''}
      ${(cup.lives || []).map((live, i) => `<div class="card feed-card"><div class="live-head"><div><b data-raw>${esc(live.title)}</b></div><span class="badge-live"><span class="dot"></span>IN DIRETTA</span></div>
        <button class="btn-gold" style="width:100%" data-do="watchLive" data-id="${i}"><span>🔴 Guarda la diretta</span>${manager ? '' : ' 🎁'}</button></div>`).join('')}
      <div class="tournament-tabs">${Object.entries(TABS).filter(([key]) => shown[key] ?? true).map(([key, label]) => `<button class="tournament-tab ${key === tab ? 'on' : ''}" data-do="tab" data-id="${key}"><span>${label}</span>${key === 'manage' && cup.requests.length ? `<span class="cup-badge">${cup.requests.length}</span>` : ''}</button>`).join('')}</div>
      ${{posts:() => '<div data-cup-pages></div>', followers, standings, calendar, playoff, lineup, teams, info, seasons, manage}[tab]()}`;
  }

  function standings(){
    if(!cup.teams.length) return `<div class="card feed-card">Ancora nessuna squadra.${canEdit() ? ' Aggiungile dalla scheda «Gestione».' : ''}</div>`;
    const mine = myTeam();
    return `<div class="card feed-card cup-scroll"><table class="cup-table"><thead><tr><th>#</th><th>Squadra</th><th title="Punti">Pt</th><th title="Giocate">G</th><th title="Vinte">V</th><th title="Pareggiate">N</th><th title="Perse">P</th><th title="Differenza">+/−</th></tr></thead><tbody>
      ${ranking().map((row, i) => `<tr ${row.id === mine ? 'class="mine"' : ''}><td>${i + 1}</td><td>${esc(row.name)}</td><td><b>${row.points}</b></td><td>${row.played}</td><td>${row.won}</td><td>${row.drawn}</td><td>${row.lost}</td><td>${row.scored - row.conceded}</td></tr>`).join('')}
      </tbody></table></div>`;
  }

  const slotName = (match, side) => match[side] ? teamName(match[side]) : 'Da definire';

  function matchCard(match){
    const direct = match.stage === 'playoff';
    const ready = match.home_team && match.away_team;
    const lock = match.verified ? 'readonly' : '';
    const extras = side => `<input type="number" name="${side}" min="0" max="99">`;
    const done = match.home_score !== null;
    const when = match.played_at ? new Date(match.played_at).toLocaleString(stadiumLocale(), {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}) : 'Data da definire';
    const candidates = cup.players.filter(player => player.role === 'player' && [match.home_team, match.away_team].includes(player.team_id));
    const best = Math.max(0, ...match.votes.map(vote => vote.votes));
    const winners = match.votes.filter(vote => vote.votes === best).map(vote => candidates.find(player => player.user_id === vote.player_id)).filter(Boolean);
    const choices = candidates.filter(player => player.user_id !== currentAccount.id);
    return `<div class="cup-match">
      <div class="cup-line"><span>${esc(slotName(match, 'home_team'))}</span><b>${done ? `${match.home_score} – ${match.away_score}` : 'vs'}</b><span>${esc(slotName(match, 'away_team'))}</span></div>
      ${match.home_extra !== null && match.home_extra !== undefined ? `<div class="cup-note">Spareggio: ${match.home_extra} – ${match.away_extra}</div>` : ''}
      <div class="cup-note">${esc([when, match.venue].filter(Boolean).join(' • '))}</div>
      ${match.verified ? '<div class="cup-note">✅ Risultato confermato da The Stadium</div>' : ''}
      ${(match.disputes || []).map(item => `<div class="cup-dispute">⚠️ ${item.referee_id === currentAccount.id ? 'Hai segnalato un altro risultato' : 'L’arbitro segnala un altro risultato'}: <b>${item.home_score} – ${item.away_score}${item.home_extra === null ? '' : ` (${item.home_extra} – ${item.away_extra})`}</b><span data-raw>«${esc(item.note)}»</span>
        <span>${isManager() ? 'Se è giusto, correggi il risultato. Altrimenti deciderà The Stadium.' : 'In attesa della correzione o della decisione di The Stadium.'}</span></div>`).join('')}
      ${cup.demo ? '' : liveButton(match)}
      ${winners.length ? `<div class="cup-note">⭐ Migliore in campo: ${winners.map(player => esc(playerName(player))).join(', ')} (${best} ${best === 1 ? 'voto' : 'voti'})</div>` : ''}
      ${done && me() && choices.length ? field('Il tuo voto', `<select data-vote="${match.id}"><option value="">Scegli il migliore in campo</option>${choices.map(player => `<option value="${player.user_id}" ${player.user_id === match.myVote ? 'selected' : ''}>${esc(playerName(player))} — ${esc(teamName(player.team_id))}</option>`).join('')}</select>`) : ''}
      ${canEdit() ? `<details><summary>${done ? 'Correggi' : 'Inserisci risultato o data'}</summary><form class="cup-form" data-form="match" data-id="${match.id}" ${direct ? 'data-direct' : ''}>
        ${ready ? `<div class="cup-two">${field(esc(teamName(match.home_team)), `<input type="number" name="home" min="0" max="999" value="${match.home_score ?? ''}" ${lock}>`)}${field(esc(teamName(match.away_team)), `<input type="number" name="away" min="0" max="999" value="${match.away_score ?? ''}" ${lock}>`)}</div>
        ${direct ? `<div class="cup-two">${field('Spareggio (se è parità)', `<input type="number" name="homeExtra" min="0" max="99" value="${match.home_extra ?? ''}" ${lock}>`)}${field('Spareggio (se è parità)', `<input type="number" name="awayExtra" min="0" max="99" value="${match.away_extra ?? ''}" ${lock}>`)}</div>` : ''}` : '<p class="cup-note">Il risultato si potrà inserire quando si conoscono le due squadre.</p>'}
        <div class="cup-two">${field('Data e ora', `<input type="datetime-local" name="when" value="${localInput(match.played_at)}">`)}${field('Campo', `<input name="venue" maxlength="120" value="${esc(match.venue)}">`)}</div>
        <div class="cup-error" role="alert"></div><div class="cup-actions"><button class="btn-gold">Salva</button>${direct || match.verified ? '' : `<button type="button" class="btn-soft" data-do="removeMatch" data-id="${match.id}">Elimina partita</button>`}</div></form></details>` : ''}
      ${canStream() ? `<details><summary>${match.live ? 'Modifica la diretta' : '📹 Aggiungi la diretta'}</summary><form class="cup-form" data-form="live" data-id="${match.id}">
        ${field('Link della diretta', `<input name="link" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="https://youtube.com/live/…" value="${match.live ? esc(match.live.provider === 'youtube' ? 'https://youtube.com/live/' + match.live.ref : 'https://twitch.tv/' + match.live.ref) : ''}">`)}
        <label class="cup-check"><input type="checkbox" name="allowed"> Ho il permesso dell’organizzatore, del campo e delle persone riprese (dei genitori per i minorenni). Non è una partita professionistica.</label>
        <div class="cup-error" role="alert"></div><div class="cup-actions"><button class="btn-gold">Salva la diretta</button>${match.live ? `<button type="button" class="btn-soft" data-do="removeLive" data-id="${match.id}">Togli la diretta</button>` : ''}<button type="button" class="btn-soft" data-do="guide">❔ Come si fa</button></div></form></details>` : ''}
      ${me()?.role === 'referee' && !isManager() && done && !match.verified && !match.disputes.some(item => item.referee_id === currentAccount.id) ? `<details><summary>⚠️ Segnala un risultato sbagliato</summary><form class="cup-form" data-form="dispute" data-id="${match.id}" ${direct ? 'data-direct' : ''}>
        <p class="cup-note">Scrivi il risultato giusto. Lo vedranno gli amministratori del torneo e The Stadium, che può correggerlo.</p>
        <div class="cup-two">${field(esc(teamName(match.home_team)), '<input type="number" name="home" min="0" max="999">')}${field(esc(teamName(match.away_team)), '<input type="number" name="away" min="0" max="999">')}</div>
        ${direct ? `<div class="cup-two">${field('Spareggio (se è parità)', extras('homeExtra'))}${field('Spareggio (se è parità)', extras('awayExtra'))}</div>` : ''}
        ${field('Motivo', '<textarea name="note" maxlength="300" rows="3" placeholder="Per esempio: il secondo gol era stato annullato"></textarea>')}
        <div class="cup-error" role="alert"></div><button class="btn-gold">Invia segnalazione</button></form></details>` : ''}
    </div>`;
  }

  function calendar(){
    const games = league();
    const rounds = [...new Set(games.map(match => match.round))].sort((a, b) => a - b);
    return rounds.map(round => `<div class="card feed-card"><b>Giornata ${round}</b>${games.filter(match => match.round === round).map(matchCard).join('')}</div>`).join('')
      || `<div class="card feed-card">Il calendario non è ancora pronto.${canEdit() ? '<div class="cup-actions"><button class="btn-gold" data-do="go" data-id="match">➕ Aggiungi partite</button></div>' : ''}</div>`;
  }

  // Tabellone: una colonna per turno.
  function bracket(){
    const games = playoffs();
    const total = Math.max(...games.map(match => match.round));
    const side = (match, team, score, extra) => `<div class="${match.home_score !== null && playoffWinner(match) === match[team] ? 'win' : ''}"><span>${esc(slotName(match, team))}</span><span>${match[score] ?? ''}${match[extra] === null || match[extra] === undefined ? '' : ` (${match[extra]})`}</span></div>`;
    return `<div class="bracket">${Array.from({length:total}, (_, i) => i + 1).map(round => `<div class="bracket-round"><b>${roundName(round, total)}</b><div class="bracket-games">
      ${games.filter(match => match.round === round).map(match => `<div class="bracket-game">${side(match, 'home_team', 'home_score', 'home_extra')}${side(match, 'away_team', 'away_score', 'away_extra')}</div>`).join('')}</div></div>`).join('')}</div>`;
  }

  function playoff(){
    const games = playoffs();
    if(!games.length) return `<div class="card feed-card">I playoff non sono ancora iniziati.${canEdit() ? ' Creali dalla scheda «Gestione».' : ''}</div>`;
    const total = Math.max(...games.map(match => match.round));
    return `<div class="card feed-card">${bracket()}<p class="cup-note">Scontri diretti: chi vince passa il turno, chi perde è eliminato.</p></div>
      ${Array.from({length:total}, (_, i) => total - i).map(round => `<div class="card feed-card"><b>${roundName(round, total)}</b>${games.filter(match => match.round === round).map(matchCard).join('')}</div>`).join('')}`;
  }

  const personHtml = (id, person, fallback) => person && !cup.demo ? `<button class="cup-link" data-do="person" data-id="${id}">${esc(personName(person))}</button>` : `<span>${esc(person ? personName(person) : fallback)}</span>`;

  const roleTag = person => person.role === 'player' ? '' : ` <span class="demo-tag">${ROLES[person.role]}</span>`;
  const ORDER = Object.keys(ROLES);

  // Invito ai compagni: il link apre il torneo anche dopo l'iscrizione al sito.
  const cupUrl = () => `${location.origin}/?torneo=${cup.id}`;
  function invite(){
    if(cup.demo || cup.finished_at || !cup.join_open || !(me() || cup.myRequest || isManager())) return '';
    const text = translateText(`Gioca con noi nel torneo «${cup.name}» su The Stadium!`) + ' ' + cupUrl();
    return `<div class="card feed-card"><b>Invita la squadra</b><p class="cup-note">Manda il link del torneo ai tuoi compagni: si iscrivono e scelgono la squadra.</p>
      <div class="cup-actions"><a class="btn-gold" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(text)}">📲 Invita su WhatsApp</a><button class="btn-soft" data-do="copyLink">Copia link</button></div></div>`;
  }

  // Partecipazione: chi sei nel torneo, richiesta in attesa oppure modulo per iscriversi.
  function membership(){
    if(cup.demo) return '';
    const mine = me();
    const position = item => `<b>${ROLES[item.role]}</b>${item.team_id ? ` • <span data-raw>${esc(teamName(item.team_id))}</span>` : ''}`;
    if(mine) return `<div class="card feed-card"><span>Partecipi come</span> ${position(mine)}${mine.can_stream ? '<p class="cup-note">📹 Sei delegato a trasmettere le partite: trovi «Aggiungi la diretta» sotto ogni partita del calendario.</p>' : ''}
      ${mine.role === 'referee' ? '<p class="cup-note">Se un risultato pubblicato è sbagliato, segnalalo sotto la partita.</p>' : ''}<div class="cup-actions"><button class="btn-soft" data-do="leave">Lascia il torneo</button></div></div>`;
    if(cup.finished_at) return '';
    if(cup.myRequest) return `<div class="card feed-card"><span>⏳ Richiesta inviata:</span> ${position(cup.myRequest)}<p class="cup-note">Aspetta la risposta degli amministratori.</p><div class="cup-actions"><button class="btn-soft" data-do="withdraw">Ritira richiesta</button></div></div>`;
    if(!cup.join_open && !isManager()) return '<p class="cup-note">Le iscrizioni a questo torneo sono chiuse.</p>';
    const roles = ORDER.filter(role => cup.teams.length || role === 'referee').filter(role => !isManager() || role !== 'referee');
    if(!roles.length) return '';
    const usual = {Allenatore:'coach', Arbitro:'referee'}[currentAccount.role] || 'player';
    return `<form class="card feed-card cup-form" data-form="join"><b>Partecipa al torneo</b>
      ${field('Il tuo ruolo', `<select name="role">${roles.map(role => `<option value="${role}" ${role === usual ? 'selected' : ''}>${ROLES[role]}</option>`).join('')}</select>`)}
      <div data-team ${roles.includes(usual) && usual !== 'referee' || !roles.includes('referee') ? '' : 'hidden'}>${field('Squadra', `<select name="team">${cup.teams.map(team => `<option value="${team.id}">${esc(team.name)}</option>`).join('')}</select>`)}</div>
      ${isManager() ? '' : '<p class="cup-note">Un amministratore deve accettarti. Gli amministratori vedranno il tuo username.</p>'}
      <div class="cup-error" role="alert"></div><button class="btn-gold">${isManager() ? 'Partecipa' : 'Invia richiesta'}</button></form>`;
  }

  function teams(){
    const list = (title, members, note, extra = '') => `<div class="card feed-card"><div class="cup-line"><b>${title}</b><span class="cup-note">${note}</span></div>
      ${members.map(person => `<div class="cup-player"><span>${personHtml(person.user_id, person.person, playerName(person))}${roleTag(person)}</span></div>`).join('')}${extra}</div>`;
    const referees = cup.players.filter(person => person.role === 'referee');
    return membership() + invite() + (cup.teams.map(team => {
      const members = cup.players.filter(person => person.team_id === team.id).sort((a, b) => (a.role === 'player') - (b.role === 'player'));
      const written = rosterOf(team.id);
      const count = members.filter(person => person.role === 'player').length + written.length;
      return list(esc(team.name), members, `${count} ${count === 1 ? 'giocatore' : 'giocatori'}`,
        written.map(person => `<div class="cup-player"><span data-raw>${shirt(person)}${esc(person.name)}</span></div>`).join('') + (canEdit() ? `<div class="cup-actions"><button class="btn-soft" data-do="go" data-id="roster" data-team="${team.id}">➕ Aggiungi giocatori</button></div>` : ''));
    }).join('') || `<div class="card feed-card">Ancora nessuna squadra.${canEdit() ? ' Aggiungile dalla scheda «Gestione».' : ''}</div>`)
      + (referees.length ? list('Arbitri', referees, '') : '');
  }

  // Edizioni passate: classifica e tabellone con i nomi di allora.
  function seasons(){
    const real = cup;
    const html = cup.seasons.map(({season, champion, finished_at, data}) => {
      cup = {...real, ...data, demo:true, admins:[], players:[], finished_at, matches:(data.matches || []).map(match => ({...match, votes:[]}))};
      return `<div class="card feed-card"><div class="cup-line"><b>Edizione ${season}</b><span>🏆</span><b data-raw>${esc(champion)}</b></div>
        <p class="cup-note">${esc(new Date(finished_at).toLocaleDateString(stadiumLocale(), {day:'numeric', month:'long', year:'numeric'}))}</p>
        <details><summary>Classifica e risultati</summary>${league().length ? standings() : ''}${playoffs().length ? bracket() : ''}</details></div>`;
    }).join('');
    cup = real;
    return html;
  }

  // ---- Gestione: tutto ciò che possono fare solo gli amministratori ----
  function manage(){
    const card = (title, body) => `<div class="card feed-card cup-section"><b>${title}</b>${body}</div>`;
    const fold = (title, body, open = false, key = '') => `<details class="card feed-card cup-section" ${key ? `data-section="${key}"` : ''} ${open || key && key === section ? 'open' : ''}><summary>${title}</summary>${body}</details>`;
    const error = '<div class="cup-error" role="alert"></div>';
    const edit = canEdit();
    const direct = playoffs();
    const regular = league();
    const missing = regular.filter(match => match.home_score === null).length;
    const parts = [];
    const memberRow = person => `<div class="cup-player"><span>${esc(playerName(person))}</span><span class="cup-actions">${person.role === 'referee' ? '' : `<select data-role="${person.user_id}" aria-label="Ruolo">${ORDER.filter(role => role !== 'referee').map(role => `<option value="${role}" ${role === person.role ? 'selected' : ''}>${ROLES[role]}</option>`).join('')}</select>`}<button class="btn-soft" data-do="removePlayer" data-id="${person.user_id}">Rimuovi</button></span></div>`;

    if(edit) parts.push(card('Richieste di iscrizione', cup.requests.map(item => `<div class="cup-player"><span><button class="cup-link" data-do="person" data-id="${item.user_id}" data-raw>@${esc(item.username)}</button> <span class="cup-note"><span>${ROLES[item.role]}</span>${item.team_id ? ` • <span data-raw>${esc(teamName(item.team_id))}</span>` : ''}</span></span>
      <span class="cup-actions"><button class="btn-gold" data-do="accept" data-id="${item.user_id}">Accetta</button><button class="btn-soft" data-do="reject" data-id="${item.user_id}">Rifiuta</button></span></div>`).join('')
      || `<p class="cup-note">${cup.join_open ? 'Nessuna richiesta in attesa.' : 'Le iscrizioni sono chiuse: riaprile da «Dati del torneo».'}</p>`));

    if(edit) parts.push(fold('1. Squadre', `${cup.teams.map(team => `<div class="cup-match"><div class="cup-line"><b>${esc(team.name)}</b><span></span><button class="btn-soft" data-do="removeTeam" data-id="${team.id}">Elimina squadra</button></div>
        ${cup.players.filter(player => player.team_id === team.id).map(memberRow).join('')}</div>`).join('')}
      ${cup.players.some(person => person.role === 'referee') ? `<div class="cup-match"><b>Arbitri</b>${cup.players.filter(person => person.role === 'referee').map(memberRow).join('')}</div>` : ''}
      <form class="cup-form" data-form="teams">${field('Aggiungi squadre (una per riga)', '<textarea name="names" rows="4" placeholder="Leoni&#10;Falchi"></textarea>')}${error}<button class="btn-gold">Aggiungi</button></form>`, !cup.teams.length, 'teams'));
    if(edit) parts.push(fold('2. Giocatori', !cup.teams.length ? '<p class="cup-note">Prima aggiungi almeno una squadra.</p>' : `
      <p class="cup-note">Scrivi tu i nomi, anche di chi non è iscritto al sito. Chi è iscritto può anche chiedere di entrare nella squadra.</p>
      <form class="cup-form" data-form="roster">${field('Squadra', `<select name="team" data-roster-team>${cup.teams.map(team => `<option value="${team.id}" ${team.id === rosterTeam ? 'selected' : ''}>${esc(team.name)}</option>`).join('')}</select>`)}
        ${field('Giocatori (uno per riga)', '<textarea name="names" rows="6" placeholder="10 Mario R.&#10;7 Luca&#10;Andrea"></textarea>')}
        <p class="cup-note">Puoi mettere il numero di maglia prima del nome. Scrivi solo persone che sono d’accordo; per i minorenni usa solo il nome o un soprannome.</p>
        ${error}<button class="btn-gold">Aggiungi giocatori</button></form>
      ${cup.teams.filter(team => rosterOf(team.id).length).map(team => `<div class="cup-match"><b data-raw>${esc(team.name)}</b>${rosterOf(team.id).map(person => `<div class="cup-player"><span data-raw>${shirt(person)}${esc(person.name)}</span><button class="btn-soft" data-do="removeRoster" data-id="${person.id}">Rimuovi</button></div>`).join('')}</div>`).join('')}`, false, 'roster'));

    if(edit){
      const options = cup.teams.map(team => `<option value="${team.id}">${esc(team.name)}</option>`).join('');
      parts.push(fold('3. Partite di campionato', cup.teams.length < 2 ? '<p class="cup-note">Aggiungi almeno 2 squadre per creare il calendario.</p>' : `
        ${regular.length ? '<p class="cup-note">I risultati si inseriscono dalla scheda «Calendario».</p>' : `<form class="cup-form" data-form="calendar">
          ${field('Formula', '<select name="legs"><option value="1">Solo andata</option><option value="2">Andata e ritorno</option></select>')}
          ${field('Prima giornata (poi una a settimana)', `<input type="datetime-local" name="first" value="${cup.starts_on ? cup.starts_on + 'T20:00' : ''}">`)}
          ${error}<button class="btn-gold">Genera calendario</button></form>`}
        <details ${section === 'match' || !regular.length ? 'open' : ''}><summary>Aggiungi una partita, anche già giocata</summary><form class="cup-form" data-form="addMatch">
          <div class="cup-two">${field('Prima squadra', `<select name="home">${options}</select>`)}${field('Seconda squadra', `<select name="away">${options}</select>`)}</div>
          <div class="cup-two">${field('Giornata', `<input type="number" name="round" min="1" max="200" value="${Math.max(0, ...regular.map(match => match.round)) + 1}">`)}${field('Data e ora', '<input type="datetime-local" name="when">')}</div>
          ${field('Campo (facoltativo)', '<input name="venue" maxlength="120">')}
          <div class="cup-two">${field('Punti prima squadra', '<input type="number" name="homeScore" min="0" max="999">')}${field('Punti seconda squadra', '<input type="number" name="awayScore" min="0" max="999">')}</div>
          <p class="cup-note">Se la partita non è ancora stata giocata, lascia vuoto il risultato.</p>
          ${error}<button class="btn-gold">Aggiungi partita</button></form></details>`, cup.teams.length > 1 && !regular.length && !direct.length, 'match'));

      const sizes = [2, 4, 8, 16, 32].filter(size => size <= cup.teams.length);
      parts.push(fold('4. Playoff a scontri diretti', direct.length ? `<p class="cup-note">I risultati si inseriscono dalla scheda «Playoff»: chi vince passa da solo al turno successivo.</p><button class="btn-soft" data-do="removePlayoffs">Elimina i playoff</button>`
        : !sizes.length ? '<p class="cup-note">Aggiungi almeno 2 squadre.</p>' : `<form class="cup-form" data-form="playoffs">
          ${field('Squadre che si qualificano', `<select name="size">${sizes.map(size => `<option value="${size}" ${size === Math.min(4, sizes.at(-1)) ? 'selected' : ''}>Le prime ${size}</option>`).join('')}</select>`)}
          <p class="cup-note">Si parte dalla classifica: la prima incontra l’ultima qualificata, la seconda la penultima e così via.</p>
          ${missing ? `<p class="cup-note">⚠️ Partite di campionato ancora da giocare: ${missing}</p>` : ''}
          ${error}<button class="btn-gold">Crea i playoff</button></form>`, !!regular.length && !missing && !direct.length));
    }

    const final = direct.length ? direct.reduce((last, match) => match.round > last.round ? match : last) : null;
    if(edit){
      const managers = [cup.owner_id, ...cup.admins.map(admin => admin.user_id)];
      const members = cup.players.filter(person => !managers.includes(person.user_id));
      const free = members.filter(person => !person.can_stream);
      parts.push(fold('📹 Dirette', `<p class="cup-note">Puoi trasmettere le partite con YouTube o Twitch e mostrarle qui. Durante la diretta ogni spettatore può fare un regalo al torneo.</p>
        <div class="cup-actions"><button class="btn-soft" data-do="guide">❔ Come trasmettere una partita</button></div>
        <div class="cup-match"><b>Persone delegate</b><p class="cup-note">Se non puoi essere presente, delega un partecipante: potrà aggiungere la diretta alle partite, ma non cambiare risultati o squadre.</p>
        ${members.filter(person => person.can_stream).map(person => `<div class="cup-player"><span>${esc(playerName(person))}${roleTag(person)}</span><button class="btn-soft" data-do="undelegate" data-id="${person.user_id}">Togli delega</button></div>`).join('')}
        ${free.length ? `<form class="cup-form" data-form="delegate">${field('Partecipante', `<select name="user">${free.map(person => `<option value="${person.user_id}">${esc(playerName(person))}</option>`).join('')}</select>`)}${error}<button class="btn-gold">Delega a trasmettere</button></form>`
          : members.length ? '' : '<p class="cup-note">Prima accetta almeno un partecipante.</p>'}</div>`));
    }
    parts.push(cup.finished_at ? card('Torneo concluso', `<p class="cup-note">Rinnovandolo inizia l’edizione ${cup.season + 1}: restano squadre, giocatori, amministratori, coppe e regali ricevuti. Classifica e risultati di oggi vanno nell’albo d’oro.</p>
        <form class="cup-form" data-form="renew">${field('Data di inizio (facoltativa)', '<input type="date" name="starts_on">')}${error}
        <div class="cup-actions"><button class="btn-gold">🔄 Rinnova il torneo</button><button type="button" class="btn-soft" data-do="reopen">Riapri per correggere</button></div></form>`)
      : fold('5. Concludi il torneo', !cup.matches.some(match => match.home_score !== null) ? '<p class="cup-note">Potrai concluderlo dopo aver inserito almeno un risultato.</p>'
        : final && final.home_score === null ? '<p class="cup-note">Prima inserisci il risultato della finale.</p>' : `<form class="cup-form" data-form="finish">
          ${final ? `<input type="hidden" name="champion" value="${playoffWinner(final)}"><p>🏆 <b data-raw>${esc(teamName(playoffWinner(final)))}</b></p>`
            : field('Vincitore', `<select name="champion">${ranking().map(row => `<option value="${row.id}">${esc(row.name)}</option>`).join('')}</select>`)}
          ${missing ? `<p class="cup-note">⚠️ Partite di campionato ancora da giocare: ${missing}</p>` : ''}
          <p class="cup-note">Dopo potrai rinnovarlo per una nuova edizione senza perdere coppe e regali.</p>${error}<button class="btn-gold">Concludi il torneo</button></form>`, final?.home_score != null));

    const people = [`<div class="cup-player">${personHtml(cup.owner_id, cup.owner, 'Profilo privato')}<span class="cup-note">Organizzatore</span></div>`,
      ...cup.admins.map(admin => `<div class="cup-player">${personHtml(admin.user_id, admin.person, 'Profilo privato')}${admin.user_id === currentAccount.id ? '<button class="btn-soft" data-do="resign">Rinuncia</button>' : isOwner() ? `<button class="btn-soft" data-do="removeAdmin" data-id="${admin.user_id}">Rimuovi</button>` : ''}</div>`)];
    parts.push(fold('Amministratori', `<p class="cup-note">Al massimo 3, compreso l’organizzatore. Possono accettare i giocatori e modificare squadre, partite e risultati. Solo l’organizzatore sceglie gli altri amministratori ed elimina il torneo.</p>${people.join('')}
      ${isOwner() && cup.admins.length < 2 ? `<form class="cup-form" data-form="admin">${field('Username da aggiungere', '<input name="username" maxlength="31" autocapitalize="off" autocomplete="off" placeholder="@mariorossi">')}${error}<button class="btn-gold">Aggiungi amministratore</button></form>` : ''}`));

    parts.push(card('Dati del torneo', `<div class="cup-actions"><button class="btn-soft" data-do="edit">Modifica nome, premio e regolamento</button>${isOwner() ? '<button class="btn-soft" data-do="delete">Elimina torneo</button>' : ''}</div>`));
    return parts.join('');
  }

  function info(){
    return `<div class="card feed-card"><div class="cup-text" ${cup.demo || !cup.description ? "" : "data-raw"}>${esc(cup.description) || 'L’organizzatore non ha ancora scritto il regolamento.'}</div>
      <p class="cup-note">Vittoria ${cup.points_win} punti, pareggio ${cup.points_draw}. A pari punti contano la differenza e poi i punti segnati.</p>
      <p class="cup-note">Organizzatore: ${cup.demo ? 'The Stadium (esempio)' : cup.owner ? `<button class="cup-link" data-do="person" data-id="${cup.owner_id}">${esc(personName(cup.owner))}</button>` : 'profilo privato'}</p>
      ${cup.admins.length ? `<p class="cup-note">Altri amministratori: ${cup.admins.map(admin => personHtml(admin.user_id, admin.person, 'Profilo privato')).join(', ')}</p>` : ''}</div>`;
  }

  // Esegue una modifica e ricarica il torneo; l'errore compare nel modulo o come avviso.
  async function change(work, message, element){
    const button = element?.matches('form') ? element.querySelector('button.btn-gold') : element;
    if(button?.disabled) return;
    if(button) setBusy(button, true);
    try {
      await work();
      if(message) toast(message);
      if(cup) await open(cup.id);
    } catch(error) {
      console.error('Torneo non aggiornato:', error.cause || error);
      const box = element?.querySelector?.('.cup-error');
      if(box) box.textContent = error.message;
      else toast(error.message);
    } finally {
      if(button?.isConnected) setBusy(button, false);
    }
  }

  const isoDate = value => value ? new Date(value).toISOString() : null;
  const actions = {
    open: id => open(id),
    back: () => open(),
    new(){ cup = null; editing = true; render(); },
    edit(){ editing = true; render(); },
    cancel(){ editing = false; if(cup) render(); else open(); },
    tab(id){ tab = id; section = null; render(); },
    // Dai pulsanti «Aggiungi» al modulo giusto della Gestione.
    go(id, button){
      tab = 'manage'; section = id; editing = false;
      if(button.dataset.team) rosterTeam = button.dataset.team;
      render();
      const box = root.querySelector(`[data-section="${id}"]`);
      box?.scrollIntoView({block:'start'});
      box?.querySelector(id === 'match' ? 'select' : 'textarea')?.focus({preventScroll:true});
    },
    removeRoster(id, button){
      if(confirm('Rimuovere questo giocatore?')) return change(() => stadiumApi.removeRoster(id), 'Giocatore rimosso', button);
    },
    demoSport(id){ demoSport = id; render(); },
    person: id => openPerson(id),
    gifts: () => toast('I regali si ricevono durante le dirette: ogni spettatore può farne uno per ogni diretta. Sono gratuiti e senza valore in denaro.'),
    photo: () => root.querySelector('[data-photo]').click(),
    removePhoto(id, button){
      if(confirm('Togliere la foto del torneo?')) return change(() => stadiumApi.setTournamentPhoto(cup.id, null, cup.avatar_path), 'Foto tolta', button);
    },
    follow: (id, button) => change(() => stadiumApi.setTournamentFollow(cup.id, !cup.following), cup.following ? 'Non segui più il torneo' : 'Ora segui il torneo', button),
    write(){
      const {owner_id, owner} = cup;
      goTab('messages');
      openChat(owner_id, owner);
    },
    sponsor(id, button){
      const answer = prompt('Premio in euro per il torneo, pagato da The Stadium. Lascia vuoto per togliere la sponsorizzazione.', cup.sponsored_prize || '');
      if(answer === null) return;
      const euro = answer.trim() ? Number(answer) : null;
      if(euro !== null && !(Number.isInteger(euro) && euro >= 1 && euro <= 10000)) return toast('Scrivi un importo intero da 1 a 10000.');
      return change(() => stadiumApi.setSponsorship(cup.id, euro), euro ? 'Torneo sponsorizzato' : 'Sponsorizzazione tolta', button);
    },
    async copyLink(){
      try { await navigator.clipboard.writeText(cupUrl()); toast('Link copiato'); }
      catch { prompt('', cupUrl()); }
    },
    async share(){
      const url = cupUrl();
      try {
        if(navigator.share) await navigator.share({title:cup.name, text:`${cup.name} su The Stadium`, url});
        else { await navigator.clipboard.writeText(url); toast('Link copiato'); }
      } catch(error) {
        if(error.name !== 'AbortError') toast('Condivisione non riuscita');
      }
    },
    delete(id, button){
      if(!confirm(`Eliminare «${cup.name}» con squadre, risultati, albo d’oro, coppe e regali ricevuti? Non si può annullare.`)) return;
      return change(async () => { await stadiumApi.deleteTournament(cup.id); await open(); }, 'Torneo eliminato', button);
    },
    undelegate: (id, button) => change(() => stadiumApi.setStreamer(cup.id, id, false), 'Delega tolta', button),
    withdraw: (id, button) => change(() => stadiumApi.withdrawRequest(cup.id), 'Richiesta ritirata', button),
    accept: (id, button) => change(() => stadiumApi.answerRequest(cup.id, id, true), 'Richiesta accettata', button),
    reject: (id, button) => change(() => stadiumApi.answerRequest(cup.id, id, false), 'Richiesta rifiutata', button),
    removeAdmin(id, button){
      if(confirm('Togliere questo amministratore?')) return change(() => stadiumApi.removeTournamentAdmin(cup.id, id), 'Amministratore rimosso', button);
    },
    resign(id, button){
      if(confirm('Rinunciare a gestire questo torneo?')) return change(() => stadiumApi.removeTournamentAdmin(cup.id, currentAccount.id), 'Non sei più amministratore', button);
    },
    guide: () => openLiveGuide(),
    watchLive: (id, button) => watchTournamentLive(cup.lives[id], button, () => cup && open(cup.id)),
    watch(id){
      const match = cup.matches.find(item => item.id === id);
      openMatchLive({matchId:id, tournamentId:cup.id, tournament:cup.name, home:teamName(match.home_team), away:teamName(match.away_team),
        live:match.live, state:liveState(match), manager:isManager(), gifted:match.gifted, gifts:cup.gifts, onGift:() => cup && open(cup.id)});
    },
    removeLive(id, button){
      if(confirm('Togliere la diretta da questa partita?')) return change(() => stadiumApi.setMatchLive(id, null, false), 'Diretta tolta', button);
    },
    removePlayoffs(id, button){
      if(confirm('Eliminare i playoff e tutti i loro risultati?')) return change(() => stadiumApi.deletePlayoffs(cup.id), 'Playoff eliminati', button);
    },
    reopen: (id, button) => change(() => stadiumApi.finishTournament(cup.id, null), 'Torneo riaperto', button),
    leave(id, button){
      if(confirm('Lasciare il torneo? Verranno tolti anche i tuoi voti.')) return change(() => stadiumApi.removePlayer(cup.id, currentAccount.id), 'Hai lasciato il torneo', button);
    },
    removePlayer(id, button){
      if(confirm('Rimuovere questa persona dal torneo?')) return change(() => stadiumApi.removePlayer(cup.id, id), 'Partecipante rimosso', button);
    },
    removeTeam(id, button){
      if(confirm(`Eliminare la squadra ${teamName(id)}?`)) return change(() => stadiumApi.deleteTeam(id), 'Squadra eliminata', button);
    },
    removeMatch(id, button){
      if(confirm('Eliminare la partita e il suo risultato?')) return change(() => stadiumApi.deleteMatch(id), 'Partita eliminata', button);
    }
  };

  // Risultato scritto in un modulo; negli scontri diretti la parità richiede lo spareggio.
  function scores(data, direct){
    const [home, away] = [data.get('home') ?? '', data.get('away') ?? ''];
    if((home === '') !== (away === '')) throw new Error('Inserisci il risultato di tutte e due le squadre.');
    const tie = direct && home !== '' && Number(home) === Number(away);
    const [first, second] = [data.get('homeExtra'), data.get('awayExtra')];
    if(tie && (!first || !second || Number(first) === Number(second))) throw new Error('In parità qualcuno deve passare: scrivi il risultato dello spareggio (rigori o supplementari).');
    return {home_score:home === '' ? null : Number(home), away_score:away === '' ? null : Number(away), home_extra:tie ? Number(first) : null, away_extra:tie ? Number(second) : null};
  }

  const forms = {
    cup(data, element){
      const values = Object.fromEntries(['name', 'city', 'country', 'prize', 'sponsor', 'description'].map(key => [key, data.get(key).trim()]));
      Object.assign(values, {starts_on:data.get('starts_on') || null, points_win:Number(data.get('points_win')), points_draw:Number(data.get('points_draw'))});
      if(values.name.length < 3) throw new Error('Scrivi un nome di almeno 3 lettere.');
      if(values.points_draw > values.points_win || values.points_win < 1) throw new Error('I punti per la vittoria devono essere almeno quanto quelli per il pareggio.');
      if(cup) values.join_open = data.has('join_open'); else values.sport = data.get('sport');
      const existing = cup;
      return change(async () => {
        const id = await stadiumApi.saveTournament(existing?.id, values);
        editing = false;
        if(!existing) await open(id, 'manage');
      }, existing ? 'Torneo aggiornato' : 'Torneo creato: aggiungi le squadre', element);
    },
    teams(data, element){
      const names = [...new Set(data.get('names').split('\n').map(name => name.trim()).filter(Boolean))];
      if(!names.length) throw new Error('Scrivi almeno una squadra.');
      if(names.some(name => name.length < 2 || name.length > 60)) throw new Error('Ogni nome deve avere da 2 a 60 lettere.');
      return change(() => stadiumApi.addTeams(cup.id, names), 'Squadre aggiunte', element);
    },
    roster(data, element){
      const people = data.get('names').split('\n').map(line => line.trim()).filter(Boolean).map(line => {
        const [, number, name] = line.match(/^(\d{1,3})[.\s-]+(.+)$/) || [null, null, line];
        return {name:name.trim(), number:number === null ? null : Number(number)};
      });
      if(!people.length) throw new Error('Scrivi almeno un giocatore.');
      if(people.some(person => person.name.length < 2 || person.name.length > 60)) throw new Error('Ogni nome deve avere da 2 a 60 lettere.');
      rosterTeam = data.get('team');
      section = 'roster';
      return change(() => stadiumApi.addRoster(cup.id, rosterTeam, people), 'Giocatori aggiunti', element);
    },
    calendar(data, element){
      const first = data.get('first') ? new Date(data.get('first')) : null;
      const matches = roundRobin(cup.teams.map(team => team.id), data.get('legs') === '2').map(match => {
        const date = first && new Date(first);
        date?.setDate(date.getDate() + 7 * (match.round - 1));
        return {...match, playedAt:date?.toISOString() || null};
      });
      return change(() => stadiumApi.addMatches(cup.id, matches), 'Calendario pronto', element);
    },
    addMatch(data, element){
      if(data.get('home') === data.get('away')) throw new Error('Scegli due squadre diverse.');
      const [home, away] = [data.get('homeScore'), data.get('awayScore')];
      if((home === '') !== (away === '')) throw new Error('Inserisci il risultato di tutte e due le squadre.');
      section = 'match';
      return change(() => stadiumApi.addMatch(cup.id, {round:Number(data.get('round')), home:data.get('home'), away:data.get('away'), playedAt:isoDate(data.get('when')), venue:data.get('venue').trim()},
        home === '' ? null : {home_score:Number(home), away_score:Number(away)}), 'Partita aggiunta', element);
    },
    match(data, element){
      const values = scores(data, 'direct' in element.dataset);
      return change(() => stadiumApi.updateMatch(element.dataset.id, {...values, played_at:isoDate(data.get('when')), venue:data.get('venue').trim()}), 'Partita aggiornata', element);
    },
    join(data, element){
      const role = data.get('role');
      return change(async () => toast(await stadiumApi.joinTeam(cup.id, role === 'referee' ? null : data.get('team'), role) ? 'Partecipi al torneo' : 'Richiesta inviata agli amministratori'), '', element);
    },
    delegate: (data, element) => change(() => stadiumApi.setStreamer(cup.id, data.get('user'), true), 'Delega salvata', element),
    dispute(data, element){
      const values = scores(data, 'direct' in element.dataset);
      if(values.home_score === null) throw new Error('Inserisci il risultato di tutte e due le squadre.');
      if(data.get('note').trim().length < 3) throw new Error('Scrivi il motivo, da 3 a 300 lettere.');
      return change(() => stadiumApi.reportResult(element.dataset.id, values, data.get('note').trim()), 'Segnalazione inviata', element);
    },
    live(data, element){
      const link = stadiumApi.parseLiveLink(data.get('link'));
      if(!link) throw new Error('Link non valido. Usa il link di un video YouTube o di un canale Twitch.');
      if(!data.has('allowed')) throw new Error('Conferma di avere il permesso di trasmettere.');
      return change(() => stadiumApi.setMatchLive(element.dataset.id, link, true), 'Diretta aggiunta', element);
    },
    playoffs: (data, element) => change(async () => {
      await stadiumApi.createPlayoffs(cup.id, ranking().slice(0, Number(data.get('size'))).map(row => row.id));
      tab = 'playoff';
    }, 'Playoff creati', element),
    admin(data, element){
      const username = data.get('username').trim();
      if(!username) throw new Error('Scrivi lo username.');
      return change(() => stadiumApi.addTournamentAdmin(cup.id, username), 'Amministratore aggiunto', element);
    },
    finish(data, element){
      if(confirm('Concludere il torneo? I risultati non si potranno più cambiare, a meno di riaprirlo.'))
        return change(() => stadiumApi.finishTournament(cup.id, data.get('champion')), 'Torneo concluso', element);
    },
    renew(data, element){
      if(confirm('Iniziare una nuova edizione? La classifica riparte da zero e quella attuale va nell’albo d’oro.'))
        return change(() => stadiumApi.renewTournament(cup.id, data.get('starts_on') || null), 'Nuova edizione iniziata', element);
    }
  };

  root.addEventListener('click', event => {
    const button = event.target.closest('[data-do]');
    if(button) actions[button.dataset.do](button.dataset.id, button);
  });
  // I pallini si chiudono dopo la scelta o toccando fuori.
  document.addEventListener('click', event => {
    const menu = root.querySelector('.cup-menu[open]');
    if(menu && !menu.querySelector('summary').contains(event.target) && !event.target.matches('[data-photo]')) menu.open = false;
  });
  root.addEventListener('submit', event => {
    event.preventDefault();
    const element = event.target;
    element.querySelector('.cup-error').textContent = '';
    try { forms[element.dataset.form](new FormData(element), element); }
    catch(error) { element.querySelector('.cup-error').textContent = error.message; }
  });
  root.addEventListener('change', event => {
    if('photo' in event.target.dataset){
      const file = event.target.files[0];
      event.target.value = '';
      if(file) change(async () => stadiumApi.setTournamentPhoto(cup.id, await preparePhoto(file, 512, true), cup.avatar_path), 'Foto del torneo aggiornata', root.querySelector('[data-do="photo"]'));
      return;
    }
    const select = event.target.closest('[data-vote]');
    if(select?.value) change(() => stadiumApi.voteMvp(select.dataset.vote, select.value), 'Voto registrato', select);
    const role = event.target.dataset.role;
    if(role) change(() => stadiumApi.setRole(cup.id, role, event.target.value), 'Ruolo cambiato', event.target);
    if(event.target.name === 'role') event.target.form.querySelector('[data-team]').hidden = event.target.value === 'referee';
    if('line' in event.target.dataset){ lineTeam = event.target.value; render(); }
    if(event.target.name === 'sport'){
      const [, , win, draw] = SPORT_LIST[event.target.value];
      event.target.form.points_win.value = win;
      event.target.form.points_draw.value = draw;
    }
  });

  globalThis.openTournaments = open;
  globalThis.sportIcon = sport => SPORT_LIST[sport]?.[0] || '🏆';
  globalThis.clearTournaments = () => { request++; list = cup = demoSport = fans = null; editing = false; paint(''); closePages(); };
  // Dal nome del torneo su un post alla sua pagina.
  globalThis.openTournamentPage = id => {
    closePerson(); closeGalleryPost(); closeComments(); closeGlobalSearch();
    goTab('my-tournaments');
    open(id, 'posts');
  };
})();

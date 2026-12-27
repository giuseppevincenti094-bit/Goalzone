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
  const SPORT_LIST = {calcio:['⚽','Calcio',3,1], basket:['🏀','Basket',2,0], rugby:['🏉','Rugby',4,2], baseball:['⚾','Baseball',2,1],
    cricket:['🏏','Cricket',2,1], hockey:['🏒','Hockey',3,1], tennis:['🎾','Tennis',1,0]};
  const TABS = {standings:'Classifica', calendar:'Calendario', playoff:'Playoff', teams:'Squadre', lineup:'Formazione', info:'Informazioni', seasons:'Albo d’oro', manage:'⚙️ Gestione'};
  const esc = escapePostHtml;
  const root = $('#tournamentsRoot');
  let list = null;
  let cup = null;
  let tab = 'standings';
  let editing = false;
  let lineTeam = null;
  let demoSport = null;
  let awards = false; // «Premi» aperto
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
  const myTeam = () => cup.players.find(player => player.user_id === currentAccount.id)?.team_id;
  const teamName = id => cup.teams.find(team => team.id === id)?.name || '';
  const playerName = player => player.person ? personName(player.person) : 'Giocatore con profilo privato';

  async function open(id = null, wanted = null){
    const mine = ++request;
    if(!id){ cup = null; editing = false; }
    if(!cup || cup.id !== id) root.innerHTML = '<div class="card feed-card">Caricamento…</div>';
    try {
      const data = id ? await (id.startsWith('demo-') ? example(id.slice(5)) : stadiumApi.getTournament(id)) : await stadiumApi.listTournaments('');
      if(mine !== request || !currentAccount) return;
      if(id && !data){ toast('Torneo non trovato'); return open(); }
      if(id){
        if(cup?.id !== id){ tab = 'standings'; editing = false; lineTeam = null; awards = false; }
        cup = data;
        if(wanted) tab = wanted;
      } else list = data;
      render();
      if(!cup?.demo) loadCupTotals([], [], id ? [id] : list.map(item => item.id));
    } catch(error) {
      if(mine !== request) return;
      console.error('Tornei non caricati:', error.cause || error);
      root.innerHTML = `<div class="card feed-card">${esc(error.message)}</div>`;
    }
  }

  function render(){
    if(editing) root.innerHTML = form();
    else root.innerHTML = cup ? detail() : index();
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

  const squad = team => cup.players.filter(player => player.team_id === team).map(player => ({number:player.number, name:playerName(player)}));

  function lineup(){
    if(!cup.teams.length) return '<div class="card feed-card">Ancora nessuna squadra.</div>';
    if(!cup.teams.some(team => team.id === lineTeam)) lineTeam = myTeam() || cup.teams[0].id;
    return `<div class="card feed-card"><div class="cup-match" style="border:none;margin:0;padding:0">${field('Squadra', `<select data-line>${cup.teams.map(team => `<option value="${team.id}" ${team.id === lineTeam ? 'selected' : ''}>${esc(team.name)}</option>`).join('')}</select>`)}</div>
      ${lineupHtml(cup.sport, squad(lineTeam))}
      ${cup.demo ? '' : '<p class="cup-note">Posizioni indicative: i giocatori sono messi in campo nell’ordine in cui si sono iscritti.</p>'}</div>`;
  }

  // Coppe ricevute, aggiornate da coppe.js.
  const countHtml = id => `<span class="cup-count" data-cup="${id}" data-kind="post" data-own>🏆 <span>0</span></span>`;

  function index(){
    const card = item => `<button class="card cup-card" data-do="open" data-id="${item.id}">
      <span class="cup-icon">${SPORT_LIST[item.sport][0]}</span>
      <span class="cup-main"><b>${esc(item.name)}</b><span>${esc([SPORT_LIST[item.sport][1], place(item)].filter(Boolean).join(' • '))}</span>
      <span>${item.teams} squadre • ${item.players} giocatori${item.prize ? ' • Premio: ' + esc(item.prize) : ''}</span>
      <span>${countHtml(item.id)}${item.season > 1 ? ` • Edizione ${item.season}` : ''}${item.finished_at ? ` • Concluso: ha vinto ${esc(item.champion)}` : ''}</span></span><span aria-hidden="true">›</span></button>`;
    const mine = list.filter(item => item.mine);
    const others = list.filter(item => !item.mine);
    return `<div class="sec-head"><div class="sec-title">Tornei</div>
        ${isAdult(currentAccount.birthDate) ? '<button class="btn-gold" data-do="new">➕ Crea torneo</button>' : ''}</div>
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

  function detail(){
    const shown = {seasons:cup.seasons.length, manage:isManager()};
    if(tab in shown && !shown[tab]) tab = 'standings';
    return `<button class="btn-soft" data-do="back">‹ Tutti i tornei</button>
      <div class="card feed-card cup-banner">
        <span class="cup-icon">${SPORT_LIST[cup.sport][0]}</span>
        <div class="cup-main"><b>${esc(cup.name)}</b><span>${esc([SPORT_LIST[cup.sport][1], place(cup), cup.starts_on ? 'dal ' + day(cup.starts_on) : ''].filter(Boolean).join(' • '))}</span>
        ${cup.season > 1 ? `<span>Edizione ${cup.season}</span>` : ''}
        ${cup.prize ? `<span>Premio: ${esc(cup.prize)}</span>` : ''}${cup.sponsor ? `<span class="cup-sponsor">SPONSOR • ${esc(cup.sponsor)}</span>` : ''}
        ${isManager() ? '<span class="cup-role"><span class="demo-tag">Sei amministratore</span></span>' : ''}</div>
      </div>
      ${cup.finished_at ? `<div class="card cup-champion"><span>🏆 Vincitore</span><b data-raw>${esc(cup.champion)}</b></div>` : ''}
      ${cup.demo ? '<p class="cup-note"><span class="demo-tag">ESEMPIO</span> Squadre, giocatori e risultati sono inventati.</p>' : `<div class="quick-actions"><button class="btn-soft" data-do="share">↗ Condividi</button>${isManager() ? '' : reportButton('tournament', cup.id)}</div>
      ${awardsHtml({tournamentId:cup.id, manager:isManager(), gifts:cup.gifts, open:awards})}`}
      <div class="tournament-tabs">${Object.entries(TABS).filter(([key]) => shown[key] ?? true).map(([key, label]) => `<button class="tournament-tab ${key === tab ? 'on' : ''}" data-do="tab" data-id="${key}"><span>${label}</span>${key === 'manage' && cup.requests.length ? `<span class="cup-badge">${cup.requests.length}</span>` : ''}</button>`).join('')}</div>
      ${{standings, calendar, playoff, lineup, teams, info, seasons, manage}[tab]()}`;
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
    const done = match.home_score !== null;
    const when = match.played_at ? new Date(match.played_at).toLocaleString(stadiumLocale(), {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}) : 'Data da definire';
    const candidates = cup.players.filter(player => [match.home_team, match.away_team].includes(player.team_id));
    const best = Math.max(0, ...match.votes.map(vote => vote.votes));
    const winners = match.votes.filter(vote => vote.votes === best).map(vote => candidates.find(player => player.user_id === vote.player_id)).filter(Boolean);
    const choices = candidates.filter(player => player.user_id !== currentAccount.id);
    return `<div class="cup-match">
      <div class="cup-line"><span>${esc(slotName(match, 'home_team'))}</span><b>${done ? `${match.home_score} – ${match.away_score}` : 'vs'}</b><span>${esc(slotName(match, 'away_team'))}</span></div>
      ${match.home_extra !== null && match.home_extra !== undefined ? `<div class="cup-note">Spareggio: ${match.home_extra} – ${match.away_extra}</div>` : ''}
      <div class="cup-note">${esc([when, match.venue].filter(Boolean).join(' • '))}</div>
      ${cup.demo ? '' : liveButton(match)}
      ${winners.length ? `<div class="cup-note">⭐ Migliore in campo: ${winners.map(player => esc(playerName(player))).join(', ')} (${best} ${best === 1 ? 'voto' : 'voti'})</div>` : ''}
      ${done && myTeam() && choices.length ? field('Il tuo voto', `<select data-vote="${match.id}"><option value="">Scegli il migliore in campo</option>${choices.map(player => `<option value="${player.user_id}" ${player.user_id === match.myVote ? 'selected' : ''}>${esc(playerName(player))} — ${esc(teamName(player.team_id))}</option>`).join('')}</select>`) : ''}
      ${canEdit() ? `<details><summary>${done ? 'Correggi' : 'Inserisci risultato o data'}</summary><form class="cup-form" data-form="match" data-id="${match.id}" ${direct ? 'data-direct' : ''}>
        ${ready ? `<div class="cup-two">${field(esc(teamName(match.home_team)), `<input type="number" name="home" min="0" max="999" value="${match.home_score ?? ''}">`)}${field(esc(teamName(match.away_team)), `<input type="number" name="away" min="0" max="999" value="${match.away_score ?? ''}">`)}</div>
        ${direct ? `<div class="cup-two">${field('Spareggio (se è parità)', `<input type="number" name="homeExtra" min="0" max="99" value="${match.home_extra ?? ''}">`)}${field('Spareggio (se è parità)', `<input type="number" name="awayExtra" min="0" max="99" value="${match.away_extra ?? ''}">`)}</div>` : ''}` : '<p class="cup-note">Il risultato si potrà inserire quando si conoscono le due squadre.</p>'}
        <div class="cup-two">${field('Data e ora', `<input type="datetime-local" name="when" value="${localInput(match.played_at)}">`)}${field('Campo', `<input name="venue" maxlength="120" value="${esc(match.venue)}">`)}</div>
        <div class="cup-error" role="alert"></div><div class="cup-actions"><button class="btn-gold">Salva</button>${direct ? '' : `<button type="button" class="btn-soft" data-do="removeMatch" data-id="${match.id}">Elimina partita</button>`}</div></form></details>
      <details><summary>${match.live ? 'Modifica la diretta' : '📹 Aggiungi la diretta'}</summary><form class="cup-form" data-form="live" data-id="${match.id}">
        ${field('Link della diretta', `<input name="link" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="https://youtube.com/live/…" value="${match.live ? esc(match.live.provider === 'youtube' ? 'https://youtube.com/live/' + match.live.ref : 'https://twitch.tv/' + match.live.ref) : ''}">`)}
        <label class="cup-check"><input type="checkbox" name="allowed"> Ho il permesso dell’organizzatore, del campo e delle persone riprese (dei genitori per i minorenni). Non è una partita professionistica.</label>
        <div class="cup-error" role="alert"></div><div class="cup-actions"><button class="btn-gold">Salva la diretta</button>${match.live ? `<button type="button" class="btn-soft" data-do="removeLive" data-id="${match.id}">Togli la diretta</button>` : ''}<button type="button" class="btn-soft" data-do="guide">❔ Come si fa</button></div></form></details>` : ''}
    </div>`;
  }

  function calendar(){
    const games = league();
    const rounds = [...new Set(games.map(match => match.round))].sort((a, b) => a - b);
    return rounds.map(round => `<div class="card feed-card"><b>Giornata ${round}</b>${games.filter(match => match.round === round).map(matchCard).join('')}</div>`).join('')
      || `<div class="card feed-card">Il calendario non è ancora pronto.${canEdit() ? ' Crealo dalla scheda «Gestione».' : ''}</div>`;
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

  function teams(){
    const mine = myTeam();
    const join = team => {
      if(team.id === mine) return '<button class="btn-soft" data-do="leave">Esci dalla squadra</button>';
      if(mine || cup.demo || cup.finished_at) return '';
      if(team.id === cup.requestedTeam) return '<span class="cup-note">⏳ Richiesta inviata: aspetta la risposta degli amministratori.</span><button class="btn-soft" data-do="withdraw">Ritira richiesta</button>';
      if(isManager()) return `<button class="btn-soft" data-do="join" data-id="${team.id}">Gioco in questa squadra</button>`;
      return cup.join_open ? `<button class="btn-gold" data-do="join" data-id="${team.id}">Chiedi di giocare qui</button>` : '';
    };
    return (!mine && !cup.demo && !cup.finished_at && !isManager() ? `<p class="cup-note">${cup.join_open ? 'Per giocare scegli una squadra e invia la richiesta: un amministratore deve accettarla. Gli amministratori vedranno il tuo username.' : 'Le iscrizioni a questo torneo sono chiuse.'}</p>` : '')
      + (cup.teams.map(team => {
        const members = cup.players.filter(player => player.team_id === team.id);
        return `<div class="card feed-card"><div class="cup-line"><b>${esc(team.name)}</b><span class="cup-note">${members.length} ${members.length === 1 ? 'giocatore' : 'giocatori'}</span></div>
          ${members.map(player => `<div class="cup-player">${personHtml(player.user_id, player.person, playerName(player))}</div>`).join('')}
          <div class="cup-actions">${join(team)}</div></div>`;
      }).join('') || `<div class="card feed-card">Ancora nessuna squadra.${canEdit() ? ' Aggiungile dalla scheda «Gestione».' : ''}</div>`);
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
    const fold = (title, body, open = false) => `<details class="card feed-card cup-section" ${open ? 'open' : ''}><summary>${title}</summary>${body}</details>`;
    const error = '<div class="cup-error" role="alert"></div>';
    const edit = canEdit();
    const direct = playoffs();
    const regular = league();
    const missing = regular.filter(match => match.home_score === null).length;
    const parts = [];

    if(edit) parts.push(card('Richieste di iscrizione', cup.requests.map(item => `<div class="cup-player"><span><button class="cup-link" data-do="person" data-id="${item.user_id}" data-raw>@${esc(item.username)}</button> <span class="cup-note">→ ${esc(teamName(item.team_id))}</span></span>
      <span class="cup-actions"><button class="btn-gold" data-do="accept" data-id="${item.user_id}">Accetta</button><button class="btn-soft" data-do="reject" data-id="${item.user_id}">Rifiuta</button></span></div>`).join('')
      || `<p class="cup-note">${cup.join_open ? 'Nessuna richiesta in attesa.' : 'Le iscrizioni sono chiuse: riaprile da «Dati del torneo».'}</p>`));

    if(edit) parts.push(fold(`1. Squadre e giocatori`, `${cup.teams.map(team => `<div class="cup-match"><div class="cup-line"><b>${esc(team.name)}</b><span></span><button class="btn-soft" data-do="removeTeam" data-id="${team.id}">Elimina squadra</button></div>
        ${cup.players.filter(player => player.team_id === team.id).map(player => `<div class="cup-player"><span>${esc(playerName(player))}</span><button class="btn-soft" data-do="removePlayer" data-id="${player.user_id}">Rimuovi</button></div>`).join('')}</div>`).join('')}
      <form class="cup-form" data-form="teams">${field('Aggiungi squadre (una per riga)', '<textarea name="names" rows="4" placeholder="Leoni&#10;Falchi"></textarea>')}${error}<button class="btn-gold">Aggiungi</button></form>`, !cup.teams.length));

    if(edit){
      const options = cup.teams.map(team => `<option value="${team.id}">${esc(team.name)}</option>`).join('');
      parts.push(fold('2. Campionato', cup.teams.length < 2 ? '<p class="cup-note">Aggiungi almeno 2 squadre per creare il calendario.</p>' : `
        ${regular.length ? '<p class="cup-note">I risultati si inseriscono dalla scheda «Calendario».</p>' : `<form class="cup-form" data-form="calendar">
          ${field('Formula', '<select name="legs"><option value="1">Solo andata</option><option value="2">Andata e ritorno</option></select>')}
          ${field('Prima giornata (poi una a settimana)', `<input type="datetime-local" name="first" value="${cup.starts_on ? cup.starts_on + 'T20:00' : ''}">`)}
          ${error}<button class="btn-gold">Genera calendario</button></form>`}
        <details><summary>Aggiungi una singola partita</summary><form class="cup-form" data-form="addMatch">
          <div class="cup-two">${field('Prima squadra', `<select name="home">${options}</select>`)}${field('Seconda squadra', `<select name="away">${options}</select>`)}</div>
          <div class="cup-two">${field('Giornata', `<input type="number" name="round" min="1" max="200" value="${Math.max(0, ...regular.map(match => match.round)) + 1}">`)}${field('Data e ora', '<input type="datetime-local" name="when">')}</div>
          ${error}<button class="btn-gold">Aggiungi</button></form></details>`, cup.teams.length > 1 && !regular.length && !direct.length));

      const sizes = [2, 4, 8, 16, 32].filter(size => size <= cup.teams.length);
      parts.push(fold('3. Playoff a scontri diretti', direct.length ? `<p class="cup-note">I risultati si inseriscono dalla scheda «Playoff»: chi vince passa da solo al turno successivo.</p><button class="btn-soft" data-do="removePlayoffs">Elimina i playoff</button>`
        : !sizes.length ? '<p class="cup-note">Aggiungi almeno 2 squadre.</p>' : `<form class="cup-form" data-form="playoffs">
          ${field('Squadre che si qualificano', `<select name="size">${sizes.map(size => `<option value="${size}" ${size === Math.min(4, sizes.at(-1)) ? 'selected' : ''}>Le prime ${size}</option>`).join('')}</select>`)}
          <p class="cup-note">Si parte dalla classifica: la prima incontra l’ultima qualificata, la seconda la penultima e così via.</p>
          ${missing ? `<p class="cup-note">⚠️ Partite di campionato ancora da giocare: ${missing}</p>` : ''}
          ${error}<button class="btn-gold">Crea i playoff</button></form>`, !!regular.length && !missing && !direct.length));
    }

    const final = direct.length ? direct.reduce((last, match) => match.round > last.round ? match : last) : null;
    if(edit) parts.push(card('📹 Dirette', '<p class="cup-note">Puoi trasmettere le partite con YouTube o Twitch e mostrarle qui. Durante la diretta ogni spettatore può fare un regalo al torneo.</p><div class="cup-actions"><button class="btn-soft" data-do="guide">❔ Come trasmettere una partita</button></div>'));
    parts.push(cup.finished_at ? card('Torneo concluso', `<p class="cup-note">Rinnovandolo inizia l’edizione ${cup.season + 1}: restano squadre, giocatori, amministratori, coppe e regali ricevuti. Classifica e risultati di oggi vanno nell’albo d’oro.</p>
        <form class="cup-form" data-form="renew">${field('Data di inizio (facoltativa)', '<input type="date" name="starts_on">')}${error}
        <div class="cup-actions"><button class="btn-gold">🔄 Rinnova il torneo</button><button type="button" class="btn-soft" data-do="reopen">Riapri per correggere</button></div></form>`)
      : fold('4. Concludi il torneo', !cup.matches.some(match => match.home_score !== null) ? '<p class="cup-note">Potrai concluderlo dopo aver inserito almeno un risultato.</p>'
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
    return `<div class="card feed-card"><div class="cup-text" data-raw>${esc(cup.description) || 'L’organizzatore non ha ancora scritto il regolamento.'}</div>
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
    tab(id){ tab = id; render(); },
    demoSport(id){ demoSport = id; render(); },
    person: id => openPerson(id),
    async share(){
      const url = `${location.origin}${location.pathname}?torneo=${cup.id}`;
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
    join: (id, button) => change(async () => toast(await stadiumApi.joinTeam(cup.id, id) ? 'Sei in squadra' : 'Richiesta inviata agli amministratori'), '', button),
    withdraw: (id, button) => change(() => stadiumApi.withdrawRequest(cup.id), 'Richiesta ritirata', button),
    accept: (id, button) => change(() => stadiumApi.answerRequest(cup.id, id, true), 'Giocatore accettato', button),
    reject: (id, button) => change(() => stadiumApi.answerRequest(cup.id, id, false), 'Richiesta rifiutata', button),
    removeAdmin(id, button){
      if(confirm('Togliere questo amministratore?')) return change(() => stadiumApi.removeTournamentAdmin(cup.id, id), 'Amministratore rimosso', button);
    },
    resign(id, button){
      if(confirm('Rinunciare a gestire questo torneo?')) return change(() => stadiumApi.removeTournamentAdmin(cup.id, currentAccount.id), 'Non sei più amministratore', button);
    },
    guide: () => openLiveGuide(),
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
      if(confirm('Uscire dalla squadra? Verranno tolti anche i tuoi voti.')) return change(() => stadiumApi.removePlayer(cup.id, currentAccount.id), 'Sei uscito dalla squadra', button);
    },
    removePlayer(id, button){
      if(confirm('Rimuovere il giocatore dal torneo?')) return change(() => stadiumApi.removePlayer(cup.id, id), 'Giocatore rimosso', button);
    },
    removeTeam(id, button){
      if(confirm(`Eliminare la squadra ${teamName(id)}?`)) return change(() => stadiumApi.deleteTeam(id), 'Squadra eliminata', button);
    },
    removeMatch(id, button){
      if(confirm('Eliminare la partita e il suo risultato?')) return change(() => stadiumApi.deleteMatch(id), 'Partita eliminata', button);
    }
  };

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
      return change(() => stadiumApi.addMatches(cup.id, [{round:Number(data.get('round')), home:data.get('home'), away:data.get('away'), playedAt:isoDate(data.get('when'))}]), 'Partita aggiunta', element);
    },
    match(data, element){
      const [home, away] = [data.get('home') ?? '', data.get('away') ?? ''];
      if((home === '') !== (away === '')) throw new Error('Inserisci il risultato di tutte e due le squadre.');
      const extra = {};
      if('direct' in element.dataset){
        const tie = home !== '' && Number(home) === Number(away);
        const [first, second] = [data.get('homeExtra'), data.get('awayExtra')];
        if(tie && (!first || !second || Number(first) === Number(second))) throw new Error('In parità qualcuno deve passare: scrivi il risultato dello spareggio (rigori o supplementari).');
        Object.assign(extra, {home_extra:tie ? Number(first) : null, away_extra:tie ? Number(second) : null});
      }
      return change(() => stadiumApi.updateMatch(element.dataset.id, {home_score:home === '' ? null : Number(home), away_score:away === '' ? null : Number(away),
        ...extra, played_at:isoDate(data.get('when')), venue:data.get('venue').trim()}), 'Partita aggiornata', element);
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
  root.addEventListener('toggle', event => { if(event.target.matches('.awards')) awards = event.target.open; }, true);
  root.addEventListener('submit', event => {
    event.preventDefault();
    const element = event.target;
    element.querySelector('.cup-error').textContent = '';
    try { forms[element.dataset.form](new FormData(element), element); }
    catch(error) { element.querySelector('.cup-error').textContent = error.message; }
  });
  root.addEventListener('change', event => {
    const select = event.target.closest('[data-vote]');
    if(select?.value) change(() => stadiumApi.voteMvp(select.dataset.vote, select.value), 'Voto registrato', select);
    if('line' in event.target.dataset){ lineTeam = event.target.value; render(); }
    if(event.target.name === 'sport'){
      const [, , win, draw] = SPORT_LIST[event.target.value];
      event.target.form.points_win.value = win;
      event.target.form.points_draw.value = draw;
    }
  });

  globalThis.openTournaments = open;
  globalThis.sportIcon = sport => SPORT_LIST[sport]?.[0] || '🏆';
  globalThis.clearTournaments = () => { request++; list = cup = demoSport = null; editing = false; root.replaceChildren(); };
})();

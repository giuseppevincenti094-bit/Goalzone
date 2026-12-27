// Tornei: elenco, classifica, calendario, squadre e voto al migliore in campo.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml, personName, avatarContent, openPerson).

// Classifica calcolata dai risultati: punti, differenza, realizzati, nome.
globalThis.tournamentStandings = function(teams, matches, win, draw){
  const rows = new Map(teams.map(team => [team.id, {id:team.id, name:team.name, played:0, won:0, drawn:0, lost:0, scored:0, conceded:0, points:0}]));
  for(const match of matches){
    if(match.home_score === null) continue;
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

if(globalThis.document) (() => {
  const SPORT_LIST = {calcio:['⚽','Calcio',3,1], basket:['🏀','Basket',2,0], rugby:['🏉','Rugby',4,2], baseball:['⚾','Baseball',2,1],
    cricket:['🏏','Cricket',2,1], hockey:['🏒','Hockey',3,1], tennis:['🎾','Tennis',1,0]};
  const TABS = {standings:'Classifica', calendar:'Calendario', lineup:'Formazione', teams:'Squadre', info:'Informazioni'};
  const esc = escapePostHtml;
  const root = $('#tournamentsRoot');
  let list = null;
  let cup = null;
  let tab = 'standings';
  let editing = false;
  let lineTeam = null;
  let demoSport = null;
  let request = 0;

  const localInput = value => {
    if(!value) return '';
    const date = new Date(value);
    return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  };
  const place = item => [item.city, item.country].filter(Boolean).join(', ');
  const day = value => new Date(value + 'T12:00').toLocaleDateString('it-IT', {day:'numeric', month:'long', year:'numeric'});
  const field = (label, control) => `<label class="signup-field">${label}${control}</label>`;
  const isOwner = () => cup?.owner_id === currentAccount?.id;
  const myTeam = () => cup.players.find(player => player.user_id === currentAccount.id)?.team_id;
  const teamName = id => cup.teams.find(team => team.id === id)?.name || '';
  const playerName = player => player.person ? personName(player.person) : 'Giocatore con profilo privato';

  async function open(id = null){
    const mine = ++request;
    if(!id){ cup = null; editing = false; }
    if(!cup || cup.id !== id) root.innerHTML = '<div class="card feed-card">Caricamento…</div>';
    try {
      const data = id ? await (id.startsWith('demo-') ? example(id.slice(5)) : stadiumApi.getTournament(id)) : await stadiumApi.listTournaments('');
      if(mine !== request || !currentAccount) return;
      if(id && !data){ toast('Torneo non trovato'); return open(); }
      if(id){
        if(cup?.id !== id){ tab = 'standings'; editing = false; lineTeam = null; }
        cup = data;
      } else list = data;
      render();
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
      <h3 class="cup-title">Classifica di esempio</h3>${standings()}`;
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

  function index(){
    const card = item => `<button class="card cup-card" data-do="open" data-id="${item.id}">
      <span class="cup-icon">${SPORT_LIST[item.sport][0]}</span>
      <span class="cup-main"><b>${esc(item.name)}</b><span>${esc([SPORT_LIST[item.sport][1], place(item)].filter(Boolean).join(' • '))}</span>
      <span>${item.teams} squadre • ${item.players} giocatori${item.prize ? ' • 🏆 ' + esc(item.prize) : ''}</span></span><span aria-hidden="true">›</span></button>`;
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
      <div class="cup-two">${text('city', 'Città', 80)}${text('country', 'Nazione', 80)}</div>
      ${field('Data di inizio', `<input type="date" name="starts_on" value="${item.starts_on || ''}">`)}
      <div class="cup-two">${field('Punti vittoria', `<input type="number" name="points_win" min="1" max="10" value="${win}">`)}${field('Punti pareggio', `<input type="number" name="points_draw" min="0" max="10" value="${draw}">`)}</div>
      ${text('prize', 'Premio (facoltativo)', 200, 'Trofeo e 200 €')}
      ${text('sponsor', 'Sponsor (facoltativo)', 120, 'Nome dell’attività')}
      ${field('Regolamento e note', `<textarea name="description" maxlength="1000" rows="5">${esc(item.description)}</textarea>`)}
      ${cup ? `<label class="cup-check"><input type="checkbox" name="join_open" ${item.join_open ? 'checked' : ''}> I giocatori possono iscriversi da soli</label>` : ''}
      <p class="cup-note">Il torneo è visibile a tutti gli iscritti. Premi e quote li gestisci tu, fuori da The Stadium, rispettando le regole del tuo Paese.</p>
      <div class="cup-error" role="alert"></div>
      <div class="cup-actions"><button class="btn-gold">${cup ? 'Salva' : 'Crea torneo'}</button><button type="button" class="btn-soft" data-do="cancel">Annulla</button></div>
    </form>`;
  }

  function detail(){
    const report = `mailto:info@thestadium.live?subject=${encodeURIComponent('Segnalazione torneo: ' + cup.name)}&body=${encodeURIComponent('Codice torneo: ' + cup.id)}`;
    return `<button class="btn-soft" data-do="back">‹ Tutti i tornei</button>
      <div class="card feed-card cup-banner">
        <span class="cup-icon">${SPORT_LIST[cup.sport][0]}</span>
        <div class="cup-main"><b>${esc(cup.name)}</b><span>${esc([SPORT_LIST[cup.sport][1], place(cup), cup.starts_on ? 'dal ' + day(cup.starts_on) : ''].filter(Boolean).join(' • '))}</span>
        ${cup.prize ? `<span>🏆 ${esc(cup.prize)}</span>` : ''}${cup.sponsor ? `<span class="cup-sponsor">SPONSOR • ${esc(cup.sponsor)}</span>` : ''}</div>
      </div>
      ${cup.demo ? '<p class="cup-note"><span class="demo-tag">ESEMPIO</span> Squadre, giocatori e risultati sono inventati.</p>' : `<div class="quick-actions"><button class="btn-soft" data-do="share">↗ Condividi</button>
        ${isOwner() ? '<button class="btn-soft" data-do="edit">Modifica</button><button class="btn-soft" data-do="delete">Elimina</button>' : `<a class="btn-soft" href="${esc(report)}">Segnala</a>`}</div>`}
      <div class="tournament-tabs">${Object.entries(TABS).map(([key, label]) => `<button class="tournament-tab ${key === tab ? 'on' : ''}" data-do="tab" data-id="${key}">${label}</button>`).join('')}</div>
      ${{standings, calendar, lineup, teams, info}[tab]()}`;
  }

  function standings(){
    if(!cup.teams.length) return `<div class="card feed-card">Ancora nessuna squadra.${isOwner() ? ' Aggiungile dalla scheda «Squadre».' : ''}</div>`;
    const mine = myTeam();
    return `<div class="card feed-card cup-scroll"><table class="cup-table"><thead><tr><th>#</th><th>Squadra</th><th title="Punti">Pt</th><th title="Giocate">G</th><th title="Vinte">V</th><th title="Pareggiate">N</th><th title="Perse">P</th><th title="Differenza">+/−</th></tr></thead><tbody>
      ${tournamentStandings(cup.teams, cup.matches, cup.points_win, cup.points_draw).map((row, i) => `<tr ${row.id === mine ? 'class="mine"' : ''}><td>${i + 1}</td><td>${esc(row.name)}</td><td><b>${row.points}</b></td><td>${row.played}</td><td>${row.won}</td><td>${row.drawn}</td><td>${row.lost}</td><td>${row.scored - row.conceded}</td></tr>`).join('')}
      </tbody></table></div>`;
  }

  function matchCard(match){
    const done = match.home_score !== null;
    const when = match.played_at ? new Date(match.played_at).toLocaleString('it-IT', {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}) : 'Data da definire';
    const candidates = cup.players.filter(player => [match.home_team, match.away_team].includes(player.team_id));
    const best = Math.max(0, ...match.votes.map(vote => vote.votes));
    const winners = match.votes.filter(vote => vote.votes === best).map(vote => candidates.find(player => player.user_id === vote.player_id)).filter(Boolean);
    const choices = candidates.filter(player => player.user_id !== currentAccount.id);
    return `<div class="cup-match">
      <div class="cup-line"><span>${esc(teamName(match.home_team))}</span><b>${done ? `${match.home_score} – ${match.away_score}` : 'vs'}</b><span>${esc(teamName(match.away_team))}</span></div>
      <div class="cup-note">${esc([when, match.venue].filter(Boolean).join(' • '))}</div>
      ${winners.length ? `<div class="cup-note">⭐ Migliore in campo: ${winners.map(player => esc(playerName(player))).join(', ')} (${best} ${best === 1 ? 'voto' : 'voti'})</div>` : ''}
      ${done && myTeam() && choices.length ? field('Il tuo voto', `<select data-vote="${match.id}"><option value="">Scegli il migliore in campo</option>${choices.map(player => `<option value="${player.user_id}" ${player.user_id === match.myVote ? 'selected' : ''}>${esc(playerName(player))} — ${esc(teamName(player.team_id))}</option>`).join('')}</select>`) : ''}
      ${isOwner() ? `<details><summary>${done ? 'Correggi' : 'Inserisci risultato o data'}</summary><form class="cup-form" data-form="match" data-id="${match.id}">
        <div class="cup-two">${field(esc(teamName(match.home_team)), `<input type="number" name="home" min="0" max="999" value="${match.home_score ?? ''}">`)}${field(esc(teamName(match.away_team)), `<input type="number" name="away" min="0" max="999" value="${match.away_score ?? ''}">`)}</div>
        <div class="cup-two">${field('Data e ora', `<input type="datetime-local" name="when" value="${localInput(match.played_at)}">`)}${field('Campo', `<input name="venue" maxlength="120" value="${esc(match.venue)}">`)}</div>
        <div class="cup-error" role="alert"></div><div class="cup-actions"><button class="btn-gold">Salva</button><button type="button" class="btn-soft" data-do="removeMatch" data-id="${match.id}">Elimina partita</button></div></form></details>` : ''}
    </div>`;
  }

  function calendar(){
    const rounds = [...new Set(cup.matches.map(match => match.round))].sort((a, b) => a - b);
    const options = cup.teams.map(team => `<option value="${team.id}">${esc(team.name)}</option>`).join('');
    const tools = !isOwner() ? '' : cup.teams.length < 2 ? '<div class="card feed-card">Aggiungi almeno 2 squadre per creare il calendario.</div>' : `
      ${cup.matches.length ? '' : `<form class="card feed-card cup-form" data-form="calendar"><b>Crea il calendario</b>
        ${field('Formula', '<select name="legs"><option value="1">Solo andata</option><option value="2">Andata e ritorno</option></select>')}
        ${field('Prima giornata (poi una a settimana)', `<input type="datetime-local" name="first" value="${cup.starts_on ? cup.starts_on + 'T20:00' : ''}">`)}
        <div class="cup-error" role="alert"></div><button class="btn-gold">Genera calendario</button></form>`}
      <details class="card feed-card"><summary>Aggiungi una partita (per esempio la finale)</summary><form class="cup-form" data-form="addMatch">
        <div class="cup-two">${field('Prima squadra', `<select name="home">${options}</select>`)}${field('Seconda squadra', `<select name="away">${options}</select>`)}</div>
        <div class="cup-two">${field('Giornata', `<input type="number" name="round" min="1" max="200" value="${(rounds.at(-1) || 0) + 1}">`)}${field('Data e ora', '<input type="datetime-local" name="when">')}</div>
        <div class="cup-error" role="alert"></div><button class="btn-gold">Aggiungi</button></form></details>`;
    return (rounds.map(round => `<div class="card feed-card"><b>Giornata ${round}</b>${cup.matches.filter(match => match.round === round).map(matchCard).join('')}</div>`).join('')
      || (isOwner() ? '' : '<div class="card feed-card">Il calendario non è ancora pronto.</div>')) + tools;
  }

  function teams(){
    const mine = myTeam();
    return cup.teams.map(team => {
      const members = cup.players.filter(player => player.team_id === team.id);
      return `<div class="card feed-card"><div class="cup-line"><b>${esc(team.name)}</b><span class="cup-note">${members.length} giocatori</span></div>
        ${members.map(player => `<div class="cup-player">${player.person && !cup.demo ? `<button class="cup-link" data-do="person" data-id="${player.user_id}">${esc(playerName(player))}</button>` : `<span>${esc(playerName(player))}</span>`}
          ${isOwner() && player.user_id !== currentAccount.id ? `<button class="btn-soft" data-do="removePlayer" data-id="${player.user_id}">Rimuovi</button>` : ''}</div>`).join('')}
        <div class="cup-actions">${team.id === mine ? '<button class="btn-soft" data-do="leave">Esci dalla squadra</button>' : !mine && cup.join_open ? `<button class="btn-gold" data-do="join" data-id="${team.id}">Gioco in questa squadra</button>` : ''}
        ${isOwner() ? `<button class="btn-soft" data-do="removeTeam" data-id="${team.id}">Elimina squadra</button>` : ''}</div></div>`;
    }).join('') + (isOwner() ? `<form class="card feed-card cup-form" data-form="teams">${field('Aggiungi squadre (una per riga)', '<textarea name="names" rows="4" placeholder="Leoni&#10;Falchi"></textarea>')}
      <div class="cup-error" role="alert"></div><button class="btn-gold">Aggiungi</button></form>` : cup.teams.length ? '' : '<div class="card feed-card">Ancora nessuna squadra.</div>');
  }

  function info(){
    return `<div class="card feed-card"><div class="cup-text">${esc(cup.description) || 'L’organizzatore non ha ancora scritto il regolamento.'}</div>
      <p class="cup-note">Vittoria ${cup.points_win} punti, pareggio ${cup.points_draw}. A pari punti contano la differenza e poi i punti segnati.</p>
      <p class="cup-note">Organizzatore: ${cup.demo ? 'The Stadium (esempio)' : cup.owner ? `<button class="cup-link" data-do="person" data-id="${cup.owner_id}">${esc(personName(cup.owner))}</button>` : 'profilo privato'}</p></div>`;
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
      if(!confirm(`Eliminare «${cup.name}» con squadre, partite e risultati? Non si può annullare.`)) return;
      return change(async () => { await stadiumApi.deleteTournament(cup.id); await open(); }, 'Torneo eliminato', button);
    },
    join: (id, button) => change(() => stadiumApi.joinTeam(cup.id, id), 'Sei in squadra', button),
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
        if(!existing){ await open(id); tab = 'teams'; render(); }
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
      const [home, away] = [data.get('home'), data.get('away')];
      if((home === '') !== (away === '')) throw new Error('Inserisci il risultato di tutte e due le squadre.');
      return change(() => stadiumApi.updateMatch(element.dataset.id, {home_score:home === '' ? null : Number(home), away_score:away === '' ? null : Number(away),
        played_at:isoDate(data.get('when')), venue:data.get('venue').trim()}), 'Partita aggiornata', element);
    }
  };

  root.addEventListener('click', event => {
    const button = event.target.closest('[data-do]');
    if(button) actions[button.dataset.do](button.dataset.id, button);
  });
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

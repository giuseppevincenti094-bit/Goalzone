// Campo con la formazione e torneo di esempio (dati inventati, solo nel browser: nulla va nel database).
(() => {
  const line = 'fill="none" stroke="#fff" stroke-opacity=".75" stroke-width=".7"';
  // Per ogni sport: colore, linee del campo (100x130) e posizioni [sigla, x, y] dalla propria porta in su.
  const FIELDS = {
    calcio:['#2c7a3f', `<path ${line} d="M4 4h92v122H4zM4 65h92M24 4v18h52V4M37 4v7h26V4M24 126v-18h52v18M37 126v-7h26v7"/><circle ${line} cx="50" cy="65" r="11"/>`,
      [['POR',50,117],['TS',15,94],['DC',37,99],['DC',63,99],['TD',85,94],['CC',26,68],['CC',50,75],['CC',74,68],['AS',18,34],['ATT',50,25],['AD',82,34]]],
    basket:['#b8733a', `<path ${line} d="M4 4h92v122H4zM4 65h92M35 4v36h30V4M35 126V90h30v36M10 4v14a40 40 0 0080 0V4M10 126v-14a40 40 0 0180 0v14"/><circle ${line} cx="50" cy="65" r="10"/>`,
      [['PM',50,57],['G',17,42],['AP',83,42],['AG',32,20],['C',62,17]]],
    rugby:['#2f7d46', `<path ${line} d="M4 4h92v122H4zM4 14h92M4 116h92M4 65h92"/><path ${line} stroke-dasharray="3 2" d="M4 36h92M4 94h92"/>`,
      [['1',33,20],['2',50,20],['3',67,20],['4',41,33],['5',59,33],['6',22,40],['8',50,46],['7',78,40],['9',32,56],['10',48,66],['12',63,74],['13',78,82],['11',14,92],['14',88,98],['15',50,110]]],
    baseball:['#2f7d46', `<path fill="#b98352" d="M50 120L16 84a46 46 0 0168 0z"/><path fill="#2f7d46" d="M50 110L29 87l21-22 21 22z"/><path ${line} d="M50 116L4 66V44a62 62 0 0192 0v22zM50 116L26 88l24-25 24 25z"/>`,
      [['R',50,114],['L',50,89],['1B',80,84],['2B',64,64],['3B',20,84],['IB',36,64],['ES',16,42],['EC',50,28],['ED',84,42]]],
    cricket:['#2f7d46', `<ellipse ${line} cx="50" cy="65" rx="46" ry="61"/><ellipse ${line} stroke-dasharray="3 2" cx="50" cy="65" rx="29" ry="39"/><path fill="#c9ae74" d="M45 48h10v34H45z"/>`,
      [['WK',50,96],['BWL',50,40],['SL',68,100],['PT',82,74],['CV',78,50],['MO',66,27],['LON',34,14],['MW',22,52],['SQ',18,76],['FL',28,103],['TM',84,97]]],
    hockey:['#5f8fae', `<rect ${line} x="4" y="4" width="92" height="122" rx="18"/><path ${line} d="M4 65h92M4 46h92M4 84h92M9 14h82M9 116h82"/><circle ${line} cx="50" cy="65" r="10"/><circle ${line} cx="25" cy="28" r="8"/><circle ${line} cx="75" cy="28" r="8"/>`,
      [['P',50,112],['D',30,92],['D',70,92],['AS',18,54],['C',50,50],['AD',82,54]]],
    tennis:['#2f6b9a', `<path ${line} d="M14 8h72v114H14zM24 8v114M76 8v114M24 36h52M24 94h52M50 36v58"/><path stroke="#fff" stroke-width="1.4" d="M9 65h82"/>`, [['1',50,112]]],
    pallavolo:['#d08a3e', `<rect fill="#c26a3a" x="16" y="8" width="68" height="114"/><path ${line} d="M16 8h68v114H16zM16 46h68M16 84h68"/><path stroke="#fff" stroke-width="1.4" d="M11 65h78"/>`,
      [['P',72,76],['S',28,76],['C',50,74],['O',72,106],['S',28,106],['L',50,110]]],
    padel:['#2567a8', `<path ${line} d="M16 8h68v114H16zM16 30h68M16 100h68M50 30v70"/><path stroke="#fff" stroke-width="1.4" d="M12 65h76"/><path fill="none" stroke="#bfe0ff" stroke-width="1.6" d="M16 30V8h68v22M16 100v22h68v-22"/>`, [['SX',32,106],['DX',68,106]]]
  };

  // players: [{name, number}]; chi non entra nella formazione va in panchina.
  globalThis.lineupHtml = function(sport, players){
    const [color, lines, spots] = FIELDS[sport];
    const bench = players.slice(spots.length);
    return `<div class="pitch"><svg viewBox="0 0 100 130" aria-hidden="true"><rect width="100" height="130" rx="3" fill="${color}"/>${lines}</svg>
      ${spots.map(([role, x, y], i) => {
        const player = players[i];
        return `<div class="pitch-spot ${player ? '' : 'free'}" style="left:${x}%;top:${y / 1.3}%"><i>${escapePostHtml(player?.number || role)}</i><span>${player ? escapePostHtml(player.name) : 'Libero'}</span></div>`;
      }).join('')}</div>
      ${bench.length ? `<p class="cup-note"><b>Panchina:</b> ${bench.map(player => escapePostHtml(player.name)).join(', ')}</p>` : ''}`;
  };

  // ---- Torneo di esempio ----
  const TEAMS = ['Leoni', 'Falchi', 'Aquile', 'Lupi', 'Tori', 'Squali'];
  const SURNAMES = ('Rossi Bianchi Neri Verdi Conti Riva Galli Ferri Monti Serra Costa Marini Valli Fontana Greco Leone Testa Villa Sala Longo Gatti '
    + 'Bruno Moro Fabbri Pace Rizzi Silva Santos Diallo Khan Singh Costa Moreno Cruz').split(' ');
  // Punteggi credibili per ogni sport, ripetuti sulle prime tre giornate.
  const SCORES = {
    calcio:[[2,1],[0,0],[1,3],[3,1],[1,1],[2,0],[0,1],[2,2],[4,2]], basket:[[78,71],[65,69],[82,80],[74,60],[69,77],[88,81],[71,66],[79,84],[90,73]],
    rugby:[[24,17],[12,12],[31,20],[15,22],[27,10],[18,21],[20,13],[9,16],[33,28]], baseball:[[5,3],[2,4],[7,6],[1,0],[3,8],[6,2],[4,5],[9,4],[3,1]],
    cricket:[[164,151],[142,143],[178,160],[155,149],[133,170],[181,175],[147,139],[158,162],[190,166]], hockey:[[4,2],[1,1],[3,5],[2,0],[3,3],[6,4],[1,2],[5,3],[2,1]],
    tennis:[[2,0],[1,2],[2,1],[2,1],[0,2],[2,0],[1,2],[2,0],[2,1]],
    pallavolo:[[3,1],[0,3],[3,2],[3,0],[1,3],[3,1],[2,3],[3,0],[3,2]], padel:[[2,0],[1,2],[2,1],[2,0],[0,2],[2,1],[2,0],[1,2],[2,1]]
  };
  globalThis.demoTournament = function(sport, win, draw){
    const teams = TEAMS.map((name, i) => ({id:'demo-' + i, name}));
    const size = FIELDS[sport][2].length;
    const players = teams.flatMap((team, t) => Array.from({length:size + (size > 1 ? 2 : 0)}, (_, i) => ({
      user_id:`demo-${t}-${i}`, role:'player', team_id:team.id, number:i + 1, person:{first_name:SURNAMES[(t * 7 + i) % SURNAMES.length], last_name:''}})));
    const matches = roundRobin(teams.map(team => team.id), false).map((match, i) => {
      const date = new Date();
      date.setDate(date.getDate() + (match.round - 7) * 7 + 3);
      date.setHours(20, 0, 0, 0);
      const [home, away] = SCORES[sport][i % 9];
      const best = players.find(player => player.team_id === (home >= away ? match.home : match.away));
      return {id:'demo-m' + i, stage:'league', round:match.round, home_team:match.home, away_team:match.away, played_at:date.toISOString(), venue:'Campo di esempio',
        home_score:home, away_score:away, votes:[{player_id:best.user_id, votes:4 + i % 3}]};
    });
    // Semifinali già giocate tra le prime quattro, finale in programma.
    const best = tournamentStandings(teams, matches, win, draw).slice(0, 4).map(row => row.id);
    const results = SCORES[sport].filter(([home, away]) => home !== away);
    const semi = [[best[0], best[3]], [best[1], best[2]]].map(([home, away], i) => {
      const date = new Date();
      date.setDate(date.getDate() - 3 + i);
      date.setHours(20, 0, 0, 0);
      return {id:'demo-p' + i, stage:'playoff', round:1, slot:i + 1, home_team:home, away_team:away, played_at:date.toISOString(), venue:'Campo di esempio',
        home_score:results[i][0], away_score:results[i][1], home_extra:null, away_extra:null, votes:[]};
    });
    const winner = match => match.home_score > match.away_score ? match.home_team : match.away_team;
    const final = new Date();
    final.setDate(final.getDate() + 7);
    final.setHours(20, 0, 0, 0);
    matches.push(...semi, {id:'demo-p2', stage:'playoff', round:2, slot:1, home_team:winner(semi[0]), away_team:winner(semi[1]), played_at:final.toISOString(),
      venue:'Campo di esempio', home_score:null, away_score:null, home_extra:null, away_extra:null, votes:[]});
    return {id:'demo-' + sport, demo:true, season:1, finished_at:null, champion:null, admins:[], requests:[], seasons:[], gifts:0, sport, name:'Coppa di esempio', city:'', country:'', starts_on:null, prize:'Trofeo di esempio', sponsor:'', join_open:false,
      points_win:win, points_draw:draw, owner_id:null, owner:null, teams, players, matches,
      description:'Questo è un esempio: squadre, giocatori e risultati sono inventati. Serve a far vedere come apparirà un torneo vero.'};
  };
})();

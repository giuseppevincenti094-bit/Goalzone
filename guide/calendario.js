// Calendario tutti contro tutti con il metodo della rotazione. I nomi restano nel browser.
function roundRobin(teams, twice){
  const list = teams.length % 2 ? [...teams, null] : [...teams];
  const rounds = [];
  for(let round = 0; round < list.length - 1; round++){
    const matches = [];
    let rest = null;
    for(let i = 0; i < list.length / 2; i++){
      const pair = [list[i], list[list.length - 1 - i]];
      if(pair.includes(null)) rest = pair.find(Boolean);
      else matches.push(i === 0 && round % 2 ? pair.reverse() : pair);
    }
    rounds.push({matches, rest});
    list.splice(1, 0, list.pop());
  }
  return twice ? [...rounds, ...rounds.map(({matches, rest}) => ({matches:matches.map(([a, b]) => [b, a]), rest}))] : rounds;
}
if(typeof document !== 'undefined'){
  const $ = id => document.getElementById(id);
  let text = '';
  const add = (parent, tag, content) => { const node = document.createElement(tag); if(content !== undefined) node.textContent = content; parent.append(node); return node; };
  function create(){
    const teams = $('teams').value.split('\n').map(name => name.trim().slice(0, 40)).filter(Boolean);
    const courts = +$('courts').value, minutes = +$('minutes').value;
    const [hour, minute] = ($('start').value || '09:00').split(':').map(Number);
    const problem = teams.length < 3 || teams.length > 20 ? 'Scrivi da 3 a 20 squadre, una per riga.'
      : new Set(teams.map(name => name.toLowerCase())).size < teams.length ? 'Due squadre hanno lo stesso nome.'
      : !(courts >= 1 && courts <= 10) || !(minutes >= 5 && minutes <= 240) ? 'Controlla il numero di campi e i minuti.' : '';
    $('error').textContent = problem;
    if(problem) return;
    const box = $('result');
    box.replaceChildren();
    const rounds = roundRobin(teams, $('twice').checked);
    const clock = slot => { const time = hour * 60 + minute + slot * minutes, day = Math.floor(time / 1440); return `${String(Math.floor(time / 60) % 24).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}${day ? ` (+${day} g)` : ''}`; };
    const total = rounds.reduce((sum, round) => sum + round.matches.length, 0);
    let slot = 0;
    const lines = [];
    add(box, 'h2', 'Il tuo calendario');
    const summary = add(box, 'p');
    rounds.forEach(({matches, rest}, index) => {
      add(box, 'h3', `Turno ${index + 1}`);
      lines.push(`Turno ${index + 1}`);
      const wrap = add(box, 'div'); wrap.className = 'table';
      const table = add(wrap, 'table'), head = add(add(table, 'thead'), 'tr'), body = add(table, 'tbody');
      ['Ora', 'Campo', 'Partita', 'Risultato'].forEach(label => { add(head, 'th', label).scope = 'col'; });
      matches.forEach(([home, away], n) => {
        const time = clock(slot + Math.floor(n / courts)), court = n % courts + 1, row = add(body, 'tr');
        [time, String(court), `${home} – ${away}`, ''].forEach(value => add(row, 'td', value));
        lines.push(`${time}  Campo ${court}  ${home} – ${away}`);
      });
      if(rest){ add(box, 'p', `Riposa: ${rest}`); lines.push(`Riposa: ${rest}`); }
      slot += Math.ceil(matches.length / courts);
      lines.push('');
    });
    summary.textContent = `${total} partite in ${rounds.length} turni. Inizio alle ${clock(0)}, fine prevista alle ${clock(slot)}.`;
    text = [summary.textContent, '', ...lines].join('\n').trim();
    $('actions').hidden = false;
  }
  $('form').addEventListener('submit', event => { event.preventDefault(); create(); $('result').scrollIntoView({behavior:'smooth'}); });
  $('print').addEventListener('click', () => print());
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); $('copy').textContent = 'Copiato ✓'; }
    catch { $('copy').textContent = 'Copia non riuscita'; }
    setTimeout(() => { $('copy').textContent = 'Copia il testo'; }, 2000);
  });
  create();
}

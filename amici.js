// «Nuovi amici»: iscritti non ancora seguiti e richieste ricevute dai profili privati.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml, personName, avatarContent).
(() => {
  const esc = escapePostHtml;
  let people = null; // null: non ancora caricati
  let requests = [];
  let open = false;
  let error = '';
  let request = 0;

  // Dopo ogni nuovo rapporto: numeri del profilo, post visibili ed elenco.
  function changed(){
    refreshOwnFollows();
    refreshUserPosts();
    return refreshFriends();
  }

  globalThis.refreshFriends = async function(){
    if(!currentAccount) return;
    const mine = ++request;
    try {
      const [asked, found] = await Promise.all([stadiumApi.listFollowRequests(), open ? stadiumApi.newPeople() : people]);
      if(mine !== request || !currentAccount) return;
      requests = asked;
      people = found;
      error = '';
    } catch(problem) {
      if(mine !== request) return;
      console.error('Nuovi amici non caricati:', problem.cause || problem);
      error = problem.message;
    }
    render();
  };

  globalThis.showFriends = function(visible){
    open = visible;
    $('#friendsPanel').hidden = !visible;
    $('#publishedPosts').hidden = visible;
    render();
    if(visible) refreshFriends();
  };
  globalThis.toggleFriends = () => showFriends(!open);
  globalThis.clearFriends = function(){
    request++;
    people = null;
    requests = [];
    error = '';
    showFriends(false);
  };

  const row = (person, actions) => `<div class="friend-row">
    <button type="button" class="friend-open" onclick="openPerson('${person.id}')">${personRow(person)}</button>
    <div class="friend-actions">${actions}</div></div>`;
  const card = (title, content) => `<div class="card feed-card"><b>${title}</b>${content}</div>`;

  function followLabel(person){
    return person.requested ? 'Richiesta inviata' : person.is_public ? 'Segui' : 'Invia richiesta';
  }

  // Ridisegna l'elenco senza chiedere di nuovo i dati.
  globalThis.refreshFriendsList = () => { if(open) render(); };
  function render(){
    const button = $('#friendsButton');
    button.setAttribute('aria-expanded', String(open));
    button.innerHTML = open ? '<span>← Torna ai post</span>' : `<span>👥 Nuovi amici</span>${requests.length ? `<span class="cup-badge" data-raw>${requests.length}</span>` : ''}`;
    if(!open){
      $('#friendsPanel').replaceChildren();
      return;
    }
    if(!people){
      $('#friendsPanel').innerHTML = `<div class="card feed-card">${esc(error || 'Caricamento…')}</div>`;
      return;
    }
    $('#friendsPanel').innerHTML = (requests.length ? card('Vogliono seguirti', requests.map(person => row(person,
        `<button class="btn-gold" data-accept="${person.id}">Accetta</button><button class="btn-soft" data-decline="${person.id}">Rifiuta</button>`)).join('')) : '')
      + card('Profili che non conosci ancora', officialFriends() + people.map(person => row(person,
        `<button class="${person.requested ? 'btn-soft' : 'btn-gold'}" data-${person.requested ? 'withdraw' : 'follow'}="${person.id}">${followLabel(person)}</button>`)).join('')
        || (officialFriends() ? '' : '<p class="cup-note">Conosci già tutti! Torna più tardi: qui compaiono i nuovi iscritti.</p>'));
  }

  $('#friendsPanel').addEventListener('click', async event => {
    const button = event.target.closest('[data-accept],[data-decline],[data-follow],[data-withdraw],[data-topic]');
    if(!button || !currentAccount) return;
    if(button.dataset.topic) return followOfficial(button.dataset.topic, button);
    const {accept, decline, follow, withdraw} = button.dataset;
    if(withdraw && !confirm('Ritirare la richiesta?')) return;
    setBusy(button, true);
    try {
      if(accept || decline) await stadiumApi.answerFollow(accept || decline, !!accept);
      else if(withdraw) await stadiumApi.withdrawFollow(withdraw);
      const now = follow && await stadiumApi.follow(follow);
      toast(accept ? 'Richiesta accettata' : decline ? 'Richiesta rifiutata' : withdraw ? 'Richiesta ritirata' : now ? 'Ora lo segui' : 'Richiesta inviata');
      await changed();
    } catch(problem) {
      console.error('Operazione non riuscita:', problem.cause || problem);
      toast(problem.message);
      await refreshFriends();
    } finally {
      setBusy(button, false);
    }
  });
})();

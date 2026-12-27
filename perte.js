// Sezione «Per te»: ordine dei post scelto dal database (for_you), motivi, gusti e persone da seguire.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml, personName, avatarContent).
(() => {
  const esc = escapePostHtml;
  const SPORTS = {calcio:['⚽', 'Calcio'], basket:['🏀', 'Basket'], tennis:['🎾', 'Tennis'], rugby:['🏉', 'Rugby'], cricket:['🏏', 'Cricket'], hockey:['🏒', 'Hockey'], baseball:['⚾', 'Baseball']};
  const MAX_AGE = 10 * 60 * 1000; // L'ordine non cambia sotto agli occhi: si ricalcola dopo 10 minuti o con «Aggiorna».
  const PAGE = 12;
  let order = null;
  let loadedAt = 0;
  let people = [];
  let shown = PAGE;
  let picked = null;
  let request = 0;
  const seen = new Set(); // già inviati in questa sessione
  let queue = new Set();
  let timer = null;

  const chips = (selected, kind) => `<div class="sport-chips">${Object.entries(SPORTS).map(([key, [icon, name]]) =>
    `<button type="button" data-${kind}="${key}" aria-pressed="${selected.includes(key)}" class="${selected.includes(key) ? 'on' : ''}">${icon} <span>${name}</span></button>`).join('')}</div>`;

  // Restituisce gli id dei post consigliati; null se non disponibili (la Home mostra i più recenti).
  globalThis.loadFeedOrder = async function(){
    if(order && Date.now() - loadedAt < MAX_AGE) return order.map(row => row.post_id);
    const mine = ++request;
    try {
      const [rows, suggested] = await Promise.all([stadiumApi.forYou(stadiumLang()), stadiumApi.suggestPeople()]);
      if(mine !== request || !currentAccount) return null;
      order = rows;
      people = suggested;
      loadedAt = Date.now();
      shown = PAGE;
      return rows.map(row => row.post_id);
    } catch(error) {
      console.error('Consigli non caricati:', error.cause || error);
      return order?.map(row => row.post_id) || null;
    }
  };

  const why = (reason, post) => {
    if(reason === 'followed') return `Segui ${esc(personName(post.author))}`;
    if(reason?.startsWith('sport:')) return `Ti interessa: ${SPORTS[reason.slice(6)]?.[1] || ''}`;
    return {taste:'Ti piacciono i suoi post', popular:'Apprezzato dalla community', newcomer:'Nuovo nella community'}[reason] || 'Da scoprire';
  };

  // markup: funzione di index.html che disegna un elenco di post.
  globalThis.forYouHtml = function(posts, markup){
    if(!order) return markup(posts) || '<div class="card feed-card">Ancora nessun post. Il primo può essere il tuo.</div>';
    const byId = new Map(posts.map(post => [post.id, post]));
    // Il proprio post appena pubblicato resta in cima per un'ora.
    const own = posts.filter(post => post.own && Date.now() - new Date(post.createdAt) < 3600000);
    const list = order.map(row => ({post:byId.get(row.post_id), reason:row.reason})).filter(row => row.post);
    const visible = list.slice(0, shown).map(({post, reason}) => markup([post], `<div class="feed-why"><span>${why(reason, post)}</span><button type="button" data-dislike="${post.id}">Non mi interessa</button></div>`));
    if(people.length) visible.splice(Math.min(4, visible.length), 0, peopleHtml());
    return (currentAccount?.feedSports === null ? pickerHtml() : '') + markup(own) + visible.join('')
      + (list.length > shown ? '<button class="btn-soft" data-more style="width:100%">Mostra altri</button>'
        : `<div class="card feed-card feed-end"><b>${list.length ? 'Sei in pari' : 'Qui è ancora tutto da scoprire'}</b><p class="cup-note">${list.length ? 'Hai visto i consigli di oggi. Torna più tardi o segui nuove persone.' : 'Segui qualcuno o scegli gli sport che ti piacciono.'}</p><button class="btn-soft" data-refresh>↻ Aggiorna</button></div>`);
  };

  const pickerHtml = () => `<div class="card feed-card"><b>Cosa ti piace?</b><p class="cup-note">Scegli gli sport: la sezione «Per te» parte da qui.</p>
    ${chips(picked ??= SPORTS[currentAccount.sport] ? [currentAccount.sport] : [], 'pick')}<div class="cup-actions"><button class="btn-gold" data-pick-save>Salva</button><button class="btn-soft" data-pick-save="all">Mi piace tutto</button></div></div>`;
  const peopleHtml = () => `<div class="card feed-card"><b>Persone da seguire</b><div class="people-row">${people.map(({person, reason}) => `<div class="people-item">
      <button type="button" class="people-open" onclick="openPerson('${person.id}')"><span class="post-avatar${person.avatarUrl ? ' has-photo' : ''}">${avatarContent(personName(person), person.avatarUrl)}</span><b data-raw>${esc(personName(person))}</b><small>${reason.startsWith('sport:') ? SPORTS[reason.slice(6)]?.[1] || '' : 'Da scoprire'}</small></button>
      <button class="btn-gold" data-follow="${person.id}">Segui</button></div>`).join('')}</div></div>`;

  async function savePrefs(values, message){
    try {
      await stadiumApi.setFeedPrefs(values);
      if(!currentAccount) return;
      if('feed_sports' in values) currentAccount.feedSports = values.feed_sports;
      if('personal_feed' in values) currentAccount.personalFeed = values.personal_feed;
      toast(message);
      order = null;
      renderFeedSettings();
      await refreshUserPosts();
    } catch(error) {
      console.error('Gusti non salvati:', error.cause || error);
      toast(error.message);
      renderFeedSettings();
    }
  }

  document.addEventListener('click', async event => {
    const target = event.target.closest('[data-pick],[data-pick-save],[data-more],[data-refresh],[data-dislike],[data-follow],[data-taste],[data-reset-feed]');
    if(!target || !currentAccount) return;
    const data = target.dataset;
    if('pick' in data){
      picked = picked.includes(data.pick) ? picked.filter(key => key !== data.pick) : [...picked, data.pick];
      target.classList.toggle('on');
      target.setAttribute('aria-pressed', String(picked.includes(data.pick)));
    } else if('pickSave' in data){
      setBusy(target, true);
      savePrefs({feed_sports:data.pickSave === 'all' ? Object.keys(SPORTS) : picked}, 'Gusti salvati');
    } else if('taste' in data){
      const current = currentAccount.feedSports || [];
      savePrefs({feed_sports:current.includes(data.taste) ? current.filter(key => key !== data.taste) : [...current, data.taste]}, 'Gusti salvati');
    } else if('more' in data){
      shown += PAGE;
      renderPublishedPosts();
    } else if('refresh' in data){
      order = null;
      setBusy(target, true);
      await refreshUserPosts();
      scrollTopPage();
    } else if('dislike' in data){
      setBusy(target, true);
      try {
        await stadiumApi.dislikePost(data.dislike);
        order = order?.filter(row => row.post_id !== data.dislike);
        renderPublishedPosts();
        toast('Capito: te ne mostreremo meno');
      } catch(error) {
        console.error('Preferenza non salvata:', error.cause || error);
        toast(error.message);
        setBusy(target, false);
      }
    } else if('follow' in data){
      setBusy(target, true);
      try {
        await stadiumApi.setFollowing(data.follow, true);
        people = people.filter(item => item.person.id !== data.follow);
        toast('Ora lo segui');
        refreshOwnFollows();
        await refreshUserPosts();
      } catch(error) {
        console.error('Segui non aggiornato:', error.cause || error);
        toast(error.message);
        setBusy(target, false);
      }
    } else if('resetFeed' in data){
      if(!confirm('Dimenticare post visti, «Non mi interessa» e sport scelti?')) return;
      try {
        await stadiumApi.resetFeed();
        seen.clear();
        picked = null;
        currentAccount.feedSports = null;
        order = null;
        renderFeedSettings();
        toast('Si ricomincia da zero');
        refreshUserPosts();
      } catch(error) {
        console.error('Gusti non azzerati:', error.cause || error);
        toast(error.message);
      }
    }
  });

  // ---- Impostazioni ----

  const personal = () => currentAccount.personalFeed ?? isAdult(currentAccount.birthDate);
  globalThis.renderFeedSettings = function(){
    if(!currentAccount) return;
    $('#setFeed').innerHTML = `<label class="set-row"><span class="set-main"><b>Impara dai miei gusti</b><small>Usa Mi piace, commenti, coppe e post già visti per scegliere cosa mostrarti. Se è spento contano solo gli sport scelti, chi segui e le novità.</small></span>
        <input type="checkbox" role="switch" class="set-switch" id="personalFeed" ${personal() ? 'checked' : ''}></label>
      <p class="set-note">Gli sport che ti piacciono:</p>${chips(currentAccount.feedSports || [], 'taste')}
      <button class="set-link" data-reset-feed><span>Ricomincia da zero</span><span>›</span></button>`;
  };
  $('#setFeed').addEventListener('change', event => {
    if(event.target.id !== 'personalFeed') return;
    event.target.disabled = true;
    savePrefs({personal_feed:event.target.checked}, 'Impostazione salvata');
  });

  // ---- Post visti: almeno metà del post sullo schermo per un secondo e mezzo ----

  const watching = new Map();
  const watcher = new IntersectionObserver(entries => {
    for(const {target, isIntersecting} of entries){
      clearTimeout(watching.get(target));
      watching.delete(target);
      if(!isIntersecting) continue;
      watching.set(target, setTimeout(() => {
        watching.delete(target);
        const id = target.dataset.post;
        if(!currentAccount || document.hidden || seen.has(id) || !personal()) return;
        seen.add(id);
        queue.add(id);
        clearTimeout(timer);
        timer = setTimeout(send, 3000);
      }, 1500));
    }
  }, {threshold:.5});
  globalThis.watchFeed = function(){
    watcher.disconnect();
    watching.forEach(clearTimeout);
    watching.clear();
    document.querySelectorAll('#publishedPosts [data-post]:not([data-own-post])').forEach(element => watcher.observe(element));
  };
  function send(){
    const ids = [...queue];
    queue = new Set();
    if(ids.length && currentAccount) stadiumApi.markSeen(ids).catch(error => console.error('Post visti non registrati:', error.cause || error));
  }
  document.addEventListener('visibilitychange', () => { if(document.hidden) send(); });

  globalThis.clearFeed = function(){
    request++;
    order = picked = null;
    people = [];
    shown = PAGE;
    seen.clear();
    queue.clear();
    clearTimeout(timer);
    $('#setFeed').replaceChildren();
  };
})();

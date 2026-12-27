// Sezione «Per te»: i post nell'ordine scelto dal database (for_you) e le persone da seguire.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml, personName, avatarContent).
(() => {
  const esc = escapePostHtml;
  const MAX_AGE = 10 * 60 * 1000; // L'ordine non cambia sotto agli occhi: si ricalcola dopo 10 minuti o con «Aggiorna».
  const PAGE = 12;
  let order = null; // id dei post consigliati
  let loadedAt = 0;
  let people = [];
  let shown = PAGE;
  let request = 0;
  const seen = new Set(); // già inviati in questa sessione
  let queue = new Set();
  let timer = null;

  // Restituisce gli id dei post consigliati; null se non disponibili (la Home mostra i più recenti).
  globalThis.loadFeedOrder = async function(){
    if(order && Date.now() - loadedAt < MAX_AGE) return order;
    const mine = ++request;
    try {
      const [rows, suggested] = await Promise.all([stadiumApi.forYou(stadiumLang()), stadiumApi.suggestPeople()]);
      if(mine !== request || !currentAccount) return null;
      order = rows.map(row => row.post_id);
      people = suggested;
      loadedAt = Date.now();
      shown = PAGE;
    } catch(error) {
      console.error('Consigli non caricati:', error.cause || error);
    }
    return order;
  };

  // markup: funzione di index.html che disegna un elenco di post.
  globalThis.forYouHtml = function(posts, markup){
    if(!order) return markup(posts) || '<div class="card feed-card">Ancora nessun post. Il primo può essere il tuo.</div>';
    const byId = new Map(posts.map(post => [post.id, post]));
    // Il proprio post appena pubblicato resta in cima per un'ora.
    const own = posts.filter(post => post.own && Date.now() - new Date(post.createdAt) < 3600000);
    const list = order.map(id => byId.get(id)).filter(Boolean);
    const visible = list.slice(0, shown).map(post => markup([post]));
    if(people.length) visible.splice(Math.min(4, visible.length), 0, peopleHtml());
    return markup(own) + visible.join('')
      + (list.length > shown ? '<button class="btn-soft" data-more style="width:100%">Mostra altri</button>'
        : `<div class="card feed-card feed-end"><b>${list.length ? 'Sei in pari' : 'Qui è ancora tutto da scoprire'}</b><p class="cup-note">${list.length ? 'Hai visto i consigli di oggi. Torna più tardi o segui nuove persone.' : 'Segui qualcuno per vedere i suoi post.'}</p><button class="btn-soft" data-refresh>↻ Aggiorna</button></div>`);
  };

  const peopleHtml = () => `<div class="card feed-card"><b>Persone da seguire</b><div class="people-row">${people.map(person => `<div class="people-item">
      <button type="button" class="people-open" onclick="openPerson('${person.id}')"><span class="post-avatar${person.avatarUrl ? ' has-photo' : ''}">${avatarContent(personName(person), person.avatarUrl)}</span><b data-raw>${esc(personName(person))}</b></button>
      <button class="btn-gold" data-follow="${person.id}">Segui</button></div>`).join('')}</div></div>`;

  document.addEventListener('click', async event => {
    const target = event.target.closest('[data-more],[data-refresh],[data-follow]');
    if(!target || !currentAccount) return;
    const data = target.dataset;
    if('more' in data){
      shown += PAGE;
      renderPublishedPosts();
    } else if('refresh' in data){
      order = null;
      setBusy(target, true);
      await refreshUserPosts();
      scrollTopPage();
    } else {
      setBusy(target, true);
      try {
        await stadiumApi.setFollowing(data.follow, true);
        people = people.filter(person => person.id !== data.follow);
        toast('Ora lo segui');
        refreshOwnFollows();
        await refreshUserPosts();
      } catch(error) {
        console.error('Segui non aggiornato:', error.cause || error);
        toast(error.message);
        setBusy(target, false);
      }
    }
  });

  // Post visti: almeno metà del post sullo schermo per un secondo e mezzo. Il database li ignora
  // per i minorenni e per chi si è opposto alla personalizzazione.
  const watching = new Map();
  const watcher = new IntersectionObserver(entries => {
    for(const {target, isIntersecting} of entries){
      clearTimeout(watching.get(target));
      watching.delete(target);
      if(!isIntersecting) continue;
      watching.set(target, setTimeout(() => {
        watching.delete(target);
        const id = target.dataset.post;
        if(!currentAccount || document.hidden || seen.has(id) || !isAdult(currentAccount.birthDate)) return;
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
    order = null;
    people = [];
    shown = PAGE;
    seen.clear();
    queue.clear();
    clearTimeout(timer);
  };
})();

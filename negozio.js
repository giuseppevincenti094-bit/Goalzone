// Negozio (richieste di chi vuole vendere) e «Il tuo allenamento», ancora in lavorazione.
// Usa le funzioni comuni di index.html ($, toast, setBusy, isAdult, formatPostTime) e linkHtml/cleanLink di pagine.js.
(() => {
  const FREE = 5; // caselle libere mostrate dopo quella per chi vuole vendere
  const esc = escapePostHtml;
  const modal = $('#shopModal');
  const root = $('#shopContent');
  let view = 'home';
  let mine = [];
  let received = [];
  let request = 0;

  const free = '<div class="shop-box empty"><span class="shop-icon" aria-hidden="true">🛍️</span><b>Spazio disponibile</b><small>Presto qui un negozio</small></div>';
  const field = (label, input) => `<label class="signup-field">${label}${input}</label>`;

  function home(){
    return `<p class="cup-note">Qui troverai i negozi degli sportivi. Stiamo raccogliendo le prime richieste.</p>
      <div class="shop-grid"><button class="shop-box first" data-shop="new"><span class="shop-icon" aria-hidden="true">➕</span><b>Vuoi vendere i tuoi prodotti?</b><small>Invia una richiesta a The Stadium</small></button>${free.repeat(FREE)}</div>
      ${mine.length ? `<h3 class="cup-title">Le tue richieste</h3>${mine.map(item => `<div class="card feed-card"><b data-raw>${esc(item.shop_name)}</b>
        <p class="cup-note"><span>Richiesta inviata</span> • <span>${esc(formatPostTime(item.created_at))}</span></p>
        <button class="btn-soft" data-shop="withdraw" data-id="${item.id}">Ritira la richiesta</button></div>`).join('')}` : ''}
      ${siteAdmin ? `<h3 class="cup-title">Richieste ricevute (le vedi solo tu)</h3>${received.map(item => `<div class="card feed-card"><b data-raw>${esc(item.shop_name)}</b>
        <p class="cup-note">@${esc(item.username)} • ${esc(formatPostTime(item.created_at))}</p>
        ${item.link ? `<p>${linkHtml(item.link)}</p>` : ''}<p>Contatti: <b data-raw>${esc(item.contact)}</b></p><div class="cup-text" data-raw>${esc(item.message)}</div>
        <div class="cup-actions"><button class="btn-soft" data-shop="person" data-id="${item.user_id}">Apri profilo</button><button class="btn-soft" data-shop="close" data-id="${item.id}">Elimina: ho risposto</button></div></div>`).join('')
        || '<div class="card feed-card">Nessuna richiesta.</div>'}` : ''}`;
  }

  function form(){
    if(!isAdult(currentAccount.birthDate)) return '<div class="card feed-card">Per vendere sulla piattaforma devi avere almeno 18 anni.</div>';
    return `<form class="card feed-card cup-form" novalidate><b>Invia una richiesta a The Stadium per inserire il tuo e-commerce nella piattaforma</b>
        ${field('Nome del negozio', '<input name="name" maxlength="80" autocomplete="organization">')}
        ${field('Sito del negozio (facoltativo)', '<input name="link" maxlength="300" inputmode="url" autocapitalize="off" placeholder="www.esempio.it">')}
        ${field('I tuoi contatti (email o telefono)', '<input name="contact" maxlength="200">')}
        ${field('Il tuo messaggio', '<textarea name="message" class="post-input" maxlength="2000" rows="6" placeholder="Scrivi cosa vendi e in quali Paesi spedisci"></textarea>')}
        <p class="cup-note"><span>Contatti e messaggio li legge solo chi gestisce The Stadium, per risponderti. Puoi ritirare la richiesta quando vuoi: verrà cancellata.</span> <a href="privacy.html" style="color:var(--gold-deep)" target="_blank" rel="noopener">Informativa privacy</a></p>
        <p class="cup-note">Inviare la richiesta non garantisce l’inserimento del negozio.</p>
        <div class="cup-error" role="alert"></div><button class="btn-gold">Invia la richiesta</button></form>`;
  }

  function show(next){
    view = next;
    render();
    modal.firstElementChild.scrollTop = 0;
  }
  const render = () => { root.innerHTML = view === 'form' ? form() : home(); };

  async function load(){
    const turn = ++request;
    try {
      const rows = await Promise.all([stadiumApi.myShopRequests(), siteAdmin ? stadiumApi.listShopRequests() : []]);
      if(turn !== request) return;
      [mine, received] = rows;
      if(view === 'home') render();
    } catch(error) {
      console.error('Richieste non caricate:', error.cause || error);
      toast(error.message);
    }
  }

  globalThis.openShop = function(){
    view = 'home';
    render();
    modal.classList.add('open');
    load();
  };
  globalThis.closeShop = () => modal.classList.remove('open');
  // «Indietro»: dal modulo si torna alle caselle, dalle caselle si esce.
  globalThis.backShop = () => view === 'form' ? show('home') : closeShop();
  globalThis.openTraining = () => $('#trainingModal').classList.add('open');
  globalThis.closeTraining = () => $('#trainingModal').classList.remove('open');
  // All'uscita dall'account non resta nulla in memoria.
  globalThis.clearShop = function(){
    request++;
    view = 'home';
    mine = [];
    received = [];
    root.replaceChildren();
    closeShop();
    closeTraining();
  };

  root.addEventListener('click', async event => {
    const button = event.target.closest('[data-shop]');
    if(!button) return;
    const {shop, id} = button.dataset;
    if(shop === 'new') return show('form');
    if(shop === 'person'){ closeShop(); return openPerson(id); }
    if(!confirm(shop === 'close' ? 'Eliminare questa richiesta? Contatti e messaggio verranno cancellati.' : 'Ritirare la richiesta?')) return;
    setBusy(button, true);
    try {
      await (shop === 'close' ? stadiumApi.closeShopRequest(id) : stadiumApi.withdrawShopRequest(id));
      await load();
    } catch(error) {
      console.error('Richiesta non eliminata:', error.cause || error);
      toast(error.message);
      setBusy(button, false);
    }
  });

  root.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    const value = name => form.elements[name].value.trim();
    const link = cleanLink(value('link'));
    const contact = value('contact');
    const problem = value('name').length < 2 ? 'Scrivi il nome del negozio.'
      : link === null || link.length > 300 ? 'Il link non è valido: controlla l’indirizzo.'
      : !/[^\s@]+@[^\s@]+\.[^\s@]{2,}/.test(contact) && contact.replace(/\D/g, '').length < 7 ? 'Scrivi un’email o un numero di telefono valido.'
      : value('message').length < 10 ? 'Scrivi un messaggio di almeno 10 caratteri.' : '';
    form.querySelector('.cup-error').textContent = problem;
    if(problem) return;
    const button = form.querySelector('.btn-gold');
    setBusy(button, true);
    try {
      await stadiumApi.sendShopRequest(value('name'), link, contact, value('message'));
      toast('Richiesta inviata a The Stadium');
      view = 'home';
      render();
      await load();
    } catch(error) {
      console.error('Richiesta non inviata:', error.cause || error);
      form.querySelector('.cup-error').textContent = error.message;
      setBusy(button, false);
    }
  });
})();

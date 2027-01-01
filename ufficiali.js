// Profili a tema curati da The Stadium: si aprono, si cercano e si seguono come gli altri profili.
// Pubblicano gli amministratori del sito e chi ne ha ricevuto uno in gestione.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml) e openProfilePages di pagine.js.
(() => {
  const esc = escapePostHtml;
  const modal = $('#officialModal');
  let pages = [];
  let current = null;
  let request = 0;

  const about = page => page.manager ? `<span>Gestito da</span> <span data-raw>@${esc(page.manager)}</span>` : '<span>Profilo a cura di The Stadium</span>';
  const person = page => `<span class="search-result-person"><span class="search-result-avatar" data-raw>${esc(page.icon)}</span><span><span class="search-result-name">${esc(page.name)}</span><span class="search-result-meta" style="display:block">${about(page)}</span></span></span>`;
  // Nella ricerca si trovano con il nome italiano, con quello tradotto o con la descrizione.
  globalThis.officialResults = query => pages.filter(page => [page.name, translateText(page.name), page.description].some(text => text.toLowerCase().includes(query)))
    .map(page => `<button class="search-result" onclick="openOfficial('${page.id}')">${person(page)}<span style="color:var(--gold-deep)">›</span></button>`).join('');
  // In «Nuovi amici» compaiono insieme agli altri profili non ancora seguiti.
  globalThis.officialFriends = () => pages.filter(page => !page.following).map(page => `<div class="friend-row">
    <button type="button" class="friend-open" onclick="openOfficial('${page.id}')">${person(page)}</button>
    <div class="friend-actions"><button class="btn-gold" data-topic="${page.id}">Segui</button></div></div>`).join('');

  globalThis.refreshOfficial = async function(){
    const mine = ++request;
    const account = currentAccount?.id;
    if(!account) return;
    try {
      const rows = await stadiumApi.listOfficialPages();
      if(mine !== request || currentAccount?.id !== account) return;
      pages = rows;
      refreshFriendsList();
    } catch(error) {
      console.error('Pagine non caricate:', error.cause || error);
    }
  };
  globalThis.clearOfficial = function(){
    request++;
    pages = [];
    closeOfficial();
  };

  function head(){
    const page = current;
    $('#officialFollowers').textContent = page.followers;
    const button = $('#officialFollow');
    button.textContent = page.following ? '✓ Segui già' : '➕ Segui';
    button.className = page.following ? 'btn-soft' : 'btn-gold';
  }
  // wanted: id oppure nome della pagina (gli avvisi hanno solo il nome).
  globalThis.openOfficial = async function(wanted){
    if(!pages.length) await refreshOfficial();
    const page = pages.find(item => item.id === wanted || item.name === wanted);
    if(!page) return toast('Contenuto non disponibile');
    closeOfficial();
    closeGalleryPost();
    closeGlobalSearch();
    current = page;
    $('#officialContent').innerHTML = `<div class="official-head"><div class="profile-avatar" aria-hidden="true" data-raw>${esc(page.icon)}</div>
      <div><div class="profile-name">${esc(page.name)}</div><div class="profile-meta">${about(page)}</div><div class="profile-meta">${esc(page.description)}</div>
      <div class="profile-meta"><b id="officialFollowers"></b> <span>follower</span></div></div></div>
      <div class="quick-actions"><button id="officialFollow" onclick="followOfficial()"></button></div><div id="officialPages"></div>`;
    head();
    modal.classList.add('open');
    openProfilePages('official', $('#officialPages'), null, {id:page.id, name:page.name, sport:page.sport, official:true, manager:page.managed});
  };
  globalThis.closeOfficial = function(){
    if(!current) return;
    current = null;
    // Il riquadro per scrivere torna al suo posto prima di svuotare la finestra.
    showOwnPages($('#profileSection').style.display === 'block');
    closeProfilePages('official');
    modal.classList.remove('open');
    $('#officialContent').replaceChildren();
  };
  globalThis.followOfficial = (id = current?.id, button = $('#officialFollow')) => {
    const page = pages.find(item => item.id === id);
    if(!page || button.disabled) return;
    const on = !page.following;
    setBusy(button, true);
    return stadiumApi.setOfficialFollow(page.id, on).then(() => {
      page.following = on;
      page.followers += on ? 1 : -1;
      if(current === page) head();
      refreshFriendsList();
      if(on) toast('Ora lo segui');
    }).catch(error => toast(error.message)).finally(() => setBusy(button, false));
  };

  // Senza foto la prima riga del post diventa il titolo di un cartello colorato.
  globalThis.officialPoster = function(post){
    const page = post.tournament;
    const [title, ...rest] = post.text.split('\n');
    if(!rest.length || title.length > 60) return null;
    return {html:`<div class="official-poster p${page.position % 5}"><span aria-hidden="true" data-raw>${esc(page.icon)}</span><b>${esc(title)}</b></div>`, text:rest.join('\n').trim()};
  };
})();

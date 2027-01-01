// Pagine a tema curate da The Stadium: striscia nella Home e finestra di ogni pagina.
// Pubblicano gli amministratori del sito e chi ha ricevuto una pagina in gestione.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml) e openProfilePages di pagine.js.
(() => {
  const esc = escapePostHtml;
  const modal = $('#officialModal');
  let pages = [];
  let current = null;
  let request = 0;

  function strip(){
    $('#officialStrip').hidden = !pages.length;
    $('#officialList').innerHTML = pages.map(page => `<button class="official-chip" onclick="openOfficial('${page.id}')">
      <span class="official-icon" aria-hidden="true" data-raw>${esc(page.icon)}</span><span>${esc(page.name)}</span></button>`).join('');
  }
  globalThis.refreshOfficial = async function(){
    const mine = ++request;
    const account = currentAccount?.id;
    if(!account) return;
    try {
      const rows = await stadiumApi.listOfficialPages();
      if(mine !== request || currentAccount?.id !== account) return;
      pages = rows;
      strip();
    } catch(error) {
      console.error('Pagine non caricate:', error.cause || error);
    }
  };
  globalThis.clearOfficial = function(){
    request++;
    pages = [];
    closeOfficial();
    strip();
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
    current = page;
    $('#officialContent').innerHTML = `<div class="official-head"><span class="official-icon big" aria-hidden="true" data-raw>${esc(page.icon)}</span>
      <div><h2>${esc(page.name)}</h2><span class="official-badge">${page.manager ? `<span>Gestita da</span> <span data-raw>@${esc(page.manager)}</span>` : '<span>Pagina a cura di The Stadium</span>'}</span><p class="cup-note">${esc(page.description)}</p>
      <p class="cup-note"><b id="officialFollowers"></b> <span>follower</span></p></div></div>
      <button id="officialFollow" onclick="followOfficial()"></button><div id="officialPages"></div>`;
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
  globalThis.followOfficial = async function(){
    const page = current;
    const button = $('#officialFollow');
    if(!page || button.disabled) return;
    const on = !page.following;
    setBusy(button, true);
    try {
      await stadiumApi.setOfficialFollow(page.id, on);
      page.following = on;
      page.followers += on ? 1 : -1;
      if(current === page) head();
    } catch(error) {
      toast(error.message);
    } finally {
      setBusy(button, false);
    }
  };

  // Senza foto la prima riga del post diventa il titolo di un cartello colorato.
  globalThis.officialPoster = function(post){
    const page = post.tournament;
    const [title, ...rest] = post.text.split('\n');
    if(!rest.length || title.length > 60) return null;
    return {html:`<div class="official-poster p${page.position % 5}"><span aria-hidden="true" data-raw>${esc(page.icon)}</span><b>${esc(title)}</b></div>`, text:rest.join('\n').trim()};
  };
})();

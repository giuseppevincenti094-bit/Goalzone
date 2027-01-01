// Pagine del profilo: «Bacheca» (post uno sotto l'altro) e «Galleria» (griglia di 3 foto o video).
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml, postsHtml, preparePhoto).
(() => {
  const esc = escapePostHtml;
  const LIMITS = {wall:12, gallery:24};
  const MAX_FILES = 10;
  const views = new Map(); // 'own', 'person' e 'cup': profilo proprio, profilo aperto di un altro utente e torneo aperto
  const canWrite = view => view.name === 'own' || !!view.cup?.manager;
  let openPostId = null;
  let draft = [];
  let draftCup = null; // torneo per cui si pubblica, se non è il proprio profilo
  let editing = null;
  let saving = false;

  // ---- Post caricati: gli stessi possono stare nella Home e in un profilo ----

  globalThis.postCopies = id => [publishedUserPosts, ...[...views.values()].flatMap(view => [view.pages.wall.posts, view.pages.gallery.posts])]
    .flatMap(posts => posts.filter(post => post.id === id));
  globalThis.findPost = (id, own = false) => postCopies(id).find(post => !own || post.own);

  // ---- Testo, luogo e link ----

  // Trasforma in link gli indirizzi scritti nel testo.
  globalThis.linkedText = text => text.split(/(https?:\/\/[^\s<>"']+)/i).map((part, index) => {
    if(index % 2 === 0) return esc(part);
    const url = part.replace(/[.,;:!?)\]]+$/, '');
    return anchor(url, url) + esc(part.slice(url.length));
  }).join('');
  const anchor = (url, label, style = '') =>
    `<a ${style} href="${esc(url)}" target="_blank" rel="noopener noreferrer nofollow ugc">${esc(label)}</a>`;
  globalThis.placeHtml = place => place
    ? anchor('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place), '📍 ' + place, 'class="post-place" data-raw onclick="event.stopPropagation()"') : '';
  globalThis.linkHtml = link => /^https?:\/\//i.test(link || '')
    ? anchor(link, '🔗 ' + link.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''), 'class="post-link" data-raw') : '';

  // ---- Video e foto di Instagram e YouTube ----
  // Si vedono nel riquadro ufficiale del servizio: il file resta loro e non viene copiato.
  // Il servizio viene contattato solo dopo il tocco; con «Mostra sempre» la scelta resta su questo dispositivo.
  const SITES = {instagram:'Instagram', youtube:'YouTube'};
  const shownEmbeds = new Set();
  const always = site => { try { return localStorage.getItem('stadium-embed-' + site) === '1'; } catch { return false; } };
  function parseEmbed(link){
    let url;
    try { url = new URL(link); } catch { return null; }
    const host = url.hostname.toLowerCase().replace(/^(www|m)\./, '');
    const parts = url.pathname.split('/').filter(Boolean);
    if(host === 'instagram.com'){
      const at = parts.findIndex(part => /^(reels?|p|tv)$/.test(part));
      const code = at >= 0 && at <= 1 ? parts[at + 1] : '';
      return /^[A-Za-z0-9_-]{5,40}$/.test(code || '') ? {site:'instagram', ref:(parts[at] === 'p' ? 'p/' : 'reel/') + code} : null;
    }
    const code = host === 'youtu.be' ? parts[0] : host !== 'youtube.com' ? '' : parts[0] === 'watch' ? url.searchParams.get('v') : parts[0] === 'shorts' ? parts[1] : '';
    return /^[A-Za-z0-9_-]{11}$/.test(code || '') ? {site:'youtube', ref:code, tall:parts[0] === 'shorts'} : null;
  }
  // Il primo link del post che si può mostrare; rest è il testo senza quell'indirizzo.
  globalThis.postEmbed = post => {
    for(const url of [post.link, ...(post.text.match(/https?:\/\/[^\s<>"']+/gi) || [])]){
      const media = url && parseEmbed(url);
      if(media) return {...media, url, rest:post.text.replace(url, '').trim()};
    }
    return null;
  };
  const embedFrame = media => `<iframe loading="lazy" title="${SITES[media.site]}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"
      src="${media.site === 'instagram' ? `https://www.instagram.com/${media.ref}/embed/` : `https://www.youtube-nocookie.com/embed/${media.ref}?playsinline=1`}"></iframe>`;
  globalThis.embedHtml = media => {
    const name = SITES[media.site], kept = always(media.site);
    const open = kept || shownEmbeds.has(media.ref);
    return `<div class="embed ${media.site}${media.tall ? ' tall' : ''}" data-site="${media.site}" data-ref="${esc(media.ref)}"${media.tall ? ' data-tall' : ''}>
      ${open ? embedFrame(media) : `<div class="embed-cover"><button type="button" class="embed-play" data-embed="once"><span aria-hidden="true">▶</span>Guarda</button>
        <button type="button" class="embed-always" data-embed="always">Mostra sempre</button><small>Guardando, ${name} riceve i tuoi dati tecnici e può usare cookie.</small></div>`}
      <div class="embed-foot"><a href="${esc(media.url)}" target="_blank" rel="noopener noreferrer nofollow ugc">Apri su ${name}</a>${kept ? '<button type="button" data-embed="never">Non mostrare più da soli</button>' : ''}</div></div>`;
  };
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-embed]');
    if(!button) return;
    const box = button.closest('.embed');
    const {site, ref} = box.dataset;
    const mode = button.dataset.embed;
    if(mode !== 'once'){
      try { localStorage.setItem('stadium-embed-' + site, mode === 'always' ? '1' : '0'); } catch { /* memoria non disponibile */ }
      if(mode === 'never') shownEmbeds.clear();
    }
    if(mode !== 'never') shownEmbeds.add(ref);
    if(mode === 'once') box.querySelector('.embed-cover').outerHTML = embedFrame({site, ref, tall:'tall' in box.dataset});
    else document.querySelectorAll(`.embed[data-site="${site}"]`).forEach(item => {
      item.outerHTML = embedHtml({site, ref:item.dataset.ref, tall:'tall' in item.dataset, url:item.querySelector('.embed-foot a').href});
    });
  });
  // Instagram comunica l'altezza giusta del suo riquadro.
  addEventListener('message', event => {
    if(event.origin !== 'https://www.instagram.com') return;
    let height;
    try { const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data; height = data?.type === 'MEASURE' && Number(data.details?.height); } catch { return; }
    if(!(height > 200 && height < 2000)) return;
    const frame = [...document.querySelectorAll('.embed.instagram iframe')].find(item => item.contentWindow === event.source);
    if(frame) frame.style.height = height + 'px';
  });

  globalThis.shareText = post => [post.text, post.place && '📍 ' + post.place, post.link].filter(Boolean).join('\n');

  // Restituisce l'indirizzo completo, '' se vuoto, null se non valido.
  globalThis.cleanLink = cleanLink;
  function cleanLink(value){
    const text = value.trim();
    if(!text) return '';
    try {
      const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : 'https://' + text);
      return /^https?:$/.test(url.protocol) && url.hostname.includes('.') && !url.username && url.href.length <= 500 ? url.href : null;
    } catch { return null; }
  }

  // ---- Le due pagine ----

  const emptyPage = () => ({posts:[], loaded:false, more:false, error:'', request:0});

  globalThis.openProfilePages = function(name, root, userId, cup = null){
    const view = {name, root, userId, cup, page:'wall', pages:{wall:emptyPage(), gallery:emptyPage()}};
    views.set(name, view);
    root.innerHTML = `<div class="search-tabs profile-tabs" role="tablist">
        <button class="search-tab" role="tab" data-profile-page="wall">📰 Bacheca</button>
        <button class="search-tab" role="tab" data-profile-page="gallery">🖼️ Galleria</button></div>
      <div data-composer></div><div data-pages></div>`;
    root.onclick = event => {
      const target = event.target.closest('[data-profile-page],[data-page-more],[data-open-post],[data-gallery-new]');
      if(!target) return;
      const data = target.dataset;
      if(data.profilePage) showPage(view, data.profilePage);
      else if('pageMore' in data) loadPage(view, view.page, true);
      else if(data.openPost) openGalleryPost(data.openPost);
      else openGalleryForm(null, view.cup);
    };
    showPage(view, 'wall');
  };
  // Pagine già aperte, rimesse a video dopo che la schermata è stata ridisegnata.
  globalThis.resumeProfilePages = function(name, cup){
    const view = views.get(name);
    view.cup = cup;
    showPage(view, view.page);
    if(view.pages[view.page].loaded) loadPage(view, view.page);
  };
  const signAs = (box, cup) => { $(box + ' [data-as]').textContent = cup?.official ? '📣 Pubblichi come:' : '🏆 Pubblichi come torneo:'; };
  // Chi firma il prossimo post: l'utente oppure il torneo che amministra.
  function composeAs(cup){
    const box = $('#postComposer');
    if((box.dataset.tournament || '') !== (cup?.id || '') && editingPostId !== null) resetPostDraft();
    if(cup) box.dataset.tournament = cup.id; else delete box.dataset.tournament;
    if(cup?.official) box.dataset.official = ''; else delete box.dataset.official;
    signAs('#postAsCup', cup);
    $('#postAsCup').hidden = !cup;
    $('#postAsCup b').textContent = cup?.name || '';
    $('#composerAvatar').hidden = !!cup;
  }
  globalThis.closeProfilePages = name => {
    if(!views.delete(name)) return;
    if(openPostId && !findPost(openPostId)) closeGalleryPost();
  };

  function showPage(view, page){
    view.page = page;
    view.root.querySelectorAll('[data-profile-page]').forEach(button => {
      const on = button.dataset.profilePage === page;
      button.classList.toggle('on', on);
      button.setAttribute('aria-selected', on);
    });
    if(canWrite(view) && (!view.cup || view.root.offsetParent)){
      composeAs(view.cup);
      view.root.querySelector('[data-composer]').append($('#postComposer'));
      $('#postComposer').hidden = page !== 'wall';
    }
    render(view);
    if(!view.pages[page].loaded) loadPage(view, page);
  }

  async function loadPage(view, name, append = false){
    const page = view.pages[name];
    const request = ++page.request;
    // Quando si aggiorna restano caricati tutti i post già mostrati.
    const limit = append ? LIMITS[name] : Math.min(200, Math.max(LIMITS[name], page.posts.length));
    try {
      const posts = await stadiumApi.listPostsBy(view.userId, name, {limit, tournament:view.cup?.id, official:view.cup?.official, before:append ? page.posts.at(-1)?.createdAt : null});
      if(request !== page.request || views.get(view.name) !== view) return;
      if(view.cup?.manager) posts.forEach(post => post.managed = true);
      page.posts = append ? [...page.posts, ...posts] : posts;
      page.more = posts.length === limit;
      page.loaded = true;
      page.error = '';
      render(view);
      if(posts.length) loadCupTotals(posts.map(post => post.id));
    } catch(error) {
      if(request !== page.request || views.get(view.name) !== view) return;
      console.error('Pagina del profilo non caricata:', error.cause || error);
      page.error = error.message;
      if(page.loaded) toast(error.message);
      render(view);
    }
  }

  function tileHtml(post){
    const [cover] = post.attachments;
    if(!cover) return '';
    const kind = post.attachments.length > 1 ? `⧉ ${post.attachments.length}` : cover.type === 'video' ? '▶' : '';
    return `<button class="gallery-tile" data-open-post="${post.id}" aria-label="Apri il post">
      ${mediaHtml(cover)}${kind ? `<span class="gallery-kind" data-raw>${kind}</span>` : ''}</button>`;
  }
  const mediaHtml = item => item.type === 'video'
    ? `<video src="${esc(item.url)}#t=0.1" preload="metadata" muted playsinline></video>`
    : `<img src="${esc(item.url)}" alt="" loading="lazy">`;

  function render(view){
    const {posts, loaded, more, error} = view.pages[view.page];
    const own = canWrite(view);
    const box = view.root.querySelector('[data-pages]');
    const note = text => `<div class="card feed-card">${esc(text)}</div>`;
    if(!loaded){
      box.innerHTML = note(error || 'Caricamento dei post…');
      return;
    }
    let html = '';
    if(view.page === 'gallery'){
      const add = own ? '<button class="gallery-tile gallery-add" data-gallery-new>＋ Aggiungi</button>' : '';
      html = add || posts.length ? `<div class="gallery-grid gallery-pages">${add}${posts.map(tileHtml).join('')}</div>` : '';
      if(!posts.length) html += `<p class="cup-note" style="padding:14px 2px">${view.cup?.official ? 'Questo profilo non ha ancora post.' : own ? view.cup ? 'La Galleria del torneo è vuota: aggiungi la prima foto o il primo video.' : 'La tua Galleria è vuota: aggiungi la prima foto o il primo video.' : 'Non ha ancora aggiunto foto o video.'}</p>`;
    } else html = postsHtml(posts) || note(view.cup?.official ? 'Questo profilo non ha ancora post.' : own ? view.cup ? 'Il torneo non ha ancora post: scrivi il primo.' : 'Non hai ancora pubblicato post.' : 'Non ha ancora pubblicato post.');
    keepStrips(box, () => { box.innerHTML = html + (more ? '<button class="btn-soft" data-page-more style="width:100%;margin-top:10px">Mostra altri</button>' : ''); });
  }

  globalThis.renderProfilePages = function(){
    views.forEach(render);
    renderOpenPost();
  };
  globalThis.reloadProfilePages = async function(){
    await Promise.all([...views.values()].filter(view => view.root.offsetParent).flatMap(view => ['wall', 'gallery']
      .filter(name => view.pages[name].loaded || view.pages[name].error).map(name => loadPage(view, name))));
    renderOpenPost();
    if(commentsPostId !== null && $('#commentsModal').classList.contains('open')) renderComments();
  };
  // Il riquadro per scrivere è uno solo: sta nella Home oppure in cima alla propria Bacheca.
  globalThis.showOwnPages = function(visible){
    if(visible && currentAccount){
      if(!views.has('own')) openProfilePages('own', $('#ownPages'), currentAccount.id);
      else showPage(views.get('own'), views.get('own').page);
    } else {
      composeAs(null);
      $('#homeComposerSlot').append($('#postComposer'));
      $('#postComposer').hidden = false;
    }
  };
  globalThis.clearProfilePages = function(){
    showOwnPages(false);
    views.clear();
    $('#ownPages').replaceChildren();
    closeGalleryPost();
    resetForm();
  };

  // ---- Post della Galleria aperto ----

  globalThis.openGalleryPost = openGalleryPost;
  function openGalleryPost(id){
    if(openPostId === id) return;
    openPostId = id;
    renderOpenPost();
    $('#galleryPostModal').classList.add('open');
  }
  function renderOpenPost(){
    if(!openPostId) return;
    const post = findPost(openPostId);
    if(!post) return closeGalleryPost();
    keepStrips($('#galleryPost'), () => { $('#galleryPost').innerHTML = postsHtml([post]); });
    loadCupTotals([post.id]);
  }
  globalThis.closeGalleryPost = function(){
    openPostId = null;
    $('#galleryPostModal').classList.remove('open');
    $('#galleryPost').replaceChildren();
  };

  // ---- Nuova pubblicazione o modifica ----

  function resetForm(){
    draft.forEach(releaseAttachmentPreview);
    draft = [];
    draftCup = null;
    editing = null;
    for(const id of ['Text', 'Place', 'Link']) $('#gallery' + id).value = '';
    $('#galleryError').textContent = '';
    $('#galleryModal').classList.remove('open');
  }
  globalThis.openGalleryForm = function(post = null, cup = null){
    if(saving) return;
    resetForm();
    draftCup = post?.tournament || cup;
    $('#galleryAsCup').hidden = !draftCup;
    signAs('#galleryAsCup', draftCup);
    $('#galleryAsCup b').textContent = draftCup?.name || '';
    editing = post;
    draft = (post?.attachments || []).map(item => ({...item}));
    $('#galleryText').value = post?.text || '';
    $('#galleryPlace').value = post?.place || '';
    $('#galleryLink').value = post?.link || '';
    $('#galleryFormTitle').textContent = post ? 'Modifica la pubblicazione' : 'Aggiungi alla Galleria';
    $('#gallerySubmit').textContent = post ? 'Salva modifiche' : 'Pubblica';
    renderDraft();
    $('#galleryModal').classList.add('open');
  };
  globalThis.closeGalleryForm = function(){
    if(saving) return;
    const written = ['Text', 'Place', 'Link'].some(id => $('#gallery' + id).value.trim());
    if(!editing && (draft.length || written) && !confirm('Chiudere senza pubblicare?')) return;
    resetForm();
  };
  function renderDraft(){
    $('#galleryDraft').innerHTML = draft.map((item, index) => `<div class="gallery-tile">${mediaHtml(item)}
      <button type="button" class="gallery-remove" data-remove="${index}" aria-label="Rimuovi allegato">×</button></div>`).join('')
      + (draft.length < MAX_FILES ? '<button type="button" class="gallery-tile gallery-add" data-add>＋ Foto o video</button>' : '');
  }
  $('#galleryDraft').addEventListener('click', event => {
    if(saving) return;
    const target = event.target.closest('[data-remove],[data-add]');
    if(!target) return;
    if('add' in target.dataset) return $('#galleryFiles').click();
    draft.splice(+target.dataset.remove, 1).forEach(releaseAttachmentPreview);
    renderDraft();
  });
  globalThis.addGalleryFiles = function(event){
    for(const file of event.target.files){
      if(draft.length >= MAX_FILES){
        toast('Puoi aggiungere al massimo 10 foto o video');
        break;
      }
      const problem = stadiumApi.checkFile(file);
      if(problem) toast(problem);
      else draft.push({type:file.type.split('/')[0], name:file.name, file, url:URL.createObjectURL(file)});
    }
    event.target.value = '';
    renderDraft();
  };

  globalThis.publishGalleryPost = async function(){
    if(saving || !currentAccount) return;
    const link = cleanLink($('#galleryLink').value);
    const problem = !draft.length ? 'Aggiungi almeno una foto o un video'
      : link === null ? 'Il link non è valido: controlla l’indirizzo.' : '';
    $('#galleryError').textContent = problem;
    if(problem) return;
    const account = currentAccount.id;
    const previous = editing;
    saving = true;
    setBusy($('#gallerySubmit'), true);
    try {
      // Le foto vengono ricreate: spariscono la posizione GPS e gli altri dati nascosti.
      const attachments = [];
      for(const item of draft){
        attachments.push(item.file && item.type === 'image' && item.file.type !== 'image/gif'
          ? {...item, file:await preparePhoto(item.file, 2048)} : item);
      }
      await stadiumApi.savePost({id:previous?.id || crypto.randomUUID(), page:'gallery', text:$('#galleryText').value.trim(),
        place:$('#galleryPlace').value.trim(), link, attachments, lang:stadiumLang(), tournament:draftCup?.id || null, official:!!draftCup?.official}, previous);
      if(currentAccount?.id !== account) return;
      resetForm();
      toast(previous ? 'Post aggiornato' : 'Pubblicato nella Galleria');
      await refreshUserPosts();
    } catch(error) {
      console.error('Impossibile salvare in Galleria:', error.cause || error);
      $('#galleryError').textContent = error.message;
    } finally {
      saving = false;
      setBusy($('#gallerySubmit'), false);
    }
  };
})();

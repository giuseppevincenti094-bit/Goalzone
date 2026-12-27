// Segnalazioni, controllo degli amministratori e account sospesi.
// Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml, formatPostTime).
(() => {
  const esc = escapePostHtml;
  const REASONS = {
    minors:'Mette in pericolo un minorenne', sexual:'Contenuto sessuale o nudità', violence:'Violenza o minacce', hate:'Odio o discriminazione',
    harassment:'Bullismo o molestie', selfharm:'Autolesionismo o suicidio', scam:'Truffa, spam o profilo falso', privacy:'Dati personali o foto senza permesso',
    copyright:'Violazione di diritti d’autore', other:'Altro'
  };
  const KINDS = {user:'Profilo', post:'Post', comment:'Commento', story:'Storia', live:'Diretta', message:'Messaggio', tournament:'Torneo', venue:'Campo'};
  const box = $('#reportModal');
  let current = null;
  let cases = [];

  globalThis.reportButton = (kind, id, style = 'btn-soft', label = 'Segnala') =>
    `<button type="button" class="${style}" data-report="${kind}" data-target="${esc(id)}">${label}</button>`;

  globalThis.openReport = function(kind, target){
    current = {kind, target};
    $('#reportContent').innerHTML = `<form id="reportForm"><p class="set-note" style="margin:0 0 10px">Chi ha pubblicato non saprà chi lo ha segnalato.</p>
      ${Object.entries(REASONS).map(([key, label]) => `<label class="report-reason"><input type="radio" name="reason" value="${key}"><span>${label}</span></label>`).join('')}
      <label class="signup-field" style="margin-top:10px">Vuoi aggiungere qualcosa? (facoltativo)<textarea name="note" maxlength="500" rows="3" class="post-input"></textarea></label>
      <p class="set-note">Se qualcuno è in pericolo adesso, chiama subito il numero di emergenza del tuo Paese.</p>
      <div class="set-error" role="alert"></div>
      <button class="btn-gold" style="width:100%;margin-top:10px">Invia segnalazione</button></form>`;
    box.classList.add('open');
  };
  globalThis.closeReport = () => { box.classList.remove('open'); current = null; };

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-report]');
    if(!button) return;
    event.stopPropagation();
    if(button.dataset.report === 'story') closeStory();
    openReport(button.dataset.report, button.dataset.target);
  }, true);

  box.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    const reason = new FormData(form).get('reason');
    const error = form.querySelector('.set-error');
    error.textContent = reason ? '' : 'Scegli un motivo.';
    if(!reason) return;
    const {kind, target} = current;
    const button = form.querySelector('.btn-gold');
    setBusy(button, true);
    try {
      await stadiumApi.reportContent(kind, target, reason, form.note.value.trim());
      $('#reportContent').innerHTML = `<p style="font-size:14px;line-height:1.5">Grazie, la segnalazione è arrivata. La controlliamo e ti avvisiamo della decisione.</p>
        <p class="set-note">Puoi anche bloccare la persona dal suo profilo: non vedrete più i contenuti l’uno dell’altro.</p>
        <button class="btn-gold" style="width:100%;margin-top:12px" onclick="closeReport()">Chiudi</button>`;
      refreshUserPosts();
      refreshStories();
    } catch(failure) {
      console.error('Segnalazione non inviata:', failure.cause || failure);
      error.textContent = failure.message;
      setBusy(button, false);
    }
  });

  // ---- Controllo ----

  const list = $('#moderationContent');
  globalThis.openModeration = async function(){
    $('#moderationModal').classList.add('open');
    list.textContent = 'Caricamento…';
    try {
      const [open, suspended, results] = await Promise.all([stadiumApi.listReports(), stadiumApi.listSuspended(), stadiumApi.listResultReports()]);
      const score = (home, away, first, second) => `${home ?? '–'} – ${away ?? '–'}${first === null ? '' : ` (${first} – ${second})`}`;
      cases = open;
      const disputes = results.length ? `<h3 class="cup-title">Risultati contestati dagli arbitri</h3>${results.map(item => `<article class="card feed-card">
          <b data-raw>${esc(item.tournament)}</b><p class="cup-note" data-raw>${esc(item.home || '…')} – ${esc(item.away || '…')}</p>
          <p style="margin:6px 0">Pubblicato: <b>${score(item.home_score, item.away_score, item.home_extra, item.away_extra)}</b><br>Secondo l’arbitro: <b>${score(item.new_home, item.new_away, item.new_home_extra, item.new_away_extra)}</b></p>
          <p class="cup-note" data-raw>«${esc(item.note)}»</p>
          <p class="cup-note">Arbitro: @${esc(item.referee || 'account eliminato')} • Organizzatore: @${esc(item.organizer)} • ${esc(formatPostTime(item.created_at))}</p>
          <p class="cup-note">Prima di decidere senti entrambi. Dopo la decisione il risultato è bloccato; se lo correggi, un torneo concluso si riapre.</p>
          <div class="cup-actions"><button class="btn-gold" data-result="${item.id}" data-accept>Correggi come dice l’arbitro</button><button class="btn-soft" data-result="${item.id}">Lascia quello pubblicato</button>
            <button class="btn-soft" data-cup-open="${item.tournament_id}">Apri il torneo</button></div></article>`).join('')}<h3 class="cup-title">Contenuti segnalati</h3>` : '';
      list.innerHTML = disputes + (open.map((item, i) => `<article class="card feed-card">
          <div><span class="demo-tag">${KINDS[item.kind]}</span> ${item.is_hidden ? '<span class="demo-tag">NASCOSTO IN ATTESA</span>' : ''}</div>
          <p class="cup-note"><span>${item.people === 1 ? '1 persona' : `${item.people} persone`}</span> • <span>${esc(formatPostTime(item.first_at))}</span>${item.username ? ` • <span>@${esc(item.username)}</span>` : ''}${item.past_removals ? ` • <span>Precedenti: ${item.past_removals}</span>` : ''}</p>
          ${item.reasons.map(reason => `<div style="font-weight:800;font-size:13px">${REASONS[reason]}</div>`).join('')}
          <div class="cup-text" data-raw style="margin-top:8px">${esc(item.content.text || '')}</div>
          ${item.content.files ? `<p class="cup-note">Foto o video allegati: ${item.content.files}</p>` : ''}
          ${item.content.link ? `<p class="cup-note" data-raw>${esc(item.content.link)}</p>` : ''}
          ${item.notes.map(note => `<p class="cup-note" data-raw>«${esc(note)}»</p>`).join('')}
          ${item.target_user ? `<button class="btn-soft" onclick="$('#moderationModal').classList.remove('open');openPerson('${item.target_user}')">Apri profilo</button>` : ''}
          <form class="cup-form" data-case="${i}">
            <label class="signup-field">Decisione<select name="action"><option value="reject">Non viola le regole: resta</option>${item.kind === 'user' ? '' : '<option value="remove">Rimuovi il contenuto</option>'}
              ${item.target_user ? `<option value="suspend:7">${item.kind === 'user' ? 'Sospendi 7 giorni' : 'Rimuovi e sospendi 7 giorni'}</option><option value="suspend:30">${item.kind === 'user' ? 'Sospendi 30 giorni' : 'Rimuovi e sospendi 30 giorni'}</option><option value="suspend">${item.kind === 'user' ? 'Sospendi senza scadenza' : 'Rimuovi e sospendi senza scadenza'}</option>` : ''}</select></label>
            <label class="signup-field">Motivo (lo legge l’autore)<input name="reason" maxlength="300"></label>
            <div class="cup-error" role="alert"></div><button class="btn-gold">Conferma</button></form></article>`).join('')
        || '<div class="card feed-card">Nessuna segnalazione da controllare.</div>');
      if(suspended.length) list.innerHTML += `<h3 class="cup-title">Account sospesi</h3>${suspended.map(item => `<div class="set-row"><span class="set-main"><b>@${esc(item.username)}</b><small><span>${item.until ? `Fino al ${esc(new Date(item.until).toLocaleDateString(stadiumLocale()))}` : 'Senza scadenza'}</span> • <span data-raw>${esc(item.reason)}</span></small></span><button class="btn-soft" data-lift="${item.user_id}">Riattiva</button></div>`).join('')}`;
    } catch(error) {
      console.error('Segnalazioni non caricate:', error.cause || error);
      list.textContent = error.message;
    }
  };
  list.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    const item = cases[form.dataset.case];
    const [action, days] = form.action.value.split(':');
    const reason = form.reason.value.trim();
    const error = form.querySelector('.cup-error');
    error.textContent = action !== 'reject' && !reason ? 'Scrivi il motivo: l’autore ha diritto di conoscerlo.' : '';
    if(error.textContent) return;
    if(action !== 'reject' && !confirm('Confermare? Il contenuto rimosso non si può recuperare.')) return;
    const button = form.querySelector('.btn-gold');
    setBusy(button, true);
    try {
      await stadiumApi.resolveReport(item.kind, item.target, action, reason, days ? Number(days) : null);
      toast('Decisione salvata');
      await openModeration();
      refreshUserPosts();
    } catch(failure) {
      console.error('Decisione non salvata:', failure.cause || failure);
      error.textContent = failure.message;
      setBusy(button, false);
    }
  });
  list.addEventListener('click', async event => {
    const {result, accept, cupOpen} = event.target.closest('button')?.dataset || {};
    if(cupOpen){
      $('#moderationModal').classList.remove('open');
      goTab('my-tournaments');
      return openTournaments(cupOpen, 'calendar');
    }
    if(result){
      if(!confirm(accept === undefined ? 'Confermare il risultato pubblicato?' : 'Cambiare il risultato come dice l’arbitro?')) return;
      try {
        await stadiumApi.resolveResult(result, accept !== undefined);
        toast('Decisione salvata');
        await openModeration();
      } catch(error) {
        console.error('Decisione non salvata:', error.cause || error);
        toast(error.message);
      }
      return;
    }
    const button = event.target.closest('[data-lift]');
    if(!button || !confirm('Riattivare questo account?')) return;
    try {
      await stadiumApi.liftSuspension(button.dataset.lift);
      toast('Account riattivato');
      await openModeration();
    } catch(error) {
      console.error('Account non riattivato:', error.cause || error);
      toast(error.message);
    }
  });

  // ---- Account sospeso ----

  globalThis.refreshSafety = async function(){
    try {
      const mine = await stadiumApi.mySuspension();
      const active = mine && (!mine.until || new Date(mine.until) > new Date());
      $('#suspendedNotice').hidden = !active;
      if(active) $('#suspendedNotice').innerHTML = `<b>Il tuo account è sospeso</b><p class="cup-note"><span>${mine.until ? `Fino al ${esc(new Date(mine.until).toLocaleDateString(stadiumLocale()))}` : 'Senza scadenza'}</span></p>
        <p class="cup-note">Motivo: <span data-raw>${esc(mine.reason)}</span></p><p class="cup-note">Puoi leggere ma non pubblicare. Se pensi sia un errore, scrivi a info@thestadium.live.</p>`;
    } catch(error) {
      console.error('Stato dell’account non caricato:', error.cause || error);
    }
  };
  globalThis.clearSafety = function(){
    closeReport();
    $('#moderationModal').classList.remove('open');
    list.replaceChildren();
    cases = [];
    $('#suspendedNotice').hidden = true;
  };
})();

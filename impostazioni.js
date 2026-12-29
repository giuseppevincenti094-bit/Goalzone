// Impostazioni dell'account. Usa le funzioni comuni di index.html ($, toast, setBusy, escapePostHtml).
(() => {
  const esc = escapePostHtml;
  const PRIVACY = [
    ['publicProfile', 'Profilo pubblico', 'Tutti gli iscritti vedono i tuoi post e le tue storie. Se è spento li vede solo chi accetti; username e foto profilo restano visibili.'],
    ['directMessages', 'Messaggi diretti', 'Gli iscritti possono scriverti. Con il profilo privato, solo chi ti segue.'],
    ['name', 'Mostra nome e cognome', 'Altrimenti si vede solo il tuo username.'],
    ['sport', 'Mostra lo sport preferito', ''],
    ['role', 'Mostra il ruolo', ''],
    ['approximateLocation', 'Mostra città e paese', 'Disponibile dai 18 anni.']
  ];
  const NOTICES = [
    ['follow', 'Nuovi follower'], ['like', 'Mi piace'], ['comment', 'Commenti'],
    ['cup', 'Coppe ricevute'], ['result', 'Risultati delle tue partite']
  ];
  const toggle = (kind, key, title, note, on) => `<label class="set-row"><span class="set-main"><b>${title}</b>${note ? `<small>${note}</small>` : ''}</span>
    <input type="checkbox" role="switch" class="set-switch" data-${kind}="${key}" ${on ? 'checked' : ''}></label>`;
  let saving = Promise.resolve();

  globalThis.renderSettings = function(){
    const account = currentAccount;
    if(!account) return;
    const date = value => value ? new Date(value).toLocaleDateString(stadiumLocale(), {day:'numeric', month:'long', year:'numeric'}) : '';
    $('#setData').innerHTML = [
      ['Username', account.username], ['Nome', `${account.firstName} ${account.lastName}`.trim()], ['Email', account.email],
      ['Data di nascita', date(account.birthDate)], ['Sport', account.sport], ['Ruolo', account.role],
      ['Città e paese', [account.city, countryName(account.country)].filter(Boolean).join(', ')], ['Iscritto dal', date(account.registeredAt)]
    ].map(([label, value]) => `<div class="set-row"><span>${label}</span><b class="set-value">${esc(value || 'Non indicato')}</b></div>`).join('');
    $('#setPrivacy').innerHTML = PRIVACY.map(([key, title, note]) => toggle('privacy', key, title, note, account.privacy[key] && (key !== 'approximateLocation' || isAdult(account.birthDate)))).join('');
    // La posizione dei minorenni resta sempre nascosta: lo impone il database.
    if(!isAdult(account.birthDate)) $('#setPrivacy [data-privacy=approximateLocation]').disabled = true;
    $('#setNotices').innerHTML = NOTICES.map(([key, title]) => toggle('notice', key, title, '', !account.muted?.includes(key))).join('');
  };

  globalThis.openSettings = function(){
    goTab('settings');
    renderSettings();
    loadBlocked();
  };

  async function loadBlocked(){
    const list = $('#setBlocked');
    try {
      const people = await stadiumApi.listBlocked();
      if(!currentAccount) return;
      list.innerHTML = people.map(({id, person}) => `<div class="set-row"><span class="set-main"><b>${esc(person ? personName(person) : 'Utente con profilo privato')}</b></span>
        <button class="btn-soft" data-unblock="${esc(id)}">Sblocca</button></div>`).join('') || '<p class="set-note">Non hai bloccato nessuno.</p>';
    } catch(error) {
      console.error('Utenti bloccati non caricati:', error.cause || error);
      list.innerHTML = `<p class="set-note">${esc(error.message)}</p>`;
    }
  }

  globalThis.clearSettings = function(){
    ['#setData', '#setPrivacy', '#setNotices', '#setBlocked'].forEach(id => $(id).replaceChildren());
    document.querySelectorAll('#settingsSection form').forEach(form => { form.reset(); form.querySelector('.set-error').textContent = ''; });
    document.querySelectorAll('#settingsSection details').forEach(item => item.open = false);
  };

  // Un salvataggio alla volta: due interruttori premuti insieme non si sovrascrivono.
  $('#settingsSection').addEventListener('change', event => {
    const input = event.target;
    const {privacy, notice} = input.dataset;
    if(!privacy && !notice) return;
    const on = input.checked;
    input.disabled = true;
    saving = saving.then(async () => {
      const account = currentAccount;
      if(!account) return;
      try {
        if(privacy){
          const next = {...account.privacy, [privacy]:on};
          await stadiumApi.updateAccount({...account, privacy:next});
          account.privacy = next;
        } else {
          const muted = (account.muted || []).filter(kind => kind !== notice);
          if(!on) muted.push(notice);
          await stadiumApi.setMutedNotifications(muted);
          account.muted = muted;
        }
        toast('Impostazione salvata');
      } catch(error) {
        console.error('Impostazione non salvata:', error.cause || error);
        input.checked = !on;
        toast(error.message);
      } finally {
        input.disabled = false;
      }
    });
  });

  $('#settingsSection').addEventListener('click', async event => {
    const button = event.target.closest('[data-unblock]');
    if(!button) return;
    setBusy(button, true);
    try {
      await stadiumApi.setBlocked(button.dataset.unblock, false);
      toast('Utente sbloccato');
      await loadBlocked();
    } catch(error) {
      console.error('Sblocco non riuscito:', error.cause || error);
      toast(error.message);
      setBusy(button, false);
    }
  });

  const actions = {
    async email(form){
      const email = form.email.value.trim();
      if(!form.email.checkValidity() || !email) throw new Error('Scrivi un indirizzo email valido.');
      if(email.toLowerCase() === currentAccount.email.toLowerCase()) throw new Error('È già la tua email.');
      await stadiumApi.changeEmail(form.password.value, email, authRedirectUrl());
      return 'Controlla la posta: conferma il cambio dai link inviati al vecchio e al nuovo indirizzo.';
    },
    async password(form){
      if(form.next.value.length < 8) throw new Error('La nuova password deve contenere almeno 8 caratteri.');
      if(form.next.value !== form.again.value) throw new Error('Le due password nuove non coincidono.');
      await stadiumApi.changePassword(form.password.value, form.next.value);
      return 'Password aggiornata.';
    },
    async remove(form){
      if(!confirm('Eliminare per sempre l’account con post, messaggi, storie e tornei creati? Non si può annullare.')) return '';
      await stadiumApi.deleteAccount(form.password.value);
      toast('Account eliminato');
      return '';
    }
  };
  $('#settingsSection').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    const note = form.querySelector('.set-error');
    const button = form.querySelector('[type=submit]');
    note.textContent = '';
    if(!form.password.value){ note.textContent = 'Scrivi la password attuale.'; return; }
    setBusy(button, true);
    try {
      const message = await actions[form.dataset.form](form);
      if(message){
        form.reset();
        note.textContent = message;
      }
    } catch(error) {
      console.error('Operazione non riuscita:', error.cause || error);
      note.textContent = error.message;
    } finally {
      setBusy(button, false);
    }
  });

  globalThis.downloadMyData = async function(){
    const button = $('#setDownload');
    setBusy(button, true);
    try {
      const data = await stadiumApi.exportData();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}));
      const link = Object.assign(document.createElement('a'), {href:url, download:'the-stadium-i-miei-dati.json'});
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      toast('Copia dei dati scaricata');
    } catch(error) {
      console.error('Copia dei dati non riuscita:', error.cause || error);
      toast(error.message);
    } finally {
      setBusy(button, false);
    }
  };

  globalThis.logoutEverywhere = async function(){
    if(!confirm('Uscire da tutti i telefoni e computer, compreso questo?')) return;
    try {
      await stadiumApi.signOutEverywhere();
      toast('Disconnesso da tutti i dispositivi');
    } catch(error) {
      console.error('Uscita non riuscita:', error.cause || error);
      toast(error.message);
    }
  };
})();

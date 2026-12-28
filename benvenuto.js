// Pop-up di benvenuto: spiegano il sito in pochi passi alla prima entrata. Si rivedono dalle Impostazioni.
// Usa le funzioni comuni di index.html ($, goTab, openChampionFeed).
(() => {
  const STEPS = [
    ['👋', 'Benvenuto in The Stadium', 'Qui trovi tornei, atleti e una community di sportivi. Ti mostriamo come funziona in pochi passi.'],
    ['🖼️', 'La tua pagina', 'Nel tuo profilo pubblichi quello che vuoi: nella Bacheca pensieri, foto e video; nella Galleria foto e video con descrizione, luogo e link.'],
    ['🏆', 'Le coppe', 'Ogni giorno hai 3 coppe per premiare post, utenti, campi e tornei che ti piacciono. A mezzanotte scadono e ne ricevi altre 3: usale tutte!'],
    ['🔴', 'Le partite in diretta', 'Nei tornei le partite si possono trasmettere in diretta con YouTube o Twitch. Possono farlo gli amministratori del torneo e le persone scelte da loro, dai 18 anni.'],
    ['🎁', 'I regali', 'Mentre guardi una partita in diretta puoi fare un regalo al torneo: uno per ogni diretta. Coppe e regali sono gratuiti e senza valore in denaro.']
  ];
  const modal = $('#welcomeModal');
  let step = 0;
  let accountId = null;
  let before = null;

  const key = id => 'stadium_welcome_' + id;
  const seen = id => { try { return localStorage.getItem(key(id)) === '1'; } catch { return false; } };

  function show(next){
    step = next;
    const [icon, title, text] = STEPS[step];
    const last = step === STEPS.length - 1;
    $('#welcomeIcon').textContent = icon;
    $('#welcomeTitle').textContent = title;
    $('#welcomeText').textContent = text;
    $('#welcomeDots').innerHTML = STEPS.map((item, index) => `<i${index === step ? ' class="on"' : ''}></i>`).join('');
    $('#welcomeBack').textContent = step ? 'Indietro' : 'Salta';
    $('#welcomeNext').textContent = last ? 'Inizia' : 'Avanti';
    $('#welcomeNext').focus();
  }
  globalThis.openWelcome = function(){
    before = document.activeElement;
    accountId = currentAccount?.id;
    modal.classList.add('open');
    show(0);
  };
  // Dopo l'accesso: solo la prima volta su questo dispositivo.
  globalThis.welcomeNewUser = function(){
    if(currentAccount && !seen(currentAccount.id)) openWelcome();
  };
  globalThis.closeWelcome = function(done = true){
    if(!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    if(done && accountId) try { localStorage.setItem(key(accountId), '1'); } catch { /* memoria non disponibile */ }
    before?.focus?.();
  };
  $('#welcomeBack').onclick = () => step ? show(step - 1) : closeWelcome();
  $('#welcomeNext').onclick = () => step < STEPS.length - 1 ? show(step + 1) : closeWelcome();
  modal.addEventListener('keydown', event => {
    if(event.key === 'Escape') closeWelcome();
    if(event.key !== 'Tab') return;
    // Il tasto Tab resta dentro il pop-up.
    const buttons = [...modal.querySelectorAll('button')];
    const edge = event.shiftKey ? buttons[0] : buttons.at(-1);
    if(document.activeElement !== edge) return;
    event.preventDefault();
    (event.shiftKey ? buttons.at(-1) : buttons[0]).focus();
  });
})();

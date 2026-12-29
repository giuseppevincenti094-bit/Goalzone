// Schermate a tutto schermo: il tasto Indietro del telefono e il tasto Esc chiudono quella aperta, senza uscire dal sito.
(() => {
  let armed = false; // c'è già un passo in più nella cronologia
  const inMessages = () => document.body.classList.contains('in-messages');

  function top(){
    const level = item => Number(getComputedStyle(item).zIndex) || 0;
    return [...document.querySelectorAll('.modal.full.open')].sort((a, b) => level(a) - level(b)).at(-1);
  }
  function closeTop(){
    const screen = top();
    // Ogni schermata si chiude con il suo pulsante, che fa anche le pulizie necessarie.
    if(screen) [...screen.querySelectorAll('button')].find(button => /^\s*(✕|×|‹)/.test(button.textContent))?.click();
    else if(activeChat) closeChat();
    else goTab('home');
  }
  function arm(){
    if(armed || !(top() || inMessages())) return;
    history.pushState({stadiumScreen:true}, '');
    armed = true;
  }
  addEventListener('popstate', () => {
    if(history.state?.stadiumScreen){ armed = true; return; }
    armed = false;
    if(top() || inMessages()){ closeTop(); arm(); }
    else history.back(); // Era già stata chiusa con il suo pulsante: si torna davvero indietro.
  });
  document.addEventListener('keydown', event => {
    if(event.key === 'Escape' && !event.defaultPrevented && top() && !document.querySelector('.modal.open:not(.full),.emoji-panel:not([hidden])')) closeTop();
  });
  const watch = new MutationObserver(arm);
  [document.body, ...document.querySelectorAll('.modal.full')].forEach(item => watch.observe(item, {attributes:true, attributeFilter:['class']}));
})();

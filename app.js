// Installazione di The Stadium come app su telefono e computer.
(() => {
  let prompt = null;
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const hidden = () => { try { return localStorage.getItem('stadium_app_hidden') === '1'; } catch { return false; } };

  globalThis.showInstall = function(){
    $('#appCard').hidden = installed();
    $('#appBanner').hidden = installed() || hidden();
  };
  globalThis.hideInstallBanner = function(){
    try { localStorage.setItem('stadium_app_hidden', '1'); } catch { /* memoria non disponibile */ }
    $('#appBanner').hidden = true;
  };
  globalThis.installApp = async function(){
    if(prompt){
      const current = prompt;
      prompt = null; // Il browser permette di usarla una volta sola.
      current.prompt();
      await current.userChoice;
      return;
    }
    $('#appSteps').innerHTML = (ios
      ? ['Apri The Stadium con <b>Safari</b>.', 'Premi il pulsante <b>Condividi</b> (il quadrato con la freccia in su).', 'Scegli <b>Aggiungi alla schermata Home</b> e poi <b>Aggiungi</b>.']
      : /Android/.test(navigator.userAgent)
        ? ['Apri The Stadium con <b>Chrome</b>.', 'Premi i <b>tre puntini</b> in alto a destra.', 'Scegli <b>Installa app</b> oppure <b>Aggiungi a schermata Home</b>.']
        : ['Apri The Stadium con <b>Chrome</b> o <b>Edge</b>.', 'Apri il menu con i <b>tre puntini</b> in alto a destra.', 'Cerca <b>Installa The Stadium</b> (in Edge è dentro <b>App</b>).']
    ).map(step => `<li>${step}</li>`).join('');
    $('#appModal').classList.add('open');
  };
  addEventListener('beforeinstallprompt', event => { event.preventDefault(); prompt = event; });
  addEventListener('appinstalled', () => { prompt = null; $('#appCard').hidden = $('#appBanner').hidden = true; toast('App installata'); });
  showInstall();
  navigator.serviceWorker?.register('/sw.js').catch(error => console.warn('Uso senza rete non disponibile:', error));

  // Pallino in basso a destra: fotocamera e storia.
  const box = $('#createMenu');
  const button = $('#createButton');
  const show = open => { box.classList.toggle('open', open); button.setAttribute('aria-expanded', String(open)); };
  button.addEventListener('click', () => show(!box.classList.contains('open')));
  document.addEventListener('click', event => { if(!button.contains(event.target)) show(false); });
  document.addEventListener('keydown', event => { if(event.key === 'Escape') show(false); });
})();

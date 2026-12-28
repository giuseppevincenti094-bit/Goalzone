// Controllo anti-robot (Cloudflare Turnstile) per iscrizione, accesso e email.
// Spento finché manca la chiave pubblica: STADIUM_SUPABASE.captchaKey (TURNSTILE_SITE_KEY nella build).
// Di solito è invisibile; se serve una conferma compare un riquadro.
(() => {
  const URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  const FAILED = 'Controllo anti-robot non riuscito. Ricarica la pagina e riprova.';
  let library = null;

  const load = () => library ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = URL;
    script.onload = () => globalThis.turnstile ? resolve(globalThis.turnstile) : reject(new Error('Turnstile assente'));
    script.onerror = () => { script.remove(); reject(new Error('Turnstile non caricato')); };
    document.head.append(script);
  }).catch(error => { library = null; throw error; });

  // Un gettone vale una sola richiesta. undefined se il controllo è spento.
  globalThis.stadiumCaptcha = async function(){
    const sitekey = globalThis.STADIUM_SUPABASE?.captchaKey;
    if(!sitekey) return undefined;
    const box = document.createElement('div');
    box.className = 'captcha-box';
    let widget;
    let api;
    let timer;
    try {
      api = await load();
      document.body.append(box);
      return await new Promise((resolve, reject) => {
        const wait = seconds => { clearTimeout(timer); timer = setTimeout(() => reject(new Error('Turnstile: tempo scaduto')), seconds * 1000); };
        wait(30);
        widget = api.render(box, {
          sitekey, appearance:'interaction-only', language:globalThis.stadiumLang?.() || 'auto', callback:resolve,
          'before-interactive-callback':() => { box.classList.add('open'); wait(120); },
          'error-callback':code => { reject(new Error('Turnstile ' + code)); return true; }
        });
      });
    } catch(error) {
      throw new Error(FAILED, {cause:error});
    } finally {
      clearTimeout(timer);
      if(widget !== undefined) api.remove(widget);
      box.remove();
    }
  };
})();

// Traduzione dell'interfaccia. I testi del codice restano in italiano: traduzioni.js associa a ogni
// frase le versioni nelle altre lingue. I contenuti degli utenti (data-raw) non vengono toccati.
(() => {
  const LANGS = ['en', 'es', 'pt', 'fr', 'ar'];
  const ATTRIBUTES = ['placeholder', 'title', 'aria-label', 'alt'];
  const LOCALES = {it:'it-IT', en:'en-GB', es:'es', pt:'pt-BR', fr:'fr-FR', ar:'ar-u-nu-latn'};
  const originals = new WeakMap(); // nodo o elemento -> testo italiano
  const read = () => { try { return localStorage.getItem('stadium_language'); } catch { return null; } };
  const browser = (navigator.languages || []).map(name => name.slice(0, 2)).find(name => name in LOCALES);
  let lang = read() in LOCALES ? read() : browser || (navigator.language?.startsWith('it') ? 'it' : 'en');

  // L'arabo si legge da destra a sinistra: cambia anche il verso della pagina.
  const setDocument = () => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; };

  globalThis.stadiumLang = () => lang;
  globalThis.stadiumLocale = () => LOCALES[lang];

  // Frase intera, poi modelli con parti variabili ({0}, {1}).
  globalThis.translateText = function(text){
    if(lang === 'it' || !text) return text;
    const trimmed = text.trim();
    if(!trimmed) return text;
    const key = trimmed.replace(/\s+/g, ' ');
    const column = LANGS.indexOf(lang);
    let found = STADIUM_TEXTS[key]?.[column];
    if(found === undefined){
      for(const [pattern, versions] of PATTERNS){
        const match = pattern.exec(key);
        if(!match) continue;
        found = versions[column].replace(/\{(\d)\}/g, (all, n) => STADIUM_TEXTS[match[+n + 1]]?.[column] ?? match[+n + 1]);
        break;
      }
    }
    if(found === undefined){
      // «📷 Foto», «‹ Profilo»: il simbolo iniziale resta e si traduce il resto.
      const [, symbol, rest] = /^([^\p{L}\p{N}«(]+)(.+)$/u.exec(key) || [];
      const part = rest && translateText(rest);
      if(part && part !== rest) return text.replace(trimmed, () => symbol + part);
      // «Calcio • Atleta • Milano»: ogni parte per conto suo.
      if(key.includes(' • ')){
        const parts = key.split(' • ').map(value => STADIUM_TEXTS[value]?.[column] ?? value).join(' • ');
        if(parts !== key) return text.replace(trimmed, () => parts);
      }
      globalThis.__missing?.add(key);
      return text;
    }
    return text.replace(trimmed, () => found);
  };
  const PATTERNS = STADIUM_PATTERNS.map(([source, ...versions]) =>
    [new RegExp('^' + source.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)') + '$'), versions]);

  const skip = element => !element || element.closest('[data-raw],[data-demo],script,style,textarea');
  function doText(node){
    const saved = originals.get(node);
    // Testo nuovo scritto dall'app: diventa il nuovo originale.
    const source = saved && saved.shown === node.data ? saved.source : node.data;
    let shown = translateText(source);
    // Nomi, @username e numeri con segno restano leggibili nella pagina araba (segni invisibili di direzione).
    if(lang === 'ar' && shown === source && /[A-Za-z]|^\s*[+−-]\d/.test(source)) shown = '\u200E' + source + '\u200E';
    originals.set(node, {source, shown});
    if(node.data !== shown) node.data = shown;
  }
  function doAttributes(element){
    for(const name of ATTRIBUTES){
      const value = element.getAttribute(name);
      if(value === null) continue;
      const saved = originals.get(element)?.[name];
      const source = saved && saved.shown === value ? saved.source : value;
      const shown = translateText(source);
      originals.set(element, {...originals.get(element), [name]:{source, shown}});
      if(value !== shown) element.setAttribute(name, shown);
    }
  }
  function walk(root){
    if(root.nodeType === 3){ if(!skip(root.parentElement)) doText(root); return; }
    if(root.nodeType !== 1) return;
    // I suggerimenti dei campi si traducono anche nelle aree di testo.
    if(!root.closest('[data-raw]')) doAttributes(root);
    root.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(element => { if(!element.closest('[data-raw],[data-demo]')) doAttributes(element); });
    if(skip(root)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) if(!skip(walker.currentNode.parentElement)) doText(walker.currentNode);
  }

  new MutationObserver(changes => {
    if(lang === 'it') return;
    for(const change of changes){
      if(change.type === 'childList') change.addedNodes.forEach(walk);
      else if(change.type === 'characterData') walk(change.target);
      else if(!change.target.closest('[data-raw]')) doAttributes(change.target);
    }
  }).observe(document.documentElement, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:ATTRIBUTES});

  const ask = globalThis.confirm.bind(globalThis);
  globalThis.confirm = message => ask(translateText(message));

  globalThis.setStadiumLang = function(next){
    if(!(next in LOCALES)) return;
    lang = next;
    try { localStorage.setItem('stadium_language', next); } catch { /* memoria non disponibile */ }
    setDocument();
    if(document.body) walk(document.body);
    document.querySelectorAll('[data-language]').forEach(select => select.value = next);
    globalThis.onStadiumLang?.();
  };
  setDocument();
})();

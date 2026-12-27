// Lingua e regole del Paese in informativa e termini. Testi da far verificare a un legale prima della pubblicazione.
(() => {
  const link = url => `<a href="https://${url}" rel="noopener">${url.replace(/^www\./, '').replace(/\/.*/, '')}</a>`;
  // [codici, privacy it, privacy en, termini it, termini en]
  const EEA = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE';
  const RULES = [
    [EEA,
      `Si applica direttamente il GDPR. Puoi presentare reclamo all’autorità del Paese in cui vivi, lavori o in cui è avvenuta la violazione: ${link('www.edpb.europa.eu/about-edpb/about-edpb/members_en')}.`,
      `The GDPR applies directly. You can complain to the authority of the country where you live, work or where the breach occurred: ${link('www.edpb.europa.eu/about-edpb/about-edpb/members_en')}.`,
      'Valgono anche il Regolamento sui servizi digitali (UE) 2022/2065 e le tutele europee dei consumatori. Oltre al reclamo interno puoi rivolgerti a un organismo di risoluzione extragiudiziale certificato, al coordinatore dei servizi digitali del tuo Paese o al giudice.',
      'The Digital Services Act (EU) 2022/2065 and EU consumer protections also apply. Besides our internal appeal you can go to a certified out-of-court dispute body, your country’s Digital Services Coordinator or a court.'],
    ['GB', `Si applicano lo UK GDPR e il Data Protection Act 2018. Autorità: Information Commissioner’s Office, ${link('ico.org.uk')}.`, `The UK GDPR and the Data Protection Act 2018 apply. Authority: Information Commissioner’s Office, ${link('ico.org.uk')}.`,
      'Restano validi i diritti dei consumatori del Regno Unito e le regole dell’Online Safety Act 2023 sulle segnalazioni di contenuti illegali.', 'Your UK consumer rights and the Online Safety Act 2023 rules on reporting illegal content remain valid.'],
    ['CH', `Si applica la legge federale sulla protezione dei dati (LPD). Autorità: IFPDT, ${link('www.edoeb.admin.ch')}.`, `The Federal Act on Data Protection (FADP) applies. Authority: FDPIC, ${link('www.edoeb.admin.ch')}.`],
    ['US', 'Secondo lo Stato in cui vivi puoi avere diritto a sapere quali dati abbiamo, correggerli, eliminarli e riceverne una copia, senza trattamenti peggiori per averlo chiesto. Non vendiamo dati e non li condividiamo per pubblicità mirata tra siti diversi. Il servizio non è rivolto a chi ha meno di 13 anni.', 'Depending on your state you may have the right to know what data we hold, correct it, delete it and receive a copy, without being treated worse for asking. We do not sell data or share it for cross-context behavioural advertising. The service is not directed to children under 13.',
      'Per segnalare una violazione di copyright scrivi a info@thestadium.live indicando l’opera, il contenuto, i tuoi recapiti e una dichiarazione in buona fede. Restano validi i diritti dei consumatori del tuo Stato.', 'To report copyright infringement write to info@thestadium.live with the work, the content, your contact details and a good-faith statement. Your state’s consumer rights remain valid.'],
    ['CA', `Si applicano PIPEDA e le leggi provinciali. Autorità: ${link('www.priv.gc.ca')}; in Québec ${link('www.cai.gouv.qc.ca')}.`, `PIPEDA and provincial laws apply. Authority: ${link('www.priv.gc.ca')}; in Québec ${link('www.cai.gouv.qc.ca')}.`],
    ['BR', `Si applica la LGPD (Lei 13.709/2018): puoi chiedere conferma del trattamento, accesso, correzione, anonimizzazione, portabilità, eliminazione e informazioni sulle condivisioni, e revocare il consenso. Autorità: ANPD, ${link('www.gov.br/anpd')}. Per i minorenni possono servire verifiche aggiuntive dell’età e il collegamento all’account di un responsabile.`, `The LGPD (Law 13,709/2018) applies: you can ask for confirmation of processing, access, correction, anonymisation, portability, deletion and information on sharing, and withdraw consent. Authority: ANPD, ${link('www.gov.br/anpd')}. For minors, additional age checks and a link to a guardian’s account may be required.`,
      'Restano validi il Código de Defesa do Consumidor, il Marco Civil da Internet e la possibilità di rivolgersi ai giudici brasiliani.', 'The Consumer Defence Code, the Marco Civil da Internet and access to Brazilian courts remain valid.'],
    ['IN', 'Età minima: <b>18 anni</b>. Si applica il Digital Personal Data Protection Act 2023: puoi chiedere accesso, correzione ed eliminazione, revocare il consenso e nominare una persona che eserciti i tuoi diritti in caso di morte o incapacità. Per i reclami scrivi prima a info@thestadium.live; poi puoi rivolgerti al Data Protection Board of India.', 'Minimum age: <b>18</b>. The Digital Personal Data Protection Act 2023 applies: you can ask for access, correction and erasure, withdraw consent and nominate someone to exercise your rights in case of death or incapacity. For complaints write first to info@thestadium.live; you can then go to the Data Protection Board of India.',
      'Età minima: <b>18 anni</b>. Restano validi i diritti dei consumatori indiani.', 'Minimum age: <b>18</b>. Your rights as a consumer in India remain valid.'],
    ['ZA', `Età minima: <b>18 anni</b>. Si applica il POPIA. Autorità: Information Regulator, ${link('inforegulator.org.za')}.`, `Minimum age: <b>18</b>. POPIA applies. Authority: Information Regulator, ${link('inforegulator.org.za')}.`, 'Età minima: <b>18 anni</b>. Resta valido il Consumer Protection Act.', 'Minimum age: <b>18</b>. The Consumer Protection Act remains valid.'],
    ['NG', `Età minima: <b>18 anni</b>. Si applica il Nigeria Data Protection Act 2023. Autorità: ${link('ndpc.gov.ng')}.`, `Minimum age: <b>18</b>. The Nigeria Data Protection Act 2023 applies. Authority: ${link('ndpc.gov.ng')}.`, 'Età minima: <b>18 anni</b>.', 'Minimum age: <b>18</b>.'],
    ['KE', `Età minima: <b>18 anni</b>. Si applica il Data Protection Act 2019. Autorità: ${link('www.odpc.go.ke')}.`, `Minimum age: <b>18</b>. The Data Protection Act 2019 applies. Authority: ${link('www.odpc.go.ke')}.`, 'Età minima: <b>18 anni</b>.', 'Minimum age: <b>18</b>.'],
    ['AU', `Si applica il Privacy Act 1988. Autorità: ${link('www.oaic.gov.au')}.`, `The Privacy Act 1988 applies. Authority: ${link('www.oaic.gov.au')}.`, `Sotto i 16 anni non è possibile avere un account. Restano valide le garanzie dell’Australian Consumer Law. Bullismo e contenuti dannosi si possono segnalare anche a ${link('www.esafety.gov.au')}.`, `Under-16s cannot have an account. The guarantees of the Australian Consumer Law remain valid. Bullying and harmful content can also be reported to ${link('www.esafety.gov.au')}.`],
    ['NZ', `Si applica il Privacy Act 2020. Autorità: ${link('www.privacy.org.nz')}.`, `The Privacy Act 2020 applies. Authority: ${link('www.privacy.org.nz')}.`],
    ['AR', `Si applica la Ley 25.326. Autorità: AAIP, ${link('www.argentina.gob.ar/aaip')}.`, `Law 25,326 applies. Authority: AAIP, ${link('www.argentina.gob.ar/aaip')}.`],
    ['CO', `Si applica la Ley 1581 de 2012. Autorità: ${link('www.sic.gov.co')}. Se sei minorenne, chiedi a un genitore di autorizzare l’uso dei tuoi dati.`, `Law 1581 of 2012 applies. Authority: ${link('www.sic.gov.co')}. If you are a minor, ask a parent to authorise the use of your data.`],
    ['CL', 'Si applica la legge cilena sulla protezione dei dati (Ley 19.628, modificata dalla Ley 21.719).', 'Chilean data protection law applies (Law 19,628, amended by Law 21,719).'],
    ['MX', 'Si applica la legge federale sulla protezione dei dati in possesso di privati: puoi esercitare i diritti di accesso, rettifica, cancellazione e opposizione (ARCO).', 'The federal law on personal data held by private parties applies: you can exercise your rights of access, rectification, cancellation and objection (ARCO).'],
    ['PE', 'Si applica la Ley 29733 sulla protezione dei dati personali.', 'Law 29733 on personal data protection applies.'],
    ['UY', 'Si applica la Ley 18.331 sulla protezione dei dati personali.', 'Law 18,331 on personal data protection applies.'],
    ['ID', 'Si applica la legge 27/2022 sulla protezione dei dati personali. Se sei minorenne serve il consenso di un genitore.', 'Law 27 of 2022 on personal data protection applies. If you are a minor, a parent’s consent is required.'],
    ['MY', 'Si applica il Personal Data Protection Act 2010. Può essere necessaria la verifica dell’età con un documento.', 'The Personal Data Protection Act 2010 applies. Age verification with an official document may be required.'],
    ['PH', `Si applica il Data Privacy Act of 2012. Autorità: ${link('privacy.gov.ph')}.`, `The Data Privacy Act of 2012 applies. Authority: ${link('privacy.gov.ph')}.`],
    ['JP', `Si applica la legge sulla protezione delle informazioni personali (APPI). Autorità: ${link('www.ppc.go.jp')}.`, `The Act on the Protection of Personal Information (APPI) applies. Authority: ${link('www.ppc.go.jp')}.`],
    ['KR', `Si applica il Personal Information Protection Act. Autorità: ${link('www.pipc.go.kr')}.`, `The Personal Information Protection Act applies. Authority: ${link('www.pipc.go.kr')}.`],
    ['TR', `Si applica la legge 6698 (KVKK). Autorità: ${link('www.kvkk.gov.tr')}.`, `Law No. 6698 (KVKK) applies. Authority: ${link('www.kvkk.gov.tr')}.`]
  ];
  const TEXT = {
    it:{title:'Regole per il Paese scelto', none:'Scegli il tuo Paese in alto per vedere le regole aggiuntive.', label:'Paese', choose:'Scegli il Paese',
      privacy:'Ti garantiamo i diritti descritti sopra. Se la legge del tuo Paese ti dà diritti ulteriori, valgono anche quelli: scrivi a info@thestadium.live.',
      terms:'Restano validi i diritti obbligatori dei consumatori previsti dalla legge del tuo Paese. Non usare STADIUM se la legge del Paese in cui ti trovi non lo permette alla tua età.'},
    en:{title:'Rules for the selected country', none:'Choose your country above to see additional rules.', label:'Country', choose:'Choose your country',
      privacy:'You have the rights described above. If your country’s law gives you further rights, those apply too: write to info@thestadium.live.',
      terms:'The mandatory consumer rights under your country’s law remain valid. Do not use STADIUM if the law where you are does not allow it at your age.'}
  };
  const query = new URLSearchParams(location.search);
  const stored = () => { try { return localStorage.getItem('stadium_language'); } catch { return null; } };
  const lang = document.getElementById('lang');
  const country = document.getElementById('country');
  const kind = document.body.dataset.page;
  const wanted = query.get('lang') || stored() || navigator.language.slice(0, 2);
  lang.value = wanted === 'it' ? 'it' : 'en';
  let code = (query.get('paese') || navigator.language.split('-')[1] || '').toUpperCase();

  function show(){
    const text = TEXT[lang.value];
    document.documentElement.lang = lang.value;
    document.querySelectorAll('article').forEach(article => article.hidden = article.lang !== lang.value);
    document.getElementById('countryLabel').firstChild.data = text.label;
    country.innerHTML = countryOptions(text.choose, lang.value);
    country.value = code;
    code = country.value;
    const rule = RULES.find(([codes]) => code && codes.split(' ').includes(code));
    const extra = rule?.[(kind === 'privacy' ? 1 : 3) + (lang.value === 'en' ? 1 : 0)];
    document.querySelector(`article[lang=${lang.value}] .local`).innerHTML =
      `<h2>${text.title}${code ? ': ' + countryName(code, lang.value) : ''}</h2>${code ? (extra ? `<p>${extra}</p>` : '') + `<p>${text[kind]}</p>` : `<p>${text.none}</p>`}`;
  }
  lang.onchange = show;
  country.onchange = () => { code = country.value; show(); };
  document.querySelectorAll('a[href="privacy.html"]').forEach(a => a.addEventListener('click', event => {
    event.preventDefault();
    location.href = `privacy.html?lang=${lang.value}&paese=${code}`;
  }));
  show();
})();

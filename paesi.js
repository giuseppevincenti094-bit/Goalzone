// Paesi in codice ISO. I nomi li fornisce il browser nella lingua scelta.
(() => {
  const CODES = ('AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ '
    + 'DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU '
    + 'MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY '
    + 'TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN XK YE ZM ZW').split(' ');
  const names = {};
  const language = () => { try { return localStorage.getItem('stadium_language') || 'it'; } catch { return 'it'; } };
  globalThis.countryName = function(code, lang = language()){
    if(!/^[A-Z]{2}$/.test(code || '')) return code || '';
    try { return (names[lang] ??= new Intl.DisplayNames([lang], {type:'region'})).of(code) || code; } catch { return code; }
  };
  // «Milano, IT» diventa «Milano, Italia».
  globalThis.placeName = text => (text || '').replace(/(^|, )([A-Z]{2})$/, (all, comma, code) => comma + countryName(code));
  globalThis.countryOptions = function(empty, lang = language()){
    return `<option value="">${empty}</option>` + CODES.map(code => [code, countryName(code, lang)])
      .sort((a, b) => a[1].localeCompare(b[1], lang)).map(([code, name]) => `<option value="${code}">${name}</option>`).join('');
  };
  globalThis.countryNames = () => CODES.map(code => countryName(code));
})();

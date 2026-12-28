# Deploy su Vercel

`vercel.json` contiene già le impostazioni di build: `node scripts/build.mjs` copia in `dist/` solo i file dell'app. Non servono dipendenze.

## Prima del deploy

Applica la migrazione al progetto Supabase che userai (vedi [SUPABASE_SETUP.md](SUPABASE_SETUP.md)). Senza le tabelle, registrazione, profili e post non funzionano.

## 1. Importare il repository

In Vercel scegli **Add New > Project**, importa il repository dell'app e lascia le impostazioni proposte. Il branch `main` va in Production, gli altri branch in Preview.

## 2. Variabili d'ambiente

L'app **non** legge variabili `VITE_*`. La build legge queste due, da impostare insieme:

| Variabile | Valore |
|---|---|
| `SUPABASE_URL` | `https://<ref-del-progetto>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | chiave `sb_publishable_…` |

Usa il progetto di sviluppo per **Preview** e quello definitivo per **Production**. Se mancano entrambe, la build usa i valori di `supabase-config.js`; se ne manca una, si ferma con un errore. Dopo averle cambiate serve un nuovo deploy.

## 3. Collegare il dominio

Copia il dominio assegnato da Vercel e impostalo in Supabase come Site URL e redirect (vedi [SUPABASE_SETUP.md](SUPABASE_SETUP.md#2-autenticazione)). Usa solo il dominio mostrato in Vercel, senza darlo per scontato.

## 4. Verifica

Con un account di prova, sull'ambiente Preview: registrazione, email di conferma, accesso, pubblicazione di un post con foto, uscita. `test-supabase.html` non viene pubblicata.

## Controllo anti-robot (Cloudflare Turnstile)

Spento finché manca la chiave. L'ordine conta: attivandolo prima in Supabase nessuno riuscirebbe più ad accedere.

1. Su Cloudflare crea un widget Turnstile in modalità *Managed* per `thestadium.live`.
2. In Vercel imposta `TURNSTILE_SITE_KEY` (chiave pubblica) e pubblica di nuovo il sito.
3. In Supabase, **Authentication > Attack Protection**, attiva il CAPTCHA, scegli Turnstile e incolla la chiave segreta. Non metterla mai in Vercel o nel repository.

Prima di attivarlo aggiungi Cloudflare ai fornitori in `privacy.html`.

## Regole di sicurezza del browser

Sono in `vercel.json` (`headers`). Un nuovo servizio esterno, come AdSense, va aggiunto alla `Content-Security-Policy`, altrimenti viene bloccato.

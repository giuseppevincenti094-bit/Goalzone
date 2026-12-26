# Deploy su Vercel

`vercel.json` contiene già le impostazioni di build: `node scripts/build.mjs` copia in `dist/` solo i file dell'app. Non servono dipendenze.

## Prima del deploy

Applica la migrazione al progetto Supabase che userai (vedi [SUPABASE_SETUP.md](SUPABASE_SETUP.md)). Senza le tabelle, registrazione, profili e post non funzionano.

## 1. Importare il repository

In Vercel scegli **Add New > Project**, importa `giuseppevincenti094-bit/Goalzone` e lascia le impostazioni proposte. Il branch `main` va in Production, gli altri branch in Preview.

## 2. Variabili d'ambiente

L'app **non** legge variabili `VITE_*`. La build legge queste due, da impostare insieme:

| Variabile | Valore |
|---|---|
| `SUPABASE_URL` | `https://<ref-del-progetto>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | chiave `sb_publishable_…` |

Usa il progetto di sviluppo per **Preview** e quello definitivo per **Production**. Se mancano entrambe, la build usa i valori di `supabase-config.js`; se ne manca una, si ferma con un errore. Dopo averle cambiate serve un nuovo deploy.

## 3. Collegare il dominio

Copia il dominio assegnato da Vercel e impostalo in Supabase come Site URL e redirect (vedi [SUPABASE_SETUP.md](SUPABASE_SETUP.md#2-autenticazione)). Non dare per scontato `goalzone.vercel.app`: appartiene a un'altra app.

## 4. Verifica

Con un account di prova, sull'ambiente Preview: registrazione, email di conferma, accesso, pubblicazione di un post con foto, uscita. `test-supabase.html` non viene pubblicata.

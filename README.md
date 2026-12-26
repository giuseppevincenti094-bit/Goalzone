# The Stadium

Prototipo web **STADIUM** per tornei e competizioni sportive.

## Avvio locale

```bash
npm run dev
```

Apri `http://localhost:3000` nel browser (serve Python 3). L'app usa il progetto Supabase indicato in `supabase-config.js`: finché la migrazione non è applicata, registrazione, profili e post non funzionano. Vedi [SUPABASE_SETUP.md](SUPABASE_SETUP.md) e [DEPLOY_VERCEL.md](DEPLOY_VERCEL.md).

Nella sezione «I tuoi tornei», scegli uno sport per visualizzare l'arena 3D stilizzata e la formazione con divise dedicate. Per spostare i giocatori nel calcio, «Modifica squadra» attiva la vista tattica.

All'accesso lo sfondo illustrato riprende lo sport scelto durante la registrazione. Scegliendo un altro sport nei tornei, lo sfondo cambia per la sessione senza modificare la preferenza salvata; al prossimo accesso viene ripristinata. Gli account precedenti senza uno sport riconosciuto mostrano uno sfondo neutro.

Account, profili, foto profilo, storie di 24 ore, post (foto e video inclusi), Mi piace e commenti ai post sono salvati su Supabase. Si accede con l'email. I post sono visibili agli altri utenti registrati solo se il profilo dell'autore è pubblico. I post salvati nel browser dalle versioni precedenti non vengono importati.

La ricerca trova gli utenti con profilo pubblico; tornei e notifiche sono dimostrativi. I messaggi diretti sono reali. Lingua e banner restano salvati nel singolo browser, e i commenti sulla clip dimostrativa durano solo per la sessione. Gli STADIUM Points richiedono un server che non è in questo repository.

La condivisione invia il contenuto tramite il menu del dispositivo, quando supportato; altrimenti è possibile copiare il testo e scaricare gli allegati. Non esiste un link pubblico al post.

## Test

```bash
npm install
npm test
```

I test delle policy usano un Postgres in memoria e non contattano Supabase. Il test d'integrazione viene saltato se mancano le variabili `SUPABASE_TEST_*` (vedi `.env.example`).

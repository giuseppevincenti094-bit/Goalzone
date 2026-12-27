# Configurazione Supabase

L'app è statica e parla con Supabase dal browser con la sola chiave pubblicabile. I dati sono protetti dalle policy RLS. Non inserire mai nel repository, in Vercel o nel frontend una chiave `sb_secret_…` o `service_role`.

## File

| File | Contenuto |
|---|---|
| `supabase-config.js` | URL e chiave pubblicabile del progetto usato dall'app |
| `supabase-api.js` | Accesso, profili, post e file |
| `supabase/migrations/` | Tabelle, funzioni, policy e bucket |
| `supabase/config.toml` | Solo per lo stack locale (`supabase start`) |
| `test-supabase.html` | Diagnostica in sola lettura, non pubblicata su Vercel |

## 1. Applicare la migrazione

Applicala prima a un progetto di sviluppo e solo dopo i test a quello di produzione:

```bash
npx supabase login
npx supabase link --project-ref <ref-del-progetto>
npx supabase db push --dry-run
npx supabase db push
```

Controlla sempre il `project-ref` prima di `db push`. Non usare `supabase config push`: applicherebbe al progetto remoto gli indirizzi locali di `config.toml`.

La migrazione crea:

| Oggetto | Lettura | Scrittura |
|---|---|---|
| `profiles` (solo i dati che l'utente sceglie di mostrare) | proprietario; utenti registrati se il profilo è pubblico | proprietario |
| `profile_private` (dati completi e scelte di visibilità) | solo proprietario | proprietario |
| `posts`, `post_attachments` | autore; utenti registrati se il profilo dell'autore è pubblico | autore |
| `post_likes`, `post_comments` | chi può vedere il post | a proprio nome, sui post visibili |
| `stories` | autore; utenti registrati per 24 ore se il profilo dell'autore è pubblico | autore |
| `messages` | mittente e destinatario | verso chi accetta messaggi, mai tra maggiorenni e minorenni, massimo 20 al minuto |
| `follows` | le proprie relazioni (degli altri solo i numeri) | verso profili pubblici |
| `live_streams` | autore; utenti registrati se attiva e di un profilo pubblico | autore maggiorenne |
| `tournaments`, `tournament_teams`, `tournament_matches` | utenti registrati | organizzatore maggiorenne e amministratori; torneo concluso bloccato finché non si riapre o rinnova |
| `tournament_admins` | utenti registrati | l'organizzatore con `add_tournament_admin()`, al massimo 2 oltre a lui |
| `tournament_requests` | la propria; gli amministratori con `join_requests()` | `request_join()`; risposta con `answer_request()` |
| `tournament_players` | utenti registrati | solo dopo l'accettazione; ruolo (giocatore, allenatore, dirigente, arbitro) e delega alle dirette (`set_streamer()`) decisi dagli amministratori |
| `match_lives` | utenti registrati (non chi l'ha aggiunta) | amministratori e delegati maggiorenni con `set_match_live()`, confermando i permessi |
| `result_reports` | l'arbitro che l'ha inviata e gli amministratori del torneo | `report_result()`, solo arbitri; decide The Stadium con `resolve_result()`, poi il risultato è bloccato (`verified`) |
| `live_gifts` | i propri; totali da `tournament_gifts()` | `give_gift()`: uno per utente a diretta in corso, senza valore; restano dopo il rinnovo |
| `tournament_seasons` | utenti registrati | `renew_tournament()`: edizioni concluse, senza dati personali |
| `match_votes` | solo il proprio voto; totali da `mvp_votes()` | solo tramite `vote_mvp()` |
| `notifications` | destinatario | create dal database; il destinatario le segna lette o le elimina |
| `venues` | utenti registrati, solo tramite `list_venues()` | proposta di un utente (5 al giorno); eliminazione degli amministratori |
| `cups` | nessuno; totali da `cup_totals()` e `list_venues()` | solo tramite `give_cup()`: 3 al giorno (post, utenti, campi, tornei), a mezzanotte nel fuso dell'utente, non cumulabili |
| `cup_zones` | nessuno | solo tramite `set_time_zone()`, un cambio ogni 24 ore |
| `country_rules` | tutti | dashboard: età minima diversa da 16 e chiusura delle iscrizioni (`is_open = false`) per Paese |
| `post_views` | solo l'utente a cui si riferisce | `mark_seen()`; chi si oppone alla personalizzazione: `profile_private.personal_feed = false` dalla dashboard |
| funzioni `for_you()`, `suggest_people()` | post e persone consigliati | nessuna |
| `reports` | solo amministratori con `list_reports()` | `report_content()`; decisione con `resolve_report()` |
| `suspensions` | il proprio stato | solo amministratori con `resolve_report()` e `lift_suspension()` |
| `hidden_content` | nessuno | database: contenuti nascosti in attesa di controllo |
| funzioni `delete_account()`, `my_other_data()` | copia dei propri dati | elimina il proprio account, solo entro 10 minuti dall'inserimento della password |
| `activity_days`, `app_admins` | nessuno; totali da `site_stats()` solo per gli amministratori | `record_visit()`; amministratori solo dalla dashboard |
| `user_blocks` | chi ha bloccato | chi blocca |
| bucket privato `post-media` (50 MB per file) | proprietario del file e chi può vedere il post, la storia o la foto profilo | nella propria cartella |

Chi non ha fatto l'accesso non legge né scrive alcuna tabella: può solo verificare se uno username è libero. Il profilo viene creato da un trigger alla registrazione.

## 2. Autenticazione

Nella dashboard, sezione **Authentication**:

1. Provider **Email** attivo, con **Confirm email** attivo e password di almeno 8 caratteri.
2. **URL Configuration > Site URL**: il dominio Vercel effettivo, per esempio `https://<dominio-effettivo>/`.
3. **Redirect URLs**: `https://<dominio-effettivo>/**` e, nel progetto di sviluppo, `http://localhost:3000/**`.

Il dominio effettivo si legge in Vercel dopo il primo deploy. Non darlo per scontato dal nome del progetto.

Il servizio email incluso in Supabase serve solo per le prove. Per inviare le conferme a utenti reali configura un server SMTP.

## 3. Test

`npm test` verifica le policy in locale. Per provare un progetto di **sviluppo** reale, crea due utenti fittizi già confermati con la stessa password e imposta le variabili `SUPABASE_TEST_*` elencate in `.env.example` nell'ambiente della shell (i file `.env` non vengono letti). Il test rifiuta il progetto indicato in `supabase-config.js`.

# 🚀 Setup Supabase - Goalzone

Supabase è stato collegato correttamente al tuo progetto Goalzone!

## ✅ File Creati

1. **`supabase-config.js`** - Configurazione e funzioni API per Supabase
2. **`package.json`** - Dipendenze del progetto
3. **`.env.local`** - Variabili d'ambiente (credenziali Supabase)
4. **`test-supabase.html`** - Pagina di test per verificare la connessione

## 🔗 Cosa è stato collegato

### 🔐 Autenticazione
- ✅ Registrazione utenti (`signUp`)
- ✅ Login (`signIn`)
- ✅ Logout (`signOut`)
- ✅ Verifica utente corrente (`getCurrentUser`)

### 📊 Database
- ✅ Lettura dati (`readData`)
- ✅ Inserimento dati (`insertData`)
- ✅ Aggiornamento dati (`updateData`)
- ✅ Eliminazione dati (`deleteData`)

### 📁 Storage
- ✅ Caricamento file (`uploadFile`)
- ✅ Download file (`downloadFile`)
- ✅ Eliminazione file (`deleteFile`)
- ✅ URL pubblico (`getPublicUrl`)

---

## 🧪 Come Testare

1. **Apri il file di test:**
   ```bash
   cd /workspaces/Goalzone
   npm run dev
   ```
   Poi visita: `http://localhost:3000/test-supabase.html`

2. **Nel browser, clicca i pulsanti per testare:**
   - ✅ Connessione Supabase
   - ✅ Registrazione
   - ✅ Database
   - ✅ Utente Loggato

---

## 📚 Come Usare nelle tue Pagine

### Registrazione
```javascript
const result = await window.supabaseApi.signUp(
  'user@example.com',
  'Password123',
  { firstName: 'Mario', lastName: 'Rossi' }
);

if (result.success) {
  console.log('✅ Registrato:', result.data.user);
} else {
  console.log('❌ Errore:', result.error);
}
```

### Login
```javascript
const result = await window.supabaseApi.signIn(
  'user@example.com',
  'Password123'
);

if (result.success) {
  console.log('✅ Loggato');
} else {
  console.log('❌ Errore:', result.error);
}
```

### Leggere dal Database
```javascript
const result = await window.supabaseApi.readData('tournaments', {
  limit: 10,
  order: { column: 'created_at', ascending: false }
});

if (result.success) {
  console.log('Tornei:', result.data);
}
```

### Inserire nel Database
```javascript
const result = await window.supabaseApi.insertData('tournaments', {
  name: 'Torneo Calcio 2025',
  sport: 'calcio',
  description: 'Grande evento sportivo'
});

if (result.success) {
  console.log('Torneo creato:', result.data);
}
```

### Aggiornare Profilo
```javascript
const user = await window.supabaseApi.getCurrentUser();

const result = await window.supabaseApi.updateUserProfile(user.id, {
  firstName: 'Giuseppe',
  lastName: 'Vincenti',
  sport: 'calcio'
});
```

### Caricare File
```javascript
const file = document.getElementById('fileInput').files[0];

const result = await window.supabaseApi.uploadFile(
  'avatars',
  `${user.id}/profile.jpg`,
  file
);

if (result.success) {
  const publicUrl = window.supabaseApi.getPublicUrl('avatars', `${user.id}/profile.jpg`);
  console.log('Avatar URL:', publicUrl);
}
```

---

## 🔑 Credenziali Salvate

**URL Supabase:** `https://twfvwvfwcykyqlsaleyc.supabase.co`

**Anon Key:** Salvata in `.env.local` (non condividere!)

---

## ⚠️ Prossimi Passi

1. **Crea le tabelle in Supabase:**
   - `profiles` - Dati utente
   - `tournaments` - Tornei
   - `teams` - Squadre
   - `posts` - Post/Feed
   - `ecc.`

2. **Crea i buckets di storage:**
   - `avatars` - Foto profilo
   - `tournament-photos` - Foto tornei
   - `ecc.`

3. **Integra nel tuo HTML:**
   - Aggiungi le funzioni Supabase nei tuoi form
   - Collega i dati del database alla UI

4. **Rigenera le credenziali:**
   - Va a Supabase > Project Settings > API > Regenerate
   - Aggiorna `.env.local`

---

## 🆘 Troubleshooting

**Errore: "Supabase is not defined"**
- Assicurati che il CDN Supabase sia caricato prima di `supabase-config.js`

**Errore di autenticazione**
- Verifica che le credenziali in `.env.local` siano corrette
- Controlla in Supabase > Authentication > Policies

**Tabelle non trovate**
- Crea le tabelle in Supabase > SQL Editor
- Assicurati di avere i permessi di accesso

---

## 📞 Help

Tutti i dettagli dell'API sono in `supabase-config.js`. Leggi i commenti per capire ogni funzione!

Buon lavoro! 🚀

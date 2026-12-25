# 🚀 Deploy su Vercel - Guida Completa

Goalzone è pronto per il deploy su Vercel! Segui questi step:

---

## Step 1: Crea un Account Vercel (se non lo hai)

1. Vai su https://vercel.com
2. Clicca "Sign Up"
3. Connettiti con GitHub
4. Autorizza Vercel ad accedere ai tuoi repository

---

## Step 2: Importa il Progetto

1. Vai su https://vercel.com/dashboard
2. Clicca "New Project"
3. Seleziona "Import Git Repository"
4. Cerca e seleziona `giuseppevincenti094-bit/Goalzone`
5. Clicca "Import"

---

## Step 3: Configura le Variabili d'Ambiente

**IMPORTANTE:** Aggiungi le credenziali Supabase:

Nella schermata "Environment Variables" di Vercel:

```
VITE_SUPABASE_URL=https://twfvwvfwcykyqlsaleyc.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_ggZShr3HkFhUZTNivcn8_A_QYO4w5P7
```

**OU** se preferisci usare variabili non prefixate con VITE_:

Modifica `supabase-config.js` per leggere da process.env, oppure:

```
SUPABASE_URL=https://twfvwvfwcykyqlsaleyc.supabase.co
SUPABASE_ANON_KEY=sb_publishable_ggZShr3HkFhUZTNivcn8_A_QYO4w5P7
```

---

## Step 4: Deployment

1. Clicca "Deploy"
2. Aspetta che Vercel finisca (circa 1-2 minuti)
3. Riceverai un URL come: `https://goalzone.vercel.app`

---

## Step 5: Verifica il Deploy

Una volta deployato:

1. Vai su `https://your-domain.vercel.app/test-supabase.html`
2. Clicca i pulsanti di test
3. Verifica che la connessione a Supabase funzioni

---

## 🔄 Deploy Automatici

Ogni volta che fai un push a GitHub:

```bash
git add .
git commit -m "Aggiornamenti"
git push origin main
```

Vercel automaticamente:
- Detecta i cambiamenti
- Ricompila il progetto
- Deploy la nuova versione
- Ti invia una notifica

---

## 🔧 Configurazioni Consigliate

### Framework Preset
- Lascia come "Other" (è un sito statico)

### Build Command
- Lascia vuoto (non serve compilazione)

### Output Directory
- Lascia vuoto (tutto è nella root)

### Install Command
- Lascia vuoto (non serve npm install)

---

## 🆘 Troubleshooting

**Errore: "Cannot find module '@supabase/supabase-js'"**
- Aggiungi `node_modules` al `.env.local` come build output
- Oppure, cambia il file per usare il CDN direttamente

**Errore: "VITE_SUPABASE_URL is undefined"**
- Controlla che le variabili d'ambiente siano impostate in Vercel
- Riavvia il deploy dopo aver aggiunto le variabili

**Errore: "Cannot POST /api/..."**
- Normale! Goalzone è un frontend statico, non ha API server
- I dati vanno direttamente a Supabase

---

## 📱 URL Finale

Una volta deployato, il tuo progetto sarà disponibile a:

**https://goalzone.vercel.app** (o il tuo custom domain)

---

## 🎁 Bonus: Custom Domain

Se vuoi aggiungere un dominio personalizzato:

1. Vai su Vercel Project Settings
2. Clicca "Domains"
3. Aggiungi il tuo dominio
4. Configura i DNS sul tuo provider

---

**Sei pronto? Vai su https://vercel.com e fai il deploy!** 🚀

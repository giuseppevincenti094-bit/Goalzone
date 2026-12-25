# Goalzone

Prototipo web **STADIUM** per tornei e competizioni sportive.

## Avvio locale

```bash
python3 -m http.server 4173
```

Apri `http://localhost:4173` nel browser.

Nella sezione «I tuoi tornei», scegli uno sport per visualizzare l'arena 3D stilizzata e la formazione con divise dedicate. Per spostare i giocatori nel calcio, «Modifica squadra» attiva la vista tattica.

All'accesso lo sfondo illustrato riprende lo sport scelto durante la registrazione. Scegliendo un altro sport nei tornei, lo sfondo cambia per la sessione senza modificare la preferenza salvata; al prossimo accesso viene ripristinata. Gli account precedenti senza uno sport riconosciuto mostrano uno sfondo neutro.

I post (foto e video inclusi) e i relativi commenti sono salvati localmente nel browser e non sono condivisi online. Lo spazio disponibile è limitato dal browser. I commenti sulla clip dimostrativa durano solo per la sessione. La condivisione invia il contenuto tramite il menu del dispositivo, quando supportato; altrimenti è possibile copiare il testo e scaricare gli allegati. Non esiste un link pubblico al post.

## Test

```bash
node --test tests/*.test.js
```

-- I primi 20 post delle 10 pagine, firmati dal primo amministratore. Da eseguire una volta sola.
insert into public.posts (author_id, text, lang, page, official_id, created_at)
select (select a.user_id from public.app_admins a order by a.user_id limit 1), v.text, 'it', 'wall', p.id, now() - v.n * interval '1 second'
from (values
  (0, 'calcio', E'A 5, a 7 o a 11?\nA 5 tocchi di più la palla, a 11 corri di più. Tu quale preferisci? Scrivilo nei commenti!'),
  (1, 'basket', E'Il campetto del cuore\nUn canestro, un pallone e gli amici. Qual è il campetto più bello della tua città? Dicci dove si trova!'),
  (2, 'tornei', E'Crea il tuo torneo gratis\nApri la pagina Tornei, premi «Crea torneo», scegli lo sport e aggiungi le squadre. Poi pubblica partite, risultati, foto e video. Servono 18 anni.'),
  (3, 'pallavolo', E'Palestra o spiaggia?\nIn palestra si gioca in sei, sulla sabbia in due. Tu dove ti diverti di più?'),
  (4, 'foto', E'La foto della settimana\nPubblica nel tuo profilo la tua foto di sport più bella. Ogni settimana ne scegliamo una e, se sei d’accordo, la mostriamo qui.'),
  (5, 'padel', E'Padel: tre regole per iniziare\nSi gioca in quattro. Il servizio si fa dal basso, dopo un rimbalzo. La palla può toccare il vetro, ma prima deve rimbalzare a terra.'),
  (6, 'campi', E'Gestisci un campo sportivo?\nFallo conoscere qui: pubblica gratis i tuoi tornei e scrivici a info@thestadium.live. Cerchiamo i primi campi in tutto il mondo.'),
  (7, 'tennis', E'15, 30, 40: lo sapevi?\nI punti del tennis si contano 15, 30, 40 e poi gioco. Sul 40 pari servono due punti di fila per vincere il gioco.'),
  (8, 'allenamento', E'Prima di giocare, scaldati\nComincia con qualche minuto di corsa leggera, passi laterali, giri di braccia e poi brevi scatti. Se senti dolore, fermati.'),
  (9, 'cricket', E'Il cricket in poche parole\nDue squadre da undici. Una batte e prova a fare più punti possibile, l’altra lancia e cerca di eliminare i battitori. Poi si scambiano i ruoli.'),
  (10, 'calcio', E'Il ruolo più difficile\nPortiere, difensore, centrocampista o attaccante: secondo te qual è il ruolo più difficile, e perché?'),
  (11, 'padel', E'Cerchi il quarto?\nScrivi la tua città e il tuo livello: magari trovi qui i compagni per la prossima partita.'),
  (12, 'tornei', E'Hai già un torneo?\nPortalo su The Stadium: calendario, classifica e risultati in un solo posto. Raccontaci nei commenti che torneo organizzi.'),
  (13, 'basket', E'3 contro 3\nMezzo campo, un solo canestro e ritmo altissimo. Nelle regole ufficiali si gioca 10 minuti, ma vince subito chi arriva a 21 punti.'),
  (14, 'tennis', E'Terra, erba o cemento?\nSulla terra la palla rallenta, sull’erba scivola via, sul cemento è una via di mezzo. Qual è la tua superficie preferita?'),
  (15, 'campi', E'Il tuo campo preferito\nScrivi il nome e la città del campo dove giochi più volentieri: così lo scoprono anche gli altri.'),
  (16, 'pallavolo', E'Tre tocchi, non di più\nIn palestra ogni squadra può toccare la palla al massimo tre volte prima di mandarla di là. Il tocco del muro non conta.'),
  (17, 'cricket', E'Dove giochi a cricket?\nParchi, cortili o campi veri: raccontaci dove giochi e con chi. Se non hai mai provato, chiedi qui!'),
  (18, 'allenamento', E'Bere quando fai sport\nTieni l’acqua a portata di mano e bevi a piccoli sorsi prima, durante e dopo. Con il caldo fai più pause.'),
  (19, 'foto', E'Prima di pubblicare una foto\nChiedi il permesso alle persone che si riconoscono. Per i minorenni serve il consenso dei genitori. È una questione di rispetto.')
) v (n, slug, text) join public.official_pages p on p.slug = v.slug
where not exists (select 1 from public.posts x where x.official_id is not null);

// italiano | english | español | português. {0} e {1} sono parti variabili.
// Le frasi mancanti restano in italiano. Il pannello degli amministratori è solo in italiano.
(() => {
  const texts = `
Nuovi amici|New friends|Nuevos amigos|Novos amigos
👥 Nuovi amici|👥 New friends|👥 Nuevos amigos|👥 Novos amigos
← Torna ai post|← Back to posts|← Volver a las publicaciones|← Voltar às publicações
Vogliono seguirti|They want to follow you|Quieren seguirte|Querem seguir você
Persone che non conosci ancora|People you don’t know yet|Personas que aún no conoces|Pessoas que você ainda não conhece
Conosci già tutti! Torna più tardi: qui compaiono i nuovi iscritti.|You already know everyone! Come back later: new members appear here.|¡Ya conoces a todos! Vuelve más tarde: aquí aparecen los nuevos miembros.|Você já conhece todo mundo! Volte mais tarde: os novos membros aparecem aqui.
➕ Invia richiesta|➕ Send request|➕ Enviar solicitud|➕ Enviar pedido
Richiesta inviata|Request sent|Solicitud enviada|Pedido enviado
Ritira la richiesta|Withdraw request|Retirar la solicitud|Retirar o pedido
Ritirare la richiesta?|Withdraw the request?|¿Retirar la solicitud?|Retirar o pedido?
Hai troppe richieste in attesa. Riprova più tardi.|You have too many pending requests. Try again later.|Tienes demasiadas solicitudes pendientes. Inténtalo más tarde.|Você tem pedidos demais em espera. Tente mais tarde.
Impossibile caricare le richieste.|Could not load requests.|No se pudieron cargar las solicitudes.|Não foi possível carregar os pedidos.
Impossibile caricare le persone.|Could not load people.|No se pudieron cargar las personas.|Não foi possível carregar as pessoas.
vuole seguirti: accetta o rifiuta|wants to follow you: accept or decline|quiere seguirte: acepta o rechaza|quer seguir você: aceite ou recuse
ha accettato la tua richiesta: ora vedi i suoi post|accepted your request: you can now see their posts|ha aceptado tu solicitud: ya ves sus publicaciones|aceitou seu pedido: agora você vê as publicações
Rimuovere questa persona dai tuoi follower? Non riceverà un avviso.|Remove this person from your followers? They won’t be notified.|¿Eliminar a esta persona de tus seguidores? No recibirá ningún aviso.|Remover esta pessoa dos seus seguidores? Ela não será avisada.
Follower rimosso|Follower removed|Seguidor eliminado|Seguidor removido
Per seguire di nuovo questo profilo privato dovrai inviare un’altra richiesta. Continuare?|To follow this private profile again you’ll need to send another request. Continue?|Para volver a seguir este perfil privado tendrás que enviar otra solicitud. ¿Continuar?|Para seguir este perfil privado de novo você terá que enviar outro pedido. Continuar?
Questo profilo non è disponibile.|This profile is not available.|Este perfil no está disponible.|Este perfil não está disponível.
Questo profilo è privato|This profile is private|Este perfil es privado|Este perfil é privado
Vedrai i suoi post quando accetterà la tua richiesta.|You’ll see their posts when they accept your request.|Verás sus publicaciones cuando acepte tu solicitud.|Você verá as publicações quando seu pedido for aceito.
Invia una richiesta: se ti accetta, vedrai i suoi post.|Send a request: if they accept, you’ll see their posts.|Envía una solicitud: si te acepta, verás sus publicaciones.|Envie um pedido: se for aceito, você verá as publicações.
Pubblico: tutti gli iscritti vedono i tuoi post|Public: all members see your posts|Público: todos los miembros ven tus publicaciones|Público: todos os membros veem suas publicações
Privato: vede i tuoi post solo chi accetti|Private: only people you accept see your posts|Privado: solo quien aceptes ve tus publicaciones|Privado: só quem você aceitar vê suas publicações
Username e foto profilo si vedono sempre. Scegli cos’altro mostrare:|Your username and profile photo are always visible. Choose what else to show:|El nombre de usuario y la foto de perfil siempre se ven. Elige qué más mostrar:|O nome de usuário e a foto do perfil sempre aparecem. Escolha o que mais mostrar:
Gli iscritti possono scriverti. Con il profilo privato, solo chi ti segue.|Members can message you. With a private profile, only your followers can.|Los miembros pueden escribirte. Con el perfil privado, solo quien te sigue.|Os membros podem escrever para você. Com o perfil privado, só quem segue você.
Tutti gli iscritti vedono i tuoi post e le tue storie. Se è spento li vede solo chi accetti; username e foto profilo restano visibili.|All members see your posts and stories. If off, only people you accept see them; your username and profile photo stay visible.|Todos los miembros ven tus publicaciones e historias. Si está desactivado, solo las ve quien aceptes; el nombre de usuario y la foto siguen visibles.|Todos os membros veem suas publicações e stories. Se estiver desligado, só quem você aceitar vê; o nome de usuário e a foto continuam visíveis.
Benvenuto in The Stadium|Welcome to The Stadium|Bienvenido a The Stadium|Bem-vindo ao The Stadium
Qui trovi tornei, atleti e una community di sportivi. Ti mostriamo come funziona in pochi passi.|Here you’ll find tournaments, athletes and a sports community. We’ll show you how it works in a few steps.|Aquí encuentras torneos, atletas y una comunidad de deportistas. Te mostramos cómo funciona en pocos pasos.|Aqui você encontra torneios, atletas e uma comunidade esportiva. Mostramos como funciona em poucos passos.
La tua pagina|Your page|Tu página|Sua página
Nel tuo profilo pubblichi quello che vuoi: nella Bacheca pensieri, foto e video; nella Galleria foto e video con descrizione, luogo e link.|Post whatever you like on your profile: thoughts, photos and videos on your Wall; photos and videos with a description, place and link in your Gallery.|En tu perfil publicas lo que quieras: en el Muro, ideas, fotos y vídeos; en la Galería, fotos y vídeos con descripción, lugar y enlace.|No seu perfil você publica o que quiser: no Mural, ideias, fotos e vídeos; na Galeria, fotos e vídeos com descrição, local e link.
Le coppe|Cups|Las copas|As taças
Ogni giorno hai 3 coppe per premiare post, utenti, campi e tornei che ti piacciono. A mezzanotte scadono e ne ricevi altre 3: usale tutte!|Every day you get 3 cups to reward the posts, users, venues and tournaments you like. They expire at midnight and you get 3 more: use them all!|Cada día tienes 3 copas para premiar las publicaciones, usuarios, campos y torneos que te gustan. A medianoche caducan y recibes otras 3: ¡úsalas todas!|Todo dia você tem 3 taças para premiar publicações, usuários, campos e torneios de que gosta. À meia-noite elas expiram e você recebe mais 3: use todas!
Le partite in diretta|Live matches|Partidos en directo|Partidas ao vivo
Nei tornei le partite si possono trasmettere in diretta con YouTube o Twitch. Possono farlo gli amministratori del torneo e le persone scelte da loro, dai 18 anni.|Tournament matches can be streamed live with YouTube or Twitch. Tournament admins and the people they choose can do it, from age 18.|Los partidos de los torneos se pueden transmitir en directo con YouTube o Twitch. Pueden hacerlo los administradores del torneo y las personas que elijan, desde los 18 años.|As partidas dos torneios podem ser transmitidas ao vivo pelo YouTube ou Twitch. Podem fazer isso os administradores do torneio e as pessoas escolhidas por eles, a partir de 18 anos.
I regali|Gifts|Los regalos|Os presentes
Mentre guardi una partita in diretta puoi fare un regalo al torneo: uno per ogni diretta. Coppe e regali sono gratuiti e senza valore in denaro.|While watching a live match you can give the tournament a gift: one per live. Cups and gifts are free and have no cash value.|Mientras ves un partido en directo puedes hacer un regalo al torneo: uno por directo. Copas y regalos son gratuitos y sin valor en dinero.|Enquanto assiste a uma partida ao vivo você pode dar um presente ao torneio: um por live. Taças e presentes são gratuitos e sem valor em dinheiro.
Salta|Skip|Saltar|Pular
Avanti|Next|Siguiente|Avançar
Inizia|Start|Empezar|Começar
Come funziona The Stadium|How The Stadium works|Cómo funciona The Stadium|Como funciona o The Stadium
Descrizione|Description|Descripción|Descrição
Rimuovi allegato|Remove attachment|Quitar adjunto|Remover anexo
Bacheca|Wall|Muro|Mural
Galleria|Gallery|Galería|Galeria
＋ Aggiungi|＋ Add|＋ Añadir|＋ Adicionar
＋ Foto o video|＋ Photo or video|＋ Foto o vídeo|＋ Foto ou vídeo
Aggiungi alla Galleria|Add to Gallery|Añadir a la Galería|Adicionar à Galeria
Modifica la pubblicazione|Edit post|Editar la publicación|Editar publicação
Da 1 a 10 foto o video. La prima è la copertina.|1 to 10 photos or videos. The first one is the cover.|De 1 a 10 fotos o vídeos. La primera es la portada.|De 1 a 10 fotos ou vídeos. A primeira é a capa.
Scrivi quello che vuoi…|Write whatever you like…|Escribe lo que quieras…|Escreva o que quiser…
Luogo (facoltativo)|Place (optional)|Lugar (opcional)|Local (opcional)
Link (facoltativo)|Link (optional)|Enlace (opcional)|Link (opcional)
Es. Stadio San Siro, Milano|E.g. San Siro Stadium, Milan|Ej. Estadio San Siro, Milán|Ex.: Estádio San Siro, Milão
www.esempio.it|www.example.com|www.ejemplo.com|www.exemplo.com
Non indicare casa tua o la tua scuola: il luogo lo vede chiunque veda il post.|Don’t enter your home or school: anyone who sees the post sees the place.|No indiques tu casa ni tu escuela: quien ve la publicación ve el lugar.|Não indique sua casa nem sua escola: quem vê a publicação vê o local.
La tua Galleria è vuota: aggiungi la prima foto o il primo video.|Your Gallery is empty: add your first photo or video.|Tu Galería está vacía: añade tu primera foto o vídeo.|Sua Galeria está vazia: adicione a primeira foto ou vídeo.
Non ha ancora aggiunto foto o video.|No photos or videos yet.|Aún no ha añadido fotos ni vídeos.|Ainda não adicionou fotos nem vídeos.
Apri il post|Open post|Abrir la publicación|Abrir publicação
Chiudere senza pubblicare?|Close without posting?|¿Cerrar sin publicar?|Fechar sem publicar?
Puoi aggiungere al massimo 10 foto o video|You can add up to 10 photos or videos|Puedes añadir como máximo 10 fotos o vídeos|Você pode adicionar no máximo 10 fotos ou vídeos
Aggiungi almeno una foto o un video|Add at least one photo or video|Añade al menos una foto o un vídeo|Adicione pelo menos uma foto ou vídeo
Il link non è valido: controlla l’indirizzo.|The link is not valid: check the address.|El enlace no es válido: revisa la dirección.|O link não é válido: verifique o endereço.
Pubblicato nella Galleria|Posted to Gallery|Publicado en la Galería|Publicado na Galeria
⚙️ Gestione|⚙️ Manage|⚙️ Gestión|⚙️ Gestão
Playoff|Playoffs|Playoffs|Playoffs
Albo d’oro|Hall of fame|Palmarés|Galeria de campeões
Sei amministratore|You are an admin|Eres administrador|Você é administrador
Vincitore|Winner|Ganador|Vencedor
Da definire|To be decided|Por definir|A definir
Finale|Final|Final|Final
Semifinali|Semi-finals|Semifinales|Semifinais
Quarti di finale|Quarter-finals|Cuartos de final|Quartas de final
Ottavi di finale|Round of 16|Octavos de final|Oitavas de final
Sedicesimi di finale|Round of 32|Dieciseisavos de final|Fase de 32
Playoff di esempio|Example playoffs|Playoffs de ejemplo|Playoffs de exemplo
Scontri diretti: chi vince passa il turno, chi perde è eliminato.|Knockout: the winner goes through, the loser is out.|Eliminación directa: quien gana pasa, quien pierde queda eliminado.|Mata-mata: quem vence avança, quem perde está eliminado.
I playoff non sono ancora iniziati.|The playoffs have not started yet.|Los playoffs aún no han empezado.|Os playoffs ainda não começaram.
I playoff non sono ancora iniziati. Creali dalla scheda «Gestione».|The playoffs have not started yet. Create them from the “Manage” tab.|Los playoffs aún no han empezado. Créalos desde la pestaña «Gestión».|Os playoffs ainda não começaram. Crie-os na aba “Gestão”.
Il calendario non è ancora pronto. Crealo dalla scheda «Gestione».|The schedule is not ready yet. Create it from the “Manage” tab.|El calendario aún no está listo. Créalo desde la pestaña «Gestión».|O calendário ainda não está pronto. Crie-o na aba “Gestão”.
Ancora nessuna squadra. Aggiungile dalla scheda «Gestione».|No teams yet. Add them from the “Manage” tab.|Aún no hay equipos. Añádelos desde la pestaña «Gestión».|Ainda não há times. Adicione-os na aba “Gestão”.
Spareggio (se è parità)|Tie-break (if level)|Desempate (si hay empate)|Desempate (se empatar)
Il risultato si potrà inserire quando si conoscono le due squadre.|You can enter the result once both teams are known.|Podrás poner el resultado cuando se conozcan los dos equipos.|O resultado poderá ser inserido quando os dois times forem conhecidos.
In parità qualcuno deve passare: scrivi il risultato dello spareggio (rigori o supplementari).|Someone must go through: enter the tie-break score (penalties or extra time).|Alguien debe pasar: escribe el resultado del desempate (penaltis o prórroga).|Alguém precisa avançar: escreva o resultado do desempate (pênaltis ou prorrogação).
Il turno successivo è già stato giocato: togli prima quel risultato.|The next round has already been played: remove that result first.|La siguiente ronda ya se jugó: quita antes ese resultado.|A próxima fase já foi jogada: remova antes esse resultado.
Accetta richieste di iscrizione|Accept join requests|Aceptar solicitudes de inscripción|Aceitar pedidos de inscrição
Classifica e risultati sono visibili a tutti gli iscritti al sito; li modificano solo gli amministratori. Premi e quote li gestisci tu, fuori da The Stadium, rispettando le regole del tuo Paese.|Standings and results are visible to all site members; only admins can change them. You handle prizes and fees yourself, outside The Stadium, following your country’s rules.|La clasificación y los resultados los ven todos los miembros del sitio; solo los administradores los modifican. Los premios y cuotas los gestionas tú, fuera de The Stadium, respetando las normas de tu país.|A classificação e os resultados são visíveis a todos os membros do site; só os administradores os alteram. Prêmios e taxas são geridos por você, fora do The Stadium, respeitando as regras do seu país.
Per giocare scegli una squadra e invia la richiesta: un amministratore deve accettarla. Gli amministratori vedranno il tuo username.|To play, choose a team and send a request: an admin must accept it. The admins will see your username.|Para jugar, elige un equipo y envía la solicitud: un administrador debe aceptarla. Los administradores verán tu nombre de usuario.|Para jogar, escolha um time e envie o pedido: um administrador precisa aceitá-lo. Os administradores verão seu nome de usuário.
Chiedi di giocare qui|Ask to play here|Pide jugar aquí|Peça para jogar aqui
Richiesta inviata: aspetta la risposta degli amministratori.|Request sent: wait for the admins’ reply.|Solicitud enviada: espera la respuesta de los administradores.|Pedido enviado: aguarde a resposta dos administradores.
Richiesta inviata agli amministratori|Request sent to the admins|Solicitud enviada a los administradores|Pedido enviado aos administradores
Ritira richiesta|Withdraw request|Retirar solicitud|Retirar pedido
Richiesta ritirata|Request withdrawn|Solicitud retirada|Pedido retirado
Richiesta non inviata.|Request not sent.|Solicitud no enviada.|Pedido não enviado.
Richiesta non ritirata.|Request not withdrawn.|Solicitud no retirada.|Pedido não retirado.
Hai troppe richieste in attesa in altri tornei.|You have too many pending requests in other tournaments.|Tienes demasiadas solicitudes pendientes en otros torneos.|Você tem pedidos demais pendentes em outros torneios.
Richieste di iscrizione|Join requests|Solicitudes de inscripción|Pedidos de inscrição
Nessuna richiesta in attesa.|No pending requests.|No hay solicitudes pendientes.|Nenhum pedido pendente.
Le iscrizioni sono chiuse: riaprile da «Dati del torneo».|Sign-ups are closed: reopen them from “Tournament details”.|Las inscripciones están cerradas: ábrelas desde «Datos del torneo».|As inscrições estão encerradas: reabra-as em “Dados do torneio”.
Accetta|Accept|Aceptar|Aceitar
Rifiuta|Decline|Rechazar|Recusar
Giocatore accettato|Player accepted|Jugador aceptado|Jogador aceito
Richiesta rifiutata|Request declined|Solicitud rechazada|Pedido recusado
Risposta non registrata.|Reply not saved.|Respuesta no guardada.|Resposta não registrada.
La richiesta non c’è più.|The request is no longer there.|La solicitud ya no existe.|O pedido não existe mais.
1. Squadre e giocatori|1. Teams and players|1. Equipos y jugadores|1. Times e jogadores
2. Campionato|2. League|2. Liga|2. Campeonato
3. Playoff a scontri diretti|3. Knockout playoffs|3. Playoffs de eliminación directa|3. Playoffs mata-mata
4. Concludi il torneo|4. End the tournament|4. Terminar el torneo|4. Encerrar o torneio
Aggiungi almeno 2 squadre.|Add at least 2 teams.|Añade al menos 2 equipos.|Adicione pelo menos 2 times.
Aggiungi una singola partita|Add a single match|Añade un solo partido|Adicione uma única partida
I risultati si inseriscono dalla scheda «Calendario».|Results are entered from the “Schedule” tab.|Los resultados se ponen desde la pestaña «Calendario».|Os resultados são inseridos na aba “Calendário”.
I risultati si inseriscono dalla scheda «Playoff»: chi vince passa da solo al turno successivo.|Results are entered from the “Playoffs” tab: winners move to the next round automatically.|Los resultados se ponen desde la pestaña «Playoffs»: quien gana pasa solo a la siguiente ronda.|Os resultados são inseridos na aba “Playoffs”: quem vence avança automaticamente.
Squadre che si qualificano|Teams that qualify|Equipos que se clasifican|Times que se classificam
Si parte dalla classifica: la prima incontra l’ultima qualificata, la seconda la penultima e così via.|Based on the standings: first plays the last qualified team, second plays the second-last, and so on.|Según la clasificación: el primero juega contra el último clasificado, el segundo contra el penúltimo, etc.|Com base na classificação: o primeiro enfrenta o último classificado, o segundo o penúltimo, e assim por diante.
Crea i playoff|Create the playoffs|Crear los playoffs|Criar os playoffs
Playoff creati|Playoffs created|Playoffs creados|Playoffs criados
Playoff non creati.|Playoffs not created.|Playoffs no creados.|Playoffs não criados.
I playoff ci sono già.|The playoffs already exist.|Los playoffs ya existen.|Os playoffs já existem.
Elimina i playoff|Delete the playoffs|Eliminar los playoffs|Excluir os playoffs
Eliminare i playoff e tutti i loro risultati?|Delete the playoffs and all their results?|¿Eliminar los playoffs y todos sus resultados?|Excluir os playoffs e todos os resultados?
Playoff eliminati|Playoffs deleted|Playoffs eliminados|Playoffs excluídos
Playoff non eliminati.|Playoffs not deleted.|Playoffs no eliminados.|Playoffs não excluídos.
Amministratori|Admins|Administradores|Administradores
Altri amministratori:|Other admins:|Otros administradores:|Outros administradores:
Al massimo 3, compreso l’organizzatore. Possono accettare i giocatori e modificare squadre, partite e risultati. Solo l’organizzatore sceglie gli altri amministratori ed elimina il torneo.|Up to 3, including the organiser. They can accept players and edit teams, matches and results. Only the organiser chooses the other admins and deletes the tournament.|Máximo 3, incluido el organizador. Pueden aceptar jugadores y modificar equipos, partidos y resultados. Solo el organizador elige a los demás administradores y elimina el torneo.|No máximo 3, incluindo o organizador. Podem aceitar jogadores e alterar times, partidas e resultados. Só o organizador escolhe os outros administradores e exclui o torneio.
Username da aggiungere|Username to add|Nombre de usuario que añadir|Nome de usuário a adicionar
Scrivi lo username.|Enter the username.|Escribe el nombre de usuario.|Escreva o nome de usuário.
Aggiungi amministratore|Add admin|Añadir administrador|Adicionar administrador
Amministratore aggiunto|Admin added|Administrador añadido|Administrador adicionado
Amministratore non aggiunto.|Admin not added.|Administrador no añadido.|Administrador não adicionado.
Amministratore rimosso|Admin removed|Administrador eliminado|Administrador removido
Amministratore non rimosso.|Admin not removed.|Administrador no eliminado.|Administrador não removido.
Non puoi aggiungere questa persona: deve essere maggiorenne e avere il profilo pubblico, oppure giocare già nel torneo.|You can’t add this person: they must be an adult with a public profile, or already play in the tournament.|No puedes añadir a esta persona: debe ser mayor de edad y tener el perfil público, o jugar ya en el torneo.|Você não pode adicionar esta pessoa: ela deve ser maior de idade e ter perfil público, ou já jogar no torneio.
È già amministratore.|Already an admin.|Ya es administrador.|Já é administrador.
Il torneo ha già 3 amministratori.|The tournament already has 3 admins.|El torneo ya tiene 3 administradores.|O torneio já tem 3 administradores.
Rinuncia|Step down|Renunciar|Renunciar
Togliere questo amministratore?|Remove this admin?|¿Quitar este administrador?|Remover este administrador?
Rinunciare a gestire questo torneo?|Stop managing this tournament?|¿Dejar de gestionar este torneo?|Deixar de gerir este torneio?
Non sei più amministratore|You are no longer an admin|Ya no eres administrador|Você não é mais administrador
Potrai concluderlo dopo aver inserito almeno un risultato.|You can end it after entering at least one result.|Podrás terminarlo tras poner al menos un resultado.|Você poderá encerrá-lo após inserir pelo menos um resultado.
Prima inserisci il risultato della finale.|Enter the result of the final first.|Pon antes el resultado de la final.|Insira antes o resultado da final.
Concludi il torneo|End the tournament|Terminar el torneo|Encerrar o torneio
Concludere il torneo? I risultati non si potranno più cambiare, a meno di riaprirlo.|End the tournament? Results can no longer be changed unless you reopen it.|¿Terminar el torneo? Los resultados ya no se podrán cambiar, salvo que lo reabras.|Encerrar o torneio? Os resultados não poderão mais ser alterados, a menos que você o reabra.
Torneo concluso|Tournament ended|Torneo terminado|Torneio encerrado
Torneo riaperto|Tournament reopened|Torneo reabierto|Torneio reaberto
Torneo non aggiornato.|Tournament not updated.|Torneo no actualizado.|Torneio não atualizado.
Per concludere serve almeno un risultato e, con i playoff, la finale giocata.|To end it you need at least one result and, with playoffs, the final played.|Para terminar hace falta al menos un resultado y, con playoffs, la final jugada.|Para encerrar é preciso pelo menos um resultado e, com playoffs, a final jogada.
Data di inizio (facoltativa)|Start date (optional)|Fecha de inicio (opcional)|Data de início (opcional)
Rinnova il torneo|Renew the tournament|Renovar el torneo|Renovar o torneio
Riapri per correggere|Reopen to correct|Reabrir para corregir|Reabrir para corrigir
Iniziare una nuova edizione? La classifica riparte da zero e quella attuale va nell’albo d’oro.|Start a new edition? Standings restart from zero and the current ones go to the hall of fame.|¿Empezar una nueva edición? La clasificación vuelve a cero y la actual va al palmarés.|Começar uma nova edição? A classificação volta a zero e a atual vai para a galeria de campeões.
Nuova edizione iniziata|New edition started|Nueva edición iniciada|Nova edição iniciada
Torneo non rinnovato.|Tournament not renewed.|Torneo no renovado.|Torneio não renovado.
Classifica e risultati|Standings and results|Clasificación y resultados|Classificação e resultados
Dati del torneo|Tournament details|Datos del torneo|Dados do torneio
Modifica nome, premio e regolamento|Edit name, prize and rules|Editar nombre, premio y reglamento|Editar nome, prêmio e regulamento
Elimina torneo|Delete tournament|Eliminar torneo|Excluir torneio
Profilo privato|Private profile|Perfil privado|Perfil privado
ha chiesto di giocare nel tuo torneo|asked to play in your tournament|ha pedido jugar en tu torneo|pediu para jogar no seu torneio
ha accettato la tua iscrizione al torneo|accepted you into the tournament|ha aceptado tu inscripción en el torneo|aceitou sua inscrição no torneio
non ha accettato la tua iscrizione al torneo|declined your tournament request|no ha aceptado tu inscripción en el torneo|não aceitou sua inscrição no torneio
ti ha scelto come amministratore del suo torneo|made you an admin of their tournament|te ha elegido administrador de su torneo|escolheu você como administrador do torneio
ha dato una coppa 🏆 al tuo torneo|gave your tournament a cup 🏆|ha dado una copa 🏆 a tu torneo|deu uma taça 🏆 ao seu torneio
Vengono eliminati per sempre profilo, post, storie, messaggi, coppe e i tornei che hai creato, anche per chi vi partecipa. I tornei con un altro amministratore passano a lui.|Your profile, posts, stories, messages, cups and the tournaments you created are deleted forever, also for their players. Tournaments with another admin are handed over to them.|Se eliminan para siempre tu perfil, publicaciones, historias, mensajes, copas y los torneos que creaste, también para quienes participan. Los torneos con otro administrador pasan a él.|Seu perfil, posts, stories, mensagens, taças e os torneios que você criou são excluídos para sempre, também para quem participa. Os torneios com outro administrador passam para ele.
Diretta in programma|Live scheduled|Directo programado|Live programada
Guarda la diretta|Watch live|Ver el directo|Assistir à live
Rivedi la partita|Watch the match again|Volver a ver el partido|Rever a partida
Su questo schermo la diretta si apre direttamente su Twitch. Poi torna qui per il tuo regalo.|On this screen the live opens directly on Twitch. Then come back here for your gift.|En esta pantalla el directo se abre en Twitch. Luego vuelve aquí para tu regalo.|Nesta tela a live abre direto na Twitch. Depois volte aqui para o seu presente.
Regalo inviato|Gift sent|Regalo enviado|Presente enviado
Regalo non inviato. Riprova.|Gift not sent. Try again.|Regalo no enviado. Inténtalo de nuevo.|Presente não enviado. Tente novamente.
Hai già fatto il tuo regalo in questa diretta.|You have already given your gift in this live.|Ya has hecho tu regalo en este directo.|Você já deu seu presente nesta live.
La diretta non è in corso: non si possono fare regali.|The live is not on right now: gifts are not possible.|El directo no está en curso: no se pueden hacer regalos.|A live não está no ar: não é possível dar presentes.
Impossibile caricare i regali.|Could not load gifts.|No se han podido cargar los regalos.|Não foi possível carregar os presentes.
Impossibile aprire la diretta. Riprova.|Could not open the live. Try again.|No se ha podido abrir el directo. Inténtalo de nuevo.|Não foi possível abrir a live. Tente novamente.
Vai al torneo|Go to the tournament|Ir al torneo|Ir ao torneio
Aggiungi la diretta|Add the live|Añadir el directo|Adicionar a live
Modifica la diretta|Edit the live|Editar el directo|Editar a live
Link della diretta|Live link|Enlace del directo|Link da live
Ho il permesso dell’organizzatore, del campo e delle persone riprese (dei genitori per i minorenni). Non è una partita professionistica.|I have permission from the organiser, the venue and the people filmed (from parents for minors). It is not a professional match.|Tengo permiso del organizador, del campo y de las personas grabadas (de los padres si son menores). No es un partido profesional.|Tenho permissão do organizador, do local e das pessoas filmadas (dos pais, se menores). Não é uma partida profissional.
Conferma di avere il permesso di trasmettere.|Confirm that you have permission to stream.|Confirma que tienes permiso para transmitir.|Confirme que você tem permissão para transmitir.
Salva la diretta|Save the live|Guardar el directo|Salvar a live
Togli la diretta|Remove the live|Quitar el directo|Remover a live
Togliere la diretta da questa partita?|Remove the live from this match?|¿Quitar el directo de este partido?|Remover a live desta partida?
Diretta aggiunta|Live added|Directo añadido|Live adicionada
Diretta tolta|Live removed|Directo quitado|Live removida
Diretta non salvata.|Live not saved.|Directo no guardado.|Live não salva.
Possono farlo solo gli amministratori maggiorenni di un torneo in corso.|Only adult admins of an ongoing tournament can do this.|Solo pueden hacerlo los administradores mayores de edad de un torneo en curso.|Só administradores maiores de idade de um torneio em andamento podem fazer isso.
Come si fa|How to do it|Cómo se hace|Como fazer
Come si trasmette una partita|How to stream a match|Cómo transmitir un partido|Como transmitir uma partida
Come trasmettere una partita|How to stream a match|Cómo transmitir un partido|Como transmitir uma partida
Dirette|Lives|Directos|Lives
Puoi trasmettere le partite con YouTube o Twitch e mostrarle qui. Durante la diretta ogni spettatore può fare un regalo al torneo.|You can stream matches with YouTube or Twitch and show them here. During the live each viewer can give the tournament a gift.|Puedes transmitir los partidos con YouTube o Twitch y mostrarlos aquí. Durante el directo cada espectador puede hacer un regalo al torneo.|Você pode transmitir as partidas com YouTube ou Twitch e mostrá-las aqui. Durante a live cada espectador pode dar um presente ao torneio.
Prima della partita|Before the match|Antes del partido|Antes da partida
Chiedi il permesso all’organizzatore, al campo e ai giocatori. Se ci sono minorenni serve quello scritto dei genitori.|Ask the organiser, the venue and the players for permission. If there are minors you need their parents’ written consent.|Pide permiso al organizador, al campo y a los jugadores. Si hay menores hace falta el permiso escrito de los padres.|Peça permissão ao organizador, ao local e aos jogadores. Se houver menores, é preciso a autorização escrita dos pais.
Attiva le dirette almeno il giorno prima: la prima volta possono servire 24 ore.|Enable live streaming at least the day before: the first time it can take 24 hours.|Activa los directos al menos el día antes: la primera vez puede tardar 24 horas.|Ative as lives pelo menos no dia anterior: na primeira vez pode levar 24 horas.
Prepara telefono carico, caricatore portatile, treppiede e una buona connessione.|Get a charged phone, a power bank, a tripod and a good connection.|Prepara el teléfono cargado, una batería externa, un trípode y una buena conexión.|Prepare o telefone carregado, bateria portátil, tripé e uma boa conexão.
Fai una prova di un minuto e controlla immagine e audio.|Do a one-minute test and check picture and sound.|Haz una prueba de un minuto y revisa imagen y sonido.|Faça um teste de um minuto e verifique imagem e som.
YouTube dal telefono|YouTube from your phone|YouTube desde el teléfono|YouTube pelo telefone
Servono almeno 50 iscritti al canale e 16 anni compiuti.|You need at least 50 channel subscribers and to be 16 or older.|Se necesitan al menos 50 suscriptores en el canal y 16 años cumplidos.|São necessários pelo menos 50 inscritos no canal e 16 anos completos.
Apri l’app YouTube, premi «Crea» (+) e poi «Dal vivo».|Open the YouTube app, tap “Create” (+) and then “Live”.|Abre la app de YouTube, pulsa «Crear» (+) y luego «En directo».|Abra o app do YouTube, toque em “Criar” (+) e depois em “Ao vivo”.
Scrivi il titolo, per esempio «Leoni – Falchi», e scegli «Pubblico» o «Non in elenco». Se scegli «Privato» nessuno la vedrà.|Enter the title, for example “Lions – Hawks”, and choose “Public” or “Unlisted”. If you choose “Private” nobody will see it.|Escribe el título, por ejemplo «Leones – Halcones», y elige «Público» u «Oculto». Si eliges «Privado» nadie lo verá.|Escreva o título, por exemplo “Leões – Falcões”, e escolha “Público” ou “Não listado”. Se escolher “Privado”, ninguém verá.
Metti il telefono in orizzontale e avvia la diretta.|Hold the phone horizontally and start the live.|Pon el teléfono en horizontal e inicia el directo.|Coloque o telefone na horizontal e inicie a live.
Premi «Condividi» e copia il link.|Tap “Share” and copy the link.|Pulsa «Compartir» y copia el enlace.|Toque em “Compartilhar” e copie o link.
YouTube con meno di 50 iscritti|YouTube with fewer than 50 subscribers|YouTube con menos de 50 suscriptores|YouTube com menos de 50 inscritos
Il minimo di iscritti vale solo per l’app YouTube sul telefono.|The subscriber minimum applies only to the YouTube phone app.|El mínimo de suscriptores solo vale para la app de YouTube en el teléfono.|O mínimo de inscritos vale só para o app do YouTube no telefone.
Dal computer apri youtube.com, premi «Crea» e poi «Trasmetti dal vivo».|On a computer open youtube.com, click “Create” and then “Go live”.|En el ordenador abre youtube.com, pulsa «Crear» y luego «Emitir en directo».|No computador abra youtube.com, clique em “Criar” e depois em “Transmitir ao vivo”.
Puoi usare la webcam, oppure un’app di trasmissione sul telefono con la «chiave di streaming» che trovi in quella pagina.|You can use the webcam, or a streaming app on your phone with the “stream key” shown on that page.|Puedes usar la webcam, o una app de transmisión en el teléfono con la «clave de emisión» que aparece en esa página.|Você pode usar a webcam, ou um app de transmissão no telefone com a “chave de transmissão” que aparece nessa página.
La chiave è come una password: dalla solo a chi riprende la partita.|The key is like a password: give it only to the person filming the match.|La clave es como una contraseña: dásela solo a quien graba el partido.|A chave é como uma senha: dê só a quem filma a partida.
Copia il link della diretta.|Copy the live link.|Copia el enlace del directo.|Copie o link da live.
Non serve un minimo di iscritti.|No minimum number of followers is needed.|No hace falta un mínimo de seguidores.|Não é preciso um mínimo de seguidores.
Crea un account Twitch e attiva la verifica in due passaggi.|Create a Twitch account and turn on two-factor authentication.|Crea una cuenta de Twitch y activa la verificación en dos pasos.|Crie uma conta na Twitch e ative a verificação em duas etapas.
Apri l’app Twitch, tocca la tua foto e avvia la diretta con la fotocamera.|Open the Twitch app, tap your photo and go live with the camera.|Abre la app de Twitch, toca tu foto e inicia el directo con la cámara.|Abra o app da Twitch, toque na sua foto e inicie a live com a câmera.
Copia il link del tuo canale: twitch.tv/iltuonome.|Copy your channel link: twitch.tv/yourname.|Copia el enlace de tu canal: twitch.tv/tunombre.|Copie o link do seu canal: twitch.tv/seunome.
Metti la diretta su The Stadium|Put the live on The Stadium|Pon el directo en The Stadium|Coloque a live no The Stadium
Apri il torneo e vai su «Calendario» o «Playoff».|Open the tournament and go to “Schedule” or “Playoffs”.|Abre el torneo y ve a «Calendario» o «Playoffs».|Abra o torneio e vá em “Calendário” ou “Playoffs”.
Sotto la partita premi «Aggiungi la diretta», incolla il link e conferma di avere il permesso.|Under the match tap “Add the live”, paste the link and confirm you have permission.|Debajo del partido pulsa «Añadir el directo», pega el enlace y confirma que tienes permiso.|Abaixo da partida toque em “Adicionar a live”, cole o link e confirme que tem permissão.
Se la partita ha data e ora, la diretta compare anche nella Home da mezz’ora prima.|If the match has a date and time, the live also appears on Home from half an hour before.|Si el partido tiene fecha y hora, el directo aparece también en Inicio desde media hora antes.|Se a partida tem data e hora, a live aparece também na página inicial meia hora antes.
Per una diretta che non riguarda un torneo usa il pulsante «Diretta» nella Home.|For a live that is not part of a tournament use the “Live” button on Home.|Para un directo que no es de un torneo usa el botón «Directo» en Inicio.|Para uma live que não é de um torneio use o botão “Live” na página inicial.
Se il video non si vede|If the video doesn’t show|Si el vídeo no se ve|Se o vídeo não aparece
Controlla che la diretta sia iniziata e non sia «Privata».|Check that the live has started and is not “Private”.|Comprueba que el directo haya empezado y no sea «Privado».|Verifique se a live começou e não está “Privada”.
In YouTube Studio, nei dettagli del video, attiva «Consenti incorporamento».|In YouTube Studio, in the video details, turn on “Allow embedding”.|En YouTube Studio, en los detalles del vídeo, activa «Permitir inserción».|No YouTube Studio, nos detalhes do vídeo, ative “Permitir incorporação”.
Gli spettatori possono sempre premere «Apri su YouTube».|Viewers can always tap “Open on YouTube”.|Los espectadores siempre pueden pulsar «Abrir en YouTube».|Os espectadores sempre podem tocar em “Abrir no YouTube”.
Cosa non si può trasmettere|What you can’t stream|Qué no se puede transmitir|O que não se pode transmitir
Partite professionistiche o riprese dalla TV o da un altro sito.|Professional matches, or footage from TV or another site.|Partidos profesionales o grabados de la TV o de otro sitio.|Partidas profissionais ou filmadas da TV ou de outro site.
Persone che non hanno dato il consenso.|People who have not given consent.|Personas que no han dado su consentimiento.|Pessoas que não deram consentimento.
Musica di altri: YouTube può bloccare la diretta.|Other people’s music: YouTube may block the live.|Música ajena: YouTube puede bloquear el directo.|Música de outras pessoas: o YouTube pode bloquear a live.
Dopo potrai rinnovarlo per una nuova edizione senza perdere coppe e regali.|Afterwards you can renew it for a new edition without losing cups and gifts.|Después podrás renovarlo para una nueva edición sin perder copas ni regalos.|Depois você poderá renová-lo para uma nova edição sem perder taças e presentes.
Premi|Awards|Premios|Prêmios
Coppe|Cups|Copas|Taças
Regali|Gifts|Regalos|Presentes
Coppa data oggi|Cup given today|Copa dada hoy|Taça dada hoje
Fai un regalo|Give a gift|Hacer un regalo|Dar um presente
Regalo inviato ✓|Gift sent ✓|Regalo enviado ✓|Presente enviado ✓
I regali si ricevono durante le dirette: ogni spettatore può farne uno per ogni diretta. Sono gratuiti e senza valore in denaro.|Gifts are received during lives: each viewer can give one per live. They are free and have no cash value.|Los regalos se reciben durante los directos: cada espectador puede hacer uno por directo. Son gratis y sin valor en dinero.|Os presentes são recebidos durante as lives: cada espectador pode dar um por live. São gratuitos e sem valor em dinheiro.
Giocatore|Player|Jugador|Jogador
Dirigente o altro|Staff or other|Directivo u otro|Dirigente ou outro
Arbitri|Referees|Árbitros|Árbitros
Partecipa al torneo|Join the tournament|Participa en el torneo|Participe do torneio
Il tuo ruolo|Your role|Tu rol|Sua função
Un amministratore deve accettarti. Gli amministratori vedranno il tuo username.|An admin must accept you. The admins will see your username.|Un administrador debe aceptarte. Los administradores verán tu nombre de usuario.|Um administrador precisa aceitar você. Os administradores verão seu nome de usuário.
Partecipa|Join|Participar|Participar
Invia richiesta|Send request|Enviar solicitud|Enviar pedido
Partecipi al torneo|You are in the tournament|Participas en el torneo|Você participa do torneio
Partecipi come|You take part as|Participas como|Você participa como
Partecipi già a questo torneo.|You are already in this tournament.|Ya participas en este torneo.|Você já participa deste torneio.
Richiesta inviata:|Request sent:|Solicitud enviada:|Pedido enviado:
Aspetta la risposta degli amministratori.|Wait for the admins’ reply.|Espera la respuesta de los administradores.|Aguarde a resposta dos administradores.
Lascia il torneo|Leave the tournament|Dejar el torneo|Sair do torneio
Lasciare il torneo? Verranno tolti anche i tuoi voti.|Leave the tournament? Your votes will be removed too.|¿Dejar el torneo? También se quitarán tus votos.|Sair do torneio? Seus votos também serão removidos.
Hai lasciato il torneo|You left the tournament|Has dejado el torneo|Você saiu do torneio
Sei delegato a trasmettere le partite: trovi «Aggiungi la diretta» sotto ogni partita del calendario.|You can stream the matches: tap “Add the live” under any match in the schedule.|Puedes transmitir los partidos: encuentras «Añadir el directo» debajo de cada partido del calendario.|Você pode transmitir as partidas: toque em “Adicionar a live” abaixo de cada partida do calendário.
Se un risultato pubblicato è sbagliato, segnalalo sotto la partita.|If a published result is wrong, report it under the match.|Si un resultado publicado es incorrecto, indícalo debajo del partido.|Se um resultado publicado estiver errado, informe abaixo da partida.
Rimuovere questa persona dal torneo?|Remove this person from the tournament?|¿Quitar a esta persona del torneo?|Remover esta pessoa do torneio?
Partecipante rimosso|Participant removed|Participante eliminado|Participante removido
Richiesta accettata|Request accepted|Solicitud aceptada|Pedido aceito
Ruolo cambiato|Role changed|Rol cambiado|Função alterada
Ruolo non cambiato.|Role not changed.|Rol no cambiado.|Função não alterada.
Persone delegate|Delegated people|Personas delegadas|Pessoas delegadas
Se non puoi essere presente, delega un partecipante: potrà aggiungere la diretta alle partite, ma non cambiare risultati o squadre.|If you can’t be there, delegate a participant: they can add the live to matches, but not change results or teams.|Si no puedes estar presente, delega a un participante: podrá añadir el directo a los partidos, pero no cambiar resultados ni equipos.|Se você não puder estar presente, delegue um participante: ele poderá adicionar a live às partidas, mas não alterar resultados ou times.
Partecipante|Participant|Participante|Participante
Delega a trasmettere|Allow to stream|Delegar para transmitir|Delegar para transmitir
Togli delega|Remove permission|Quitar delegación|Remover delegação
Delega salvata|Permission saved|Delegación guardada|Delegação salva
Delega tolta|Permission removed|Delegación quitada|Delegação removida
Delega non salvata.|Permission not saved.|Delegación no guardada.|Delegação não salva.
Questa persona non può trasmettere dirette.|This person can’t stream.|Esta persona no puede transmitir directos.|Esta pessoa não pode transmitir lives.
Prima accetta almeno un partecipante.|Accept at least one participant first.|Acepta antes al menos a un participante.|Aceite antes pelo menos um participante.
Possono farlo solo gli amministratori o le persone delegate, maggiorenni, in un torneo in corso.|Only admins or delegated people, adults, can do this in an ongoing tournament.|Solo pueden hacerlo los administradores o las personas delegadas, mayores de edad, en un torneo en curso.|Só administradores ou pessoas delegadas, maiores de idade, podem fazer isso em um torneio em andamento.
Segnala un risultato sbagliato|Report a wrong result|Indicar un resultado incorrecto|Informar um resultado errado
Scrivi il risultato giusto. Lo vedranno gli amministratori del torneo e The Stadium, che può correggerlo.|Enter the correct result. The tournament admins and The Stadium will see it, and The Stadium can correct it.|Escribe el resultado correcto. Lo verán los administradores del torneo y The Stadium, que puede corregirlo.|Escreva o resultado correto. Os administradores do torneio e o The Stadium o verão, e o The Stadium pode corrigi-lo.
Per esempio: il secondo gol era stato annullato|For example: the second goal was disallowed|Por ejemplo: el segundo gol fue anulado|Por exemplo: o segundo gol foi anulado
Scrivi il motivo, da 3 a 300 lettere.|Write the reason, 3 to 300 characters.|Escribe el motivo, de 3 a 300 letras.|Escreva o motivo, de 3 a 300 letras.
Segnalazione inviata|Report sent|Aviso enviado|Aviso enviado
Il risultato proposto deve essere diverso da quello pubblicato.|The proposed result must be different from the published one.|El resultado propuesto debe ser distinto del publicado.|O resultado proposto deve ser diferente do publicado.
Hai già segnalato questa partita: aspetta la risposta.|You have already reported this match: wait for the reply.|Ya has indicado este partido: espera la respuesta.|Você já informou esta partida: aguarde a resposta.
Possono farlo solo gli arbitri del torneo.|Only the tournament’s referees can do this.|Solo pueden hacerlo los árbitros del torneo.|Só os árbitros do torneio podem fazer isso.
Risultato confermato da The Stadium|Result confirmed by The Stadium|Resultado confirmado por The Stadium|Resultado confirmado pelo The Stadium
Questo risultato è stato confermato da The Stadium e non si può cambiare.|This result was confirmed by The Stadium and can’t be changed.|Este resultado fue confirmado por The Stadium y no se puede cambiar.|Este resultado foi confirmado pelo The Stadium e não pode ser alterado.
C’è un risultato contestato da un arbitro: prima va corretto o deciso da The Stadium.|A referee has disputed a result: it must first be corrected or decided by The Stadium.|Hay un resultado cuestionado por un árbitro: antes debe corregirse o decidirlo The Stadium.|Há um resultado contestado por um árbitro: antes precisa ser corrigido ou decidido pelo The Stadium.
Hai segnalato un altro risultato:|You reported a different result:|Has indicado otro resultado:|Você informou outro resultado:
L’arbitro segnala un altro risultato:|The referee reports a different result:|El árbitro indica otro resultado:|O árbitro informa outro resultado:
Se è giusto, correggi il risultato. Altrimenti deciderà The Stadium.|If it’s right, correct the result. Otherwise The Stadium will decide.|Si es correcto, corrige el resultado. Si no, decidirá The Stadium.|Se estiver certo, corrija o resultado. Caso contrário, o The Stadium decidirá.
In attesa della correzione o della decisione di The Stadium.|Waiting for the correction or The Stadium’s decision.|A la espera de la corrección o de la decisión de The Stadium.|Aguardando a correção ou a decisão do The Stadium.
ti ha delegato a trasmettere le partite del torneo|allowed you to stream the tournament’s matches|te ha delegado para transmitir los partidos del torneo|delegou você para transmitir as partidas do torneio
ha segnalato un risultato sbagliato nel tuo torneo|reported a wrong result in your tournament|ha indicado un resultado incorrecto en tu torneo|informou um resultado errado no seu torneio
Il risultato che hai segnalato è stato corretto.|The result you reported has been corrected.|El resultado que indicaste ha sido corregido.|O resultado que você informou foi corrigido.
Abbiamo controllato il risultato che hai segnalato: resta quello pubblicato.|We checked the result you reported: the published one stays.|Hemos revisado el resultado que indicaste: se mantiene el publicado.|Verificamos o resultado que você informou: permanece o publicado.
Abbiamo corretto un risultato del tuo torneo dopo la segnalazione di un arbitro. Se era concluso, controlla e concludilo di nuovo.|We corrected a result in your tournament after a referee’s report. If it had ended, check it and end it again.|Hemos corregido un resultado de tu torneo tras el aviso de un árbitro. Si había terminado, revísalo y termínalo de nuevo.|Corrigimos um resultado do seu torneio após o aviso de um árbitro. Se já estava encerrado, verifique e encerre-o de novo.
Non sei amministratore? Chiedi a uno di loro di delegarti, oppure mandagli il link.|Not an admin? Ask one of them to allow you to stream, or send them the link.|¿No eres administrador? Pide a uno de ellos que te delegue, o envíale el enlace.|Não é administrador? Peça a um deles para delegar você, ou envie o link.
Accedi|Sign in|Iniciar sesión|Entrar
Accedi a STADIUM|Sign in to STADIUM|Inicia sesión en STADIUM|Entrar no STADIUM
Accesso completato|Signed in|Sesión iniciada|Login concluído
Accetta termini e informativa privacy|Accept the terms and the privacy notice|Acepta los términos y el aviso de privacidad|Aceite os termos e o aviso de privacidade
Accettazione obbligatoria|Required|Obligatorio|Obrigatório
Accetto i|I accept the|Acepto los|Aceito os
termini di utilizzo|terms of use|términos de uso|termos de uso
e ho letto l’|and I have read the|y he leído el|e li o
informativa privacy|privacy notice|aviso de privacidad|aviso de privacidade
Account STADIUM creato|STADIUM account created|Cuenta de STADIUM creada|Conta STADIUM criada
Account eliminato|Account deleted|Cuenta eliminada|Conta excluída
Adesso|Now|Ahora|Agora
Adesso •|Now •|Ahora •|Agora •
Aggiorna i dati del tuo profilo STADIUM.|Update your STADIUM profile.|Actualiza tu perfil de STADIUM.|Atualize seu perfil do STADIUM.
Aggiungi|Add|Añadir|Adicionar
Aggiungi emoji|Add emoji|Añadir emoji|Adicionar emoji
Aggiungi solo campi sportivi reali. Non scrivere numeri di telefono o indirizzi di case private.|Only add real sports venues. Do not enter phone numbers or private home addresses.|Añade solo campos deportivos reales. No escribas teléfonos ni direcciones de casas particulares.|Adicione apenas campos esportivos reais. Não escreva telefones nem endereços de casas particulares.
Aggiungi storia|Add story|Añadir historia|Adicionar story
Aggiungi un campo|Add a venue|Añade un campo|Adicione um campo
Aggiungi campo|Add venue|Añadir campo|Adicionar campo
Aggiungi una nota, una foto o un video|Add a note, a photo or a video|Añade una nota, una foto o un vídeo|Adicione uma nota, foto ou vídeo
Aggiunto al post: scrivi qualcosa e premi Pubblica|Added to your post: write something and tap Publish|Añadido a la publicación: escribe algo y pulsa Publicar|Adicionado ao post: escreva algo e toque em Publicar
Aiuto e informazioni|Help and information|Ayuda e información|Ajuda e informações
Allenatore|Coach|Entrenador|Treinador
Almeno 8 caratteri|At least 8 characters|Al menos 8 caracteres|Pelo menos 8 caracteres
Altri tornei|Other tournaments|Otros torneos|Outros torneios
Altrimenti si vede solo il tuo username.|Otherwise only your username is shown.|Si no, solo se ve tu nombre de usuario.|Caso contrário, só aparece seu nome de usuário.
Altro|Other|Otro|Outro
Ancora nessun campo.|No venues yet.|Todavía no hay campos.|Ainda não há campos.
Ancora nessun campo. Puoi aggiungerlo tu.|No venues yet. You can add one.|Todavía no hay campos. Puedes añadir uno.|Ainda não há campos. Você pode adicionar um.
Nessun campo trovato. Puoi aggiungerlo tu.|No venue found. You can add it.|No se encontró el campo. Puedes añadirlo.|Campo não encontrado. Você pode adicioná-lo.
Ancora nessun torneo. Il primo può essere il tuo.|No tournaments yet. Yours could be the first.|Todavía no hay torneos. El tuyo puede ser el primero.|Ainda não há torneios. O seu pode ser o primeiro.
Ancora nessuna storia. Aggiungi la tua con il pulsante ＋ in basso a destra.|No stories yet. Add yours with the ＋ button at the bottom right.|Todavía no hay historias. Añade la tuya con el botón ＋ abajo a la derecha.|Ainda não há stories. Adicione o seu com o botão ＋ no canto inferior direito.
Annulla|Cancel|Cancelar|Cancelar
App installata|App installed|App instalada|App instalado
Apri il profilo|Open profile|Abrir perfil|Abrir perfil
Apri l’esempio completo|Open the full example|Abrir el ejemplo completo|Abrir o exemplo completo
Arbitro|Referee|Árbitro|Árbitro
Aspetto|Appearance|Apariencia|Aparência
Atleta|Athlete|Deportista|Atleta
Atleti|Athletes|Deportistas|Atletas
Autolesionismo o suicidio|Self-harm or suicide|Autolesión o suicidio|Automutilação ou suicídio
Avvia la diretta su YouTube o Twitch, poi incolla qui il link. Riprendi altre persone solo con il loro consenso; per i minori serve quello dei genitori.|Start your stream on YouTube or Twitch, then paste the link here. Only film other people with their consent; for minors you need their parents’ consent.|Inicia el directo en YouTube o Twitch y pega aquí el enlace. Graba a otras personas solo con su consentimiento; para menores hace falta el de sus padres.|Inicie a transmissão no YouTube ou Twitch e cole o link aqui. Só filme outras pessoas com consentimento; para menores é preciso o dos pais.
Avvio della fotocamera…|Starting the camera…|Iniciando la cámara…|Iniciando a câmera…
Avvisi|Alerts|Avisos|Avisos
Baseball|Baseball|Béisbol|Beisebol
Basket|Basketball|Baloncesto|Basquete
basket|basketball|baloncesto|basquete
baseball|baseball|béisbol|beisebol
Blocca|Block|Bloquear|Bloquear
Bloccare questo utente? Nessuno dei due potrà più scrivere all’altro né seguirlo.|Block this user? Neither of you will be able to message or follow the other.|¿Bloquear a este usuario? Ninguno podrá escribir ni seguir al otro.|Bloquear este usuário? Nenhum dos dois poderá escrever ao outro nem segui-lo.
Bullismo o molestie|Bullying or harassment|Acoso|Bullying ou assédio
Calcio|Football|Fútbol|Futebol
calcio|football|fútbol|futebol
Calendario|Schedule|Calendario|Calendário
Calendario pronto|Schedule ready|Calendario listo|Calendário pronto
Cambia email|Change email|Cambiar correo|Alterar e-mail
Cambia foto|Change photo|Cambiar foto|Trocar foto
Cambia foto profilo|Change profile photo|Cambiar foto de perfil|Trocar foto do perfil
Cambia fotocamera|Switch camera|Cambiar cámara|Trocar câmera
Cambia password|Change password|Cambiar contraseña|Alterar senha
Campi|Venues|Campos|Campos
Campo|Venue|Campo|Campo
Campo aggiunto|Venue added|Campo añadido|Campo adicionado
Campo comunale|Town sports ground|Campo municipal|Campo municipal
Campo di esempio|Example venue|Campo de ejemplo|Campo de exemplo
Caricamento dei post…|Loading posts…|Cargando publicaciones…|Carregando posts…
Caricamento del profilo…|Loading profile…|Cargando perfil…|Carregando perfil…
Caricamento della storia in corso…|Your story is still uploading…|La historia se está subiendo…|O story ainda está sendo enviado…
Caricamento della storia…|Uploading story…|Subiendo historia…|Enviando story…
Caricamento…|Loading…|Cargando…|Carregando…
Cerca|Search|Buscar|Buscar
Cerca in STADIUM|Search STADIUM|Buscar en STADIUM|Buscar no STADIUM
Cerca per nome, città o sport|Search by name, city or sport|Busca por nombre, ciudad o deporte|Busque por nome, cidade ou esporte
Cerca un campo|Search for a venue|Buscar un campo|Buscar um campo
Cerca utenti e tornei|Search users and tournaments|Buscar usuarios y torneos|Buscar usuários e torneios
Cerca utenti, tornei o campi...|Search users, tournaments or venues...|Busca usuarios, torneos o campos...|Busque usuários, torneios ou campos...
Chi ha pubblicato non saprà chi lo ha segnalato.|The author will not know who reported it.|El autor no sabrá quién lo denunció.|O autor não saberá quem denunciou.
Chi può vedere il tuo profilo?|Who can see your profile?|¿Quién puede ver tu perfil?|Quem pode ver seu perfil?
Chiaro|Light|Claro|Claro
Aspetto chiaro|Light appearance|Aspecto claro|Aparência clara
Aspetto scuro|Dark appearance|Aspecto oscuro|Aparência escura
Scuro|Dark|Oscuro|Escuro
Chiudi|Close|Cerrar|Fechar
Chiudi notifiche|Close notifications|Cerrar notificaciones|Fechar notificações
Città|City|Ciudad|Cidade
Città e paese|City and country|Ciudad y país|Cidade e país
Classifica|Standings|Clasificación|Classificação
Classifica di esempio|Example standings|Clasificación de ejemplo|Classificação de exemplo
Cognome (facoltativo)|Last name (optional)|Apellido (opcional)|Sobrenome (opcional)
Come appare un torneo|What a tournament looks like|Así se ve un torneo|Como é um torneio
Commenti|Comments|Comentarios|Comentários
Commenti al post|Comments|Comentarios|Comentários
Commento pubblicato 💬|Comment posted 💬|Comentario publicado 💬|Comentário publicado 💬
Completa tutti i dati per continuare|Fill in all fields to continue|Completa todos los datos para continuar|Preencha todos os dados para continuar
Condividi|Share|Compartir|Compartilhar
Condividi con…|Share with…|Compartir con…|Compartilhar com…
Condividi post|Share post|Compartir publicación|Compartilhar post
Condividi una vittoria, una nota, una foto o un video...|Share a win, a note, a photo or a video...|Comparte una victoria, una nota, una foto o un vídeo...|Compartilhe uma vitória, uma nota, uma foto ou um vídeo...
Conferma|Confirm|Confirmar|Confirmar
Conferma password|Confirm password|Confirmar contraseña|Confirmar senha
Conferma prima il tuo indirizzo email: apri il link che ti abbiamo inviato.|Confirm your email address first: open the link we sent you.|Confirma primero tu correo: abre el enlace que te enviamos.|Confirme primeiro seu e-mail: abra o link que enviamos.
Connessione non riuscita. Controlla la rete e riprova.|Connection failed. Check your network and try again.|Error de conexión. Revisa la red e inténtalo de nuevo.|Falha na conexão. Verifique a rede e tente de novo.
Contattaci|Contact us|Contáctanos|Fale conosco
Contattaci o segnala un problema|Contact us or report a problem|Contáctanos o informa de un problema|Fale conosco ou relate um problema
Contenuto inviato al menu di condivisione.|Sent to the share menu.|Enviado al menú de compartir.|Enviado ao menu de compartilhamento.
Contenuto sessuale o nudità|Sexual content or nudity|Contenido sexual o desnudez|Conteúdo sexual ou nudez
Continua|Continue|Continuar|Continuar
Continua ✕|Continue ✕|Continuar ✕|Continuar ✕
Controlla i dati del campo.|Check the venue details.|Revisa los datos del campo.|Verifique os dados do campo.
Controlla la posta: conferma il cambio dai link inviati al vecchio e al nuovo indirizzo.|Check your inbox: confirm the change with the links sent to your old and new address.|Revisa tu correo: confirma el cambio con los enlaces enviados a la dirección antigua y a la nueva.|Verifique seu e-mail: confirme a mudança pelos links enviados ao endereço antigo e ao novo.
Copia dei dati scaricata|Copy of your data downloaded|Copia de tus datos descargada|Cópia dos dados baixada
Copia testo|Copy text|Copiar texto|Copiar texto
Coppa assegnata! Le prossime 3 arrivano a mezzanotte|Cup given! You get 3 new ones at midnight|¡Copa entregada! Las próximas 3 llegan a medianoche|Taça entregue! As próximas 3 chegam à meia-noite
Coppa di esempio|Example Cup|Copa de ejemplo|Copa de exemplo
Coppa di quartiere|Neighbourhood Cup|Copa del barrio|Copa do bairro
Coppe ricevute|Cups received|Copas recibidas|Taças recebidas
coppe ricevute|cups received|copas recibidas|taças recebidas
Crea account|Create account|Crear cuenta|Criar conta
Crea il tuo profilo|Create your profile|Crea tu perfil|Crie seu perfil
Crea torneo|Create tournament|Crear torneo|Criar torneio
C’è già una squadra con questo nome.|There is already a team with this name.|Ya hay un equipo con este nombre.|Já existe um time com esse nome.
Dai una coppa|Give a cup|Dar una copa|Dar uma taça
Dai una coppa. Ricevute|Give a cup. Received|Dar una copa. Recibidas|Dar uma taça. Recebidas
Data da definire|Date to be decided|Fecha por definir|Data a definir
Data di inizio|Start date|Fecha de inicio|Data de início
Data di nascita|Date of birth|Fecha de nacimiento|Data de nascimento
Data e ora|Date and time|Fecha y hora|Data e hora
Dati minimi richiesti per registrarti su STADIUM.|The minimum details needed to join STADIUM.|Los datos mínimos para registrarte en STADIUM.|Os dados mínimos para se cadastrar no STADIUM.
Dati personali o foto senza permesso|Personal data or photos without permission|Datos personales o fotos sin permiso|Dados pessoais ou fotos sem permissão
Decidi cosa può essere visibile agli altri utenti.|Decide what other users can see.|Decide qué pueden ver los demás.|Decida o que os outros podem ver.
Differenza|Difference|Diferencia|Saldo
Diretta|Live|Directo|Ao vivo
Diretta pubblicata|Live stream published|Directo publicado|Transmissão publicada
Diretta terminata|Live stream ended|Directo terminado|Transmissão encerrada
Termina diretta|End stream|Terminar directo|Encerrar transmissão
Terminare la diretta su STADIUM? Ricordati di chiuderla anche su YouTube o Twitch.|End the stream on STADIUM? Remember to stop it on YouTube or Twitch too.|¿Terminar el directo en STADIUM? Recuerda cerrarlo también en YouTube o Twitch.|Encerrar a transmissão no STADIUM? Lembre-se de encerrá-la também no YouTube ou Twitch.
Disconnesso|Signed out|Sesión cerrada|Sessão encerrada
Disconnesso da tutti i dispositivi|Signed out of all devices|Sesión cerrada en todos los dispositivos|Sessão encerrada em todos os dispositivos
Disponibile dai 18 anni.|Available from age 18.|Disponible desde los 18 años.|Disponível a partir dos 18 anos.
ESEMPIO|EXAMPLE|EJEMPLO|EXEMPLO
Elimina|Delete|Eliminar|Excluir
Elimina account|Delete account|Eliminar cuenta|Excluir conta
Elimina per sempre|Delete forever|Eliminar para siempre|Excluir para sempre
Elimina storia|Delete story|Eliminar historia|Excluir story
Elimina partita|Delete match|Eliminar partido|Excluir partida
Elimina squadra|Delete team|Eliminar equipo|Excluir time
Eliminare la partita e il suo risultato?|Delete the match and its result?|¿Eliminar el partido y su resultado?|Excluir a partida e o resultado?
Eliminare per sempre l’account con post, messaggi, storie e tornei creati? Non si può annullare.|Permanently delete your account with its posts, messages, stories and tournaments? This cannot be undone.|¿Eliminar para siempre la cuenta con publicaciones, mensajes, historias y torneos? No se puede deshacer.|Excluir para sempre a conta com posts, mensagens, stories e torneios? Não é possível desfazer.
Eliminare questa storia?|Delete this story?|¿Eliminar esta historia?|Excluir este story?
Eliminare questo post?|Delete this post?|¿Eliminar esta publicación?|Excluir este post?
Email|Email|Correo electrónico|E-mail
Email confermata: benvenuto in STADIUM|Email confirmed: welcome to STADIUM|Correo confirmado: bienvenido a STADIUM|E-mail confirmado: boas-vindas ao STADIUM
Indirizzo email confermato|Email address confirmed|Correo confirmado|E-mail confirmado
Email e data di nascita non sono mai visibili agli altri.|Your email and date of birth are never shown to others.|Tu correo y fecha de nacimiento nunca se muestran a los demás.|Seu e-mail e data de nascimento nunca aparecem para os outros.
Email o password errata.|Wrong email or password.|Correo o contraseña incorrectos.|E-mail ou senha incorretos.
Entra nella community sportiva mondiale: segue atleti, partecipa ai tornei e condividi i tuoi risultati.|Join the worldwide sports community: follow athletes, enter tournaments and share your results.|Únete a la comunidad deportiva mundial: sigue a deportistas, participa en torneos y comparte tus resultados.|Entre na comunidade esportiva mundial: siga atletas, participe de torneios e compartilhe seus resultados.
Esci|Log out|Salir|Sair
Esci da tutti i dispositivi|Log out of all devices|Cerrar sesión en todos los dispositivos|Sair de todos os dispositivos
Esci dalla squadra|Leave team|Salir del equipo|Sair do time
Esempio di pausa pubblicitaria: compare solo nella versione di prova.|Example ad break: it only appears in the trial version.|Ejemplo de pausa publicitaria: solo aparece en la versión de prueba.|Exemplo de pausa publicitária: só aparece na versão de teste.
Esiste già: usa un nome o una giornata diversa.|Already exists: use another name or round.|Ya existe: usa otro nombre o jornada.|Já existe: use outro nome ou rodada.
Faccine|Smileys|Caritas|Carinhas
Fai conoscere la tua attività agli sportivi di STADIUM: info@thestadium.live|Promote your business to the STADIUM community: info@thestadium.live|Da a conocer tu negocio a los deportistas de STADIUM: info@thestadium.live|Divulgue seu negócio aos esportistas do STADIUM: info@thestadium.live
Ferma la registrazione|Stop recording|Detener la grabación|Parar a gravação
Finale del torneo|Tournament final|Final del torneo|Final do torneio
Formazione|Line-up|Alineación|Escalação
Foto|Photo|Foto|Foto
Video|Video|Vídeo|Vídeo
Nota|Note|Nota|Nota
Luogo|Place|Lugar|Local
Foto non riuscita. Riprova.|Photo failed. Try again.|No se pudo hacer la foto. Inténtalo de nuevo.|A foto falhou. Tente de novo.
Foto profilo aggiornata|Profile photo updated|Foto de perfil actualizada|Foto do perfil atualizada
Foto profilo rimossa|Profile photo removed|Foto de perfil eliminada|Foto do perfil removida
Foto scattata|Photo taken|Foto hecha|Foto tirada
Fotocamera|Camera|Cámara|Câmera
Fotocamera e storie|Camera and stories|Cámara e historias|Câmera e stories
Fotocamera non disponibile. Chiudi le altre app che la stanno usando e riprova.|Camera unavailable. Close other apps using it and try again.|Cámara no disponible. Cierra otras apps que la usen e inténtalo de nuevo.|Câmera indisponível. Feche outros apps que a usam e tente de novo.
Gesti|Gestures|Gestos|Gestos
Giocate|Played|Jugados|Jogos
Vinte|Won|Ganados|Vitórias
Pareggiate|Drawn|Empatados|Empates
Perse|Lost|Perdidos|Derrotas
Punti|Points|Puntos|Pontos
Giocatore con profilo privato|Player with a private profile|Jugador con perfil privado|Jogador com perfil privado
Giocatore rimosso|Player removed|Jugador eliminado|Jogador removido
Gioco in questa squadra|I play in this team|Juego en este equipo|Jogo neste time
Gli utenti registrati possono trovarti e vedere post e storie. Se è spento ti vedi solo tu.|Registered users can find you and see your posts and stories. When off, only you can see them.|Los usuarios registrados pueden encontrarte y ver tus publicaciones e historias. Si está apagado, solo las ves tú.|Usuários cadastrados podem encontrar você e ver posts e stories. Desligado, só você vê.
Grazie, la segnalazione è arrivata. La controlliamo e ti avvisiamo della decisione.|Thank you, we received your report. We will review it and tell you the decision.|Gracias, recibimos tu denuncia. La revisaremos y te avisaremos de la decisión.|Obrigado, recebemos sua denúncia. Vamos analisá-la e avisar você da decisão.
Guarda le storie|Watch stories|Ver historias|Ver stories
Guarda storia|Watch story|Ver historia|Ver story
Hai bloccato questo utente|You blocked this user|Has bloqueado a este usuario|Você bloqueou este usuário
Hai già premiato oggi: potrai farlo di nuovo domani.|You already gave a cup here today: try again tomorrow.|Ya diste una copa hoy: podrás hacerlo de nuevo mañana.|Você já deu uma taça hoje: poderá dar de novo amanhã.
Hai già usato le 3 coppe di oggi: tornano a mezzanotte|You have used today’s 3 cups: new ones at midnight|Ya usaste las 3 copas de hoy: vuelven a medianoche|Você já usou as 3 taças de hoje: elas voltam à meia-noite
Hai già usato le 3 coppe di oggi: tornano a mezzanotte.|You have used today’s 3 cups: new ones at midnight.|Ya usaste las 3 copas de hoy: vuelven a medianoche.|Você já usou as 3 taças de hoje: elas voltam à meia-noite.
Le hai usate tutte: tornano a mezzanotte|You used them all: new ones at midnight|Las usaste todas: vuelven a medianoche|Você usou todas: elas voltam à meia-noite
Hai inviato molte segnalazioni oggi. Per le urgenze scrivi a info@thestadium.live.|You sent many reports today. For urgent cases write to info@thestadium.live.|Enviaste muchas denuncias hoy. Para urgencias escribe a info@thestadium.live.|Você enviou muitas denúncias hoje. Para urgências escreva para info@thestadium.live.
Ho capito|Got it|Entendido|Entendi
Home|Home|Inicio|Início
I miei dati|My data|Mis datos|Meus dados
I miei post|My posts|Mis publicaciones|Meus posts
I miei tornei|My tournaments|Mis torneos|Meus torneios
I punti per la vittoria devono essere almeno quanto quelli per il pareggio.|Points for a win must be at least as many as for a draw.|Los puntos por victoria no pueden ser menos que los del empate.|Os pontos por vitória não podem ser menos que os do empate.
I tornei possono essere creati solo da maggiorenni.|Only adults can create tournaments.|Solo los mayores de edad pueden crear torneos.|Só maiores de idade podem criar torneios.
Le dirette sono riservate ai maggiorenni.|Live streams are for adults only.|Los directos son solo para mayores de edad.|As transmissões são só para maiores de idade.
I tuoi dati|Your details|Tus datos|Seus dados
I tuoi follower|Your followers|Tus seguidores|Seus seguidores
IN DIRETTA|LIVE|EN DIRECTO|AO VIVO
Il browser non ha il permesso di usare la fotocamera. Premi l’icona accanto all’indirizzo del sito, consenti la fotocamera e riprova.|The browser is not allowed to use the camera. Tap the icon next to the site address, allow the camera and try again.|El navegador no tiene permiso para usar la cámara. Pulsa el icono junto a la dirección del sitio, permite la cámara e inténtalo de nuevo.|O navegador não tem permissão para usar a câmera. Toque no ícone ao lado do endereço do site, permita a câmera e tente de novo.
Il browser non riesce a leggere questa immagine: prova con un file JPG o PNG.|The browser cannot read this image: try a JPG or PNG file.|El navegador no puede leer esta imagen: prueba con un archivo JPG o PNG.|O navegador não consegue ler esta imagem: tente um arquivo JPG ou PNG.
Il browser non supporta la condivisione degli allegati: scaricali e condividili manualmente.|The browser cannot share attachments: download and share them yourself.|El navegador no permite compartir adjuntos: descárgalos y compártelos tú.|O navegador não compartilha anexos: baixe e compartilhe manualmente.
Il commento può contenere al massimo 2000 caratteri|Comments can have up to 2000 characters|El comentario admite 2000 caracteres como máximo|O comentário pode ter no máximo 2000 caracteres
Il testo può contenere al massimo 5000 caratteri|Text can have up to 5000 characters|El texto admite 5000 caracteres como máximo|O texto pode ter no máximo 5000 caracteres
Il link non è valido. Prova ad accedere o richiedine uno nuovo.|The link is not valid. Try signing in or request a new one.|El enlace no es válido. Intenta iniciar sesión o pide otro.|O link não é válido. Tente entrar ou peça outro.
Il link è scaduto o già usato. Prova ad accedere: se serve potrai richiederne un altro.|The link has expired or was already used. Try signing in: you can request another if needed.|El enlace caducó o ya se usó. Intenta iniciar sesión: si hace falta podrás pedir otro.|O link expirou ou já foi usado. Tente entrar: se precisar, peça outro.
Il mio profilo|My profile|Mi perfil|Meu perfil
Il post non è più disponibile.|This post is no longer available.|La publicación ya no está disponible.|O post não está mais disponível.
Il calendario non è ancora pronto.|The schedule is not ready yet.|El calendario aún no está listo.|O calendário ainda não está pronto.
Il tuo account è sospeso|Your account is suspended|Tu cuenta está suspendida|Sua conta está suspensa
Il tuo account è sospeso: non puoi pubblicare.|Your account is suspended: you cannot post.|Tu cuenta está suspendida: no puedes publicar.|Sua conta está suspensa: você não pode publicar.
Il tuo account è stato sospeso.|Your account has been suspended.|Tu cuenta ha sido suspendida.|Sua conta foi suspensa.
Il tuo voto|Your vote|Tu voto|Seu voto
Impostazione salvata|Setting saved|Ajuste guardado|Configuração salva
Impostazioni|Settings|Ajustes|Configurações
Post|Posts|Publicaciones|Publicações
Follower|Followers|Seguidores|Seguidores
Torneo|Tournament|Torneo|Torneio
Segui già|Following|Siguiendo|Seguindo
Aggiungi foto|Add photo|Añadir foto|Adicionar foto
Togli foto|Remove photo|Quitar foto|Remover foto
Togliere la foto del torneo?|Remove the tournament photo?|¿Quitar la foto del torneo?|Remover a foto do torneio?
Foto tolta|Photo removed|Foto quitada|Foto removida
Foto del torneo aggiornata|Tournament photo updated|Foto del torneo actualizada|Foto do torneio atualizada
Impossibile salvare la foto.|Could not save the photo.|No se pudo guardar la foto.|Não foi possível salvar a foto.
Scrivi all’organizzatore|Message the organiser|Escribir al organizador|Escrever ao organizador
Ora segui il torneo|You now follow the tournament|Ahora sigues el torneo|Agora você segue o torneio
Non segui più il torneo|You no longer follow the tournament|Ya no sigues el torneo|Você não segue mais o torneio
Chi segue il torneo|Who follows the tournament|Quién sigue el torneo|Quem segue o torneio
Ancora nessun follower. Condividi il torneo per farlo conoscere.|No followers yet. Share the tournament to spread the word.|Aún no hay seguidores. Comparte el torneo para darlo a conocer.|Ainda sem seguidores. Compartilhe o torneio para divulgá-lo.
Alcuni follower hanno un profilo privato e non compaiono.|Some followers have a private profile and are not shown.|Algunos seguidores tienen un perfil privado y no aparecen.|Alguns seguidores têm perfil privado e não aparecem.
Il torneo non ha ancora post: scrivi il primo.|The tournament has no posts yet: write the first one.|El torneo aún no tiene publicaciones: escribe la primera.|O torneio ainda não tem publicações: escreva a primeira.
La Galleria del torneo è vuota: aggiungi la prima foto o il primo video.|The tournament’s Gallery is empty: add the first photo or video.|La Galería del torneo está vacía: añade la primera foto o el primer vídeo.|A Galeria do torneio está vazia: adicione a primeira foto ou o primeiro vídeo.
Pubblichi come torneo:|Posting as tournament:|Publicas como torneo:|Você publica como torneio:
Post pubblicato nella pagina del torneo|Posted on the tournament page|Publicado en la página del torneo|Publicado na página do torneio
ha iniziato a seguire il tuo torneo|started following your tournament|ha empezado a seguir tu torneo|começou a seguir seu torneio
Il torneo che segui ha pubblicato un nuovo post.|The tournament you follow published a new post.|El torneo que sigues ha publicado algo nuevo.|O torneio que você segue publicou algo novo.
Opzioni|Options|Opciones|Opções
Gira il telefono|Turn your phone|Gira el teléfono|Vire o celular
Guarda la diretta e fai un regalo|Watch live and send a gift|Ver el directo y hacer un regalo|Assistir ao vivo e dar um presente
Collega a un torneo (facoltativo)|Link to a tournament (optional)|Vincular a un torneo (opcional)|Vincular a um torneio (opcional)
Nessun torneo|No tournament|Ningún torneo|Nenhum torneio
La diretta comparirà nella pagina del torneo e ogni spettatore potrà fargli un regalo.|The live stream will appear on the tournament page and every viewer can send it a gift.|El directo aparecerá en la página del torneo y cada espectador podrá hacerle un regalo.|A transmissão aparecerá na página do torneio e cada espectador poderá dar um presente a ele.
Il torneo è concluso: la diretta non verrà collegata.|The tournament is over: the live stream will not be linked.|El torneo ha terminado: el directo no se vinculará.|O torneio terminou: a transmissão não será vinculada.
Non puoi trasmettere per questo torneo.|You cannot stream for this tournament.|No puedes transmitir para este torneo.|Você não pode transmitir para este torneio.
Se la diretta riguarda tutto il torneo, premi «Diretta» nella Home o nella pagina del torneo e scegli il torneo: ogni spettatore potrà fargli un regalo.|If the stream covers the whole tournament, press “Live” on the Home or on the tournament page and choose the tournament: every viewer can send it a gift.|Si el directo es de todo el torneo, pulsa «Directo» en el Inicio o en la página del torneo y elige el torneo: cada espectador podrá hacerle un regalo.|Se a transmissão for de todo o torneio, toque em “Ao vivo” no Início ou na página do torneio e escolha o torneio: cada espectador poderá dar um presente a ele.
Indietro|Back|Atrás|Voltar
Indirizzo email non accettato.|Email address not accepted.|Dirección de correo no aceptada.|E-mail não aceito.
Indirizzo o zona (facoltativo)|Address or area (optional)|Dirección o zona (opcional)|Endereço ou região (opcional)
Informativa privacy|Privacy notice|Aviso de privacidad|Aviso de privacidade
Regole per il tuo Paese|Rules for your country|Normas de tu país|Regras do seu país
Informazioni|Information|Información|Informações
Inserisci email e password.|Enter email and password.|Introduce correo y contraseña.|Digite e-mail e senha.
Inserisci la password.|Enter your password.|Introduce la contraseña.|Digite a senha.
Inserisci l’email usata per registrarti.|Enter the email you signed up with.|Introduce el correo con el que te registraste.|Digite o e-mail usado no cadastro.
Inserisci risultato o data|Enter result or date|Añadir resultado o fecha|Inserir resultado ou data
Correggi|Edit|Corregir|Corrigir
Inserisci il risultato di tutte e due le squadre.|Enter the score for both teams.|Introduce el resultado de los dos equipos.|Digite o resultado dos dois times.
Inserisci un indirizzo email valido|Enter a valid email address|Introduce un correo válido|Digite um e-mail válido
Scrivi un indirizzo email valido.|Enter a valid email address.|Introduce un correo válido.|Digite um e-mail válido.
Installa|Install|Instalar|Instalar
Installa The Stadium|Install The Stadium|Instalar The Stadium|Instalar The Stadium
Installa The Stadium su questo dispositivo|Install The Stadium on this device|Instalar The Stadium en este dispositivo|Instalar o The Stadium neste aparelho
The Stadium è anche un’app|The Stadium is also an app|The Stadium también es una app|The Stadium também é um app
Mettila sul telefono o sul computer|Put it on your phone or computer|Ponla en tu teléfono u ordenador|Coloque no celular ou computador
Apri The Stadium con|Open The Stadium with|Abre The Stadium con|Abra o The Stadium com
Apri il menu con i|Open the menu with the|Abre el menú con los|Abra o menu com os
Premi il pulsante|Tap the|Pulsa el botón|Toque no botão
(il quadrato con la freccia in su).|button (the square with an up arrow).|(el cuadrado con la flecha hacia arriba).|(o quadrado com a seta para cima).
Scegli|Choose|Elige|Escolha
Aggiungi alla schermata Home|Add to Home Screen|Añadir a pantalla de inicio|Adicionar à Tela de Início
e poi|and then|y después|e depois
Premi i|Tap the|Pulsa los|Toque nos
tre puntini|three dots|tres puntos|três pontinhos
in alto a destra.|at the top right.|arriba a la derecha.|no canto superior direito.
Installa app|Install app|Instalar app|Instalar app
oppure|or|o|ou
Aggiungi a schermata Home|Add to Home screen|Añadir a pantalla de inicio|Adicionar à tela inicial
(in Edge è dentro|(in Edge it is under|(en Edge está en|(no Edge fica em
Invia|Send|Enviar|Enviar
Invia di nuovo l’email|Send the email again|Enviar de nuevo el correo|Enviar o e-mail de novo
Invia messaggio|Send message|Enviar mensaje|Enviar mensagem
Invia segnalazione|Send report|Enviar denuncia|Enviar denúncia
Iscritto dal|Member since|Miembro desde|Membro desde
La community|Community|La comunidad|A comunidade
La nuova password deve contenere almeno 8 caratteri.|The new password must have at least 8 characters.|La nueva contraseña debe tener al menos 8 caracteres.|A nova senha deve ter pelo menos 8 caracteres.
La nuova password deve essere diversa da quella attuale.|The new password must be different from the current one.|La nueva contraseña debe ser distinta de la actual.|A nova senha deve ser diferente da atual.
La password attuale non è corretta.|The current password is wrong.|La contraseña actual no es correcta.|A senha atual não está correta.
La password deve contenere almeno 8 caratteri|The password must have at least 8 characters|La contraseña debe tener al menos 8 caracteres|A senha deve ter pelo menos 8 caracteres
La squadra ha partite in calendario: elimina prima quelle.|This team has scheduled matches: delete them first.|El equipo tiene partidos programados: elimínalos primero.|O time tem partidas no calendário: exclua-as primeiro.
La tua pubblicità qui|Your ad here|Tu publicidad aquí|Seu anúncio aqui
La tua storia|Your story|Tu historia|Seu story
Le due password nuove non coincidono.|The two new passwords do not match.|Las dos contraseñas nuevas no coinciden.|As duas senhas novas não coincidem.
Le password non coincidono|The passwords do not match|Las contraseñas no coinciden|As senhas não coincidem
Le iscrizioni a questo torneo sono chiuse.|Sign-ups for this tournament are closed.|Las inscripciones a este torneo están cerradas.|As inscrições deste torneio estão encerradas.
Le iscrizioni in questo Paese non sono ancora aperte|Sign-ups are not open in this country yet|Los registros en este país aún no están abiertos|Os cadastros neste país ainda não estão abertos
Le registrazioni sono temporaneamente chiuse.|Sign-ups are temporarily closed.|Los registros están cerrados temporalmente.|Os cadastros estão temporariamente fechados.
Le tue coppe|Your cups|Tus copas|Suas taças
Le tue coppe di oggi|Your cups today|Tus copas de hoy|Suas taças de hoje
Lingua|Language|Idioma|Idioma
Lingua del sito|Site language|Idioma del sitio|Idioma do site
Link copiato|Link copied|Enlace copiado|Link copiado
Link non valido. Usa il link di un video YouTube o di un canale Twitch.|Invalid link. Use a YouTube video or a Twitch channel link.|Enlace no válido. Usa el de un vídeo de YouTube o un canal de Twitch.|Link inválido. Use o de um vídeo do YouTube ou canal da Twitch.
L’organizzatore non ha ancora scritto il regolamento.|The organiser has not written the rules yet.|El organizador aún no ha escrito el reglamento.|O organizador ainda não escreveu o regulamento.
Mappa|Map|Mapa|Mapa
Messaggi|Messages|Mensajes|Mensagens
Messaggi diretti|Direct messages|Mensajes directos|Mensagens diretas
Mette in pericolo un minorenne|Puts a minor at risk|Pone en peligro a un menor|Coloca um menor em perigo
Mi piace|Like|Me gusta|Curtir
Microfono non disponibile: il video sarà senza audio|Microphone unavailable: the video will have no sound|Micrófono no disponible: el vídeo no tendrá sonido|Microfone indisponível: o vídeo ficará sem som
Modifica|Edit|Editar|Editar
Modifica annullata|Edit cancelled|Edición cancelada|Edição cancelada
Modifica i dati|Edit details|Editar datos|Editar dados
Modifica profilo|Edit profile|Editar perfil|Editar perfil
Modifica torneo|Edit tournament|Editar torneo|Editar torneio
Mostra città e paese|Show city and country|Mostrar ciudad y país|Mostrar cidade e país
Mostra il ruolo|Show role|Mostrar rol|Mostrar função
Mostra lo sport preferito|Show favourite sport|Mostrar deporte favorito|Mostrar esporte favorito
Mostra nome e cognome|Show full name|Mostrar nombre y apellido|Mostrar nome e sobrenome
Motivo:|Reason:|Motivo:|Motivo:
Nascondi|Hide|Ocultar|Ocultar
Navigazione principale|Main navigation|Navegación principal|Navegação principal
Nazione|Country|País|País
Nessun commento.|No comments.|Sin comentarios.|Sem comentários.
Nessun messaggio. Cerca una persona con la lente, apri il suo profilo e premi «Invia messaggio».|No messages. Search for someone, open their profile and tap “Send message”.|No hay mensajes. Busca a alguien con la lupa, abre su perfil y pulsa «Enviar mensaje».|Nenhuma mensagem. Busque alguém pela lupa, abra o perfil e toque em “Enviar mensagem”.
Nessun post dalle persone che segui.|No posts from people you follow.|No hay publicaciones de quienes sigues.|Nenhum post de quem você segue.
Nessuna notifica.|No notifications.|Sin notificaciones.|Sem notificações.
Nessuna fotocamera trovata su questo dispositivo.|No camera found on this device.|No se encontró ninguna cámara en este dispositivo.|Nenhuma câmera encontrada neste aparelho.
Nome|Name|Nombre|Nome
Nome (facoltativo)|First name (optional)|Nombre (opcional)|Nome (opcional)
Nome del campo|Venue name|Nombre del campo|Nome do campo
Nome dell’attività|Business name|Nombre del negocio|Nome do negócio
Nome e cognome|Full name|Nombre y apellido|Nome e sobrenome
Non ha ancora pubblicato post.|No posts yet.|Aún no ha publicado nada.|Ainda não publicou nada.
Non hai ancora pubblicato post.|You have not posted yet.|Aún no has publicado nada.|Você ainda não publicou nada.
Non hai ancora follower.|You have no followers yet.|Aún no tienes seguidores.|Você ainda não tem seguidores.
Non hai bloccato nessuno.|You have not blocked anyone.|No has bloqueado a nadie.|Você não bloqueou ninguém.
Non indicato|Not set|Sin indicar|Não informado
Non puoi dare una coppa qui.|You cannot give a cup here.|No puedes dar una copa aquí.|Você não pode dar uma taça aqui.
Non puoi scrivere a questo utente|You cannot message this user|No puedes escribir a este usuario|Você não pode escrever a este usuário
Non puoi scrivere a questo utente.|You cannot message this user.|No puedes escribir a este usuario.|Você não pode escrever a este usuário.
Non puoi seguire questo utente.|You cannot follow this user.|No puedes seguir a este usuario.|Você não pode seguir este usuário.
Non segui ancora nessuno.|You are not following anyone yet.|Aún no sigues a nadie.|Você ainda não segue ninguém.
Non trovi l’email di conferma? Controlla lo spam o richiedila di nuovo.|Can’t find the confirmation email? Check your spam or request it again.|¿No encuentras el correo de confirmación? Mira en spam o pídelo de nuevo.|Não achou o e-mail de confirmação? Veja o spam ou peça de novo.
Notifiche|Notifications|Notificaciones|Notificações
Nuova email|New email|Nuevo correo|Novo e-mail
Nuova password|New password|Nueva contraseña|Nova senha
Nuovi follower|New followers|Nuevos seguidores|Novos seguidores
Nuovo torneo|New tournament|Nuevo torneo|Novo torneio
Odio o discriminazione|Hate or discrimination|Odio o discriminación|Ódio ou discriminação
Ogni giorno hai 3 coppe per premiare i post, gli utenti e i campi che ti piacciono. A mezzanotte, nell’ora del posto in cui ti trovi, tornano 3: quelle non usate non si accumulano. Allo stesso post, utente o campo puoi darne una al giorno. Le coppe non hanno valore in denaro.|Every day you have 3 cups to reward posts, users and venues you like. At midnight, your local time, you are back to 3: unused cups do not add up. You can give one a day to the same post, user or venue. Cups have no cash value.|Cada día tienes 3 copas para premiar publicaciones, usuarios y campos que te gusten. A medianoche, hora local, vuelves a tener 3: las que no uses no se acumulan. Puedes dar una al día a la misma publicación, usuario o campo. Las copas no tienen valor en dinero.|Todo dia você tem 3 taças para premiar posts, usuários e campos de que gosta. À meia-noite, no seu horário local, voltam a ser 3: as não usadas não se acumulam. Você pode dar uma por dia ao mesmo post, usuário ou campo. As taças não têm valor em dinheiro.
Ogni nome deve avere da 2 a 60 lettere.|Each name must have 2 to 60 letters.|Cada nombre debe tener entre 2 y 60 letras.|Cada nome deve ter de 2 a 60 letras.
Operazione non consentita.|Not allowed.|Operación no permitida.|Operação não permitida.
Organizzatore|Organiser|Organizador|Organizador
Organizzatore: The Stadium (esempio)|Organiser: The Stadium (example)|Organizador: The Stadium (ejemplo)|Organizador: The Stadium (exemplo)
Organizzatore:|Organiser:|Organizador:|Organizador:
Osservatore|Scout|Ojeador|Olheiro
PUBBLICITÀ|ADVERTISEMENT|PUBLICIDAD|PUBLICIDADE
Paese in cui vivi|Country where you live|País en el que vives|País onde você mora
Panchina:|Bench:|Banquillo:|Banco:
Libero|Open|Libre|Livre
Partita aggiornata|Match updated|Partido actualizado|Partida atualizada
Partita aggiunta|Match added|Partido añadido|Partida adicionada
Partita eliminata|Match deleted|Partido eliminado|Partida excluída
Password|Password|Contraseña|Senha
Password aggiornata|Password updated|Contraseña actualizada|Senha atualizada
Password aggiornata.|Password updated.|Contraseña actualizada.|Senha atualizada.
Password attuale|Current password|Contraseña actual|Senha atual
Password dimenticata?|Forgot your password?|¿Olvidaste tu contraseña?|Esqueceu a senha?
Password troppo debole: scegline una più lunga o complessa.|Password too weak: choose a longer or more complex one.|Contraseña demasiado débil: elige una más larga o compleja.|Senha muito fraca: escolha uma mais longa ou complexa.
Per correggerla scrivi a info@thestadium.live|To correct it write to info@thestadium.live|Para corregirla escribe a info@thestadium.live|Para corrigir, escreva para info@thestadium.live
Persone che segui|People you follow|Personas que sigues|Pessoas que você segue
Posizioni indicative: i giocatori sono messi in campo nell’ordine in cui si sono iscritti.|Indicative positions: players are placed in the order they signed up.|Posiciones orientativas: los jugadores aparecen en el orden en que se inscribieron.|Posições indicativas: os jogadores aparecem na ordem em que se inscreveram.
Post aggiornato|Post updated|Publicación actualizada|Post atualizado
Post eliminato|Post deleted|Publicación eliminada|Post excluído
Post pubblicato nel feed e nel profilo|Posted to the feed and your profile|Publicado en el inicio y en tu perfil|Publicado no feed e no perfil
Premio (facoltativo)|Prize (optional)|Premio (opcional)|Prêmio (opcional)
Prima giornata (poi una a settimana)|First round (then one a week)|Primera jornada (luego una por semana)|Primeira rodada (depois uma por semana)
Prima squadra|First team|Primer equipo|Primeiro time
Seconda squadra|Second team|Segundo equipo|Segundo time
Scegli due squadre diverse.|Choose two different teams.|Elige dos equipos distintos.|Escolha dois times diferentes.
Privacy|Privacy|Privacidad|Privacidade
Privacy e sicurezza|Privacy and security|Privacidad y seguridad|Privacidade e segurança
Privato: solo io|Private: only me|Privado: solo yo|Privado: só eu
Pubblico: gli utenti registrati|Public: registered users|Público: usuarios registrados|Público: usuários cadastrados
Profilo|Profile|Perfil|Perfil
Profilo aggiornato|Profile updated|Perfil actualizado|Perfil atualizado
Profilo pubblico|Public profile|Perfil público|Perfil público
Pubblica|Publish|Publicar|Publicar
Pubblica la diretta|Publish live stream|Publicar directo|Publicar transmissão
Pubblica storia|Publish story|Publicar historia|Publicar story
Punti pareggio|Points for a draw|Puntos por empate|Pontos por empate
Punti vittoria|Points for a win|Puntos por victoria|Pontos por vitória
Puoi aggiungere al massimo 5 campi al giorno.|You can add up to 5 venues a day.|Puedes añadir 5 campos al día como máximo.|Você pode adicionar no máximo 5 campos por dia.
Puoi anche bloccare la persona dal suo profilo: non vedrete più i contenuti l’uno dell’altro.|You can also block this person from their profile: you will no longer see each other’s content.|También puedes bloquear a la persona desde su perfil: dejaréis de ver el contenido del otro.|Você também pode bloquear a pessoa no perfil dela: vocês não verão mais o conteúdo um do outro.
Puoi avere al massimo 32 squadre.|You can have up to 32 teams.|Puedes tener 32 equipos como máximo.|Você pode ter no máximo 32 times.
Puoi leggere ma non pubblicare. Se pensi sia un errore, scrivi a info@thestadium.live.|You can read but not post. If you think this is a mistake, write to info@thestadium.live.|Puedes leer pero no publicar. Si crees que es un error, escribe a info@thestadium.live.|Você pode ler, mas não publicar. Se acha que é um erro, escreva para info@thestadium.live.
Questo browser non può registrare video: usa «Aggiungi storia» e scegli un video|This browser cannot record video: use “Add story” and choose a video|Este navegador no puede grabar vídeo: usa «Añadir historia» y elige uno|Este navegador não grava vídeo: use “Adicionar story” e escolha um
Questo campo c’è già.|This venue is already listed.|Este campo ya existe.|Este campo já existe.
Questo contenuto non c’è più.|This content no longer exists.|Este contenido ya no existe.|Este conteúdo não existe mais.
Questo post non contiene testo da copiare.|This post has no text to copy.|Esta publicación no tiene texto para copiar.|Este post não tem texto para copiar.
Questo post non ha un link pubblico. Puoi condividere il testo e, se supportato, gli allegati.|This post has no public link. You can share its text and, where supported, its attachments.|Esta publicación no tiene enlace público. Puedes compartir el texto y, si es posible, los adjuntos.|Este post não tem link público. Você pode compartilhar o texto e, se possível, os anexos.
Questo profilo è privato o non esiste più.|This profile is private or no longer exists.|Este perfil es privado o ya no existe.|Este perfil é privado ou não existe mais.
Questo utente non accetta messaggi.|This user does not accept messages.|Este usuario no acepta mensajes.|Este usuário não aceita mensagens.
Registra il video|Record video|Grabar vídeo|Gravar vídeo
Registrati|Sign up|Registrarse|Cadastrar-se
Regolamento e note|Rules and notes|Reglamento y notas|Regulamento e notas
Ricerca…|Searching…|Buscando…|Buscando…
Rifai|Retake|Repetir|Refazer
Rimuovere il giocatore dal torneo?|Remove the player from the tournament?|¿Quitar al jugador del torneo?|Remover o jogador do torneio?
Rimuovere la foto profilo?|Remove your profile photo?|¿Quitar la foto de perfil?|Remover a foto do perfil?
Rimuovi|Remove|Quitar|Remover
Rimuovi foto|Remove photo|Quitar foto|Remover foto
Ripeti la nuova password|Repeat the new password|Repite la nueva contraseña|Repita a nova senha
Ripeti la password|Repeat the password|Repite la contraseña|Repita a senha
Risultati delle tue partite|Results of your matches|Resultados de tus partidos|Resultados das suas partidas
Ruolo|Role|Rol|Função
SPAZIO DISPONIBILE|SPACE AVAILABLE|ESPACIO DISPONIBLE|ESPAÇO DISPONÍVEL
Spazio Pubblicità|Advertising|Publicidad|Publicidade
Spazi pubblicitari|Advertising spaces|Espacios publicitarios|Espaços publicitários
STADIUM • TORNEI • ATLETI • COMMUNITY • THE WORLD PLAYS HERE •|STADIUM • TOURNAMENTS • ATHLETES • COMMUNITY • THE WORLD PLAYS HERE •|STADIUM • TORNEOS • DEPORTISTAS • COMUNIDAD • THE WORLD PLAYS HERE •|STADIUM • TORNEIOS • ATLETAS • COMUNIDADE • THE WORLD PLAYS HERE •
Salva|Save|Guardar|Salvar
Salva modifiche|Save changes|Guardar cambios|Salvar alterações
Salva password|Save password|Guardar contraseña|Salvar senha
Salva profilo|Save profile|Guardar perfil|Salvar perfil
Salvataggio della foto…|Saving photo…|Guardando la foto…|Salvando a foto…
Sblocca|Unblock|Desbloquear|Desbloquear
Scarica una copia dei miei dati|Download a copy of my data|Descargar una copia de mis datos|Baixar uma cópia dos meus dados
Scatta la foto|Take photo|Hacer la foto|Tirar a foto
Scegli il Paese|Choose your country|Elige tu país|Escolha seu país
Scegli il Paese in cui vivi|Choose the country where you live|Elige el país en el que vives|Escolha o país onde você mora
Scegli il migliore in campo|Choose the best player|Elige al mejor jugador|Escolha o melhor em campo
Scegli per cosa ricevere un avviso nella campanella.|Choose what the bell notifies you about.|Elige de qué te avisa la campana.|Escolha sobre o que o sino avisa você.
Scegli se il profilo è pubblico o privato|Choose whether your profile is public or private|Elige si el perfil es público o privado|Escolha se o perfil é público ou privado
Scegli un motivo.|Choose a reason.|Elige un motivo.|Escolha um motivo.
Scegli una nuova password|Choose a new password|Elige una nueva contraseña|Escolha uma nova senha
Scegli…|Choose…|Elige…|Escolha…
Scrivi almeno una squadra.|Enter at least one team.|Escribe al menos un equipo.|Escreva pelo menos um time.
Scrivi il primo messaggio.|Write the first message.|Escribe el primer mensaje.|Escreva a primeira mensagem.
Scrivi la password attuale.|Enter your current password.|Escribe la contraseña actual.|Digite a senha atual.
Scrivi la tua email qui sopra, poi premi di nuovo «Password dimenticata?».|Enter your email above, then tap “Forgot your password?” again.|Escribe tu correo arriba y pulsa otra vez «¿Olvidaste tu contraseña?».|Digite seu e-mail acima e toque de novo em “Esqueceu a senha?”.
Scrivi nome, città e nazione.|Enter name, city and country.|Escribe nombre, ciudad y país.|Escreva nome, cidade e país.
Scrivi un commento prima di inviarlo.|Write a comment before sending.|Escribe un comentario antes de enviarlo.|Escreva um comentário antes de enviar.
Scrivi un commento...|Write a comment...|Escribe un comentario...|Escreva um comentário...
Scrivi un messaggio...|Write a message...|Escribe un mensaje...|Escreva uma mensagem...
Scrivi un nome di almeno 3 lettere.|Enter a name of at least 3 letters.|Escribe un nombre de al menos 3 letras.|Escreva um nome com pelo menos 3 letras.
Scrivi un titolo|Enter a title|Escribe un título|Escreva um título
Se il profilo è pubblico, gli altri possono scriverti.|If your profile is public, others can message you.|Si tu perfil es público, los demás pueden escribirte.|Se o perfil for público, os outros podem escrever para você.
Se il profilo è pubblico, gli utenti registrati possono scriverti.|If your profile is public, registered users can message you.|Si tu perfil es público, los usuarios registrados pueden escribirte.|Se o perfil for público, usuários cadastrados podem escrever para você.
Se la condivisione degli allegati non è supportata, scaricali e aggiungili sul sito scelto.|If attachments cannot be shared, download them and add them on the site you chose.|Si no se pueden compartir los adjuntos, descárgalos y añádelos en el sitio elegido.|Se não for possível compartilhar os anexos, baixe-os e adicione no site escolhido.
Se l’account è in attesa di conferma, riceverai una nuova email.|If your account is awaiting confirmation, you will get a new email.|Si la cuenta está pendiente de confirmar, recibirás otro correo.|Se a conta estiver aguardando confirmação, você receberá outro e-mail.
Se qualcuno è in pericolo adesso, chiama subito il numero di emergenza del tuo Paese.|If someone is in danger now, call your country’s emergency number immediately.|Si alguien está en peligro ahora, llama de inmediato al número de emergencia de tu país.|Se alguém está em perigo agora, ligue já para o número de emergência do seu país.
Se è pubblico si vedono username, foto, post e storie. Scegli cos’altro mostrare:|If public, your username, photo, posts and stories are visible. Choose what else to show:|Si es público se ven tu usuario, foto, publicaciones e historias. Elige qué más mostrar:|Se for público, aparecem usuário, foto, posts e stories. Escolha o que mais mostrar:
Segna lette|Mark as read|Marcar como leídas|Marcar como lidas
Segnala|Report|Denunciar|Denunciar
Segui|Follow|Seguir|Seguir
Seguiti|Following|Seguidos|Seguindo
seguiti|following|seguidos|seguindo
follower|followers|seguidores|seguidores
follower •|followers •|seguidores •|seguidores •
Smetti di seguire|Unfollow|Dejar de seguir|Deixar de seguir
Sei già in una squadra di questo torneo.|You are already in a team in this tournament.|Ya estás en un equipo de este torneo.|Você já está em um time deste torneio.
Sei in squadra|You are in the team|Estás en el equipo|Você está no time
Sei uscito dalla squadra|You left the team|Has salido del equipo|Você saiu do time
Senza scadenza|No end date|Sin fecha límite|Sem prazo
Serve solo il Paese, per applicare le regole giuste. Nel prossimo passaggio scegli cosa mostrare.|Only the country is required, to apply the right rules. Next you choose what to show.|Solo hace falta el país, para aplicar las normas correctas. En el siguiente paso eliges qué mostrar.|Só o país é obrigatório, para aplicar as regras certas. No próximo passo você escolhe o que mostrar.
Servizio non raggiungibile. Controlla la rete e ricarica la pagina.|Service unavailable. Check your network and reload the page.|Servicio no disponible. Revisa la red y recarga la página.|Serviço indisponível. Verifique a rede e recarregue a página.
Sessione scaduta: accedi di nuovo.|Session expired: sign in again.|Sesión caducada: inicia sesión de nuevo.|Sessão expirada: entre de novo.
Sicurezza|Security|Seguridad|Segurança
Simboli|Symbols|Símbolos|Símbolos
Sostituire la bozza corrente?|Replace the current draft?|¿Sustituir el borrador actual?|Substituir o rascunho atual?
Sponsor|Sponsor|Patrocinador|Patrocinador
Sponsor (facoltativo)|Sponsor (optional)|Patrocinador (opcional)|Patrocinador (opcional)
Sport|Sport|Deporte|Esporte
Sport e identità|Sport and identity|Deporte e identidad|Esporte e identidade
Sport preferito|Favourite sport|Deporte favorito|Esporte favorito
Squadra|Team|Equipo|Time
Squadra eliminata|Team deleted|Equipo eliminado|Time excluído
Squadre|Teams|Equipos|Times
Squadre aggiunte|Teams added|Equipos añadidos|Times adicionados
Squadre, giocatori e risultati sono inventati.|Teams, players and results are made up.|Los equipos, jugadores y resultados son inventados.|Times, jogadores e resultados são inventados.
Aggiungi squadre (una per riga)|Add teams (one per line)|Añade equipos (uno por línea)|Adicione times (um por linha)
Ancora nessuna squadra.|No teams yet.|Todavía no hay equipos.|Ainda não há times.
Ancora nessuna squadra. Aggiungile dalla scheda «Squadre».|No teams yet. Add them in the “Teams” tab.|Todavía no hay equipos. Añádelos en la pestaña «Equipos».|Ainda não há times. Adicione na aba “Times”.
Aggiungi almeno 2 squadre per creare il calendario.|Add at least 2 teams to create the schedule.|Añade al menos 2 equipos para crear el calendario.|Adicione pelo menos 2 times para criar o calendário.
Aggiungi una partita (per esempio la finale)|Add a match (for example the final)|Añadir un partido (por ejemplo, la final)|Adicionar uma partida (por exemplo, a final)
Crea il calendario|Create the schedule|Crear el calendario|Criar o calendário
Genera calendario|Generate schedule|Generar calendario|Gerar calendário
Formula|Format|Formato|Formato
Solo andata|Single round|Solo ida|Só ida
Andata e ritorno|Home and away|Ida y vuelta|Ida e volta
Giornata|Round|Jornada|Rodada
Storia eliminata|Story deleted|Historia eliminada|Story excluído
Storia non disponibile|Story unavailable|Historia no disponible|Story indisponível
Storia pubblicata: sarà visibile per 24 ore|Story published: visible for 24 hours|Historia publicada: visible durante 24 horas|Story publicado: visível por 24 horas
Storie|Stories|Historias|Stories
Storie Live|Stories|Historias|Stories
Storie • 24 ore|Stories • 24 hours|Historias • 24 horas|Stories • 24 horas
24 ore|24 hours|24 horas|24 horas
Te ne resta 1|You have 1 left|Te queda 1|Resta 1
Termini di utilizzo|Terms of use|Términos de uso|Termos de uso
Testo copiato. Gli allegati vanno condivisi separatamente.|Text copied. Share attachments separately.|Texto copiado. Los adjuntos se comparten aparte.|Texto copiado. Compartilhe os anexos separadamente.
Testo da condividere|Text to share|Texto para compartir|Texto para compartilhar
Tifoso|Fan|Aficionado|Torcedor
Titolo|Title|Título|Título
Torna alle conversazioni|Back to conversations|Volver a las conversaciones|Voltar às conversas
Tornei|Tournaments|Torneos|Torneios
Torneo aggiornato|Tournament updated|Torneo actualizado|Torneio atualizado
Torneo creato: aggiungi le squadre|Tournament created: add the teams|Torneo creado: añade los equipos|Torneio criado: adicione os times
Torneo eliminato|Tournament deleted|Torneo eliminado|Torneio excluído
Torneo non trovato|Tournament not found|Torneo no encontrado|Torneio não encontrado
Trofeo di esempio|Example trophy|Trofeo de ejemplo|Troféu de exemplo
Trofeo e 200 €|Trophy and €200|Trofeo y 200 €|Troféu e 200 €
Troppe email inviate. Attendi qualche minuto e riprova.|Too many emails sent. Wait a few minutes and try again.|Demasiados correos enviados. Espera unos minutos e inténtalo de nuevo.|E-mails demais enviados. Espere alguns minutos e tente de novo.
Troppe pubblicazioni in poco tempo. Riprova più tardi.|Too many posts in a short time. Try again later.|Demasiadas publicaciones en poco tiempo. Inténtalo más tarde.|Publicações demais em pouco tempo. Tente mais tarde.
Troppi messaggi in poco tempo. Attendi un minuto.|Too many messages in a short time. Wait a minute.|Demasiados mensajes en poco tiempo. Espera un minuto.|Mensagens demais em pouco tempo. Espere um minuto.
Troppi tentativi. Attendi qualche minuto e riprova.|Too many attempts. Wait a few minutes and try again.|Demasiados intentos. Espera unos minutos e inténtalo de nuevo.|Tentativas demais. Espere alguns minutos e tente de novo.
Truffa, spam o profilo falso|Scam, spam or fake profile|Estafa, spam o perfil falso|Golpe, spam ou perfil falso
Tutti|All|Todos|Todos
Tutti i tornei|All tournaments|Todos los torneos|Todos os torneios
Un tuo contenuto è stato rimosso perché viola le regole.|One of your posts was removed because it breaks the rules.|Se eliminó un contenido tuyo porque incumple las normas.|Um conteúdo seu foi removido por violar as regras.
Abbiamo controllato la tua segnalazione e preso provvedimenti. Grazie.|We reviewed your report and took action. Thank you.|Revisamos tu denuncia y tomamos medidas. Gracias.|Analisamos sua denúncia e tomamos providências. Obrigado.
Abbiamo controllato la tua segnalazione: il contenuto non viola le regole.|We reviewed your report: the content does not break the rules.|Revisamos tu denuncia: el contenido no incumple las normas.|Analisamos sua denúncia: o conteúdo não viola as regras.
Un utente|A user|Un usuario|Um usuário
Usa in un post|Use in a post|Usar en publicación|Usar em um post
Uscire da tutti i telefoni e computer, compreso questo?|Log out of all phones and computers, including this one?|¿Cerrar sesión en todos los teléfonos y ordenadores, incluido este?|Sair de todos os celulares e computadores, inclusive deste?
Uscire dalla squadra? Verranno tolti anche i tuoi voti.|Leave the team? Your votes will be removed too.|¿Salir del equipo? También se quitarán tus votos.|Sair do time? Seus votos também serão removidos.
Username|Username|Usuario|Nome de usuário
Username già in uso. Scegline un altro.|Username already taken. Choose another.|Ese usuario ya existe. Elige otro.|Nome de usuário já em uso. Escolha outro.
Username non valido|Invalid username|Usuario no válido|Nome de usuário inválido
Utente bloccato|User blocked|Usuario bloqueado|Usuário bloqueado
Utente sbloccato|User unblocked|Usuario desbloqueado|Usuário desbloqueado
Utente con profilo privato|User with a private profile|Usuario con perfil privado|Usuário com perfil privado
Utente privato|Private user|Usuario privado|Usuário privado
Utenti|Users|Usuarios|Usuários
Utenti bloccati|Blocked users|Usuarios bloqueados|Usuários bloqueados
Vai in diretta|Go live|Emitir en directo|Entrar ao vivo
Valori non accettati. Controlla i dati (massimo 32 squadre).|Values not accepted. Check the details (up to 32 teams).|Valores no aceptados. Revisa los datos (máximo 32 equipos).|Valores não aceitos. Verifique os dados (máximo 32 times).
Vedi profilo|View profile|Ver perfil|Ver perfil
Violazione di diritti d’autore|Copyright infringement|Infracción de derechos de autor|Violação de direitos autorais
Violenza o minacce|Violence or threats|Violencia o amenazas|Violência ou ameaças
Voto registrato|Vote saved|Voto guardado|Voto registrado
Vuoi aggiungere qualcosa? (facoltativo)|Anything to add? (optional)|¿Quieres añadir algo? (opcional)|Quer acrescentar algo? (opcional)
WhatsApp (solo testo)|WhatsApp (text only)|WhatsApp (solo texto)|WhatsApp (só texto)
ha commentato il tuo post|commented on your post|comentó tu publicación|comentou seu post
ha dato una coppa 🏆 a un tuo post|gave a cup 🏆 to your post|dio una copa 🏆 a tu publicación|deu uma taça 🏆 ao seu post
ha dato una coppa 🏆 a te|gave you a cup 🏆|te dio una copa 🏆|deu uma taça 🏆 para você
ha iniziato a seguirti|started following you|empezó a seguirte|começou a seguir você
ha messo Mi piace al tuo post|liked your post|le gustó tu publicación|curtiu seu post
ha pubblicato il risultato della tua partita|published your match result|publicó el resultado de tu partido|publicou o resultado da sua partida
letto|read|leído|lido
https://youtube.com/live/… oppure https://twitch.tv/…|https://youtube.com/live/… or https://twitch.tv/…|https://youtube.com/live/… o https://twitch.tv/…|https://youtube.com/live/… ou https://twitch.tv/…
È già la tua email.|That is already your email.|Ya es tu correo.|Já é o seu e-mail.
Stai modificando il tuo post: cambia il testo qui sotto e premi «Salva modifiche».|You are editing your post: change the text below and tap “Save changes”.|Estás editando tu publicación: cambia el texto y pulsa «Guardar cambios».|Você está editando seu post: altere o texto abaixo e toque em “Salvar alterações”.
Per te|For you|Para ti|Para você
Recenti|Latest|Recientes|Recentes
Ancora nessun post. Il primo può essere il tuo.|No posts yet. Yours could be the first.|Aún no hay publicaciones. La tuya puede ser la primera.|Ainda não há posts. O seu pode ser o primeiro.
Mostra altri|Show more|Mostrar más|Mostrar mais
Sei in pari|You are all caught up|Estás al día|Você está em dia
Hai visto i consigli di oggi. Torna più tardi o segui nuove persone.|You have seen today’s picks. Come back later or follow new people.|Ya viste las sugerencias de hoy. Vuelve más tarde o sigue a más personas.|Você viu as sugestões de hoje. Volte mais tarde ou siga novas pessoas.
Qui è ancora tutto da scoprire|Everything is still to discover here|Aquí está todo por descubrir|Aqui ainda há tudo para descobrir
Segui qualcuno per vedere i suoi post.|Follow someone to see their posts.|Sigue a alguien para ver sus publicaciones.|Siga alguém para ver os posts.
Aggiorna|Refresh|Actualizar|Atualizar
Persone da seguire|People to follow|Personas para seguir|Pessoas para seguir
Ora lo segui|Now following|Ahora lo sigues|Agora você segue
Questo è un esempio: squadre, giocatori e risultati sono inventati. Serve a far vedere come apparirà un torneo vero.|This is an example: teams, players and results are made up. It shows what a real tournament will look like.|Esto es un ejemplo: equipos, jugadores y resultados son inventados. Muestra cómo se verá un torneo real.|Este é um exemplo: times, jogadores e resultados são inventados. Mostra como será um torneio real.`;
  globalThis.STADIUM_TEXTS = Object.fromEntries(texts.trim().split('\n').map(line => { const [key, ...rest] = line.split('|'); return [key, rest]; }));

  globalThis.STADIUM_PATTERNS = `
Per usare STADIUM devi avere almeno {0} anni|You must be at least {0} to use STADIUM|Debes tener al menos {0} años para usar STADIUM|Você precisa ter pelo menos {0} anos para usar o STADIUM
In questo Paese devi avere almeno {0} anni|In this country you must be at least {0}|En este país debes tener al menos {0} años|Neste país você precisa ter pelo menos {0} anos
Coppa assegnata! Te ne resta 1 per oggi|Cup given! You have 1 left today|¡Copa entregada! Te queda 1 hoy|Taça entregue! Resta 1 hoje
Coppa assegnata! Te ne restano {0} per oggi|Cup given! You have {0} left today|¡Copa entregada! Te quedan {0} hoy|Taça entregue! Restam {0} hoje
Oggi te ne resta 1|You have 1 left today|Hoy te queda 1|Hoje resta 1
Oggi te ne restano {0}|You have {0} left today|Hoy te quedan {0}|Hoje restam {0}
Dai una coppa ({0})|Give a cup ({0})|Dar una copa ({0})|Dar uma taça ({0})
{0} • premiato oggi|{0} • given today|{0} • premiado hoy|{0} • premiado hoje
Dai una coppa. Ricevute: {0}|Give a cup. Received: {0}|Dar una copa. Recibidas: {0}|Dar uma taça. Recebidas: {0}
Coppe ricevute: {0}|Cups received: {0}|Copas recibidas: {0}|Taças recebidas: {0}
Commenta ({0})|Comment ({0})|Comentar ({0})|Comentar ({0})
Post ({0})|Posts ({0})|Publicaciones ({0})|Posts ({0})
Fino al {0}|Until {0}|Hasta el {0}|Até {0}
• Edizione {0} • Concluso: ha vinto {1}|• Edition {0} • Ended: won by {1}|• Edición {0} • Terminado: ganó {1}|• Edição {0} • Encerrado: venceu {1}
• Concluso: ha vinto {0}|• Ended: won by {0}|• Terminado: ganó {0}|• Encerrado: venceu {0}
• Edizione {0}|• Edition {0}|• Edición {0}|• Edição {0}
Edizione {0}|Edition {0}|Edición {0}|Edição {0}
Spareggio: {0}|Tie-break: {0}|Desempate: {0}|Desempate: {0}
Le prime {0}|Top {0}|Los {0} primeros|Os {0} primeiros
Partite di campionato ancora da giocare: {0}|League matches still to be played: {0}|Partidos de liga por jugar: {0}|Partidas do campeonato por jogar: {0}
{0} giocatore|{0} player|{0} jugador|{0} jogador
Regalo inviato {0}|Gift sent {0}|Regalo enviado {0}|Presente enviado {0}
Premio: {0}|Prize: {0}|Premio: {0}|Prêmio: {0}
{0} squadre • {1} partecipanti • Premio: {2}|{0} teams • {1} participants • Prize: {2}|{0} equipos • {1} participantes • Premio: {2}|{0} times • {1} participantes • Prêmio: {2}
{0} squadre • {1} partecipanti|{0} teams • {1} participants|{0} equipos • {1} participantes|{0} times • {1} participantes
Rinnovandolo inizia l’edizione {0}: restano squadre, giocatori, amministratori, coppe e regali ricevuti. Classifica e risultati di oggi vanno nell’albo d’oro.|Renewing starts edition {0}: teams, players, admins, cups and gifts received stay. Today’s standings and results go to the hall of fame.|Al renovarlo empieza la edición {0}: se mantienen equipos, jugadores, administradores, copas y regalos recibidos. La clasificación y los resultados actuales van al palmarés.|Ao renovar começa a edição {0}: times, jogadores, administradores, taças e presentes recebidos permanecem. A classificação e os resultados atuais vão para a galeria de campeões.
Eliminare «{0}» con squadre, risultati, albo d’oro, coppe e regali ricevuti? Non si può annullare.|Delete “{0}” with its teams, results, hall of fame, cups and gifts received? This can’t be undone.|¿Eliminar «{0}» con equipos, resultados, palmarés, copas y regalos recibidos? No se puede deshacer.|Excluir “{0}” com times, resultados, galeria de campeões, taças e presentes recebidos? Não é possível desfazer.
Giornata {0}|Round {0}|Jornada {0}|Rodada {0}
{0} squadre • {1} giocatori|{0} teams • {1} players|{0} equipos • {1} jugadores|{0} times • {1} jogadores
{0} squadre • {1} giocatori • 🏆 {2}|{0} teams • {1} players • 🏆 {2}|{0} equipos • {1} jugadores • 🏆 {2}|{0} times • {1} jogadores • 🏆 {2}
{0} giocatori|{0} players|{0} jugadores|{0} jogadores
Formazione dei {0}|{0} line-up|Alineación de {0}|Escalação dos {0}
Migliore in campo: {0} (1 voto)|Best player: {0} (1 vote)|Mejor jugador: {0} (1 voto)|Melhor em campo: {0} (1 voto)
Migliore in campo: {0} ({1} voti)|Best player: {0} ({1} votes)|Mejor jugador: {0} ({1} votos)|Melhor em campo: {0} ({1} votos)
Vittoria {0} punti, pareggio {1}. A pari punti contano la differenza e poi i punti segnati.|Win {0} points, draw {1}. Ties are decided by difference, then points scored.|Victoria {0} puntos, empate {1}. En caso de igualdad cuenta la diferencia y luego los tantos marcados.|Vitória {0} pontos, empate {1}. Em caso de igualdade valem o saldo e depois os pontos marcados.
Guarda la diretta (carica contenuti di {0})|Watch live (loads content from {0})|Ver el directo (carga contenido de {0})|Assistir ao vivo (carrega conteúdo de {0})
Apri su {0}|Open on {0}|Abrir en {0}|Abrir em {0}
su {0} • dalle {1}|on {0} • since {1}|en {0} • desde las {1}|no {0} • desde {1}
Diretta di {0}|{0}’s live stream|Directo de {0}|Transmissão de {0}
Storia di {0}|{0}’s story|Historia de {0}|Story de {0}
Tu: {0}|You: {0}|Tú: {0}|Você: {0}
Cerca Installa {0}|Look for Install {0}|Busca Instalar {0}|Procure Instalar {0}
Eliminare la squadra {0}?|Delete team {0}?|¿Eliminar el equipo {0}?|Excluir o time {0}?
Eliminare «{0}» con squadre, partite e risultati? Non si può annullare.|Delete “{0}” with its teams, matches and results? This cannot be undone.|¿Eliminar «{0}» con equipos, partidos y resultados? No se puede deshacer.|Excluir “{0}” com times, partidas e resultados? Não é possível desfazer.
Controlla la posta di {0} e apri il link di conferma per attivare l’account. Se eri già registrato, accedi con la tua password.|Check the inbox of {0} and open the confirmation link to activate your account. If you already had an account, sign in with your password.|Revisa el correo de {0} y abre el enlace de confirmación para activar la cuenta. Si ya estabas registrado, inicia sesión con tu contraseña.|Verifique o e-mail {0} e abra o link de confirmação para ativar a conta. Se já tinha cadastro, entre com sua senha.
{0} • Campo di esempio|{0} • Example venue|{0} • Campo de ejemplo|{0} • Campo de exemplo
Impossibile {0}|Something went wrong. Try again.|Algo salió mal. Inténtalo de nuevo.|Algo deu errado. Tente de novo.
{0} non riuscit{1}|That did not work. Try again.|No se pudo completar. Inténtalo de nuevo.|Não foi possível concluir. Tente de novo.
{0} non {1}. Riprova.|That did not work. Try again.|No se pudo completar. Inténtalo de nuevo.|Não foi possível concluir. Tente de novo.`
    .trim().split('\n').map(line => line.split('|'));
})();

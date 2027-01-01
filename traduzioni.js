// italiano | english | español | português | français | العربية. {0} e {1} sono parti variabili.
// Le frasi mancanti restano in italiano. Il pannello degli amministratori è solo in italiano.
(() => {
  const texts = `
2. Giocatori|2. Players|2. Jugadores|2. Jogadores|2. Joueurs|2. اللاعبون
Completa il torneo|Complete your tournament|Completa el torneo|Complete o torneio|Complète le tournoi|أكمل البطولة
➕ Aggiungi|➕ Add|➕ Añadir|➕ Adicionar|➕ Ajouter|➕ إضافة
Giocatori|Players|Jugadores|Jogadores|Joueurs|اللاعبون
Partite|Matches|Partidos|Jogos|Matchs|المباريات
Qui cambi nome, date e premio. Squadre, giocatori e partite si aggiungono dalla pagina del torneo.|Here you change name, dates and prize. Add teams, players and matches from the tournament page.|Aquí cambias nombre, fechas y premio. Los equipos, jugadores y partidos se añaden desde la página del torneo.|Aqui você muda nome, datas e prêmio. Times, jogadores e jogos são adicionados na página do torneio.|Ici tu changes le nom, les dates et le prix. Les équipes, joueurs et matchs s’ajoutent depuis la page du tournoi.|هنا تغيّر الاسم والتواريخ والجائزة. تُضاف الفرق واللاعبون والمباريات من صفحة البطولة.
Il torneo è già iniziato? Va bene: dopo averlo creato puoi aggiungere squadre, giocatori e anche le partite già giocate con il risultato.|Has the tournament already started? That’s fine: once created, you can add teams, players and even matches already played with their results.|¿El torneo ya ha empezado? No pasa nada: después de crearlo puedes añadir equipos, jugadores e incluso los partidos ya jugados con su resultado.|O torneio já começou? Tudo bem: depois de criá-lo você pode adicionar times, jogadores e até os jogos já realizados com o resultado.|Le tournoi a déjà commencé ? Pas de souci : une fois créé, tu peux ajouter équipes, joueurs et même les matchs déjà joués avec leur résultat.|هل بدأت البطولة بالفعل؟ لا بأس: بعد إنشائها يمكنك إضافة الفرق واللاعبين وحتى المباريات التي لُعبت مع نتائجها.
➕ Aggiungi giocatori|➕ Add players|➕ Añadir jugadores|➕ Adicionar jogadores|➕ Ajouter des joueurs|➕ إضافة لاعبين
➕ Aggiungi partite|➕ Add matches|➕ Añadir partidos|➕ Adicionar jogos|➕ Ajouter des matchs|➕ إضافة مباريات
Prima aggiungi almeno una squadra.|First add at least one team.|Primero añade al menos un equipo.|Primeiro adicione pelo menos um time.|Ajoute d’abord au moins une équipe.|أضف فريقًا واحدًا على الأقل أولًا.
Scrivi tu i nomi, anche di chi non è iscritto al sito. Chi è iscritto può anche chiedere di entrare nella squadra.|Write the names yourself, even for people not on the site. Members can also ask to join the team.|Escribe tú los nombres, también de quienes no están registrados. Los registrados también pueden pedir unirse al equipo.|Escreva você os nomes, inclusive de quem não está cadastrado. Quem está cadastrado também pode pedir para entrar no time.|Écris toi-même les noms, même de ceux qui ne sont pas inscrits. Les inscrits peuvent aussi demander à rejoindre l’équipe.|اكتب الأسماء بنفسك، حتى لغير المسجلين في الموقع. ويمكن للمسجلين أيضًا طلب الانضمام إلى الفريق.
Giocatori (uno per riga)|Players (one per line)|Jugadores (uno por línea)|Jogadores (um por linha)|Joueurs (un par ligne)|اللاعبون (واحد في كل سطر)
Puoi mettere il numero di maglia prima del nome. Scrivi solo persone che sono d’accordo; per i minorenni usa solo il nome o un soprannome.|You can put the shirt number before the name. Only add people who agree; for minors use just a first name or nickname.|Puedes poner el dorsal antes del nombre. Escribe solo a personas que estén de acuerdo; para menores usa solo el nombre o un apodo.|Você pode colocar o número da camisa antes do nome. Escreva só pessoas que concordam; para menores use só o primeiro nome ou um apelido.|Tu peux mettre le numéro de maillot avant le nom. N’écris que des personnes d’accord ; pour les mineurs, utilise seulement le prénom ou un surnom.|يمكنك وضع رقم القميص قبل الاسم. اكتب فقط أسماء من يوافقون؛ وللقاصرين استخدم الاسم الأول أو لقبًا فقط.
Aggiungi giocatori|Add players|Añadir jugadores|Adicionar jogadores|Ajouter les joueurs|إضافة لاعبين
Campo (facoltativo)|Venue (optional)|Campo (opcional)|Quadra (opcional)|Terrain (facultatif)|الملعب (اختياري)
Punti prima squadra|First team’s score|Puntos del primer equipo|Pontos do primeiro time|Score de la première équipe|نتيجة الفريق الأول
Punti seconda squadra|Second team’s score|Puntos del segundo equipo|Pontos do segundo time|Score de la deuxième équipe|نتيجة الفريق الثاني
Se la partita non è ancora stata giocata, lascia vuoto il risultato.|If the match has not been played yet, leave the result empty.|Si el partido aún no se ha jugado, deja el resultado vacío.|Se o jogo ainda não aconteceu, deixe o resultado vazio.|Si le match n’a pas encore été joué, laisse le résultat vide.|إذا لم تُلعب المباراة بعد، فاترك النتيجة فارغة.
Aggiungi partita|Add match|Añadir partido|Adicionar jogo|Ajouter le match|إضافة المباراة
Scrivi almeno un giocatore.|Write at least one player.|Escribe al menos un jugador.|Escreva pelo menos um jogador.|Écris au moins un joueur.|اكتب لاعبًا واحدًا على الأقل.
Giocatori aggiunti|Players added|Jugadores añadidos|Jogadores adicionados|Joueurs ajoutés|تمت إضافة اللاعبين
Rimuovere questo giocatore?|Remove this player?|¿Quitar a este jugador?|Remover este jogador?|Retirer ce joueur ?|هل تريد إزالة هذا اللاعب؟
Partita non aggiunta.|Match not added.|Partido no añadido.|Jogo não adicionado.|Match non ajouté.|لم تتم إضافة المباراة.
Giocatori non aggiunti.|Players not added.|Jugadores no añadidos.|Jogadores não adicionados.|Joueurs non ajoutés.|لم تتم إضافة اللاعبين.
In questa squadra c’è già un giocatore con questo nome.|This team already has a player with this name.|En este equipo ya hay un jugador con ese nombre.|Este time já tem um jogador com esse nome.|Cette équipe a déjà un joueur de ce nom.|يوجد في هذا الفريق لاعب بهذا الاسم بالفعل.
Puoi avere al massimo 40 giocatori per squadra.|You can have at most 40 players per team.|Puedes tener como máximo 40 jugadores por equipo.|Você pode ter no máximo 40 jogadores por time.|Tu peux avoir au maximum 40 joueurs par équipe.|الحد الأقصى 40 لاعبًا لكل فريق.
Possono farlo solo gli amministratori di un torneo in corso.|Only administrators of an ongoing tournament can do this.|Solo pueden hacerlo los administradores de un torneo en curso.|Só os administradores de um torneio em andamento podem fazer isso.|Seuls les administrateurs d’un tournoi en cours peuvent le faire.|يمكن لمسؤولي البطولات الجارية فقط القيام بذلك.
Profili che gestisci|Profiles you manage|Perfiles que gestionas|Perfis que você administra|Profils que tu gères|الملفات التي تديرها
Aprine uno per pubblicare, cambiare foto o descrizione.|Open one to post or change its photo or description.|Abre uno para publicar o cambiar la foto o la descripción.|Abra um para publicar ou mudar a foto ou a descrição.|Ouvre-en un pour publier ou changer la photo ou la description.|افتح أحدها للنشر أو لتغيير الصورة أو الوصف.
✏️ Modifica descrizione|✏️ Edit description|✏️ Editar descripción|✏️ Editar descrição|✏️ Modifier la description|✏️ تعديل الوصف
📷 Cambia foto|📷 Change photo|📷 Cambiar foto|📷 Mudar foto|📷 Changer la photo|📷 تغيير الصورة
Descrizione aggiornata|Description updated|Descripción actualizada|Descrição atualizada|Description mise à jour|تم تحديث الوصف
Impossibile caricare i profili.|Could not load the profiles.|No se pudieron cargar los perfiles.|Não foi possível carregar os perfis.|Impossible de charger les profils.|تعذر تحميل الملفات.
Profilo non salvato. Riprova.|Profile not saved. Try again.|Perfil no guardado. Inténtalo de nuevo.|Perfil não salvo. Tente novamente.|Profil non enregistré. Réessaie.|لم يتم حفظ الملف. حاول مرة أخرى.
Pubblicità|Advertisement|Publicidad|Publicidade|Publicité|إعلان
Scrivici|Write to us|Escríbenos|Escreva para nós|Écris-nous|راسلنا
Leggi tutto|Read more|Leer todo|Ler tudo|Lire la suite|اقرأ المزيد
A cosa giochi oggi?|What are you playing today?|¿A qué juegas hoy?|O que você vai jogar hoje?|Tu joues à quoi aujourd’hui ?|ماذا ستلعب اليوم؟
Commenta|Comment|Comentar|Comentar|Commenter|تعليق
‹ Torna alla Home|‹ Back to Home|‹ Volver al inicio|‹ Voltar ao início|‹ Retour à l’accueil|‹ العودة إلى الرئيسية
Link utili|Useful links|Enlaces útiles|Links úteis|Liens utiles|روابط مفيدة
Chi siamo|About us|Quiénes somos|Quem somos|Qui sommes-nous|من نحن
Guide|Guides|Guías|Guias|Guides|أدلة
Crea calendario|Create schedule|Crear calendario|Criar calendário|Créer un calendrier|إنشاء جدول
Termini|Terms|Términos|Termos|Conditions|الشروط
Prima della partita: 15 minuti di riscaldamento|Before the match: a 15-minute warm-up|Antes del partido: 15 minutos de calentamiento|Antes do jogo: 15 minutos de aquecimento|Avant le match : 15 minutes d’échauffement|قبل المباراة: 15 دقيقة من الإحماء
4 minuti: corsa leggera e passi laterali.|4 minutes: light running and side steps.|4 minutos: carrera suave y pasos laterales.|4 minutos: corrida leve e passos laterais.|4 minutes : course légère et pas chassés.|4 دقائق: جري خفيف وخطوات جانبية.
4 minuti: movimenti di caviglie, anche e spalle.|4 minutes: ankle, hip and shoulder movements.|4 minutos: movimientos de tobillos, caderas y hombros.|4 minutos: movimentos de tornozelos, quadris e ombros.|4 minutes : mouvements des chevilles, des hanches et des épaules.|4 دقائق: حركات للكاحلين والوركين والكتفين.
3 minuti: mezzi squat, affondi ed equilibrio.|3 minutes: half squats, lunges and balance.|3 minutos: medias sentadillas, zancadas y equilibrio.|3 minutos: meio agachamento, avanços e equilíbrio.|3 minutes : demi-squats, fentes et équilibre.|3 دقائق: نصف قرفصاء واندفاعات وتوازن.
4 minuti: scatti brevi e gesti con la palla.|4 minutes: short sprints and ball drills.|4 minutos: sprints cortos y gestos con el balón.|4 minutos: piques curtos e gestos com a bola.|4 minutes : courts sprints et gestes avec le ballon.|4 دقائق: انطلاقات قصيرة وحركات بالكرة.
Se senti dolore, fermati. Se hai problemi di salute, parla prima con un medico.|If you feel pain, stop. If you have health problems, talk to a doctor first.|Si sientes dolor, para. Si tienes problemas de salud, habla antes con un médico.|Se sentir dor, pare. Se tiver problemas de saúde, fale antes com um médico.|Si tu as mal, arrête-toi. En cas de problème de santé, parle d’abord à un médecin.|إذا شعرت بألم فتوقف. إذا كانت لديك مشكلات صحية فتحدث أولًا مع طبيب.
Leggi la guida completa|Read the full guide (in Italian)|Lee la guía completa (en italiano)|Leia o guia completo (em italiano)|Lire le guide complet (en italien)|اقرأ الدليل الكامل (بالإيطالية)
Calcio a 5, a 7 e a 11: domande, regole e storie di chi gioca.|5, 7 and 11-a-side football: questions, rules and stories from players.|Fútbol 5, 7 y 11: preguntas, reglas e historias de quienes juegan.|Futebol de 5, 7 e 11: perguntas, regras e histórias de quem joga.|Football à 5, à 7 et à 11 : questions, règles et histoires de joueurs.|كرة القدم الخماسية والسباعية و11: أسئلة وقواعد وقصص اللاعبين.
Campetti, palestre e tornei di basket.|Basketball courts, gyms and tournaments.|Canchas, pabellones y torneos de baloncesto.|Quadras, ginásios e torneios de basquete.|Terrains, gymnases et tournois de basket.|ملاعب وصالات وبطولات كرة السلة.
Pallavolo in palestra e sulla spiaggia.|Indoor and beach volleyball.|Voleibol en pabellón y en la playa.|Vôlei no ginásio e na praia.|Volley en salle et sur la plage.|الكرة الطائرة في الصالة وعلى الشاطئ.
Regole semplici e compagni di gioco per il padel.|Simple padel rules and people to play with.|Reglas sencillas y compañeros de juego para el pádel.|Regras simples e parceiros de jogo para o padel.|Règles simples et partenaires de jeu pour le padel.|قواعد بسيطة وشركاء لعب للبادل.
Curiosità e regole del tennis spiegate facili.|Tennis facts and rules made easy.|Curiosidades y reglas del tenis explicadas fácil.|Curiosidades e regras do tênis explicadas de forma fácil.|Anecdotes et règles du tennis expliquées simplement.|معلومات وقواعد التنس بشرح سهل.
Il cricket per chi lo ama e per chi lo scopre.|Cricket for those who love it and those discovering it.|El críquet para quien lo ama y para quien lo descubre.|O críquete para quem ama e para quem está descobrindo.|Le cricket pour ceux qui l’aiment et ceux qui le découvrent.|الكريكت لمن يحبه ولمن يكتشفه.
Idee e consigli per chi organizza tornei.|Ideas and tips for tournament organisers.|Ideas y consejos para quien organiza torneos.|Ideias e dicas para quem organiza torneios.|Idées et conseils pour ceux qui organisent des tournois.|أفكار ونصائح لمنظمي البطولات.
I campi sportivi da scoprire, in ogni Paese.|Sports venues to discover, in every country.|Las canchas por descubrir, en cada país.|As quadras para descobrir, em cada país.|Les terrains de sport à découvrir, dans chaque pays.|ملاعب رياضية لاكتشافها في كل بلد.
Consigli generali per giocare meglio e con prudenza.|General tips to play better and safely.|Consejos generales para jugar mejor y con prudencia.|Dicas gerais para jogar melhor e com cuidado.|Conseils généraux pour mieux jouer, avec prudence.|نصائح عامة للعب أفضل وبحذر.
Le vostre foto di sport, scelte ogni settimana.|Your sports photos, chosen every week.|Vuestras fotos de deporte, elegidas cada semana.|Suas fotos de esporte, escolhidas toda semana.|Vos photos de sport, choisies chaque semaine.|صوركم الرياضية، نختارها كل أسبوع.
Profilo a cura di The Stadium|Profile run by The Stadium|Perfil a cargo de The Stadium|Perfil mantido por The Stadium|Profil animé par The Stadium|ملف بإشراف The Stadium
Gestito da|Managed by|Gestionado por|Administrado por|Géré par|يديره
📣 Pubblichi come:|📣 Posting as:|📣 Publicas como:|📣 Você publica como:|📣 Tu publies en tant que :|📣 تنشر باسم:
Post pubblicato nel profilo|Post published on the profile|Publicación añadida al perfil|Post publicado no perfil|Publication ajoutée au profil|تم النشر في الملف
ha pubblicato un nuovo post.|published a new post.|ha publicado algo nuevo.|publicou um novo post.|a publié quelque chose de nouveau.|نشر منشورًا جديدًا.
Questo profilo non ha ancora post.|This profile has no posts yet.|Este perfil aún no tiene publicaciones.|Este perfil ainda não tem posts.|Ce profil n’a pas encore de publications.|لا توجد منشورات في هذا الملف بعد.
A 5, a 7 o a 11?|5, 7 or 11 a side?|¿De 5, de 7 o de 11?|De 5, de 7 ou de 11?|À 5, à 7 ou à 11 ?|خماسي أم سباعي أم 11 لاعبًا؟
A 5 tocchi di più la palla, a 11 corri di più. Tu quale preferisci? Scrivilo nei commenti!|In 5-a-side you touch the ball more, in 11-a-side you run more. Which do you prefer? Tell us in the comments!|En fútbol 5 tocas más el balón, en fútbol 11 corres más. ¿Cuál prefieres? ¡Escríbelo en los comentarios!|No de 5 você toca mais na bola, no de 11 corre mais. Qual você prefere? Escreva nos comentários!|À 5 on touche plus le ballon, à 11 on court plus. Tu préfères lequel ? Dis-le en commentaire !|في الخماسي تلمس الكرة أكثر، وفي لعبة 11 تركض أكثر. أيهما تفضّل؟ اكتب ذلك في التعليقات!
Il campetto del cuore|Your favourite court|La cancha de tu vida|A quadra do coração|Le terrain de ton cœur|ملعبك المفضل
Un canestro, un pallone e gli amici. Qual è il campetto più bello della tua città? Dicci dove si trova!|A hoop, a ball and your friends. What is the best court in your city? Tell us where it is!|Una canasta, un balón y los amigos. ¿Cuál es la mejor cancha de tu ciudad? ¡Dinos dónde está!|Uma cesta, uma bola e os amigos. Qual é a quadra mais bonita da sua cidade? Conte onde fica!|Un panier, un ballon et les amis. Quel est le plus beau terrain de ta ville ? Dis-nous où il se trouve !|سلة وكرة وأصدقاء. ما أجمل ملعب في مدينتك؟ أخبرنا أين يقع!
Crea il tuo torneo gratis|Create your tournament for free|Crea tu torneo gratis|Crie seu torneio grátis|Crée ton tournoi gratuitement|أنشئ بطولتك مجانًا
Apri la pagina Tornei, premi «Crea torneo», scegli lo sport e aggiungi le squadre. Poi pubblica partite, risultati, foto e video. Servono 18 anni.|Open the Tournaments page, tap “Create tournament”, choose the sport and add the teams. Then post matches, results, photos and videos. You must be 18.|Abre la página Torneos, pulsa «Crear torneo», elige el deporte y añade los equipos. Luego publica partidos, resultados, fotos y vídeos. Hay que tener 18 años.|Abra a página Torneios, toque em “Criar torneio”, escolha o esporte e adicione as equipes. Depois publique jogos, resultados, fotos e vídeos. É preciso ter 18 anos.|Ouvre la page Tournois, appuie sur « Créer un tournoi », choisis le sport et ajoute les équipes. Publie ensuite matchs, résultats, photos et vidéos. Il faut avoir 18 ans.|افتح صفحة البطولات واضغط «إنشاء بطولة» واختر الرياضة وأضف الفرق. ثم انشر المباريات والنتائج والصور والفيديو. يجب أن يكون عمرك 18 عامًا.
Palestra o spiaggia?|Indoors or on the beach?|¿Pabellón o playa?|Ginásio ou praia?|Gymnase ou plage ?|الصالة أم الشاطئ؟
In palestra si gioca in sei, sulla sabbia in due. Tu dove ti diverti di più?|Indoors you play with six, on the sand with two. Where do you have more fun?|En pabellón se juega de seis, en la arena de dos. ¿Dónde te diviertes más?|No ginásio se joga em seis, na areia em dois. Onde você se diverte mais?|En salle on joue à six, sur le sable à deux. Où t’amuses-tu le plus ?|في الصالة يلعب ستة، وعلى الرمل اثنان. أين تستمتع أكثر؟
La foto della settimana|Photo of the week|La foto de la semana|A foto da semana|La photo de la semaine|صورة الأسبوع
Pubblica nel tuo profilo la tua foto di sport più bella. Ogni settimana ne scegliamo una e, se sei d’accordo, la mostriamo qui.|Post your best sports photo on your profile. Every week we choose one and, if you agree, we show it here.|Publica en tu perfil tu mejor foto de deporte. Cada semana elegimos una y, si estás de acuerdo, la mostramos aquí.|Publique no seu perfil sua foto de esporte mais bonita. Toda semana escolhemos uma e, se você concordar, mostramos aqui.|Publie sur ton profil ta plus belle photo de sport. Chaque semaine nous en choisissons une et, si tu es d’accord, nous la montrons ici.|انشر في ملفك أجمل صورة رياضية لديك. كل أسبوع نختار واحدة، وإذا وافقت نعرضها هنا.
Padel: tre regole per iniziare|Padel: three rules to get started|Pádel: tres reglas para empezar|Padel: três regras para começar|Padel : trois règles pour débuter|البادل: ثلاث قواعد للبداية
Si gioca in quattro. Il servizio si fa dal basso, dopo un rimbalzo. La palla può toccare il vetro, ma prima deve rimbalzare a terra.|You play with four. You serve underarm, after one bounce. The ball can hit the glass, but it must bounce on the ground first.|Se juega de cuatro. El saque se hace por abajo, tras un bote. La bola puede tocar el cristal, pero antes debe botar en el suelo.|Joga-se em quatro. O saque é por baixo, depois de um quique. A bola pode tocar o vidro, mas antes precisa quicar no chão.|On joue à quatre. Le service se fait par en bas, après un rebond. La balle peut toucher la vitre, mais elle doit d’abord rebondir au sol.|يلعب أربعة لاعبين. الإرسال من الأسفل بعد ارتداد واحد. يمكن للكرة أن تلمس الزجاج، لكن يجب أن ترتد على الأرض أولًا.
Gestisci un campo sportivo?|Do you run a sports venue?|¿Gestionas una cancha?|Você administra uma quadra?|Tu gères un terrain de sport ?|هل تدير ملعبًا رياضيًا؟
Fallo conoscere qui: pubblica gratis i tuoi tornei e scrivici a info@thestadium.live. Cerchiamo i primi campi in tutto il mondo.|Let people discover it here: post your tournaments for free and write to info@thestadium.live. We are looking for the first venues around the world.|Dalo a conocer aquí: publica gratis tus torneos y escríbenos a info@thestadium.live. Buscamos las primeras canchas en todo el mundo.|Divulgue aqui: publique seus torneios de graça e escreva para info@thestadium.live. Procuramos as primeiras quadras no mundo todo.|Fais-le connaître ici : publie gratuitement tes tournois et écris-nous à info@thestadium.live. Nous cherchons les premiers terrains dans le monde entier.|عرّف الناس به هنا: انشر بطولاتك مجانًا واكتب إلينا على info@thestadium.live. نبحث عن أول الملاعب في كل أنحاء العالم.
15, 30, 40: lo sapevi?|15, 30, 40: did you know?|15, 30, 40: ¿lo sabías?|15, 30, 40: você sabia?|15, 30, 40 : tu le savais ?|15، 30، 40: هل كنت تعلم؟
I punti del tennis si contano 15, 30, 40 e poi gioco. Sul 40 pari servono due punti di fila per vincere il gioco.|Tennis points go 15, 30, 40 and then game. At 40-all you need two points in a row to win the game.|En el tenis los puntos se cuentan 15, 30, 40 y luego juego. Con 40 iguales hacen falta dos puntos seguidos para ganar el juego.|No tênis os pontos são 15, 30, 40 e depois game. No 40 iguais são precisos dois pontos seguidos para vencer o game.|Au tennis on compte 15, 30, 40 puis jeu. À 40 partout, il faut deux points de suite pour gagner le jeu.|تُحسب نقاط التنس 15 ثم 30 ثم 40 ثم الشوط. عند التعادل 40 تحتاج إلى نقطتين متتاليتين للفوز بالشوط.
Prima di giocare, scaldati|Warm up before you play|Calienta antes de jugar|Aqueça antes de jogar|Échauffe-toi avant de jouer|قم بالإحماء قبل اللعب
Comincia con qualche minuto di corsa leggera, passi laterali, giri di braccia e poi brevi scatti. Se senti dolore, fermati.|Start with a few minutes of light running, side steps, arm circles and then short sprints. If you feel pain, stop.|Empieza con unos minutos de carrera suave, pasos laterales, giros de brazos y luego sprints cortos. Si sientes dolor, para.|Comece com alguns minutos de corrida leve, passos laterais, giros de braços e depois piques curtos. Se sentir dor, pare.|Commence par quelques minutes de course légère, des pas chassés, des cercles de bras puis de courts sprints. Si tu as mal, arrête-toi.|ابدأ ببضع دقائق من الجري الخفيف وخطوات جانبية وتدوير الذراعين ثم انطلاقات قصيرة. إذا شعرت بألم فتوقف.
Il cricket in poche parole|Cricket in a few words|El críquet en pocas palabras|O críquete em poucas palavras|Le cricket en quelques mots|الكريكت باختصار
Due squadre da undici. Una batte e prova a fare più punti possibile, l’altra lancia e cerca di eliminare i battitori. Poi si scambiano i ruoli.|Two teams of eleven. One bats and tries to score as many runs as possible, the other bowls and tries to get the batters out. Then they swap.|Dos equipos de once. Uno batea e intenta hacer todas las carreras posibles, el otro lanza e intenta eliminar a los bateadores. Luego cambian los papeles.|Duas equipes de onze. Uma rebate e tenta fazer o máximo de corridas, a outra lança e tenta eliminar os rebatedores. Depois trocam de papel.|Deux équipes de onze. L’une bat et essaie de marquer le plus de points possible, l’autre lance et essaie d’éliminer les batteurs. Puis on échange les rôles.|فريقان من أحد عشر لاعبًا. أحدهما يضرب ويحاول تسجيل أكبر عدد من النقاط، والآخر يرمي ويحاول إخراج الضاربين. ثم يتبادلان الأدوار.
Il ruolo più difficile|The hardest position|La posición más difícil|A posição mais difícil|Le poste le plus difficile|المركز الأصعب
Portiere, difensore, centrocampista o attaccante: secondo te qual è il ruolo più difficile, e perché?|Goalkeeper, defender, midfielder or striker: which position is the hardest, and why?|Portero, defensa, centrocampista o delantero: ¿cuál es la posición más difícil y por qué?|Goleiro, zagueiro, meio-campista ou atacante: qual é a posição mais difícil e por quê?|Gardien, défenseur, milieu ou attaquant : quel est le poste le plus difficile, et pourquoi ?|حارس أم مدافع أم لاعب وسط أم مهاجم: ما أصعب مركز برأيك ولماذا؟
Cerchi il quarto?|Looking for a fourth player?|¿Te falta el cuarto?|Falta o quarto?|Il te manque un quatrième ?|هل تبحث عن اللاعب الرابع؟
Scrivi la tua città e il tuo livello: magari trovi qui i compagni per la prossima partita.|Write your city and your level: you might find partners for your next match here.|Escribe tu ciudad y tu nivel: quizá encuentres aquí compañeros para el próximo partido.|Escreva sua cidade e seu nível: talvez encontre aqui parceiros para o próximo jogo.|Écris ta ville et ton niveau : tu trouveras peut-être ici des partenaires pour ton prochain match.|اكتب مدينتك ومستواك: قد تجد هنا شركاء لمباراتك القادمة.
Hai già un torneo?|Do you already have a tournament?|¿Ya tienes un torneo?|Você já tem um torneio?|Tu as déjà un tournoi ?|هل لديك بطولة بالفعل؟
Portalo su The Stadium: calendario, classifica e risultati in un solo posto. Raccontaci nei commenti che torneo organizzi.|Bring it to The Stadium: fixtures, table and results in one place. Tell us in the comments about your tournament.|Tráelo a The Stadium: calendario, clasificación y resultados en un solo lugar. Cuéntanos en los comentarios qué torneo organizas.|Traga para o The Stadium: calendário, classificação e resultados em um só lugar. Conte nos comentários que torneio você organiza.|Amène-le sur The Stadium : calendrier, classement et résultats au même endroit. Dis-nous en commentaire quel tournoi tu organises.|انقلها إلى The Stadium: الجدول والترتيب والنتائج في مكان واحد. أخبرنا في التعليقات عن بطولتك.
3 contro 3|3 on 3|3 contra 3|3 contra 3|3 contre 3|3 ضد 3
Mezzo campo, un solo canestro e ritmo altissimo. Nelle regole ufficiali si gioca 10 minuti, ma vince subito chi arriva a 21 punti.|Half a court, one hoop and a very fast pace. Under the official rules you play 10 minutes, but the first team to 21 points wins right away.|Media cancha, una sola canasta y ritmo altísimo. Según las reglas oficiales se juegan 10 minutos, pero gana enseguida quien llega a 21 puntos.|Meia quadra, uma só cesta e ritmo altíssimo. Nas regras oficiais são 10 minutos, mas vence na hora quem chega a 21 pontos.|Un demi-terrain, un seul panier et un rythme très élevé. Selon les règles officielles on joue 10 minutes, mais la première équipe à 21 points gagne aussitôt.|نصف ملعب وسلة واحدة وإيقاع سريع جدًا. في القواعد الرسمية مدة اللعب 10 دقائق، لكن من يصل إلى 21 نقطة يفوز فورًا.
Terra, erba o cemento?|Clay, grass or hard court?|¿Tierra, hierba o pista dura?|Saibro, grama ou quadra dura?|Terre battue, gazon ou dur ?|ترابي أم عشبي أم صلب؟
Sulla terra la palla rallenta, sull’erba scivola via, sul cemento è una via di mezzo. Qual è la tua superficie preferita?|On clay the ball slows down, on grass it skids away, on hard courts it is somewhere in between. Which surface do you like best?|En tierra la bola se frena, en hierba resbala y en pista dura es un término medio. ¿Cuál es tu superficie favorita?|No saibro a bola fica mais lenta, na grama ela desliza, na quadra dura é um meio-termo. Qual é o seu piso favorito?|Sur terre battue la balle ralentit, sur gazon elle fuse, sur dur c’est entre les deux. Quelle est ta surface préférée ?|على الترابي تبطؤ الكرة، وعلى العشب تنزلق بسرعة، والصلب بينهما. ما أرضيتك المفضلة؟
Il tuo campo preferito|Your favourite venue|Tu cancha favorita|Sua quadra favorita|Ton terrain préféré|ملعبك الأحب إليك
Scrivi il nome e la città del campo dove giochi più volentieri: così lo scoprono anche gli altri.|Write the name and city of the venue where you most enjoy playing, so others can discover it too.|Escribe el nombre y la ciudad de la cancha donde más te gusta jugar: así la descubren los demás.|Escreva o nome e a cidade da quadra onde você mais gosta de jogar: assim os outros também a descobrem.|Écris le nom et la ville du terrain où tu préfères jouer : les autres pourront ainsi le découvrir.|اكتب اسم الملعب الذي تحب اللعب فيه ومدينته ليكتشفه الآخرون أيضًا.
Tre tocchi, non di più|Three touches, no more|Tres toques, no más|Três toques, não mais|Trois touches, pas plus|ثلاث لمسات لا أكثر
In palestra ogni squadra può toccare la palla al massimo tre volte prima di mandarla di là. Il tocco del muro non conta.|Indoors, each team can touch the ball up to three times before sending it over. A touch by the block does not count.|En pabellón cada equipo puede tocar el balón como máximo tres veces antes de pasarlo. El toque del bloqueo no cuenta.|No ginásio cada equipe pode tocar na bola no máximo três vezes antes de passá-la. O toque do bloqueio não conta.|En salle, chaque équipe peut toucher le ballon trois fois au maximum avant de le renvoyer. La touche du contre ne compte pas.|في الصالة يمكن لكل فريق لمس الكرة ثلاث مرات كحد أقصى قبل إرسالها. لمسة حائط الصد لا تُحسب.
Dove giochi a cricket?|Where do you play cricket?|¿Dónde juegas al críquet?|Onde você joga críquete?|Où joues-tu au cricket ?|أين تلعب الكريكت؟
Parchi, cortili o campi veri: raccontaci dove giochi e con chi. Se non hai mai provato, chiedi qui!|Parks, backyards or real grounds: tell us where you play and with whom. If you have never tried it, ask here!|Parques, patios o campos de verdad: cuéntanos dónde juegas y con quién. Si nunca lo has probado, ¡pregunta aquí!|Parques, quintais ou campos de verdade: conte onde você joga e com quem. Se nunca experimentou, pergunte aqui!|Parcs, cours ou vrais terrains : dis-nous où tu joues et avec qui. Si tu n’as jamais essayé, demande ici !|حدائق أو ساحات أو ملاعب حقيقية: أخبرنا أين تلعب ومع من. إذا لم تجرب من قبل فاسأل هنا!
Bere quando fai sport|Drinking when you play sport|Beber cuando haces deporte|Beber água no esporte|Boire quand tu fais du sport|الشرب أثناء الرياضة
Tieni l’acqua a portata di mano e bevi a piccoli sorsi prima, durante e dopo. Con il caldo fai più pause.|Keep water within reach and take small sips before, during and after. In hot weather take more breaks.|Ten agua a mano y bebe a sorbos pequeños antes, durante y después. Con calor, haz más pausas.|Deixe a água por perto e beba em pequenos goles antes, durante e depois. No calor, faça mais pausas.|Garde de l’eau à portée de main et bois par petites gorgées avant, pendant et après. Quand il fait chaud, fais plus de pauses.|اجعل الماء في متناول يدك واشرب رشفات صغيرة قبل اللعب وأثناءه وبعده. وفي الحر خذ استراحات أكثر.
Prima di pubblicare una foto|Before you post a photo|Antes de publicar una foto|Antes de publicar uma foto|Avant de publier une photo|قبل أن تنشر صورة
Chiedi il permesso alle persone che si riconoscono. Per i minorenni serve il consenso dei genitori. È una questione di rispetto.|Ask permission from the people who can be recognised. For minors you need their parents’ consent. It is a matter of respect.|Pide permiso a las personas que se reconocen. Para los menores hace falta el consentimiento de los padres. Es una cuestión de respeto.|Peça permissão às pessoas que aparecem de forma reconhecível. Para menores é preciso o consentimento dos pais. É uma questão de respeito.|Demande la permission aux personnes reconnaissables. Pour les mineurs, il faut l’accord des parents. C’est une question de respect.|اطلب الإذن من الأشخاص الذين يمكن التعرف عليهم. وللقاصرين تلزم موافقة الوالدين. إنها مسألة احترام.
Foto e video|Photos and videos|Fotos y vídeos|Fotos e vídeos|Photos et vidéos|الصور والفيديو
Leggi, accetta e firma|Read, accept and sign|Lee, acepta y firma|Leia, aceite e assine|Lis, accepte et signe|اقرأ ووافق ووقّع
Apri i documenti, spunta le tre caselle e firma con il tuo nome.|Open the documents, tick the three boxes and sign with your name.|Abre los documentos, marca las tres casillas y firma con tu nombre.|Abra os documentos, marque as três caixas e assine com seu nome.|Ouvre les documents, coche les trois cases et signe avec ton nom.|افتح المستندات، وحدد المربعات الثلاثة، ووقّع باسمك.
Ho letto l’|I have read the|He leído el|Li o|J’ai lu la|لقد قرأت
Pubblicherò solo foto e video di persone che sono d’accordo. Per i minorenni avrò il consenso dei genitori: sotto i 14 anni di entrambi.|I will only publish photos and videos of people who agree. For minors I will have their parents’ consent: under 14, from both parents.|Solo publicaré fotos y vídeos de personas que estén de acuerdo. Para los menores tendré el consentimiento de los padres: de ambos si tienen menos de 14 años.|Só publicarei fotos e vídeos de pessoas que concordem. Para menores terei o consentimento dos pais: de ambos se tiverem menos de 14 anos.|Je publierai seulement des photos et vidéos de personnes d’accord. Pour les mineurs, j’aurai l’accord des parents : des deux s’ils ont moins de 14 ans.|سأنشر فقط صور وفيديوهات أشخاص موافقين. للقاصرين سأحصل على موافقة الوالدين: موافقة كليهما لمن هم دون 14 عامًا.
Firma: scrivi nome e cognome|Signature: type your first and last name|Firma: escribe nombre y apellidos|Assinatura: escreva nome e sobrenome|Signature : écris ton prénom et ton nom|التوقيع: اكتب الاسم واللقب
La firma non è visibile agli altri iscritti. La conserviamo con la data e la versione dei documenti.|Other members cannot see your signature. We keep it with the date and version of the documents.|Los demás miembros no ven tu firma. La guardamos con la fecha y la versión de los documentos.|Os outros membros não veem sua assinatura. Nós a guardamos com a data e a versão dos documentos.|Les autres membres ne voient pas ta signature. Nous la conservons avec la date et la version des documents.|لا يرى الأعضاء الآخرون توقيعك. نحتفظ به مع تاريخ المستندات وإصدارها.
Firma e crea account|Sign and create account|Firmar y crear cuenta|Assinar e criar conta|Signer et créer le compte|وقّع وأنشئ الحساب
Spunta tutte e tre le caselle per continuare|Tick all three boxes to continue|Marca las tres casillas para continuar|Marque as três caixas para continuar|Coche les trois cases pour continuer|حدد المربعات الثلاثة للمتابعة
Firma scrivendo nome e cognome|Sign by typing your first and last name|Firma escribiendo nombre y apellidos|Assine escrevendo nome e sobrenome|Signe en écrivant ton prénom et ton nom|وقّع بكتابة الاسم واللقب
Gestione|Manage|Gestión|Gestão|Gestion|الإدارة
Scrivi|Message|Escribir|Escrever|Écrire|مراسلة
Sponsorizza|Sponsor|Patrocinar|Patrocinar|Sponsoriser|رعاية
Regali ricevuti|Gifts received|Regalos recibidos|Presentes recebidos|Cadeaux reçus|الهدايا المستلمة
Allenamento|Training|Entreno|Treino|Training|تدريب
Negozio|Shop|Tienda|Loja|Boutique|المتجر
Il tuo allenamento|Your training|Tu entrenamiento|Seu treino|Ton entraînement|تدريبك
Pagina in fase di lavorazione|This page is being built|Página en construcción|Página em construção|Page en cours de préparation|هذه الصفحة قيد الإعداد
Stiamo preparando questa sezione. Torna presto!|We are preparing this section. Come back soon!|Estamos preparando esta sección. ¡Vuelve pronto!|Estamos preparando esta seção. Volte em breve!|Nous préparons cette section. Reviens bientôt !|نحن نجهّز هذا القسم. عد قريبًا!
Spazio disponibile|Space available|Espacio disponible|Espaço disponível|Espace disponible|مساحة متاحة
Presto qui un negozio|A shop is coming here soon|Pronto habrá una tienda aquí|Em breve uma loja aqui|Bientôt une boutique ici|متجر هنا قريبًا
Qui troverai i negozi degli sportivi. Stiamo raccogliendo le prime richieste.|Here you will find shops for sports people. We are collecting the first requests.|Aquí encontrarás tiendas para deportistas. Estamos recogiendo las primeras solicitudes.|Aqui você encontrará lojas para esportistas. Estamos recebendo os primeiros pedidos.|Tu trouveras ici des boutiques pour les sportifs. Nous recevons les premières demandes.|ستجد هنا متاجر للرياضيين. نحن نجمع الطلبات الأولى.
Vuoi vendere i tuoi prodotti?|Want to sell your products?|¿Quieres vender tus productos?|Quer vender seus produtos?|Tu veux vendre tes produits ?|هل تريد بيع منتجاتك؟
Invia una richiesta a The Stadium|Send a request to The Stadium|Envía una solicitud a The Stadium|Envie um pedido ao The Stadium|Envoie une demande à The Stadium|أرسل طلبًا إلى The Stadium
Invia una richiesta a The Stadium per inserire il tuo e-commerce nella piattaforma|Send The Stadium a request to add your online shop to the platform|Envía una solicitud a The Stadium para añadir tu tienda online a la plataforma|Envie um pedido ao The Stadium para incluir sua loja online na plataforma|Envoie une demande à The Stadium pour ajouter ta boutique en ligne à la plateforme|أرسل طلبًا إلى The Stadium لإضافة متجرك الإلكتروني إلى المنصة
Le tue richieste|Your requests|Tus solicitudes|Seus pedidos|Tes demandes|طلباتك
Per vendere sulla piattaforma devi avere almeno 18 anni.|You must be at least 18 to sell on the platform.|Debes tener al menos 18 años para vender en la plataforma.|Você precisa ter pelo menos 18 anos para vender na plataforma.|Tu dois avoir au moins 18 ans pour vendre sur la plateforme.|يجب ألا يقل عمرك عن 18 عامًا للبيع على المنصة.
Nome del negozio|Shop name|Nombre de la tienda|Nome da loja|Nom de la boutique|اسم المتجر
Sito del negozio (facoltativo)|Shop website (optional)|Web de la tienda (opcional)|Site da loja (opcional)|Site de la boutique (facultatif)|موقع المتجر (اختياري)
I tuoi contatti (email o telefono)|Your contact details (email or phone)|Tus datos de contacto (correo o teléfono)|Seus contatos (e-mail ou telefone)|Tes coordonnées (e-mail ou téléphone)|بيانات الاتصال (بريد إلكتروني أو هاتف)
Il tuo messaggio|Your message|Tu mensaje|Sua mensagem|Ton message|رسالتك
Scrivi cosa vendi e in quali Paesi spedisci|Write what you sell and which countries you ship to|Escribe qué vendes y a qué países envías|Escreva o que você vende e para quais países envia|Écris ce que tu vends et vers quels pays tu livres|اكتب ماذا تبيع وإلى أي بلدان تشحن
Contatti e messaggio li legge solo chi gestisce The Stadium, per risponderti. Puoi ritirare la richiesta quando vuoi: verrà cancellata.|Only the people who run The Stadium read your contact details and message, to reply to you. You can withdraw the request at any time: it will be deleted.|Solo quien gestiona The Stadium lee tus datos de contacto y tu mensaje, para responderte. Puedes retirar la solicitud cuando quieras: se eliminará.|Só quem administra o The Stadium lê seus contatos e sua mensagem, para responder. Você pode retirar o pedido quando quiser: ele será apagado.|Seuls les responsables de The Stadium lisent tes coordonnées et ton message, pour te répondre. Tu peux retirer la demande à tout moment : elle sera supprimée.|لا يقرأ بيانات الاتصال والرسالة إلا من يدير The Stadium للرد عليك. يمكنك سحب الطلب متى شئت: وسيُحذف.
Inviare la richiesta non garantisce l’inserimento del negozio.|Sending a request does not guarantee that the shop will be added.|Enviar la solicitud no garantiza que se añada la tienda.|Enviar o pedido não garante a inclusão da loja.|L’envoi de la demande ne garantit pas l’ajout de la boutique.|إرسال الطلب لا يضمن إضافة المتجر.
Invia la richiesta|Send the request|Enviar la solicitud|Enviar o pedido|Envoyer la demande|إرسال الطلب
Richiesta inviata a The Stadium|Request sent to The Stadium|Solicitud enviada a The Stadium|Pedido enviado ao The Stadium|Demande envoyée à The Stadium|تم إرسال الطلب إلى The Stadium
Scrivi il nome del negozio.|Enter the shop name.|Escribe el nombre de la tienda.|Escreva o nome da loja.|Écris le nom de la boutique.|اكتب اسم المتجر.
Scrivi un’email o un numero di telefono valido.|Enter a valid email or phone number.|Escribe un correo o un teléfono válido.|Escreva um e-mail ou telefone válido.|Écris un e-mail ou un numéro de téléphone valide.|اكتب بريدًا إلكترونيًا أو رقم هاتف صالحًا.
Scrivi un messaggio di almeno 10 caratteri.|Write a message of at least 10 characters.|Escribe un mensaje de al menos 10 caracteres.|Escreva uma mensagem de pelo menos 10 caracteres.|Écris un message d’au moins 10 caractères.|اكتب رسالة من 10 أحرف على الأقل.
Valori non accettati. Controlla i dati.|Values not accepted. Check the details.|Valores no aceptados. Revisa los datos.|Valores não aceitos. Verifique os dados.|Valeurs non acceptées. Vérifie les données.|القيم غير مقبولة. تحقق من البيانات.
Hai già 3 richieste in attesa: ritirane una per inviarne un’altra.|You already have 3 pending requests: withdraw one to send another.|Ya tienes 3 solicitudes pendientes: retira una para enviar otra.|Você já tem 3 pedidos em espera: retire um para enviar outro.|Tu as déjà 3 demandes en attente : retires-en une pour en envoyer une autre.|لديك 3 طلبات معلّقة بالفعل: اسحب أحدها لإرسال طلب آخر.
Controllo anti-robot non riuscito. Ricarica la pagina e riprova.|Anti-robot check failed. Reload the page and try again.|La comprobación antirrobots falló. Recarga la página e inténtalo de nuevo.|A verificação antirrobô falhou. Recarregue a página e tente de novo.|La vérification anti-robot a échoué. Recharge la page et réessaie.|فشل التحقق من أنك لست روبوتًا. أعد تحميل الصفحة وحاول مرة أخرى.
Nuovi amici|New friends|Nuevos amigos|Novos amigos|Nouveaux amis|أصدقاء جدد
👥 Nuovi amici|👥 New friends|👥 Nuevos amigos|👥 Novos amigos|👥 Nouveaux amis|👥 أصدقاء جدد
← Torna ai post|← Back to posts|← Volver a las publicaciones|← Voltar às publicações|← Retour aux publications|→ العودة إلى المنشورات
Vogliono seguirti|They want to follow you|Quieren seguirte|Querem seguir você|Ils veulent te suivre|يريدون متابعتك
Profili che non conosci ancora|Profiles you don’t know yet|Perfiles que aún no conoces|Perfis que você ainda não conhece|Profils que tu ne connais pas encore|ملفات لا تعرفها بعد
Conosci già tutti! Torna più tardi: qui compaiono i nuovi iscritti.|You already know everyone! Come back later: new members appear here.|¡Ya conoces a todos! Vuelve más tarde: aquí aparecen los nuevos miembros.|Você já conhece todo mundo! Volte mais tarde: os novos membros aparecem aqui.|Tu connais déjà tout le monde ! Reviens plus tard : les nouveaux membres apparaissent ici.|أنت تعرف الجميع بالفعل! عد لاحقًا: يظهر هنا الأعضاء الجدد.
➕ Invia richiesta|➕ Send request|➕ Enviar solicitud|➕ Enviar pedido|➕ Envoyer une demande|➕ إرسال طلب
Richiesta inviata|Request sent|Solicitud enviada|Pedido enviado|Demande envoyée|تم إرسال الطلب
Ritira la richiesta|Withdraw request|Retirar la solicitud|Retirar o pedido|Retirer la demande|سحب الطلب
Ritirare la richiesta?|Withdraw the request?|¿Retirar la solicitud?|Retirar o pedido?|Retirer la demande ?|هل تريد سحب الطلب؟
Hai troppe richieste in attesa. Riprova più tardi.|You have too many pending requests. Try again later.|Tienes demasiadas solicitudes pendientes. Inténtalo más tarde.|Você tem pedidos demais em espera. Tente mais tarde.|Tu as trop de demandes en attente. Réessaie plus tard.|لديك طلبات معلّقة كثيرة. حاول لاحقًا.
Impossibile caricare le richieste.|Could not load requests.|No se pudieron cargar las solicitudes.|Não foi possível carregar os pedidos.|Impossible de charger les demandes.|تعذّر تحميل الطلبات.
Impossibile caricare le persone.|Could not load people.|No se pudieron cargar las personas.|Não foi possível carregar as pessoas.|Impossible de charger les personnes.|تعذّر تحميل الأشخاص.
vuole seguirti: accetta o rifiuta|wants to follow you: accept or decline|quiere seguirte: acepta o rechaza|quer seguir você: aceite ou recuse|veut te suivre : accepte ou refuse|يريد متابعتك: اقبل أو ارفض
ha accettato la tua richiesta: ora vedi i suoi post|accepted your request: you can now see their posts|ha aceptado tu solicitud: ya ves sus publicaciones|aceitou seu pedido: agora você vê as publicações|a accepté ta demande : tu vois maintenant ses publications|قبل طلبك: يمكنك الآن رؤية منشوراته
Rimuovere questa persona dai tuoi follower? Non riceverà un avviso.|Remove this person from your followers? They won’t be notified.|¿Eliminar a esta persona de tus seguidores? No recibirá ningún aviso.|Remover esta pessoa dos seus seguidores? Ela não será avisada.|Retirer cette personne de tes followers ? Elle ne sera pas prévenue.|هل تريد إزالة هذا الشخص من متابعيك؟ لن يصله إشعار.
Follower rimosso|Follower removed|Seguidor eliminado|Seguidor removido|Follower retiré|تمت إزالة المتابع
Per seguire di nuovo questo profilo privato dovrai inviare un’altra richiesta. Continuare?|To follow this private profile again you’ll need to send another request. Continue?|Para volver a seguir este perfil privado tendrás que enviar otra solicitud. ¿Continuar?|Para seguir este perfil privado de novo você terá que enviar outro pedido. Continuar?|Pour suivre à nouveau ce profil privé, tu devras envoyer une autre demande. Continuer ?|لمتابعة هذا الملف الخاص من جديد عليك إرسال طلب آخر. هل تريد المتابعة؟
Questo profilo non è disponibile.|This profile is not available.|Este perfil no está disponible.|Este perfil não está disponível.|Ce profil n’est pas disponible.|هذا الملف الشخصي غير متاح.
Questo profilo è privato|This profile is private|Este perfil es privado|Este perfil é privado|Ce profil est privé|هذا الملف الشخصي خاص
Vedrai i suoi post quando accetterà la tua richiesta.|You’ll see their posts when they accept your request.|Verás sus publicaciones cuando acepte tu solicitud.|Você verá as publicações quando seu pedido for aceito.|Tu verras ses publications quand ta demande sera acceptée.|سترى منشوراته عندما يقبل طلبك.
Invia una richiesta: se ti accetta, vedrai i suoi post.|Send a request: if they accept, you’ll see their posts.|Envía una solicitud: si te acepta, verás sus publicaciones.|Envie um pedido: se for aceito, você verá as publicações.|Envoie une demande : si elle est acceptée, tu verras ses publications.|أرسل طلبًا: إذا قبله فسترى منشوراته.
Pubblico: tutti gli iscritti vedono i tuoi post|Public: all members see your posts|Público: todos los miembros ven tus publicaciones|Público: todos os membros veem suas publicações|Public : tous les membres voient tes publications|عام: يرى جميع الأعضاء منشوراتك
Privato: vede i tuoi post solo chi accetti|Private: only people you accept see your posts|Privado: solo quien aceptes ve tus publicaciones|Privado: só quem você aceitar vê suas publicações|Privé : seules les personnes que tu acceptes voient tes publications|خاص: يرى منشوراتك من تقبلهم فقط
Username e foto profilo si vedono sempre. Scegli cos’altro mostrare:|Your username and profile photo are always visible. Choose what else to show:|El nombre de usuario y la foto de perfil siempre se ven. Elige qué más mostrar:|O nome de usuário e a foto do perfil sempre aparecem. Escolha o que mais mostrar:|Le nom d’utilisateur et la photo de profil sont toujours visibles. Choisis ce que tu veux montrer d’autre :|اسم المستخدم وصورة الملف ظاهران دائمًا. اختر ما تريد إظهاره أيضًا:
Gli iscritti possono scriverti. Con il profilo privato, solo chi ti segue.|Members can message you. With a private profile, only your followers can.|Los miembros pueden escribirte. Con el perfil privado, solo quien te sigue.|Os membros podem escrever para você. Com o perfil privado, só quem segue você.|Les membres peuvent t’écrire. Avec un profil privé, seulement ceux qui te suivent.|يمكن للأعضاء مراسلتك. مع الملف الخاص، متابعوك فقط.
Tutti gli iscritti vedono i tuoi post e le tue storie. Se è spento li vede solo chi accetti; username e foto profilo restano visibili.|All members see your posts and stories. If off, only people you accept see them; your username and profile photo stay visible.|Todos los miembros ven tus publicaciones e historias. Si está desactivado, solo las ve quien aceptes; el nombre de usuario y la foto siguen visibles.|Todos os membros veem suas publicações e stories. Se estiver desligado, só quem você aceitar vê; o nome de usuário e a foto continuam visíveis.|Tous les membres voient tes publications et tes stories. Si c’est désactivé, seules les personnes que tu acceptes les voient ; le nom d’utilisateur et la photo de profil restent visibles.|يرى جميع الأعضاء منشوراتك وقصصك. عند إيقافه يراها من تقبلهم فقط؛ ويبقى اسم المستخدم وصورة الملف ظاهرين.
Benvenuto in The Stadium|Welcome to The Stadium|Bienvenido a The Stadium|Bem-vindo ao The Stadium|Bienvenue sur The Stadium|مرحبًا بك في The Stadium
Qui trovi tornei, atleti e una community di sportivi. Ti mostriamo come funziona in pochi passi.|Here you’ll find tournaments, athletes and a sports community. We’ll show you how it works in a few steps.|Aquí encuentras torneos, atletas y una comunidad de deportistas. Te mostramos cómo funciona en pocos pasos.|Aqui você encontra torneios, atletas e uma comunidade esportiva. Mostramos como funciona em poucos passos.|Ici, tu trouves des tournois, des athlètes et une communauté de sportifs. Voici comment ça marche en quelques étapes.|ستجد هنا بطولات ورياضيين ومجتمعًا رياضيًا. سنوضح لك كيف يعمل في خطوات قليلة.
La tua pagina|Your page|Tu página|Sua página|Ta page|صفحتك
Nel tuo profilo pubblichi quello che vuoi: nella Bacheca pensieri, foto e video; nella Galleria foto e video con descrizione, luogo e link.|Post whatever you like on your profile: thoughts, photos and videos on your Wall; photos and videos with a description, place and link in your Gallery.|En tu perfil publicas lo que quieras: en el Muro, ideas, fotos y vídeos; en la Galería, fotos y vídeos con descripción, lugar y enlace.|No seu perfil você publica o que quiser: no Mural, ideias, fotos e vídeos; na Galeria, fotos e vídeos com descrição, local e link.|Sur ton profil, tu publies ce que tu veux : sur le Mur, des pensées, photos et vidéos ; dans la Galerie, des photos et vidéos avec description, lieu et lien.|انشر ما تشاء في ملفك الشخصي: أفكارًا وصورًا وفيديوهات على الحائط، وصورًا وفيديوهات مع وصف ومكان ورابط في المعرض.
Le coppe|Cups|Las copas|As taças|Les coupes|الكؤوس
Ogni giorno hai 3 coppe per premiare post, utenti, campi e tornei che ti piacciono. A mezzanotte scadono e ne ricevi altre 3: usale tutte!|Every day you get 3 cups to reward the posts, users, venues and tournaments you like. They expire at midnight and you get 3 more: use them all!|Cada día tienes 3 copas para premiar las publicaciones, usuarios, campos y torneos que te gustan. A medianoche caducan y recibes otras 3: ¡úsalas todas!|Todo dia você tem 3 taças para premiar publicações, usuários, campos e torneios de que gosta. À meia-noite elas expiram e você recebe mais 3: use todas!|Chaque jour, tu as 3 coupes pour récompenser les publications, membres, terrains et tournois qui te plaisent. Elles expirent à minuit et tu en reçois 3 autres : utilise-les toutes !|كل يوم لديك 3 كؤوس لمكافأة المنشورات والمستخدمين والملاعب والبطولات التي تعجبك. تنتهي عند منتصف الليل وتحصل على 3 أخرى: استخدمها كلها!
Le partite in diretta|Live matches|Partidos en directo|Partidas ao vivo|Les matchs en direct|المباريات المباشرة
Nei tornei le partite si possono trasmettere in diretta con YouTube o Twitch. Possono farlo gli amministratori del torneo e le persone scelte da loro, dai 18 anni.|Tournament matches can be streamed live with YouTube or Twitch. Tournament admins and the people they choose can do it, from age 18.|Los partidos de los torneos se pueden transmitir en directo con YouTube o Twitch. Pueden hacerlo los administradores del torneo y las personas que elijan, desde los 18 años.|As partidas dos torneios podem ser transmitidas ao vivo pelo YouTube ou Twitch. Podem fazer isso os administradores do torneio e as pessoas escolhidas por eles, a partir de 18 anos.|Dans les tournois, les matchs peuvent être diffusés en direct avec YouTube ou Twitch, par les administrateurs du tournoi et les personnes qu’ils ont choisies, dès 18 ans.|يمكن بث مباريات البطولات مباشرة عبر YouTube أو Twitch. يمكن لمشرفي البطولة ومن يختارونهم القيام بذلك، من سن 18 عامًا.
I regali|Gifts|Los regalos|Os presentes|Les cadeaux|الهدايا
Mentre guardi una partita in diretta puoi fare un regalo al torneo: uno per ogni diretta. Coppe e regali sono gratuiti e senza valore in denaro.|While watching a live match you can give the tournament a gift: one per live. Cups and gifts are free and have no cash value.|Mientras ves un partido en directo puedes hacer un regalo al torneo: uno por directo. Copas y regalos son gratuitos y sin valor en dinero.|Enquanto assiste a uma partida ao vivo você pode dar um presente ao torneio: um por live. Taças e presentes são gratuitos e sem valor em dinheiro.|Pendant un match en direct, tu peux faire un cadeau au tournoi : un par direct. Les coupes et les cadeaux sont gratuits et n’ont aucune valeur en argent.|أثناء مشاهدة مباراة مباشرة يمكنك تقديم هدية للبطولة: واحدة لكل بث. الكؤوس والهدايا مجانية وليست لها قيمة نقدية.
Salta|Skip|Saltar|Pular|Passer|تخطٍّ
Avanti|Next|Siguiente|Avançar|Suivant|التالي
Inizia|Start|Empezar|Começar|Commencer|ابدأ
Come funziona The Stadium|How The Stadium works|Cómo funciona The Stadium|Como funciona o The Stadium|Comment fonctionne The Stadium|كيف يعمل The Stadium
Descrizione|Description|Descripción|Descrição|Description|الوصف
Rimuovi allegato|Remove attachment|Quitar adjunto|Remover anexo|Retirer la pièce jointe|إزالة المرفق
Bacheca|Wall|Muro|Mural|Mur|الحائط
Galleria|Gallery|Galería|Galeria|Galerie|المعرض
＋ Aggiungi|＋ Add|＋ Añadir|＋ Adicionar|＋ Ajouter|＋ إضافة
＋ Foto o video|＋ Photo or video|＋ Foto o vídeo|＋ Foto ou vídeo|＋ Photo ou vidéo|＋ صورة أو فيديو
Aggiungi alla Galleria|Add to Gallery|Añadir a la Galería|Adicionar à Galeria|Ajouter à la Galerie|إضافة إلى المعرض
Modifica la pubblicazione|Edit post|Editar la publicación|Editar publicação|Modifier la publication|تعديل المنشور
Da 1 a 10 foto o video. La prima è la copertina.|1 to 10 photos or videos. The first one is the cover.|De 1 a 10 fotos o vídeos. La primera es la portada.|De 1 a 10 fotos ou vídeos. A primeira é a capa.|De 1 à 10 photos ou vidéos. La première est la couverture.|من 1 إلى 10 صور أو فيديوهات. الأولى هي الغلاف.
Scrivi quello che vuoi…|Write whatever you like…|Escribe lo que quieras…|Escreva o que quiser…|Écris ce que tu veux…|اكتب ما تشاء…
Luogo (facoltativo)|Place (optional)|Lugar (opcional)|Local (opcional)|Lieu (facultatif)|المكان (اختياري)
Link (facoltativo)|Link (optional)|Enlace (opcional)|Link (opcional)|Lien (facultatif)|الرابط (اختياري)
Es. Stadio San Siro, Milano|E.g. San Siro Stadium, Milan|Ej. Estadio San Siro, Milán|Ex.: Estádio San Siro, Milão|Ex. Stade San Siro, Milan|مثال: ملعب سان سيرو، ميلانو
www.esempio.it|www.example.com|www.ejemplo.com|www.exemplo.com|www.exemple.fr|www.example.com
Non indicare casa tua o la tua scuola: il luogo lo vede chiunque veda il post.|Don’t enter your home or school: anyone who sees the post sees the place.|No indiques tu casa ni tu escuela: quien ve la publicación ve el lugar.|Não indique sua casa nem sua escola: quem vê a publicação vê o local.|N’indique pas ton domicile ni ton école : toute personne qui voit la publication voit le lieu.|لا تكتب عنوان منزلك أو مدرستك: كل من يرى المنشور يرى المكان.
La tua Galleria è vuota: aggiungi la prima foto o il primo video.|Your Gallery is empty: add your first photo or video.|Tu Galería está vacía: añade tu primera foto o vídeo.|Sua Galeria está vazia: adicione a primeira foto ou vídeo.|Ta Galerie est vide : ajoute la première photo ou vidéo.|معرضك فارغ: أضف أول صورة أو فيديو.
Non ha ancora aggiunto foto o video.|No photos or videos yet.|Aún no ha añadido fotos ni vídeos.|Ainda não adicionou fotos nem vídeos.|Aucune photo ou vidéo pour le moment.|لا توجد صور أو فيديوهات بعد.
Apri il post|Open post|Abrir la publicación|Abrir publicação|Ouvrir la publication|فتح المنشور
Chiudere senza pubblicare?|Close without posting?|¿Cerrar sin publicar?|Fechar sem publicar?|Fermer sans publier ?|هل تريد الإغلاق دون نشر؟
Puoi aggiungere al massimo 10 foto o video|You can add up to 10 photos or videos|Puedes añadir como máximo 10 fotos o vídeos|Você pode adicionar no máximo 10 fotos ou vídeos|Tu peux ajouter au maximum 10 photos ou vidéos|يمكنك إضافة 10 صور أو فيديوهات كحد أقصى
Aggiungi almeno una foto o un video|Add at least one photo or video|Añade al menos una foto o un vídeo|Adicione pelo menos uma foto ou vídeo|Ajoute au moins une photo ou une vidéo|أضف صورة أو فيديو واحدًا على الأقل
Il link non è valido: controlla l’indirizzo.|The link is not valid: check the address.|El enlace no es válido: revisa la dirección.|O link não é válido: verifique o endereço.|Le lien n’est pas valide : vérifie l’adresse.|الرابط غير صالح: تحقق من العنوان.
Pubblicato nella Galleria|Posted to Gallery|Publicado en la Galería|Publicado na Galeria|Publié dans la Galerie|تم النشر في المعرض
⚙️ Gestione|⚙️ Manage|⚙️ Gestión|⚙️ Gestão|⚙️ Gestion|⚙️ الإدارة
Playoff|Playoffs|Playoffs|Playoffs|Playoffs|الأدوار الإقصائية
Albo d’oro|Hall of fame|Palmarés|Galeria de campeões|Palmarès|سجل الأبطال
Sei amministratore|You are an admin|Eres administrador|Você é administrador|Tu es administrateur|أنت مشرف
Vincitore|Winner|Ganador|Vencedor|Vainqueur|الفائز
Da definire|To be decided|Por definir|A definir|À définir|يُحدد لاحقًا
Finale|Final|Final|Final|Finale|النهائي
Semifinali|Semi-finals|Semifinales|Semifinais|Demi-finales|نصف النهائي
Quarti di finale|Quarter-finals|Cuartos de final|Quartas de final|Quarts de finale|ربع النهائي
Ottavi di finale|Round of 16|Octavos de final|Oitavas de final|Huitièmes de finale|دور الـ16
Sedicesimi di finale|Round of 32|Dieciseisavos de final|Fase de 32|Seizièmes de finale|دور الـ32
Playoff di esempio|Example playoffs|Playoffs de ejemplo|Playoffs de exemplo|Exemple de playoffs|مثال على الأدوار الإقصائية
Scontri diretti: chi vince passa il turno, chi perde è eliminato.|Knockout: the winner goes through, the loser is out.|Eliminación directa: quien gana pasa, quien pierde queda eliminado.|Mata-mata: quem vence avança, quem perde está eliminado.|Matchs à élimination directe : le vainqueur se qualifie, le perdant est éliminé.|خروج المغلوب: يتأهل الفائز ويخرج الخاسر.
I playoff non sono ancora iniziati.|The playoffs have not started yet.|Los playoffs aún no han empezado.|Os playoffs ainda não começaram.|Les playoffs n’ont pas encore commencé.|لم تبدأ الأدوار الإقصائية بعد.
I playoff non sono ancora iniziati. Creali dalla scheda «Gestione».|The playoffs have not started yet. Create them from the “Manage” tab.|Los playoffs aún no han empezado. Créalos desde la pestaña «Gestión».|Os playoffs ainda não começaram. Crie-os na aba “Gestão”.|Les playoffs n’ont pas encore commencé. Crée-les depuis l’onglet « Gestion ».|لم تبدأ الأدوار الإقصائية بعد. أنشئها من تبويب «الإدارة».
Il calendario non è ancora pronto. Crealo dalla scheda «Gestione».|The schedule is not ready yet. Create it from the “Manage” tab.|El calendario aún no está listo. Créalo desde la pestaña «Gestión».|O calendário ainda não está pronto. Crie-o na aba “Gestão”.|Le calendrier n’est pas encore prêt. Crée-le depuis l’onglet « Gestion ».|جدول المباريات غير جاهز بعد. أنشئه من تبويب «الإدارة».
Ancora nessuna squadra. Aggiungile dalla scheda «Gestione».|No teams yet. Add them from the “Manage” tab.|Aún no hay equipos. Añádelos desde la pestaña «Gestión».|Ainda não há times. Adicione-os na aba “Gestão”.|Aucune équipe pour le moment. Ajoute-les depuis l’onglet « Gestion ».|لا توجد فرق بعد. أضفها من تبويب «الإدارة».
Spareggio (se è parità)|Tie-break (if level)|Desempate (si hay empate)|Desempate (se empatar)|Départage (en cas d’égalité)|كسر التعادل (عند التعادل)
Il risultato si potrà inserire quando si conoscono le due squadre.|You can enter the result once both teams are known.|Podrás poner el resultado cuando se conozcan los dos equipos.|O resultado poderá ser inserido quando os dois times forem conhecidos.|Le résultat pourra être saisi quand les deux équipes seront connues.|يمكنك إدخال النتيجة عندما يُعرف الفريقان.
In parità qualcuno deve passare: scrivi il risultato dello spareggio (rigori o supplementari).|Someone must go through: enter the tie-break score (penalties or extra time).|Alguien debe pasar: escribe el resultado del desempate (penaltis o prórroga).|Alguém precisa avançar: escreva o resultado do desempate (pênaltis ou prorrogação).|En cas d’égalité, une équipe doit se qualifier : indique le résultat du départage (tirs au but ou prolongation).|لا بد أن يتأهل فريق: أدخل نتيجة كسر التعادل (ركلات الترجيح أو الوقت الإضافي).
Il turno successivo è già stato giocato: togli prima quel risultato.|The next round has already been played: remove that result first.|La siguiente ronda ya se jugó: quita antes ese resultado.|A próxima fase já foi jogada: remova antes esse resultado.|Le tour suivant a déjà été joué : retire d’abord ce résultat.|لُعب الدور التالي بالفعل: احذف نتيجته أولًا.
Accetta richieste di iscrizione|Accept join requests|Aceptar solicitudes de inscripción|Aceitar pedidos de inscrição|Accepter les demandes d’inscription|قبول طلبات الانضمام
Classifica e risultati sono visibili a tutti gli iscritti al sito; li modificano solo gli amministratori. Premi e quote li gestisci tu, fuori da The Stadium, rispettando le regole del tuo Paese.|Standings and results are visible to all site members; only admins can change them. You handle prizes and fees yourself, outside The Stadium, following your country’s rules.|La clasificación y los resultados los ven todos los miembros del sitio; solo los administradores los modifican. Los premios y cuotas los gestionas tú, fuera de The Stadium, respetando las normas de tu país.|A classificação e os resultados são visíveis a todos os membros do site; só os administradores os alteram. Prêmios e taxas são geridos por você, fora do The Stadium, respeitando as regras do seu país.|Le classement et les résultats sont visibles par tous les membres du site ; seuls les administrateurs les modifient. Tu gères les prix et les frais toi-même, en dehors de The Stadium, en respectant les règles de ton pays.|الترتيب والنتائج ظاهرة لجميع أعضاء الموقع، ولا يغيّرها إلا المشرفون. تتولى أنت الجوائز والرسوم بنفسك خارج The Stadium وفق قوانين بلدك.
Per giocare scegli una squadra e invia la richiesta: un amministratore deve accettarla. Gli amministratori vedranno il tuo username.|To play, choose a team and send a request: an admin must accept it. The admins will see your username.|Para jugar, elige un equipo y envía la solicitud: un administrador debe aceptarla. Los administradores verán tu nombre de usuario.|Para jogar, escolha um time e envie o pedido: um administrador precisa aceitá-lo. Os administradores verão seu nome de usuário.|Pour jouer, choisis une équipe et envoie ta demande : un administrateur doit l’accepter. Les administrateurs verront ton nom d’utilisateur.|للعب، اختر فريقًا وأرسل طلبًا: يجب أن يقبله أحد المشرفين. سيرى المشرفون اسم المستخدم الخاص بك.
Chiedi di giocare qui|Ask to play here|Pide jugar aquí|Peça para jogar aqui|Demander à jouer ici|اطلب اللعب هنا
Richiesta inviata: aspetta la risposta degli amministratori.|Request sent: wait for the admins’ reply.|Solicitud enviada: espera la respuesta de los administradores.|Pedido enviado: aguarde a resposta dos administradores.|Demande envoyée : attends la réponse des administrateurs.|تم إرسال الطلب: انتظر رد المشرفين.
Richiesta inviata agli amministratori|Request sent to the admins|Solicitud enviada a los administradores|Pedido enviado aos administradores|Demande envoyée aux administrateurs|تم إرسال الطلب إلى المشرفين
Ritira richiesta|Withdraw request|Retirar solicitud|Retirar pedido|Retirer la demande|سحب الطلب
Richiesta ritirata|Request withdrawn|Solicitud retirada|Pedido retirado|Demande retirée|تم سحب الطلب
Richiesta non inviata.|Request not sent.|Solicitud no enviada.|Pedido não enviado.|Demande non envoyée.|لم يُرسل الطلب.
Richiesta non ritirata.|Request not withdrawn.|Solicitud no retirada.|Pedido não retirado.|Demande non retirée.|لم يُسحب الطلب.
Hai troppe richieste in attesa in altri tornei.|You have too many pending requests in other tournaments.|Tienes demasiadas solicitudes pendientes en otros torneos.|Você tem pedidos demais pendentes em outros torneios.|Tu as trop de demandes en attente dans d’autres tournois.|لديك طلبات معلّقة كثيرة في بطولات أخرى.
Richieste di iscrizione|Join requests|Solicitudes de inscripción|Pedidos de inscrição|Demandes d’inscription|طلبات الانضمام
Nessuna richiesta in attesa.|No pending requests.|No hay solicitudes pendientes.|Nenhum pedido pendente.|Aucune demande en attente.|لا توجد طلبات معلّقة.
Le iscrizioni sono chiuse: riaprile da «Dati del torneo».|Sign-ups are closed: reopen them from “Tournament details”.|Las inscripciones están cerradas: ábrelas desde «Datos del torneo».|As inscrições estão encerradas: reabra-as em “Dados do torneio”.|Les inscriptions sont fermées : rouvre-les depuis « Données du tournoi ».|التسجيل مغلق: أعد فتحه من «تفاصيل البطولة».
Accetta|Accept|Aceptar|Aceitar|Accepter|قبول
Rifiuta|Decline|Rechazar|Recusar|Refuser|رفض
Giocatore accettato|Player accepted|Jugador aceptado|Jogador aceito|Joueur accepté|تم قبول اللاعب
Richiesta rifiutata|Request declined|Solicitud rechazada|Pedido recusado|Demande refusée|تم رفض الطلب
Risposta non registrata.|Reply not saved.|Respuesta no guardada.|Resposta não registrada.|Réponse non enregistrée.|لم يُحفظ الرد.
La richiesta non c’è più.|The request is no longer there.|La solicitud ya no existe.|O pedido não existe mais.|La demande n’existe plus.|لم يعد الطلب موجودًا.
1. Squadre|1. Teams|1. Equipos|1. Times|1. Équipes|1. الفرق
3. Partite di campionato|3. League matches|3. Partidos de liga|3. Jogos do campeonato|3. Matchs de championnat|3. مباريات الدوري
4. Playoff a scontri diretti|4. Knockout playoffs|4. Playoffs de eliminación directa|4. Playoffs mata-mata|4. Playoffs à élimination directe|4. الأدوار الإقصائية
5. Concludi il torneo|5. End the tournament|5. Terminar el torneo|5. Encerrar o torneio|5. Terminer le tournoi|5. إنهاء البطولة
Aggiungi almeno 2 squadre.|Add at least 2 teams.|Añade al menos 2 equipos.|Adicione pelo menos 2 times.|Ajoute au moins 2 équipes.|أضف فريقين على الأقل.
Aggiungi una partita, anche già giocata|Add a match, even one already played|Añade un partido, aunque ya se haya jugado|Adicione um jogo, mesmo já realizado|Ajouter un match, même déjà joué|أضف مباراة، حتى لو لُعبت بالفعل
I risultati si inseriscono dalla scheda «Calendario».|Results are entered from the “Schedule” tab.|Los resultados se ponen desde la pestaña «Calendario».|Os resultados são inseridos na aba “Calendário”.|Les résultats se saisissent depuis l’onglet « Calendrier ».|تُدخل النتائج من تبويب «المباريات».
I risultati si inseriscono dalla scheda «Playoff»: chi vince passa da solo al turno successivo.|Results are entered from the “Playoffs” tab: winners move to the next round automatically.|Los resultados se ponen desde la pestaña «Playoffs»: quien gana pasa solo a la siguiente ronda.|Os resultados são inseridos na aba “Playoffs”: quem vence avança automaticamente.|Les résultats se saisissent depuis l’onglet « Playoffs » : le vainqueur passe automatiquement au tour suivant.|تُدخل النتائج من تبويب «الأدوار الإقصائية»: ينتقل الفائزون إلى الدور التالي تلقائيًا.
Squadre che si qualificano|Teams that qualify|Equipos que se clasifican|Times que se classificam|Équipes qualifiées|الفرق المتأهلة
Si parte dalla classifica: la prima incontra l’ultima qualificata, la seconda la penultima e così via.|Based on the standings: first plays the last qualified team, second plays the second-last, and so on.|Según la clasificación: el primero juega contra el último clasificado, el segundo contra el penúltimo, etc.|Com base na classificação: o primeiro enfrenta o último classificado, o segundo o penúltimo, e assim por diante.|On part du classement : la première affronte la dernière qualifiée, la deuxième l’avant-dernière, et ainsi de suite.|حسب الترتيب: يلعب الأول مع آخر المتأهلين، والثاني مع قبل الأخير، وهكذا.
Crea i playoff|Create the playoffs|Crear los playoffs|Criar os playoffs|Créer les playoffs|إنشاء الأدوار الإقصائية
Playoff creati|Playoffs created|Playoffs creados|Playoffs criados|Playoffs créés|تم إنشاء الأدوار الإقصائية
Playoff non creati.|Playoffs not created.|Playoffs no creados.|Playoffs não criados.|Playoffs non créés.|لم تُنشأ الأدوار الإقصائية.
I playoff ci sono già.|The playoffs already exist.|Los playoffs ya existen.|Os playoffs já existem.|Les playoffs existent déjà.|الأدوار الإقصائية موجودة بالفعل.
Elimina i playoff|Delete the playoffs|Eliminar los playoffs|Excluir os playoffs|Supprimer les playoffs|حذف الأدوار الإقصائية
Eliminare i playoff e tutti i loro risultati?|Delete the playoffs and all their results?|¿Eliminar los playoffs y todos sus resultados?|Excluir os playoffs e todos os resultados?|Supprimer les playoffs et tous leurs résultats ?|هل تريد حذف الأدوار الإقصائية وكل نتائجها؟
Playoff eliminati|Playoffs deleted|Playoffs eliminados|Playoffs excluídos|Playoffs supprimés|تم حذف الأدوار الإقصائية
Playoff non eliminati.|Playoffs not deleted.|Playoffs no eliminados.|Playoffs não excluídos.|Playoffs non supprimés.|لم تُحذف الأدوار الإقصائية.
Amministratori|Admins|Administradores|Administradores|Administrateurs|المشرفون
Altri amministratori:|Other admins:|Otros administradores:|Outros administradores:|Autres administrateurs :|مشرفون آخرون:
Al massimo 3, compreso l’organizzatore. Possono accettare i giocatori e modificare squadre, partite e risultati. Solo l’organizzatore sceglie gli altri amministratori ed elimina il torneo.|Up to 3, including the organiser. They can accept players and edit teams, matches and results. Only the organiser chooses the other admins and deletes the tournament.|Máximo 3, incluido el organizador. Pueden aceptar jugadores y modificar equipos, partidos y resultados. Solo el organizador elige a los demás administradores y elimina el torneo.|No máximo 3, incluindo o organizador. Podem aceitar jogadores e alterar times, partidas e resultados. Só o organizador escolhe os outros administradores e exclui o torneio.|3 au maximum, organisateur compris. Ils peuvent accepter les joueurs et modifier équipes, matchs et résultats. Seul l’organisateur choisit les autres administrateurs et supprime le tournoi.|3 كحد أقصى، بمن فيهم المنظم. يمكنهم قبول اللاعبين وتعديل الفرق والمباريات والنتائج. المنظم وحده يختار المشرفين الآخرين ويحذف البطولة.
Username da aggiungere|Username to add|Nombre de usuario que añadir|Nome de usuário a adicionar|Nom d’utilisateur à ajouter|اسم المستخدم المراد إضافته
Scrivi lo username.|Enter the username.|Escribe el nombre de usuario.|Escreva o nome de usuário.|Écris le nom d’utilisateur.|أدخل اسم المستخدم.
Aggiungi amministratore|Add admin|Añadir administrador|Adicionar administrador|Ajouter un administrateur|إضافة مشرف
Amministratore aggiunto|Admin added|Administrador añadido|Administrador adicionado|Administrateur ajouté|تمت إضافة المشرف
Amministratore non aggiunto.|Admin not added.|Administrador no añadido.|Administrador não adicionado.|Administrateur non ajouté.|لم تتم إضافة المشرف.
Amministratore rimosso|Admin removed|Administrador eliminado|Administrador removido|Administrateur retiré|تمت إزالة المشرف
Amministratore non rimosso.|Admin not removed.|Administrador no eliminado.|Administrador não removido.|Administrateur non retiré.|لم تتم إزالة المشرف.
Non puoi aggiungere questa persona: deve essere maggiorenne e avere il profilo pubblico, oppure giocare già nel torneo.|You can’t add this person: they must be an adult with a public profile, or already play in the tournament.|No puedes añadir a esta persona: debe ser mayor de edad y tener el perfil público, o jugar ya en el torneo.|Você não pode adicionar esta pessoa: ela deve ser maior de idade e ter perfil público, ou já jogar no torneio.|Tu ne peux pas ajouter cette personne : elle doit être majeure et avoir un profil public, ou déjà jouer dans le tournoi.|لا يمكنك إضافة هذا الشخص: يجب أن يكون بالغًا وملفه عام، أو أن يكون لاعبًا في البطولة.
È già amministratore.|Already an admin.|Ya es administrador.|Já é administrador.|Cette personne est déjà administrateur.|هو مشرف بالفعل.
Il torneo ha già 3 amministratori.|The tournament already has 3 admins.|El torneo ya tiene 3 administradores.|O torneio já tem 3 administradores.|Le tournoi a déjà 3 administrateurs.|لدى البطولة 3 مشرفين بالفعل.
Rinuncia|Step down|Renunciar|Renunciar|Renoncer|التنحي عن الإشراف
Togliere questo amministratore?|Remove this admin?|¿Quitar este administrador?|Remover este administrador?|Retirer cet administrateur ?|هل تريد إزالة هذا المشرف؟
Rinunciare a gestire questo torneo?|Stop managing this tournament?|¿Dejar de gestionar este torneo?|Deixar de gerir este torneio?|Renoncer à gérer ce tournoi ?|هل تريد التوقف عن إدارة هذه البطولة؟
Non sei più amministratore|You are no longer an admin|Ya no eres administrador|Você não é mais administrador|Tu n’es plus administrateur|لم تعد مشرفًا
Potrai concluderlo dopo aver inserito almeno un risultato.|You can end it after entering at least one result.|Podrás terminarlo tras poner al menos un resultado.|Você poderá encerrá-lo após inserir pelo menos um resultado.|Tu pourras le terminer après avoir saisi au moins un résultat.|يمكنك إنهاؤها بعد إدخال نتيجة واحدة على الأقل.
Prima inserisci il risultato della finale.|Enter the result of the final first.|Pon antes el resultado de la final.|Insira antes o resultado da final.|Saisis d’abord le résultat de la finale.|أدخل نتيجة النهائي أولًا.
Concludi il torneo|End the tournament|Terminar el torneo|Encerrar o torneio|Terminer le tournoi|إنهاء البطولة
Concludere il torneo? I risultati non si potranno più cambiare, a meno di riaprirlo.|End the tournament? Results can no longer be changed unless you reopen it.|¿Terminar el torneo? Los resultados ya no se podrán cambiar, salvo que lo reabras.|Encerrar o torneio? Os resultados não poderão mais ser alterados, a menos que você o reabra.|Terminer le tournoi ? Les résultats ne pourront plus être modifiés, sauf si tu le rouvres.|هل تريد إنهاء البطولة؟ لن يمكن تغيير النتائج إلا إذا أعدت فتحها.
Torneo concluso|Tournament ended|Torneo terminado|Torneio encerrado|Tournoi terminé|انتهت البطولة
Torneo riaperto|Tournament reopened|Torneo reabierto|Torneio reaberto|Tournoi rouvert|أُعيد فتح البطولة
Torneo non aggiornato.|Tournament not updated.|Torneo no actualizado.|Torneio não atualizado.|Tournoi non mis à jour.|لم يتم تحديث البطولة.
Per concludere serve almeno un risultato e, con i playoff, la finale giocata.|To end it you need at least one result and, with playoffs, the final played.|Para terminar hace falta al menos un resultado y, con playoffs, la final jugada.|Para encerrar é preciso pelo menos um resultado e, com playoffs, a final jogada.|Pour terminer, il faut au moins un résultat et, avec les playoffs, une finale jouée.|لإنهائها يلزم نتيجة واحدة على الأقل، ومع الأدوار الإقصائية يجب لعب النهائي.
Data di inizio (facoltativa)|Start date (optional)|Fecha de inicio (opcional)|Data de início (opcional)|Date de début (facultative)|تاريخ البداية (اختياري)
Rinnova il torneo|Renew the tournament|Renovar el torneo|Renovar o torneio|Renouveler le tournoi|تجديد البطولة
Riapri per correggere|Reopen to correct|Reabrir para corregir|Reabrir para corrigir|Rouvrir pour corriger|إعادة الفتح للتصحيح
Iniziare una nuova edizione? La classifica riparte da zero e quella attuale va nell’albo d’oro.|Start a new edition? Standings restart from zero and the current ones go to the hall of fame.|¿Empezar una nueva edición? La clasificación vuelve a cero y la actual va al palmarés.|Começar uma nova edição? A classificação volta a zero e a atual vai para a galeria de campeões.|Commencer une nouvelle édition ? Le classement repart de zéro et l’actuel passe au palmarès.|هل تريد بدء نسخة جديدة؟ يبدأ الترتيب من الصفر وينتقل الحالي إلى سجل الأبطال.
Nuova edizione iniziata|New edition started|Nueva edición iniciada|Nova edição iniciada|Nouvelle édition commencée|بدأت نسخة جديدة
Torneo non rinnovato.|Tournament not renewed.|Torneo no renovado.|Torneio não renovado.|Tournoi non renouvelé.|لم تُجدد البطولة.
Classifica e risultati|Standings and results|Clasificación y resultados|Classificação e resultados|Classement et résultats|الترتيب والنتائج
Dati del torneo|Tournament details|Datos del torneo|Dados do torneio|Données du tournoi|تفاصيل البطولة
Modifica nome, premio e regolamento|Edit name, prize and rules|Editar nombre, premio y reglamento|Editar nome, prêmio e regulamento|Modifier nom, prix et règlement|تعديل الاسم والجائزة والقواعد
Elimina torneo|Delete tournament|Eliminar torneo|Excluir torneio|Supprimer le tournoi|حذف البطولة
Profilo privato|Private profile|Perfil privado|Perfil privado|Profil privé|ملف خاص
ha chiesto di giocare nel tuo torneo|asked to play in your tournament|ha pedido jugar en tu torneo|pediu para jogar no seu torneio|a demandé à jouer dans ton tournoi|طلب اللعب في بطولتك
ha accettato la tua iscrizione al torneo|accepted you into the tournament|ha aceptado tu inscripción en el torneo|aceitou sua inscrição no torneio|a accepté ton inscription au tournoi|قبلك في البطولة
non ha accettato la tua iscrizione al torneo|declined your tournament request|no ha aceptado tu inscripción en el torneo|não aceitou sua inscrição no torneio|n’a pas accepté ton inscription au tournoi|رفض طلبك للبطولة
ti ha scelto come amministratore del suo torneo|made you an admin of their tournament|te ha elegido administrador de su torneo|escolheu você como administrador do torneio|t’a choisi comme administrateur de son tournoi|عيّنك مشرفًا على بطولته
ha dato una coppa 🏆 al tuo torneo|gave your tournament a cup 🏆|ha dado una copa 🏆 a tu torneo|deu uma taça 🏆 ao seu torneio|a donné une coupe 🏆 à ton tournoi|منح بطولتك كأسًا 🏆
Vengono eliminati per sempre profilo, post, storie, messaggi, coppe e i tornei che hai creato, anche per chi vi partecipa. I tornei con un altro amministratore passano a lui.|Your profile, posts, stories, messages, cups and the tournaments you created are deleted forever, also for their players. Tournaments with another admin are handed over to them.|Se eliminan para siempre tu perfil, publicaciones, historias, mensajes, copas y los torneos que creaste, también para quienes participan. Los torneos con otro administrador pasan a él.|Seu perfil, posts, stories, mensagens, taças e os torneios que você criou são excluídos para sempre, também para quem participa. Os torneios com outro administrador passam para ele.|Ton profil, tes publications, stories, messages, coupes et les tournois que tu as créés sont supprimés définitivement, y compris pour les participants. Les tournois qui ont un autre administrateur lui sont transférés.|يُحذف ملفك ومنشوراتك وقصصك ورسائلك وكؤوسك والبطولات التي أنشأتها نهائيًا، حتى بالنسبة للاعبيها. البطولات التي لها مشرف آخر تنتقل إليه.
Diretta in programma|Live scheduled|Directo programado|Live programada|Direct programmé|بث مباشر مبرمج
Guarda la diretta|Watch live|Ver el directo|Assistir à live|Regarder le direct|شاهد البث المباشر
Rivedi la partita|Watch the match again|Volver a ver el partido|Rever a partida|Revoir le match|أعد مشاهدة المباراة
Su questo schermo la diretta si apre direttamente su Twitch. Poi torna qui per il tuo regalo.|On this screen the live opens directly on Twitch. Then come back here for your gift.|En esta pantalla el directo se abre en Twitch. Luego vuelve aquí para tu regalo.|Nesta tela a live abre direto na Twitch. Depois volte aqui para o seu presente.|Sur cet écran, le direct s’ouvre directement sur Twitch. Reviens ensuite ici pour ton cadeau.|على هذه الشاشة يُفتح البث مباشرة على Twitch. ثم عد إلى هنا لتقديم هديتك.
Regalo inviato|Gift sent|Regalo enviado|Presente enviado|Cadeau envoyé|تم إرسال الهدية
Regalo non inviato. Riprova.|Gift not sent. Try again.|Regalo no enviado. Inténtalo de nuevo.|Presente não enviado. Tente novamente.|Cadeau non envoyé. Réessaie.|لم تُرسل الهدية. حاول مرة أخرى.
Hai già fatto il tuo regalo in questa diretta.|You have already given your gift in this live.|Ya has hecho tu regalo en este directo.|Você já deu seu presente nesta live.|Tu as déjà fait ton cadeau pendant ce direct.|لقد قدمت هديتك في هذا البث.
La diretta non è in corso: non si possono fare regali.|The live is not on right now: gifts are not possible.|El directo no está en curso: no se pueden hacer regalos.|A live não está no ar: não é possível dar presentes.|Le direct n’est pas en cours : impossible de faire un cadeau.|البث ليس جاريًا الآن: لا يمكن تقديم الهدايا.
Impossibile caricare i regali.|Could not load gifts.|No se han podido cargar los regalos.|Não foi possível carregar os presentes.|Impossible de charger les cadeaux.|تعذّر تحميل الهدايا.
Impossibile aprire la diretta. Riprova.|Could not open the live. Try again.|No se ha podido abrir el directo. Inténtalo de nuevo.|Não foi possível abrir a live. Tente novamente.|Impossible d’ouvrir le direct. Réessaie.|تعذّر فتح البث. حاول مرة أخرى.
Vai al torneo|Go to the tournament|Ir al torneo|Ir ao torneio|Aller au tournoi|الذهاب إلى البطولة
Aggiungi la diretta|Add the live|Añadir el directo|Adicionar a live|Ajouter le direct|إضافة البث المباشر
Modifica la diretta|Edit the live|Editar el directo|Editar a live|Modifier le direct|تعديل البث المباشر
Link della diretta|Live link|Enlace del directo|Link da live|Lien du direct|رابط البث المباشر
Ho il permesso dell’organizzatore, del campo e delle persone riprese (dei genitori per i minorenni). Non è una partita professionistica.|I have permission from the organiser, the venue and the people filmed (from parents for minors). It is not a professional match.|Tengo permiso del organizador, del campo y de las personas grabadas (de los padres si son menores). No es un partido profesional.|Tenho permissão do organizador, do local e das pessoas filmadas (dos pais, se menores). Não é uma partida profissional.|J’ai l’autorisation de l’organisateur, du terrain et des personnes filmées (des parents pour les mineurs). Ce n’est pas un match professionnel.|لدي إذن من المنظم والملعب والأشخاص الذين يتم تصويرهم (من الوالدين للقاصرين). وهي ليست مباراة احترافية.
Conferma di avere il permesso di trasmettere.|Confirm that you have permission to stream.|Confirma que tienes permiso para transmitir.|Confirme que você tem permissão para transmitir.|Confirme que tu as l’autorisation de diffuser.|أكّد أن لديك إذنًا بالبث.
Salva la diretta|Save the live|Guardar el directo|Salvar a live|Enregistrer le direct|حفظ البث المباشر
Togli la diretta|Remove the live|Quitar el directo|Remover a live|Retirer le direct|إزالة البث المباشر
Togliere la diretta da questa partita?|Remove the live from this match?|¿Quitar el directo de este partido?|Remover a live desta partida?|Retirer le direct de ce match ?|هل تريد إزالة البث من هذه المباراة؟
Diretta aggiunta|Live added|Directo añadido|Live adicionada|Direct ajouté|تمت إضافة البث
Diretta tolta|Live removed|Directo quitado|Live removida|Direct retiré|تمت إزالة البث
Diretta non salvata.|Live not saved.|Directo no guardado.|Live não salva.|Direct non enregistré.|لم يُحفظ البث.
Possono farlo solo gli amministratori maggiorenni di un torneo in corso.|Only adult admins of an ongoing tournament can do this.|Solo pueden hacerlo los administradores mayores de edad de un torneo en curso.|Só administradores maiores de idade de um torneio em andamento podem fazer isso.|Réservé aux administrateurs majeurs d’un tournoi en cours.|يمكن فقط لمشرفي البطولة الجارية البالغين القيام بذلك.
Come si fa|How to do it|Cómo se hace|Como fazer|Comment faire|طريقة القيام بذلك
Come si trasmette una partita|How to stream a match|Cómo transmitir un partido|Como transmitir uma partida|Comment diffuser un match|كيف تبث مباراة
Come trasmettere una partita|How to stream a match|Cómo transmitir un partido|Como transmitir uma partida|Comment diffuser un match|كيف تبث مباراة
Dirette|Lives|Directos|Lives|Directs|البث المباشر
Puoi trasmettere le partite con YouTube o Twitch e mostrarle qui. Durante la diretta ogni spettatore può fare un regalo al torneo.|You can stream matches with YouTube or Twitch and show them here. During the live each viewer can give the tournament a gift.|Puedes transmitir los partidos con YouTube o Twitch y mostrarlos aquí. Durante el directo cada espectador puede hacer un regalo al torneo.|Você pode transmitir as partidas com YouTube ou Twitch e mostrá-las aqui. Durante a live cada espectador pode dar um presente ao torneio.|Tu peux diffuser les matchs avec YouTube ou Twitch et les montrer ici. Pendant le direct, chaque spectateur peut faire un cadeau au tournoi.|يمكنك بث المباريات عبر YouTube أو Twitch وعرضها هنا. أثناء البث يمكن لكل مشاهد تقديم هدية للبطولة.
Prima della partita|Before the match|Antes del partido|Antes da partida|Avant le match|قبل المباراة
Chiedi il permesso all’organizzatore, al campo e ai giocatori. Se ci sono minorenni serve quello scritto dei genitori.|Ask the organiser, the venue and the players for permission. If there are minors you need their parents’ written consent.|Pide permiso al organizador, al campo y a los jugadores. Si hay menores hace falta el permiso escrito de los padres.|Peça permissão ao organizador, ao local e aos jogadores. Se houver menores, é preciso a autorização escrita dos pais.|Demande l’autorisation à l’organisateur, au terrain et aux joueurs. S’il y a des mineurs, il faut l’accord écrit des parents.|اطلب الإذن من المنظم والملعب واللاعبين. إن وُجد قاصرون يلزم إذن خطي من الوالدين.
Attiva le dirette almeno il giorno prima: la prima volta possono servire 24 ore.|Enable live streaming at least the day before: the first time it can take 24 hours.|Activa los directos al menos el día antes: la primera vez puede tardar 24 horas.|Ative as lives pelo menos no dia anterior: na primeira vez pode levar 24 horas.|Active les directs au moins la veille : la première fois, cela peut prendre 24 heures.|فعّل البث المباشر قبل يوم على الأقل: قد يستغرق 24 ساعة في المرة الأولى.
Prepara telefono carico, caricatore portatile, treppiede e una buona connessione.|Get a charged phone, a power bank, a tripod and a good connection.|Prepara el teléfono cargado, una batería externa, un trípode y una buena conexión.|Prepare o telefone carregado, bateria portátil, tripé e uma boa conexão.|Prépare un téléphone chargé, une batterie externe, un trépied et une bonne connexion.|جهّز هاتفًا مشحونًا وبطارية خارجية وحاملًا ثلاثيًا واتصالًا جيدًا.
Fai una prova di un minuto e controlla immagine e audio.|Do a one-minute test and check picture and sound.|Haz una prueba de un minuto y revisa imagen y sonido.|Faça um teste de um minuto e verifique imagem e som.|Fais un essai d’une minute et vérifie l’image et le son.|أجرِ تجربة لمدة دقيقة وتحقق من الصورة والصوت.
YouTube dal telefono|YouTube from your phone|YouTube desde el teléfono|YouTube pelo telefone|YouTube depuis le téléphone|YouTube من الهاتف
Servono almeno 50 iscritti al canale e 16 anni compiuti.|You need at least 50 channel subscribers and to be 16 or older.|Se necesitan al menos 50 suscriptores en el canal y 16 años cumplidos.|São necessários pelo menos 50 inscritos no canal e 16 anos completos.|Il faut au moins 50 abonnés à la chaîne et 16 ans révolus.|يلزم 50 مشتركًا على الأقل في القناة وأن يكون عمرك 16 عامًا أو أكثر.
Apri l’app YouTube, premi «Crea» (+) e poi «Dal vivo».|Open the YouTube app, tap “Create” (+) and then “Live”.|Abre la app de YouTube, pulsa «Crear» (+) y luego «En directo».|Abra o app do YouTube, toque em “Criar” (+) e depois em “Ao vivo”.|Ouvre l’app YouTube, appuie sur « Créer » (+) puis « En direct ».|افتح تطبيق YouTube واضغط «إنشاء» (+) ثم «بث مباشر».
Scrivi il titolo, per esempio «Leoni – Falchi», e scegli «Pubblico» o «Non in elenco». Se scegli «Privato» nessuno la vedrà.|Enter the title, for example “Lions – Hawks”, and choose “Public” or “Unlisted”. If you choose “Private” nobody will see it.|Escribe el título, por ejemplo «Leones – Halcones», y elige «Público» u «Oculto». Si eliges «Privado» nadie lo verá.|Escreva o título, por exemplo “Leões – Falcões”, e escolha “Público” ou “Não listado”. Se escolher “Privado”, ninguém verá.|Écris le titre, par exemple « Lions – Faucons », et choisis « Public » ou « Non répertorié ». Si tu choisis « Privé », personne ne le verra.|أدخل العنوان، مثل «الأسود – الصقور»، واختر «علني» أو «غير مدرج». إذا اخترت «خاص» فلن يراه أحد.
Metti il telefono in orizzontale e avvia la diretta.|Hold the phone horizontally and start the live.|Pon el teléfono en horizontal e inicia el directo.|Coloque o telefone na horizontal e inicie a live.|Mets le téléphone à l’horizontale et lance le direct.|أمسك الهاتف أفقيًا وابدأ البث.
Premi «Condividi» e copia il link.|Tap “Share” and copy the link.|Pulsa «Compartir» y copia el enlace.|Toque em “Compartilhar” e copie o link.|Appuie sur « Partager » et copie le lien.|اضغط «مشاركة» وانسخ الرابط.
YouTube con meno di 50 iscritti|YouTube with fewer than 50 subscribers|YouTube con menos de 50 suscriptores|YouTube com menos de 50 inscritos|YouTube avec moins de 50 abonnés|YouTube بأقل من 50 مشتركًا
Il minimo di iscritti vale solo per l’app YouTube sul telefono.|The subscriber minimum applies only to the YouTube phone app.|El mínimo de suscriptores solo vale para la app de YouTube en el teléfono.|O mínimo de inscritos vale só para o app do YouTube no telefone.|Le minimum d’abonnés ne concerne que l’app YouTube sur téléphone.|الحد الأدنى للمشتركين ينطبق فقط على تطبيق YouTube على الهاتف.
Dal computer apri youtube.com, premi «Crea» e poi «Trasmetti dal vivo».|On a computer open youtube.com, click “Create” and then “Go live”.|En el ordenador abre youtube.com, pulsa «Crear» y luego «Emitir en directo».|No computador abra youtube.com, clique em “Criar” e depois em “Transmitir ao vivo”.|Sur ordinateur, ouvre youtube.com, clique sur « Créer » puis « Passer en direct ».|على الكمبيوتر افتح youtube.com واضغط «إنشاء» ثم «بث مباشر».
Puoi usare la webcam, oppure un’app di trasmissione sul telefono con la «chiave di streaming» che trovi in quella pagina.|You can use the webcam, or a streaming app on your phone with the “stream key” shown on that page.|Puedes usar la webcam, o una app de transmisión en el teléfono con la «clave de emisión» que aparece en esa página.|Você pode usar a webcam, ou um app de transmissão no telefone com a “chave de transmissão” que aparece nessa página.|Tu peux utiliser la webcam, ou une app de diffusion sur le téléphone avec la « clé de stream » que tu trouves sur cette page.|يمكنك استخدام كاميرا الويب، أو تطبيق بث على الهاتف مع «مفتاح البث» الظاهر في تلك الصفحة.
La chiave è come una password: dalla solo a chi riprende la partita.|The key is like a password: give it only to the person filming the match.|La clave es como una contraseña: dásela solo a quien graba el partido.|A chave é como uma senha: dê só a quem filma a partida.|La clé est comme un mot de passe : donne-la seulement à la personne qui filme le match.|المفتاح مثل كلمة المرور: أعطه فقط لمن يصوّر المباراة.
Copia il link della diretta.|Copy the live link.|Copia el enlace del directo.|Copie o link da live.|Copie le lien du direct.|انسخ رابط البث المباشر.
Non serve un minimo di iscritti.|No minimum number of followers is needed.|No hace falta un mínimo de seguidores.|Não é preciso um mínimo de seguidores.|Aucun minimum d’abonnés n’est requis.|لا يلزم حد أدنى من المتابعين.
Crea un account Twitch e attiva la verifica in due passaggi.|Create a Twitch account and turn on two-factor authentication.|Crea una cuenta de Twitch y activa la verificación en dos pasos.|Crie uma conta na Twitch e ative a verificação em duas etapas.|Crée un compte Twitch et active la validation en deux étapes.|أنشئ حسابًا على Twitch وفعّل المصادقة الثنائية.
Apri l’app Twitch, tocca la tua foto e avvia la diretta con la fotocamera.|Open the Twitch app, tap your photo and go live with the camera.|Abre la app de Twitch, toca tu foto e inicia el directo con la cámara.|Abra o app da Twitch, toque na sua foto e inicie a live com a câmera.|Ouvre l’app Twitch, touche ta photo et lance le direct avec la caméra.|افتح تطبيق Twitch واضغط صورتك وابدأ البث بالكاميرا.
Copia il link del tuo canale: twitch.tv/iltuonome.|Copy your channel link: twitch.tv/yourname.|Copia el enlace de tu canal: twitch.tv/tunombre.|Copie o link do seu canal: twitch.tv/seunome.|Copie le lien de ta chaîne : twitch.tv/tonnom.|انسخ رابط قناتك: twitch.tv/yourname.
Metti la diretta su The Stadium|Put the live on The Stadium|Pon el directo en The Stadium|Coloque a live no The Stadium|Mets le direct sur The Stadium|ضع البث على The Stadium
Apri il torneo e vai su «Calendario» o «Playoff».|Open the tournament and go to “Schedule” or “Playoffs”.|Abre el torneo y ve a «Calendario» o «Playoffs».|Abra o torneio e vá em “Calendário” ou “Playoffs”.|Ouvre le tournoi et va sur « Calendrier » ou « Playoffs ».|افتح البطولة واذهب إلى «المباريات» أو «الأدوار الإقصائية».
Sotto la partita premi «Aggiungi la diretta», incolla il link e conferma di avere il permesso.|Under the match tap “Add the live”, paste the link and confirm you have permission.|Debajo del partido pulsa «Añadir el directo», pega el enlace y confirma que tienes permiso.|Abaixo da partida toque em “Adicionar a live”, cole o link e confirme que tem permissão.|Sous le match, appuie sur « Ajouter le direct », colle le lien et confirme que tu as l’autorisation.|تحت المباراة اضغط «إضافة البث المباشر» والصق الرابط وأكّد أن لديك الإذن.
Se la partita ha data e ora, la diretta compare anche nella Home da mezz’ora prima.|If the match has a date and time, the live also appears on Home from half an hour before.|Si el partido tiene fecha y hora, el directo aparece también en Inicio desde media hora antes.|Se a partida tem data e hora, a live aparece também na página inicial meia hora antes.|Si le match a une date et une heure, le direct apparaît aussi sur l’Accueil une demi-heure avant.|إذا كان للمباراة تاريخ ووقت، يظهر البث أيضًا في الرئيسية قبلها بنصف ساعة.
Per una diretta che non riguarda un torneo usa il pulsante «Diretta» nella Home.|For a live that is not part of a tournament use the “Live” button on Home.|Para un directo que no es de un torneo usa el botón «Directo» en Inicio.|Para uma live que não é de um torneio use o botão “Live” na página inicial.|Pour un direct qui ne concerne pas un tournoi, utilise le bouton « Direct » sur l’Accueil.|لبث لا يتبع بطولة استخدم زر «مباشر» في الرئيسية.
Se il video non si vede|If the video doesn’t show|Si el vídeo no se ve|Se o vídeo não aparece|Si la vidéo ne s’affiche pas|إذا لم يظهر الفيديو
Controlla che la diretta sia iniziata e non sia «Privata».|Check that the live has started and is not “Private”.|Comprueba que el directo haya empezado y no sea «Privado».|Verifique se a live começou e não está “Privada”.|Vérifie que le direct a commencé et qu’il n’est pas « Privé ».|تأكد أن البث قد بدأ وأنه ليس «خاصًا».
In YouTube Studio, nei dettagli del video, attiva «Consenti incorporamento».|In YouTube Studio, in the video details, turn on “Allow embedding”.|En YouTube Studio, en los detalles del vídeo, activa «Permitir inserción».|No YouTube Studio, nos detalhes do vídeo, ative “Permitir incorporação”.|Dans YouTube Studio, dans les détails de la vidéo, active « Autoriser l’intégration ».|في YouTube Studio، ضمن تفاصيل الفيديو، فعّل «السماح بالتضمين».
Gli spettatori possono sempre premere «Apri su YouTube».|Viewers can always tap “Open on YouTube”.|Los espectadores siempre pueden pulsar «Abrir en YouTube».|Os espectadores sempre podem tocar em “Abrir no YouTube”.|Les spectateurs peuvent toujours appuyer sur « Ouvrir sur YouTube ».|يمكن للمشاهدين دائمًا الضغط على «فتح في YouTube».
Cosa non si può trasmettere|What you can’t stream|Qué no se puede transmitir|O que não se pode transmitir|Ce qu’on ne peut pas diffuser|ما لا يمكنك بثه
Partite professionistiche o riprese dalla TV o da un altro sito.|Professional matches, or footage from TV or another site.|Partidos profesionales o grabados de la TV o de otro sitio.|Partidas profissionais ou filmadas da TV ou de outro site.|Des matchs professionnels ou des images filmées à la télé ou sur un autre site.|المباريات الاحترافية أو لقطات من التلفزيون أو من موقع آخر.
Persone che non hanno dato il consenso.|People who have not given consent.|Personas que no han dado su consentimiento.|Pessoas que não deram consentimento.|Des personnes qui n’ont pas donné leur accord.|أشخاص لم يعطوا موافقتهم.
Musica di altri: YouTube può bloccare la diretta.|Other people’s music: YouTube may block the live.|Música ajena: YouTube puede bloquear el directo.|Música de outras pessoas: o YouTube pode bloquear a live.|La musique d’autres personnes : YouTube peut bloquer le direct.|موسيقى الآخرين: قد يوقف YouTube البث.
Dopo potrai rinnovarlo per una nuova edizione senza perdere coppe e regali.|Afterwards you can renew it for a new edition without losing cups and gifts.|Después podrás renovarlo para una nueva edición sin perder copas ni regalos.|Depois você poderá renová-lo para uma nova edição sem perder taças e presentes.|Tu pourras ensuite le renouveler pour une nouvelle édition sans perdre les coupes et les cadeaux.|بعد ذلك يمكنك تجديدها لنسخة جديدة دون فقدان الكؤوس والهدايا.
Premi|Awards|Premios|Prêmios|Récompenses|التقديرات
Coppe|Cups|Copas|Taças|Coupes|الكؤوس
Regali|Gifts|Regalos|Presentes|Cadeaux|الهدايا
Coppa data oggi|Cup given today|Copa dada hoy|Taça dada hoje|Coupe donnée aujourd’hui|تم منح كأس اليوم
Fai un regalo|Give a gift|Hacer un regalo|Dar um presente|Faire un cadeau|قدّم هدية
Regalo inviato ✓|Gift sent ✓|Regalo enviado ✓|Presente enviado ✓|Cadeau envoyé ✓|تم إرسال الهدية ✓
I regali si ricevono durante le dirette: ogni spettatore può farne uno per ogni diretta. Sono gratuiti e senza valore in denaro.|Gifts are received during lives: each viewer can give one per live. They are free and have no cash value.|Los regalos se reciben durante los directos: cada espectador puede hacer uno por directo. Son gratis y sin valor en dinero.|Os presentes são recebidos durante as lives: cada espectador pode dar um por live. São gratuitos e sem valor em dinheiro.|Les cadeaux se reçoivent pendant les directs : chaque spectateur peut en faire un par direct. Ils sont gratuits et sans valeur en argent.|تُستلم الهدايا أثناء البث: يمكن لكل مشاهد تقديم واحدة لكل بث. وهي مجانية وليست لها قيمة نقدية.
Giocatore|Player|Jugador|Jogador|Joueur|لاعب
Dirigente o altro|Staff or other|Directivo u otro|Dirigente ou outro|Dirigeant ou autre|طاقم أو غير ذلك
Arbitri|Referees|Árbitros|Árbitros|Arbitres|الحكام
Partecipa al torneo|Join the tournament|Participa en el torneo|Participe do torneio|Participer au tournoi|شارك في البطولة
Il tuo ruolo|Your role|Tu rol|Sua função|Ton rôle|دورك
Un amministratore deve accettarti. Gli amministratori vedranno il tuo username.|An admin must accept you. The admins will see your username.|Un administrador debe aceptarte. Los administradores verán tu nombre de usuario.|Um administrador precisa aceitar você. Os administradores verão seu nome de usuário.|Un administrateur doit t’accepter. Les administrateurs verront ton nom d’utilisateur.|يجب أن يقبلك أحد المشرفين. سيرى المشرفون اسم المستخدم الخاص بك.
Partecipa|Join|Participar|Participar|Participer|انضمام
Invia richiesta|Send request|Enviar solicitud|Enviar pedido|Envoyer la demande|إرسال الطلب
Partecipi al torneo|You are in the tournament|Participas en el torneo|Você participa do torneio|Tu participes au tournoi|أنت في البطولة
Partecipi come|You take part as|Participas como|Você participa como|Tu participes en tant que|تشارك بصفة
Partecipi già a questo torneo.|You are already in this tournament.|Ya participas en este torneo.|Você já participa deste torneio.|Tu participes déjà à ce tournoi.|أنت في هذه البطولة بالفعل.
Richiesta inviata:|Request sent:|Solicitud enviada:|Pedido enviado:|Demande envoyée :|تم إرسال الطلب:
Aspetta la risposta degli amministratori.|Wait for the admins’ reply.|Espera la respuesta de los administradores.|Aguarde a resposta dos administradores.|Attends la réponse des administrateurs.|انتظر رد المشرفين.
Lascia il torneo|Leave the tournament|Dejar el torneo|Sair do torneio|Quitter le tournoi|مغادرة البطولة
Lasciare il torneo? Verranno tolti anche i tuoi voti.|Leave the tournament? Your votes will be removed too.|¿Dejar el torneo? También se quitarán tus votos.|Sair do torneio? Seus votos também serão removidos.|Quitter le tournoi ? Tes votes seront aussi retirés.|هل تريد مغادرة البطولة؟ ستُحذف أصواتك أيضًا.
Hai lasciato il torneo|You left the tournament|Has dejado el torneo|Você saiu do torneio|Tu as quitté le tournoi|غادرت البطولة
Sei delegato a trasmettere le partite: trovi «Aggiungi la diretta» sotto ogni partita del calendario.|You can stream the matches: tap “Add the live” under any match in the schedule.|Puedes transmitir los partidos: encuentras «Añadir el directo» debajo de cada partido del calendario.|Você pode transmitir as partidas: toque em “Adicionar a live” abaixo de cada partida do calendário.|Tu es autorisé à diffuser les matchs : tu trouves « Ajouter le direct » sous chaque match du calendrier.|يمكنك بث المباريات: اضغط «إضافة البث المباشر» تحت أي مباراة في الجدول.
Se un risultato pubblicato è sbagliato, segnalalo sotto la partita.|If a published result is wrong, report it under the match.|Si un resultado publicado es incorrecto, indícalo debajo del partido.|Se um resultado publicado estiver errado, informe abaixo da partida.|Si un résultat publié est faux, signale-le sous le match.|إذا كانت نتيجة منشورة خاطئة، أبلغ عنها تحت المباراة.
Rimuovere questa persona dal torneo?|Remove this person from the tournament?|¿Quitar a esta persona del torneo?|Remover esta pessoa do torneio?|Retirer cette personne du tournoi ?|هل تريد إزالة هذا الشخص من البطولة؟
Partecipante rimosso|Participant removed|Participante eliminado|Participante removido|Participant retiré|تمت إزالة المشارك
Richiesta accettata|Request accepted|Solicitud aceptada|Pedido aceito|Demande acceptée|تم قبول الطلب
Ruolo cambiato|Role changed|Rol cambiado|Função alterada|Rôle modifié|تم تغيير الدور
Ruolo non cambiato.|Role not changed.|Rol no cambiado.|Função não alterada.|Rôle non modifié.|لم يتغير الدور.
Persone delegate|Delegated people|Personas delegadas|Pessoas delegadas|Personnes autorisées|الأشخاص المفوّضون
Se non puoi essere presente, delega un partecipante: potrà aggiungere la diretta alle partite, ma non cambiare risultati o squadre.|If you can’t be there, delegate a participant: they can add the live to matches, but not change results or teams.|Si no puedes estar presente, delega a un participante: podrá añadir el directo a los partidos, pero no cambiar resultados ni equipos.|Se você não puder estar presente, delegue um participante: ele poderá adicionar a live às partidas, mas não alterar resultados ou times.|Si tu ne peux pas être présent, autorise un participant : il pourra ajouter le direct aux matchs, mais pas changer les résultats ou les équipes.|إذا لم تستطع الحضور، فوّض أحد المشاركين: يمكنه إضافة البث إلى المباريات، لكن لا يمكنه تغيير النتائج أو الفرق.
Partecipante|Participant|Participante|Participante|Participant|مشارك
Delega a trasmettere|Allow to stream|Delegar para transmitir|Delegar para transmitir|Autoriser à diffuser|السماح بالبث
Togli delega|Remove permission|Quitar delegación|Remover delegação|Retirer l’autorisation|إزالة الإذن
Delega salvata|Permission saved|Delegación guardada|Delegação salva|Autorisation enregistrée|تم حفظ الإذن
Delega tolta|Permission removed|Delegación quitada|Delegação removida|Autorisation retirée|تمت إزالة الإذن
Delega non salvata.|Permission not saved.|Delegación no guardada.|Delegação não salva.|Autorisation non enregistrée.|لم يُحفظ الإذن.
Questa persona non può trasmettere dirette.|This person can’t stream.|Esta persona no puede transmitir directos.|Esta pessoa não pode transmitir lives.|Cette personne ne peut pas diffuser de directs.|لا يمكن لهذا الشخص البث.
Prima accetta almeno un partecipante.|Accept at least one participant first.|Acepta antes al menos a un participante.|Aceite antes pelo menos um participante.|Accepte d’abord au moins un participant.|اقبل مشاركًا واحدًا على الأقل أولًا.
Possono farlo solo gli amministratori o le persone delegate, maggiorenni, in un torneo in corso.|Only admins or delegated people, adults, can do this in an ongoing tournament.|Solo pueden hacerlo los administradores o las personas delegadas, mayores de edad, en un torneo en curso.|Só administradores ou pessoas delegadas, maiores de idade, podem fazer isso em um torneio em andamento.|Réservé aux administrateurs ou aux personnes autorisées, majeurs, dans un tournoi en cours.|يمكن فقط للمشرفين أو المفوّضين البالغين القيام بذلك في بطولة جارية.
Segnala un risultato sbagliato|Report a wrong result|Indicar un resultado incorrecto|Informar um resultado errado|Signaler un résultat faux|الإبلاغ عن نتيجة خاطئة
Scrivi il risultato giusto. Lo vedranno gli amministratori del torneo e The Stadium, che può correggerlo.|Enter the correct result. The tournament admins and The Stadium will see it, and The Stadium can correct it.|Escribe el resultado correcto. Lo verán los administradores del torneo y The Stadium, que puede corregirlo.|Escreva o resultado correto. Os administradores do torneio e o The Stadium o verão, e o The Stadium pode corrigi-lo.|Écris le bon résultat. Les administrateurs du tournoi et The Stadium, qui peut le corriger, le verront.|أدخل النتيجة الصحيحة. سيراها مشرفو البطولة وThe Stadium، ويمكن لـThe Stadium تصحيحها.
Per esempio: il secondo gol era stato annullato|For example: the second goal was disallowed|Por ejemplo: el segundo gol fue anulado|Por exemplo: o segundo gol foi anulado|Par exemple : le deuxième but avait été annulé|مثال: أُلغي الهدف الثاني
Scrivi il motivo, da 3 a 300 lettere.|Write the reason, 3 to 300 characters.|Escribe el motivo, de 3 a 300 letras.|Escreva o motivo, de 3 a 300 letras.|Écris le motif, de 3 à 300 lettres.|اكتب السبب، من 3 إلى 300 حرف.
Segnalazione inviata|Report sent|Aviso enviado|Aviso enviado|Signalement envoyé|تم إرسال البلاغ
Il risultato proposto deve essere diverso da quello pubblicato.|The proposed result must be different from the published one.|El resultado propuesto debe ser distinto del publicado.|O resultado proposto deve ser diferente do publicado.|Le résultat proposé doit être différent de celui publié.|يجب أن تختلف النتيجة المقترحة عن المنشورة.
Hai già segnalato questa partita: aspetta la risposta.|You have already reported this match: wait for the reply.|Ya has indicado este partido: espera la respuesta.|Você já informou esta partida: aguarde a resposta.|Tu as déjà signalé ce match : attends la réponse.|لقد أبلغت عن هذه المباراة: انتظر الرد.
Possono farlo solo gli arbitri del torneo.|Only the tournament’s referees can do this.|Solo pueden hacerlo los árbitros del torneo.|Só os árbitros do torneio podem fazer isso.|Réservé aux arbitres du tournoi.|يمكن فقط لحكام البطولة القيام بذلك.
Risultato confermato da The Stadium|Result confirmed by The Stadium|Resultado confirmado por The Stadium|Resultado confirmado pelo The Stadium|Résultat confirmé par The Stadium|نتيجة مؤكدة من The Stadium
Questo risultato è stato confermato da The Stadium e non si può cambiare.|This result was confirmed by The Stadium and can’t be changed.|Este resultado fue confirmado por The Stadium y no se puede cambiar.|Este resultado foi confirmado pelo The Stadium e não pode ser alterado.|Ce résultat a été confirmé par The Stadium et ne peut pas être modifié.|أكّد The Stadium هذه النتيجة ولا يمكن تغييرها.
C’è un risultato contestato da un arbitro: prima va corretto o deciso da The Stadium.|A referee has disputed a result: it must first be corrected or decided by The Stadium.|Hay un resultado cuestionado por un árbitro: antes debe corregirse o decidirlo The Stadium.|Há um resultado contestado por um árbitro: antes precisa ser corrigido ou decidido pelo The Stadium.|Un résultat est contesté par un arbitre : il doit d’abord être corrigé ou tranché par The Stadium.|اعترض حكم على نتيجة: يجب أولًا تصحيحها أو أن يبتّ فيها The Stadium.
Hai segnalato un altro risultato:|You reported a different result:|Has indicado otro resultado:|Você informou outro resultado:|Tu as signalé un autre résultat :|لقد أبلغت عن نتيجة مختلفة:
L’arbitro segnala un altro risultato:|The referee reports a different result:|El árbitro indica otro resultado:|O árbitro informa outro resultado:|L’arbitre signale un autre résultat :|يشير الحكم إلى نتيجة مختلفة:
Se è giusto, correggi il risultato. Altrimenti deciderà The Stadium.|If it’s right, correct the result. Otherwise The Stadium will decide.|Si es correcto, corrige el resultado. Si no, decidirá The Stadium.|Se estiver certo, corrija o resultado. Caso contrário, o The Stadium decidirá.|Si c’est exact, corrige le résultat. Sinon, The Stadium décidera.|إذا كانت صحيحة فصحّح النتيجة. وإلا فسيقرر The Stadium.
In attesa della correzione o della decisione di The Stadium.|Waiting for the correction or The Stadium’s decision.|A la espera de la corrección o de la decisión de The Stadium.|Aguardando a correção ou a decisão do The Stadium.|En attente de la correction ou de la décision de The Stadium.|في انتظار التصحيح أو قرار The Stadium.
ti ha delegato a trasmettere le partite del torneo|allowed you to stream the tournament’s matches|te ha delegado para transmitir los partidos del torneo|delegou você para transmitir as partidas do torneio|t’a autorisé à diffuser les matchs du tournoi|سمح لك ببث مباريات البطولة
ha segnalato un risultato sbagliato nel tuo torneo|reported a wrong result in your tournament|ha indicado un resultado incorrecto en tu torneo|informou um resultado errado no seu torneio|a signalé un résultat faux dans ton tournoi|أبلغ عن نتيجة خاطئة في بطولتك
Il risultato che hai segnalato è stato corretto.|The result you reported has been corrected.|El resultado que indicaste ha sido corregido.|O resultado que você informou foi corrigido.|Le résultat que tu as signalé a été corrigé.|تم تصحيح النتيجة التي أبلغت عنها.
Abbiamo controllato il risultato che hai segnalato: resta quello pubblicato.|We checked the result you reported: the published one stays.|Hemos revisado el resultado que indicaste: se mantiene el publicado.|Verificamos o resultado que você informou: permanece o publicado.|Nous avons vérifié le résultat que tu as signalé : celui publié est maintenu.|راجعنا النتيجة التي أبلغت عنها: تبقى النتيجة المنشورة.
Abbiamo corretto un risultato del tuo torneo dopo la segnalazione di un arbitro. Se era concluso, controlla e concludilo di nuovo.|We corrected a result in your tournament after a referee’s report. If it had ended, check it and end it again.|Hemos corregido un resultado de tu torneo tras el aviso de un árbitro. Si había terminado, revísalo y termínalo de nuevo.|Corrigimos um resultado do seu torneio após o aviso de um árbitro. Se já estava encerrado, verifique e encerre-o de novo.|Nous avons corrigé un résultat de ton tournoi après le signalement d’un arbitre. S’il était terminé, vérifie-le et termine-le à nouveau.|صحّحنا نتيجة في بطولتك بعد بلاغ من حكم. إذا كانت قد انتهت، فراجعها وأنهها من جديد.
Non sei amministratore? Chiedi a uno di loro di delegarti, oppure mandagli il link.|Not an admin? Ask one of them to allow you to stream, or send them the link.|¿No eres administrador? Pide a uno de ellos que te delegue, o envíale el enlace.|Não é administrador? Peça a um deles para delegar você, ou envie o link.|Tu n’es pas administrateur ? Demande à l’un d’eux de t’autoriser, ou envoie-lui le lien.|لست مشرفًا؟ اطلب من أحدهم السماح لك بالبث، أو أرسل إليهم الرابط.
Accedi|Sign in|Iniciar sesión|Entrar|Se connecter|تسجيل الدخول
Accedi a STADIUM|Sign in to STADIUM|Inicia sesión en STADIUM|Entrar no STADIUM|Se connecter à STADIUM|تسجيل الدخول إلى STADIUM
Accesso completato|Signed in|Sesión iniciada|Login concluído|Connexion réussie|تم تسجيل الدخول
Accetta termini e informativa privacy|Accept the terms and the privacy notice|Acepta los términos y el aviso de privacidad|Aceite os termos e o aviso de privacidade|Accepte les conditions et la politique de confidentialité|اقبل الشروط وإشعار الخصوصية
Accettazione obbligatoria|Required|Obligatorio|Obrigatório|Acceptation obligatoire|مطلوب
Accetto i|I accept the|Acepto los|Aceito os|J’accepte les|أوافق على
termini di utilizzo|terms of use|términos de uso|termos de uso|conditions d’utilisation|شروط الاستخدام
e ho letto l’|and I have read the|y he leído el|e li o|et j’ai lu la|وقد قرأت
informativa privacy|privacy notice|aviso de privacidad|aviso de privacidade|politique de confidentialité|إشعار الخصوصية
Account STADIUM creato|STADIUM account created|Cuenta de STADIUM creada|Conta STADIUM criada|Compte STADIUM créé|تم إنشاء حساب STADIUM
Account eliminato|Account deleted|Cuenta eliminada|Conta excluída|Compte supprimé|تم حذف الحساب
Adesso|Now|Ahora|Agora|À l’instant|الآن
Adesso •|Now •|Ahora •|Agora •|À l’instant •|الآن •
Aggiorna i dati del tuo profilo STADIUM.|Update your STADIUM profile.|Actualiza tu perfil de STADIUM.|Atualize seu perfil do STADIUM.|Mets à jour les données de ton profil STADIUM.|حدّث ملفك على STADIUM.
Aggiungi|Add|Añadir|Adicionar|Ajouter|إضافة
Aggiungi emoji|Add emoji|Añadir emoji|Adicionar emoji|Ajouter un emoji|إضافة رمز تعبيري
Aggiungi solo campi sportivi reali. Non scrivere numeri di telefono o indirizzi di case private.|Only add real sports venues. Do not enter phone numbers or private home addresses.|Añade solo campos deportivos reales. No escribas teléfonos ni direcciones de casas particulares.|Adicione apenas campos esportivos reais. Não escreva telefones nem endereços de casas particulares.|Ajoute uniquement de vrais terrains de sport. N’écris pas de numéros de téléphone ni d’adresses privées.|أضف ملاعب رياضية حقيقية فقط. لا تكتب أرقام هواتف أو عناوين منازل خاصة.
Aggiungi storia|Add story|Añadir historia|Adicionar story|Ajouter une story|إضافة قصة
Aggiungi un campo|Add a venue|Añade un campo|Adicione um campo|Ajouter un terrain|إضافة ملعب
Aggiungi campo|Add venue|Añadir campo|Adicionar campo|Ajouter le terrain|إضافة ملعب
Aggiungi una nota, una foto o un video|Add a note, a photo or a video|Añade una nota, una foto o un vídeo|Adicione uma nota, foto ou vídeo|Ajoute une note, une photo ou une vidéo|أضف ملاحظة أو صورة أو فيديو
Aggiunto al post: scrivi qualcosa e premi Pubblica|Added to your post: write something and tap Publish|Añadido a la publicación: escribe algo y pulsa Publicar|Adicionado ao post: escreva algo e toque em Publicar|Ajouté à la publication : écris quelque chose et appuie sur Publier|تمت الإضافة إلى منشورك: اكتب شيئًا واضغط «نشر»
Aiuto e informazioni|Help and information|Ayuda e información|Ajuda e informações|Aide et informations|المساعدة والمعلومات
Allenatore|Coach|Entrenador|Treinador|Entraîneur|مدرب
Almeno 8 caratteri|At least 8 characters|Al menos 8 caracteres|Pelo menos 8 caracteres|Au moins 8 caractères|8 أحرف على الأقل
Altri tornei|Other tournaments|Otros torneos|Outros torneios|Autres tournois|بطولات أخرى
Altrimenti si vede solo il tuo username.|Otherwise only your username is shown.|Si no, solo se ve tu nombre de usuario.|Caso contrário, só aparece seu nome de usuário.|Sinon, seul ton nom d’utilisateur est visible.|وإلا فسيظهر اسم المستخدم فقط.
Altro|Other|Otro|Outro|Autre|أخرى
Ancora nessun campo.|No venues yet.|Todavía no hay campos.|Ainda não há campos.|Aucun terrain pour le moment.|لا توجد ملاعب بعد.
Ancora nessun campo. Puoi aggiungerlo tu.|No venues yet. You can add one.|Todavía no hay campos. Puedes añadir uno.|Ainda não há campos. Você pode adicionar um.|Aucun terrain pour le moment. Tu peux l’ajouter.|لا توجد ملاعب بعد. يمكنك إضافة ملعب.
Nessun campo trovato. Puoi aggiungerlo tu.|No venue found. You can add it.|No se encontró el campo. Puedes añadirlo.|Campo não encontrado. Você pode adicioná-lo.|Aucun terrain trouvé. Tu peux l’ajouter.|لم يُعثر على ملعب. يمكنك إضافته.
Ancora nessun torneo. Il primo può essere il tuo.|No tournaments yet. Yours could be the first.|Todavía no hay torneos. El tuyo puede ser el primero.|Ainda não há torneios. O seu pode ser o primeiro.|Aucun tournoi pour le moment. Le premier peut être le tien.|لا توجد بطولات بعد. قد تكون بطولتك الأولى.
Ancora nessuna storia. Aggiungi la tua con il pulsante ＋ in basso a destra.|No stories yet. Add yours with the ＋ button at the bottom right.|Todavía no hay historias. Añade la tuya con el botón ＋ abajo a la derecha.|Ainda não há stories. Adicione o seu com o botão ＋ no canto inferior direito.|Aucune story pour le moment. Ajoute la tienne avec le bouton ＋ en bas à droite.|لا توجد قصص بعد. أضف قصتك بزر ＋ في الأسفل.
Annulla|Cancel|Cancelar|Cancelar|Annuler|إلغاء
App installata|App installed|App instalada|App instalado|App installée|تم تثبيت التطبيق
Apri il profilo|Open profile|Abrir perfil|Abrir perfil|Ouvrir le profil|فتح الملف الشخصي
Apri l’esempio completo|Open the full example|Abrir el ejemplo completo|Abrir o exemplo completo|Ouvrir l’exemple complet|فتح المثال الكامل
Arbitro|Referee|Árbitro|Árbitro|Arbitre|حكم
Aspetto|Appearance|Apariencia|Aparência|Apparence|المظهر
Atleta|Athlete|Deportista|Atleta|Athlète|رياضي
Atleti|Athletes|Deportistas|Atletas|Athlètes|الرياضيون
Autolesionismo o suicidio|Self-harm or suicide|Autolesión o suicidio|Automutilação ou suicídio|Automutilation ou suicide|إيذاء النفس أو الانتحار
Avvia la diretta su YouTube o Twitch, poi incolla qui il link. Riprendi altre persone solo con il loro consenso; per i minori serve quello dei genitori.|Start your stream on YouTube or Twitch, then paste the link here. Only film other people with their consent; for minors you need their parents’ consent.|Inicia el directo en YouTube o Twitch y pega aquí el enlace. Graba a otras personas solo con su consentimiento; para menores hace falta el de sus padres.|Inicie a transmissão no YouTube ou Twitch e cole o link aqui. Só filme outras pessoas com consentimento; para menores é preciso o dos pais.|Lance le direct sur YouTube ou Twitch, puis colle le lien ici. Ne filme d’autres personnes qu’avec leur accord ; pour les mineurs, il faut celui des parents.|ابدأ البث على YouTube أو Twitch، ثم الصق الرابط هنا. لا تصوّر الآخرين إلا بموافقتهم؛ وللقاصرين يلزم إذن الوالدين.
Avvio della fotocamera…|Starting the camera…|Iniciando la cámara…|Iniciando a câmera…|Démarrage de la caméra…|جارٍ تشغيل الكاميرا…
Avvisi|Alerts|Avisos|Avisos|Notifications|التنبيهات
Baseball|Baseball|Béisbol|Beisebol|Baseball|بيسبول
Basket|Basketball|Baloncesto|Basquete|Basket|كرة السلة
basket|basketball|baloncesto|basquete|basket|كرة السلة
baseball|baseball|béisbol|beisebol|baseball|بيسبول
Blocca|Block|Bloquear|Bloquear|Bloquer|حظر
Bloccare questo utente? Nessuno dei due potrà più scrivere all’altro né seguirlo.|Block this user? Neither of you will be able to message or follow the other.|¿Bloquear a este usuario? Ninguno podrá escribir ni seguir al otro.|Bloquear este usuário? Nenhum dos dois poderá escrever ao outro nem segui-lo.|Bloquer cet utilisateur ? Aucun de vous deux ne pourra plus écrire à l’autre ni le suivre.|هل تريد حظر هذا المستخدم؟ لن يتمكن أي منكما من مراسلة الآخر أو متابعته.
Bullismo o molestie|Bullying or harassment|Acoso|Bullying ou assédio|Harcèlement|تنمّر أو مضايقة
Calcio|Football|Fútbol|Futebol|Football|كرة القدم
calcio|football|fútbol|futebol|football|كرة القدم
Calendario|Schedule|Calendario|Calendário|Calendrier|المباريات
Calendario pronto|Schedule ready|Calendario listo|Calendário pronto|Calendrier prêt|جدول المباريات جاهز
Cambia email|Change email|Cambiar correo|Alterar e-mail|Changer d’e-mail|تغيير البريد الإلكتروني
Cambia foto|Change photo|Cambiar foto|Trocar foto|Changer la photo|تغيير الصورة
Cambia foto profilo|Change profile photo|Cambiar foto de perfil|Trocar foto do perfil|Changer la photo de profil|تغيير صورة الملف
Cambia fotocamera|Switch camera|Cambiar cámara|Trocar câmera|Changer de caméra|تبديل الكاميرا
Cambia password|Change password|Cambiar contraseña|Alterar senha|Changer le mot de passe|تغيير كلمة المرور
Campi|Venues|Campos|Campos|Terrains|الملاعب
Campo|Venue|Campo|Campo|Terrain|ملعب
Campo aggiunto|Venue added|Campo añadido|Campo adicionado|Terrain ajouté|تمت إضافة الملعب
Campo comunale|Town sports ground|Campo municipal|Campo municipal|Terrain municipal|الملعب البلدي
Campo di esempio|Example venue|Campo de ejemplo|Campo de exemplo|Terrain d’exemple|ملعب للمثال
Caricamento dei post…|Loading posts…|Cargando publicaciones…|Carregando posts…|Chargement des publications…|جارٍ تحميل المنشورات…
Caricamento del profilo…|Loading profile…|Cargando perfil…|Carregando perfil…|Chargement du profil…|جارٍ تحميل الملف الشخصي…
Caricamento della storia in corso…|Your story is still uploading…|La historia se está subiendo…|O story ainda está sendo enviado…|Chargement de la story en cours…|لا يزال رفع قصتك جاريًا…
Caricamento della storia…|Uploading story…|Subiendo historia…|Enviando story…|Chargement de la story…|جارٍ رفع القصة…
Caricamento…|Loading…|Cargando…|Carregando…|Chargement…|جارٍ التحميل…
Cerca|Search|Buscar|Buscar|Rechercher|بحث
Cerca in STADIUM|Search STADIUM|Buscar en STADIUM|Buscar no STADIUM|Rechercher sur STADIUM|ابحث في STADIUM
Cerca per nome, città o sport|Search by name, city or sport|Busca por nombre, ciudad o deporte|Busque por nome, cidade ou esporte|Cherche par nom, ville ou sport|ابحث بالاسم أو المدينة أو الرياضة
Cerca un campo|Search for a venue|Buscar un campo|Buscar um campo|Chercher un terrain|ابحث عن ملعب
Cerca utenti e tornei|Search users and tournaments|Buscar usuarios y torneos|Buscar usuários e torneios|Chercher des membres et des tournois|ابحث عن مستخدمين وبطولات
Cerca utenti, tornei o campi...|Search users, tournaments or venues...|Busca usuarios, torneos o campos...|Busque usuários, torneios ou campos...|Cherche des membres, tournois ou terrains...|ابحث عن مستخدمين أو بطولات أو ملاعب...
Chi ha pubblicato non saprà chi lo ha segnalato.|The author will not know who reported it.|El autor no sabrá quién lo denunció.|O autor não saberá quem denunciou.|La personne qui a publié ne saura pas qui l’a signalée.|لن يعرف صاحب المحتوى من أبلغ عنه.
Chi può vedere il tuo profilo?|Who can see your profile?|¿Quién puede ver tu perfil?|Quem pode ver seu perfil?|Qui peut voir ton profil ?|من يمكنه رؤية ملفك الشخصي؟
Chiaro|Light|Claro|Claro|Clair|فاتح
Aspetto chiaro|Light appearance|Aspecto claro|Aparência clara|Apparence claire|المظهر الفاتح
Aspetto scuro|Dark appearance|Aspecto oscuro|Aparência escura|Apparence sombre|المظهر الداكن
Scuro|Dark|Oscuro|Escuro|Sombre|داكن
Chiudi|Close|Cerrar|Fechar|Fermer|إغلاق
Chiudi notifiche|Close notifications|Cerrar notificaciones|Fechar notificações|Fermer les notifications|إغلاق الإشعارات
Città|City|Ciudad|Cidade|Ville|المدينة
Città e paese|City and country|Ciudad y país|Cidade e país|Ville et pays|المدينة والبلد
Classifica|Standings|Clasificación|Classificação|Classement|الترتيب
Classifica di esempio|Example standings|Clasificación de ejemplo|Classificação de exemplo|Exemple de classement|مثال على الترتيب
Cognome (facoltativo)|Last name (optional)|Apellido (opcional)|Sobrenome (opcional)|Nom (facultatif)|اسم العائلة (اختياري)
Come appare un torneo|What a tournament looks like|Así se ve un torneo|Como é um torneio|À quoi ressemble un tournoi|كيف تبدو البطولة
Commenti|Comments|Comentarios|Comentários|Commentaires|التعليقات
Scopri i campi|Discover venues|Descubre los campos|Descubra os campos|Découvrir les terrains|اكتشف الملاعب
Discussioni Clip|Clip discussions|Conversaciones del clip|Conversas do clipe|Discussions du clip|نقاشات المقطع
Commenti al post|Comments|Comentarios|Comentários|Commentaires de la publication|التعليقات
Commento pubblicato 💬|Comment posted 💬|Comentario publicado 💬|Comentário publicado 💬|Commentaire publié 💬|تم نشر التعليق 💬
Completa tutti i dati per continuare|Fill in all fields to continue|Completa todos los datos para continuar|Preencha todos os dados para continuar|Remplis toutes les données pour continuer|املأ جميع الحقول للمتابعة
Condividi|Share|Compartir|Compartilhar|Partager|مشاركة
Condividi con…|Share with…|Compartir con…|Compartilhar com…|Partager avec…|مشاركة مع…
Condividi post|Share post|Compartir publicación|Compartilhar post|Partager la publication|مشاركة المنشور
Condividi una vittoria, una nota, una foto o un video...|Share a win, a note, a photo or a video...|Comparte una victoria, una nota, una foto o un vídeo...|Compartilhe uma vitória, uma nota, uma foto ou um vídeo...|Partage une victoire, une note, une photo ou une vidéo...|شارك فوزًا أو ملاحظة أو صورة أو فيديو...
Conferma|Confirm|Confirmar|Confirmar|Confirmer|تأكيد
Conferma password|Confirm password|Confirmar contraseña|Confirmar senha|Confirmer le mot de passe|تأكيد كلمة المرور
Conferma prima il tuo indirizzo email: apri il link che ti abbiamo inviato.|Confirm your email address first: open the link we sent you.|Confirma primero tu correo: abre el enlace que te enviamos.|Confirme primeiro seu e-mail: abra o link que enviamos.|Confirme d’abord ton adresse e-mail : ouvre le lien que nous t’avons envoyé.|أكّد بريدك الإلكتروني أولًا: افتح الرابط الذي أرسلناه إليك.
Connessione non riuscita. Controlla la rete e riprova.|Connection failed. Check your network and try again.|Error de conexión. Revisa la red e inténtalo de nuevo.|Falha na conexão. Verifique a rede e tente de novo.|Échec de la connexion. Vérifie ton réseau et réessaie.|فشل الاتصال. تحقق من الشبكة وحاول مرة أخرى.
Contattaci|Contact us|Contáctanos|Fale conosco|Nous contacter|اتصل بنا
Contattaci o segnala un problema|Contact us or report a problem|Contáctanos o informa de un problema|Fale conosco ou relate um problema|Nous contacter ou signaler un problème|اتصل بنا أو أبلغ عن مشكلة
Contenuto inviato al menu di condivisione.|Sent to the share menu.|Enviado al menú de compartir.|Enviado ao menu de compartilhamento.|Contenu envoyé au menu de partage.|تم الإرسال إلى قائمة المشاركة.
Contenuto sessuale o nudità|Sexual content or nudity|Contenido sexual o desnudez|Conteúdo sexual ou nudez|Contenu sexuel ou nudité|محتوى جنسي أو عري
Continua|Continue|Continuar|Continuar|Continuer|متابعة
Continua ✕|Continue ✕|Continuar ✕|Continuar ✕|Continuer ✕|متابعة ✕
Controlla i dati del campo.|Check the venue details.|Revisa los datos del campo.|Verifique os dados do campo.|Vérifie les données du terrain.|تحقق من بيانات الملعب.
Controlla la posta: conferma il cambio dai link inviati al vecchio e al nuovo indirizzo.|Check your inbox: confirm the change with the links sent to your old and new address.|Revisa tu correo: confirma el cambio con los enlaces enviados a la dirección antigua y a la nueva.|Verifique seu e-mail: confirme a mudança pelos links enviados ao endereço antigo e ao novo.|Vérifie tes e-mails : confirme le changement depuis les liens envoyés à l’ancienne et à la nouvelle adresse.|تحقق من بريدك: أكّد التغيير من الرابطين المرسلين إلى العنوان القديم والجديد.
Copia dei dati scaricata|Copy of your data downloaded|Copia de tus datos descargada|Cópia dos dados baixada|Copie des données téléchargée|تم تنزيل نسخة من بياناتك
Copia testo|Copy text|Copiar texto|Copiar texto|Copier le texte|نسخ النص
Coppa assegnata! Le prossime 3 arrivano a mezzanotte|Cup given! You get 3 new ones at midnight|¡Copa entregada! Las próximas 3 llegan a medianoche|Taça entregue! As próximas 3 chegam à meia-noite|Coupe donnée ! Les 3 prochaines arrivent à minuit|تم منح الكأس! تصلك 3 كؤوس جديدة عند منتصف الليل
Coppa di esempio|Example Cup|Copa de ejemplo|Copa de exemplo|Coupe d’exemple|كأس المثال
Coppa di quartiere|Neighbourhood Cup|Copa del barrio|Copa do bairro|Coupe du quartier|كأس الحي
Coppe ricevute|Cups received|Copas recibidas|Taças recebidas|Coupes reçues|الكؤوس المستلمة
coppe ricevute|cups received|copas recibidas|taças recebidas|coupes reçues|كؤوس مستلمة
Crea account|Create account|Crear cuenta|Criar conta|Créer un compte|إنشاء حساب
Crea il tuo profilo|Create your profile|Crea tu perfil|Crie seu perfil|Crée ton profil|أنشئ ملفك الشخصي
Crea torneo|Create tournament|Crear torneo|Criar torneio|Créer un tournoi|إنشاء بطولة
C’è già una squadra con questo nome.|There is already a team with this name.|Ya hay un equipo con este nombre.|Já existe um time com esse nome.|Il y a déjà une équipe avec ce nom.|يوجد فريق بهذا الاسم بالفعل.
Dai una coppa|Give a cup|Dar una copa|Dar uma taça|Donner une coupe|امنح كأسًا
Dai una coppa. Ricevute|Give a cup. Received|Dar una copa. Recibidas|Dar uma taça. Recebidas|Donner une coupe. Reçues|امنح كأسًا. المستلمة
Data da definire|Date to be decided|Fecha por definir|Data a definir|Date à définir|التاريخ يُحدد لاحقًا
Data di inizio|Start date|Fecha de inicio|Data de início|Date de début|تاريخ البداية
Data di nascita|Date of birth|Fecha de nacimiento|Data de nascimento|Date de naissance|تاريخ الميلاد
Data e ora|Date and time|Fecha y hora|Data e hora|Date et heure|التاريخ والوقت
Dati minimi richiesti per registrarti su STADIUM.|The minimum details needed to join STADIUM.|Los datos mínimos para registrarte en STADIUM.|Os dados mínimos para se cadastrar no STADIUM.|Données minimales requises pour t’inscrire sur STADIUM.|الحد الأدنى من البيانات للتسجيل في STADIUM.
Dati personali o foto senza permesso|Personal data or photos without permission|Datos personales o fotos sin permiso|Dados pessoais ou fotos sem permissão|Données personnelles ou photos sans autorisation|بيانات شخصية أو صور دون إذن
Decidi cosa può essere visibile agli altri utenti.|Decide what other users can see.|Decide qué pueden ver los demás.|Decida o que os outros podem ver.|Décide de ce qui peut être visible par les autres membres.|قرر ما يمكن للمستخدمين الآخرين رؤيته.
Differenza|Difference|Diferencia|Saldo|Différence|الفارق
Diretta|Live|Directo|Ao vivo|Direct|مباشر
Diretta pubblicata|Live stream published|Directo publicado|Transmissão publicada|Direct publié|تم نشر البث المباشر
Diretta terminata|Live stream ended|Directo terminado|Transmissão encerrada|Direct terminé|انتهى البث المباشر
Termina diretta|End stream|Terminar directo|Encerrar transmissão|Terminer le direct|إنهاء البث
Terminare la diretta su STADIUM? Ricordati di chiuderla anche su YouTube o Twitch.|End the stream on STADIUM? Remember to stop it on YouTube or Twitch too.|¿Terminar el directo en STADIUM? Recuerda cerrarlo también en YouTube o Twitch.|Encerrar a transmissão no STADIUM? Lembre-se de encerrá-la também no YouTube ou Twitch.|Terminer le direct sur STADIUM ? N’oublie pas de l’arrêter aussi sur YouTube ou Twitch.|هل تريد إنهاء البث على STADIUM؟ تذكّر إيقافه على YouTube أو Twitch أيضًا.
Disconnesso|Signed out|Sesión cerrada|Sessão encerrada|Déconnecté|تم تسجيل الخروج
Disconnesso da tutti i dispositivi|Signed out of all devices|Sesión cerrada en todos los dispositivos|Sessão encerrada em todos os dispositivos|Déconnecté de tous les appareils|تم تسجيل الخروج من جميع الأجهزة
Disponibile dai 18 anni.|Available from age 18.|Disponible desde los 18 años.|Disponível a partir dos 18 anos.|Disponible dès 18 ans.|متاح من سن 18 عامًا.
ESEMPIO|EXAMPLE|EJEMPLO|EXEMPLO|EXEMPLE|مثال
Elimina|Delete|Eliminar|Excluir|Supprimer|حذف
Elimina account|Delete account|Eliminar cuenta|Excluir conta|Supprimer le compte|حذف الحساب
Elimina per sempre|Delete forever|Eliminar para siempre|Excluir para sempre|Supprimer définitivement|حذف نهائي
Elimina storia|Delete story|Eliminar historia|Excluir story|Supprimer la story|حذف القصة
Elimina partita|Delete match|Eliminar partido|Excluir partida|Supprimer le match|حذف المباراة
Elimina squadra|Delete team|Eliminar equipo|Excluir time|Supprimer l’équipe|حذف الفريق
Eliminare la partita e il suo risultato?|Delete the match and its result?|¿Eliminar el partido y su resultado?|Excluir a partida e o resultado?|Supprimer le match et son résultat ?|هل تريد حذف المباراة ونتيجتها؟
Eliminare per sempre l’account con post, messaggi, storie e tornei creati? Non si può annullare.|Permanently delete your account with its posts, messages, stories and tournaments? This cannot be undone.|¿Eliminar para siempre la cuenta con publicaciones, mensajes, historias y torneos? No se puede deshacer.|Excluir para sempre a conta com posts, mensagens, stories e torneios? Não é possível desfazer.|Supprimer définitivement le compte avec les publications, messages, stories et tournois créés ? Cette action est irréversible.|هل تريد حذف حسابك نهائيًا مع منشوراته ورسائله وقصصه وبطولاته؟ لا يمكن التراجع عن ذلك.
Eliminare questa storia?|Delete this story?|¿Eliminar esta historia?|Excluir este story?|Supprimer cette story ?|هل تريد حذف هذه القصة؟
Eliminare questo post?|Delete this post?|¿Eliminar esta publicación?|Excluir este post?|Supprimer cette publication ?|هل تريد حذف هذا المنشور؟
Email|Email|Correo electrónico|E-mail|E-mail|البريد الإلكتروني
Email confermata: benvenuto in STADIUM|Email confirmed: welcome to STADIUM|Correo confirmado: bienvenido a STADIUM|E-mail confirmado: boas-vindas ao STADIUM|E-mail confirmé : bienvenue sur STADIUM|تم تأكيد البريد: مرحبًا بك في STADIUM
Indirizzo email confermato|Email address confirmed|Correo confirmado|E-mail confirmado|Adresse e-mail confirmée|تم تأكيد عنوان البريد الإلكتروني
Email e data di nascita non sono mai visibili agli altri.|Your email and date of birth are never shown to others.|Tu correo y fecha de nacimiento nunca se muestran a los demás.|Seu e-mail e data de nascimento nunca aparecem para os outros.|L’e-mail et la date de naissance ne sont jamais visibles par les autres.|بريدك الإلكتروني وتاريخ ميلادك لا يظهران للآخرين أبدًا.
Email o password errata.|Wrong email or password.|Correo o contraseña incorrectos.|E-mail ou senha incorretos.|E-mail ou mot de passe incorrect.|البريد الإلكتروني أو كلمة المرور غير صحيحة.
Entra nella community sportiva mondiale: segue atleti, partecipa ai tornei e condividi i tuoi risultati.|Join the worldwide sports community: follow athletes, enter tournaments and share your results.|Únete a la comunidad deportiva mundial: sigue a deportistas, participa en torneos y comparte tus resultados.|Entre na comunidade esportiva mundial: siga atletas, participe de torneios e compartilhe seus resultados.|Rejoins la communauté sportive mondiale : suis des athlètes, participe à des tournois et partage tes résultats.|انضم إلى المجتمع الرياضي العالمي: تابع الرياضيين وشارك في البطولات وانشر نتائجك.
Esci|Log out|Salir|Sair|Se déconnecter|تسجيل الخروج
Esci da tutti i dispositivi|Log out of all devices|Cerrar sesión en todos los dispositivos|Sair de todos os dispositivos|Se déconnecter de tous les appareils|تسجيل الخروج من جميع الأجهزة
Esci dalla squadra|Leave team|Salir del equipo|Sair do time|Quitter l’équipe|مغادرة الفريق
Esempio di pausa pubblicitaria: compare solo nella versione di prova.|Example ad break: it only appears in the trial version.|Ejemplo de pausa publicitaria: solo aparece en la versión de prueba.|Exemplo de pausa publicitária: só aparece na versão de teste.|Exemple de pause publicitaire : elle n’apparaît que dans la version d’essai.|مثال على فاصل إعلاني: يظهر فقط في النسخة التجريبية.
Esiste già: usa un nome o una giornata diversa.|Already exists: use another name or round.|Ya existe: usa otro nombre o jornada.|Já existe: use outro nome ou rodada.|Existe déjà : utilise un autre nom ou une autre journée.|موجود بالفعل: استخدم اسمًا أو جولة أخرى.
Faccine|Smileys|Caritas|Carinhas|Smileys|وجوه
Fai conoscere la tua attività agli sportivi di STADIUM: info@thestadium.live|Promote your business to the STADIUM community: info@thestadium.live|Da a conocer tu negocio a los deportistas de STADIUM: info@thestadium.live|Divulgue seu negócio aos esportistas do STADIUM: info@thestadium.live|Fais connaître ton activité aux sportifs de STADIUM : info@thestadium.live|عرّف رياضيي STADIUM بنشاطك التجاري: info@thestadium.live
Ferma la registrazione|Stop recording|Detener la grabación|Parar a gravação|Arrêter l’enregistrement|إيقاف التسجيل
Finale del torneo|Tournament final|Final del torneo|Final do torneio|Finale du tournoi|نهائي البطولة
Formazione|Line-up|Alineación|Escalação|Composition|التشكيلة
Foto|Photo|Foto|Foto|Photo|صورة
Video|Video|Vídeo|Vídeo|Vidéo|فيديو
Nota|Note|Nota|Nota|Note|ملاحظة
Luogo|Place|Lugar|Local|Lieu|المكان
Foto non riuscita. Riprova.|Photo failed. Try again.|No se pudo hacer la foto. Inténtalo de nuevo.|A foto falhou. Tente de novo.|Photo ratée. Réessaie.|فشل التقاط الصورة. حاول مرة أخرى.
Foto profilo aggiornata|Profile photo updated|Foto de perfil actualizada|Foto do perfil atualizada|Photo de profil mise à jour|تم تحديث صورة الملف
Foto profilo rimossa|Profile photo removed|Foto de perfil eliminada|Foto do perfil removida|Photo de profil retirée|تمت إزالة صورة الملف
Foto scattata|Photo taken|Foto hecha|Foto tirada|Photo prise|تم التقاط الصورة
Fotocamera|Camera|Cámara|Câmera|Appareil photo|الكاميرا
Fotocamera e storie|Camera and stories|Cámara e historias|Câmera e stories|Appareil photo et stories|الكاميرا والقصص
Fotocamera non disponibile. Chiudi le altre app che la stanno usando e riprova.|Camera unavailable. Close other apps using it and try again.|Cámara no disponible. Cierra otras apps que la usen e inténtalo de nuevo.|Câmera indisponível. Feche outros apps que a usam e tente de novo.|Caméra indisponible. Ferme les autres apps qui l’utilisent et réessaie.|الكاميرا غير متاحة. أغلق التطبيقات الأخرى التي تستخدمها وحاول مرة أخرى.
Gesti|Gestures|Gestos|Gestos|Gestes|إيماءات
Giocate|Played|Jugados|Jogos|Joués|لعب
Vinte|Won|Ganados|Vitórias|Gagnés|فوز
Pareggiate|Drawn|Empatados|Empates|Nuls|تعادل
Perse|Lost|Perdidos|Derrotas|Perdus|خسارة
Punti|Points|Puntos|Pontos|Points|النقاط
Giocatore con profilo privato|Player with a private profile|Jugador con perfil privado|Jogador com perfil privado|Joueur avec un profil privé|لاعب بملف خاص
Giocatore rimosso|Player removed|Jugador eliminado|Jogador removido|Joueur retiré|تمت إزالة اللاعب
Gioco in questa squadra|I play in this team|Juego en este equipo|Jogo neste time|Je joue dans cette équipe|ألعب في هذا الفريق
Gli utenti registrati possono trovarti e vedere post e storie. Se è spento ti vedi solo tu.|Registered users can find you and see your posts and stories. When off, only you can see them.|Los usuarios registrados pueden encontrarte y ver tus publicaciones e historias. Si está apagado, solo las ves tú.|Usuários cadastrados podem encontrar você e ver posts e stories. Desligado, só você vê.|Les membres inscrits peuvent te trouver et voir tes publications et stories. Si c’est désactivé, toi seul te vois.|يمكن للمستخدمين المسجلين العثور عليك ورؤية منشوراتك وقصصك. عند إيقافه تراها أنت فقط.
Grazie, la segnalazione è arrivata. La controlliamo e ti avvisiamo della decisione.|Thank you, we received your report. We will review it and tell you the decision.|Gracias, recibimos tu denuncia. La revisaremos y te avisaremos de la decisión.|Obrigado, recebemos sua denúncia. Vamos analisá-la e avisar você da decisão.|Merci, ton signalement est bien arrivé. Nous le vérifions et te préviendrons de la décision.|شكرًا، وصلنا بلاغك. سنراجعه ونخبرك بالقرار.
Guarda le storie|Watch stories|Ver historias|Ver stories|Regarder les stories|شاهد القصص
Guarda storia|Watch story|Ver historia|Ver story|Regarder la story|شاهد القصة
Hai bloccato questo utente|You blocked this user|Has bloqueado a este usuario|Você bloqueou este usuário|Tu as bloqué cet utilisateur|لقد حظرت هذا المستخدم
Hai già premiato oggi: potrai farlo di nuovo domani.|You already gave a cup here today: try again tomorrow.|Ya diste una copa hoy: podrás hacerlo de nuevo mañana.|Você já deu uma taça hoje: poderá dar de novo amanhã.|Tu as déjà récompensé aujourd’hui : tu pourras recommencer demain.|لقد منحت كأسًا هنا اليوم: يمكنك ذلك مجددًا غدًا.
Hai già usato le 3 coppe di oggi: tornano a mezzanotte|You have used today’s 3 cups: new ones at midnight|Ya usaste las 3 copas de hoy: vuelven a medianoche|Você já usou as 3 taças de hoje: elas voltam à meia-noite|Tu as déjà utilisé les 3 coupes du jour : elles reviennent à minuit|استخدمت كؤوس اليوم الثلاث: تعود عند منتصف الليل
Hai già usato le 3 coppe di oggi: tornano a mezzanotte.|You have used today’s 3 cups: new ones at midnight.|Ya usaste las 3 copas de hoy: vuelven a medianoche.|Você já usou as 3 taças de hoje: elas voltam à meia-noite.|Tu as déjà utilisé les 3 coupes du jour : elles reviennent à minuit.|استخدمت كؤوس اليوم الثلاث: تعود عند منتصف الليل.
Le hai usate tutte: tornano a mezzanotte|You used them all: new ones at midnight|Las usaste todas: vuelven a medianoche|Você usou todas: elas voltam à meia-noite|Tu les as toutes utilisées : elles reviennent à minuit|استخدمتها كلها: تعود عند منتصف الليل
Hai inviato molte segnalazioni oggi. Per le urgenze scrivi a info@thestadium.live.|You sent many reports today. For urgent cases write to info@thestadium.live.|Enviaste muchas denuncias hoy. Para urgencias escribe a info@thestadium.live.|Você enviou muitas denúncias hoje. Para urgências escreva para info@thestadium.live.|Tu as envoyé beaucoup de signalements aujourd’hui. En cas d’urgence, écris à info@thestadium.live.|أرسلت بلاغات كثيرة اليوم. للحالات العاجلة اكتب إلى info@thestadium.live.
Ho capito|Got it|Entendido|Entendi|J’ai compris|فهمت
Home|Home|Inicio|Início|Accueil|الرئيسية
I miei dati|My data|Mis datos|Meus dados|Mes données|بياناتي
I miei post|My posts|Mis publicaciones|Meus posts|Mes publications|منشوراتي
I miei tornei|My tournaments|Mis torneos|Meus torneios|Mes tournois|بطولاتي
I punti per la vittoria devono essere almeno quanto quelli per il pareggio.|Points for a win must be at least as many as for a draw.|Los puntos por victoria no pueden ser menos que los del empate.|Os pontos por vitória não podem ser menos que os do empate.|Les points pour la victoire doivent être au moins égaux à ceux du match nul.|يجب ألا تقل نقاط الفوز عن نقاط التعادل.
I tornei possono essere creati solo da maggiorenni.|Only adults can create tournaments.|Solo los mayores de edad pueden crear torneos.|Só maiores de idade podem criar torneios.|Seules les personnes majeures peuvent créer des tournois.|يمكن للبالغين فقط إنشاء البطولات.
Le dirette sono riservate ai maggiorenni.|Live streams are for adults only.|Los directos son solo para mayores de edad.|As transmissões são só para maiores de idade.|Les directs sont réservés aux personnes majeures.|البث المباشر للبالغين فقط.
I tuoi dati|Your details|Tus datos|Seus dados|Tes données|بياناتك
I tuoi follower|Your followers|Tus seguidores|Seus seguidores|Tes followers|متابعوك
IN DIRETTA|LIVE|EN DIRECTO|AO VIVO|EN DIRECT|مباشر
Il browser non ha il permesso di usare la fotocamera. Premi l’icona accanto all’indirizzo del sito, consenti la fotocamera e riprova.|The browser is not allowed to use the camera. Tap the icon next to the site address, allow the camera and try again.|El navegador no tiene permiso para usar la cámara. Pulsa el icono junto a la dirección del sitio, permite la cámara e inténtalo de nuevo.|O navegador não tem permissão para usar a câmera. Toque no ícone ao lado do endereço do site, permita a câmera e tente de novo.|Le navigateur n’a pas l’autorisation d’utiliser la caméra. Appuie sur l’icône à côté de l’adresse du site, autorise la caméra et réessaie.|المتصفح لا يملك إذنًا باستخدام الكاميرا. اضغط الرمز بجانب عنوان الموقع واسمح بالكاميرا وحاول مرة أخرى.
Il browser non riesce a leggere questa immagine: prova con un file JPG o PNG.|The browser cannot read this image: try a JPG or PNG file.|El navegador no puede leer esta imagen: prueba con un archivo JPG o PNG.|O navegador não consegue ler esta imagem: tente um arquivo JPG ou PNG.|Le navigateur ne peut pas lire cette image : essaie avec un fichier JPG ou PNG.|لا يستطيع المتصفح قراءة هذه الصورة: جرّب ملف JPG أو PNG.
Il browser non supporta la condivisione degli allegati: scaricali e condividili manualmente.|The browser cannot share attachments: download and share them yourself.|El navegador no permite compartir adjuntos: descárgalos y compártelos tú.|O navegador não compartilha anexos: baixe e compartilhe manualmente.|Le navigateur ne permet pas de partager les pièces jointes : télécharge-les et partage-les manuellement.|لا يدعم المتصفح مشاركة المرفقات: نزّلها وشاركها بنفسك.
Il commento può contenere al massimo 2000 caratteri|Comments can have up to 2000 characters|El comentario admite 2000 caracteres como máximo|O comentário pode ter no máximo 2000 caracteres|Le commentaire peut contenir au maximum 2000 caractères|الحد الأقصى للتعليق 2000 حرف
Il testo può contenere al massimo 5000 caratteri|Text can have up to 5000 characters|El texto admite 5000 caracteres como máximo|O texto pode ter no máximo 5000 caracteres|Le texte peut contenir au maximum 5000 caractères|الحد الأقصى للنص 5000 حرف
Il link non è valido. Prova ad accedere o richiedine uno nuovo.|The link is not valid. Try signing in or request a new one.|El enlace no es válido. Intenta iniciar sesión o pide otro.|O link não é válido. Tente entrar ou peça outro.|Le lien n’est pas valide. Essaie de te connecter ou demande-en un nouveau.|الرابط غير صالح. حاول تسجيل الدخول أو اطلب رابطًا جديدًا.
Il link è scaduto o già usato. Prova ad accedere: se serve potrai richiederne un altro.|The link has expired or was already used. Try signing in: you can request another if needed.|El enlace caducó o ya se usó. Intenta iniciar sesión: si hace falta podrás pedir otro.|O link expirou ou já foi usado. Tente entrar: se precisar, peça outro.|Le lien a expiré ou a déjà été utilisé. Essaie de te connecter : si besoin, tu pourras en demander un autre.|انتهت صلاحية الرابط أو استُخدم من قبل. حاول تسجيل الدخول: يمكنك طلب رابط آخر عند الحاجة.
Il mio profilo|My profile|Mi perfil|Meu perfil|Mon profil|ملفي الشخصي
Il post non è più disponibile.|This post is no longer available.|La publicación ya no está disponible.|O post não está mais disponível.|La publication n’est plus disponible.|لم يعد هذا المنشور متاحًا.
Il calendario non è ancora pronto.|The schedule is not ready yet.|El calendario aún no está listo.|O calendário ainda não está pronto.|Le calendrier n’est pas encore prêt.|جدول المباريات غير جاهز بعد.
Il tuo account è sospeso|Your account is suspended|Tu cuenta está suspendida|Sua conta está suspensa|Ton compte est suspendu|حسابك موقوف
Il tuo account è sospeso: non puoi pubblicare.|Your account is suspended: you cannot post.|Tu cuenta está suspendida: no puedes publicar.|Sua conta está suspensa: você não pode publicar.|Ton compte est suspendu : tu ne peux pas publier.|حسابك موقوف: لا يمكنك النشر.
Il tuo account è stato sospeso.|Your account has been suspended.|Tu cuenta ha sido suspendida.|Sua conta foi suspensa.|Ton compte a été suspendu.|تم إيقاف حسابك.
Il tuo voto|Your vote|Tu voto|Seu voto|Ton vote|صوتك
Impostazione salvata|Setting saved|Ajuste guardado|Configuração salva|Réglage enregistré|تم حفظ الإعداد
Impostazioni|Settings|Ajustes|Configurações|Réglages|الإعدادات
Post|Posts|Publicaciones|Publicações|Publications|المنشورات
Follower|Followers|Seguidores|Seguidores|Followers|المتابعون
Torneo|Tournament|Torneo|Torneio|Tournoi|البطولة
Segui già|Following|Siguiendo|Seguindo|Suivi|تتابعه
Aggiungi foto|Add photo|Añadir foto|Adicionar foto|Ajouter une photo|إضافة صورة
Togli foto|Remove photo|Quitar foto|Remover foto|Retirer la photo|إزالة الصورة
Togliere la foto del torneo?|Remove the tournament photo?|¿Quitar la foto del torneo?|Remover a foto do torneio?|Retirer la photo du tournoi ?|هل تريد إزالة صورة البطولة؟
Foto tolta|Photo removed|Foto quitada|Foto removida|Photo retirée|تمت إزالة الصورة
Foto del torneo aggiornata|Tournament photo updated|Foto del torneo actualizada|Foto do torneio atualizada|Photo du tournoi mise à jour|تم تحديث صورة البطولة
Impossibile salvare la foto.|Could not save the photo.|No se pudo guardar la foto.|Não foi possível salvar a foto.|Impossible d’enregistrer la photo.|تعذّر حفظ الصورة.
Scrivi all’organizzatore|Message the organiser|Escribir al organizador|Escrever ao organizador|Écrire à l’organisateur|مراسلة المنظم
Ora segui il torneo|You now follow the tournament|Ahora sigues el torneo|Agora você segue o torneio|Tu suis maintenant le tournoi|أنت الآن تتابع البطولة
Non segui più il torneo|You no longer follow the tournament|Ya no sigues el torneo|Você não segue mais o torneio|Tu ne suis plus le tournoi|لم تعد تتابع البطولة
Chi segue il torneo|Who follows the tournament|Quién sigue el torneo|Quem segue o torneio|Qui suit le tournoi|من يتابع البطولة
Ancora nessun follower. Condividi il torneo per farlo conoscere.|No followers yet. Share the tournament to spread the word.|Aún no hay seguidores. Comparte el torneo para darlo a conocer.|Ainda sem seguidores. Compartilhe o torneio para divulgá-lo.|Aucun follower pour le moment. Partage le tournoi pour le faire connaître.|لا يوجد متابعون بعد. شارك البطولة للتعريف بها.
Alcuni follower hanno un profilo privato e non compaiono.|Some followers have a private profile and are not shown.|Algunos seguidores tienen un perfil privado y no aparecen.|Alguns seguidores têm perfil privado e não aparecem.|Certains followers ont un profil privé et n’apparaissent pas.|بعض المتابعين ملفاتهم خاصة ولا يظهرون.
Il torneo non ha ancora post: scrivi il primo.|The tournament has no posts yet: write the first one.|El torneo aún no tiene publicaciones: escribe la primera.|O torneio ainda não tem publicações: escreva a primeira.|Le tournoi n’a pas encore de publications : écris la première.|لا توجد منشورات للبطولة بعد: اكتب أول منشور.
La Galleria del torneo è vuota: aggiungi la prima foto o il primo video.|The tournament’s Gallery is empty: add the first photo or video.|La Galería del torneo está vacía: añade la primera foto o el primer vídeo.|A Galeria do torneio está vazia: adicione a primeira foto ou o primeiro vídeo.|La Galerie du tournoi est vide : ajoute la première photo ou vidéo.|معرض البطولة فارغ: أضف أول صورة أو فيديو.
Pubblichi come torneo:|Posting as tournament:|Publicas como torneo:|Você publica como torneio:|Tu publies en tant que tournoi :|تنشر باسم البطولة:
Post pubblicato nella pagina del torneo|Posted on the tournament page|Publicado en la página del torneo|Publicado na página do torneio|Publié sur la page du tournoi|تم النشر في صفحة البطولة
ha iniziato a seguire il tuo torneo|started following your tournament|ha empezado a seguir tu torneo|começou a seguir seu torneio|suit maintenant ton tournoi|بدأ متابعة بطولتك
Il torneo che segui ha pubblicato un nuovo post.|The tournament you follow published a new post.|El torneo que sigues ha publicado algo nuevo.|O torneio que você segue publicou algo novo.|Le tournoi que tu suis a une nouvelle publication.|نشرت البطولة التي تتابعها منشورًا جديدًا.
Opzioni|Options|Opciones|Opções|Options|خيارات
Gira il telefono|Turn your phone|Gira el teléfono|Vire o celular|Tourne le téléphone|أدر هاتفك
Collega a un torneo (facoltativo)|Link to a tournament (optional)|Vincular a un torneo (opcional)|Vincular a um torneio (opcional)|Lier à un tournoi (facultatif)|ربط ببطولة (اختياري)
Nessun torneo|No tournament|Ningún torneo|Nenhum torneio|Aucun tournoi|بدون بطولة
La diretta comparirà nella pagina del torneo e ogni spettatore potrà fargli un regalo.|The live stream will appear on the tournament page and every viewer can send it a gift.|El directo aparecerá en la página del torneo y cada espectador podrá hacerle un regalo.|A transmissão aparecerá na página do torneio e cada espectador poderá dar um presente a ele.|Le direct apparaîtra sur la page du tournoi et chaque spectateur pourra lui faire un cadeau.|سيظهر البث في صفحة البطولة ويمكن لكل مشاهد تقديم هدية لها.
Il torneo è concluso: la diretta non verrà collegata.|The tournament is over: the live stream will not be linked.|El torneo ha terminado: el directo no se vinculará.|O torneio terminou: a transmissão não será vinculada.|Le tournoi est terminé : le direct ne sera pas lié.|انتهت البطولة: لن يُربط البث بها.
Non puoi trasmettere per questo torneo.|You cannot stream for this tournament.|No puedes transmitir para este torneo.|Você não pode transmitir para este torneio.|Tu ne peux pas diffuser pour ce tournoi.|لا يمكنك البث لهذه البطولة.
Se la diretta riguarda tutto il torneo, premi «Diretta» nella Home o nella pagina del torneo e scegli il torneo: ogni spettatore potrà fargli un regalo.|If the stream covers the whole tournament, press “Live” on the Home or on the tournament page and choose the tournament: every viewer can send it a gift.|Si el directo es de todo el torneo, pulsa «Directo» en el Inicio o en la página del torneo y elige el torneo: cada espectador podrá hacerle un regalo.|Se a transmissão for de todo o torneio, toque em “Ao vivo” no Início ou na página do torneio e escolha o torneio: cada espectador poderá dar um presente a ele.|Si le direct concerne tout le tournoi, appuie sur « Direct » sur l’Accueil ou sur la page du tournoi et choisis le tournoi : chaque spectateur pourra lui faire un cadeau.|إذا كان البث يخص البطولة كلها، فاضغط «مباشر» في الرئيسية أو في صفحة البطولة واختر البطولة: يمكن لكل مشاهد تقديم هدية لها.
Pallavolo|Volleyball|Voleibol|Vôlei|Volleyball|الكرة الطائرة
pallavolo|volleyball|voleibol|vôlei|volleyball|الكرة الطائرة
Padel|Padel|Pádel|Padel|Padel|بادل
Rugby|Rugby|Rugby|Rugby|Rugby|الرغبي
Tennis|Tennis|Tenis|Tênis|Tennis|التنس
Hockey|Hockey|Hockey|Hockey|Hockey|الهوكي
Cricket|Cricket|Críquet|Críquete|Cricket|الكريكيت
Invita la squadra|Invite your team|Invita a tu equipo|Convide seu time|Invite ton équipe|ادعُ فريقك
Manda il link del torneo ai tuoi compagni: si iscrivono e scelgono la squadra.|Send the tournament link to your teammates: they sign up and pick the team.|Envía el enlace del torneo a tus compañeros: se registran y eligen el equipo.|Envie o link do torneio aos seus colegas: eles se cadastram e escolhem o time.|Envoie le lien du tournoi à tes coéquipiers : ils s’inscrivent et choisissent l’équipe.|أرسل رابط البطولة إلى زملائك: يسجّلون ويختارون الفريق.
Invita su WhatsApp|Invite on WhatsApp|Invitar por WhatsApp|Convidar pelo WhatsApp|Inviter sur WhatsApp|دعوة عبر WhatsApp
Copia link|Copy link|Copiar enlace|Copiar link|Copier le lien|نسخ الرابط
Sponsorizzato da The Stadium|Sponsored by The Stadium|Patrocinado por The Stadium|Patrocinado pelo The Stadium|Sponsorisé par The Stadium|برعاية The Stadium
Tornei sponsorizzati da The Stadium|Tournaments sponsored by The Stadium|Torneos patrocinados por The Stadium|Torneios patrocinados pelo The Stadium|Tournois sponsorisés par The Stadium|البطولات التي يرعاها The Stadium
The Stadium sponsorizza alcuni tornei. Valutiamo l’organizzazione, il numero di squadre, il regolamento e la cura della pagina del torneo.|The Stadium sponsors some tournaments. We look at the organisation, the number of teams, the rules and how well the tournament page is kept.|The Stadium patrocina algunos torneos. Valoramos la organización, el número de equipos, el reglamento y el cuidado de la página del torneo.|O The Stadium patrocina alguns torneios. Avaliamos a organização, o número de times, o regulamento e o cuidado com a página do torneio.|The Stadium sponsorise certains tournois. Nous évaluons l’organisation, le nombre d’équipes, le règlement et le soin apporté à la page du tournoi.|يرعى The Stadium بعض البطولات. ننظر إلى التنظيم وعدد الفرق والقواعد والعناية بصفحة البطولة.
L’organizzatore deve indicare la suddivisione del premio nel regolamento, prima dell’inizio.|The organiser must state how the prize is split in the rules, before the tournament starts.|El organizador debe indicar el reparto del premio en el reglamento, antes del inicio.|O organizador deve indicar a divisão do prêmio no regulamento, antes do início.|L’organisateur doit indiquer la répartition du prix dans le règlement, avant le début.|يجب على المنظم توضيح طريقة تقسيم الجائزة في القواعد قبل بدء البطولة.
Il premio va al torneo: sarà poi l’organizzatore a decidere come suddividerlo.|The prize goes to the tournament: the organiser then decides how to split it.|El premio es para el torneo: después el organizador decide cómo repartirlo.|O prêmio vai para o torneio: depois o organizador decide como dividi-lo.|Le prix revient au tournoi : l’organisateur décide ensuite de sa répartition.|تذهب الجائزة إلى البطولة: ثم يقرر المنظم كيفية تقسيمها.
La sponsorizzazione verrà indicata solo nella fase finale del torneo, dalle semifinali in poi. Valuteremo le coppe ricevute, le dirette, la qualità del torneo e soprattutto la sportività.|Sponsorship will be shown only in the final stage of the tournament, from the semi-finals onwards. We will consider the cups received, the live streams, the quality of the tournament and above all sportsmanship.|El patrocinio se indicará solo en la fase final del torneo, desde las semifinales. Valoraremos las copas recibidas, los directos, la calidad del torneo y, sobre todo, la deportividad.|O patrocínio será indicado só na fase final do torneio, a partir das semifinais. Vamos avaliar as taças recebidas, as transmissões ao vivo, a qualidade do torneio e, acima de tudo, o espírito esportivo.|Le sponsoring sera indiqué uniquement en phase finale du tournoi, à partir des demi-finales. Nous évaluerons les coupes reçues, les directs, la qualité du tournoi et surtout la sportivité.|تظهر الرعاية فقط في المرحلة النهائية من البطولة، ابتداءً من نصف النهائي. سننظر إلى الكؤوس المستلمة والبث المباشر وجودة البطولة، وقبل كل شيء الروح الرياضية.
Fase finale|Final stage|Fase final|Fase final|Phase finale|المرحلة النهائية
Creare un torneo o essere attivi sul sito non dà diritto alla sponsorizzazione.|Creating a tournament or being active on the site does not entitle you to sponsorship.|Crear un torneo o ser activo en el sitio no da derecho al patrocinio.|Criar um torneio ou ser ativo no site não dá direito ao patrocínio.|Créer un tournoi ou être actif sur le site ne donne pas droit au sponsoring.|إنشاء بطولة أو النشاط على الموقع لا يمنح الحق في الرعاية.
Indietro|Back|Atrás|Voltar|Retour|رجوع
Indirizzo email non accettato.|Email address not accepted.|Dirección de correo no aceptada.|E-mail não aceito.|Adresse e-mail non acceptée.|عنوان البريد الإلكتروني غير مقبول.
Indirizzo o zona (facoltativo)|Address or area (optional)|Dirección o zona (opcional)|Endereço ou região (opcional)|Adresse ou quartier (facultatif)|العنوان أو المنطقة (اختياري)
Informativa privacy|Privacy notice|Aviso de privacidad|Aviso de privacidade|Politique de confidentialité|إشعار الخصوصية
Regole per il tuo Paese|Rules for your country|Normas de tu país|Regras do seu país|Règles pour ton pays|القواعد الخاصة ببلدك
Informazioni|Information|Información|Informações|Informations|معلومات
Inserisci email e password.|Enter email and password.|Introduce correo y contraseña.|Digite e-mail e senha.|Saisis ton e-mail et ton mot de passe.|أدخل البريد الإلكتروني وكلمة المرور.
Inserisci la password.|Enter your password.|Introduce la contraseña.|Digite a senha.|Saisis ton mot de passe.|أدخل كلمة المرور.
Inserisci l’email usata per registrarti.|Enter the email you signed up with.|Introduce el correo con el que te registraste.|Digite o e-mail usado no cadastro.|Saisis l’e-mail utilisé pour t’inscrire.|أدخل البريد الإلكتروني الذي سجّلت به.
Inserisci risultato o data|Enter result or date|Añadir resultado o fecha|Inserir resultado ou data|Saisir résultat ou date|إدخال النتيجة أو التاريخ
Correggi|Edit|Corregir|Corrigir|Corriger|تعديل
Inserisci il risultato di tutte e due le squadre.|Enter the score for both teams.|Introduce el resultado de los dos equipos.|Digite o resultado dos dois times.|Saisis le résultat des deux équipes.|أدخل نتيجة الفريقين.
Inserisci un indirizzo email valido|Enter a valid email address|Introduce un correo válido|Digite um e-mail válido|Saisis une adresse e-mail valide|أدخل عنوان بريد إلكتروني صالحًا
Scrivi un indirizzo email valido.|Enter a valid email address.|Introduce un correo válido.|Digite um e-mail válido.|Écris une adresse e-mail valide.|أدخل عنوان بريد إلكتروني صالحًا.
Installa|Install|Instalar|Instalar|Installer|تثبيت
Installa The Stadium|Install The Stadium|Instalar The Stadium|Instalar The Stadium|Installer The Stadium|تثبيت The Stadium
Installa The Stadium su questo dispositivo|Install The Stadium on this device|Instalar The Stadium en este dispositivo|Instalar o The Stadium neste aparelho|Installer The Stadium sur cet appareil|تثبيت The Stadium على هذا الجهاز
The Stadium è anche un’app|The Stadium is also an app|The Stadium también es una app|The Stadium também é um app|The Stadium est aussi une app|The Stadium متاح أيضًا كتطبيق
Mettila sul telefono o sul computer|Put it on your phone or computer|Ponla en tu teléfono u ordenador|Coloque no celular ou computador|Mets-la sur ton téléphone ou ton ordinateur|ضعه على هاتفك أو كمبيوترك
Apri The Stadium con|Open The Stadium with|Abre The Stadium con|Abra o The Stadium com|Ouvre The Stadium avec|افتح The Stadium باستخدام
Apri il menu con i|Open the menu with the|Abre el menú con los|Abra o menu com os|Ouvre le menu avec les|افتح القائمة من
Premi il pulsante|Tap the|Pulsa el botón|Toque no botão|Appuie sur le bouton|اضغط
(il quadrato con la freccia in su).|button (the square with an up arrow).|(el cuadrado con la flecha hacia arriba).|(o quadrado com a seta para cima).|(le carré avec la flèche vers le haut).|الزر (المربع الذي به سهم لأعلى).
Scegli|Choose|Elige|Escolha|Choisis|اختر
Aggiungi alla schermata Home|Add to Home Screen|Añadir a pantalla de inicio|Adicionar à Tela de Início|Sur l’écran d’accueil|إضافة إلى الشاشة الرئيسية
e poi|and then|y después|e depois|et puis|ثم
Premi i|Tap the|Pulsa los|Toque nos|Appuie sur les|اضغط
tre puntini|three dots|tres puntos|três pontinhos|trois points|النقاط الثلاث
in alto a destra.|at the top right.|arriba a la derecha.|no canto superior direito.|en haut à droite.|أعلى الشاشة.
Installa app|Install app|Instalar app|Instalar app|Installer l’application|تثبيت التطبيق
oppure|or|o|ou|ou|أو
Aggiungi a schermata Home|Add to Home screen|Añadir a pantalla de inicio|Adicionar à tela inicial|Ajouter à l’écran d’accueil|إضافة إلى الشاشة الرئيسية
(in Edge è dentro|(in Edge it is under|(en Edge está en|(no Edge fica em|(dans Edge, c’est dans|(في Edge تجدها ضمن
Invia|Send|Enviar|Enviar|Envoyer|إرسال
Invia di nuovo l’email|Send the email again|Enviar de nuevo el correo|Enviar o e-mail de novo|Renvoyer l’e-mail|إعادة إرسال البريد
Invia messaggio|Send message|Enviar mensaje|Enviar mensagem|Envoyer un message|إرسال رسالة
Invia segnalazione|Send report|Enviar denuncia|Enviar denúncia|Envoyer le signalement|إرسال البلاغ
Iscritto dal|Member since|Miembro desde|Membro desde|Membre depuis le|عضو منذ
La community|Community|La comunidad|A comunidade|La communauté|المجتمع
La nuova password deve contenere almeno 8 caratteri.|The new password must have at least 8 characters.|La nueva contraseña debe tener al menos 8 caracteres.|A nova senha deve ter pelo menos 8 caracteres.|Le nouveau mot de passe doit contenir au moins 8 caractères.|يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.
La nuova password deve essere diversa da quella attuale.|The new password must be different from the current one.|La nueva contraseña debe ser distinta de la actual.|A nova senha deve ser diferente da atual.|Le nouveau mot de passe doit être différent de l’actuel.|يجب أن تختلف كلمة المرور الجديدة عن الحالية.
La password attuale non è corretta.|The current password is wrong.|La contraseña actual no es correcta.|A senha atual não está correta.|Le mot de passe actuel est incorrect.|كلمة المرور الحالية غير صحيحة.
La password deve contenere almeno 8 caratteri|The password must have at least 8 characters|La contraseña debe tener al menos 8 caracteres|A senha deve ter pelo menos 8 caracteres|Le mot de passe doit contenir au moins 8 caractères|يجب أن تتكون كلمة المرور من 8 أحرف على الأقل
La squadra ha partite in calendario: elimina prima quelle.|This team has scheduled matches: delete them first.|El equipo tiene partidos programados: elimínalos primero.|O time tem partidas no calendário: exclua-as primeiro.|L’équipe a des matchs au calendrier : supprime-les d’abord.|لهذا الفريق مباريات مجدولة: احذفها أولًا.
La tua pubblicità qui|Your ad here|Tu publicidad aquí|Seu anúncio aqui|Ta publicité ici|إعلانك هنا
La tua storia|Your story|Tu historia|Seu story|Ta story|قصتك
Le due password nuove non coincidono.|The two new passwords do not match.|Las dos contraseñas nuevas no coinciden.|As duas senhas novas não coincidem.|Les deux nouveaux mots de passe ne correspondent pas.|كلمتا المرور الجديدتان غير متطابقتين.
Le password non coincidono|The passwords do not match|Las contraseñas no coinciden|As senhas não coincidem|Les mots de passe ne correspondent pas|كلمتا المرور غير متطابقتين
Le iscrizioni a questo torneo sono chiuse.|Sign-ups for this tournament are closed.|Las inscripciones a este torneo están cerradas.|As inscrições deste torneio estão encerradas.|Les inscriptions à ce tournoi sont fermées.|التسجيل في هذه البطولة مغلق.
Le iscrizioni in questo Paese non sono ancora aperte|Sign-ups are not open in this country yet|Los registros en este país aún no están abiertos|Os cadastros neste país ainda não estão abertos|Les inscriptions dans ce pays ne sont pas encore ouvertes|التسجيل غير متاح في هذا البلد بعد
Le registrazioni sono temporaneamente chiuse.|Sign-ups are temporarily closed.|Los registros están cerrados temporalmente.|Os cadastros estão temporariamente fechados.|Les inscriptions sont temporairement fermées.|التسجيل مغلق مؤقتًا.
Le tue coppe|Your cups|Tus copas|Suas taças|Tes coupes|كؤوسك
Le tue coppe di oggi|Your cups today|Tus copas de hoy|Suas taças de hoje|Tes coupes du jour|كؤوسك اليوم
Lingua|Language|Idioma|Idioma|Langue|اللغة
Lingua del sito|Site language|Idioma del sitio|Idioma do site|Langue du site|لغة الموقع
Link copiato|Link copied|Enlace copiado|Link copiado|Lien copié|تم نسخ الرابط
Link non valido. Usa il link di un video YouTube o di un canale Twitch.|Invalid link. Use a YouTube video or a Twitch channel link.|Enlace no válido. Usa el de un vídeo de YouTube o un canal de Twitch.|Link inválido. Use o de um vídeo do YouTube ou canal da Twitch.|Lien non valide. Utilise le lien d’une vidéo YouTube ou d’une chaîne Twitch.|رابط غير صالح. استخدم رابط فيديو YouTube أو قناة Twitch.
L’organizzatore non ha ancora scritto il regolamento.|The organiser has not written the rules yet.|El organizador aún no ha escrito el reglamento.|O organizador ainda não escreveu o regulamento.|L’organisateur n’a pas encore écrit le règlement.|لم يكتب المنظم القواعد بعد.
Mappa|Map|Mapa|Mapa|Carte|الخريطة
Messaggi|Messages|Mensajes|Mensagens|Messages|الرسائل
Messaggi diretti|Direct messages|Mensajes directos|Mensagens diretas|Messages directs|الرسائل المباشرة
Mette in pericolo un minorenne|Puts a minor at risk|Pone en peligro a un menor|Coloca um menor em perigo|Met un mineur en danger|يعرّض قاصرًا للخطر
Mi piace|Like|Me gusta|Curtir|J’aime|إعجاب
Microfono non disponibile: il video sarà senza audio|Microphone unavailable: the video will have no sound|Micrófono no disponible: el vídeo no tendrá sonido|Microfone indisponível: o vídeo ficará sem som|Micro indisponible : la vidéo sera sans son|الميكروفون غير متاح: سيكون الفيديو بلا صوت
Modifica|Edit|Editar|Editar|Modifier|تعديل
Modifica annullata|Edit cancelled|Edición cancelada|Edição cancelada|Modification annulée|تم إلغاء التعديل
Modifica i dati|Edit details|Editar datos|Editar dados|Modifier les données|تعديل البيانات
Modifica profilo|Edit profile|Editar perfil|Editar perfil|Modifier le profil|تعديل الملف الشخصي
Modifica torneo|Edit tournament|Editar torneo|Editar torneio|Modifier le tournoi|تعديل البطولة
Mostra città e paese|Show city and country|Mostrar ciudad y país|Mostrar cidade e país|Montrer la ville et le pays|إظهار المدينة والبلد
Mostra il ruolo|Show role|Mostrar rol|Mostrar função|Montrer le rôle|إظهار الدور
Mostra lo sport preferito|Show favourite sport|Mostrar deporte favorito|Mostrar esporte favorito|Montrer le sport préféré|إظهار الرياضة المفضلة
Mostra nome e cognome|Show full name|Mostrar nombre y apellido|Mostrar nome e sobrenome|Montrer le prénom et le nom|إظهار الاسم الكامل
Motivo:|Reason:|Motivo:|Motivo:|Motif :|السبب:
Nascondi|Hide|Ocultar|Ocultar|Masquer|إخفاء
Navigazione principale|Main navigation|Navegación principal|Navegação principal|Navigation principale|القائمة الرئيسية
Nazione|Country|País|País|Pays|البلد
Nessun commento.|No comments.|Sin comentarios.|Sem comentários.|Aucun commentaire.|لا توجد تعليقات.
Nessun messaggio. Cerca una persona con la lente, apri il suo profilo e premi «Invia messaggio».|No messages. Search for someone, open their profile and tap “Send message”.|No hay mensajes. Busca a alguien con la lupa, abre su perfil y pulsa «Enviar mensaje».|Nenhuma mensagem. Busque alguém pela lupa, abra o perfil e toque em “Enviar mensagem”.|Aucun message. Cherche une personne avec la loupe, ouvre son profil et appuie sur « Envoyer un message ».|لا توجد رسائل. ابحث عن شخص وافتح ملفه واضغط «إرسال رسالة».
Nessun post dalle persone che segui.|No posts from people you follow.|No hay publicaciones de quienes sigues.|Nenhum post de quem você segue.|Aucune publication des personnes que tu suis.|لا توجد منشورات ممن تتابعهم.
Nessuna notifica.|No notifications.|Sin notificaciones.|Sem notificações.|Aucune notification.|لا توجد إشعارات.
Nessuna fotocamera trovata su questo dispositivo.|No camera found on this device.|No se encontró ninguna cámara en este dispositivo.|Nenhuma câmera encontrada neste aparelho.|Aucune caméra trouvée sur cet appareil.|لم يُعثر على كاميرا في هذا الجهاز.
Nome|Name|Nombre|Nome|Prénom|الاسم
Nome (facoltativo)|First name (optional)|Nombre (opcional)|Nome (opcional)|Prénom (facultatif)|الاسم الأول (اختياري)
Nome del campo|Venue name|Nombre del campo|Nome do campo|Nom du terrain|اسم الملعب
Nome dell’attività|Business name|Nombre del negocio|Nome do negócio|Nom de l’activité|اسم النشاط التجاري
Nome e cognome|Full name|Nombre y apellido|Nome e sobrenome|Prénom et nom|الاسم الكامل
Non ha ancora pubblicato post.|No posts yet.|Aún no ha publicado nada.|Ainda não publicou nada.|Aucune publication pour le moment.|لا توجد منشورات بعد.
Non hai ancora pubblicato post.|You have not posted yet.|Aún no has publicado nada.|Você ainda não publicou nada.|Tu n’as encore rien publié.|لم تنشر شيئًا بعد.
Non hai ancora follower.|You have no followers yet.|Aún no tienes seguidores.|Você ainda não tem seguidores.|Tu n’as pas encore de followers.|ليس لديك متابعون بعد.
Non hai bloccato nessuno.|You have not blocked anyone.|No has bloqueado a nadie.|Você não bloqueou ninguém.|Tu n’as bloqué personne.|لم تحظر أحدًا.
Non indicato|Not set|Sin indicar|Não informado|Non indiqué|غير محدد
Non puoi dare una coppa qui.|You cannot give a cup here.|No puedes dar una copa aquí.|Você não pode dar uma taça aqui.|Tu ne peux pas donner de coupe ici.|لا يمكنك منح كأس هنا.
Non puoi scrivere a questo utente|You cannot message this user|No puedes escribir a este usuario|Você não pode escrever a este usuário|Tu ne peux pas écrire à cet utilisateur|لا يمكنك مراسلة هذا المستخدم
Non puoi scrivere a questo utente.|You cannot message this user.|No puedes escribir a este usuario.|Você não pode escrever a este usuário.|Tu ne peux pas écrire à cet utilisateur.|لا يمكنك مراسلة هذا المستخدم.
Non puoi seguire questo utente.|You cannot follow this user.|No puedes seguir a este usuario.|Você não pode seguir este usuário.|Tu ne peux pas suivre cet utilisateur.|لا يمكنك متابعة هذا المستخدم.
Non segui ancora nessuno.|You are not following anyone yet.|Aún no sigues a nadie.|Você ainda não segue ninguém.|Tu ne suis encore personne.|أنت لا تتابع أحدًا بعد.
Non trovi l’email di conferma? Controlla lo spam o richiedila di nuovo.|Can’t find the confirmation email? Check your spam or request it again.|¿No encuentras el correo de confirmación? Mira en spam o pídelo de nuevo.|Não achou o e-mail de confirmação? Veja o spam ou peça de novo.|Tu ne trouves pas l’e-mail de confirmation ? Regarde dans les spams ou demande-le à nouveau.|لم تجد رسالة التأكيد؟ تحقق من البريد غير المرغوب فيه أو اطلبها من جديد.
Notifiche|Notifications|Notificaciones|Notificações|Notifications|الإشعارات
Nuova email|New email|Nuevo correo|Novo e-mail|Nouvel e-mail|البريد الإلكتروني الجديد
Nuova password|New password|Nueva contraseña|Nova senha|Nouveau mot de passe|كلمة المرور الجديدة
Nuovi follower|New followers|Nuevos seguidores|Novos seguidores|Nouveaux followers|متابعون جدد
Nuovo torneo|New tournament|Nuevo torneo|Novo torneio|Nouveau tournoi|بطولة جديدة
Odio o discriminazione|Hate or discrimination|Odio o discriminación|Ódio ou discriminação|Haine ou discrimination|كراهية أو تمييز
Ogni giorno hai 3 coppe per premiare i post, gli utenti e i campi che ti piacciono. A mezzanotte, nell’ora del posto in cui ti trovi, tornano 3: quelle non usate non si accumulano. Allo stesso post, utente o campo puoi darne una al giorno. Le coppe non hanno valore in denaro.|Every day you have 3 cups to reward posts, users and venues you like. At midnight, your local time, you are back to 3: unused cups do not add up. You can give one a day to the same post, user or venue. Cups have no cash value.|Cada día tienes 3 copas para premiar publicaciones, usuarios y campos que te gusten. A medianoche, hora local, vuelves a tener 3: las que no uses no se acumulan. Puedes dar una al día a la misma publicación, usuario o campo. Las copas no tienen valor en dinero.|Todo dia você tem 3 taças para premiar posts, usuários e campos de que gosta. À meia-noite, no seu horário local, voltam a ser 3: as não usadas não se acumulam. Você pode dar uma por dia ao mesmo post, usuário ou campo. As taças não têm valor em dinheiro.|Chaque jour, tu as 3 coupes pour récompenser les publications, membres et terrains qui te plaisent. À minuit, à l’heure de l’endroit où tu te trouves, tu en retrouves 3 : celles non utilisées ne se cumulent pas. Tu peux en donner une par jour à la même publication, au même membre ou au même terrain. Les coupes n’ont aucune valeur en argent.|كل يوم لديك 3 كؤوس لمكافأة المنشورات والمستخدمين والملاعب التي تعجبك. عند منتصف الليل بتوقيتك المحلي تعود إلى 3: الكؤوس غير المستخدمة لا تتراكم. يمكنك منح كأس واحدة يوميًا للمنشور أو المستخدم أو الملعب نفسه. ليست للكؤوس قيمة نقدية.
Ogni nome deve avere da 2 a 60 lettere.|Each name must have 2 to 60 letters.|Cada nombre debe tener entre 2 y 60 letras.|Cada nome deve ter de 2 a 60 letras.|Chaque nom doit avoir de 2 à 60 lettres.|يجب أن يتكون كل اسم من 2 إلى 60 حرفًا.
Operazione non consentita.|Not allowed.|Operación no permitida.|Operação não permitida.|Opération non autorisée.|غير مسموح.
Organizzatore|Organiser|Organizador|Organizador|Organisateur|المنظم
Organizzatore: The Stadium (esempio)|Organiser: The Stadium (example)|Organizador: The Stadium (ejemplo)|Organizador: The Stadium (exemplo)|Organisateur : The Stadium (exemple)|المنظم: The Stadium (مثال)
Organizzatore:|Organiser:|Organizador:|Organizador:|Organisateur :|المنظم:
Osservatore|Scout|Ojeador|Olheiro|Recruteur|كشّاف
PUBBLICITÀ|ADVERTISEMENT|PUBLICIDAD|PUBLICIDADE|PUBLICITÉ|إعلان
Paese in cui vivi|Country where you live|País en el que vives|País onde você mora|Pays où tu vis|البلد الذي تعيش فيه
Panchina:|Bench:|Banquillo:|Banco:|Remplaçants :|البدلاء:
Libero|Open|Libre|Livre|Libre|فتح
Partita aggiornata|Match updated|Partido actualizado|Partida atualizada|Match mis à jour|تم تحديث المباراة
Partita aggiunta|Match added|Partido añadido|Partida adicionada|Match ajouté|تمت إضافة المباراة
Partita eliminata|Match deleted|Partido eliminado|Partida excluída|Match supprimé|تم حذف المباراة
Password|Password|Contraseña|Senha|Mot de passe|كلمة المرور
Password aggiornata|Password updated|Contraseña actualizada|Senha atualizada|Mot de passe mis à jour|تم تحديث كلمة المرور
Password aggiornata.|Password updated.|Contraseña actualizada.|Senha atualizada.|Mot de passe mis à jour.|تم تحديث كلمة المرور.
Password attuale|Current password|Contraseña actual|Senha atual|Mot de passe actuel|كلمة المرور الحالية
Password dimenticata?|Forgot your password?|¿Olvidaste tu contraseña?|Esqueceu a senha?|Mot de passe oublié ?|هل نسيت كلمة المرور؟
Password troppo debole: scegline una più lunga o complessa.|Password too weak: choose a longer or more complex one.|Contraseña demasiado débil: elige una más larga o compleja.|Senha muito fraca: escolha uma mais longa ou complexa.|Mot de passe trop faible : choisis-en un plus long ou plus complexe.|كلمة المرور ضعيفة: اختر كلمة أطول أو أكثر تعقيدًا.
Per correggerla scrivi a info@thestadium.live|To correct it write to info@thestadium.live|Para corregirla escribe a info@thestadium.live|Para corrigir, escreva para info@thestadium.live|Pour la corriger, écris à info@thestadium.live|لتصحيحه اكتب إلى info@thestadium.live
Persone che segui|People you follow|Personas que sigues|Pessoas que você segue|Personnes que tu suis|أشخاص تتابعهم
Posizioni indicative: i giocatori sono messi in campo nell’ordine dell’elenco.|Indicative positions: players are placed in list order.|Posiciones orientativas: los jugadores se colocan en el orden de la lista.|Posições indicativas: os jogadores entram na ordem da lista.|Positions indicatives : les joueurs sont placés dans l’ordre de la liste.|مراكز تقريبية: يوضع اللاعبون حسب ترتيب القائمة.
Post aggiornato|Post updated|Publicación actualizada|Post atualizado|Publication mise à jour|تم تحديث المنشور
Post eliminato|Post deleted|Publicación eliminada|Post excluído|Publication supprimée|تم حذف المنشور
Post pubblicato nel feed e nel profilo|Posted to the feed and your profile|Publicado en el inicio y en tu perfil|Publicado no feed e no perfil|Publié sur le fil et sur ton profil|تم النشر في الصفحة الرئيسية وفي ملفك
Premio (facoltativo)|Prize (optional)|Premio (opcional)|Prêmio (opcional)|Prix (facultatif)|الجائزة (اختياري)
Prima giornata (poi una a settimana)|First round (then one a week)|Primera jornada (luego una por semana)|Primeira rodada (depois uma por semana)|Première journée (puis une par semaine)|الجولة الأولى (ثم جولة كل أسبوع)
Prima squadra|First team|Primer equipo|Primeiro time|Première équipe|الفريق الأول
Seconda squadra|Second team|Segundo equipo|Segundo time|Deuxième équipe|الفريق الثاني
Scegli due squadre diverse.|Choose two different teams.|Elige dos equipos distintos.|Escolha dois times diferentes.|Choisis deux équipes différentes.|اختر فريقين مختلفين.
Privacy|Privacy|Privacidad|Privacidade|Confidentialité|الخصوصية
Privacy e sicurezza|Privacy and security|Privacidad y seguridad|Privacidade e segurança|Confidentialité et sécurité|الخصوصية والأمان
Privato: solo io|Private: only me|Privado: solo yo|Privado: só eu|Privé : moi seul|خاص: أنا فقط
Pubblico: gli utenti registrati|Public: registered users|Público: usuarios registrados|Público: usuários cadastrados|Public : les membres inscrits|عام: المستخدمون المسجلون
Profilo|Profile|Perfil|Perfil|Profil|ملفي
Profilo aggiornato|Profile updated|Perfil actualizado|Perfil atualizado|Profil mis à jour|تم تحديث الملف الشخصي
Profilo pubblico|Public profile|Perfil público|Perfil público|Profil public|ملف عام
Pubblica|Publish|Publicar|Publicar|Publier|نشر
Pubblica la diretta|Publish live stream|Publicar directo|Publicar transmissão|Publier le direct|نشر البث المباشر
Pubblica storia|Publish story|Publicar historia|Publicar story|Publier la story|نشر القصة
Punti pareggio|Points for a draw|Puntos por empate|Pontos por empate|Points match nul|نقاط التعادل
Punti vittoria|Points for a win|Puntos por victoria|Pontos por vitória|Points victoire|نقاط الفوز
Puoi aggiungere al massimo 5 campi al giorno.|You can add up to 5 venues a day.|Puedes añadir 5 campos al día como máximo.|Você pode adicionar no máximo 5 campos por dia.|Tu peux ajouter au maximum 5 terrains par jour.|يمكنك إضافة 5 ملاعب كحد أقصى يوميًا.
Puoi anche bloccare la persona dal suo profilo: non vedrete più i contenuti l’uno dell’altro.|You can also block this person from their profile: you will no longer see each other’s content.|También puedes bloquear a la persona desde su perfil: dejaréis de ver el contenido del otro.|Você também pode bloquear a pessoa no perfil dela: vocês não verão mais o conteúdo um do outro.|Tu peux aussi bloquer la personne depuis son profil : vous ne verrez plus vos contenus respectifs.|يمكنك أيضًا حظر هذا الشخص من ملفه: لن يرى أي منكما محتوى الآخر.
Puoi avere al massimo 32 squadre.|You can have up to 32 teams.|Puedes tener 32 equipos como máximo.|Você pode ter no máximo 32 times.|Tu peux avoir au maximum 32 équipes.|الحد الأقصى 32 فريقًا.
Puoi leggere ma non pubblicare. Se pensi sia un errore, scrivi a info@thestadium.live.|You can read but not post. If you think this is a mistake, write to info@thestadium.live.|Puedes leer pero no publicar. Si crees que es un error, escribe a info@thestadium.live.|Você pode ler, mas não publicar. Se acha que é um erro, escreva para info@thestadium.live.|Tu peux lire mais pas publier. Si tu penses qu’il s’agit d’une erreur, écris à info@thestadium.live.|يمكنك القراءة دون النشر. إذا كنت ترى أن هذا خطأ فاكتب إلى info@thestadium.live.
Questo browser non può registrare video: usa «Aggiungi storia» e scegli un video|This browser cannot record video: use “Add story” and choose a video|Este navegador no puede grabar vídeo: usa «Añadir historia» y elige uno|Este navegador não grava vídeo: use “Adicionar story” e escolha um|Ce navigateur ne peut pas enregistrer de vidéos : utilise « Ajouter une story » et choisis une vidéo|لا يستطيع هذا المتصفح تسجيل الفيديو: استخدم «إضافة قصة» واختر فيديو
Questo campo c’è già.|This venue is already listed.|Este campo ya existe.|Este campo já existe.|Ce terrain existe déjà.|هذا الملعب مدرج بالفعل.
Questo contenuto non c’è più.|This content no longer exists.|Este contenido ya no existe.|Este conteúdo não existe mais.|Ce contenu n’existe plus.|لم يعد هذا المحتوى موجودًا.
Questo post non contiene testo da copiare.|This post has no text to copy.|Esta publicación no tiene texto para copiar.|Este post não tem texto para copiar.|Cette publication ne contient pas de texte à copier.|لا يحتوي هذا المنشور على نص لنسخه.
Questo post non ha un link pubblico. Puoi condividere il testo e, se supportato, gli allegati.|This post has no public link. You can share its text and, where supported, its attachments.|Esta publicación no tiene enlace público. Puedes compartir el texto y, si es posible, los adjuntos.|Este post não tem link público. Você pode compartilhar o texto e, se possível, os anexos.|Cette publication n’a pas de lien public. Tu peux partager le texte et, si c’est possible, les pièces jointes.|ليس لهذا المنشور رابط عام. يمكنك مشاركة نصه، ومرفقاته حيث يكون ذلك مدعومًا.
Questo profilo è privato o non esiste più.|This profile is private or no longer exists.|Este perfil es privado o ya no existe.|Este perfil é privado ou não existe mais.|Ce profil est privé ou n’existe plus.|هذا الملف خاص أو لم يعد موجودًا.
Questo utente non accetta messaggi.|This user does not accept messages.|Este usuario no acepta mensajes.|Este usuário não aceita mensagens.|Cet utilisateur n’accepte pas les messages.|هذا المستخدم لا يقبل الرسائل.
Registra il video|Record video|Grabar vídeo|Gravar vídeo|Enregistrer la vidéo|تسجيل فيديو
Registrati|Sign up|Registrarse|Cadastrar-se|S’inscrire|إنشاء حساب
Regolamento e note|Rules and notes|Reglamento y notas|Regulamento e notas|Règlement et notes|القواعد والملاحظات
Ricerca…|Searching…|Buscando…|Buscando…|Recherche…|جارٍ البحث…
Rifai|Retake|Repetir|Refazer|Refaire|إعادة الالتقاط
Rimuovere il giocatore dal torneo?|Remove the player from the tournament?|¿Quitar al jugador del torneo?|Remover o jogador do torneio?|Retirer le joueur du tournoi ?|هل تريد إزالة اللاعب من البطولة؟
Rimuovere la foto profilo?|Remove your profile photo?|¿Quitar la foto de perfil?|Remover a foto do perfil?|Retirer la photo de profil ?|هل تريد إزالة صورة ملفك؟
Rimuovi|Remove|Quitar|Remover|Retirer|إزالة
Rimuovi foto|Remove photo|Quitar foto|Remover foto|Retirer la photo|إزالة الصورة
Ripeti la nuova password|Repeat the new password|Repite la nueva contraseña|Repita a nova senha|Répète le nouveau mot de passe|كرر كلمة المرور الجديدة
Ripeti la password|Repeat the password|Repite la contraseña|Repita a senha|Répète le mot de passe|كرر كلمة المرور
Risultati delle tue partite|Results of your matches|Resultados de tus partidos|Resultados das suas partidas|Résultats de tes matchs|نتائج مبارياتك
Ruolo|Role|Rol|Função|Rôle|الدور
SPAZIO DISPONIBILE|SPACE AVAILABLE|ESPACIO DISPONIBLE|ESPAÇO DISPONÍVEL|ESPACE DISPONIBLE|مساحة متاحة
Spazio Pubblicità|Advertising|Publicidad|Publicidade|Espace publicitaire|الإعلانات
Spazi pubblicitari|Advertising spaces|Espacios publicitarios|Espaços publicitários|Espaces publicitaires|المساحات الإعلانية
STADIUM • TORNEI • ATLETI • COMMUNITY • THE WORLD PLAYS HERE •|STADIUM • TOURNAMENTS • ATHLETES • COMMUNITY • THE WORLD PLAYS HERE •|STADIUM • TORNEOS • DEPORTISTAS • COMUNIDAD • THE WORLD PLAYS HERE •|STADIUM • TORNEIOS • ATLETAS • COMUNIDADE • THE WORLD PLAYS HERE •|STADIUM • TOURNOIS • ATHLÈTES • COMMUNAUTÉ • THE WORLD PLAYS HERE •|STADIUM • بطولات • رياضيون • مجتمع • العالم يلعب هنا •
Salva|Save|Guardar|Salvar|Enregistrer|حفظ
Salva modifiche|Save changes|Guardar cambios|Salvar alterações|Enregistrer les modifications|حفظ التغييرات
Salva password|Save password|Guardar contraseña|Salvar senha|Enregistrer le mot de passe|حفظ كلمة المرور
Salva profilo|Save profile|Guardar perfil|Salvar perfil|Enregistrer le profil|حفظ الملف الشخصي
Salvataggio della foto…|Saving photo…|Guardando la foto…|Salvando a foto…|Enregistrement de la photo…|جارٍ حفظ الصورة…
Sblocca|Unblock|Desbloquear|Desbloquear|Débloquer|إلغاء الحظر
Scarica una copia dei miei dati|Download a copy of my data|Descargar una copia de mis datos|Baixar uma cópia dos meus dados|Télécharger une copie de mes données|تنزيل نسخة من بياناتي
Scatta la foto|Take photo|Hacer la foto|Tirar a foto|Prendre la photo|التقاط صورة
Scegli il Paese|Choose your country|Elige tu país|Escolha seu país|Choisis le pays|اختر بلدك
Scegli il Paese in cui vivi|Choose the country where you live|Elige el país en el que vives|Escolha o país onde você mora|Choisis le pays où tu vis|اختر البلد الذي تعيش فيه
Scegli il migliore in campo|Choose the best player|Elige al mejor jugador|Escolha o melhor em campo|Choisis le meilleur joueur du match|اختر أفضل لاعب
Scegli per cosa ricevere un avviso nella campanella.|Choose what the bell notifies you about.|Elige de qué te avisa la campana.|Escolha sobre o que o sino avisa você.|Choisis pour quoi recevoir une notification dans la cloche.|اختر ما تنبهك إليه الإشعارات.
Scegli se il profilo è pubblico o privato|Choose whether your profile is public or private|Elige si el perfil es público o privado|Escolha se o perfil é público ou privado|Choisis si le profil est public ou privé|اختر ما إذا كان ملفك عامًا أم خاصًا
Scegli un motivo.|Choose a reason.|Elige un motivo.|Escolha um motivo.|Choisis un motif.|اختر سببًا.
Scegli una nuova password|Choose a new password|Elige una nueva contraseña|Escolha uma nova senha|Choisis un nouveau mot de passe|اختر كلمة مرور جديدة
Scegli…|Choose…|Elige…|Escolha…|Choisis…|اختر…
Scrivi almeno una squadra.|Enter at least one team.|Escribe al menos un equipo.|Escreva pelo menos um time.|Écris au moins une équipe.|أدخل فريقًا واحدًا على الأقل.
Scrivi il primo messaggio.|Write the first message.|Escribe el primer mensaje.|Escreva a primeira mensagem.|Écris le premier message.|اكتب أول رسالة.
Scrivi la password attuale.|Enter your current password.|Escribe la contraseña actual.|Digite a senha atual.|Écris ton mot de passe actuel.|أدخل كلمة المرور الحالية.
Scrivi la tua email qui sopra, poi premi di nuovo «Password dimenticata?».|Enter your email above, then tap “Forgot your password?” again.|Escribe tu correo arriba y pulsa otra vez «¿Olvidaste tu contraseña?».|Digite seu e-mail acima e toque de novo em “Esqueceu a senha?”.|Écris ton e-mail ci-dessus, puis appuie à nouveau sur « Mot de passe oublié ? ».|أدخل بريدك الإلكتروني أعلاه، ثم اضغط «هل نسيت كلمة المرور؟» من جديد.
Scrivi nome, città e nazione.|Enter name, city and country.|Escribe nombre, ciudad y país.|Escreva nome, cidade e país.|Écris le nom, la ville et le pays.|أدخل الاسم والمدينة والبلد.
Scrivi un commento prima di inviarlo.|Write a comment before sending.|Escribe un comentario antes de enviarlo.|Escreva um comentário antes de enviar.|Écris un commentaire avant de l’envoyer.|اكتب تعليقًا قبل الإرسال.
Scrivi un commento...|Write a comment...|Escribe un comentario...|Escreva um comentário...|Écris un commentaire...|اكتب تعليقًا...
Scrivi un messaggio...|Write a message...|Escribe un mensaje...|Escreva uma mensagem...|Écris un message...|اكتب رسالة...
Scrivi un nome di almeno 3 lettere.|Enter a name of at least 3 letters.|Escribe un nombre de al menos 3 letras.|Escreva um nome com pelo menos 3 letras.|Écris un nom d’au moins 3 lettres.|أدخل اسمًا من 3 أحرف على الأقل.
Scrivi un titolo|Enter a title|Escribe un título|Escreva um título|Écris un titre|أدخل عنوانًا
Se il profilo è pubblico, gli altri possono scriverti.|If your profile is public, others can message you.|Si tu perfil es público, los demás pueden escribirte.|Se o perfil for público, os outros podem escrever para você.|Si le profil est public, les autres peuvent t’écrire.|إذا كان ملفك عامًا، يمكن للآخرين مراسلتك.
Se il profilo è pubblico, gli utenti registrati possono scriverti.|If your profile is public, registered users can message you.|Si tu perfil es público, los usuarios registrados pueden escribirte.|Se o perfil for público, usuários cadastrados podem escrever para você.|Si le profil est public, les membres inscrits peuvent t’écrire.|إذا كان ملفك عامًا، يمكن للمستخدمين المسجلين مراسلتك.
Se la condivisione degli allegati non è supportata, scaricali e aggiungili sul sito scelto.|If attachments cannot be shared, download them and add them on the site you chose.|Si no se pueden compartir los adjuntos, descárgalos y añádelos en el sitio elegido.|Se não for possível compartilhar os anexos, baixe-os e adicione no site escolhido.|Si le partage des pièces jointes n’est pas possible, télécharge-les et ajoute-les sur le site choisi.|إذا تعذّرت مشاركة المرفقات، نزّلها وأضفها في الموقع الذي اخترته.
Se l’account è in attesa di conferma, riceverai una nuova email.|If your account is awaiting confirmation, you will get a new email.|Si la cuenta está pendiente de confirmar, recibirás otro correo.|Se a conta estiver aguardando confirmação, você receberá outro e-mail.|Si le compte est en attente de confirmation, tu recevras un nouvel e-mail.|إذا كان حسابك في انتظار التأكيد، فستصلك رسالة جديدة.
Se qualcuno è in pericolo adesso, chiama subito il numero di emergenza del tuo Paese.|If someone is in danger now, call your country’s emergency number immediately.|Si alguien está en peligro ahora, llama de inmediato al número de emergencia de tu país.|Se alguém está em perigo agora, ligue já para o número de emergência do seu país.|Si quelqu’un est en danger maintenant, appelle immédiatement le numéro d’urgence de ton pays.|إذا كان شخص في خطر الآن، فاتصل فورًا برقم الطوارئ في بلدك.
Se è pubblico si vedono username, foto, post e storie. Scegli cos’altro mostrare:|If public, your username, photo, posts and stories are visible. Choose what else to show:|Si es público se ven tu usuario, foto, publicaciones e historias. Elige qué más mostrar:|Se for público, aparecem usuário, foto, posts e stories. Escolha o que mais mostrar:|S’il est public, le nom d’utilisateur, la photo, les publications et les stories sont visibles. Choisis ce que tu veux montrer d’autre :|إذا كان عامًا، يظهر اسم المستخدم والصورة والمنشورات والقصص. اختر ما تريد إظهاره أيضًا:
Segna lette|Mark as read|Marcar como leídas|Marcar como lidas|Tout marquer comme lu|تحديد كمقروء
Segnala|Report|Denunciar|Denunciar|Signaler|إبلاغ
Segui|Follow|Seguir|Seguir|Suivre|متابعة
Seguiti|Following|Seguidos|Seguindo|Suivis|تتابعه
seguiti|following|seguidos|seguindo|suivis|يتابع
follower|followers|seguidores|seguidores|followers|متابعون
follower •|followers •|seguidores •|seguidores •|followers •|متابعون •
Smetti di seguire|Unfollow|Dejar de seguir|Deixar de seguir|Ne plus suivre|إلغاء المتابعة
Sei già in una squadra di questo torneo.|You are already in a team in this tournament.|Ya estás en un equipo de este torneo.|Você já está em um time deste torneio.|Tu es déjà dans une équipe de ce tournoi.|أنت في فريق في هذه البطولة بالفعل.
Sei in squadra|You are in the team|Estás en el equipo|Você está no time|Tu es dans l’équipe|أنت في الفريق
Sei uscito dalla squadra|You left the team|Has salido del equipo|Você saiu do time|Tu as quitté l’équipe|غادرت الفريق
Senza scadenza|No end date|Sin fecha límite|Sem prazo|Sans date de fin|بدون تاريخ نهاية
Serve solo il Paese, per applicare le regole giuste. Nel prossimo passaggio scegli cosa mostrare.|Only the country is required, to apply the right rules. Next you choose what to show.|Solo hace falta el país, para aplicar las normas correctas. En el siguiente paso eliges qué mostrar.|Só o país é obrigatório, para aplicar as regras certas. No próximo passo você escolhe o que mostrar.|Seul le pays est nécessaire, pour appliquer les bonnes règles. À l’étape suivante, choisis ce que tu veux montrer.|البلد فقط مطلوب لتطبيق القواعد الصحيحة. بعد ذلك تختار ما تريد إظهاره.
Servizio non raggiungibile. Controlla la rete e ricarica la pagina.|Service unavailable. Check your network and reload the page.|Servicio no disponible. Revisa la red y recarga la página.|Serviço indisponível. Verifique a rede e recarregue a página.|Service injoignable. Vérifie ton réseau et recharge la page.|الخدمة غير متاحة. تحقق من الشبكة وأعد تحميل الصفحة.
Sessione scaduta: accedi di nuovo.|Session expired: sign in again.|Sesión caducada: inicia sesión de nuevo.|Sessão expirada: entre de novo.|Session expirée : reconnecte-toi.|انتهت الجلسة: سجّل الدخول من جديد.
Sicurezza|Security|Seguridad|Segurança|Sécurité|الأمان
Simboli|Symbols|Símbolos|Símbolos|Symboles|رموز
Sostituire la bozza corrente?|Replace the current draft?|¿Sustituir el borrador actual?|Substituir o rascunho atual?|Remplacer le brouillon actuel ?|هل تريد استبدال المسودة الحالية؟
Sponsor|Sponsor|Patrocinador|Patrocinador|Sponsor|الراعي
Sponsor (facoltativo)|Sponsor (optional)|Patrocinador (opcional)|Patrocinador (opcional)|Sponsor (facultatif)|الراعي (اختياري)
Sport|Sport|Deporte|Esporte|Sport|الرياضة
Sport e identità|Sport and identity|Deporte e identidad|Esporte e identidade|Sport et identité|الرياضة والهوية
Sport preferito|Favourite sport|Deporte favorito|Esporte favorito|Sport préféré|الرياضة المفضلة
Squadra|Team|Equipo|Time|Équipe|الفريق
Squadra eliminata|Team deleted|Equipo eliminado|Time excluído|Équipe supprimée|تم حذف الفريق
Squadre|Teams|Equipos|Times|Équipes|الفرق
Squadre aggiunte|Teams added|Equipos añadidos|Times adicionados|Équipes ajoutées|تمت إضافة الفرق
Squadre, giocatori e risultati sono inventati.|Teams, players and results are made up.|Los equipos, jugadores y resultados son inventados.|Times, jogadores e resultados são inventados.|Les équipes, joueurs et résultats sont inventés.|الفرق واللاعبون والنتائج من نسج الخيال.
Aggiungi squadre (una per riga)|Add teams (one per line)|Añade equipos (uno por línea)|Adicione times (um por linha)|Ajouter des équipes (une par ligne)|إضافة فرق (فريق في كل سطر)
Ancora nessuna squadra.|No teams yet.|Todavía no hay equipos.|Ainda não há times.|Aucune équipe pour le moment.|لا توجد فرق بعد.
Ancora nessuna squadra. Aggiungile dalla scheda «Squadre».|No teams yet. Add them in the “Teams” tab.|Todavía no hay equipos. Añádelos en la pestaña «Equipos».|Ainda não há times. Adicione na aba “Times”.|Aucune équipe pour le moment. Ajoute-les depuis l’onglet « Équipes ».|لا توجد فرق بعد. أضفها من تبويب «الفرق».
Aggiungi almeno 2 squadre per creare il calendario.|Add at least 2 teams to create the schedule.|Añade al menos 2 equipos para crear el calendario.|Adicione pelo menos 2 times para criar o calendário.|Ajoute au moins 2 équipes pour créer le calendrier.|أضف فريقين على الأقل لإنشاء جدول المباريات.
Aggiungi una partita (per esempio la finale)|Add a match (for example the final)|Añadir un partido (por ejemplo, la final)|Adicionar uma partida (por exemplo, a final)|Ajouter un match (par exemple la finale)|إضافة مباراة (مثل النهائي)
Crea il calendario|Create the schedule|Crear el calendario|Criar o calendário|Créer le calendrier|إنشاء جدول المباريات
Genera calendario|Generate schedule|Generar calendario|Gerar calendário|Générer le calendrier|توليد جدول المباريات
Formula|Format|Formato|Formato|Formule|النظام
Solo andata|Single round|Solo ida|Só ida|Aller simple|ذهاب فقط
Andata e ritorno|Home and away|Ida y vuelta|Ida e volta|Aller-retour|ذهاب وإياب
Giornata|Round|Jornada|Rodada|Journée|الجولة
Storia eliminata|Story deleted|Historia eliminada|Story excluído|Story supprimée|تم حذف القصة
Storia non disponibile|Story unavailable|Historia no disponible|Story indisponível|Story indisponible|القصة غير متاحة
Storia pubblicata: sarà visibile per 24 ore|Story published: visible for 24 hours|Historia publicada: visible durante 24 horas|Story publicado: visível por 24 horas|Story publiée : elle sera visible pendant 24 heures|تم نشر القصة: تظهر لمدة 24 ساعة
Storie|Stories|Historias|Stories|Stories|القصص
Storie Live|Stories|Historias|Stories|Stories en direct|القصص
Storie • 24 ore|Stories • 24 hours|Historias • 24 horas|Stories • 24 horas|Stories • 24 heures|القصص • 24 ساعة
24 ore|24 hours|24 horas|24 horas|24 heures|24 ساعة
Te ne resta 1|You have 1 left|Te queda 1|Resta 1|Il t’en reste 1|بقي لديك 1
Termini di utilizzo|Terms of use|Términos de uso|Termos de uso|Conditions d’utilisation|شروط الاستخدام
Testo copiato. Gli allegati vanno condivisi separatamente.|Text copied. Share attachments separately.|Texto copiado. Los adjuntos se comparten aparte.|Texto copiado. Compartilhe os anexos separadamente.|Texte copié. Les pièces jointes doivent être partagées séparément.|تم نسخ النص. شارك المرفقات بشكل منفصل.
Testo da condividere|Text to share|Texto para compartir|Texto para compartilhar|Texte à partager|النص المراد مشاركته
Tifoso|Fan|Aficionado|Torcedor|Supporter|مشجع
Titolo|Title|Título|Título|Titre|العنوان
Torna alle conversazioni|Back to conversations|Volver a las conversaciones|Voltar às conversas|Retour aux conversations|العودة إلى المحادثات
Tornei|Tournaments|Torneos|Torneios|Tournois|البطولات
Torneo aggiornato|Tournament updated|Torneo actualizado|Torneio atualizado|Tournoi mis à jour|تم تحديث البطولة
Torneo creato: aggiungi le squadre|Tournament created: add the teams|Torneo creado: añade los equipos|Torneio criado: adicione os times|Tournoi créé : ajoute les équipes|تم إنشاء البطولة: أضف الفرق
Torneo eliminato|Tournament deleted|Torneo eliminado|Torneio excluído|Tournoi supprimé|تم حذف البطولة
Torneo non trovato|Tournament not found|Torneo no encontrado|Torneio não encontrado|Tournoi introuvable|لم يُعثر على البطولة
Trofeo di esempio|Example trophy|Trofeo de ejemplo|Troféu de exemplo|Trophée d’exemple|كأس للمثال
Trofeo e 200 €|Trophy and €200|Trofeo y 200 €|Troféu e 200 €|Trophée et 200 €|كأس و200 €
Troppe email inviate. Attendi qualche minuto e riprova.|Too many emails sent. Wait a few minutes and try again.|Demasiados correos enviados. Espera unos minutos e inténtalo de nuevo.|E-mails demais enviados. Espere alguns minutos e tente de novo.|Trop d’e-mails envoyés. Attends quelques minutes et réessaie.|أُرسلت رسائل بريد كثيرة. انتظر بضع دقائق وحاول مرة أخرى.
Troppe pubblicazioni in poco tempo. Riprova più tardi.|Too many posts in a short time. Try again later.|Demasiadas publicaciones en poco tiempo. Inténtalo más tarde.|Publicações demais em pouco tempo. Tente mais tarde.|Trop de publications en peu de temps. Réessaie plus tard.|منشورات كثيرة في وقت قصير. حاول لاحقًا.
Troppi messaggi in poco tempo. Attendi un minuto.|Too many messages in a short time. Wait a minute.|Demasiados mensajes en poco tiempo. Espera un minuto.|Mensagens demais em pouco tempo. Espere um minuto.|Trop de messages en peu de temps. Attends une minute.|رسائل كثيرة في وقت قصير. انتظر دقيقة.
Troppi tentativi. Attendi qualche minuto e riprova.|Too many attempts. Wait a few minutes and try again.|Demasiados intentos. Espera unos minutos e inténtalo de nuevo.|Tentativas demais. Espere alguns minutos e tente de novo.|Trop de tentatives. Attends quelques minutes et réessaie.|محاولات كثيرة. انتظر بضع دقائق وحاول مرة أخرى.
Truffa, spam o profilo falso|Scam, spam or fake profile|Estafa, spam o perfil falso|Golpe, spam ou perfil falso|Arnaque, spam ou faux profil|احتيال أو رسائل مزعجة أو ملف مزيف
Tutti|All|Todos|Todos|Tous|الكل
Tutti i tornei|All tournaments|Todos los torneos|Todos os torneios|Tous les tournois|كل البطولات
Un tuo contenuto è stato rimosso perché viola le regole.|One of your posts was removed because it breaks the rules.|Se eliminó un contenido tuyo porque incumple las normas.|Um conteúdo seu foi removido por violar as regras.|Un de tes contenus a été retiré car il enfreint les règles.|أُزيل أحد منشوراتك لمخالفته القواعد.
Abbiamo controllato la tua segnalazione e preso provvedimenti. Grazie.|We reviewed your report and took action. Thank you.|Revisamos tu denuncia y tomamos medidas. Gracias.|Analisamos sua denúncia e tomamos providências. Obrigado.|Nous avons vérifié ton signalement et pris des mesures. Merci.|راجعنا بلاغك واتخذنا إجراءً. شكرًا لك.
Abbiamo controllato la tua segnalazione: il contenuto non viola le regole.|We reviewed your report: the content does not break the rules.|Revisamos tu denuncia: el contenido no incumple las normas.|Analisamos sua denúncia: o conteúdo não viola as regras.|Nous avons vérifié ton signalement : le contenu n’enfreint pas les règles.|راجعنا بلاغك: المحتوى لا يخالف القواعد.
Un utente|A user|Un usuario|Um usuário|Un membre|مستخدم
Usa in un post|Use in a post|Usar en publicación|Usar em um post|Utiliser dans une publication|استخدام في منشور
Uscire da tutti i telefoni e computer, compreso questo?|Log out of all phones and computers, including this one?|¿Cerrar sesión en todos los teléfonos y ordenadores, incluido este?|Sair de todos os celulares e computadores, inclusive deste?|Se déconnecter de tous les téléphones et ordinateurs, y compris celui-ci ?|هل تريد تسجيل الخروج من جميع الهواتف وأجهزة الكمبيوتر، بما فيها هذا الجهاز؟
Uscire dalla squadra? Verranno tolti anche i tuoi voti.|Leave the team? Your votes will be removed too.|¿Salir del equipo? También se quitarán tus votos.|Sair do time? Seus votos também serão removidos.|Quitter l’équipe ? Tes votes seront aussi retirés.|هل تريد مغادرة الفريق؟ ستُحذف أصواتك أيضًا.
Username|Username|Usuario|Nome de usuário|Nom d’utilisateur|اسم المستخدم
Username già in uso. Scegline un altro.|Username already taken. Choose another.|Ese usuario ya existe. Elige otro.|Nome de usuário já em uso. Escolha outro.|Nom d’utilisateur déjà pris. Choisis-en un autre.|اسم المستخدم مأخوذ. اختر اسمًا آخر.
Username non valido|Invalid username|Usuario no válido|Nome de usuário inválido|Nom d’utilisateur non valide|اسم المستخدم غير صالح
Utente bloccato|User blocked|Usuario bloqueado|Usuário bloqueado|Utilisateur bloqué|تم حظر المستخدم
Utente sbloccato|User unblocked|Usuario desbloqueado|Usuário desbloqueado|Utilisateur débloqué|تم إلغاء حظر المستخدم
Utente con profilo privato|User with a private profile|Usuario con perfil privado|Usuário com perfil privado|Utilisateur avec un profil privé|مستخدم بملف خاص
Utente privato|Private user|Usuario privado|Usuário privado|Utilisateur privé|مستخدم خاص
Utenti|Users|Usuarios|Usuários|Membres|المستخدمون
Utenti bloccati|Blocked users|Usuarios bloqueados|Usuários bloqueados|Utilisateurs bloqués|المستخدمون المحظورون
Vai in diretta|Go live|Emitir en directo|Entrar ao vivo|Passer en direct|بدء بث مباشر
Valori non accettati. Controlla i dati (massimo 32 squadre).|Values not accepted. Check the details (up to 32 teams).|Valores no aceptados. Revisa los datos (máximo 32 equipos).|Valores não aceitos. Verifique os dados (máximo 32 times).|Valeurs non acceptées. Vérifie les données (32 équipes au maximum).|القيم غير مقبولة. تحقق من البيانات (32 فريقًا كحد أقصى).
Vedi profilo|View profile|Ver perfil|Ver perfil|Voir le profil|عرض الملف الشخصي
Violazione di diritti d’autore|Copyright infringement|Infracción de derechos de autor|Violação de direitos autorais|Violation du droit d’auteur|انتهاك حقوق النشر
Violenza o minacce|Violence or threats|Violencia o amenazas|Violência ou ameaças|Violence ou menaces|عنف أو تهديدات
Voto registrato|Vote saved|Voto guardado|Voto registrado|Vote enregistré|تم حفظ الصوت
Vuoi aggiungere qualcosa? (facoltativo)|Anything to add? (optional)|¿Quieres añadir algo? (opcional)|Quer acrescentar algo? (opcional)|Tu veux ajouter quelque chose ? (facultatif)|هل تريد إضافة شيء؟ (اختياري)
WhatsApp (solo testo)|WhatsApp (text only)|WhatsApp (solo texto)|WhatsApp (só texto)|WhatsApp (texte seulement)|WhatsApp (نص فقط)
ha commentato il tuo post|commented on your post|comentó tu publicación|comentou seu post|a commenté ta publication|علّق على منشورك
ha dato una coppa 🏆 a un tuo post|gave a cup 🏆 to your post|dio una copa 🏆 a tu publicación|deu uma taça 🏆 ao seu post|a donné une coupe 🏆 à ta publication|منح منشورك كأسًا 🏆
ha dato una coppa 🏆 a te|gave you a cup 🏆|te dio una copa 🏆|deu uma taça 🏆 para você|t’a donné une coupe 🏆|منحك كأسًا 🏆
ha iniziato a seguirti|started following you|empezó a seguirte|começou a seguir você|a commencé à te suivre|بدأ متابعتك
ha messo Mi piace al tuo post|liked your post|le gustó tu publicación|curtiu seu post|a aimé ta publication|أعجبه منشورك
ha pubblicato il risultato della tua partita|published your match result|publicó el resultado de tu partido|publicou o resultado da sua partida|a publié le résultat de ton match|نشر نتيجة مباراتك
letto|read|leído|lido|lu|قراءة
https://youtube.com/live/… oppure https://twitch.tv/…|https://youtube.com/live/… or https://twitch.tv/…|https://youtube.com/live/… o https://twitch.tv/…|https://youtube.com/live/… ou https://twitch.tv/…|https://youtube.com/live/… ou https://twitch.tv/…|https://youtube.com/live/… أو https://twitch.tv/…
È già la tua email.|That is already your email.|Ya es tu correo.|Já é o seu e-mail.|C’est déjà ton e-mail.|هذا هو بريدك الإلكتروني الحالي.
Stai modificando il tuo post: cambia il testo qui sotto e premi «Salva modifiche».|You are editing your post: change the text below and tap “Save changes”.|Estás editando tu publicación: cambia el texto y pulsa «Guardar cambios».|Você está editando seu post: altere o texto abaixo e toque em “Salvar alterações”.|Tu modifies ta publication : change le texte ci-dessous et appuie sur « Enregistrer les modifications ».|أنت تعدّل منشورك: غيّر النص أدناه واضغط «حفظ التغييرات».
Per te|For you|Para ti|Para você|Pour toi|لك
Recenti|Latest|Recientes|Recentes|Récentes|الأحدث
Ancora nessun post. Il primo può essere il tuo.|No posts yet. Yours could be the first.|Aún no hay publicaciones. La tuya puede ser la primera.|Ainda não há posts. O seu pode ser o primeiro.|Aucune publication pour le moment. La première peut être la tienne.|لا توجد منشورات بعد. قد يكون منشورك الأول.
Mostra altri|Show more|Mostrar más|Mostrar mais|Afficher plus|عرض المزيد
Sei in pari|You are all caught up|Estás al día|Você está em dia|Tu es à jour|لقد شاهدت كل شيء
Hai visto i consigli di oggi. Torna più tardi o segui nuove persone.|You have seen today’s picks. Come back later or follow new people.|Ya viste las sugerencias de hoy. Vuelve más tarde o sigue a más personas.|Você viu as sugestões de hoje. Volte mais tarde ou siga novas pessoas.|Tu as vu les suggestions du jour. Reviens plus tard ou suis de nouvelles personnes.|شاهدت اقتراحات اليوم. عد لاحقًا أو تابع أشخاصًا جددًا.
Qui è ancora tutto da scoprire|Everything is still to discover here|Aquí está todo por descubrir|Aqui ainda há tudo para descobrir|Ici, tout reste à découvrir|كل شيء هنا لم يُكتشف بعد
Segui qualcuno per vedere i suoi post.|Follow someone to see their posts.|Sigue a alguien para ver sus publicaciones.|Siga alguém para ver os posts.|Suis quelqu’un pour voir ses publications.|تابع أحدًا لترى منشوراته.
Aggiorna|Refresh|Actualizar|Atualizar|Actualiser|تحديث
Persone da seguire|People to follow|Personas para seguir|Pessoas para seguir|Personnes à suivre|أشخاص للمتابعة
Ora lo segui|Now following|Ahora lo sigues|Agora você segue|Tu le suis maintenant|أنت تتابعه الآن
Questo è un esempio: squadre, giocatori e risultati sono inventati. Serve a far vedere come apparirà un torneo vero.|This is an example: teams, players and results are made up. It shows what a real tournament will look like.|Esto es un ejemplo: equipos, jugadores y resultados son inventados. Muestra cómo se verá un torneo real.|Este é um exemplo: times, jogadores e resultados são inventados. Mostra como será um torneio real.|Ceci est un exemple : les équipes, joueurs et résultats sont inventés. Il montre à quoi ressemblera un vrai tournoi.|هذا مثال: الفرق واللاعبون والنتائج من نسج الخيال. يوضح كيف ستبدو البطولة الحقيقية.`;
  globalThis.STADIUM_TEXTS = Object.fromEntries(texts.trim().split('\n').map(line => { const [key, ...rest] = line.split('|'); return [key, rest]; }));

  globalThis.STADIUM_PATTERNS = `
Per usare STADIUM devi avere almeno {0} anni|You must be at least {0} to use STADIUM|Debes tener al menos {0} años para usar STADIUM|Você precisa ter pelo menos {0} anos para usar o STADIUM|Pour utiliser STADIUM, tu dois avoir au moins {0} ans|يجب ألا يقل عمرك عن {0} عامًا لاستخدام STADIUM
In questo Paese devi avere almeno {0} anni|In this country you must be at least {0}|En este país debes tener al menos {0} años|Neste país você precisa ter pelo menos {0} anos|Dans ce pays, tu dois avoir au moins {0} ans|في هذا البلد يجب ألا يقل عمرك عن {0} عامًا
Coppa assegnata! Te ne resta 1 per oggi|Cup given! You have 1 left today|¡Copa entregada! Te queda 1 hoy|Taça entregue! Resta 1 hoje|Coupe donnée ! Il t’en reste 1 pour aujourd’hui|تم منح الكأس! بقي لديك 1 اليوم
Coppa assegnata! Te ne restano {0} per oggi|Cup given! You have {0} left today|¡Copa entregada! Te quedan {0} hoy|Taça entregue! Restam {0} hoje|Coupe donnée ! Il t’en reste {0} pour aujourd’hui|تم منح الكأس! بقي لديك {0} اليوم
Oggi te ne resta 1|You have 1 left today|Hoy te queda 1|Hoje resta 1|Il t’en reste 1 aujourd’hui|بقي لديك 1 اليوم
Oggi te ne restano {0}|You have {0} left today|Hoy te quedan {0}|Hoje restam {0}|Il t’en reste {0} aujourd’hui|بقي لديك {0} اليوم
Dai una coppa ({0})|Give a cup ({0})|Dar una copa ({0})|Dar uma taça ({0})|Donner une coupe ({0})|امنح كأسًا ({0})
{0} • premiato oggi|{0} • given today|{0} • premiado hoy|{0} • premiado hoje|{0} • récompensé aujourd’hui|{0} • مُنحت اليوم
Dai una coppa. Ricevute: {0}|Give a cup. Received: {0}|Dar una copa. Recibidas: {0}|Dar uma taça. Recebidas: {0}|Donner une coupe. Reçues : {0}|امنح كأسًا. المستلمة: {0}
Coppe ricevute: {0}|Cups received: {0}|Copas recibidas: {0}|Taças recebidas: {0}|Coupes reçues : {0}|الكؤوس المستلمة: {0}
Commenta ({0})|Comment ({0})|Comentar ({0})|Comentar ({0})|Commenter ({0})|تعليق ({0})
Post ({0})|Posts ({0})|Publicaciones ({0})|Posts ({0})|Publications ({0})|المنشورات ({0})
Fino al {0}|Until {0}|Hasta el {0}|Até {0}|Jusqu’au {0}|حتى {0}
• Edizione {0} • Concluso: ha vinto {1}|• Edition {0} • Ended: won by {1}|• Edición {0} • Terminado: ganó {1}|• Edição {0} • Encerrado: venceu {1}|• Édition {0} • Terminé : {1} a gagné|• النسخة {0} • انتهت: الفائز {1}
• Concluso: ha vinto {0}|• Ended: won by {0}|• Terminado: ganó {0}|• Encerrado: venceu {0}|• Terminé : {0} a gagné|• انتهت: الفائز {0}
• Edizione {0}|• Edition {0}|• Edición {0}|• Edição {0}|• Édition {0}|• النسخة {0}
Edizione {0}|Edition {0}|Edición {0}|Edição {0}|Édition {0}|النسخة {0}
Spareggio: {0}|Tie-break: {0}|Desempate: {0}|Desempate: {0}|Départage : {0}|كسر التعادل: {0}
Le prime {0}|Top {0}|Los {0} primeros|Os {0} primeiros|Les {0} premières|أفضل {0}
Partite di campionato ancora da giocare: {0}|League matches still to be played: {0}|Partidos de liga por jugar: {0}|Partidas do campeonato por jogar: {0}|Matchs de championnat restant à jouer : {0}|مباريات الدوري المتبقية: {0}
{0} giocatore|{0} player|{0} jugador|{0} jogador|{0} joueur|{0} لاعب
Regalo inviato {0}|Gift sent {0}|Regalo enviado {0}|Presente enviado {0}|Cadeau envoyé {0}|تم إرسال الهدية {0}
Premio: {0}|Prize: {0}|Premio: {0}|Prêmio: {0}|Prix : {0}|الجائزة: {0}
{0} squadre • {1} partecipanti • Premio: {2}|{0} teams • {1} participants • Prize: {2}|{0} equipos • {1} participantes • Premio: {2}|{0} times • {1} participantes • Prêmio: {2}|{0} équipes • {1} participants • Prix : {2}|الفرق: {0} • المشاركون: {1} • الجائزة: {2}
{0} squadre • {1} partecipanti|{0} teams • {1} participants|{0} equipos • {1} participantes|{0} times • {1} participantes|{0} équipes • {1} participants|الفرق: {0} • المشاركون: {1}
Rinnovandolo inizia l’edizione {0}: restano squadre, giocatori, amministratori, coppe e regali ricevuti. Classifica e risultati di oggi vanno nell’albo d’oro.|Renewing starts edition {0}: teams, players, admins, cups and gifts received stay. Today’s standings and results go to the hall of fame.|Al renovarlo empieza la edición {0}: se mantienen equipos, jugadores, administradores, copas y regalos recibidos. La clasificación y los resultados actuales van al palmarés.|Ao renovar começa a edição {0}: times, jogadores, administradores, taças e presentes recebidos permanecem. A classificação e os resultados atuais vão para a galeria de campeões.|Avec le renouvellement commence l’édition {0} : les équipes, joueurs, administrateurs, coupes et cadeaux reçus sont conservés. Le classement et les résultats actuels passent au palmarès.|بالتجديد تبدأ النسخة {0}: تبقى الفرق واللاعبون والمشرفون والكؤوس والهدايا المستلمة. وينتقل ترتيب اليوم ونتائجه إلى سجل الأبطال.
Eliminare «{0}» con squadre, risultati, albo d’oro, coppe e regali ricevuti? Non si può annullare.|Delete “{0}” with its teams, results, hall of fame, cups and gifts received? This can’t be undone.|¿Eliminar «{0}» con equipos, resultados, palmarés, copas y regalos recibidos? No se puede deshacer.|Excluir “{0}” com times, resultados, galeria de campeões, taças e presentes recebidos? Não é possível desfazer.|Supprimer « {0} » avec ses équipes, résultats, palmarès, coupes et cadeaux reçus ? Cette action est irréversible.|هل تريد حذف «{0}» مع الفرق والنتائج وسجل الأبطال والكؤوس والهدايا المستلمة؟ لا يمكن التراجع عن ذلك.
Giornata {0}|Round {0}|Jornada {0}|Rodada {0}|Journée {0}|الجولة {0}
{0} squadre • {1} giocatori|{0} teams • {1} players|{0} equipos • {1} jugadores|{0} times • {1} jogadores|{0} équipes • {1} joueurs|الفرق: {0} • اللاعبون: {1}
{0} squadre • {1} giocatori • 🏆 {2}|{0} teams • {1} players • 🏆 {2}|{0} equipos • {1} jugadores • 🏆 {2}|{0} times • {1} jogadores • 🏆 {2}|{0} équipes • {1} joueurs • 🏆 {2}|الفرق: {0} • اللاعبون: {1} • 🏆 {2}
{0} giocatori|{0} players|{0} jugadores|{0} jogadores|{0} joueurs|اللاعبون: {0}
Formazione dei {0}|{0} line-up|Alineación de {0}|Escalação dos {0}|Composition de {0}|تشكيلة {0}
Migliore in campo: {0} (1 voto)|Best player: {0} (1 vote)|Mejor jugador: {0} (1 voto)|Melhor em campo: {0} (1 voto)|Meilleur joueur : {0} (1 vote)|أفضل لاعب: {0} (صوت واحد)
Migliore in campo: {0} ({1} voti)|Best player: {0} ({1} votes)|Mejor jugador: {0} ({1} votos)|Melhor em campo: {0} ({1} votos)|Meilleur joueur : {0} ({1} votes)|أفضل لاعب: {0} (الأصوات: {1})
Vittoria {0} punti, pareggio {1}. A pari punti contano la differenza e poi i punti segnati.|Win {0} points, draw {1}. Ties are decided by difference, then points scored.|Victoria {0} puntos, empate {1}. En caso de igualdad cuenta la diferencia y luego los tantos marcados.|Vitória {0} pontos, empate {1}. Em caso de igualdade valem o saldo e depois os pontos marcados.|Victoire {0} points, nul {1}. En cas d’égalité, on compte la différence puis les points marqués.|الفوز {0} نقاط، التعادل {1}. عند التساوي يُحتسب الفارق ثم النقاط المسجلة.
Guarda la diretta (carica contenuti di {0})|Watch live (loads content from {0})|Ver el directo (carga contenido de {0})|Assistir ao vivo (carrega conteúdo de {0})|Regarder le direct (charge du contenu de {0})|شاهد البث المباشر (يحمّل محتوى من {0})
Apri su {0}|Open on {0}|Abrir en {0}|Abrir em {0}|Ouvrir sur {0}|فتح في {0}
su {0} • dalle {1}|on {0} • since {1}|en {0} • desde las {1}|no {0} • desde {1}|sur {0} • depuis {1}|على {0} • منذ {1}
Diretta di {0}|{0}’s live stream|Directo de {0}|Transmissão de {0}|Direct de {0}|بث مباشر من {0}
Storia di {0}|{0}’s story|Historia de {0}|Story de {0}|Story de {0}|قصة {0}
Tu: {0}|You: {0}|Tú: {0}|Você: {0}|Toi : {0}|أنت: {0}
Cerca Installa {0}|Look for Install {0}|Busca Instalar {0}|Procure Instalar {0}|Cherche Installer {0}|ابحث عن تثبيت {0}
Eliminare la squadra {0}?|Delete team {0}?|¿Eliminar el equipo {0}?|Excluir o time {0}?|Supprimer l’équipe {0} ?|هل تريد حذف الفريق {0}؟
Eliminare «{0}» con squadre, partite e risultati? Non si può annullare.|Delete “{0}” with its teams, matches and results? This cannot be undone.|¿Eliminar «{0}» con equipos, partidos y resultados? No se puede deshacer.|Excluir “{0}” com times, partidas e resultados? Não é possível desfazer.|Supprimer « {0} » avec ses équipes, matchs et résultats ? Cette action est irréversible.|هل تريد حذف «{0}» مع الفرق والمباريات والنتائج؟ لا يمكن التراجع عن ذلك.
Controlla la posta di {0} e apri il link di conferma per attivare l’account. Se eri già registrato, accedi con la tua password.|Check the inbox of {0} and open the confirmation link to activate your account. If you already had an account, sign in with your password.|Revisa el correo de {0} y abre el enlace de confirmación para activar la cuenta. Si ya estabas registrado, inicia sesión con tu contraseña.|Verifique o e-mail {0} e abra o link de confirmação para ativar a conta. Se já tinha cadastro, entre com sua senha.|Vérifie la boîte mail de {0} et ouvre le lien de confirmation pour activer ton compte. Si tu étais déjà inscrit, connecte-toi avec ton mot de passe.|تحقق من بريد {0} وافتح رابط التأكيد لتفعيل الحساب. إذا كنت مسجلًا من قبل، فسجّل الدخول بكلمة المرور.
Gioca con noi nel torneo «{0}» su The Stadium!|Play with us in the “{0}” tournament on The Stadium!|¡Juega con nosotros en el torneo «{0}» en The Stadium!|Jogue com a gente no torneio “{0}” no The Stadium!|Joue avec nous dans le tournoi « {0} » sur The Stadium !|العب معنا في بطولة «{0}» على The Stadium!
{0} • Campo di esempio|{0} • Example venue|{0} • Campo de ejemplo|{0} • Campo de exemplo|{0} • Terrain d’exemple|{0} • ملعب للمثال
Impossibile {0}|Something went wrong. Try again.|Algo salió mal. Inténtalo de nuevo.|Algo deu errado. Tente de novo.|Un problème est survenu. Réessaie.|حدث خطأ ما. حاول مرة أخرى.
{0} non riuscit{1}|That did not work. Try again.|No se pudo completar. Inténtalo de nuevo.|Não foi possível concluir. Tente de novo.|L’opération a échoué. Réessaie.|لم ينجح ذلك. حاول مرة أخرى.
{0} non {1}. Riprova.|That did not work. Try again.|No se pudo completar. Inténtalo de nuevo.|Não foi possível concluir. Tente de novo.|L’opération a échoué. Réessaie.|لم ينجح ذلك. حاول مرة أخرى.`
    .trim().split('\n').map(line => line.split('|'));
})();

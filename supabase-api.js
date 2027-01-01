// Accesso ai dati Supabase. Ogni metodo restituisce i dati oppure lancia un Error
// con un messaggio già adatto all'utente (l'errore originale è in error.cause).
globalThis.createStadiumApi = function(client){
  const BUCKET = 'post-media';
  const MAX_FILE_BYTES = 50 * 1024 * 1024;
  const SIGNED_URL_SECONDS = 3600;
  // Devono coincidere con allowed_mime_types del bucket.
  const EXTENSIONS = {
    'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/avif':'avif','image/heic':'heic',
    'video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'
  };
  const MESSAGES = {
    invalid_credentials:'Email o password errata.',
    email_not_confirmed:'Conferma prima il tuo indirizzo email: apri il link che ti abbiamo inviato.',
    over_email_send_rate_limit:'Troppe email inviate. Attendi qualche minuto e riprova.',
    over_request_rate_limit:'Troppi tentativi. Attendi qualche minuto e riprova.',
    email_address_invalid:'Indirizzo email non accettato.',
    weak_password:'Password troppo debole: scegline una più lunga o complessa.',
    same_password:'La nuova password deve essere diversa da quella attuale.',
    captcha_failed:'Controllo anti-robot non riuscito. Ricarica la pagina e riprova.',
    signup_disabled:'Le registrazioni sono temporaneamente chiuse.',
    PGRST202:'Servizio non ancora configurato: mancano le migrazioni del database.',
    PGRST205:'Servizio non ancora configurato: mancano le migrazioni del database.',
    '23505':'Username già in uso. Scegline un altro.',
    '42501':'Operazione non consentita.',
    '54000':'Troppe pubblicazioni in poco tempo. Riprova più tardi.',
    P0403:'Il tuo account è sospeso: non puoi pubblicare.'
  };

  function fail(error, fallback){
    const network = error?.name === 'AuthRetryableFetchError' || /fetch/i.test(error?.message || '');
    const message = network ? 'Connessione non riuscita. Controlla la rete e riprova.' : MESSAGES[error?.code] || fallback;
    throw Object.assign(new Error(message, {cause:error}), {code:error?.code});
  }
  async function run(request, fallback){
    const {data, error} = await request;
    if(error) fail(error, fallback);
    return data;
  }
  const AUTHOR = '(id,username,first_name,last_name,avatar_path)';
  const plainUsername = username => username.trim().replace(/^@/, '');

  async function currentUserId(){
    const {data} = await client.auth.getSession();
    if(!data.session) throw new Error('Sessione scaduta: accedi di nuovo.');
    return data.session.user.id;
  }

  // ---- Autenticazione ----

  // Gettone anti-robot: serve a ogni richiesta con password o invio di email (vedi verifica.js).
  const captcha = async () => globalThis.stadiumCaptcha?.();

  async function signUp(account, password, emailRedirectTo){
    const available = await run(
      client.rpc('username_available', {p_username:account.username}), 'Impossibile verificare lo username.');
    if(!available) fail({code:'23505'});
    const {data, error} = await client.auth.signUp({
      email:account.email, password,
      options:{emailRedirectTo, captchaToken:await captcha(), data:{
        username:plainUsername(account.username),
        first_name:account.firstName, last_name:account.lastName, birth_date:account.birthDate,
        sport:account.sport, country:account.country, city:account.city, role:account.role,
        is_public:account.privacy.publicProfile, show_location:account.privacy.approximateLocation,
        show_name:account.privacy.name, show_sport:account.privacy.sport, show_role:account.privacy.role,
        allow_messages:account.privacy.directMessages, terms_accepted:true,
        terms_version:account.legalVersion, terms_signature:account.signature
      }}
    });
    if(error) fail(error, 'Registrazione non riuscita. Controlla i dati (lo username potrebbe essere già in uso) e riprova.');
    return {needsConfirmation:!data.session};
  }

  const signIn = async (email, password) =>
    run(client.auth.signInWithPassword({email, password, options:{captchaToken:await captcha()}}), 'Accesso non riuscito. Riprova.');
  const resendConfirmation = async (email, emailRedirectTo) =>
    run(client.auth.resend({type:'signup', email, options:{emailRedirectTo, captchaToken:await captcha()}}), 'Invio non riuscito. Riprova.');
  const requestPasswordReset = async (email, redirectTo) =>
    run(client.auth.resetPasswordForEmail(email, {redirectTo, captchaToken:await captcha()}), 'Invio non riuscito. Riprova.');
  const setPassword = password =>
    run(client.auth.updateUser({password}), 'Impossibile salvare la password. Richiedi un nuovo link e riprova.');
  // Solo questo dispositivo: le altre sessioni dell'utente restano attive.
  const signOut = () => run(client.auth.signOut({scope:'local'}), 'Uscita non riuscita. Riprova.');

  const signOutEverywhere = () => run(client.auth.signOut({scope:'global'}), 'Uscita non riuscita. Riprova.');

  // Chiede di nuovo la password prima delle operazioni delicate.
  async function confirmPassword(password){
    const {data:{session}} = await client.auth.getSession();
    if(!session) throw new Error('Sessione scaduta: accedi di nuovo.');
    const {error} = await client.auth.signInWithPassword({email:session.user.email, password, options:{captchaToken:await captcha()}});
    if(error?.code === 'invalid_credentials') throw new Error('La password attuale non è corretta.', {cause:error});
    if(error) fail(error, 'Verifica della password non riuscita. Riprova.');
  }
  async function changePassword(current, next){
    await confirmPassword(current);
    await run(client.auth.updateUser({password:next}), 'Impossibile salvare la password. Riprova.');
  }
  async function changeEmail(password, email, emailRedirectTo){
    await confirmPassword(password);
    const {error} = await client.auth.updateUser({email}, {emailRedirectTo});
    if(error) fail(error, 'Cambio email non riuscito. Controlla l’indirizzo e riprova.');
  }

  // Tutti i file nella propria cartella, comprese le sottocartelle.
  async function listOwnFiles(folder){
    const found = [];
    for(let offset = 0; ; offset += 100){
      const items = await run(client.storage.from(BUCKET).list(folder, {limit:100, offset}), 'Impossibile leggere i file.');
      for(const item of items){
        const path = `${folder}/${item.name}`;
        if(item.id) found.push(path); else found.push(...await listOwnFiles(path));
      }
      if(items.length < 100) return found;
    }
  }

  async function deleteAccount(password){
    await confirmPassword(password);
    const paths = await listOwnFiles(await currentUserId());
    await run(client.rpc('delete_account'), 'Account non eliminato. Riprova.');
    for(let i = 0; i < paths.length; i += 100) await removeFiles(paths.slice(i, i + 100));
    await signOut();
  }

  // Copia dei propri dati. I link ai file valgono un'ora.
  async function exportData(){
    const id = await currentUserId();
    const all = async (table, columns, filter) => {
      const rows = [];
      for(let from = 0; ; from += 1000){
        const page = await run(filter(client.from(table).select(columns)).range(from, from + 999), 'Copia dei dati non riuscita. Riprova.');
        rows.push(...page);
        if(page.length < 1000) return rows;
      }
    };
    const mine = (table, column, columns = '*', order = 'created_at') => all(table, columns, query => query.eq(column, id).order(order));
    const {email, username, privacy, muted, registeredAt, firstName, lastName, birthDate, sport, role, city, country} = await loadAccount();
    const [posts, comments, likes, messages, following, followers, blocked, stories, lives, tournaments, teams, votes, notices, seen, shops, legal, other, files] = await Promise.all([
      mine('posts', 'author_id', '*,post_attachments(path,type,name)'), mine('post_comments', 'author_id'), mine('post_likes', 'user_id', '*', 'post_id'),
      all('messages', '*', query => query.or(`sender_id.eq.${id},recipient_id.eq.${id}`).order('created_at')),
      mine('follows', 'follower_id'), mine('follows', 'followed_id'), mine('user_blocks', 'blocker_id', '*', 'blocked_id'),
      mine('stories', 'author_id'), mine('live_streams', 'author_id', '*', 'started_at'), mine('tournaments', 'owner_id', '*', 'id'),
      mine('tournament_players', 'user_id'), mine('match_votes', 'voter_id', '*', 'match_id'), mine('notifications', 'user_id'),
      mine('post_views', 'user_id', '*', 'seen_at'), mine('shop_requests', 'user_id'),
      mine('profile_private', 'id', 'terms_accepted_at,terms_version,terms_signature', 'id'),
      run(client.rpc('my_other_data'), 'Copia dei dati non riuscita. Riprova.'), listOwnFiles(id)
    ]);
    const links = {};
    for(let i = 0; i < files.length; i += 100) Object.assign(links, await signPaths(files.slice(i, i + 100)));
    return {creato_il:new Date().toISOString(),
      account:{email, username, nome:firstName, cognome:lastName, data_di_nascita:birthDate, sport, ruolo:role, citta:city, paese:country, iscritto_dal:registeredAt, privacy, avvisi_disattivati:muted, documenti_accettati:legal[0]},
      post:posts, commenti:comments, mi_piace:likes, messaggi:messages, seguiti:following, follower:followers, bloccati:blocked, storie:stories, dirette:lives,
      tornei_creati:tournaments, iscrizioni_ai_tornei:teams, voti:votes, notifiche:notices, post_visti:seen, richieste_negozio:shops, ...other, file_link_validi_un_ora:links};
  }

  // ---- Profilo ----

  async function loadAccount(){
    const id = await currentUserId();
    const {data:{session}} = await client.auth.getSession();
    const row = await run(client.from('profiles')
      .select('*, private:profile_private(*)').eq('id', id).single(), 'Impossibile caricare il profilo.');
    return {
      id, email:session.user.email, username:'@' + row.username,
      avatarPath:row.avatar_path, avatarUrl:(await signPaths([row.avatar_path]))[row.avatar_path] || '',
      firstName:row.private.first_name, lastName:row.private.last_name,
      sport:row.private.sport || '', role:row.private.role,
      birthDate:row.private.birth_date, country:row.private.country, city:row.private.city,
      privacy:{
        publicProfile:row.is_public, name:row.private.show_name, sport:row.private.show_sport, role:row.private.show_role,
        approximateLocation:row.private.show_location,
        directMessages:row.private.allow_messages
      },
      muted:row.private.muted_notifications || [],
      registeredAt:row.created_at
    };
  }

  async function updateAccount(account){
    const id = await currentUserId();
    await run(client.from('profiles').update({
      username:plainUsername(account.username), is_public:account.privacy.publicProfile
    }).eq('id', id).select('id').single(), 'Impossibile salvare il profilo.');
    await run(client.from('profile_private').update({
      first_name:account.firstName, last_name:account.lastName, sport:account.sport || null, role:account.role,
      show_name:account.privacy.name, show_sport:account.privacy.sport, show_role:account.privacy.role,
      birth_date:account.birthDate, country:account.country, city:account.city,
      show_location:account.privacy.approximateLocation, allow_messages:account.privacy.directMessages
    }).eq('id', id).select('id').single(), 'Impossibile salvare i dati personali.');
  }

  async function setMutedNotifications(kinds){
    const id = await currentUserId();
    await run(client.from('profile_private').update({muted_notifications:kinds}).eq('id', id).select('id').single(), 'Impossibile salvare gli avvisi.');
  }

  // Sostituisce la foto profilo; file null la rimuove.
  async function setAvatar(file, previousPath){
    const id = await currentUserId();
    const path = file ? await uploadFile(`${id}/avatar`, file, 'Impossibile caricare la foto.') : null;
    try {
      await run(client.from('profiles').update({avatar_path:path}).eq('id', id).select('id').single(),
        'Impossibile salvare la foto profilo.');
    } catch(error) {
      if(path) await removeFiles([path]);
      throw error;
    }
    if(previousPath) await removeFiles([previousPath]);
  }

  // ---- File ----

  async function uploadFile(folder, file, fallback){
    const path = `${folder}/${crypto.randomUUID()}.${EXTENSIONS[file.type]}`;
    await run(client.storage.from(BUCKET).upload(path, file, {contentType:file.type}), fallback);
    return path;
  }

  // Restituisce {percorso: URL temporaneo} per i file leggibili dall'utente.
  async function signPaths(paths){
    const wanted = [...new Set(paths.filter(Boolean))];
    if(!wanted.length) return {};
    const signed = await run(client.storage.from(BUCKET).createSignedUrls(wanted, SIGNED_URL_SECONDS),
      'Impossibile caricare foto e video.');
    return Object.fromEntries(signed.filter(item => item.signedUrl).map(item => [item.path, item.signedUrl]));
  }

  const PROFILE = 'id,username,first_name,last_name,sport,role,location,avatar_path,is_public';
  // null se il profilo non esiste o non si può trovare. Di un profilo privato si legge solo la scheda.
  async function getProfile(id){
    const person = await run(client.from('profiles').select(PROFILE).eq('id', id).maybeSingle(), 'Impossibile aprire il profilo.');
    return withAvatar(person, await signPaths([person?.avatar_path]));
  }

  const withAvatar = (person, urls) => person && {...person, avatarUrl:urls[person.avatar_path] || ''};

  // ---- Storie ----

  // Storie attive, raggruppate per autore: prima le proprie, poi le più recenti.
  async function listStories(){
    const id = await currentUserId();
    const rows = await run(client.from('stories')
      .select(`id,path,type,created_at,author_id,author:profiles!stories_author_id_fkey${AUTHOR}`)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', {ascending:false}).limit(200), 'Impossibile caricare le storie.');
    const urls = await signPaths(rows.flatMap(row => [row.path, row.author?.avatar_path]));
    const groups = new Map();
    for(const row of rows){
      if(!row.author || !urls[row.path]) continue;
      if(!groups.has(row.author_id)){
        groups.set(row.author_id, {own:row.author_id === id, author:withAvatar(row.author, urls), items:[]});
      }
      groups.get(row.author_id).items.unshift(
        {id:row.id, path:row.path, type:row.type, url:urls[row.path], createdAt:row.created_at});
    }
    return [...groups.values()].sort((a, b) => b.own - a.own);
  }

  async function addStory(file){
    const id = await currentUserId();
    const path = await uploadFile(`${id}/stories`, file, 'Impossibile caricare la storia.');
    try {
      await run(client.from('stories').insert({path, type:file.type.split('/')[0]}), 'Impossibile pubblicare la storia.');
    } catch(error) {
      await removeFiles([path]);
      throw error;
    }
  }

  async function deleteStory(story){
    await run(client.from('stories').delete().eq('id', story.id).select('id').single(), 'Impossibile eliminare la storia.');
    await removeFiles([story.path]);
  }

  // Elimina i file delle proprie storie scadute. Il giorno di margine evita di
  // cancellare storie ancora attive se l'orologio del dispositivo è sbagliato.
  async function cleanExpiredStories(){
    const id = await currentUserId();
    const limit = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const rows = await run(client.from('stories').delete().eq('author_id', id).lt('expires_at', limit).select('path'),
      'Pulizia delle storie non riuscita.');
    await removeFiles(rows.map(row => row.path));
  }

  // ---- Dirette (YouTube e Twitch) ----

  // Ricava servizio e codice dal link; null se non è un indirizzo di YouTube o Twitch.
  function parseLiveLink(text){
    let url;
    try { url = new URL(/^https?:\/\//i.test(text.trim()) ? text.trim() : 'https://' + text.trim()); } catch { return null; }
    const host = url.hostname.toLowerCase().replace(/^(www|m)\./, '');
    const parts = url.pathname.split('/').filter(Boolean);
    if(host === 'youtu.be' || host === 'youtube.com'){
      const ref = host === 'youtu.be' ? parts[0]
        : parts[0] === 'watch' ? url.searchParams.get('v')
        : ['live', 'embed', 'shorts'].includes(parts[0]) ? parts[1] : null;
      return /^[A-Za-z0-9_-]{11}$/.test(ref || '') ? {provider:'youtube', ref} : null;
    }
    if(host === 'twitch.tv' && parts.length === 1){
      const ref = parts[0].toLowerCase();
      return /^[a-z0-9_]{3,25}$/.test(ref) ? {provider:'twitch', ref} : null;
    }
    return null;
  }

  // tournament: solo le dirette di quel torneo.
  async function listLives(tournament = null){
    const id = await currentUserId();
    let query = client.from('live_streams')
      .select(`id,author_id,provider,video_ref,title,started_at,author:profiles!live_streams_author_id_fkey${AUTHOR},tournament:tournaments(id,name,sport,avatar_path)`)
      .is('ended_at', null).gt('started_at', new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString());
    if(tournament) query = query.eq('tournament_id', tournament);
    const rows = await run(query.order('started_at', {ascending:false}).limit(30), 'Impossibile caricare le dirette.');
    const urls = await signPaths(rows.flatMap(row => [row.author?.avatar_path, row.tournament?.avatar_path]));
    return rows.filter(row => row.author || row.tournament).map(row => ({
      tournament:withAvatar(row.tournament, urls),
      id:row.id, own:row.author_id === id, author:withAvatar(row.author, urls), provider:row.provider,
      ref:row.video_ref, title:row.title, startedAt:row.started_at}));
  }

  async function endLives(){
    const id = await currentUserId();
    await run(client.from('live_streams').update({ended_at:new Date().toISOString()})
      .eq('author_id', id).is('ended_at', null), 'Impossibile terminare la diretta.');
  }

  async function startLive({provider, ref}, title, tournament = null){
    await endLives(); // Ne resta attiva una sola per utente.
    const {error} = await client.from('live_streams').insert({provider, video_ref:ref, title, tournament_id:tournament});
    if(error?.code === '42501') throw new Error(tournament ? 'Non puoi trasmettere per questo torneo.' : 'Le dirette sono riservate ai maggiorenni.', {cause:error});
    if(error) fail(error, 'Diretta non pubblicata. Riprova.');
  }

  // ---- Seguiti ----

  async function followInfo(userId){
    const id = await currentUserId();
    const message = 'Impossibile caricare i follower.';
    const [counts, mine, asked] = await Promise.all([
      run(client.rpc('follow_counts', {p_user:userId}), message),
      run(client.from('follows').select('followed_id').eq('follower_id', id).eq('followed_id', userId), message),
      run(client.from('follow_requests').select('target_id').eq('requester_id', id).eq('target_id', userId), message)
    ]);
    return {followers:Number(counts[0]?.followers || 0), following:Number(counts[0]?.following || 0), followed:mine.length > 0, requested:asked.length > 0};
  }

  const FOLLOW_FAILED = 'Operazione non riuscita. Riprova.';
  // true: lo segui già; false: il profilo è privato e la richiesta è stata inviata.
  const follow = userId => runCup(client.rpc('request_follow', {p_user:userId}), FOLLOW_FAILED,
    {'42501':'Non puoi seguire questo utente.', '54000':'Hai troppe richieste in attesa. Riprova più tardi.'});
  const unfollow = async userId => run(client.from('follows').delete().eq('follower_id', await currentUserId()).eq('followed_id', userId), FOLLOW_FAILED);
  const removeFollower = async userId => run(client.from('follows').delete().eq('follower_id', userId).eq('followed_id', await currentUserId()), FOLLOW_FAILED);
  const withdrawFollow = async userId => run(client.from('follow_requests').delete().eq('requester_id', await currentUserId()).eq('target_id', userId), FOLLOW_FAILED);
  const answerFollow = (userId, accept) => runCup(client.rpc('answer_follow', {p_user:userId, p_accept:accept}), FOLLOW_FAILED, {'22023':'La richiesta non c’è più.'});
  async function listFollowRequests(){
    const rows = await run(client.from('follow_requests').select(`person:profiles!follow_requests_requester_id_fkey(${PROFILE})`)
      .eq('target_id', await currentUserId()).order('created_at', {ascending:false}).limit(100), 'Impossibile caricare le richieste.');
    const people = rows.map(row => row.person).filter(Boolean);
    const urls = await signPaths(people.map(person => person.avatar_path));
    return people.map(person => withAvatar(person, urls));
  }
  // Iscritti non ancora seguiti, dai più recenti. requested: richiesta già inviata.
  async function newPeople(){
    const message = 'Impossibile caricare le persone.';
    const rows = await run(client.rpc('new_people'), message);
    if(!rows.length) return [];
    const people = await run(client.from('profiles').select(PROFILE).in('id', rows.map(row => row.user_id)), message);
    const urls = await signPaths(people.map(person => person.avatar_path));
    return rows.map(row => ({...withAvatar(people.find(person => person.id === row.user_id), urls), requested:row.requested})).filter(person => person.id);
  }

  // kind: 'followers' oppure 'following'.
  async function listFollows(kind){
    const id = await currentUserId();
    const [mine, other] = kind === 'followers' ? ['followed_id', 'follower_id'] : ['follower_id', 'followed_id'];
    const rows = await run(client.from('follows').select(`person:profiles!follows_${other}_fkey(${PROFILE})`)
      .eq(mine, id).order('created_at', {ascending:false}).limit(200), 'Impossibile caricare l’elenco.');
    const people = rows.map(row => row.person).filter(Boolean);
    const urls = await signPaths(people.map(person => person.avatar_path));
    return people.map(person => withAvatar(person, urls));
  }

  async function followedIds(){
    const id = await currentUserId();
    return (await run(client.from('follows').select('followed_id').eq('follower_id', id).limit(500),
      'Impossibile caricare i seguiti.')).map(row => row.followed_id);
  }

  // ---- Messaggi ----

  async function listConversations(){
    const rows = await run(client.rpc('conversations'), 'Impossibile caricare i messaggi.');
    const urls = await signPaths(rows.map(row => row.avatar_path));
    return rows.map(row => ({
      userId:row.user_id, person:row.username ? withAvatar(row, urls) : null,
      lastText:row.last_text, lastAt:row.last_at, lastMine:row.last_mine,
      unread:Number(row.unread), blocked:row.blocked
    }));
  }

  // Ultimi 100 messaggi con un utente, dal più vecchio, segnando come letti i ricevuti.
  async function listMessages(userId){
    const id = await currentUserId();
    const rows = await run(client.from('messages').select('id,sender_id,text,created_at,read_at')
      .or(`and(sender_id.eq.${id},recipient_id.eq.${userId}),and(sender_id.eq.${userId},recipient_id.eq.${id})`)
      .order('created_at', {ascending:false}).limit(100), 'Impossibile caricare i messaggi.');
    if(rows.some(row => row.sender_id === userId && !row.read_at)){
      await run(client.from('messages').update({read_at:new Date().toISOString()})
        .eq('sender_id', userId).is('read_at', null), 'Impossibile aggiornare i messaggi letti.');
    }
    return rows.reverse().map(row => ({id:row.id, mine:row.sender_id === id, text:row.text, createdAt:row.created_at, read:!!row.read_at}));
  }

  async function sendMessage(userId, text){
    const {error} = await client.from('messages').insert({recipient_id:userId, text});
    if(error?.code === '42501') throw new Error('Non puoi scrivere a questo utente.', {cause:error});
    if(error?.code === '54000') throw new Error('Troppi messaggi in poco tempo. Attendi un minuto.', {cause:error});
    if(error) fail(error, 'Messaggio non inviato. Riprova.');
  }

  const canMessage = userId => run(client.rpc('can_message', {p_user:userId}), 'Impossibile verificare i messaggi.');
  const isBlocked = async userId => (await run(client.from('user_blocks').select('blocked_id').eq('blocked_id', userId),
    'Impossibile verificare il blocco.')).length > 0;
  // person è null se il profilo è privato.
  const listBlocked = async () => (await run(client.from('user_blocks').select(`blocked_id,person:profiles!user_blocks_blocked_id_fkey${AUTHOR}`),
    'Impossibile caricare gli utenti bloccati.')).map(row => ({id:row.blocked_id, person:row.person}));
  const setBlocked = (userId, blocked) => blocked
    ? run(client.from('user_blocks').insert({blocked_id:userId}), 'Blocco non riuscito. Riprova.')
    : run(client.from('user_blocks').delete().eq('blocked_id', userId), 'Sblocco non riuscito. Riprova.');

  // ---- Post ----

  const POST_COLUMNS = `id,text,page,place,link,created_at,author_id,
    author:profiles!posts_author_id_fkey${AUTHOR},
    tournament:tournaments(id,name,sport,avatar_path),
    official:official_pages(id,name,icon,sport,position,avatar_path),
    attachments:post_attachments(path,type,name,position),
    likes:post_likes(user_id),
    comments:post_comments(id,text,created_at,author:profiles!post_comments_author_id_fkey${AUTHOR})`;

  const postsQuery = () => client.from('posts').select(POST_COLUMNS)
    .order('created_at', {ascending:false})
    .order('created_at', {ascending:false, referencedTable:'comments'})
    .order('position', {referencedTable:'attachments'})
    .limit(50);

  // Ultimi post di tutti, propri e delle persone seguite, dal più recente. I privati li esclude il database.
  async function listPosts(){
    const id = await currentUserId();
    const followed = await followedIds();
    const lists = await Promise.all([
      run(postsQuery(), 'Impossibile caricare i post.'),
      run(postsQuery().eq('author_id', id), 'Impossibile caricare i tuoi post.'),
      followed.length ? run(postsQuery().in('author_id', followed), 'Impossibile caricare i post.') : []
    ]);
    const rows = [...new Map(lists.flat().map(post => [post.id, post])).values()]
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return toPosts(rows, id);
  }

  // Una pagina di un profilo o di un torneo: 'wall' (Bacheca) o 'gallery' (Galleria). before: data dell'ultimo post già caricato.
  // I post dei tornei stanno solo nella pagina del torneo, non in quella di chi li ha scritti.
  async function listPostsBy(authorId, page, {before, limit, tournament, official}){
    const id = await currentUserId();
    let query = postsQuery().eq('page', page).limit(limit);
    query = official ? query.eq('official_id', tournament) : tournament ? query.eq('tournament_id', tournament)
      : query.eq('author_id', authorId).is('tournament_id', null).is('official_id', null);
    if(before) query = query.lt('created_at', before);
    return toPosts(await run(query, 'Impossibile caricare i post.'), id);
  }

  // Cerca per nome, cognome o username. La RLS restituisce solo i profili pubblici e il proprio.
  async function searchProfiles(text){
    let query = client.from('profiles').select(PROFILE);
    const words = text.replace(/[^\p{L}\p{N}\p{M}_.'’\s-]/gu, ' ').split(/\s+/).filter(Boolean).slice(0, 5);
    for(const word of words){
      query = query.or(['username','first_name','last_name'].map(column => `${column}.ilike."*${word}*"`).join(','));
    }
    const people = await run(query.order('created_at', {ascending:false}).limit(20), 'Ricerca non riuscita. Riprova.');
    const urls = await signPaths(people.map(person => person.avatar_path));
    return people.map(person => withAvatar(person, urls));
  }

  async function toPosts(rows, id){
    const urls = await signPaths(rows.flatMap(post => [post.author?.avatar_path, post.tournament?.avatar_path, post.official?.avatar_path, ...post.attachments.map(item => item.path)]));
    return rows.map(post => ({
      id:post.id, text:post.text, page:post.page, place:post.place, link:post.link, createdAt:post.created_at, own:post.author_id === id,
      author:withAvatar(post.author, urls), tournament:post.official ? {...withAvatar(post.official, urls), official:true} : withAvatar(post.tournament, urls),
      likes:post.likes.length, liked:post.likes.some(like => like.user_id === id),
      attachments:post.attachments.map(item => ({
        type:item.type, name:item.name, path:item.path, url:urls[item.path] || ''
      })),
      comments:post.comments.map(comment => ({
        id:comment.id, own:comment.author?.id === id, authorId:comment.author?.id, author:comment.author ? '@' + comment.author.username : 'Utente privato',
        text:comment.text, createdAt:comment.created_at
      }))
    }));
  }

  function checkFile(file){
    if(!EXTENSIONS[file.type]) return `Formato non supportato: ${file.name}`;
    if(file.size > MAX_FILE_BYTES) return `File troppo grande (massimo 50 MB): ${file.name}`;
    return null;
  }

  // Il post non è toccato se la pulizia dei file fallisce: resta solo un file orfano.
  async function removeFiles(paths){
    if(!paths.length) return;
    const {error} = await client.storage.from(BUCKET).remove(paths);
    if(error) console.error('File non eliminati dallo Storage:', error);
  }

  // attachments: elementi nuovi {type,name,file} oppure già salvati {type,name,path}.
  // previous: il post prima della modifica, se esiste.
  async function savePost({id, text, attachments, lang, page = 'wall', place = '', link = '', tournament = null, official = false}, previous){
    const userId = await currentUserId();
    const uploaded = [];
    try {
      const rows = [];
      for(const item of attachments){
        let path = item.path;
        if(item.file){
          path = `${userId}/${id}/${crypto.randomUUID()}.${EXTENSIONS[item.file.type]}`;
          await run(client.storage.from(BUCKET).upload(path, item.file, {contentType:item.file.type}),
            `Impossibile caricare l’allegato: ${item.name}`);
          uploaded.push(path);
        }
        rows.push({path, type:item.type, name:item.name.slice(0, 255)});
      }
      await run(client.rpc('save_post', {p_id:id, p_text:text, p_attachments:rows, p_lang:lang || '', p_page:page, p_place:place, p_link:link, p_tournament:official ? null : tournament, p_official:official ? tournament : null}), 'Impossibile salvare il post.');
    } catch(error) {
      await removeFiles(uploaded);
      throw error;
    }
    const kept = new Set(attachments.map(item => item.path));
    await removeFiles((previous?.attachments || []).map(item => item.path).filter(path => !kept.has(path)));
  }

  async function deletePost(post){
    await run(client.from('posts').delete().eq('id', post.id).select('id').single(), 'Impossibile eliminare il post.');
    await removeFiles(post.attachments.map(item => item.path));
  }

  async function setLike(postId, liked){
    if(liked){
      const {error} = await client.from('post_likes').insert({post_id:postId});
      if(error && error.code !== '23505') fail(error, 'Impossibile salvare il Mi piace.');
      return;
    }
    const userId = await currentUserId();
    await run(client.from('post_likes').delete().eq('post_id', postId).eq('user_id', userId),
      'Impossibile togliere il Mi piace.');
  }

  const addComment = (postId, text) =>
    run(client.from('post_comments').insert({post_id:postId, text}), 'Impossibile pubblicare il commento.');

  // ---- Tornei ----

  const cupErrors = {'23505':'Esiste già: usa un nome o una giornata diversa.', '23514':'Valori non accettati. Controlla i dati (massimo 32 squadre).',
    '23503':'La squadra ha partite in calendario: elimina prima quelle.'};
  async function runCup(request, fallback, messages = {}){
    const {data, error} = await request;
    const message = {...cupErrors, ...messages}[error?.code];
    if(message) throw Object.assign(new Error(message, {cause:error}), {code:error.code});
    if(error) fail(error, fallback);
    return data;
  }

  async function listTournaments(text){
    const id = await currentUserId();
    let query = client.from('tournaments').select('id,name,sport,city,country,prize,owner_id,avatar_path,season,finished_at,champion,sponsored_prize,teams:tournament_teams(count),players:tournament_players(count),roster:tournament_roster(count)');
    for(const word of text.replace(/[^\p{L}\p{N}\p{M}\s-]/gu, ' ').split(/\s+/).filter(Boolean).slice(0, 5)) query = query.ilike('name', `%${word}%`);
    const [rows, joined, managed] = await Promise.all([
      runCup(query.order('created_at', {ascending:false}).limit(100), 'Impossibile caricare i tornei.'),
      runCup(client.from('tournament_players').select('tournament_id').eq('user_id', id), 'Impossibile caricare i tornei.'),
      runCup(client.from('tournament_admins').select('tournament_id').eq('user_id', id), 'Impossibile caricare i tornei.')
    ]);
    const playing = new Set([...joined, ...managed].map(row => row.tournament_id));
    const urls = await signPaths(rows.map(row => row.avatar_path));
    return rows.map(row => ({...withAvatar(row, urls), teams:row.teams[0].count, players:row.players[0].count + row.roster[0].count, mine:row.owner_id === id || playing.has(row.id)}));
  }

  async function getTournament(id){
    const message = 'Impossibile caricare il torneo.';
    const of = (table, columns) => client.from(table).select(columns).eq('tournament_id', id);
    const [cup, teams, players, matches, votes, own, admins, requests, asked, seasons, videos, gifts, gifted, disputes, names, followers, following, lives, roster] = await Promise.all([
      runCup(client.from('tournaments').select(`*,owner:profiles!tournaments_owner_id_fkey${AUTHOR}`).eq('id', id).maybeSingle(), message),
      runCup(of('tournament_teams', 'id,name').order('name'), message),
      runCup(of('tournament_players', `user_id,team_id,role,can_stream,person:profiles!tournament_players_user_id_fkey${AUTHOR}`).order('created_at'), message),
      runCup(of('tournament_matches', 'id,stage,round,slot,home_team,away_team,played_at,venue,home_score,away_score,home_extra,away_extra,verified').order('round').order('slot').order('played_at').order('id'), message),
      runCup(client.rpc('mvp_votes', {p_tournament:id}), message),
      runCup(of('match_votes', 'match_id,player_id'), message),
      runCup(of('tournament_admins', `user_id,person:profiles!tournament_admins_user_id_fkey${AUTHOR}`).order('created_at'), message),
      runCup(client.rpc('join_requests', {p_tournament:id}), message),
      runCup(of('tournament_requests', 'team_id,role').eq('user_id', await currentUserId()).maybeSingle(), message),
      runCup(of('tournament_seasons', 'season,champion,finished_at,data').order('season', {ascending:false}), message),
      runCup(of('match_lives', 'match_id,provider,ref,created_at'), message),
      tournamentGifts(id),
      giftedLives(id),
      runCup(of('result_reports', 'match_id,referee_id,home_score,away_score,home_extra,away_extra,note').eq('status', 'open').order('created_at'), message),
      runCup(client.rpc('member_names', {p_tournament:id}), message),
      runCup(client.rpc('tournament_followers', {p_tournament:id}), message),
      runCup(of('tournament_follows', 'user_id').eq('user_id', await currentUserId()).maybeSingle(), message),
      listLives(id),
      runCup(of('tournament_roster', 'id,team_id,name,number').order('number', {nullsFirst:false}).order('name'), message)
    ]);
    return cup && {...withAvatar(cup, await signPaths([cup.avatar_path])), followers:Number(followers), following:!!following, lives, teams, roster, players:players.map(player => ({...player, username:names.find(item => item.user_id === player.user_id)?.username})), admins, requests, seasons, myRequest:asked, gifts, matches:matches.map(match => ({...match, disputes:disputes.filter(item => item.match_id === match.id), live:videos.find(video => video.match_id === match.id), gifted:gifted.includes(match.id),
      votes:votes.filter(vote => vote.match_id === match.id), myVote:own.find(vote => vote.match_id === match.id)?.player_id}))};
  }

  async function saveTournament(id, values){
    const table = client.from('tournaments');
    const row = await runCup((id ? table.update(values).eq('id', id) : table.insert(values)).select('id').single(),
      'Torneo non salvato. Riprova.', {'42501':'I tornei possono essere creati solo da maggiorenni.'});
    return row.id;
  }
  async function listOfficialPages(){
    const rows = await run(client.rpc('list_official_pages'), 'Impossibile caricare i profili.');
    const urls = await signPaths(rows.map(row => row.avatar_path));
    return rows.map(row => ({...withAvatar(row, urls), followers:Number(row.followers)}));
  }
  const updateOfficialPage = (id, description) => run(client.rpc('update_official_page', {p_page:id, p_description:description}), 'Profilo non salvato. Riprova.');
  const setOfficialFollow = async (id, on) => on
    ? run(client.from('official_follows').insert({page_id:id}), FOLLOW_FAILED)
    : run(client.from('official_follows').delete().eq('page_id', id).eq('user_id', await currentUserId()), FOLLOW_FAILED);
  const setTournamentFollow = async (id, on) => on
    ? run(client.from('tournament_follows').insert({tournament_id:id}), FOLLOW_FAILED)
    : run(client.from('tournament_follows').delete().eq('tournament_id', id).eq('user_id', await currentUserId()), FOLLOW_FAILED);
  // Solo per gli amministratori. Chi ha un profilo che non possono trovare non compare.
  async function tournamentFans(id){
    const rows = await run(client.from('tournament_follows').select(`person:profiles!tournament_follows_user_id_fkey(${PROFILE})`)
      .eq('tournament_id', id).order('created_at', {ascending:false}).limit(200), 'Impossibile caricare l’elenco.');
    const people = rows.map(row => row.person).filter(Boolean);
    const urls = await signPaths(people.map(person => person.avatar_path));
    return people.map(person => withAvatar(person, urls));
  }
  // Sostituisce la foto del torneo; file null la toglie.
  const setTournamentPhoto = (id, file, previousPath) => replacePhoto('set_tournament_photo', {p_tournament:id}, file, previousPath);
  const setOfficialPhoto = (id, file, previousPath) => replacePhoto('set_official_photo', {p_page:id}, file, previousPath);
  async function replacePhoto(command, target, file, previousPath){
    const path = file ? await uploadFile(`${await currentUserId()}/avatar`, file, 'Impossibile caricare la foto.') : null;
    try {
      await run(client.rpc(command, {...target, p_path:path}), 'Impossibile salvare la foto.');
    } catch(error) {
      if(path) await removeFiles([path]);
      throw error;
    }
    if(previousPath) await removeFiles([previousPath]);
  }
  const deleteTournament = id => runCup(client.from('tournaments').delete().eq('id', id), 'Torneo non eliminato.');
  const addTeams = (id, names) => runCup(client.from('tournament_teams').insert(names.map(name => ({tournament_id:id, name}))),
    'Squadre non aggiunte.', {'23505':'C’è già una squadra con questo nome.', '23514':'Puoi avere al massimo 32 squadre.'});
  const deleteTeam = id => runCup(client.from('tournament_teams').delete().eq('id', id), 'Squadra non eliminata.');
  // true: iscritto subito (amministratori); false: richiesta inviata.
  const joinTeam = (id, team, role) => runCup(client.rpc('request_join', {p_tournament:id, p_team:team, p_role:role}), 'Richiesta non inviata.',
    {'23505':'Partecipi già a questo torneo.', '42501':'Le iscrizioni a questo torneo sono chiuse.', '54000':'Hai troppe richieste in attesa in altri tornei.'});
  const withdrawRequest = async id => runCup(client.from('tournament_requests').delete().eq('tournament_id', id).eq('user_id', await currentUserId()), 'Richiesta non ritirata.');
  const answerRequest = (id, user, accept) => runCup(client.rpc('answer_request', {p_tournament:id, p_user:user, p_accept:accept}),
    'Risposta non registrata.', {'22023':'La richiesta non c’è più.'});
  const addTournamentAdmin = (id, username) => runCup(client.rpc('add_tournament_admin', {p_tournament:id, p_username:username}), 'Amministratore non aggiunto.', {
    '22023':'Non puoi aggiungere questa persona: deve essere maggiorenne e avere il profilo pubblico, oppure giocare già nel torneo.',
    '23505':'È già amministratore.', '23514':'Il torneo ha già 3 amministratori.'});
  const removeTournamentAdmin = (id, user) => runCup(client.from('tournament_admins').delete().eq('tournament_id', id).eq('user_id', user), 'Amministratore non rimosso.');
  const createPlayoffs = (id, teams) => runCup(client.rpc('create_playoffs', {p_tournament:id, p_teams:teams}), 'Playoff non creati.', {'23505':'I playoff ci sono già.'});
  const deletePlayoffs = id => runCup(client.from('tournament_matches').delete().eq('tournament_id', id).eq('stage', 'playoff'), 'Playoff non eliminati.');
  const finishTournament = (id, champion) => runCup(client.rpc('finish_tournament', {p_tournament:id, p_champion:champion}), 'Torneo non aggiornato.',
    {'22023':'Per concludere serve almeno un risultato e, con i playoff, la finale giocata.'});
  const renewTournament = (id, startsOn) => runCup(client.rpc('renew_tournament', {p_tournament:id, p_starts_on:startsOn}), 'Torneo non rinnovato.',
    {'55000':'C’è un risultato contestato da un arbitro: prima va corretto o deciso da The Stadium.'});
  const removePlayer = (id, user) => runCup(client.from('tournament_players').delete().eq('tournament_id', id).eq('user_id', user), 'Giocatore non rimosso.');
  const addMatches = (id, matches) => runCup(client.from('tournament_matches').insert(matches.map(match => ({
    tournament_id:id, round:match.round, home_team:match.home, away_team:match.away, played_at:match.playedAt}))), 'Partite non aggiunte.');
  // Una partita sola, anche già giocata: il risultato si salva subito dopo.
  async function addMatch(id, {round, home, away, playedAt, venue}, result){
    const row = await runCup(client.from('tournament_matches').insert({tournament_id:id, round, home_team:home, away_team:away, played_at:playedAt, venue}).select('id').single(), 'Partita non aggiunta.');
    if(!result) return;
    try { await updateMatch(row.id, result); }
    catch(error) { await client.from('tournament_matches').delete().eq('id', row.id); throw error; }
  }
  const addRoster = (id, team, people) => runCup(client.from('tournament_roster').insert(people.map(person => ({tournament_id:id, team_id:team, ...person}))), 'Giocatori non aggiunti.',
    {'23505':'In questa squadra c’è già un giocatore con questo nome.', '23514':'Puoi avere al massimo 40 giocatori per squadra.', '42501':'Possono farlo solo gli amministratori di un torneo in corso.'});
  const removeRoster = id => runCup(client.from('tournament_roster').delete().eq('id', id), 'Giocatore non rimosso.');
  const updateMatch = (id, values) => runCup(client.from('tournament_matches').update(values).eq('id', id), 'Partita non aggiornata.', {
    P0001:'Il turno successivo è già stato giocato: togli prima quel risultato.', '55000':'Questo risultato è stato confermato da The Stadium e non si può cambiare.'});
  const deleteMatch = id => runCup(client.from('tournament_matches').delete().eq('id', id), 'Partita non eliminata.');
  // link null: toglie la diretta. La conferma dei permessi è registrata nel database.
  const setRole = (id, user, role) => runCup(client.from('tournament_players').update({role}).eq('tournament_id', id).eq('user_id', user), 'Ruolo non cambiato.');
  const setStreamer = (id, user, allowed) => runCup(client.rpc('set_streamer', {p_tournament:id, p_user:user, p_allowed:allowed}), 'Delega non salvata.',
    {'22023':'Questa persona non può trasmettere dirette.'});
  const reportResult = (match, values, note) => runCup(client.rpc('report_result', {p_match:match, p_home:values.home_score, p_away:values.away_score,
    p_home_extra:values.home_extra, p_away_extra:values.away_extra, p_note:note}), 'Segnalazione non inviata. Riprova.', {'22023':'Il risultato proposto deve essere diverso da quello pubblicato.',
    '23505':'Hai già segnalato questa partita: aspetta la risposta.', '23514':'Scrivi il motivo, da 3 a 300 lettere.', '54000':'Hai inviato molte segnalazioni oggi.', '42501':'Possono farlo solo gli arbitri del torneo.'});
  const listResultReports = () => run(client.rpc('list_result_reports'), 'Impossibile caricare i risultati contestati.');
  const resolveResult = (id, accept) => runCup(client.rpc('resolve_result', {p_report:id, p_accept:accept}), 'Decisione non salvata.', {
    P0001:'Il turno successivo è già stato giocato: contatta l’organizzatore.', '22023':'La segnalazione è già chiusa.'});
  const setMatchLive = (match, link, allowed) => runCup(client.rpc('set_match_live', {p_match:match, p_provider:link?.provider ?? null, p_ref:link?.ref ?? null, p_allowed:allowed}),
    'Diretta non salvata.', {'22023':'Conferma di avere il permesso di trasmettere.', '42501':'Possono farlo solo gli amministratori o le persone delegate, maggiorenni, in un torneo in corso.'});
  // Regalo durante una partita (matchId) o una diretta del torneo (liveId).
  const giveGift = ({matchId, liveId}) => runCup(liveId ? client.rpc('give_stream_gift', {p_stream:liveId}) : client.rpc('give_gift', {p_match:matchId}), 'Regalo non inviato. Riprova.',
    {'23505':'Hai già fatto il tuo regalo in questa diretta.', '42501':'La diretta non è in corso: non si possono fare regali.'});
  const tournamentGifts = id => run(client.rpc('tournament_gifts', {p_tournament:id}), 'Impossibile caricare i regali.');
  // Partite e dirette del torneo a cui ho già fatto il regalo.
  const giftedLives = async id => (await runCup(client.from('live_gifts').select('match_id,stream_id').eq('tournament_id', id), 'Impossibile caricare i regali.')).map(row => row.match_id || row.stream_id).filter(Boolean);
  const liveTournaments = () => run(client.rpc('my_live_tournaments'), 'Impossibile caricare i tornei.');
  const liveMatches = () => run(client.rpc('live_matches'), 'Impossibile caricare le partite in diretta.');
  const managesTournament = id => run(client.rpc('manages_tournament', {p_tournament:id}), 'Impossibile aprire la diretta. Riprova.');
  const voteMvp = (match, player) => runCup(client.rpc('vote_mvp', {p_match:match, p_player:player}), 'Voto non registrato.');

  // ---- Notifiche ----

  async function listNotifications(){
    const rows = await run(client.from('notifications')
      .select(`id,kind,detail,post_id,tournament_id,actor_id,created_at,read_at,actor:profiles!notifications_actor_id_fkey${AUTHOR},match:tournament_matches(tournament_id)`)
      .order('created_at', {ascending:false}).limit(50), 'Impossibile caricare le notifiche.');
    const urls = await signPaths(rows.map(row => row.actor?.avatar_path));
    return rows.map(row => ({id:row.id, kind:row.kind, detail:row.detail, postId:row.post_id, tournamentId:row.tournament_id || row.match?.tournament_id, createdAt:row.created_at,
      unread:!row.read_at, actor:withAvatar(row.actor, urls)}));
  }
  const readNotifications = () => run(client.from('notifications').update({read_at:new Date().toISOString()}).is('read_at', null),
    'Impossibile segnare le notifiche come lette.');

  // ---- Coppe e campi ----

  const setTimeZone = zone => run(client.rpc('set_time_zone', {p_zone:zone}), 'Fuso orario non registrato.');
  const cupsLeft = () => run(client.rpc('cups_left'), 'Impossibile caricare le coppe.');
  const cupTotals = (posts, users, tournaments = []) => run(client.rpc('cup_totals', {p_posts:posts, p_users:users, p_tournaments:tournaments}), 'Impossibile caricare le coppe.');
  const giveCup = (kind, id) => runCup(client.rpc('give_cup', {p_kind:kind, p_target:id}), 'Coppa non assegnata. Riprova.', {
    P0001:'Hai già usato le 3 coppe di oggi: tornano a mezzanotte.', '23505':'Hai già premiato oggi: potrai farlo di nuovo domani.', '42501':'Non puoi dare una coppa qui.'});
  const listVenues = text => run(client.rpc('list_venues', {p_text:text}), 'Impossibile caricare i campi.');
  const addVenue = values => runCup(client.from('venues').insert(values), 'Campo non aggiunto. Riprova.', {
    '23505':'Questo campo c’è già.', P0001:'Puoi aggiungere al massimo 5 campi al giorno.', '23514':'Controlla i dati del campo.'});
  const deleteVenue = id => run(client.rpc('delete_venue', {p_venue:id}), 'Campo non eliminato.');

  // ---- Sicurezza ----

  // Eccezioni a età minima (16) e iscrizioni aperte, per Paese.
  const countryRules = () => run(client.from('country_rules').select('code,minimum_age,is_open'), 'Regole dei Paesi non caricate.');
  const reportContent = async (kind, target, reason, note) => {
    const {error} = await client.rpc('report_content', {p_kind:kind, p_target:target, p_reason:reason, p_note:note});
    if(error?.code === '42501') throw new Error('Questo contenuto non c’è più.', {cause:error});
    if(error?.code === '54000') throw new Error('Hai inviato molte segnalazioni oggi. Per le urgenze scrivi a info@thestadium.live.', {cause:error});
    if(error) fail(error, 'Segnalazione non inviata. Riprova.');
  };
  const listReports = () => run(client.rpc('list_reports'), 'Impossibile caricare le segnalazioni.');
  const resolveReport = (kind, target, action, reason, days) => runCup(client.rpc('resolve_report',
    {p_kind:kind, p_target:target, p_action:action, p_reason:reason, p_days:days}), 'Decisione non salvata.', {'22023':'Questa segnalazione è già chiusa o l’utente non si può sospendere.'});
  const listSuspended = () => run(client.rpc('list_suspended'), 'Impossibile caricare gli account sospesi.');
  const liftSuspension = user => run(client.rpc('lift_suspension', {p_user:user}), 'Account non riattivato.');
  const mySuspension = async () => run(client.from('suspensions').select('reason,until').maybeSingle(), 'Stato dell’account non caricato.');

  // ---- Numeri del sito ----

  const recordVisit = () => run(client.rpc('record_visit'), 'Visita non registrata.');
  // Premio in euro pagato da The Stadium; null toglie la sponsorizzazione.
  const setSponsorship = (tournament, euro) => runCup(client.rpc('set_sponsorship', {p_tournament:tournament, p_euro:euro}), 'Sponsorizzazione non salvata.');
  const sendShopRequest = (name, link, contact, message) => runCup(client.rpc('send_shop_request', {p_name:name, p_link:link, p_contact:contact, p_message:message}),
    'Richiesta non inviata. Riprova.', {'23514':'Valori non accettati. Controlla i dati.', '54000':'Hai già 3 richieste in attesa: ritirane una per inviarne un’altra.'});
  const myShopRequests = async () => run(client.from('shop_requests').select('*').eq('user_id', await currentUserId()).order('created_at'), 'Impossibile caricare le richieste.');
  const withdrawShopRequest = id => run(client.from('shop_requests').delete().eq('id', id), 'Richiesta non ritirata.');
  const listShopRequests = () => run(client.rpc('list_shop_requests'), 'Impossibile caricare le richieste.');
  const closeShopRequest = id => run(client.rpc('close_shop_request', {p_request:id}), 'Richiesta non eliminata.');
  const isAdmin = () => run(client.rpc('is_admin'), 'Impossibile controllare i permessi.');
  const siteStats = () => run(client.rpc('site_stats'), 'Impossibile caricare i numeri del sito.');

  return {
    setTournamentFollow, tournamentFans, setTournamentPhoto,
    listTournaments, getTournament, saveTournament, deleteTournament, addTeams, deleteTeam, joinTeam, withdrawRequest, answerRequest, addTournamentAdmin, removeTournamentAdmin,
    setRole, setStreamer, reportResult, listResultReports, resolveResult, setMatchLive, giveGift, giftedLives, liveTournaments, tournamentGifts, liveMatches, managesTournament, createPlayoffs, deletePlayoffs, finishTournament, renewTournament, removePlayer, addMatches, addMatch, addRoster, removeRoster, updateMatch, deleteMatch, voteMvp,
    setTimeZone, cupsLeft, cupTotals, giveCup, listVenues, addVenue, deleteVenue,
    follow, unfollow, removeFollower, withdrawFollow, answerFollow, listFollowRequests, newPeople,
    countryRules, reportContent, listReports, resolveReport, listSuspended, liftSuspension, mySuspension,
    listOfficialPages, setOfficialFollow, updateOfficialPage, setOfficialPhoto,
    listNotifications, readNotifications, recordVisit, isAdmin, setSponsorship, siteStats,
    sendShopRequest, myShopRequests, withdrawShopRequest, listShopRequests, closeShopRequest,
    signOutEverywhere, changePassword, changeEmail, deleteAccount, exportData, setMutedNotifications, listBlocked,
    client, signUp, signIn, signOut, resendConfirmation, requestPasswordReset, setPassword, loadAccount, updateAccount,
    listPosts, listPostsBy, searchProfiles, checkFile, savePost, deletePost, setLike, addComment,
    parseLiveLink, listLives, startLive, endLives, getProfile, followInfo, listFollows, listConversations, listMessages, sendMessage, canMessage, isBlocked, setBlocked,
    setAvatar, listStories, addStory, deleteStory, cleanExpiredStories
  };
};

if(globalThis.supabase && globalThis.STADIUM_SUPABASE){
  // Va letto prima di createClient, che elabora e ripulisce l'URL.
  globalThis.stadiumAuthRedirect = new URLSearchParams(location.hash.slice(1));
  const {url, publishableKey} = globalThis.STADIUM_SUPABASE;
  globalThis.stadiumApi = createStadiumApi(supabase.createClient(url, publishableKey));
}

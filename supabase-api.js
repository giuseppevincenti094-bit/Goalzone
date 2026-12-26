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
    signup_disabled:'Le registrazioni sono temporaneamente chiuse.',
    PGRST202:'Servizio non ancora configurato: mancano le migrazioni del database.',
    PGRST205:'Servizio non ancora configurato: mancano le migrazioni del database.',
    '23505':'Username già in uso. Scegline un altro.',
    '42501':'Operazione non consentita.'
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
  const plainUsername = username => username.trim().replace(/^@/, '');

  async function currentUserId(){
    const {data} = await client.auth.getSession();
    if(!data.session) throw new Error('Sessione scaduta: accedi di nuovo.');
    return data.session.user.id;
  }

  // ---- Autenticazione ----

  async function signUp(account, password, emailRedirectTo){
    const available = await run(
      client.rpc('username_available', {p_username:account.username}), 'Impossibile verificare lo username.');
    if(!available) fail({code:'23505'});
    const {data, error} = await client.auth.signUp({
      email:account.email, password,
      options:{emailRedirectTo, data:{
        username:plainUsername(account.username),
        first_name:account.firstName, last_name:account.lastName, birth_date:account.birthDate,
        sport:account.sport, country:account.country, city:account.city, role:account.role,
        is_public:account.privacy.publicProfile, show_location:account.privacy.approximateLocation,
        allow_messages:account.privacy.directMessages, terms_accepted:true
      }}
    });
    if(error) fail(error, 'Registrazione non riuscita. Controlla i dati (lo username potrebbe essere già in uso) e riprova.');
    return {needsConfirmation:!data.session};
  }

  const signIn = (email, password) =>
    run(client.auth.signInWithPassword({email, password}), 'Accesso non riuscito. Riprova.');
  const resendConfirmation = (email, emailRedirectTo) =>
    run(client.auth.resend({type:'signup', email, options:{emailRedirectTo}}), 'Invio non riuscito. Riprova.');
  // Solo questo dispositivo: le altre sessioni dell'utente restano attive.
  const signOut = () => run(client.auth.signOut({scope:'local'}), 'Uscita non riuscita. Riprova.');

  // ---- Profilo ----

  async function loadAccount(){
    const id = await currentUserId();
    const {data:{session}} = await client.auth.getSession();
    const row = await run(client.from('profiles')
      .select('*, private:profile_private(*)').eq('id', id).single(), 'Impossibile caricare il profilo.');
    return {
      id, email:session.user.email, username:'@' + row.username,
      firstName:row.first_name, lastName:row.last_name, sport:row.sport, role:row.role,
      birthDate:row.private.birth_date, country:row.private.country, city:row.private.city,
      privacy:{
        publicProfile:row.is_public,
        approximateLocation:row.private.show_location,
        directMessages:row.private.allow_messages
      },
      registeredAt:row.created_at
    };
  }

  async function updateAccount(account){
    const id = await currentUserId();
    await run(client.from('profiles').update({
      username:plainUsername(account.username), first_name:account.firstName, last_name:account.lastName,
      sport:account.sport, role:account.role, is_public:account.privacy.publicProfile
    }).eq('id', id).select('id').single(), 'Impossibile salvare il profilo.');
    await run(client.from('profile_private').update({
      birth_date:account.birthDate, country:account.country, city:account.city,
      show_location:account.privacy.approximateLocation, allow_messages:account.privacy.directMessages
    }).eq('id', id).select('id').single(), 'Impossibile salvare i dati personali.');
  }

  // ---- Post ----

  const AUTHOR = '(username,first_name,last_name)';
  const POST_COLUMNS = `id,text,created_at,author_id,
    author:profiles!posts_author_id_fkey${AUTHOR},
    attachments:post_attachments(path,type,name,position),
    likes:post_likes(user_id),
    comments:post_comments(id,text,created_at,author:profiles!post_comments_author_id_fkey${AUTHOR})`;

  const postsQuery = () => client.from('posts').select(POST_COLUMNS)
    .order('created_at', {ascending:false})
    .order('created_at', {ascending:false, referencedTable:'comments'})
    .order('position', {referencedTable:'attachments'})
    .limit(50);

  // Ultimi post visibili della community e ultimi post propri, dal più recente.
  async function listPosts(){
    const id = await currentUserId();
    const [feed, own] = await Promise.all([
      run(postsQuery(), 'Impossibile caricare i post.'),
      run(postsQuery().eq('author_id', id), 'Impossibile caricare i tuoi post.')
    ]);
    return toPosts([...feed, ...own.filter(post => !feed.some(item => item.id === post.id))], id);
  }

  async function listPostsBy(authorId){
    const id = await currentUserId();
    return toPosts(await run(postsQuery().eq('author_id', authorId), 'Impossibile caricare i post.'), id);
  }

  // Cerca per nome, cognome o username. La RLS restituisce solo i profili pubblici e il proprio.
  function searchProfiles(text){
    let query = client.from('profiles').select('id,username,first_name,last_name,sport,role');
    const words = text.replace(/[^\p{L}\p{N}\p{M}_.'’\s-]/gu, ' ').split(/\s+/).filter(Boolean).slice(0, 5);
    for(const word of words){
      query = query.or(['username','first_name','last_name'].map(column => `${column}.ilike."*${word}*"`).join(','));
    }
    return run(query.order('created_at', {ascending:false}).limit(20), 'Ricerca non riuscita. Riprova.');
  }

  async function toPosts(rows, id){
    const urls = {};
    const paths = rows.flatMap(post => post.attachments.map(item => item.path));
    if(paths.length){
      const signed = await run(client.storage.from(BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS),
        'Impossibile caricare gli allegati.');
      signed.forEach(item => { if(item.signedUrl) urls[item.path] = item.signedUrl; });
    }
    return rows.map(post => ({
      id:post.id, text:post.text, createdAt:post.created_at, own:post.author_id === id,
      author:post.author,
      likes:post.likes.length, liked:post.likes.some(like => like.user_id === id),
      attachments:post.attachments.map(item => ({
        type:item.type, name:item.name, path:item.path, url:urls[item.path] || ''
      })),
      comments:post.comments.map(comment => ({
        author:comment.author ? '@' + comment.author.username : 'Utente privato',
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
  async function savePost({id, text, attachments}, previous){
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
      await run(client.rpc('save_post', {p_id:id, p_text:text, p_attachments:rows}), 'Impossibile salvare il post.');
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

  return {
    client, signUp, signIn, signOut, resendConfirmation, loadAccount, updateAccount,
    listPosts, listPostsBy, searchProfiles, checkFile, savePost, deletePost, setLike, addComment
  };
};

if(globalThis.supabase && globalThis.STADIUM_SUPABASE){
  // Va letto prima di createClient, che elabora e ripulisce l'URL.
  globalThis.stadiumAuthRedirect = new URLSearchParams(location.hash.slice(1));
  const {url, publishableKey} = globalThis.STADIUM_SUPABASE;
  globalThis.stadiumApi = createStadiumApi(supabase.createClient(url, publishableKey));
}

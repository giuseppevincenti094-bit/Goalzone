// Fotocamera del sito: scatta una foto o registra un video e lo usa in una storia o in un post.
// Usa le funzioni comuni di index.html ($, toast, setBusy, uploadStory, addPostFile, goTab).
(() => {
  const MAX_SECONDS = 60;
  const PHOTO_SIDE = 2048; // Lato lungo massimo: nitida anche ingrandita, senza consumare troppi dati.
  const box = $('#cameraModal');
  const view = $('#cameraView');
  const result = $('#cameraResult');
  let stream = null;
  let recorder = null;
  let ticker = null;
  let file = null;
  let url = '';
  let mode = 'photo';
  let facing = 'environment';
  let request = 0;

  function stopStream(){
    request++;
    clearInterval(ticker);
    if(recorder?.state === 'recording'){
      recorder.onstop = null;
      recorder.stop();
    }
    recorder = null;
    stream?.getTracks().forEach(track => track.stop());
    stream = view.srcObject = null;
  }

  function clearResult(){
    if(url) URL.revokeObjectURL(url);
    url = '';
    file = null;
    result.replaceChildren();
  }

  function show(){
    const recording = recorder?.state === 'recording';
    box.classList.toggle('has-result', !!file);
    box.classList.toggle('recording', recording);
    $('#cameraPhoto').classList.toggle('on', mode === 'photo');
    $('#cameraVideo').classList.toggle('on', mode === 'video');
    $('#cameraPhoto').disabled = $('#cameraVideo').disabled = $('#cameraFlip').disabled = recording;
    $('#cameraShot').disabled = !stream;
    $('#cameraShot').setAttribute('aria-label', mode === 'photo' ? 'Scatta la foto' : recording ? 'Ferma la registrazione' : 'Registra il video');
    if(!recording) $('#cameraTime').textContent = '';
  }

  async function start(){
    stopStream();
    clearResult();
    const mine = request;
    $('#cameraError').textContent = 'Avvio della fotocamera…';
    show();
    // Senza scatto vero (iPhone) la foto è un fotogramma: serve un'anteprima più definita.
    const [width, height] = mode === 'video' ? [1280, 720] : globalThis.ImageCapture ? [1920, 1080] : [2560, 1440];
    const video = {facingMode:{ideal:facing}, width:{ideal:width}, height:{ideal:height}};
    let next;
    try {
      try {
        next = await navigator.mediaDevices.getUserMedia({video, audio:mode === 'video'});
      } catch(error) {
        // Senza microfono si registra comunque, ma muto.
        if(mode !== 'video' || mine !== request) throw error;
        next = await navigator.mediaDevices.getUserMedia({video});
        toast('Microfono non disponibile: il video sarà senza audio');
      }
    } catch(error) {
      if(mine !== request) return;
      console.error('Fotocamera non disponibile:', error);
      $('#cameraError').textContent = error.name === 'NotAllowedError'
        ? 'Il browser non ha il permesso di usare la fotocamera. Premi l’icona accanto all’indirizzo del sito, consenti la fotocamera e riprova.'
        : error.name === 'NotFoundError' ? 'Nessuna fotocamera trovata su questo dispositivo.'
        : 'Fotocamera non disponibile. Chiudi le altre app che la stanno usando e riprova.';
      return;
    }
    if(mine !== request){
      next.getTracks().forEach(track => track.stop());
      return;
    }
    stream = next;
    view.srcObject = stream;
    view.classList.toggle('mirror', stream.getVideoTracks()[0].getSettings().facingMode !== 'environment');
    view.play().catch(() => {});
    $('#cameraError').textContent = '';
    show();
    const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
    $('#cameraFlip').hidden = devices.filter(device => device.kind === 'videoinput').length < 2;
  }

  function useFile(next){
    stopStream();
    file = next;
    url = URL.createObjectURL(file);
    const media = document.createElement(file.type.startsWith('video/') ? 'video' : 'img');
    if(media.tagName === 'VIDEO') Object.assign(media, {controls:true, playsInline:true, loop:true});
    else media.alt = 'Foto scattata';
    media.src = url;
    result.replaceChildren(media);
    show();
  }

  // Scatto vero con il sensore, dove il browser lo permette. Se tarda o fallisce si usa il fotogramma.
  async function takePhoto(){
    if(!globalThis.ImageCapture) return null;
    try {
      const blob = await Promise.race([
        new ImageCapture(stream.getVideoTracks()[0]).takePhoto(),
        new Promise((_, reject) => setTimeout(reject, 5000, new Error('Scatto troppo lento')))
      ]);
      return await createImageBitmap(blob, {imageOrientation:'from-image'});
    } catch(error) {
      console.info('Scatto del sensore non disponibile, uso il fotogramma:', error);
      return null;
    }
  }

  async function shoot(){
    if(!view.videoWidth) return;
    const mine = request;
    $('#cameraShot').disabled = true;
    // Copia subito il fotogramma: serve se lo scatto vero non riesce.
    const frame = document.createElement('canvas');
    frame.width = view.videoWidth;
    frame.height = view.videoHeight;
    frame.getContext('2d').drawImage(view, 0, 0);
    const photo = await takePhoto();
    if(mine !== request) return;
    const usable = photo && photo.width * photo.height > frame.width * frame.height
      && (photo.width > photo.height) === (frame.width > frame.height);
    const source = usable ? photo : frame;
    // Stessa inquadratura vista nell'anteprima.
    const ratio = frame.width / frame.height;
    const cropWidth = Math.min(source.width, source.height * ratio);
    const cropHeight = cropWidth / ratio;
    const scale = Math.min(1, PHOTO_SIDE / Math.max(cropWidth, cropHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(cropWidth * scale);
    canvas.height = Math.round(cropHeight * scale);
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(source, (source.width - cropWidth) / 2, (source.height - cropHeight) / 2, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
    photo?.close();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .92));
    if(mine !== request) return;
    if(blob) useFile(new File([blob], 'foto.jpg', {type:'image/jpeg'}));
    else { toast('Foto non riuscita. Riprova.'); show(); }
  }

  function record(){
    if(recorder?.state === 'recording'){
      recorder.stop();
      return;
    }
    // MP4 si vede su tutti i dispositivi; WebM solo dove il browser non sa registrare in MP4.
    const type = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm']
      .find(value => globalThis.MediaRecorder?.isTypeSupported(value));
    if(!type){
      toast('Questo browser non può registrare video: usa «Aggiungi storia» e scegli un video');
      return;
    }
    const parts = [];
    const current = recorder = new MediaRecorder(stream, {mimeType:type, videoBitsPerSecond:2500000});
    const plain = type.split(';')[0];
    current.ondataavailable = event => { if(event.data.size) parts.push(event.data); };
    current.onstop = () => {
      if(parts.length) useFile(new File(parts, plain === 'video/mp4' ? 'video.mp4' : 'video.webm', {type:plain}));
      else { toast('Registrazione non riuscita. Riprova.'); start(); }
    };
    current.start(1000);
    const began = Date.now();
    const tick = () => {
      const seconds = Math.floor((Date.now() - began) / 1000);
      $('#cameraTime').textContent = `● 0:${String(Math.min(seconds, 59)).padStart(2, '0')} / 1:00`;
      if(seconds >= MAX_SECONDS && current.state === 'recording') current.stop();
    };
    tick();
    ticker = setInterval(tick, 250);
    show();
  }

  globalThis.openCamera = function(){
    if(!currentAccount) return;
    // Nei browser senza fotocamera integrata si apre quella del telefono.
    if(!navigator.mediaDevices?.getUserMedia){
      $('#cameraInput').click();
      return;
    }
    closeStoriesDrawer();
    box.classList.add('open');
    start();
  };
  globalThis.closeCamera = function(){
    stopStream();
    clearResult();
    box.classList.remove('open');
  };

  $('#cameraInput').addEventListener('change', event => {
    const chosen = event.target.files[0];
    event.target.value = '';
    if(!chosen) return;
    box.classList.add('open');
    $('#cameraError').textContent = '';
    useFile(chosen);
  });
  $('#cameraPhoto').onclick = () => { if(mode !== 'photo'){ mode = 'photo'; start(); } };
  $('#cameraVideo').onclick = () => { if(mode !== 'video'){ mode = 'video'; start(); } };
  $('#cameraFlip').onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; start(); };
  $('#cameraShot').onclick = () => mode === 'photo' ? shoot() : record();
  $('#cameraAgain').onclick = () => {
    if(navigator.mediaDevices?.getUserMedia) return start();
    closeCamera();
    $('#cameraInput').click();
  };
  $('#cameraStory').onclick = async () => {
    const buttons = ['#cameraStory', '#cameraPost', '#cameraAgain'].map(id => $(id));
    buttons.forEach(button => button.disabled = true);
    const sent = file;
    const done = await uploadStory(sent);
    buttons.forEach(button => button.disabled = false);
    if(done && file === sent) closeCamera(); // Se non riesce, la foto resta qui per riprovare.
  };
  $('#cameraPost').onclick = () => {
    if(!addPostFile(file)) return;
    closeCamera();
    goTab('home');
    toast('Aggiunto al post: scrivi qualcosa e premi Pubblica');
  };
  // Con la pagina in secondo piano la fotocamera si spegne.
  document.addEventListener('visibilitychange', () => {
    if(!box.classList.contains('open') || file) return;
    if(!document.hidden){ if(!stream) start(); }
    else if(recorder?.state === 'recording') recorder.stop();
    else { stopStream(); show(); }
  });
})();

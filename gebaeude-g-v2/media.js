const mediaDbName = 'navolta-gebaeudeabsteller-g-medien';
const emptyMedia = () => ({signatures:{leader:'',recorder:''},photos:[]});
const sessionMedia = new Map();
const signaturePads = {};
let mediaDb;
let mediaLoad = 0;
let mediaStorageError = false;

function openMediaDb() {
  if (!mediaDb) {
    mediaDb = new Promise((resolve,reject)=>{
      const request = indexedDB.open(mediaDbName,2);
      request.onupgradeneeded = ()=>{
        const db=request.result;
        if (!db.objectStoreNames.contains('journals')) db.createObjectStore('journals');
        if (!db.objectStoreNames.contains('journal-pdfs')) db.createObjectStore('journal-pdfs');
      };
      request.onsuccess = ()=>resolve(request.result);
      request.onerror = ()=>reject(request.error);
      request.onblocked = ()=>reject(new Error('Medienspeicher blockiert'));
    });
  }
  return mediaDb;
}

async function writeMedia(date,value) {
  const db = await openMediaDb();
  return new Promise((resolve,reject)=>{
    const transaction = db.transaction('journals','readwrite');
    transaction.oncomplete = resolve;
    transaction.onabort = ()=>reject(transaction.error);
    transaction.objectStore('journals').put(value,date);
  });
}

async function readMedia(date) {
  if (sessionMedia.has(date)) return structuredClone(sessionMedia.get(date));
  const db = await openMediaDb();
  return new Promise((resolve,reject)=>{
    const request = db.transaction('journals').objectStore('journals').get(date);
    request.onsuccess = ()=>resolve(request.result || emptyMedia());
    request.onerror = ()=>reject(request.error);
  });
}

function mediaStatus(message = '') {
  $('media-status').textContent = mediaStorageError
    ? 'Medien konnten nicht lokal gespeichert oder geladen werden. Sichere neue Einträge als PDF. '+message
    : message;
}

async function loadJournalMedia(date) {
  const load = ++mediaLoad;
  mediaReady = false;
  journalMedia = emptyMedia();
  renderMedia();
  mediaStatus();
  try {
    const stored = await readMedia(date);
    if (load !== mediaLoad) return;
    journalMedia = stored;
  } catch {
    if (load !== mediaLoad) return;
    mediaStorageError = true;
  }
  if (load !== mediaLoad) return;
  mediaReady = true;
  renderMedia();
  mediaStatus();
  invalidatePdf();
}

async function saveMedia() {
  const date = activeDate;
  const snapshot = structuredClone(journalMedia);
  sessionMedia.set(date,snapshot);
  // Create a history entry even when photos or signatures are the first input.
  save();
  try {
    await writeMedia(date,snapshot);
  } catch {
    mediaStorageError = true;
    mediaStatus();
  }
}

function addSignaturePad(role) {
  const canvas = $('signature-'+role);
  const context = canvas.getContext('2d');
  const state = $('signature-'+role+'-state');
  const clear = $('clear-'+role);
  let pointer;
  let last;
  let drawVersion = 0;
  let changed = false;
  let paintingAllowed = true;

  const point = event => {
    const bounds = canvas.getBoundingClientRect();
    return {
      x:(event.clientX-bounds.left)*canvas.width/bounds.width,
      y:(event.clientY-bounds.top)*canvas.height/bounds.height
    };
  };

  function ink(from,to) {
    context.strokeStyle = '#163950';
    context.lineWidth = 3.5;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(from.x,from.y);
    context.lineTo(to.x,to.y);
    context.stroke();
  }

  function refreshState() {
    const signed = Boolean(journalMedia.signatures[role]);
    state.textContent = signed ? 'Unterzeichnet' : 'Unterschrift offen';
    clear.disabled = !signed;
  }

  function redraw() {
    drawVersion++;
    if (pointer !== undefined && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    pointer = undefined;
    changed = false;
    context.clearRect(0,0,canvas.width,canvas.height);
    refreshState();
    const signature = journalMedia.signatures[role];
    paintingAllowed = !signature;
    if (!signature) return;
    const version = drawVersion;
    const image = new Image();
    image.onload = ()=>{
      if (version !== drawVersion) return;
      context.drawImage(image,0,0,canvas.width,canvas.height);
      paintingAllowed = true;
    };
    image.onerror = ()=>{if (version === drawVersion) paintingAllowed = true;};
    image.src = signature;
  }

  canvas.addEventListener('pointerdown',event=>{
    if (!mediaReady || !paintingAllowed || pointer !== undefined || event.button !== 0) return;
    pointer = event.pointerId;
    last = point(event);
    changed = false;
    canvas.setPointerCapture(pointer);
  });
  canvas.addEventListener('pointermove',event=>{
    if (pointer !== event.pointerId) return;
    const next = point(event);
    if (Math.hypot(next.x-last.x,next.y-last.y) < 1) return;
    ink(last,next);
    last = next;
    changed = true;
  });

  function finish(event) {
    if (pointer !== event.pointerId) return;
    pointer = undefined;
    if (!changed) return;
    journalMedia.signatures[role] = canvas.toDataURL('image/png');
    refreshState();
    void saveMedia();
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(type,finish);

  clear.addEventListener('click',()=>{
    if (!journalMedia.signatures[role]) return;
    journalMedia.signatures[role] = '';
    redraw();
    void saveMedia();
  });
  signaturePads[role] = redraw;
}

function photoData(file) {
  const url = URL.createObjectURL(file);
  return new Promise((resolve,reject)=>{
    const image = new Image();
    image.onload = ()=>{
      try {
        const scale = Math.min(1,1440/Math.max(image.naturalWidth,image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1,Math.round(image.naturalWidth*scale));
        canvas.height = Math.max(1,Math.round(image.naturalHeight*scale));
        const context = canvas.getContext('2d');
        context.fillStyle = '#fff';
        context.fillRect(0,0,canvas.width,canvas.height);
        context.drawImage(image,0,0,canvas.width,canvas.height);
        resolve(canvas.toDataURL('image/jpeg',.82));
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = ()=>reject(new Error('Foto konnte nicht gelesen werden'));
    image.src = url;
  }).finally(()=>URL.revokeObjectURL(url));
}

function renderPhotos() {
  $('photo-list').replaceChildren(...journalMedia.photos.map((data,index)=>{
    const title = 'Foto '+(index+1);
    const remove = element('button',{type:'button',class:'remove','aria-label':title+' entfernen'},'Entfernen');
    remove.addEventListener('click',()=>{
      if (mediaBusy || !window.confirm(title+' aus dem Journal entfernen?')) return;
      journalMedia.photos.splice(index,1);
      renderPhotos();
      void saveMedia();
    });
    return element('figure',{},element('img',{src:data,alt:title}),element('figcaption',{},element('span',{},title),remove));
  }));
}

function renderMedia() {
  Object.values(signaturePads).forEach(redraw=>redraw());
  renderPhotos();
}

function initMedia() {
  for (const role of ['leader','recorder']) addSignaturePad(role);
  const inputs = [$('capture-photo'),$('select-photos')];
  for (const input of inputs) {
    input.addEventListener('change',async()=>{
      const files = Array.from(input.files || []);
      input.value = '';
      if (!files.length) return;
      if (!mediaReady || mediaBusy) {
        mediaStatus('Bitte warte, bis die Medien geladen sind, und wähle die Fotos erneut.');
        return;
      }
      mediaBusy = true;
      for (const item of inputs) item.disabled = true;
      $('journal-date').disabled = true;
      mediaStatus('Fotos werden verarbeitet …');
      let failures = 0;
      let added = 0;
      try {
        for (const file of files) {
          try {
            journalMedia.photos.push(await photoData(file));
            added++;
          } catch {
            failures++;
          }
        }
        if (added) {
          renderPhotos();
          await saveMedia();
        }
        mediaStatus(failures ? failures+' Foto(s) konnten nicht gelesen werden. Verwende bei Bedarf JPEG oder PNG.' : '');
      } finally {
        for (const item of inputs) item.disabled = false;
        $('journal-date').disabled = false;
        mediaBusy = false;
        invalidatePdf();
      }
    });
  }
}

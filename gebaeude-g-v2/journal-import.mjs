import {pdfShareButton} from './share-pdf.mjs';

const picker = document.getElementById('journal-import');
const status = document.getElementById('journal-import-status');
const list = document.getElementById('journal-pdf-list');
const urls = [];
let listVersion=0;

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const stamp=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0,10)===value;
}

function snapshotFrom(document, pdf) {
  const {PDFName,PDFDict,PDFArray,PDFRawStream}=pdf;
  const lookup=(dict,key,type)=>dict?.lookupMaybe(PDFName.of(key),type);
  const entries=lookup(lookup(lookup(document.catalog,'Names',PDFDict),'EmbeddedFiles',PDFDict),'Names',PDFArray);
  if (!entries) return null;
  for (let i=0;i+1<entries.size();i+=2) {
    if (entries.lookup(i)?.decodeText?.()!=='navolta-baujournal.json') continue;
    const spec=entries.lookup(i+1,PDFDict);
    const stream=lookup(lookup(spec,'EF',PDFDict),'F',PDFRawStream);
    if (!stream) throw Error('Die eingebetteten Journaldaten sind unvollständig.');
    const data=pdf.decodePDFRawStream(stream).decode();
    if (data.length>75_000_000) throw Error('Die eingebetteten Journaldaten sind zu gross.');
    return JSON.parse(new TextDecoder().decode(data));
  }
  return null;
}

function checkedSnapshot(snapshot) {
  if (!snapshot) return null;
  const {date,journal,media}=snapshot;
  if (snapshot.format!=='navolta-baujournal' || snapshot.project!=='Absteller Gebäude G'
      || snapshot.version!==1 || !validDate(date) || !journal || !media) throw Error('Dieses Journalformat wird nicht unterstützt.');
  const clean=emptyJournal();
  for (const key of ['leader','recorder','team','today','tomorrow','leaderInitials','leadInstaller']) {
    if (typeof journal[key]==='string') clean[key]=journal[key].slice(0,150_000);
  }
  for (const phase of ['morning','evening']) {
    for (const [key,value] of Object.entries(journal[phase] || {})) {
      if (/^\d+$/.test(key) && Number(key)<template[phase].length && ['Ja','Nein','N/A'].includes(value)) clean[phase][key]=value;
    }
  }
  if (Array.isArray(journal.measures)) {
    clean.measures=journal.measures.slice(0,500).filter(row=>row && typeof row==='object').map(row=>({
      description:typeof row.description==='string' ? row.description.slice(0,150_000) : '',
      owner:typeof row.owner==='string' ? row.owner.slice(0,160) : '',
      due:validDate(row.due) ? row.due : '',
      status:['Offen','In Arbeit','Erledigt'].includes(row.status) ? row.status : 'Offen'
    }));
  }
  const cleanMedia=emptyMedia();
  const matchesImage=(data,mime)=>typeof data==='string' && data.startsWith('data:image/'+mime+';base64,') &&
    /^[A-Za-z0-9+/=]+$/.test(data.slice(data.indexOf(',')+1));
  for (const role of ['leader','recorder']) {
    if (matchesImage(media.signatures?.[role],'png')) cleanMedia.signatures[role]=media.signatures[role];
  }
  if (Array.isArray(media.photos)) cleanMedia.photos=media.photos.filter(data=>matchesImage(data,'jpeg'));
  return {date,journal:clean,media:cleanMedia};
}

async function readOriginals(date) {
  const db=await openMediaDb();
  return new Promise((resolve,reject)=>{
    const store=db.transaction('journal-pdfs').objectStore('journal-pdfs');
    const request=date ? store.get(date) : store.getAllKeys();
    request.onsuccess=()=>resolve(request.result || []);
    request.onerror=()=>reject(request.error);
  });
}

async function storeOriginal(date, entry, media) {
  const db=await openMediaDb();
  return new Promise((resolve,reject)=>{
    const transaction=db.transaction(['journal-pdfs','journals'],'readwrite');
    const originals=transaction.objectStore('journal-pdfs');
    const request=originals.get(date);
    let added=false;
    request.onsuccess=()=>{
      const existing=request.result || [];
      if (existing.some(item=>item.hash===entry.hash)) return;
      originals.put([...existing,entry],date);
      if (media) {
        const mediaStore=transaction.objectStore('journals');
        const previous=mediaStore.get(date);
        previous.onsuccess=()=>{if (!previous.result) mediaStore.put(media,date);};
      }
      added=true;
    };
    transaction.oncomplete=()=>resolve(added);
    transaction.onabort=()=>reject(transaction.error);
  });
}

async function showOriginals(date) {
  const version=++listVersion;
  while (urls.length) URL.revokeObjectURL(urls.pop());
  list.replaceChildren();
  list.hidden=true;
  try {
    const items=await readOriginals(date);
    if (version!==listVersion) return;
    for (const item of items) {
      const file=new File([item.file],item.name,{type:'application/pdf'});
      const url=URL.createObjectURL(file);
      urls.push(url);
      const link=element('a',{href:url,download:item.name},item.name);
      const actions=element('div',{class:'contractor-actions'},pdfShareButton(file,message=>{status.textContent=message;}));
      list.append(element('li',{},link,actions));
    }
    list.hidden=!items.length;
  } catch {
    if (version===listVersion) status.textContent='Die lokal abgelegten Baujournal-PDFs konnten nicht geladen werden.';
  }
}

picker.addEventListener('change',async()=>{
  const file=picker.files[0];
  picker.value='';
  if (!file) return;
  const selectedDate=activeDate;
  picker.disabled=true;
  status.textContent='Baujournal-PDF wird eingelesen …';
  try {
    if (file.size>75_000_000) throw Error('Die PDF-Datei ist grösser als 75 MB.');
    const bytes=await file.arrayBuffer();
    const document=await window.PDFLib.PDFDocument.load(bytes);
    const reportTitle=document.getTitle() || '';
    const snapshot=checkedSnapshot(snapshotFrom(document,window.PDFLib));
    const identified=(/Baujournal.*Gebäude G.*?(\d{4}-\d{2}-\d{2})/i.exec(reportTitle)?.[1] ||
      /Baujournal_Gebaeude_G_(\d{4}-\d{2}-\d{2})/i.exec(file.name)?.[1]);
    const date=snapshot?.date || (validDate(identified) ? identified : selectedDate);
    if (!validDate(date)) throw Error('Wähle ein gültiges Journaldatum.');
    const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(value=>value.toString(16).padStart(2,'0')).join('');
    const restore=snapshot && !Object.hasOwn(journals,date);
    const added=await storeOriginal(date,{name:file.name,file,hash},restore ? snapshot.media : null);
    importedJournalDates.add(date);
    if (restore && added && !Object.hasOwn(journals,date)) {
      journals[date]=snapshot.journal;
      try {localStorage.setItem(storageKey,JSON.stringify(journals));}
      catch {storageAvailable=false;}
    }
    refreshSummary();
    if (!mediaBusy) loadJournal(date);
    status.textContent=!added ? 'Dieses PDF ist für '+dateLabel(date)+' bereits abgelegt.' :
      'PDF abgelegt für '+dateLabel(date)+'.'+(restore ? (storageAvailable ? ' Journalfelder wiederhergestellt.' : ' Journalfelder sind in dieser Sitzung verfügbar.') :
        snapshot ? ' Vorhandene Journalfelder wurden beibehalten.' : ' Das Original ist über das Journaldatum verfügbar.');
  } catch(error) {
    status.textContent='Baujournal konnte nicht eingelesen werden. '+error.message;
  } finally {
    picker.disabled=false;
  }
});

document.addEventListener('navolta-journal-opened',event=>{void showOriginals(event.detail);});
try {
  for (const date of await readOriginals()) if (validDate(date)) importedJournalDates.add(date);
  refreshSummary();
  await showOriginals(activeDate);
} catch {
  status.textContent='Der lokale Speicher für Baujournal-PDFs ist nicht verfügbar.';
}

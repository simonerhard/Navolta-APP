const storageKey = 'navolta-gebaeudeabsteller-g-journale-v1';
const statuses = ['Offen','In Arbeit','Erledigt'];
const answers = ['Ja','Nein','N/A'];
const views = {
  uebersicht: ['Tagesübersicht','Gebäudeabsteller G · Bauleitung Elektro'],
  morgen: ['Morgenbriefing','10 Minuten vor Arbeitsbeginn'],
  abend: ['Abendbriefing','10 Minuten vor Arbeitsende'],
  massnahmen: ['Massnahmen','Offene Punkte, Zuständigkeiten und Termine'],
  nachweise: ['Fotos & Unterschriften','Visierung und Fotodokumentation zum Tagesjournal'],
  zielkontrolle: ['Zielkontrolle E-Life','Tages- und Wochenziele für Unternehmer']
};
const emptyJournal = () => ({leader:'',recorder:'',team:'',today:'',tomorrow:'',leaderInitials:'',leadInstaller:'',morning:{},evening:{},measures:[]});
const $ = id => document.getElementById(id);
const dateInput = $('journal-date');
const dateFormatting = new Intl.DateTimeFormat('de-CH',{dateStyle:'full',timeZone:'Europe/Zurich'});
const dateLabel = value => dateFormatting.format(new Date(value+'T12:00:00Z'));
const localDay = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date());
let journals = {};
let storageAvailable = true;
try {
  journals = JSON.parse(localStorage.getItem(storageKey) || '{}');
} catch {
  storageAvailable = false;
}
const importedJournalDates = new Set();
let activeDate = localDay;
let journal;
let pdfVersion = 0;
let pendingPdf;
let pdfTimer;
let currentPdf;
let mediaReady = false;
let mediaBusy = false;
let journalMedia = emptyMedia();
let handlingPdf = false;

function element(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name,value] of Object.entries(props)) node.setAttribute(name,value);
  node.append(...children);
  return node;
}

function save() {
  journals[activeDate] = journal;
  try {
    if (!storageAvailable) throw new Error();
    localStorage.setItem(storageKey,JSON.stringify(journals));
    $('save-status').textContent = 'Lokal gespeichert';
  } catch {
    $('save-status').textContent = 'Lokale Speicherung fehlgeschlagen';
    $('action-status').textContent = 'Lokale Speicherung fehlgeschlagen. Sichere die Angaben als PDF.';
  }
  refreshSummary();
  showCreator();
  invalidatePdf();
}

function navigate() {
  const name = location.hash.slice(1);
  const selected = Object.hasOwn(views,name) ? name : 'zielkontrolle';
  for (const key of Object.keys(views)) $(key).hidden = key !== selected;
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#'+selected) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  const [title,description] = views[selected];
  $('view-title').textContent = title;
  $('view-description').textContent = description;
  const isContractorView = selected === 'zielkontrolle';
  document.querySelector('.date-box').hidden = isContractorView;
  document.querySelector('.actionbar').hidden = isContractorView;
  window.scrollTo(0,0);
}

function renderChecks(phase) {
  const rows = template[phase].map((question,index)=>{
    const id = phase+'-question-'+index;
    const row = element('div',{class:'check-row',role:'radiogroup','aria-labelledby':id},element('span',{id,class:'check-question'},question));
    const options = element('div',{class:'options'});
    for (const value of answers) {
      const input = element('input',{type:'radio',name:phase+'-'+index,value});
      input.checked = journal[phase][index] === value;
      input.addEventListener('change',()=>{
        journal[phase][index] = value;
        save();
      });
      options.append(element('label',{},input,element('span',{},value)));
    }
    row.append(options);
    return row;
  });
  $(phase+'-checks').replaceChildren(...rows);
}

function refreshSummary() {
  for (const phase of ['morning','evening']) {
    const completed = Object.values(journal[phase]).filter(value=>answers.includes(value)).length;
    $(phase+'-progress').textContent = completed+' von '+template[phase].length+' beantwortet';
    const progress = $(phase+'-bar');
    progress.value = completed;
    progress.max = template[phase].length;
  }
  const count = journal.measures.filter(measure=>measure.status !== 'Erledigt').length;
  $('measures-progress').textContent = count === 1 ? '1 Massnahme offen' : count+' Massnahmen offen';
  const list = $('history-list');
  const dates = [...new Set([...Object.keys(journals), ...importedJournalDates])].sort().reverse();
  if (!dates.length) {
    list.replaceChildren(element('p',{class:'empty'},'Hier erscheint jeder Tag, für den du einen Eintrag erfasst hast.'));
    return;
  }
  list.replaceChildren(...dates.map(date=>{
    const row = element('button',{type:'button',class:'history-entry'},element('span',{},dateLabel(date)),element('span',{},date===activeDate ? 'Geöffnet' : 'Öffnen'));
    row.addEventListener('click',()=>loadJournal(date));
    return row;
  }));
}

function renderMeasures() {
  const list = $('measures');
  if (!journal.measures.length) {
    list.replaceChildren(element('p',{class:'empty'},'Für diesen Tag sind noch keine Massnahmen erfasst.'));
    return;
  }
  const measures = journal.measures.map((measure,index)=>{
    const card = element('div',{class:'measure'});
    const description = element('textarea',{rows:2,placeholder:'Massnahme beschreiben'});
    const owner = element('input',{type:'text',maxlength:160});
    const due = element('input',{type:'date'});
    const status = element('select',{},...statuses.map(value=>element('option',{value},value)));
    for (const [key,field] of Object.entries({description,owner,due,status})) {
      field.value = measure[key];
      field.addEventListener('input',()=>{
        measure[key] = field.value;
        save();
      });
    }
    const remove = element('button',{type:'button',class:'remove'},'Massnahme entfernen');
    remove.addEventListener('click',()=>{
      if (measure.description.trim() && !window.confirm('Diese Massnahme entfernen?')) return;
      journal.measures.splice(index,1);
      save();
      renderMeasures();
      $('add-measure').focus();
    });
    card.append(element('div',{class:'fields'},element('label',{class:'measure-title'},'Massnahme / offener Punkt',description),element('label',{},'Verantwortlich',owner),element('label',{},'Termin',due),element('label',{},'Status',status)),remove);
    return card;
  });
  list.replaceChildren(...measures);
}

function showCreator() {
  const name = journal.recorder.trim();
  $('creator-name').textContent = name || 'Ersteller offen';
  $('creator-initials').textContent = name.split(/\s+/).slice(0,2).map(part=>Array.from(part)[0] || '').join('').toUpperCase() || '—';
}

function loadJournal(date) {
  if (mediaBusy) return;
  activeDate = date;
  const saved = journals[date];
  journal = {...emptyJournal(), ...(saved && {recorder:'Philippe Blum', ...saved})};
  dateInput.value = date;
  $('today-label').textContent = dateLabel(date);
  $('save-status').textContent = journals[date] ? 'Lokal gespeichert' : 'Neues Journal';
  $('action-status').textContent = 'PDF mit Morgenbriefing, Abendbriefing und Massnahmen';
  document.querySelectorAll('[data-field]').forEach(field => {field.value = journal[field.dataset.field];});
  renderChecks('morning');
  renderChecks('evening');
  renderMeasures();
  refreshSummary();
  showCreator();
  loadJournalMedia(date);
  invalidatePdf();
  document.dispatchEvent(new CustomEvent('navolta-journal-opened',{detail:date}));
}

function invalidatePdf() {
  pdfVersion++;
  pendingPdf = null;
  currentPdf = null;
  if (!handlingPdf && storageAvailable) $('action-status').textContent = 'PDF mit Morgenbriefing, Abendbriefing und Massnahmen';
  clearTimeout(pdfTimer);
  // Mobile Safari requires a share call within the original button gesture.
  // Prebuilding the file lets the handler open the share sheet immediately.
  if (mediaReady && !mediaBusy) pdfTimer = setTimeout(()=>preparePdf().catch(()=>{}),250);
}

function preparePdf() {
  if (currentPdf) return Promise.resolve(currentPdf);
  if (pendingPdf) return pendingPdf;
  const version = pdfVersion;
  pendingPdf = createJournalPdf(JSON.parse(JSON.stringify(journal)),activeDate,structuredClone(journalMedia))
    .then(file => {
      if (version === pdfVersion) currentPdf = file;
      return file;
    }).finally(()=>{
      if (version === pdfVersion) pendingPdf = null;
    });
  return pendingPdf;
}

function download(file) {
  const url = URL.createObjectURL(file);
  const link = element('a',{href:url,download:file.name});
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}

async function pdfAction(share) {
  if (handlingPdf) return;
  if (!mediaReady || mediaBusy) {
    $('action-status').textContent = 'Fotos und Unterschriften werden verarbeitet. Bitte warte kurz.';
    return;
  }
  handlingPdf = true;
  const version = pdfVersion;
  const status = $('action-status');
  try {
    const file = currentPdf || await preparePdf();
    if (version !== pdfVersion) {
      status.textContent = 'Das Journal wurde geändert. Bitte das PDF erneut erstellen.';
      return;
    }
    if (!share) {
      download(file);
      status.textContent = 'PDF erstellt';
      return;
    }
    const shareData = {files:[file]};
    if (navigator.canShare?.(shareData) && navigator.share) {
      if (navigator.userActivation && !navigator.userActivation.isActive) {
        status.textContent = 'PDF bereit. Tippe nochmals auf «Per WhatsApp teilen».';
        return;
      }
      try {
        await navigator.share(shareData);
        status.textContent = 'PDF an das Teilen-Menü übergeben';
        return;
      } catch (error) {
        if (error.name === 'AbortError') {
          status.textContent = 'Teilen abgebrochen';
          return;
        }
      }
    }
    download(file);
    status.textContent = 'PDF heruntergeladen und bereit für WhatsApp';
    $('share-dialog').showModal();
  } catch {
    status.textContent = 'PDF konnte nicht erstellt werden. Bitte versuche es erneut.';
  } finally {
    handlingPdf = false;
  }
}

$('morning-note').textContent = template.intro;
$('principle').textContent = template.principle;
$('responsibilities').textContent = template.responsibilities;
document.querySelectorAll('[data-field]').forEach(field=>{
  field.addEventListener('input',()=>{
    journal[field.dataset.field] = field.value;
    document.querySelectorAll('[data-field="'+field.dataset.field+'"]').forEach(peer=>{if (peer !== field) peer.value = field.value;});
    save();
  });
});
dateInput.addEventListener('change',()=>{
  if (dateInput.validity.valid && dateInput.value) loadJournal(dateInput.value);
  else dateInput.value = activeDate;
});
$('add-measure').addEventListener('click',()=>{
  journal.measures.push({description:'',owner:'',due:'',status:'Offen'});
  save();
  renderMeasures();
  $('measures').lastElementChild.querySelector('textarea').focus();
});
$('download').addEventListener('click',()=>pdfAction(false));
$('share').addEventListener('click',()=>pdfAction(true));
window.addEventListener('hashchange',navigate);
$('open-guide').addEventListener('click',()=>$('guide-dialog').showModal());
initMedia();
loadJournal(localDay);
navigate();

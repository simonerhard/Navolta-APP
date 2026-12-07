import {fillReport, findGoals} from './checklist-pdf.mjs';

const picker = document.getElementById('source-pdf');
const form = document.getElementById('checklist');
const goalsRegion = document.getElementById('goals');
const fileStatus = document.getElementById('file-status');
const saveStatus = document.getElementById('save-status');
const download = document.getElementById('download');
const submit = form.querySelector('button[type="submit"]');
const pdfLib = window.PDFLib;
let current;
let fontBytes;
let revision = 0;

function renderGoal(goal) {
  const group = document.createElement('fieldset');
  group.className = 'goal';
  const legend = document.createElement('legend');
  legend.textContent = goal.title;
  const options = document.createElement('div');
  options.className = 'goal-options';
  for (const [value, caption] of [['Erreicht','Erreicht'],['Nicht_erreicht','Nicht erreicht'],['','Offen']]) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = goal.name;
    input.value = value;
    input.checked = goal.selection === value;
    label.append(input,caption);
    options.append(label);
  }
  const label = document.createElement('label');
  label.htmlFor = goal.remarkName;
  label.textContent = 'Bemerkung';
  const note = document.createElement('textarea');
  note.name = note.id = goal.remarkName;
  note.maxLength = goal.limit;
  note.value = goal.comment;
  note.rows = 2;
  group.append(legend,options,label,note);
  return group;
}

function clearDownload() {
  if (!download.hidden) URL.revokeObjectURL(download.href);
  download.hidden = true;
  download.removeAttribute('href');
  saveStatus.textContent = '';
}

picker.addEventListener('change', async ()=>{
  const version = ++revision;
  const file = picker.files[0];
  current = null;
  form.hidden = true;
  goalsRegion.replaceChildren();
  clearDownload();
  fileStatus.textContent = '';
  if (!file) return;
  fileStatus.textContent = 'PDF wird gelesen …';
  try {
    const bytes = await file.arrayBuffer();
    const goals = findGoals(await pdfLib.PDFDocument.load(bytes), pdfLib);
    if (!goals.length) {
      if (version === revision) fileStatus.textContent = 'Das PDF enthält keine passende Navolta-Zielkontrolle.';
      return;
    }
    if (version !== revision) return;
    current = {bytes, goals, filename:file.name};
    goalsRegion.replaceChildren(...goals.map(renderGoal));
    form.hidden = false;
    fileStatus.textContent = file.name;
  } catch {
    if (version === revision) fileStatus.textContent = 'Das PDF konnte nicht geöffnet werden. Wähle ein gültiges PDF mit Navolta-Zielkontrolle.';
  }
});

form.addEventListener('input', ()=>{
  revision += 1;
  clearDownload();
});

form.addEventListener('submit', async event=>{
  event.preventDefault();
  if (!current) return;
  const {bytes, goals, filename} = current;
  const version = revision;
  const entries = new FormData(form);
  const updated = goals.map(goal=>({...goal, selection:entries.get(goal.name), comment:entries.get(goal.remarkName)}));
  submit.disabled = true;
  clearDownload();
  saveStatus.textContent = 'PDF wird erstellt …';
  try {
    if (updated.some(goal=>goal.comment) && !fontBytes) {
      const response = await fetch('vendor/DejaVuSans.ttf');
      if (!response.ok) throw new Error('Schrift nicht verfügbar');
      fontBytes = await response.arrayBuffer();
    }
    const filled = await fillReport(bytes,updated,fontBytes,pdfLib,window.fontkit);
    if (version !== revision) return;
    download.href = URL.createObjectURL(new Blob([filled], {type:'application/pdf'}));
    download.download = filename.replace(/(?:_ausgefuellt)?\.pdf$/i,'')+'_ausgefuellt.pdf';
    download.hidden = false;
    saveStatus.textContent = 'Das ausgefüllte PDF ist zum Download bereit.';
    download.focus();
  } catch (error) {
    if (version !== revision) return;
    saveStatus.textContent = error.field ? error.message : 'Das PDF konnte nicht erstellt werden. Die Eingaben sind weiterhin im Formular.';
    if (error.field) document.getElementById(error.field)?.focus();
  } finally {
    submit.disabled = false;
  }
});

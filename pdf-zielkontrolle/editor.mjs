import {pdfShareButton} from '../gebaeudeabsteller-g/share-pdf.mjs';
import {contractorFields, fillReport, findGoals} from './checklist-pdf.mjs?v=20261207-unternehmer';

const picker = document.getElementById('source-pdf');
const form = document.getElementById('checklist');
const goalsRegion = document.getElementById('goals');
const fileStatus = document.getElementById('file-status');
const saveStatus = document.getElementById('contractor-status');
const download = form.querySelector('[data-pdf-download]');
const shareArea = form.querySelector('[data-pdf-share]');
const contractorName = document.getElementById('contractor-name');
const contractorDate = document.getElementById('contractor-date');
const contractorCompany = document.getElementById('contractor-company');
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
  shareArea.replaceChildren();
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
    const documentPdf = await pdfLib.PDFDocument.load(bytes);
    const contractor = contractorFields(documentPdf,pdfLib);
    const goals = contractor ? findGoals(documentPdf,pdfLib) : [];
    if (!goals.length) {
      if (version === revision) fileStatus.textContent = 'Wähle das Unternehmer-PDF für ElektroLife Nordwestschweiz AG oder eLife Schaltanlagen AG.';
      return;
    }
    if (version !== revision) return;
    current = {bytes,goals,filename:file.name};
    contractorCompany.textContent = contractor.company;
    contractorName.value = contractor.name;
    contractorDate.value = /^\d{2}\.\d{2}\.\d{4}$/.test(contractor.date)
      ? contractor.date.split('.').reverse().join('-') : '';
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
  const name = contractorName.value.trim();
  if (!name) {
    saveStatus.textContent = 'Trage deinen Vor- und Nachnamen ein.';
    contractorName.focus();
    return;
  }
  const contractor = {name,date:contractorDate.value.split('-').reverse().join('.')};
  const entries = new FormData(form);
  const updated = goals.map(goal=>({...goal, selection:entries.get(goal.name), comment:entries.get(goal.remarkName)}));
  submit.disabled = true;
  clearDownload();
  saveStatus.textContent = 'PDF wird erstellt …';
  try {
    if (!fontBytes) {
      const response = await fetch(new URL('vendor/DejaVuSans.ttf',import.meta.url));
      if (!response.ok) throw new Error('Schrift nicht verfügbar');
      fontBytes = await response.arrayBuffer();
    }
    const filled = await fillReport(bytes,updated,fontBytes,pdfLib,window.fontkit,contractor);
    if (version !== revision) return;
    const file = new File([filled], filename.replace(/(?:_ausgefuellt)?\.pdf$/i,'')+'_ausgefuellt.pdf',{type:'application/pdf'});
    download.href = URL.createObjectURL(file);
    download.download = file.name;
    shareArea.replaceChildren(pdfShareButton(file,message=>{saveStatus.textContent=message;}));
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

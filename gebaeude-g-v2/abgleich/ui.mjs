import {pdfShareButton} from '../share-pdf.mjs';
import {csvRows, jsonRecords, makePlan, tableRecords} from './plan.mjs';
import {topwerkRecords} from './topwerk.mjs';
import {companies, companyTasks, periodTasks, reportPeriod, createContractorPdf} from './report.mjs?v=20261215-topwerk';
import {topwerkPdfPreview} from './preview.mjs?v=20261215-topwerk-vorschau';

const byId = id => document.getElementById(id);
const refresh = byId('sync-open');
const form = byId('sync-form');
const date = byId('sync-date');
const type = byId('sync-period');
const range = byId('sync-range');
const status = byId('sync-status');
const result = byId('sync-result');
const list = byId('sync-results');
const topwerkList = byId('topwerk-results');
const topwerkStatus = byId('topwerk-status');
const topwerkShareStatus = byId('topwerk-share-status');
const preview = topwerkPdfPreview();
const topwerk = {name:'Topwerk · NSHV-Ablauf und Taskliste', slug:'Topwerk'};
const morningSchedule = 'Morgenabgleich täglich um 06.00 Uhr (Schweizer Zeit).';
const storageKey = 'navolta.gebaeude-g.gantt.v1';
const feed = document.querySelector('meta[name=topwerk-feed]').content.trim();
const dayFormat = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Zurich'});
const stampFormat = new Intl.DateTimeFormat('de-CH', {
  timeZone:'Europe/Zurich', dateStyle:'short', timeStyle:'short'
});
let revision = 0;
let topwerkRevision = 0;
let logoRequest;

const today = () => dayFormat.format(new Date());
date.value = today();

function readSnapshots() {
  return JSON.parse(localStorage.getItem(storageKey) || '[]');
}

function fileLink(file, url, label, download = false) {
  const link = document.createElement('a');
  link.className = 'secondary';
  link.href = url;
  link.textContent = label;
  if (download) link.download = file.name;
  else {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  return link;
}

function openEditor(file) {
  const picker = byId('source-pdf');
  const transfer = new DataTransfer();
  transfer.items.add(file);
  picker.files = transfer.files;
  picker.dispatchEvent(new Event('change'));
  byId('pdf-editor').scrollIntoView({block:'start'});
}

function reportItem(company, tasks, period, bytes, isTopwerk = false) {
  const item = document.createElement('li');
  const title = document.createElement('strong');
  title.textContent = isTopwerk ? period.title : company.name;
  const count = document.createElement('span');
  count.className = 'report-count';
  const label = tasks.length===1 ? 'Aufgabe' : 'Aufgaben';
  count.textContent = tasks.length+' '+(isTopwerk ? '' : 'offene ')+label;
  item.append(title,count);
  const file = new File([bytes], 'GebaeudeG_'+company.slug+'_'+period.title+'_'+period.suffix+'.pdf',
    {type:'application/pdf'});
  const url = URL.createObjectURL(file);
  const actions = document.createElement('div');
  actions.className = 'contractor-actions';
  actions.dataset.reportUrl = url;
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'primary';
  edit.textContent = 'In App ausfüllen';
  edit.addEventListener('click', () => openEditor(file));
  actions.append(fileLink(file,url,'PDF öffnen'));
  if (!isTopwerk) actions.append(edit);
  actions.append(fileLink(file,url,'PDF herunterladen',true),
    pdfShareButton(file, message => {(isTopwerk ? topwerkShareStatus : result).textContent = message;}));
  item.append(actions);
  return item;
}

function clearReports(list) {
  for (const actions of list.querySelectorAll('[data-report-url]')) {
    URL.revokeObjectURL(actions.dataset.reportUrl);
  }
  list.replaceChildren();
  list.hidden = true;
}

function loadLogo() {
  logoRequest ??= fetch(new URL('../navolta.png',import.meta.url))
    .then(response => response.ok ? response.arrayBuffer() : null).catch(() => null);
  return logoRequest;
}

async function showTopwerk() {
  const version = ++topwerkRevision;
  preview.clear();
  clearReports(topwerkList);
  topwerkShareStatus.textContent = '';
  try {
    const day = date.value;
    const week = reportPeriod(day,true);
    const snapshot = readSnapshots().find(entry => Array.isArray(entry.topwerkTasks)
      && entry.from<=week.from && entry.to>=week.to);
    if (!snapshot) {
      topwerkStatus.textContent = morningSchedule+' Für die ausgewählte Woche liegt auf diesem Gerät noch kein vollständiger Topwerk-Abruf vor.';
      return;
    }
    const stamp = stampFormat.format(new Date(snapshot.at));
    topwerkStatus.textContent = 'Topwerk-Abruf: '+stamp+'. PDFs werden vorbereitet …';
    const logo = await loadLogo();
    const periods = [
      {...reportPeriod(day,false),title:'Tagestask'},
      {...week,title:'Wochentask',suffix:week.suffix+'_Stand_'+snapshot.day}
    ];
    const reports = await Promise.all(periods.map(async period => {
      const tasks = periodTasks(snapshot.topwerkTasks,period);
      const bytes = await createContractorPdf(window.PDFLib,topwerk,period,tasks,logo,'Quelle: Topwerk · Abruf '+stamp);
      return {period,tasks,bytes};
    }));
    if (version!==topwerkRevision) return;
    topwerkList.append(...reports.map(({period,tasks,bytes}) => reportItem(topwerk,tasks,period,bytes,true)));
    topwerkList.hidden = false;
    preview.show(reports);
    topwerkStatus.textContent = 'Topwerk-Abruf: '+stamp+
      (snapshot.day===today() ? '. ' : ' (früherer Stand). ')+morningSchedule;
  } catch (error) {
    if (version===topwerkRevision) topwerkStatus.textContent = 'Topwerk-PDFs konnten nicht erstellt werden. '+error.message;
  }
}

async function showReports(refreshMessage = '') {
  const version = ++revision;
  clearReports(list);
  result.textContent = '';
  try {
    const period = reportPeriod(date.value,type.value==='week');
    range.textContent = period.label;
    const snapshot = readSnapshots().find(entry => entry.from<=period.from && entry.to>=period.to);
    if (!snapshot) {
      status.textContent = refreshMessage || 'Für diesen Zeitraum liegt in diesem Browser noch kein Gantt-Abruf vor.';
      return;
    }
    status.textContent = 'Letzter Gantt-Abruf für diesen Zeitraum am '+stampFormat.format(new Date(snapshot.at))
      +(snapshot.day===today() ? '.' : ' · Abrufstand von einem früheren Tag.')
      +(refreshMessage ? ' '+refreshMessage : '');
    const matches = companies.map(company => ({company,tasks:companyTasks(snapshot.tasks,company,period)}));
    const withTasks = matches.filter(({tasks}) => tasks.length);
    if (!withTasks.length) {
      result.textContent = 'Im letzten Gantt-Abruf sind für diesen Zeitraum keine offenen Aufgaben der beiden Firmen erfasst.';
      return;
    }
    result.textContent = 'Unternehmer-PDFs werden erstellt …';
    const logo = await loadLogo();
    const source = 'Quelle: Topwerk-Gantt · Abruf '+stampFormat.format(new Date(snapshot.at));
    const exports = await Promise.all(withTasks.map(async ({company,tasks}) => ({
      company,tasks,bytes:await createContractorPdf(window.PDFLib,company,period,tasks,logo,source)
    })));
    if (revision!==version) return;
    list.append(...exports.map(({company,tasks,bytes}) => reportItem(company,tasks,period,bytes)));
    list.hidden = false;
    const missing = matches.filter(({tasks}) => !tasks.length).map(({company}) => company.name);
    result.textContent = missing.length ? 'Keine offenen Aufgaben für '+missing.join(' und ')+'.' : '';
  } catch (error) {
    if (revision===version) result.textContent = 'Die Berichte konnten nicht geladen werden. '+error.message;
  }
}

function saveSnapshot(records, at, {from,to}, excel1904, completeTopwerk = false) {
  const plan = makePlan(records,excel1904);
  if (plan.rejected.length) throw Error('Mindestens eine Aufgabe hat ungültige Termine.');
  const open = plan.tasks.filter(task => !/^(erledigt|abgeschlossen|done|completed|100\s*%)$/i.test(task.status.trim()));
  const tasks = companies.flatMap(company => companyTasks(open,company,{from,to})
    .map(task => ({...task,companies:[company.name]})));
  const saved = readSnapshots();
  if (saved.some(entry => entry.from===from && entry.at>at
      && (!completeTopwerk || Array.isArray(entry.topwerkTasks)))) return;
  const snapshots = saved.filter(entry => entry.from!==from
    || (Array.isArray(entry.topwerkTasks) && (!completeTopwerk || entry.at>at))).slice(0,25);
  const snapshot = {day:dayFormat.format(new Date(at)),from,to,at,tasks};
  if (completeTopwerk) snapshot.topwerkTasks = periodTasks(plan.tasks,{from,to});
  localStorage.setItem(storageKey,JSON.stringify([snapshot,...snapshots].sort((a,b)=>b.at.localeCompare(a.at))));
}

async function refreshReports() {
  if (!feed) {
    await showReports('Der Abruf erfolgt über den geplanten Topwerk-Abgleich.');
    return;
  }
  refresh.disabled = true;
  try {
    const endpoint = new URL(feed,location.href);
    if (endpoint.protocol!=='https:' || endpoint.username || endpoint.password) throw Error();
    const week = reportPeriod(date.value,true);
    endpoint.searchParams.set('from',week.from);
    endpoint.searchParams.set('to',week.to);
    const response = await fetch(endpoint,{
      credentials:'include', cache:'no-store', redirect:'error',
      signal:AbortSignal.timeout(10000), headers:{Accept:'application/json'}
    });
    if (!response.ok) throw Error();
    const snapshot = await response.json();
    if (snapshot.complete!==true || snapshot.from!==week.from || snapshot.to!==week.to ||
        !Array.isArray(snapshot.tasks) || !Number.isFinite(Date.parse(snapshot.fetchedAt))) throw Error();
    saveSnapshot(jsonRecords(snapshot.tasks),new Date(snapshot.fetchedAt).toISOString(),week);
    await showReports();
  } catch {
    await showReports('Topwerk-Abruf fehlgeschlagen. Ein vorhandener Abrufstand bleibt sichtbar.');
  } finally {
    refresh.disabled = false;
  }
}

const runner = new URLSearchParams(location.search).get('topwerk-sync')==='1';
if (runner) {
  byId('sync-runner').hidden = false;
  byId('sync-import').addEventListener('click', async () => {
    const paste = byId('sync-paste');
    try {
      const rows = csvRows(paste.value.trim());
      const source = topwerkRecords(rows) ?? {records:tableRecords(rows)};
      saveSnapshot(source.records,new Date().toISOString(),reportPeriod(date.value,true),source.excel1904,
        byId('sync-complete-topwerk').checked);
      paste.value = '';
      byId('sync-complete-topwerk').checked = false;
      await Promise.all([showReports(),showTopwerk()]);
    } catch (error) {
      status.textContent = 'Gantt-Abruf konnte nicht gespeichert werden. '+error.message;
    }
  });
}

form.addEventListener('submit', event => event.preventDefault());
refresh.addEventListener('click', refreshReports);
type.addEventListener('change', () => showReports());
date.addEventListener('change', () => {
  showTopwerk();
  if (feed) refreshReports();
  else showReports();
});
window.addEventListener('storage', event => {
  if (event.key===storageKey) {
    showTopwerk();
    showReports();
  }
});
showTopwerk();
if (feed) refreshReports();
else showReports();

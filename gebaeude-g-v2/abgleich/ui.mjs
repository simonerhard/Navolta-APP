import {pdfShareButton} from '../share-pdf.mjs';
import {csvRows, jsonRecords, makePlan, tableRecords} from './plan.mjs';
import {topwerkRecords} from './topwerk.mjs';
import {companies, companyTasks, reportPeriod, createContractorPdf} from './report.mjs';

const byId = id => document.getElementById(id);
const refresh = byId('sync-open');
const form = byId('sync-form');
const date = byId('sync-date');
const type = byId('sync-period');
const range = byId('sync-range');
const status = byId('sync-status');
const result = byId('sync-result');
const list = byId('sync-results');
const storageKey = 'navolta.gebaeude-g.gantt.v1';
const feed = document.querySelector('meta[name=topwerk-feed]').content.trim();
const dayFormat = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Zurich'});
const stampFormat = new Intl.DateTimeFormat('de-CH', {
  timeZone:'Europe/Zurich', dateStyle:'short', timeStyle:'short'
});
let revision = 0;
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

function reportItem(company, tasks, period, bytes) {
  const item = document.createElement('li');
  const title = document.createElement('strong');
  title.textContent = company.name;
  const count = document.createElement('span');
  count.className = 'report-count';
  count.textContent = tasks.length+' '+(tasks.length===1 ? 'offene Aufgabe' : 'offene Aufgaben');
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
  actions.append(fileLink(file,url,'PDF öffnen'), edit, fileLink(file,url,'PDF herunterladen',true),
    pdfShareButton(file, message => {result.textContent = message;}));
  item.append(actions);
  return item;
}

async function showReports(refreshMessage = '') {
  const version = ++revision;
  for (const actions of list.querySelectorAll('[data-report-url]')) {
    URL.revokeObjectURL(actions.dataset.reportUrl);
  }
  list.replaceChildren();
  list.hidden = true;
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
    if (!logoRequest) {
      logoRequest = fetch(new URL('../navolta.png',import.meta.url))
        .then(response => response.ok ? response.arrayBuffer() : null).catch(() => null);
    }
    result.textContent = 'Unternehmer-PDFs werden erstellt …';
    const logo = await logoRequest;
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

function saveSnapshot(records, at, {from,to}, excel1904) {
  const plan = makePlan(records,excel1904);
  if (plan.rejected.length) throw Error('Mindestens eine Aufgabe hat ungültige Termine.');
  const open = plan.tasks.filter(task => !/^(erledigt|abgeschlossen|done|completed|100\s*%)$/i.test(task.status.trim()));
  const tasks = companies.flatMap(company => companyTasks(open,company,{from,to})
    .map(task => ({...task,companies:[company.name]})));
  const saved = readSnapshots();
  if (saved.some(entry => entry.from===from && entry.at>at)) return;
  const snapshots = saved.filter(entry => entry.from!==from).slice(0,25);
  localStorage.setItem(storageKey,JSON.stringify([{day:dayFormat.format(new Date(at)),from,to,at,tasks},...snapshots]));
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
      saveSnapshot(source.records,new Date().toISOString(),reportPeriod(date.value,true),source.excel1904);
      paste.value = '';
      await showReports();
    } catch (error) {
      status.textContent = 'Gantt-Abruf konnte nicht gespeichert werden. '+error.message;
    }
  });
}

form.addEventListener('submit', event => event.preventDefault());
refresh.addEventListener('click', refreshReports);
type.addEventListener('change', () => showReports());
date.addEventListener('change', () => feed ? refreshReports() : showReports());
window.addEventListener('storage', event => {
  if (event.key===storageKey) showReports();
});
if (feed) refreshReports();
else showReports();

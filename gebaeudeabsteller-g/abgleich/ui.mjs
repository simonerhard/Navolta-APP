import {pdfShareButton} from '../share-pdf.mjs';
import {csvRows,makePlan,tableRecords} from './plan.mjs';
import {clipboardTopwerk,topwerkRecords} from './topwerk.mjs';
import {xlsxRecords} from './xlsx.mjs';
import {companies,companyTasks,reportPeriod,createContractorPdf} from './report.mjs';

const byId=id=>document.getElementById(id);
const open=byId('sync-open'), form=byId('sync-form'), date=byId('sync-date');
const type=byId('sync-period'), range=byId('sync-range'), paste=byId('sync-paste');
const picker=byId('sync-file'), reset=byId('sync-reset'), create=byId('sync-create');
const status=byId('sync-status'), result=byId('sync-result'), list=byId('sync-results');
const sources=new Map();
let revision=0, busy=false, importing=false;

date.value=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date());

function wipeResults() {
  revision++;
  for (const link of list.querySelectorAll('a')) URL.revokeObjectURL(link.href);
  list.replaceChildren();
  list.hidden=true;
  result.textContent='';
}

function updateButtons() {
  create.disabled=busy || importing || !sources.size;
  reset.hidden=!sources.size;
}

function selectedPeriod() {
  return reportPeriod(date.value,type.value==='week');
}

function showRange() {
  try {range.textContent=selectedPeriod().label;}
  catch {range.textContent='Wähle ein Datum für den Bericht.';}
}

function storeSource(source, label) {
  const plan=makePlan(source.records, source.excel1904);
  if (!plan.tasks.length) throw Error('Der Import enthält keine gültigen, terminierten Aufgaben.');
  wipeResults();
  sources.set(source.kind,{label,plan});
  const summary=[...sources.values()].map(({label,plan})=>label+' ('+plan.tasks.length+' terminiert)').join(' · ');
  const rejected=[...sources.values()].reduce((count,{plan})=>count+plan.rejected.length,0);
  status.textContent='Übernommen: '+summary+(rejected ? ' · '+rejected+' ungültige Zeile(n) übersprungen.' : '.');
  paste.value='';
  updateButtons();
}

function parseText(value) {
  // Kopierter Seiteninhalt kann vor der Kopfzeile Navigations- oder Titelzeilen enthalten.
  const lines=value.split(/\r?\n/);
  const heading=lines.findIndex(line=>/phase\s*\/\s*task|termin\s*\(hin|\b(?:aufgabe|vorgang|task)\b/i.test(line) && /[;\t,]/.test(line));
  const rows=csvRows(lines.slice(Math.max(0,heading)).join('\n'));
  return topwerkRecords(rows) ?? {kind:'Datei',records:tableRecords(rows)};
}

function importText(html='') {
  try {
    const source=(html && clipboardTopwerk(html)) || parseText(paste.value);
    storeSource(source,source.source || 'Aufgabentabelle');
  } catch(error) {
    status.textContent='Tabelle konnte nicht übernommen werden. '+error.message;
  }
}

open.addEventListener('click',()=>{
  form.hidden=!form.hidden;
  open.setAttribute('aria-expanded',String(!form.hidden));
  if (!form.hidden) type.focus();
});
type.addEventListener('change',()=>{wipeResults();showRange();});
date.addEventListener('change',()=>{wipeResults();showRange();});
byId('sync-import').addEventListener('click',()=>importText());
paste.addEventListener('paste',event=>{
  const html=event.clipboardData?.getData('text/html') || '';
  if (!html) return;
  const decoded=clipboardTopwerk(html);
  if (!decoded) return;
  event.preventDefault();
  try {storeSource(decoded,decoded.source);}
  catch(error) {status.textContent=error.message;}
});
picker.addEventListener('change',async()=>{
  const file=picker.files[0];
  if (!file) return;
  importing=true;
  picker.disabled=true;
  wipeResults();
  updateButtons();
  try {
    const source=/\.xlsx$/i.test(file.name) ? await xlsxRecords(file) : parseText(await file.text());
    storeSource(source,file.name);
  } catch(error) {
    status.textContent='Datei konnte nicht übernommen werden. '+error.message;
  } finally {
    importing=false;
    picker.disabled=false;
    picker.value='';
    updateButtons();
  }
});
reset.addEventListener('click',()=>{
  sources.clear();
  wipeResults();
  paste.value='';
  status.textContent='Übernommene Daten verworfen.';
  updateButtons();
});

form.addEventListener('submit',async event=>{
  event.preventDefault();
  if (busy || importing || !sources.size) return;
  wipeResults();
  const version=revision;
  busy=true;
  updateButtons();
  try {
    const period=selectedPeriod();
    const all=[...sources.values()].flatMap(({plan})=>plan.tasks);
    const matches=companies.map(company=>({company,tasks:companyTasks(all,company,period)}));
    const withTasks=matches.filter(match=>match.tasks.length);
    if (!withTasks.length) {
      result.textContent='Für diesen Zeitraum wurden in den übernommenen Daten keine E-Life-Aufgaben gefunden.';
      return;
    }
    result.textContent='Unternehmer-PDFs werden erstellt …';
    const logo=await fetch(new URL('../navolta.png',import.meta.url))
      .then(response=>response.ok ? response.arrayBuffer() : null).catch(()=>null);
    const source='Quelle: übernommene Planungsdaten '+[...sources.keys()].map(kind=>kind==='Datei' ? 'Datei/Tabelle' : kind).join(' + ');
    const exports=await Promise.all(withTasks.map(async({company,tasks})=>({
      company,tasks,bytes:await createContractorPdf(window.PDFLib,company,period,tasks,logo,source)
    })));
    if (revision!==version) return;
    for (const {company,tasks,bytes} of exports) {
      const item=document.createElement('li');
      const link=document.createElement('a');
      const file=new File([bytes],'GebaeudeG_'+company.slug+'_'+period.title+'_'+period.suffix+'.pdf',{type:'application/pdf'});
      link.href=URL.createObjectURL(file);
      link.download=file.name;
      link.textContent=company.name+' · PDF herunterladen';
      item.append(link,' ('+tasks.length+' '+(tasks.length===1?'Aufgabe':'Aufgaben')+')');
      const actions=document.createElement('div');
      actions.className='contractor-actions';
      actions.append(pdfShareButton(file,message=>{result.textContent=message;}));
      item.append(actions);
      list.append(item);
    }
    const missing=matches.filter(({tasks})=>!tasks.length).map(({company})=>company.name);
    result.textContent=exports.length+' '+(exports.length===1?'PDF steht':'PDFs stehen')+' bereit.'
      +(missing.length ? ' Keine Aufgabe in den übernommenen Daten für '+missing.join(', ')+'.' : '');
    list.hidden=false;
  } catch(error) {
    if (revision===version) result.textContent='PDF-Erstellung fehlgeschlagen. '+error.message;
  } finally {
    busy=false;
    updateButtons();
  }
});
showRange();

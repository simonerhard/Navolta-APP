import { makeReport } from './report.js';
import {
  zone as tz, dayMS, iso, today, clock, dayNumber, dayISO, short, timeNumber, timeText, dateLabel,
  plannerSchedule, scheduleChanges, isPastDue as isLate, hourSlot
} from './schedule.js';

const $ = id => document.getElementById(id);
const config = window.NAVOLTA_CONFIG;
const demo = config.mode === 'demo';
const launchPlan = new URLSearchParams(location.hash.slice(1)).get('plan');
if(launchPlan) sessionStorage.setItem('navolta-launch-plan',launchPlan);
const labels = {0:'Offen',50:'In Arbeit',100:'Erledigt'};
const palette = [
  ['', 'Ohne Farbe', '#536d62'], ['category1', 'Rosa', '#a63876'],
  ['category2', 'Rot', '#ac3a34'], ['category3', 'Gelb', '#806203'],
  ['category4', 'Grün', '#267047'], ['category5', 'Blau', '#225ca6'],
  ['category6', 'Violett', '#744aa5']
];
const people = {simon:'Simon',fitim:'Fitim'};
const statusOf = value => value === 100 ? 100 : value > 0 ? 50 : 0;
const color = task => palette.find(entry => entry[0] === task.colour)?.[2] || palette[0][2];
const ownerLabel = task => task.owners.map(key => people[key] || 'Weitere Person').join(', ') || 'Nicht zugeteilt';
const graphBase = 'https://graph.microsoft.com/v1.0';
let tasks = [];
let synced = null;
let tab = 'board';
let focusDay = today();
let renderedPeriod;
let account;
let msal;
let defaultBucket;
let editTask;
let installPrompt;
let loading = false;
let saving = false;
let pushContext;
let pushKeyRequest;
const notificationDate = new Intl.DateTimeFormat('de-CH',{dateStyle:'short',timeStyle:'short',timeZone:tz});

function el(tag, value, className) {
  const node = document.createElement(tag);
  if (value != null) node.textContent = value;
  if (className) node.className = className;
  return node;
}
function msg(text, ok = false) {
  $('notice').hidden = !text;
  $('notice').textContent = text;
  $('notice').toggleAttribute('data-ok', ok);
}
function action(text, click, className) {
  const btn = el('button',text,className);
  btn.type = 'button';
  btn.addEventListener('click',click);
  return btn;
}
function sample() {
  const d = offset => dayISO(dayNumber(today()) + offset);
  return [
    ['Pendenzen für den GL-Termin vorbereiten',0,'simon',-2,3,'category5'],
    ['Liefertermine mit Projektleitung abgleichen',50,'fitim',-2,8,'category6'],
    ['Rapporte zur Freigabe prüfen',0,'fitim',0,5,'category3'],
    ['Wochenplanung Elektro aktualisieren',50,'simon',-6,-1,'category2'],
    ['Unterlagen im Projektordner ablegen',100,'simon',-5,-1,'category4'],
    ['Nächsten Koordinationstermin festlegen',0,'',null,null,'category1']
  ].map(([title,status,owner,start,due,colour],i)=>({id:'example-'+i,title,status,owners:owner?[owner]:[],start:start==null?'':d(start),due:due==null?'':d(due),colour,completed:status===100?d(-1):''}));
}
function readDemo() {
  try { return JSON.parse(localStorage.getItem('navolta-demo-v1')) || sample(); }
  catch { return sample(); }
}
function shown() {
  const query = $('search').value.trim().toLocaleLowerCase('de-CH');
  const owner = $('owner').value;
  const label = $('colour').value;
  return tasks.filter(task => task.title.toLocaleLowerCase('de-CH').includes(query) &&
    (!owner || (owner === 'none' ? !task.owners.length : task.owners.includes(owner))) &&
    (!label || task.colour === label));
}
function allCounts(list) {
  return [list.filter(t=>t.status===0).length,list.filter(t=>t.status===50).length,list.filter(t=>t.status===100).length,list.filter(t=>isLate(t)).length];
}
function render() {
  const list = shown();
  const counts = allCounts(list);
  $('metrics').replaceChildren(...['Offen','In Arbeit','Erledigt','Überfällig'].map((label,i)=>{
    const card=el('div',null,'metric');
    card.append(el('b',counts[i]),el('span',label));
    return card;
  }));
  $('heading').textContent = {board:'Aufgabenübersicht',gantt:'Gantt-Zeitplan',report:'GL-Bericht'}[tab];
  $('mode').textContent = demo ? 'Vorschau · Beispieldaten auf diesem Gerät' : synced ?
    'Microsoft Planner · Datenstand '+synced.toLocaleTimeString('de-CH',{timeZone:tz,hour:'2-digit',minute:'2-digit'}) :
    'Microsoft Planner · '+(account?'Verbindung wird geprüft':'Bitte anmelden');
  $('new').disabled = !demo && !defaultBucket;
  $('refresh').hidden = demo || !account;
  $('archive').hidden = demo || !synced || !config.folderId;
  $('quickSignIn').hidden = demo || Boolean(account) || !msal;
  $('download').disabled = !demo && !synced;
  for (const name of ['board','gantt','report']) $(name).hidden = name!==tab;
  for (const button of document.querySelectorAll('[data-tab]')) button.dataset.tab===tab ? button.setAttribute('aria-current','page') : button.removeAttribute('aria-current');
  if (tab === 'board') renderBoard(list);
  if (tab === 'gantt') renderGantt(list);
  if (tab === 'report') renderReport(list);
}
function renderBoard(list) {
  $('board').replaceChildren(...Object.keys(labels).map(key=>{
    const items=list.filter(t=>t.status===Number(key));
    const column=el('section',null,'column');
    const heading=el('h2',labels[key]);
    heading.append(el('span',items.length,'count'));
    column.append(heading);
    if (!items.length) column.append(el('p','Keine Aufgaben','empty'));
    for (const task of items) {
      const card=el('article',null,'task');
      card.style.setProperty('--task-colour',color(task));
      const open=action(task.title,()=>openEditor(task),'open');
      const meta=el('span',null,'meta');
      meta.append(el('span',ownerLabel(task)));
      if(task.startTime) meta.append(el('span','Start '+dateLabel(task.start,task.startTime)));
      if(task.due) meta.append(el('span','Fällig '+dateLabel(task.due,task.dueTime),isLate(task)?'late':''));
      open.append(meta);
      card.append(open);
      if (task.status<100) {
        const complete=action('✓',()=>runBusy(complete,()=>persist({...task,status:100},task)),'done');
        complete.setAttribute('aria-label', task.title+' abschliessen');
        card.append(complete);
      }
      column.append(card);
    }
    return column;
  }));
}
function period() {
  const anchor=new Date(dayNumber(focusDay)*dayMS);
  const y=anchor.getUTCFullYear(), m=anchor.getUTCMonth();
  const scale=$('scale').value;
  if (scale==='day') {
    const day=dayNumber(focusDay);
    return {start:day,end:day,shift:n=>dayISO(day+n),width:56,hourly:true};
  }
  if (scale==='week') {
    const start=dayNumber(focusDay)-(anchor.getUTCDay()+6)%7;
    return {start,end:start+6,shift:n=>dayISO(start+n*7),width:54};
  }
  const length=scale==='quarter'?3:1;
  const base=length===3?m-m%3:m;
  return {start:Date.UTC(y,base,1)/dayMS,end:Date.UTC(y,base+length,1)/dayMS-1,
    shift:n=>dayISO(Date.UTC(y,base+n*length,1)/dayMS),width:length===3?21:32};
}
function renderGantt(list) {
  const {start,end,width,hourly}=period();
  const current=dayNumber(today());
  const columns=hourly?24:end-start+1;
  const minute=timeNumber(clock(Date.now()));
  const dateFmt=new Intl.DateTimeFormat('de-CH',{timeZone:'UTC',day:'numeric',month:'numeric'});
  const dated=list.filter(t=>t.start||t.due);
  const rows=dated.map(t=>({task:t,from:dayNumber(t.start||t.due),to:dayNumber(t.due||t.start)}))
    .filter(t=>t.to>=start&&t.from<=end&&(!hourly||t.from===start||t.to>start||t.task.dueTime!=='00:00'))
    .sort((a,b)=>a.from-b.from ||
      timeNumber((a.task.start?a.task.startTime:a.task.dueTime)||'00:00')-
      timeNumber((b.task.start?b.task.startTime:b.task.dueTime)||'00:00') || a.to-b.to);
  $('range').textContent=hourly?short(focusDay)+' · Schweizer Zeit':short(dayISO(start))+' – '+short(dayISO(end));
  $('undated').textContent=list.length-dated.length+' Aufgaben ohne Termin · '+(dated.length-rows.length)+' ausserhalb des Zeitraums';
  const grid=el('div',null,hourly?'g-grid g-hour-grid':'g-grid');
  grid.style.setProperty('--days',columns);
  grid.style.setProperty('--cell',width+'px');
  function place(node,row,col,until) {
    node.style.gridRow=row;
    node.style.gridColumn=until ? col+' / '+until : col;
    grid.append(node);
  }
  place(el('strong','Aufgabe','g-name g-head'),1,1);
  for(let column=0;column<columns;column++) {
    const day=start+column;
    const now=hourly?current===start&&column===Math.floor(minute/60):day===current;
    const label=el('div',hourly?null:now?'Heute':dateFmt.format(day*dayMS),'g-date g-head'+(now?' now':''));
    if(hourly) {
      const slot=hourSlot(focusDay,column);
      const time=timeText(column*60);
      const button=action(time,()=>openEditor(null,slot),'g-add-hour');
      button.disabled=!slot||$('new').disabled;
      button.setAttribute('aria-label','Aufgabe am '+short(focusDay)+' um '+time+' erstellen');
      if(!slot) button.title='Diese Stunde entfällt wegen der Zeitumstellung.';
      label.append(button);
    } else if(now) {
      label.title=short(today());
    }
    place(label,1,column+2);
  }
  if (!rows.length) place(el('p','Keine Aufgaben im Zeitraum','g-name'),2,1);
  rows.forEach(({task,from,to},i)=>{
    const row=i+2;
    const name=el('div',null,'g-name');
    name.append(action(task.title,()=>openEditor(task)));
    place(name,row,1);
    for(let column=0;column<columns;column++) {
      const wd=new Date((hourly?start:start+column)*dayMS).getUTCDay();
      place(el('div',null,'g-cell'+(task.status===100?' complete':wd===0||wd===6?' weekend':'')),row,column+2);
    }
    const bar=action(ownerLabel(task),()=>openEditor(task),'bar');
    bar.style.setProperty('--task-colour',color(task));
    bar.title=task.title+' · '+[dateLabel(task.start,task.startTime),dateLabel(task.due,task.dueTime)].filter(label=>label!=='–').join(' – ');
    bar.setAttribute('aria-label',bar.title);
    if(hourly) {
      const startTime=task.startTime||(!task.start?task.dueTime:'');
      const dueTime=task.dueTime||(!task.due?task.startTime:'');
      const first=from===start&&startTime?timeNumber(startTime):0;
      const last=to===start&&dueTime?timeNumber(dueTime):1440;
      const caption=[from===start?startTime:'',to===start?dueTime:''].filter(Boolean);
      if(caption.length) bar.textContent=[...new Set(caption)].join('–')+' · '+ownerLabel(task);
      const track=el('div',null,'g-hour-track');
      const span=Math.max(10,last-first);
      bar.style.left=Math.min(first,1440-span)/14.4+'%';
      bar.style.width=span/14.4+'%';
      track.append(bar);
      place(track,row,2,'-1');
    } else {
      place(bar,row,Math.max(from,start)-start+2,Math.min(to,end)-start+3);
    }
  });
  if(current>=start&&current<=end) {
    const line=el('div',null,hourly?'g-current g-hour-current':'g-current');
    line.style.gridRow='2 / '+(Math.max(rows.length,1)+2);
    line.style.gridColumn=hourly?'2 / -1':current-start+2;
    if(hourly) {
      line.style.setProperty('--now',minute/14.4+'%');
      line.setAttribute('aria-label','Aktuelle Uhrzeit '+clock(Date.now()));
    }
    grid.append(line);
  }
  const timeline=$('timeline');
  const key=$('scale').value+':'+start;
  const scrollLeft=renderedPeriod===key?timeline.scrollLeft:hourly?Math.max(0,(current===start?Math.floor(minute/60):7)-1)*width:0;
  timeline.replaceChildren(grid);
  timeline.scrollLeft=scrollLeft;
  renderedPeriod=key;
}
function reportRows(list) {
  return [...list].sort((a,b)=>Number(Boolean(isLate(b)))-Number(Boolean(isLate(a))) ||
    a.status-b.status || (a.due||'9999').localeCompare(b.due||'9999') ||
    (a.dueTime||'24:00').localeCompare(b.dueTime||'24:00') || a.title.localeCompare(b.title,'de-CH'))
    .map(t=>[t.title,ownerLabel(t),labels[t.status]+(isLate(t)?' · überfällig':''),dateLabel(t.due,t.dueTime),short(t.completed)]);
}
function renderReport(list) {
  const table=el('table');
  const head=table.createTHead().insertRow();
  for (const label of ['Aufgabe','Zuständig','Status','Fällig','Abschluss']) head.append(el('th',label));
  const body=table.createTBody();
  for (const row of reportRows(list)) {
    const tr=body.insertRow();
    for (const val of row) tr.append(el('td',val));
  }
  $('reportBody').replaceChildren(list.length ? table : el('p','Keine Aufgaben für den gewählten Filter','empty'));
}
function openEditor(task,slot) {
  editTask=task;
  const f=$('taskForm').elements;
  const schedule=task||slot||(tab==='gantt'&&$('scale').value==='day'?{start:focusDay,due:focusDay}:{});
  $('editTitle').textContent=task?'Aufgabe bearbeiten':'Neue Aufgabe';
  for(const key of ['title','status','colour']) f[key].value=task?.[key]??(key==='status'?0:'');
  for(const key of ['start','startTime','due','dueTime']) f[key].value=schedule[key]??'';
  for(const key of Object.keys(people)) f[key].checked=task?.owners.includes(key)??false;
  $('formError').hidden=true;
  $('editor').showModal();
}
async function graph(path, options={}, scopes=['Tasks.ReadWrite']) {
  const token=await msal.acquireTokenSilent({account,scopes}).catch(error=>{
    if(scopes.includes('Files.ReadWrite.All')&&error instanceof window.msal.InteractionRequiredAuthError) {
      return msal.acquireTokenPopup({account,scopes});
    }
    throw error;
  });
  const url=new URL(path.startsWith('https://')?path:graphBase+path);
  if(url.origin!=='https://graph.microsoft.com') throw new Error('Ungültiger Microsoft-Link.');
  const response=await fetch(url,{...options,headers:{Authorization:'Bearer '+token.accessToken,...options.headers}});
  if(!response.ok) {
    const error=new Error(response.status===412?'Die Aufgabe wurde gleichzeitig geändert. Bitte neu öffnen.':
      response.status===403?'Microsoft verweigert den Zugriff. Gruppenmitgliedschaft und App-Freigabe prüfen.':
      'Microsoft Graph meldet HTTP '+response.status+'.');
    error.status=response.status;
    throw error;
  }
  return response.status===204 ? null : response.json();
}
async function allGraph(path, scopes) {
  const list=[];
  while(path) {
    const page=await graph(path,{},scopes);
    list.push(...page.value);
    path=page['@odata.nextLink'];
  }
  return list;
}
const graphPath = () => '/planner/plans/'+encodeURIComponent(config.planId);
const taskPath = id => '/planner/tasks/'+encodeURIComponent(id);
function fromGraph(t) {
  const start=plannerSchedule(t.startDateTime,'start');
  const due=plannerSchedule(t.dueDateTime,'due');
  return {id:t.id,title:t.title,status:statusOf(t.percentComplete),start:start.day,startTime:start.time,
    due:due.day,dueTime:due.time,completed:t.completedDateTime?iso(t.completedDateTime):'',
    colour:palette.find(([key])=>t.appliedCategories?.[key])?.[0]||'',
    owners:Object.keys(t.assignments||{}).map(id=>Object.keys(people).find(key=>config.users[key]===id)||id), raw:t};
}
async function sync() {
  if(!account||loading||saving) return;
  loading=true;
  try {
    const buckets=await allGraph(graphPath()+'/buckets');
    const selected=buckets.find(bucket=>bucket.id===config.bucketId)||(!config.bucketId?buckets[0]:null);
    const list=await allGraph(graphPath()+'/tasks');
    defaultBucket=selected?.id;
    tasks=list.map(fromGraph);
    synced=new Date();
    if(!selected) msg('Für neue Aufgaben braucht der Plan mindestens einen gültigen Bucket.');
    render();
  } finally { loading=false; }
}
async function persist(task, previous) {
  if(saving) throw new Error('Eine Änderung wird bereits gespeichert.');
  const schedule=scheduleChanges(task,previous);
  if(demo) {
    const updated={...task,id:task.id||crypto.randomUUID(),completed:task.status===100?(previous?.completed||today()):''};
    const next=previous?tasks.map(t=>t.id===previous.id?updated:t):[...tasks,updated];
    localStorage.setItem('navolta-demo-v1',JSON.stringify(next));
    tasks=next;
    render();
    return;
  }
  if(!account||(!previous&&!defaultBucket)) throw new Error('Bitte zuerst Microsoft Planner verbinden.');
  let created=false;
  let completionId;
  saving=true;
  try {
    const base=previous?.raw;
    const changes={...schedule};
    if(!base || previous.title!==task.title) changes.title=task.title;
    const assignments={};
    for(const key of Object.keys(people)) {
      const id=config.users[key];
      if(task.owners.includes(key) && !base?.assignments?.[id]) assignments[id]={'@odata.type':'#microsoft.graph.plannerAssignment',orderHint:' !'};
      if(!task.owners.includes(key) && base?.assignments?.[id]) assignments[id]=null;
    }
    if(Object.keys(assignments).length) changes.assignments=assignments;
    if((previous?.colour||'')!==task.colour) {
      const categories={...(base?.appliedCategories||{})};
      for(const [key] of palette) if(key&&categories[key]) categories[key]=false;
      if(task.colour) categories[task.colour]=true;
      changes.appliedCategories=categories;
    }
    if(previous) {
      if(previous.status!==task.status) changes.percentComplete=task.status;
      if(Object.keys(changes).length) await writeTask(taskPath(task.id),'PATCH',changes,base['@odata.etag']);
      if(changes.percentComplete===100) completionId=task.id;
    } else {
      const result=await writeTask('/planner/tasks','POST',{planId:config.planId,bucketId:defaultBucket,...changes});
      created=true;
      if(task.status) {
        try {
          const fresh=result['@odata.etag']?result:await graph(taskPath(result.id));
          await writeTask(taskPath(result.id),'PATCH',{percentComplete:task.status},fresh['@odata.etag']);
          if(task.status===100) completionId=result.id;
        } catch {
          msg('Die Aufgabe wurde erstellt. Den Status anschliessend in der vorhandenen Aufgabe setzen.');
        }
      }
    }
  } catch(error) {
    if(error.status===412) {
      saving=false;
      await sync().catch(()=>{});
    }
    throw error;
  } finally { saving=false; }
  if(completionId && config.pushEnabled && config.pushFromApp) {
    notifyCompletion(completionId).catch(()=>msg('Aufgabe gespeichert. Die Push-Meldung konnte gerade nicht ausgelöst werden.'));
  }
  await sync().catch(()=>msg((created?'Erstellt':'Gespeichert')+' in Planner. Die Liste konnte noch nicht neu geladen werden.'));
}
function writeTask(path,method,body,tag) {
  const headers={'Content-Type':'application/json'};
  if(method==='PATCH') {
    if(!tag) throw new Error('Versionsstand fehlt. Bitte die Ansicht neu laden.');
    headers['If-Match']=tag;
  }
  return graph(path,{method,headers,body:JSON.stringify(body)});
}
async function runBusy(button, operation) {
  button.disabled=true;
  try { await operation(); }
  catch(error) { msg(error.message); }
  finally { button.disabled=false; }
}
function signIn() {
  return msal.loginRedirect({scopes:['User.Read','Tasks.ReadWrite'],prompt:'select_account'});
}
async function connectPlan() {
  const sha=async value => new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));
  const hex=bytes=>Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
  const requested=launchPlan||sessionStorage.getItem('navolta-launch-plan')||localStorage.getItem('navolta-connected-plan');
  let plans=[];
  if(requested && hex(await sha(requested))===config.planFingerprint) {
    plans=[await graph('/planner/plans/'+encodeURIComponent(requested))];
  } else {
    const memberships=await allGraph('/me/memberOf?$select=id',['User.Read']);
    for(const item of memberships) {
      if(hex(await sha(item.id))!==config.groupFingerprint) continue;
      plans=await allGraph('/groups/'+encodeURIComponent(item.id)+'/planner/plans');
      break;
    }
  }

  for(const plan of plans) {
    if(hex(await sha(plan.id))!==config.planFingerprint) continue;
    const decode=value=>Uint8Array.from(atob(value),char=>char.charCodeAt(0));
    const key=await crypto.subtle.importKey('raw',await sha('Navolta Planer Konfiguration v1:'+plan.id),'AES-GCM',false,['decrypt']);
    const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(config.iv)},key,decode(config.protectedConfig));
    Object.assign(config,JSON.parse(new TextDecoder().decode(clear)),{planId:plan.id});
    localStorage.setItem('navolta-connected-plan',plan.id);
    return;
  }
  throw new Error('Dieses Konto hat keinen Zugriff auf «Navolta GL – Aufgaben». Bitte den Einladungslink für den gemeinsamen Plan verwenden und das freigegebene Microsoft-Konto auswählen.');
}
async function setupMicrosoft() {
  if (!config.clientId || (!config.planId && !config.planFingerprint)) throw new Error('Die Microsoft-Konfiguration fehlt in der Bereitstellung.');
  if(!window.msal) {
    await new Promise((resolve,reject)=>{
      const s=el('script');s.src='./vendor/msal-browser.min.js';s.onload=resolve;
      s.onerror=()=>reject(new Error('Die Microsoft-Anmeldebibliothek konnte nicht geladen werden.'));
      document.head.append(s);
    });
  }
  msal=new window.msal.PublicClientApplication({
    auth:{clientId:config.clientId,authority:'https://login.microsoftonline.com/'+config.tenantId,redirectUri:new URL('./',location.href).href},
    cache:{cacheLocation:'sessionStorage'}
  });
  await msal.initialize();
  const result=await msal.handleRedirectPromise();
  const candidate=result?.account||msal.getAllAccounts()[0];
  account=candidate;
  if(account && !config.planId) {
    try {await connectPlan();}
    catch(error) {
      account=null;
      $('signin').hidden=false;
      $('account').textContent='Microsoft-Konto nicht verbunden.';
      render();
      throw error;
    }
  }
  if(account && !Object.values(config.users).includes(account.localAccountId)) {
    account=null;
    msg('Bitte eines der beiden berechtigten Microsoft-Konten verwenden.');
  }
  $('signin').hidden=Boolean(account);
  $('signout').hidden=!account;
  $('account').textContent=account?.username||'Kein Microsoft-Konto angemeldet.';
  if(account) {
    $('plannerLink').href='https://planner.cloud.microsoft/ui/web/plan/'+encodeURIComponent(config.planId)+'/view/board?tid='+encodeURIComponent(config.tenantId);
    $('plannerLink').hidden=false;
    $('folderLink').href=config.folderUrl;
    $('folderLink').hidden=!config.folderUrl;
    await sync();
  }
  render();
  setInterval(()=>{ if(!document.hidden) sync().catch(error=>msg(error.message)); },30000);
  window.addEventListener('focus',()=>sync().catch(error=>msg(error.message)));
}
function pushEndpoint(path) {
  return new URL(path,config.pushOrigin||location.origin);
}
async function pushRequest(path, method, payload) {
  const token=await msal.acquireTokenSilent({account,scopes:['User.Read']});
  const headers={'Content-Type':'application/json',Authorization:'Bearer '+token.accessToken};
  const response=await fetch(pushEndpoint(path),{method,headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(12000)});
  if(response.status===409) throw new Error('Dieses Gerät ist bereits für das andere Konto angemeldet.');
  if(!response.ok) {
    const error=new Error(response.status===410?'Diese Geräteanmeldung ist abgelaufen. Schalte Push aus und wieder ein.':'Der Push-Dienst konnte den Vorgang nicht abschliessen. Bitte nochmals versuchen.');
    error.status=response.status;
    throw error;
  }
  return response.json();
}
async function notifyCompletion(id) {
  const token=await msal.acquireTokenSilent({account,scopes:['User.Read','Tasks.ReadWrite']});
  const headers={'Content-Type':'application/json',Authorization:'Bearer '+token.accessToken};
  for(let attempt=0;attempt<3;attempt++) {
    const response=await fetch(pushEndpoint('/api/complete-app'),{
      method:'POST',headers,body:JSON.stringify({id}),signal:AbortSignal.timeout(20000)
    }).catch(()=>null);
    if(response?.ok) return;
    if(response && ![409,429,502,503,504].includes(response.status)) break;
    await new Promise(resolve=>setTimeout(resolve,600*(attempt+1)));
  }
  throw new Error('Push konnte nicht ausgelöst werden.');
}
function browserSupportsPush() {
  return !demo && config.pushEnabled && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
}
function getPushKey() {
  pushKeyRequest ||= fetch(pushEndpoint('/api/key'),{signal:AbortSignal.timeout(9000)}).then(async response=>{
    if(!response.ok) throw new Error('Der Push-Dienst ist derzeit nicht erreichbar.');
    const {key}=await response.json();
    return Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),character=>character.charCodeAt(0));
  }).catch(error=>{pushKeyRequest=null;throw error;});
  return pushKeyRequest;
}
function pushPreferenceKey() {
  return 'navolta-push-'+account.localAccountId;
}
function showPushState(active) {
  $('push').checked=active;
  $('pushTest').hidden=!active;
  $('pushNote').textContent=active
    ? 'Push ist auf diesem Gerät eingeschaltet. Neue Meldungen erscheinen auch bei geschlossener App.'
    : 'Push ist auf diesem Gerät ausgeschaltet. Hier kannst du ihn einschalten.';
}
async function currentPush() {
  const button=$('push');
  button.disabled=true;
  if(!account || !config.pushEnabled) return;
  if(!browserSupportsPush()) {
    $('pushNote').textContent='Auf iPhone und iPad die App zuerst zum Home-Bildschirm hinzufügen und dort öffnen.';
    return;
  }
  const registration=await navigator.serviceWorker.getRegistration();
  if(!registration?.active) {
    $('pushNote').textContent='Die App bereitet Push vor. Bitte öffne die Einstellungen erneut.';
    return;
  }
  let subscription=await registration.pushManager.getSubscription();
  const previouslyEnabled=localStorage.getItem(pushPreferenceKey())==='on';
  const active=Notification.permission==='granted' && Boolean(subscription) && previouslyEnabled;
  if(active) {
    try {
      const state=await pushRequest('/api/subscription/status','POST',subscription);
      if(!state.enabled) await pushRequest('/api/subscription','PUT',subscription);
    } catch(error) {
      // The previous consent remains recorded so a temporary outage can be retried.
      $('push').checked=true;
      $('pushNote').textContent=error.message;
      $('pushTest').hidden=true;
      pushContext={registration,subscription,applicationServerKey:null};
      button.disabled=false;
      return;
    }
  }
  let applicationServerKey;
  try {applicationServerKey=await getPushKey();}
  catch(error) {
    if(!active) throw error;
  }
  if(!active && !subscription) localStorage.removeItem(pushPreferenceKey());
  pushContext={registration,subscription,applicationServerKey};
  showPushState(active);
  button.disabled=false;
}
async function clearLocalNotices() {
  const state=await serviceMessage('notifications:clear');
  showNotifications(state);
}
async function setPush(enabled) {
  const {registration,applicationServerKey}=pushContext;
  let {subscription}=pushContext;
  if(enabled) {
    if(Notification.permission==='denied') {
      throw new Error('Benachrichtigungen sind blockiert. Erlaube sie in den Geräte- oder Browser-Einstellungen.');
    }
    if(!applicationServerKey && !subscription) throw new Error('Der Push-Dienst ist momentan nicht erreichbar.');
    const existing=subscription;
    // Subscribe directly from the switch gesture. iOS can show its permission prompt here.
    subscription ||= await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
    try {await pushRequest('/api/subscription','PUT',subscription);}
    catch(error) {
      if(!existing) await subscription.unsubscribe().catch(()=>{});
      throw error;
    }
    localStorage.setItem(pushPreferenceKey(),'on');
  } else {
    if(subscription) {
      const deleted=await pushRequest('/api/subscription','DELETE',subscription).then(()=>true,()=>false);
      const unsubscribed=await subscription.unsubscribe().then(()=>true,()=>false);
      if(!deleted && !unsubscribed) throw new Error('Push konnte nicht ausgeschaltet werden. Bitte versuche es erneut.');
    }
    localStorage.removeItem(pushPreferenceKey());
    subscription=null;
    await clearLocalNotices().catch(()=>{});
  }
  pushContext.subscription=subscription;
  showPushState(enabled);
}
async function serviceMessage(type) {
  if(!('serviceWorker' in navigator)) return {items:[],count:0};
  const registration=await navigator.serviceWorker.getRegistration();
  if(!registration?.active) return {items:[],count:0};
  return new Promise((resolve,reject)=>{
    const channel=new MessageChannel();
    const timeout=setTimeout(()=>{channel.port1.close();reject(new Error('Meldungen konnten nicht geladen werden.'));},5000);
    channel.port1.onmessage=event=>{
      clearTimeout(timeout);
      channel.port1.close();
      resolve(event.data);
    };
    registration.active.postMessage({type},[channel.port2]);
  });
}
function showNotifications(state={items:[],count:0}) {
  const notificationItems=Array.isArray(state.items)?state.items:[];
  const count=Number.isSafeInteger(state.count)&&state.count>0?state.count:0;
  $('noticeBadge').textContent=count>99?'99+':String(count);
  $('noticeBadge').hidden=count===0;
  $('noticeButton').setAttribute('aria-label',count?'Meldungen öffnen, '+count+' ungelesen':'Meldungen öffnen');
  $('notificationRead').hidden=count===0;
  $('notificationEmpty').hidden=notificationItems.length!==0;
  $('notificationList').hidden=notificationItems.length===0;
  $('notificationList').replaceChildren(...notificationItems.map(item=>{
    const row=el('li');
    const time=el('time',notificationDate.format(new Date(item.at)));
    time.dateTime=new Date(item.at).toISOString();
    row.append(el('strong',item.test?'Testmeldung':'Aufgabe abgeschlossen'),time);
    return row;
  }));
  const apply=count?navigator.setAppBadge?.(count):navigator.clearAppBadge?.();
  apply?.catch(()=>{});
}
async function refreshNotices() {
  const state=await serviceMessage('notifications:read');
  showNotifications(state);
}
async function pdf() {
  const list=shown();
  return makeReport({
    demo, date:short(today()), counts:allCounts(list), rows:reportRows(list),
    filter:[$('search').value.trim(),$('owner').selectedOptions[0].text,$('colour').selectedOptions[0].text].filter(Boolean).join(' / ')
  });
}
function filename() { return 'Navolta_Statusbericht_'+today()+'_'+new Date().toISOString().slice(11,23).replace(/[:.]/g,'')+'Z.pdf'; }
function wire() {
  for(const [key,name] of palette) {
    if(key) $('colour').add(new Option(name,key));
    $('taskForm').elements.colour.add(new Option(name,key));
  }
  for(const button of document.querySelectorAll('[data-tab]')) button.onclick=()=>{tab=button.dataset.tab;render();};
  for(const button of document.querySelectorAll('.cancel')) button.onclick=()=>button.closest('dialog').close();
  for(const id of ['owner','colour','scale']) $(id).onchange=render;
  $('search').oninput=render;
  $('prev').onclick=()=>{focusDay=period().shift(-1);render();};
  $('next').onclick=()=>{focusDay=period().shift(1);render();};
  $('today').onclick=()=>{focusDay=today();render();};
  $('new').onclick=()=>openEditor();
  $('refresh').onclick=()=>runBusy($('refresh'),async()=>{msg('');await sync();});
  $('settings').onclick=()=>{
    $('preferences').showModal();
    currentPush().catch(error=>{$('pushNote').textContent=error.message;});
  };
  $('signin').onclick=()=>runBusy($('signin'),signIn);
  $('quickSignIn').onclick=()=>runBusy($('quickSignIn'),signIn);
  $('signout').onclick=()=>runBusy($('signout'),()=>msal.logoutRedirect({account,postLogoutRedirectUri:new URL('./',location.href).href}));
  $('push').disabled=true;
  $('pushNote').textContent=demo?'Melde dich im gemeinsamen Plan an, um Push einzuschalten.':'Melde dich mit Microsoft an, um Push für dieses Gerät zu verwalten.';
  $('push').onchange=async()=> {
    const desired=$('push').checked;
    $('push').disabled=true;
    try {await setPush(desired);}
    catch(error) {
      $('push').checked=!desired;
      $('pushNote').textContent=Notification.permission==='denied'||error.name==='NotAllowedError'||/permission denied/i.test(error.message)
        ?'Benachrichtigungen sind blockiert. Erlaube sie in den Geräte- oder Browser-Einstellungen.'
        :error.message;
    } finally {$('push').disabled=false;}
  };
  $('pushTest').onclick=async()=>{
    const button=$('pushTest');
    button.disabled=true;
    try {
      await pushRequest('/api/test','POST',pushContext.subscription);
      $('pushNote').textContent='Testmeldung an dieses Gerät gesendet.';
    } catch(error) {$('pushNote').textContent=error.message;}
    finally {button.disabled=false;}
  };
  $('noticeButton').onclick=()=>{
    if(!$('notificationCenter').open) $('notificationCenter').showModal();
    refreshNotices().catch(()=>{});
  };
  $('notificationRead').onclick=()=>runBusy($('notificationRead'),clearLocalNotices);
  if('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message',event=>{
      if(event.data?.type==='notifications:update') showNotifications(event.data.state);
      if(event.data?.type==='notifications:open') $('noticeButton').click();
    });
    navigator.serviceWorker.addEventListener('controllerchange',()=>refreshNotices().catch(()=>{}));
  }
  window.addEventListener('pageshow',()=>{
    refreshNotices().catch(()=>{});
    if(new URLSearchParams(location.search).has('meldungen') && !$('notificationCenter').open) {
      $('notificationCenter').showModal();
    }
  });
  $('install').onclick=async()=> {
    if(installPrompt) { await installPrompt.prompt(); installPrompt=null; }
    else $('install').textContent='Installation über das Browsermenü';
  };
  $('taskForm').onsubmit=async event=>{
    event.preventDefault();
    const button=event.submitter;
    const data=new FormData(event.target);
    const owners=Object.keys(people).filter(key=>data.has(key));
    const task={...editTask,title:data.get('title').trim(),start:data.get('start'),startTime:data.get('startTime'),
      due:data.get('due'),dueTime:data.get('dueTime'),status:Number(data.get('status')),colour:data.get('colour'),owners};
    if(!task.title) return;
    button.disabled=true;
    $('formError').hidden=true;
    try { await persist(task,editTask); $('editor').close(); }
    catch(error) {
      $('formError').textContent=error.status===412?'Die Aufgabe wurde inzwischen geändert. Schliesse das Formular und öffne sie erneut.':error.message;
      $('formError').hidden=false;
    } finally {button.disabled=false;}
  };
  $('download').onclick=()=>runBusy($('download'),async()=>{
    const url=URL.createObjectURL(await pdf());
    const link=el('a');link.href=url;link.download=filename();link.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  });
  $('archive').onclick=()=>runBusy($('archive'),async()=>{
    const path='/drives/'+encodeURIComponent(config.driveId)+'/items/'+encodeURIComponent(config.folderId)+':/'+encodeURIComponent(filename())+':/content';
    await graph(path,{method:'PUT',headers:{'Content-Type':'application/pdf'},body:await pdf()},['Files.ReadWrite.All']);
    msg('PDF im SharePoint-Ordner abgelegt.',true);
  });
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
}
wire();
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>refreshNotices()).catch(()=>{});
if(demo) {
  tasks=readDemo();
  $('account').textContent='Private Vorschau mit Beispieldaten.';
}
render();
if(!demo) setupMicrosoft().catch(error=>{msg(error.message);render();});

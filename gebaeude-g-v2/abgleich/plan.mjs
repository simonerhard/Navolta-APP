const dayMs = 86400000;
const dateLabel = new Intl.DateTimeFormat('de-CH', {dateStyle:'full', timeZone:'UTC'});
const zurich = new Intl.DateTimeFormat('sv-SE', {
  timeZone:'Europe/Zurich', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit'
});
const iso = stamp => new Date(stamp).toISOString().slice(0,10);
const val = value => typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
const key = value => val(value).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z0-9]/g,'');
export const formatDay = day => dateLabel.format(new Date(day+'T00:00:00Z'));
export const shortDay = day => day.split('-').reverse().join('.');

export function csvRows(text) {
  const head = text.split(/\r?\n/,1)[0].replace(/"(?:[^"]|"")*"/g,'');
  const separator = ['\t',';',','].sort((a,b)=>head.split(b).length-head.split(a).length)[0];
  const rows = [[]];
  let field = '', quoted = false, rowNumber = 1;
  rows[0].rowNumber = rowNumber;
  for (let i=0; i<text.length; i++) {
    const character = text[i];
    if (character === '"' && quoted && text[i+1] === '"') {
      field += '"'; i++;
    } else if (character === '"' && (quoted || !field.trim())) {
      quoted = !quoted;
    } else if (!quoted && (character === separator || character === '\n' || character === '\r')) {
      rows.at(-1).push(field.trim()); field = '';
      if (character !== separator) {
        if (character === '\r' && text[i+1] === '\n') i++;
        rowNumber++;
        const row = [];
        row.rowNumber = rowNumber;
        rows.push(row);
      }
    } else {
      if (character === '\n' || (character === '\r' && text[i+1] !== '\n')) rowNumber++;
      field += character;
    }
  }
  if (quoted) throw Error('Ein Anführungszeichen in der Tabelle ist offen.');
  rows.at(-1).push(field.trim());
  return rows;
}

const aliases = {
  title:['Aufgabe','Tätigkeit','Vorgang','Task','Taskname','Vorgangsname','Bezeichnung','Massnahme','Name','Titel','title','text','subject','activity'],
  company:['Unternehmen','Firma','Firmen','Beteiligte Firmen','Unternehmen/Firma','Firma/Unternehmen','Verantwortliche Firma','Auftragnehmer','Gewerk','company','companies','vendor','contractor','Organisation','organisationName','companyName','Ressourcennamen'],
  start:['Beginn','Anfang','Start','Startdatum','Datum','Von','start_date','startDate','Startzeit','begin','plannedStart','date'],
  end:['Ende','Enddatum','Fertig stellen','Fertigstellung','Bis','end_date','endDate','Endzeit','finish','plannedEnd'],
  startTime:['Uhrzeit Beginn','Beginn Uhrzeit','Von Uhrzeit','startTime'],
  endTime:['Uhrzeit Ende','Ende Uhrzeit','Bis Uhrzeit','endTime'],
  location:['Ort','Bereich','Anlage','location','Gebäude'],
  owner:['Zuständigkeit','Verantwortlich','Ansprechperson','responsible','owner','assignee'],
  status:['Status','Fortschritt','state','progress'],
  note:['Bemerkung','Bemerkungen','Notizen','Beschreibung','note','notes','description'],
  predecessor:['Vorgänger','Abhängigkeiten','predecessors','dependencies','depends'],
  id:['ID','Vorgangs-ID','Nr.','Task ID','taskId']
};
const names = Object.fromEntries(Object.entries(aliases).map(([field, values])=>[field,values.map(key)]));
const fields = row => Object.fromEntries(Object.entries(names).map(([field, choices])=>{
  const index = row.map(key).findIndex(value=>choices.includes(value));
  return [field,index];
}));

export function tableRecords(rows) {
  const header = rows.findIndex(row=>{const map=fields(row);return map.title>=0 && map.start>=0;});
  if (header<0) throw Error('Keine Kopfzeile mit «Aufgabe» und «Beginn» gefunden.');
  const map = fields(rows[header]);
  return rows.slice(header+1).flatMap((row,index)=>{
    if (!row.some(item=>val(item))) return [];
    return [{line:row.rowNumber ?? header+index+2, ...Object.fromEntries(Object.entries(map).filter(([,column])=>column>=0).map(([field,column])=>[field,row[column]]))}];
  });
}
export function jsonRecords(input) {
  const rows = Array.isArray(input) ? input : input?.tasks ?? input?.vorgaenge ?? input?.rows ?? input?.data?.tasks ?? input?.data;
  if (!Array.isArray(rows)) throw Error('JSON benötigt eine Aufgabenliste oder ein Feld «tasks».');
  return rows.map((row,index)=>{
    const headings = Object.keys(row ?? {});
    const map = fields(headings);
    return {line:index+1,...Object.fromEntries(Object.entries(map).filter(([,column])=>column>=0).map(([field,column])=>[field,row[headings[column]]]))};
  });
}
function timeOf(value) {
  if (typeof value === 'number' && value>=0 && value<1) {
    const minute = Math.min(1439,Math.round(value*1440));
    return [Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  const found = val(value).match(/^(\d{1,2}):([0-5]\d)(?::[0-5]\d)?$/);
  return found && +found[1]<24 ? found[1].padStart(2,'0')+':'+found[2] : '';
}
function parseDate(value, otherTime, excel1904) {
  let day, time;
  const raw = val(value);
  if (typeof value === 'number' && value>=1 && value<2957004) {
    const epoch = excel1904 ? Date.UTC(1904,0,1) : Date.UTC(1899,11,value<60 ? 31 : 30);
    day = iso(epoch+Math.floor(value)*dayMs);
    time = value%1 ? timeOf(value%1) : '';
  } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw) && Number.isFinite(Date.parse(raw))) {
    [day,time] = zurich.format(new Date(raw)).split(' ');
  } else {
    const match = raw.match(/^(?:(\d{4})-(\d{2})-(\d{2})|(\d{1,2})\.(\d{1,2})\.(\d{4}))(?:[T ,]+(\d{1,2}:\d{2}(?::\d{2})?))?$/);
    if (!match) return null;
    day = match[1] ? match.slice(1,4).join('-') : [match[6],match[5].padStart(2,'0'),match[4].padStart(2,'0')].join('-');
    time = timeOf(match[7]);
    if (match[7] && !time) return null;
  }
  const stamp = Date.parse(day+'T00:00:00Z');
  if (!Number.isFinite(stamp) || iso(stamp)!==day) return null;
  const separate = timeOf(otherTime);
  if (val(otherTime) && !separate) return null;
  return {day,time:separate || time || '',stamp};
}
function companyList(company) {
  const list = (Array.isArray(company) ? company : [company]).flatMap(entry=>{
    return val(entry && typeof entry==='object' ? entry.name ?? entry.title : entry).split(/[;\n]+/).map(s=>s.trim()).filter(Boolean);
  });
  return [...new Map(list.map(value=>[value.toLocaleLowerCase('de-CH'),value])).values()];
}
export function makePlan(records,excel1904=false) {
  const tasks=[], rejected=[], byDay=new Map(), companyNames=new Map();
  for (const row of records) {
    const title=val(row.title), start=parseDate(row.start,row.startTime,excel1904);
    let end=start;
    if (val(row.end) || val(row.endTime)) {
      const endClock=timeOf(row.end);
      end = parseDate(endClock ? start?.day : (val(row.end) ? row.end : start?.day), endClock || row.endTime, excel1904);
    }
    if (!title || !start || !end || end.stamp<start.stamp ||
        (end.day===start.day && end.time && start.time && end.time<start.time) ||
        end.stamp-start.stamp>366*dayMs) {
      rejected.push(row.line); continue;
    }
    const companies=companyList(row.company).map(name=>{
      const canonical=name.toLocaleLowerCase('de-CH');
      if (!companyNames.has(canonical)) companyNames.set(canonical,name);
      return companyNames.get(canonical);
    });
    const details=Object.fromEntries(['location','owner','status','note','predecessor','id'].map(field=>[field,Array.isArray(row[field]) ? row[field].map(val).filter(Boolean).join(', ') : val(row[field])]));
    const task={title,start,end,companies,dailyTimesUnspecified:row.dailyTimesUnspecified===true,...details};
    tasks.push(task);
    for (let stamp=start.stamp;stamp<=end.stamp;stamp+=dayMs) {
      if (stamp===end.stamp && stamp!==start.stamp && end.time==='00:00') break;
      const day=iso(stamp);
      if (!byDay.has(day)) byDay.set(day,[]);
      byDay.get(day).push(task);
    }
  }
  return {tasks,rejected,byDay,days:[...byDay.keys()].sort(),companies:[...companyNames.values()].sort((a,b)=>a.localeCompare(b,'de-CH'))};
}
export function entriesFor(plan,day,company='') {
  const groups = new Map();
  for (const task of plan?.byDay.get(day) ?? []) {
    for (const name of task.companies.length ? task.companies : [null]) {
      if (company && name!==company) continue;
      if (!groups.has(name)) groups.set(name,[]);
      groups.get(name).push(task);
    }
  }
  return [...groups].sort(([a],[b])=>a===null ? 1 : b===null ? -1 : a.localeCompare(b,'de-CH')).map(([name,tasks])=>{
    const rank = task => day>task.start.day ? '00:00' : task.start.time || '00:00';
    return [name,tasks.toSorted((a,b)=>rank(a).localeCompare(rank(b)))];
  });
}
export function timeLabel(task,day) {
  const {start,end}=task;
  if (task.dailyTimesUnspecified && start.day!==end.day) {
    if (day===start.day && start.time) return 'Ab '+start.time+' · mehrtägig';
    if (day===end.day && end.time) return 'Bis '+end.time+' · mehrtägig';
    return 'Mehrtägig · ohne Tageszeit';
  }
  if (!start.time && !end.time) return 'Ohne Uhrzeit';
  const from=day===start.day ? start.time : '00:00';
  const to=day===end.day ? end.time : '24:00';
  return from && to && from!==to ? from+' – '+to : from || (to ? 'Bis '+to : 'Ohne Uhrzeit');
}
export const fullWindow = task => task.start.day!==task.end.day ?
  shortDay(task.start.day)+(task.start.time?' '+task.start.time:'')+' – '+shortDay(task.end.day)+(task.end.time?' '+task.end.time:'') : '';
export const companyLabel = name => name ?? 'Unternehmen offen';

const normal = value => String(value ?? '').trim().replace(/\s+/g,' ');
const datePattern = /\b\d{2}\.\d{2}\.\d{4}\b/g;
const clockPattern = /\b\d{2}:\d{2}\b|ganzt\./gi;
const clock = value => /^\d{2}:\d{2}$/.test(value ?? '') ? value : '';
const dateTime = (date,time) => [date,time].filter(Boolean).join(' ');

function findColumns(rows, required) {
  for (const [index,row] of rows.entries()) {
    const names=row.map(normal);
    const columns=Object.fromEntries(Object.entries(required).map(([key,pattern])=>[key,names.findIndex(name=>pattern.test(name))]));
    if (Object.values(columns).every(value=>value>=0)) return {index,columns};
  }
  return null;
}
function splitOwners(value) {
  const roles=normal(value).split(/ · Betreuung:\s*/i);
  const names=roles[0].split(/[,;]/).map(name=>name.trim()).filter(Boolean);
  const company=names.filter(name=>/\b(?:AG|SA|GmbH|Sàrl|SE|Ltd\.?|GmbH & Co\.)\b/i.test(name))
    .map(name=>name.replace(/\s*\(Mit\)$/i,''));
  return {company,owner:roles.join(' · Betreuung: ')};
}
export function topwerkRecords(rows) {
  const phase=findColumns(rows,{title:/^Phase\s*\/\s*Task$/i,day:/^Tag$/i,time:/^Zeit$/i,owner:/^Verantwortlich\s*\/\s*Firma$/i,status:/^Status$/i,note:/^Bemerkung$/i});
  if (phase) return {
    source:'Topwerk · NSHV-Ersatz Ablauf',
    kind:'Ablauf',
    records:rows.slice(phase.index+1).flatMap((row,index)=>{
      const col=phase.columns, title=normal(row[col.title]);
      const dates=normal(row[col.day]).match(datePattern) ?? [];
      const time=normal(row[col.time]).match(clockPattern) ?? [];
      const hasChildren=!normal(rows[phase.index][0]) && /^\s*[⠿\s]*[−-]\s*$/.test(row[0] ?? '');
      const summary=hasChildren || /(?:\bUntertasks\b|\(\d+\))$/.test(title);
      if (!title || !dates.length || /^⚡/.test(title) || (summary && !title.includes('◆'))) return [];
      return [{
        line:index+phase.index+2,
        title:title.replace(/^(?:└\s*|◆\s*)+/g,''),
        start:dateTime(dates[0],clock(time[0])),end:dateTime(dates.at(-1),clock(time[1] ?? (dates.length===1 ? time[0] : ''))),
        status:normal(row[col.status]),note:String(row[col.note] ?? '').trim(),dailyTimesUnspecified:dates.length>1,...splitOwners(row[col.owner])
      }];
    })
  };
  const switching=findColumns(rows,{title:/^Task$/i,term:/^Termin\s*\(Hin/i,owner:/^Personen$/i,company:/^Firmen$/i,status:/^Status$/i,location:/^Verteiler$/i});
  if (!switching) return null;
  return {
    source:'Topwerk · Task- und To-do-Liste',
    kind:'Umschlüsse',
    records:rows.slice(switching.index+1).flatMap((row,index)=>{
      const col=switching.columns, title=String(row[col.title] ?? '').split(/\r?\n/).map(normal).find(part=>part && part!=='└')?.replace(/^[+−└]+\s*/, '');
      const term=normal(row[col.term]);
      if (!title) return [];
      return [...term.matchAll(/([›‹])\s*(?:[A-Za-z]{2,3}\s+)?(\d{2}\.\d{2}\.\d{4})(?:\s+(\d{2}:\d{2})(?:\s*[–—-]\s*(\d{2}:\d{2}))?)?/g)].map((match)=>{
        const [,direction,date,start='',end=start]=match;
        let endDate=date;
        if (end && end<start) {
          const instant=new Date(date.split('.').reverse().join('-')+'T12:00:00Z');
          instant.setUTCDate(instant.getUTCDate()+1);
          endDate=instant.toISOString().slice(0,10).split('-').reverse().join('.');
        }
        return {line:index+switching.index+2,title:title+' · '+(direction==='›'?'Hin-Schaltung':'Rück-Schaltung'),
          start:dateTime(date,start),end:dateTime(endDate,end),owner:normal(row[col.owner]).replace(/^keine$/i,''),
          company:String(row[col.company]??'').split(/[\r\n;,]+/).map(normal).filter(name=>!/^(?:[–-]|keine)?$/i.test(name)),
          location:normal(row[col.location]),status:normal(row[col.status])};
      });
    })
  };
}

export function clipboardTopwerk(html) {
  const document=new DOMParser().parseFromString(html,'text/html');
  for (const table of document.querySelectorAll('table')) {
    const rows=Array.from(table.rows,row=>Array.from(row.cells,cell=>Array.from(cell.childNodes, node=>node.textContent).join('\n')));
    const source=topwerkRecords(rows);
    if (source) return source;
  }
  return null;
}

import {formatDay, shortDay, fullWindow, timeLabel} from './plan.mjs';

export const companies = [
  {name:'ElektroLife Nordwestschweiz AG', slug:'ElektroLife_Nordwestschweiz'},
  {name:'eLife Schaltanlagen AG', slug:'eLife_Schaltanlagen'}
];

const dayMs = 86_400_000;
const isoDay = millis => new Date(millis).toISOString().slice(0,10);
export function reportPeriod(day, isWeek) {
  const stamp = Date.parse(day+'T00:00:00Z');
  if (!Number.isFinite(stamp) || isoDay(stamp)!==day) throw Error('Wähle ein gültiges Datum.');
  if (!isWeek) return {from:day,to:day,label:formatDay(day),title:'Tagesziele',goal:'Tagesziel',suffix:day};
  const monday = stamp-(new Date(stamp).getUTCDay()+6)%7*dayMs;
  const thursday = new Date(monday+3*dayMs);
  const year = thursday.getUTCFullYear();
  const week = String(1+Math.floor((thursday-Date.UTC(year,0,1))/(7*dayMs))).padStart(2,'0');
  const from = isoDay(monday), to = isoDay(monday+6*dayMs);
  return {from,to,label:`KW ${week} · ${shortDay(from)} bis ${shortDay(to)}`,title:'Wochenziele',goal:'Wochenziel',suffix:`KW${week}_${year}`};
}

const companyKey = name => name.replace(/\s*\(Mit(?:wirkung)?\)\s*$/i,'').trim().toLocaleLowerCase('de-CH');

export function companyTasks(tasks, company, period) {
  return periodTasks(tasks.filter(task=>task.companies.some(name=>companyKey(name)===companyKey(company.name))),period);
}

export function periodTasks(tasks, period) {
  const filtered = tasks.filter(task=>task.start.day<=period.to
    && (task.end.day>period.from || (task.end.day===period.from && (task.start.day===period.from || task.end.time!=='00:00'))));
  const distinct = new Map();
  for (const task of filtered) {
    const key = JSON.stringify([task.id || '',task.title,task.start.day,task.start.time,task.end.day,task.end.time,task.location]);
    const old = distinct.get(key);
    if (!old || (!old.note && task.note)) distinct.set(key,task);
  }
  return [...distinct.values()].sort((a,b)=>
    (a.start.day+a.start.time).localeCompare(b.start.day+b.start.time) || a.title.localeCompare(b.title,'de-CH'));
}

function schedule(task, period) {
  const multi = task.start.day!==task.end.day;
  if (period.from!==period.to) {
    return multi ? 'Gesamttermin: '+fullWindow(task) : shortDay(task.start.day)+' · '+timeLabel(task,task.start.day);
  }
  if (!multi) return timeLabel(task,period.from);
  const details = period.from===task.start.day && task.start.time ? 'Start '+task.start.time :
    period.from===task.end.day && task.end.time ? 'Heute bis '+task.end.time : 'Tageszeit offen';
  return details+' · Gesamttermin: '+fullWindow(task);
}

const pdfText = value => String(value ?? '').replace(/\s+/g,' ').trim()
  .replace(/[→›]/g,'>').replace(/[←‹]/g,'<').replace(/₂/g,'2')
  .replace(/[^\x20-\x7e\xa0-\xff€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/g,'');
const summary = value => pdfText(value).replace(/^(.{360}).+/,'$1 … (Details siehe Plan)');

function wrap(text,font,size,width) {
  const lines = [];
  let line = '';
  for (const word of pdfText(text).split(' ').filter(Boolean)) {
    const candidate = [line,word].filter(Boolean).join(' ');
    if (font.widthOfTextAtSize(candidate,size)<=width) {
      line=candidate;
      continue;
    }
    if (line) lines.push(line);
    line=word;
    while (font.widthOfTextAtSize(line,size)>width) {
      let partial='';
      for (const character of line) {
        if (font.widthOfTextAtSize(partial+character,size)>width) break;
        partial+=character;
      }
      lines.push(partial);
      line=line.slice(partial.length);
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function createContractorPdf(pdf,company,period,tasks,logoBytes,source) {
  const isTopwerk = company.slug==='Topwerk';
  const {PDFDocument,StandardFonts,rgb}=pdf;
  const doc=await PDFDocument.create();
  const fonts={
    regular:await doc.embedFont(StandardFonts.Helvetica),
    bold:await doc.embedFont(StandardFonts.HelveticaBold)
  };
  const logo=logoBytes ? await doc.embedPng(logoBytes).catch(()=>null) : null;
  const form=doc.getForm();
  doc.setTitle(period.title+' · '+company.name+' · Gebäude G');
  doc.setAuthor('Navolta AG');
  doc.setSubject(isTopwerk ? 'Topwerk · Gebäude G' : 'Unternehmer: '+company.name);
  const navy=rgb(.063,.15,.23), teal=rgb(.03,.44,.51), muted=rgb(.24,.33,.39);
  const pale=rgb(.91,.95,.96), white=rgb(1,1,1), border=rgb(.56,.65,.70);
  const pages=[], x=39, width=517, ceiling=842;
  let page,y;
  const rect=(x,y,width,height,color)=>page.drawRectangle({x,y,width,height,color});
  const text=(value,x,y,size=9,font=fonts.regular,color=navy)=>page.drawText(pdfText(value),{x,y,size,font,color});
  function input(name, label, px, py, w, h, limit, multiline=false) {
    const field=form.createTextField(name);
    field.setMaxLength(limit);
    field.acroField.dict.set(pdf.PDFName.of('TU'),pdf.PDFHexString.fromText(label));
    if (multiline) field.enableMultiline();
    field.addToPage(page,{x:px,y:py,width:w,height:h,borderColor:border,backgroundColor:white,font:fonts.regular,textColor:navy});
  }
  function newPage() {
    page=doc.addPage([595,ceiling]);
    pages.push(page);
    rect(0,719,595,123,navy);
    rect(0,716,595,3,teal);
    text('BACHEM · GEBÄUDE G · NSHV G042',x,813,10,fonts.bold,white);
    text(isTopwerk ? period.title : period.title+' für Unternehmer',x,781,22,fonts.bold,white);
    text(company.name,x,755,12,fonts.bold,white);
    text(period.label,x,735,10,fonts.regular,white);
    if (logo) {
      rect(438,776,118,35,white);
      const scale=Math.min(104/logo.width,28/logo.height);
      page.drawImage(logo,{x:445,y:780,width:logo.width*scale,height:logo.height*scale});
    }
    y=696;
    if (pages.length!==1) return;
    text('Ausgefüllt durch (Vorname und Name)',x,y,9,fonts.bold);
    text('Datum der Rückmeldung (TT.MM.JJJJ)',369,y,9,fonts.bold);
    input('Unternehmer_Name','Vorname und Name des Unternehmers',x,y-25,310,20,100);
    input('Unternehmer_Datum','Datum der Rückmeldung (TT.MM.JJJJ)',369,y-25,187,20,10);
    text(isTopwerk ? 'Aufgaben abhaken und Rückmeldungen erfassen.' :
      'Je Aufgabe den eigenen Beitrag bewerten und Abweichungen vermerken.',x,y-43,9,fonts.regular,muted);
    y-=55;
  }
  newPage();
  if (isTopwerk && !tasks.length) {
    text('Für diesen Zeitraum sind im geprüften Topwerk-Stand keine Aufgaben terminiert.',x,y-11);
    y-=26;
  }
  const rows=[{title:period.goal+' erreicht?',slot:'Gesamtbeurteilung',details:''},...tasks.map(task=>({
    title:task.title,
    slot:schedule(task,period),
    details:summary([task.owner,isTopwerk&&task.companies.join(', '),task.status&&'Planstatus: '+task.status,task.location,task.note].filter(Boolean).join(' · '))
  }))];
  for (const [i,row] of rows.entries()) {
    const slot=wrap(row.slot,fonts.bold,8.5,width-16);
    const title=wrap(summary(row.title),fonts.bold,10.4,width-16);
    const details=wrap(row.details,fonts.regular,8.5,width-16);
    const headerHeight=6+slot.length*11;
    const height=headerHeight+title.length*13+details.length*11+54;
    if (y-height<52) newPage();
    rect(x,y-headerHeight,width,headerHeight,pale);
    slot.forEach((line,index)=>text(line,x+8,y-11-index*11,8.5,fonts.bold,teal));
    let cursor=y-headerHeight-13;
    title.forEach(line=>{text(line,x+8,cursor,10.4,fonts.bold);cursor-=13;});
    details.forEach(line=>{text(line,x+8,cursor,8.5,fonts.regular,muted);cursor-=11;});
    cursor-=4;
    const suffix=String(i).padStart(2,'0');
    const radio=form.createRadioGroup('Ziel_'+suffix);
    radio.acroField.dict.set(pdf.PDFName.of('TU'),pdf.PDFHexString.fromText(row.slot+' · '+row.title));
    for (const [left,key,label] of [[47,'Erreicht',isTopwerk?'Erledigt':'Erreicht'],[133,'Nicht_erreicht',isTopwerk?'Offen':'Nicht erreicht']]) {
      radio.addOptionToPage(key,page,{x:left,y:cursor-3,width:11,height:11,borderColor:border,backgroundColor:white,textColor:navy});
      text(label,left+16,cursor,8.5);
    }
    text('Bemerkung',236,cursor,8.5);
    input('Bemerkung_'+suffix,'Bemerkung zu '+row.title,236,cursor-29,311,24,250,true);
    y-=height;
  }
  pages.forEach((p,i)=>{
    page=p;
    rect(x,42,width,.6,pale);
    text(summary(source),x,27,8,fonts.regular,muted);
    text((i+1)+' / '+pages.length,520,27,8,fonts.regular,muted);
  });
  return doc.save();
}

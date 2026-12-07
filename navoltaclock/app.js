"use strict";
const $ = id => document.getElementById(id);
const KEY = "navolta.arbeitszeiterfassung.v1";
const RECIPIENTS = ["info@navolta.ch", "se@navolta.ch"];
const MONTHS = Array.from({length:12}, (_, i) => new Intl.DateTimeFormat("de-CH", {month:"long", timeZone:"UTC"}).format(new Date(Date.UTC(2026,i,1))));
const WEEKDAYS = ["So","Mo","Di","Mi","Do","Fr","Sa"];
const now = new Intl.DateTimeFormat("sv-SE", {timeZone:"Europe/Zurich",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const pad = n => String(n).padStart(2, "0");
const duration = n => Math.floor(n / 60) + ":" + pad(n % 60);
const time = value => {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
};
const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const daysIn = (y,m) => new Date(Date.UTC(y,m,0)).getUTCDate();
const keyFor = (y,m,d) => y + "-" + pad(m) + "-" + pad(d);
let state = {employees:[], selected:"", year:Number(now.slice(0,4)), month:Number(now.slice(5,7))};
const STAFF_PRESETS = [
  {id:"staff-simon-erhard",name:"Simon Erhard"},
  {id:"staff-luca-girod",name:"Luca Girod"},
  {id:"staff-alessandro-brogna",name:"Alessandro Brogna"},
  {id:"staff-fitim-fejzulli",name:"Fitim Fejzulli"}
];
const profileNameKey = name => name.trim().replace(/\s+/g," ").toLocaleLowerCase("de-CH");
function addStaffPresets(current) {
  if (current.staffPresetsAdded) return current;
  const names=new Set(current.employees.map(person=>profileNameKey(person.name)));
  const ids=new Set(current.employees.map(person=>person.id));
  const additions=STAFF_PRESETS
    .filter(person=>!names.has(profileNameKey(person.name)) && !ids.has(person.id))
    .map(person=>({...person,days:{}}));
  return {...current,employees:[...current.employees,...additions],staffPresetsAdded:true};
}
let storageAvailable = true;
try {
  const saved = localStorage.getItem(KEY);
  if (saved) state = JSON.parse(saved);
  state = addStaffPresets(state);
  localStorage.setItem(KEY, JSON.stringify(state));
} catch (error) {
  storageAvailable = false;
}
let noticeTimer;
function notify(message, persistent = false) {
  clearTimeout(noticeTimer);
  $("notice").textContent = message;
  if (!persistent) noticeTimer = setTimeout(() => { $("notice").textContent = ""; }, 6500);
}
function save(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    state = next;
    return true;
  } catch (error) {
    notify("Speichern fehlgeschlagen. Prüfen Sie die Browsereinstellungen oder den verfügbaren Speicher.", true);
    return false;
  }
}
const employee = () => state.employees.find(person => person.id === state.selected);
function workMinutes(entry) {
  return entry.workMinutes ?? Math.max(0,(entry.slots || []).reduce((sum,[from,to])=>sum+time(to)-time(from),0)-(entry.breakMinutes || 0));
}
const ABSENCE_REASONS = ["Ferien","Krankheit","Unfall","Militär","Zivildienst","Zivilschutz","Schwangerschaft","Mutterschaftsurlaub","Betreuungsurlaub","Unbezahlter Urlaub","Kompensation","Feiertag","Arbeitsfrei","Sonstiges"];
const ABSENCE_DAYS = {full:"Ganzer Tag",half:"Halber Tag"};
const defaultAbsenceCredit = reason => ABSENCE_REASONS.includes(reason) && !["Ferien","Arbeitsfrei","Unbezahlter Urlaub","Sonstiges"].includes(reason);
function creditedAbsenceMinutes(absence) {
  if (!absence || !ABSENCE_REASONS.includes(absence.reason) || absence.reason==="Ferien" ||
      !(absence.credit ?? defaultAbsenceCredit(absence.reason))) return 0;
  if (absence.part==="full") return 480;
  return absence.part==="half"?240:0;
}
function countedMinutes(entry) {
  return workMinutes(entry)+creditedAbsenceMinutes(entry.dayAbsence);
}
function absenceLabel(entry) {
  const absence=entry?.dayAbsence;
  const credited=creditedAbsenceMinutes(absence);
  return absence ? [absence.reason,ABSENCE_DAYS[absence.part],absence.detail,credited?duration(credited)+" h angerechnet":""].filter(Boolean).join(" · ") : "";
}
function datesFor(person, year, month) {
  return Array.from({length:daysIn(year,month)}, (_,i) => {
    const day = i + 1;
    const date = keyFor(year,month,day);
    return {date, day, weekday:new Date(Date.UTC(year,month-1,day)).getUTCDay(), entry:person?.days[date]};
  });
}
function totalCountedMinutes(days) {
  return days.reduce((sum,{entry})=>sum+(entry?countedMinutes(entry):0),0);
}
function render() {
  const person = employee();
  $("employee").replaceChildren(new Option("Mitarbeiterprofil wählen", ""), ...state.employees.map(item => new Option(item.name,item.id)));
  $("employee").value = state.selected;
  $("month").value = state.month;
  $("year").value = state.year;
  $("renameEmployee").disabled = !person || !storageAvailable;
  $("newEmployee").disabled = !storageAvailable;
  $("yearOverview").disabled = !person;
  $("period").textContent = MONTHS[state.month-1] + " " + state.year;
  const days = datesFor(person,state.year,state.month);
  const recorded = days.some(day=>day.entry);
  $("pdf").disabled = $("mail").disabled = $("whatsapp").disabled = !recorded;
  $("days").innerHTML = days.map(({date,day,weekday,entry}) => {
    const weekend = [0,6].includes(weekday);
    const edit = person ? '<button type="button" class="secondary" data-date="'+ date +'" aria-label="'+pad(day)+'. '+MONTHS[state.month-1]+(entry?' bearbeiten':' erfassen')+'">'+(entry?'Ändern':'Erfassen')+'</button>' : "";
    return '<tr class="'+(weekend?"weekend ":"")+(date===now?"current-day":"")+'"><td><strong>'+pad(day)+'.'+pad(state.month)+'.</strong> <span class="muted">'+WEEKDAYS[weekday]+'</span></td>'+
      '<td class="hours" data-label="Stunden total">'+(entry?duration(countedMinutes(entry))+" h":"")+'</td>'+
      '<td class="note" data-label="Tätigkeiten">'+escapeHtml(entry?.note || "")+'</td>'+
      '<td class="note" data-label="Abwesenheit">'+escapeHtml(absenceLabel(entry))+'</td><td>'+edit+'</td></tr>';
  }).join("");
}
function updateSelection(changes) {
  save({...state,...changes});
  render();
}
function openDialog(title, html) {
  $("dialogContent").innerHTML = '<h2 id="dialogTitle">'+escapeHtml(title)+'</h2>'+html;
  if (!$("dialog").open) $("dialog").showModal();
  $("closeDialog")?.addEventListener("click", () => $("dialog").close());
}
const closeButton = '<button id="closeDialog" type="button" class="secondary">Schliessen</button>';
const cancelButton = '<button id="closeDialog" type="button" class="secondary">Abbrechen</button>';
function profileEditor(existing) {
  openDialog(existing ? "Mitarbeiterprofil bearbeiten" : "Mitarbeiterprofil hinzufügen",
    '<form id="profileForm"><div class="field"><label for="fullName">Vor- und Nachname</label><input id="fullName" maxlength="80" required autocomplete="name" value="'+escapeHtml(existing?.name || "")+'"></div><p id="profileError" class="alert" role="alert"></p><div class="actions">'+cancelButton+'<button type="submit" class="primary">Speichern</button></div></form>');
  $("fullName").focus();
  $("profileForm").onsubmit = event => {
    event.preventDefault();
    const name = $("fullName").value.trim().replace(/\s+/g," ");
    if (!name) return;
    if (state.employees.some(item => item.id !== existing?.id && profileNameKey(item.name) === profileNameKey(name))) {
      $("profileError").textContent = "Dieser Name ist bereits erfasst.";
      return;
    }
    const id = existing?.id || Date.now().toString(36) + Math.random().toString(36).slice(2);
    const employees = existing ? state.employees.map(item => item.id === id ? {...item,name} : item) : [...state.employees,{id,name,days:{}}];
    if (save({...state,employees,selected:id})) { $("dialog").close(); render(); }
  };
}
const swissDate = date => date.split("-").reverse().join(".");
function dateShift(date,days) {
  const day=new Date(date+"T00:00:00Z");
  day.setUTCDate(day.getUTCDate()+days);
  return day.toISOString().slice(0,10);
}
function dateRange(first,last) {
  const dates=[];
  for(let date=first;date<=last;date=dateShift(date,1)) dates.push(date);
  return dates;
}
function isWeekday(date) {
  const weekday=new Date(date+"T00:00:00Z").getUTCDay();
  return weekday!==0 && weekday!==6;
}
const clockFields = ["workFrom","workTo","pauseFrom","pauseTo"];
function calculateWork({workFrom,workTo,pauseFrom,pauseTo}) {
  if (!workFrom && !workTo && !pauseFrom && !pauseTo) return {minutes:null};
  if (!workFrom || !workTo || workFrom===workTo) return {error:"Gültigen Arbeitsbeginn und gültiges Arbeitsende eingeben."};
  const start=time(workFrom);
  const offset=value=>(time(value)-start+1440)%1440;
  const end=offset(workTo);
  if (!pauseFrom && !pauseTo) return {minutes:end};
  if (!pauseFrom || !pauseTo) return {error:"Pausenbeginn und Pausenende eingeben oder beide Felder leer lassen."};
  const pauseStart=offset(pauseFrom);
  const pauseEnd=offset(pauseTo);
  if (pauseStart>=pauseEnd || pauseEnd>end || pauseEnd-pauseStart===end) {
    return {error:"Die Pause muss innerhalb der Arbeitszeit liegen und kürzer als die Arbeitszeit sein."};
  }
  return {minutes:end-(pauseEnd-pauseStart)};
}
function savedClock(entry) {
  if (entry?.clock) return entry.clock;
  const slots=entry?.slots || [];
  if (slots.length<1 || slots.length>2 || (slots.length===2 && entry.breakMinutes)) return {};
  const [workFrom]=slots[0];
  const [,end]=slots.at(-1);
  const workTo=end==="24:00"?"00:00":end;
  const pauseFrom=slots.length===2?slots[0][1]:entry.breakStart || "";
  const pauseTo=slots.length===2?slots[1][0]:pauseFrom && duration((time(pauseFrom)+(entry.breakMinutes || 0))%1440).padStart(5,"0");
  const clock={workFrom,workTo,pauseFrom,pauseTo};
  return calculateWork(clock).minutes===workMinutes(entry)?clock:{};
}
function editDay(date) {
  const person=employee();
  const entry=person.days[date];
  const clock=savedClock(entry);
  const absence=entry?.dayAbsence;
  const previousMinutes=entry?workMinutes(entry):0;
  const keepPrevious=Boolean(previousMinutes && !clock.workFrom);
  const clockInput=(id,label)=>'<div class="field"><label for="'+id+'">'+label+'</label><input id="'+id+'" type="time" value="'+escapeHtml(clock[id] || "")+'"></div>';
  openDialog(swissDate(date),
    '<form id="dayForm"><div class="grid">'+clockInput("workFrom","Arbeit von")+clockInput("workTo","Arbeit bis")+
    clockInput("pauseFrom","Pause von")+clockInput("pauseTo","Pause bis")+'</div>'+
    '<p><strong>Arbeitsstunden pro Tag</strong> <output id="dailyHours" for="'+clockFields.join(" ")+'"></output></p>'+
    (keepPrevious?'<p class="muted">Bisherige Tagessumme ohne Einzelzeiten: '+duration(previousMinutes)+' h. Neue Uhrzeiten ersetzen die bisherige Summe.</p>':'')+
    '<div class="field"><label for="activity">Ausgeführte Tätigkeiten</label><textarea id="activity" maxlength="500" rows="3">'+escapeHtml(entry?.note || "")+'</textarea></div>'+
    '<div class="grid"><div class="field"><label for="absenceReason">Abwesenheitsgrund</label><select id="absenceReason"><option value="">Keine Abwesenheit</option>'+
    ABSENCE_REASONS.map(reason=>'<option'+(reason===absence?.reason?' selected':'')+'>'+reason+'</option>').join("")+'</select></div>'+
    '<div id="absencePartField" class="field" hidden><label for="absencePart">Dauer der Abwesenheit</label><select id="absencePart">'+
    Object.entries(ABSENCE_DAYS).map(([key,label])=>'<option value="'+key+'"'+(key===absence?.part?' selected':'')+'>'+label+'</option>').join("")+'</select></div></div>'+
    '<div id="absenceDetailField" class="field" hidden><label for="absenceDetail">Anderer Grund</label><input id="absenceDetail" maxlength="80" value="'+escapeHtml(absence?.detail || "")+'"></div>'+
    '<div id="absenceCreditField" class="field" hidden><label class="check"><input id="absenceCredit" type="checkbox" '+(creditedAbsenceMinutes(absence)?'checked':'')+'> Abwesenheit anrechnen</label><small>Ganzer Tag 8 h · Halber Tag 4 h</small></div>'+
    '<p id="dayError" class="alert" role="alert"></p><div class="actions">'+
    (entry?'<button type="button" class="danger" id="removeDay">Eintrag löschen</button>':'')+
    (entry && workMinutes(entry) && date<"2099-12-31"?'<button type="button" class="secondary" id="copyDay">Auf Folgetage kopieren</button>':'')+
    cancelButton+'<button type="submit" class="primary">Speichern</button></div></form>');
  function writeDay(next) {
    const days={...person.days};
    if (next) days[date]=next;
    else delete days[date];
    const employees=state.employees.map(item=>item.id===person.id?{...item,days}:item);
    if (save({...state,employees})) { $("dialog").close(); render(); }
  }
  if ($("removeDay")) $("removeDay").onclick=()=>{
    if (window.confirm("Diesen Tageseintrag löschen?")) writeDay(null);
  };
  if ($("copyDay")) $("copyDay").onclick=()=>copyDay(date,person);
  function readClock() {
    return Object.fromEntries(clockFields.map(id=>[id,$(id).value]));
  }
  function updateHours() {
    const reason=$("absenceReason").value;
    const fullDay=Boolean(reason && $("absencePart").value==="full");
    $("absencePartField").hidden=!reason;
    $("absenceDetailField").hidden=reason!=="Sonstiges";
    $("absenceCreditField").hidden=!reason || reason==="Ferien";
    $("absenceCredit").disabled=$("absenceCreditField").hidden;
    if ($("absenceCredit").disabled) $("absenceCredit").checked=false;
    for (const id of clockFields) $(id).disabled=fullDay;
    const result=fullDay?{minutes:0}:calculateWork(readClock());
    $("dayError").textContent=result.error || "";
    const credited=creditedAbsenceMinutes({reason,part:$("absencePart").value,credit:$("absenceCredit").checked});
    $("dailyHours").textContent=result.error ? "–" : duration(result.minutes ?? (keepPrevious?previousMinutes:0))+" h"+(!fullDay && result.minutes!=null && $("workTo").value<$("workFrom").value?" · Arbeitsende am Folgetag":"")+(credited?" · "+duration(credited)+" h angerechnet":"");
    return result;
  }
  for (const id of clockFields) $(id).oninput=updateHours;
  $("absenceReason").onchange=()=>{
    $("absenceCredit").checked=defaultAbsenceCredit($("absenceReason").value);
    updateHours();
  };
  $("absencePart").onchange=$("absenceCredit").onchange=updateHours;
  updateHours();
  $("dayForm").onsubmit=event=>{
    event.preventDefault();
    const result=updateHours();
    if (result.error) return;
    const note=$("activity").value.trim();
    const reason=$("absenceReason").value;
    const part=$("absencePart").value;
    const detail=reason==="Sonstiges"?$("absenceDetail").value.trim():"";
    const minutes=result.minutes ?? (keepPrevious?previousMinutes:0);
    if (!minutes && !reason) {
      $("dayError").textContent="Arbeitszeit oder einen Abwesenheitsgrund angeben.";
      return;
    }
    if (reason==="Sonstiges" && !detail) {
      $("dayError").textContent="Bitte den anderen Grund angeben.";
      return;
    }
    const dayAbsence=reason?{reason,part,detail,credit:$("absenceCredit").checked&&!$("absenceCredit").disabled}:null;
    const next={...entry,clock:result.minutes?readClock():{},workMinutes:minutes,note,dayAbsence};
    writeDay(next);
  };
}
function copyDay(date,person) {
  const source=person.days[date];
  const first=dateShift(date,1);
  openDialog("Auf Folgetage kopieren",
    '<p class="intro">Übernimmt die gespeicherten Arbeits- und Pausenzeiten sowie Tätigkeiten vom '+swissDate(date)+'. Einträge auf Zieltagen bleiben erhalten.</p>'+
    '<form id="copyForm"><div class="grid"><div class="field"><label for="copyStart">Erster Zieltag</label><input id="copyStart" type="date" required min="'+first+'" max="2099-12-31" value="'+first+'"></div>'+
    '<div class="field"><label for="copyEnd">Letzter Zieltag</label><input id="copyEnd" type="date" required min="'+first+'" max="2099-12-31" value="'+first+'"></div></div>'+
    '<p><label class="check"><input id="copyWeekend" type="checkbox"> Samstag und Sonntag einschliessen</label></p>'+
    '<p id="copyStatus" role="status"></p><div class="actions">'+cancelButton+'<button id="copySubmit" class="primary" type="submit">Kopieren</button></div></form>');
  function selection() {
    const start=$("copyStart").value, end=$("copyEnd").value;
    if (!start || !end || start<first || start>end || end>dateShift(start,30) || end>"2099-12-31") return null;
    return dateRange(start,end).filter(day=>$("copyWeekend").checked || isWeekday(day));
  }
  function preview() {
    const dates=selection();
    const skipped=dates?.filter(day=>person.days[day]).length || 0;
    const count=dates ? dates.length-skipped : 0;
    $("copySubmit").disabled=!count;
    $("copyStatus").textContent=dates ? count+" freie Zieltage · "+skipped+" bereits erfasst" : "Bitte einen gültigen Zeitraum von höchstens 31 Kalendertagen wählen.";
  }
  $("copyStart").onchange = () => {
    if ($("copyStart").value>$("copyEnd").value) $("copyEnd").value=$("copyStart").value;
    preview();
  };
  $("copyStart").oninput = preview;
  $("copyEnd").oninput = $("copyEnd").onchange = $("copyWeekend").onchange = preview;
  preview();
  $("copyForm").onsubmit = event => {
    event.preventDefault();
    const dates=selection();
    const latest=state.employees.find(item=>item.id===person.id);
    if (!dates || !latest) return;
    const days={...latest.days};
    const targets=dates.filter(day=>!days[day]);
    if (!targets.length) return;
    for (const target of targets) days[target]={clock:savedClock(source),workMinutes:workMinutes(source),note:source.note};
    const employees=state.employees.map(item=>item.id===person.id ? {...item,days} : item);
    if (save({...state,employees})) {
      $("dialog").close();
      render();
      notify(targets.length===1?"Arbeitszeit auf einen Folgetag kopiert.":"Arbeitszeit auf "+targets.length+" Folgetage kopiert.");
    }
  };
}

function openYearOverview() {
  const person=employee();
  if (!person) return;
  const months=MONTHS.map((name,index)=>({name,minutes:totalCountedMinutes(datesFor(person,state.year,index+1))}));
  const total=months.reduce((sum,{minutes})=>sum+minutes,0);
  const rows=months.map(({name,minutes})=>'<tr><th scope="row">'+name+'</th><td>'+duration(minutes)+' h</td></tr>').join("");
  openDialog("Jahresübersicht "+state.year,
    '<p class="intro">'+escapeHtml(person.name)+' · Arbeitsstunden inkl. angerechneter Abwesenheiten</p>'+
    '<table class="year-summary"><thead><tr><th scope="col">Monat</th><th scope="col">Stunden total</th></tr></thead>'+
    '<tbody>'+rows+'</tbody><tfoot><tr><th scope="row">Jahressumme</th><td>'+duration(total)+' h</td></tr></tfoot></table>'+
    '<div class="actions">'+closeButton+'</div>');
}
function reportForSelection() {
  const person = employee();
  const days = datesFor(person,state.year,state.month);
  const month = MONTHS[state.month-1]+" "+state.year;
  const basename = person.name.normalize("NFKD").replace(/\p{Mark}/gu,"").replace(/[^a-zA-Z0-9]+/g,"_").replace(/^_|_$/g,"") || "Mitarbeiter";
  return {name:person.name,month,days,filename:"Navolta_Arbeitszeit_"+state.year+"-"+pad(state.month)+"_"+basename+".pdf"};
}
const splitLines = (value, limit) => String(value).split(/\r?\n/).flatMap(line => {
  const lines = [];
  let rest = line;
  while (rest.length > limit) {
    const space = rest.lastIndexOf(" ",limit);
    const cut = space > 0 ? space : limit;
    lines.push(rest.slice(0,cut));
    rest = rest.slice(cut).trimStart();
  }
  return [...lines,rest];
});
const winAnsi = {"€":128,"’":146,"“":147,"”":148,"•":149,"–":150,"—":151,"…":133};
function pdfString(value) {
  return Array.from(String(value).normalize("NFC"), char => {
    if (char === "−") return "-";
    const code = winAnsi[char] ?? char.charCodeAt(0);
    if (code >= 32 && code <= 126) return /[()\\]/.test(char) ? "\\"+char : char;
    return code >= 160 && code <= 255 || winAnsi[char] ? "\\"+code.toString(8).padStart(3,"0") : "?";
  }).join("");
}
const bytesFromBinary = str => Uint8Array.from(str,ch=>ch.charCodeAt(0));
async function makePdf(report) {
  const image = $("logo");
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext("2d").drawImage(image,0,0);
  const jpeg = atob(canvas.toDataURL("image/jpeg",.92).split(",")[1]);
  const objects = ["", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    "<< /Type /XObject /Subtype /Image /Width "+canvas.width+" /Height "+canvas.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpeg.length+" >>\nstream\n"+jpeg+"\nendstream"];
  const navy = ".04 .16 .26";
  const muted = ".25 .35 .42";
  const grey = ".94 .96 .98";
  let commands = [];
  let y;
  const pages = [];
  const text = (value,x,top,size=9,bold=false,color=navy) => commands.push("BT /"+(bold?"B":"R")+" "+size+" Tf "+color+" rg 1 0 0 1 "+x+" "+(842-top)+" Tm ("+pdfString(value)+") Tj ET");
  const rect = (x,top,w,h,color) => commands.push(color+" rg "+x+" "+(842-top-h)+" "+w+" "+h+" re f");
  function startPage() {
    commands = [];
    pages.push(commands);
    commands.push("q 142 0 0 "+(142*canvas.height/canvas.width).toFixed(2)+" 419 781 cm /Logo Do Q");
    text("Arbeitszeiterfassung",35,60,24,true);
    text(report.month,36,83,14,true);
    for (const [i,line] of splitLines(report.name,64).entries()) text(line,36,103+i*14,11);
    y = 131;
  }
  const xs = [43,104,192,404];
  const headings = ["Datum","Stunden total","Ausgeführte Tätigkeiten","Abwesenheit"];
  function tableHead() {
    rect(35,y,525,22,".87 .93 .97");
    headings.forEach((head,i)=>text(head,xs[i],y+14,9,true));
    y += 22;
  }
  startPage();
  tableHead();
  for (const {date,weekday,entry} of report.days) {
    const tasks = splitLines(entry?.note || "",34);
    const absence = splitLines(absenceLabel(entry),23);
    const lines = Math.max(tasks.length,absence.length);
    for (let offset=0;offset<lines;offset+=50) {
      const count=Math.min(50,lines-offset);
      const height=count*11+9;
      if (y+height > 783) { startPage(); tableHead(); }
      if ([0,6].includes(weekday)) rect(35,y,525,height,grey);
      rect(35,y+height-1,525,.5,".86 .90 .93");
      text(swissDate(date).slice(0,6),xs[0],y+13,9,true);
      if (entry && offset===0) text(duration(countedMinutes(entry))+" h",xs[1],y+13,9,true);
      tasks.slice(offset,offset+count).forEach((line,i)=>text(line,xs[2],y+13+i*11));
      absence.slice(offset,offset+count).forEach((line,i)=>text(line,xs[3],y+13+i*11));
      y += height;
    }
  }
  pages.forEach((content,index)=>{
    commands=content;
    if (index===pages.length-1) {
      text("Gesamtstunden   "+duration(totalCountedMinutes(report.days))+" h",xs[0],794,9,true);
    }
    rect(35,800,525,.65,".78 .84 .89");
    text("Navolta AG · Monatsrapport",36,816,8,false,muted);
    text("Seite "+(index+1)+" / "+pages.length,508,816,8,false,muted);
  });
  const pageIds = pages.map(content=>{
    const stream=content.join("\n");
    objects.push("<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream");
    const ref=objects.length;
    objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 3 0 R /B 4 0 R >> /XObject << /Logo 5 0 R >> >> /Contents "+ref+" 0 R >>");
    return objects.length+" 0 R";
  });
  objects[0]="<< /Type /Catalog /Pages 2 0 R >>";
  objects[1]="<< /Type /Pages /Kids ["+pageIds.join(" ")+"] /Count "+pages.length+" >>";
  let output="%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const offsets = ["0000000000 65535 f \n"];
  objects.forEach((object,i)=>{
    offsets.push(String(output.length).padStart(10,"0")+" 00000 n \n");
    output+=(i+1)+" 0 obj\n"+object+"\nendobj\n";
  });
  const xref=output.length;
  output+="xref\n0 "+offsets.length+"\n"+offsets.join("")+"trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";
  return bytesFromBinary(output);
}
function download(contents,filename,mime) {
  const url=URL.createObjectURL(new Blob([contents],{type:mime}));
  const anchor=document.createElement("a");
  anchor.href=url; anchor.download=filename;
  document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const base64 = bytes => {
  let value="";
  for (let start=0; start<bytes.length; start+=8192) value+=String.fromCharCode(...bytes.subarray(start,start+8192));
  return btoa(value);
};
const subjectFor = report => "Arbeitszeiterfassung "+report.month+" – "+report.name;
const bodyFor = report => "Guten Tag\n\nIm Anhang sende ich Ihnen meine Arbeitszeiterfassung für "+report.month+" mit den Arbeitsstunden und ausgeführten Tätigkeiten.\n\nMit freundlichen Grüssen\n"+report.name;

const utfBase64 = value => base64(new TextEncoder().encode(value));
const fold = value => value.match(/.{1,76}/g)?.join("\r\n") || "";
function saveEml(report,pdf) {
  const boundary="Navolta-Monatsrapport-"+Date.now();
  const subject=Array.from(subjectFor(report)).reduce((chunks,char,i)=>{
    if (i%18===0) chunks.push("");
    chunks[chunks.length-1]+=char;
    return chunks;
  },[]).map(chunk=>"=?UTF-8?B?"+utfBase64(chunk)+"?=").join("\r\n ");
  const eml=[
    "X-Unsent: 1",
    "To: "+RECIPIENTS.join(", "),
    "Subject: "+subject,
    "MIME-Version: 1.0",
    'Content-Type: multipart/mixed; boundary="'+boundary+'"',
    "",
    "--"+boundary,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    fold(utfBase64(bodyFor(report).replace(/\n/g,"\r\n"))),
    "--"+boundary,
    'Content-Type: application/pdf; name="'+report.filename+'"',
    'Content-Disposition: attachment; filename="'+report.filename+'"',
    "Content-Transfer-Encoding: base64",
    "",
    fold(base64(pdf)),
    "--"+boundary+"--",
    ""
  ].join("\r\n");
  download(eml,report.filename.replace(/\.pdf$/,".eml"),"message/rfc822");
}
function openMail() {
  const report=reportForSelection();
  const mailto="mailto:"+RECIPIENTS.join(",")+"?subject="+encodeURIComponent(subjectFor(report))+"&body="+encodeURIComponent(bodyFor(report).replace(/\n/g,"\r\n"));
  openDialog("Per E-Mail senden",
    '<p><strong>An</strong><br>'+RECIPIENTS.join(", ")+'</p>'+
    '<p>Die E-Mail-Datei enthält Betreff, Nachricht und den PDF-Anhang. Öffne sie in deiner Mail-App und sende sie mit deinem eigenen Konto.</p>'+
    '<p id="emailStatus" role="status">E-Mail-Datei wird erstellt …</p>'+
    '<details><summary>Über die Standard-Mail-App</summary><p>Falls deine Mail-App die E-Mail-Datei ohne Sendefunktion öffnet, öffne eine neue Nachricht mit den vorausgefüllten Empfängern. Das PDF wird heruntergeladen und kann angefügt werden.</p>'+
    '<p><a id="standardMail" href="'+escapeHtml(mailto)+'" hidden>Mail-App öffnen und PDF herunterladen</a></p></details>'+
    '<div class="actions">'+closeButton+'<button id="downloadEmail" class="primary" type="button">E-Mail-Datei herunterladen</button></div>');
  const button=$("downloadEmail"), status=$("emailStatus"), standard=$("standardMail");
  let pdf;
  button.onclick=async()=>{
    button.disabled=true;
    try {
      pdf ||= await makePdf(report);
      saveEml(report,pdf);
      standard.hidden=false;
      status.textContent="E-Mail-Datei mit PDF-Anhang zum Download bereit.";
    } catch { status.textContent="Die E-Mail-Datei konnte nicht erstellt werden. Bitte erneut versuchen."; }
    finally { button.disabled=false; }
  };
  standard.onclick=()=>download(pdf,report.filename,"application/pdf");
  button.click();
}
function openWhatsApp() {
  const report=reportForSelection();
  const message=bodyFor(report);
  const url="https://wa.me/?text="+encodeURIComponent(message);
  openDialog("Per WhatsApp senden",
    '<p id="whatsappStatus" role="status">PDF wird erstellt …</p>'+
    '<p><a id="whatsappWeb" href="'+escapeHtml(url)+'" target="_blank" rel="noopener noreferrer" hidden>WhatsApp öffnen und PDF herunterladen</a></p>'+
    '<div class="actions">'+closeButton+'<button id="shareWhatsApp" class="primary" type="button" hidden>PDF teilen</button></div>');
  const status=$("whatsappStatus"), native=$("shareWhatsApp"), web=$("whatsappWeb");
  void (async()=>{
    let pdf;
    try { pdf=await makePdf(report); }
    catch { status.textContent="Das PDF konnte nicht erstellt werden. Bitte die Seite neu laden und erneut versuchen."; return; }
    const shareData={files:[new File([pdf],report.filename,{type:"application/pdf"})],title:subjectFor(report),text:message};
    const canShare=typeof navigator.share==="function" && navigator.canShare?.(shareData);
    web.hidden=false;
    native.hidden=!canShare;
    status.textContent=canShare ? "«PDF teilen» wählen und im Teilen-Menü WhatsApp und den gewünschten Chat auswählen." : "WhatsApp öffnen, den gewünschten Chat auswählen und das heruntergeladene PDF anfügen.";
    web.onclick=()=>download(pdf,report.filename,"application/pdf");
    if (canShare) native.onclick=async()=>{
      native.disabled=true;
      try {
        await navigator.share(shareData);
        status.textContent="Den Versand im ausgewählten Chat abschliessen.";
      } catch(error) {
        if (error.name!=="AbortError") status.textContent="Das Teilen-Menü konnte nicht geöffnet werden. WhatsApp über den Link öffnen und das PDF anfügen.";
      } finally { native.disabled=false; }
    };
  })();
}
$("month").replaceChildren(...MONTHS.map((month,index)=>new Option(month,index+1)));
$("employee").onchange=event=>updateSelection({selected:event.target.value});
$("month").onchange=event=>updateSelection({month:Number(event.target.value)});
$("year").replaceChildren(...Array.from({length:100},(_,i)=>new Option(2000+i,2000+i)));
$("year").onchange=event=>updateSelection({year:Number(event.target.value)});
$("today").onclick=()=>updateSelection({year:Number(now.slice(0,4)),month:Number(now.slice(5,7))});
$("newEmployee").onclick=()=>profileEditor();
$("renameEmployee").onclick=()=>profileEditor(employee());
$("days").onclick=event=>{
  const button=event.target.closest("button[data-date]");
  if (button) editDay(button.dataset.date);
};
$("pdf").onclick=async event=>{
  const button=event.currentTarget;
  const report=reportForSelection();
  button.disabled=true;
  try { download(await makePdf(report),report.filename,"application/pdf"); }
  catch { notify("Das PDF konnte nicht erstellt werden. Bitte die Seite neu laden und erneut versuchen.",true); }
  finally { render(); }
};
$("yearOverview").onclick=openYearOverview;
$("mail").onclick=openMail;
$("whatsapp").onclick=openWhatsApp;
const installationGuide =
  '<p><strong>iPhone / iPad:</strong> Die Zeiterfassung in Safari öffnen. Im Teilen-Menü <strong>Zum Home-Bildschirm</strong> wählen. Falls angezeigt, <strong>Als Web-App öffnen</strong> aktivieren und <strong>Hinzufügen</strong> tippen.</p>'+
  '<p><strong>Android:</strong> Die Zeiterfassung in Chrome öffnen. Im Menü <strong>Zum Startbildschirm hinzufügen</strong> oder <strong>App installieren</strong> wählen und bestätigen.</p>';
const installButton=$("install");
let installPrompt;
installButton.hidden=matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault();
  installPrompt=event;
});
window.addEventListener("appinstalled",()=>{
  installPrompt=undefined;
  installButton.hidden=true;
});
installButton.onclick=async()=>{
  if (installPrompt) {
    const prompt=installPrompt;
    installPrompt=undefined;
    try {
      await prompt.prompt();
      return;
    } catch { /* Some browsers only offer installation through their own menu. */ }
  }
  openDialog("App auf dem Home-Bildschirm",installationGuide+'<div class="actions">'+closeButton+'</div>');
};
$("help").onclick=()=>openDialog("Anleitung",
  '<ol><li>Mitarbeiterprofil, Monat und Jahr auswählen. Mit «Neu» kannst du ein weiteres Mitarbeiterprofil erstellen.</li><li>Beim gewünschten Datum <strong>Erfassen</strong> wählen. Arbeitsbeginn und Arbeitsende eingeben. Für eine Pause Beginn und Ende angeben, sonst beide Pausenfelder leer lassen. Die App zieht die Pause ab und berechnet die Tagessumme. Liegt das Arbeitsende vor dem Arbeitsbeginn, endet die Schicht am Folgetag. Danach die Tätigkeiten beschreiben.</li><li>Bei Abwesenheit den Grund und «Ganzer Tag» oder «Halber Tag» wählen. Für einen halben Tag die tatsächlich geleistete Arbeitszeit wie gewohnt erfassen. Der Abwesenheitsgrund erscheint in der Tageszeile und im PDF. Bei Krankheit, Militär und vergleichbaren Gründen zählt die App standardmässig 8 Stunden für einen ganzen Tag oder 4 Stunden für einen halben Tag. Die Anrechnung lässt sich pro Eintrag anpassen. Ferien bleiben ohne Anrechnung. Arbeitsfrei, unbezahlter Urlaub und Sonstiges starten ohne Anrechnung.</li><li>Mit <strong>Auf Folgetage kopieren</strong> lassen sich Arbeitsstunden und Tätigkeiten übernehmen.</li><li><strong>Jahresübersicht</strong> zeigt die Arbeitsstunden aller zwölf Monate und die Jahressumme für die ausgewählte Person. Im Monats-PDF stehen die Gesamtstunden unten links.</li><li>Den Monatsrapport als PDF herunterladen oder über <strong>Per E-Mail</strong> bzw. <strong>Per WhatsApp</strong> teilen. Die E-Mail-Datei enthält die Empfänger und den PDF-Anhang. Für WhatsApp im Teilen-Menü den Chat auswählen oder das heruntergeladene PDF in WhatsApp anfügen.</li></ol><h3>App auf dem Home-Bildschirm</h3>'+installationGuide+'<div class="actions">'+closeButton+'</div>');
render();
if (!storageAvailable) notify("Der Browser blockiert die lokale Speicherung. Bitte den Link in einem normalen Browserfenster öffnen.",true);

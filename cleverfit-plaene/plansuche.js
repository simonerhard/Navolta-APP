import {findAll,terms} from './suche.js';
const field=document.createElement('input'),box=document.createElement('div');
field.type='search';field.id='planText';field.placeholder='Suchen · Steckdose 47F1, P11 …';
field.setAttribute('aria-label','Freitextsuche in den Installationsplänen');
field.autocomplete='off';field.enterKeyHint='search';
field.style.cssText='width:min(219px,94vw);min-width:0;padding:8px 10px;border:1px solid #5199ae;border-radius:8px;background:white;color:#123249;font:500 14px system-ui';
box.id='planMatches';box.hidden=true;
box.style.cssText='position:fixed;z-index:1100;overflow:auto;overscroll-behavior:contain;background:white;color:#18354c;border-radius:10px;box-shadow:0 6px 30px #0c304b50;padding:6px;box-sizing:border-box;font:13px system-ui';
pick.before(field);document.body.append(box);
let target=null,results=[],cursor=0;
function hide(){box.hidden=true;field.setAttribute('aria-expanded','false')}
function reset(){field.value='';target=null;hide()}
window.resetPlanField=k=>{field.hidden=!instKeys.includes(k);reset()};
window.resetPlanField(key);
const norm=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
function matches(q){
 const f=findAll(q).filter(d=>!d.page&&d.xyz);
 cables.forEach(([u,v,title],i)=>{
  if(norm(q)&&terms(q).every(w=>norm(title).includes(w)))f.push({k:'ist',id:title.split(' ')[0],label:'Leitungsangabe · '+title,feed:i+1,xyz:[(u-901)/157.5,(7652-v)/157.5,0]})
 });
 const score=d=>d.feed?25:(norm(d.id)===norm(q)?0:8)+(d.k===key?0:4)+(d.device?0:d.feed?2:1);
 return f.sort((a,b)=>score(a)-score(b))
}
function select(d){
 if(!d)return;
 const q=field.value;
 if(key!==d.k)openPlan(d.k);
 if(routes[key]?.active)$('wayStart').click();
 pick.value=feedPick.value='';window.clearSpeaker?.();window.clearPlanLamp?.();
 if(d.device){pick.value=String(d.point);pick.onchange()}
 else if(d.feed){feedPick.value=String(d.feed);feedPick.onchange()}
 else if(d.source==='Audio')window.chooseSpeaker(d.id);
 else if(d.source==='Licht')window.selectPlanLamp(d.id);
 else if(d.uv)centrePoint(...d.uv);
 else projectPoint(d.xyz[0],d.xyz[1]);
 target=d;field.value=q;hide();field.blur();
 $('hint').textContent=d.label+(d.feed?' · 3D zeigt den Bodenpunkt':'')
}
const previous=window.cfDetail;
window.cfDetail=file=>{
 if(target&&target.k===key&&!target.device&&!['Audio','Licht'].includes(target.source)){
  const [x,y,z]=target.xyz;window.cfJump(file,{x,y,z,id:target.feed?'Planpunkt '+target.id:target.id});return true
 }
 return previous(file)
};
function locate(){
 const r=field.getBoundingClientRect(),width=Math.min(460,innerWidth-16);
 box.style.width=width+'px';box.style.left=Math.max(8,Math.min(r.left,innerWidth-width-8))+'px';
 box.style.top=r.bottom+4+'px';box.style.maxHeight=Math.min(355,Math.max(90,innerHeight-r.bottom-18))+'px'
}
function mark(){[...box.children].forEach((b,i)=>b.style.background=i===cursor+1?'#dcf2f7':'white')}
function show(){
 const q=field.value.trim();if(!q){hide();return}
 results=matches(q);cursor=0;box.replaceChildren();const head=document.createElement('div');
 head.style.cssText='padding:7px 9px;font-weight:700;color:#006688';
 head.textContent=results.length?results.length+' Treffer · '+names[key]+' zuerst':'Keine Treffer · Kennzeichen oder Raum prüfen';
 box.append(head);
 for(const d of results){
  const b=document.createElement('button');b.type='button';b.style.cssText='display:block;width:100%;text-align:left;white-space:normal;border:0;border-bottom:1px solid #dce6ed;border-radius:0;padding:9px;font:600 13px/1.5 system-ui;color:#103753';
  const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;border-bottom:1px solid #dce6ed;gap:4px;padding-right:4px';
  b.style.background='transparent';b.style.border='0';b.style.flex='1';b.style.minWidth='0';
  b.textContent=d.label;b.onclick=()=>select(d);row.append(b);
  for(const [name,file] of [['3D','modell'],['Rundgang','rundgang']]){
   const jump=document.createElement('button');jump.type='button';jump.textContent=name;
   jump.setAttribute('aria-label',name+' · '+d.label);
   jump.style.cssText='padding:9px 6px;color:#fff;background:'+(file==='modell'?'#075774':'#006559')+';font:600 12px system-ui;border:0;border-radius:6px';
   jump.onclick=()=>{select(d);intoDetail(file)};row.append(jump)
  }
  box.append(row)
 }
 mark();box.hidden=false;box.scrollTop=0;field.setAttribute('aria-expanded','true');locate()
}
field.oninput=()=>{target=null;if(!field.value.trim()){target=null;pick.value=feedPick.value="";window.clearSpeaker?.();window.clearPlanLamp?.();pointer.hidden=true}show()};field.onfocus=show;
field.onkeydown=e=>{
 e.stopPropagation();
 if(e.key==='Escape'){hide();field.blur();return}
 if(e.key==='Enter'){e.preventDefault();if(field.value.trim())select(results[cursor]);return}
 if(!box.hidden&&results.length&&['ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();cursor=(cursor+(e.key==='ArrowDown'?1:-1)+results.length)%results.length;mark();box.children[cursor+1].scrollIntoView({block:'nearest'})
 }
};
document.addEventListener('pointerdown',e=>{if(e.target!==field&&!box.contains(e.target))hide()});
document.addEventListener('focusin',e=>{if(e.target!==field&&!box.contains(e.target))hide()});
$('waybar').addEventListener('change',e=>{if(e.target!==field)reset()});
$('fit').addEventListener('click',reset);
addEventListener('resize',()=>{if(!box.hidden)locate()})

const initialQuery=new URLSearchParams(location.search).get('suche')?.trim().slice(0,90);
if(initialQuery&&instKeys.includes(key)){
 field.value=initialQuery;show();if(results.length)select(results[0])
}

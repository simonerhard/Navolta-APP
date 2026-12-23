import {findAll,terms,entries} from './suche.js';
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
 else if(d.source==='Licht'){window.selectPlanLamp(d.id);if(d.uv)centrePoint(...d.uv);else projectPoint(...d.xyz)}
 else if(d.uv)centrePoint(...d.uv);
 else projectPoint(d.xyz[0],d.xyz[1]);
 target=d;field.value=q;hide();field.blur();
 $('hint').textContent=d.label+(d.feed?' · 3D zeigt den Bodenpunkt':'')
}
const previous=window.cfDetail;
window.cfDetail=file=>{
 if(target&&target.k===key&&!target.device&&target.source!=='Audio'){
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

// Symbolzentren je Plan. Die Gerätezuordnung stammt ausschliesslich aus dem Register.
import {fields} from './lesefelder.js';
const spots={ist:[],isw:[],iba:[],power:[],light:[]};
for(const d of entries){
 if(!d.xyz||d.page||d.source==='G-002')continue;
 const [x,y]=d.xyz,[u,v]=d.uv||[901+157.5*x,7652-157.5*y];
 spots[d.k].push({d,x:u/12600,y:v/7874});
 if(d.source==='Licht'||d.source==='Modell'){
  spots.power.push({d,x:(373.5+60*x)/5400,y:(2918.5-60*y)/3000});
  if(d.source==='Licht')spots.light.push({d,x:(373.5+60*x)/5400,y:(2897-60*y)/3000})
 }
}
for(const [u,v,t,turn,top,mid,low] of fields){
 const a=t===2?82:62;
 spots.ist.push({x:u/12600,y:v/7874,rx:(turn?38:a)/12600,ry:(turn?a:38)/7874,
 d:{title:'Leitungsangabe',id:mid,f:mid,room:top,note:low,field:true}})
}
const tip=document.createElement('div'),halo=document.createElement('div');
tip.setAttribute('role','tooltip');tip.id='symbolInfo';
tip.style.cssText='position:absolute;z-index:44;pointer-events:none;background:#0b293ff7;color:white;border:1px solid #71939d;border-left:4px solid #35dec5;border-radius:10px;padding:10px 13px;box-shadow:0 5px 20px #00183144;font:13px/1.45 system-ui;max-width:min(322px,96%);overflow-wrap:anywhere;max-height:96%;overflow:hidden';
halo.style.cssText='position:absolute;z-index:43;pointer-events:none;width:30px;height:30px;transform:translate(-50%,-50%);border:2px solid #007369;box-shadow:0 0 0 2px white,inset 0 0 0 2px white;border-radius:50%';
view.append(halo,tip);
let lastHit='';
function dismiss(){
 tip.hidden=halo.hidden=true;lastHit='';view.style.cursor=''
}
dismiss();window.cfDismissSymbol=dismiss;
const register=new Map(entries.filter(d=>d.device).map(d=>[d.point,d]));
function describe(d,index){
 const line=(s,style)=>{if(!s)return;const el=document.createElement('div');el.textContent=s;el.style.cssText=style;tip.append(el)};
 const name=d.source==='Audio'?'Lautsprecher · '+d.title:d.device&&d.point<=42?'Abzweigdose · '+d.title:d.title;
 const numbers=d.f?.match(/\d+F\d+/g)||[];
 const check=numbers.length>1||d.tag==='Prüfen'||(d.tag==='Symbolnähe'&&!d.via)||/Einzelabgang prüfen/i.test(d.note);
 const parentBox=register.get(d.via),point=register.get(d.point);
 const info=numbers.length?'Sicherung'+(numbers.length>1?'en':'')+' · '+numbers.join(' / ')+(check?' · prüfen':''):d.k==='ist'||d.field?(d.id.startsWith('NL')?'Notbeleuchtung · NLA':d.f==='XXFX'?'Im Plan als XXFX bezeichnet':'Sicherung nicht zugeordnet'):d.k==='iba'?(d.f||'Brandmeldeanlage'):d.f||'Schwachstrom';
 line(name+(d.field?'':' · '+d.id),'font-weight:700;font-size:15px;'+(index?'margin-top:8px;padding-top:6px;border-top:1px solid #ffffff45':''));
 line(info,'font-size:16px;font-weight:750;color:'+(check||!numbers.length?'#ffd381':'#65f2d6'));
 if(parentBox)line('UV Clever Fit → '+(parentBox.title.startsWith('AD')?parentBox.title:'Dose')+' P'+d.via+' · '+parentBox.note.split(' · ').at(-1),'color:#c6f7f3');
 if(d.f==='53F1'&&d.source==='Licht')line('UV Clever Fit · Strang 17','color:#c6f7f3');
 const connection=d.k!=='ist'&&!numbers.length?'':d.f&&d.f!=='…'&&!numbers.length?d.f:d.f?.includes('UV')?'UV Clever Fit':'';
 line([connection,d.room,d.sec?'S'+d.sec:'',d.device||d.field?d.note:point?'P'+d.point+' · '+point.note.split(' · Bezug')[0]:'',d.source==='FWLP'?d.note:d.source==='Audio'?'Audio · Plan 500':''].filter(Boolean).join(' · '),'color:#d0e4ef');
 if(d.tag==='Symbolnähe'&&d.via)line('Modellposition am Plansymbol prüfen','color:#ffd381;font-size:12px');
 if(!d.uv&&!d.field&&instKeys.includes(key))line('Modellposition','color:#bdd2dd;font-size:12px')
}
function inspect(e){
 if(!spots[key]||routes[key]?.active||touches.size||e.target.closest?.('button:not(#plan button)'))return dismiss();
 const r=plan.getBoundingClientRect(),vr=view.getBoundingClientRect();
 const x=e.clientX-r.left,y=e.clientY-r.top,scale=r.width/(instKeys.includes(key)?12600:14175);
 if(x<0||y<0||x>r.width||y>r.height)return dismiss();
 const radius=Math.max(e.pointerType==='touch'?18:8,Math.min(54,scale*21)),near=[];
 for(const s of spots[key]){
  const dx=Math.abs(x-s.x*r.width),dy=Math.abs(y-s.y*r.height);
  if(s.rx){if(dx<=s.rx*r.width&&dy<=s.ry*r.height)near.push({s,dist:0});continue}
  if(dx>radius||dy>radius)continue;
  const dist=Math.hypot(dx,dy);if(dist<=radius)near.push({s,dist})
 }
 if(!near.length)return dismiss();
 near.sort((a,b)=>a.dist-b.dist||Number(b.s.d.device)-Number(a.s.d.device));
 const first=near[0],hits=near.filter(a=>!(a.s.d.source==='Modell'&&a.s.d.point&&near.some(b=>b.s.d.device&&b.s.d.point===a.s.d.point&&b.dist<=a.dist+2))&&a.dist-first.dist<=Math.max(2,e.pointerType==='touch'?7:3)).slice(0,3);
 if(!hits.length)hits.push(first);
 const sig=key+first.s.x+','+first.s.y+hits.map(a=>a.s.d.source+':'+a.s.d.id).join('/');
 if(lastHit!==sig){
  lastHit=sig;tip.replaceChildren();hits.forEach(({s},i)=>describe(s.d,i));
  if(hits.length>1){const hint=document.createElement('div');hint.textContent='Mehrere Einträge an dieser Stelle';hint.style.color='#ffd381';tip.append(hint)}
 }
 tip.hidden=halo.hidden=false;view.style.cursor='pointer';
 const px=r.left-vr.left+first.s.x*r.width,py=r.top-vr.top+first.s.y*r.height;
 halo.style.left=px+'px';halo.style.top=py+'px';
 const W=tip.offsetWidth,H=tip.offsetHeight;
 const left=px+W+28<=vr.width?px+22:px-W-28>=0?px-W-22:px-W/2;
 const top=left<=px&&left+W>=px?(py-H>32?py-H-26:py+26):py-H/2;
 tip.style.left=Math.max(4,Math.min(vr.width-W-4,left))+'px';
 tip.style.top=Math.max(4,Math.min(vr.height-H-4,top))+'px'
}
view.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&!e.buttons)inspect(e)});
view.addEventListener('pointerdown',dismiss);
view.addEventListener('pointerup',e=>{if(!moved&&e.button===0)inspect(e)});
view.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')dismiss()});
view.addEventListener('pointercancel',dismiss);
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
document.addEventListener('pointerdown',e=>{if(!view.contains(e.target))dismiss()});

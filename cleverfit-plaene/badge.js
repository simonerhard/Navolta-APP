import * as T from './three.js';
import {unit,clockLeft,valid} from './wellness.js';
import {items} from './elektropunkte.js';
export function badgeSystem({vending,sessions,showLogic,scene,entries,go,showDoor,grant,log,draw,stop,showGear,where,enabled}){
 const readers=items.filter(d=>/Badge/i.test(d.title));
 const names=['Drehkreuz · Eingang','Drehkreuz · Ausgang','Massage','Solarium 2','Solarium 1','Training · Lesetest','Lounge · Wasser / Selecta','Wasser rechts','Wasser links'];
 const doors={A4:2,A5:1,A6:0};
 const extra=[[3,37.72,18.64],[4,37.72,20.72],[5,37.72,24.73],[7,39.64,18.35],[10,47.99,4.73],[13,16.61,41.71]];
 const mounts=new Map(),taps=new Map();
 function marker(id,x,y,z,rot){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.z=rot;scene.add(g);
  const base=new T.Mesh(new T.BoxGeometry(.08,.032,.117),new T.MeshStandardMaterial({color:0x112435}));g.add(base);if(id==='A9'||id==='A10'){base.visible=false;g.position.y=7.208;g.position.z-=.018}
  const led=new T.Mesh(new T.BoxGeometry(.052,.036,.011),new T.MeshBasicMaterial({color:0x42c8ff}));led.position.z=.033;g.add(led);
  for(const o of [base,led])o.userData.badge=id;
  mounts.set(id,led)
 }
 for(const [i,x,y] of extra){
  const d=entries[i],id='T'+i;readers.push({id,xyz:[x,y,1.12],mesh:[]});names.push(d.name);doors[id]=i;
  const side=x>d.a?1:-1;
  marker(id,d.a+.055*side,d.b+.39,1.12,Math.PI/2);
  const leaf=d.leaves[0].hinge;leaf.updateWorldMatrix(true,false);leaf.attach(mounts.get(id).parent)
 }
 for(const d of readers){
  for(const i of d.mesh)taps.set(i,d.id);
  if(d.id.startsWith('T'))continue;
  const [x,y,z]=d.xyz;
  if(d.id==='A2'||d.id==='A3')marker(d.id,x+(d.id==='A2'?-.036:.036),y,z,Math.PI/2);
  else if(d.id in doors)marker(d.id,x+.03,y,z,Math.PI/2);
  else if(d.id==='A7')marker(d.id,x-.085,y,z,Math.PI/2);
  else marker(d.id,x,Math.min(y,7.07),z,0)
 }
 for(const [key,index] of Object.entries(doors)){
  const d=entries[index],r=readers.find(v=>v.id===key);
  d.reader=key;
  // Positive on the corridor (reader) side, negative inside the room.
  const sign=Math.sign(r.xyz[0]-d.a);
  d.accessSide=a=>(a-d.a)*sign;
 }
 const toolbar=document.createElement('button');toolbar.id='badgeBtn';toolbar.textContent='Badge';
 document.getElementById('theke').after(toolbar);
 const ui=document.createElement('aside');ui.id='badge45';ui.hidden=true;
 ui.innerHTML=`<style>
 #badge45,#badgeNear{position:fixed;z-index:11;bottom:15%;left:50%;transform:translateX(-50%);background:#10283df5;color:#fff;border:1px solid #7494ac;border-radius:14px;padding:12px;max-width:92vw;font:13px system-ui}
 #badge45{bottom:10px;width:min(445px,94vw);box-sizing:border-box;box-shadow:0 6px 30px #0005}
 #badge45 div{display:flex;align-items:center;gap:6px;margin-top:5px}#badge45 b{flex:1}
 #badge45 button,#badge45 select{border-radius:8px;background:#234761;padding:9px 10px;min-height:38px;border:1px solid #54728c;color:white;font:600 13px system-ui;min-width:0}
 #badge45 select{flex:1;background:#f0f6fb;color:#10283d}#badge45 #present45,#badgeNear{background:#007762;color:white}
 #badge45 small{display:block;color:#d1e6f3;margin-top:8px}#badge45 [hidden],#badge45[hidden],#badgeNear[hidden]{display:none!important}
 #badge45 #result45{font-size:13px;font-weight:600;color:#a5fbd8}
 @media(max-height:500px){#badge45{left:auto;right:7px;transform:none;width:45vw;max-height:65vh;overflow:auto}}
 </style><div><b>Virtueller Badge · Simulation</b><button id="dismiss45">Schliessen</button></div>
 <div><select aria-label="Badgeleser">${readers.map((r,i)=>'<option value="'+r.id+'">'+r.id+' · '+names[i]+'</option>').join('')}</select><button id="visit45">Zum Leser</button></div>
 <div><button id="present45">Badge vorhalten</button><button id="stop45" hidden>Wasser stoppen</button><button id="turn45" hidden>Durchgehen</button></div>
 <div id="beds46" hidden style="flex-wrap:wrap"><label>Laufzeit <input id="seconds46" type="number" min="1" max="3600" step="1" style="width:63px;font:inherit;padding:7px;border-radius:6px" value="30"> s</label><button id="start46">Badge · Start</button><button id="end46">Stopp</button><button id="see46">Zum Gerät</button><button id="logic46">SPS</button></div>
 <small id="time46" hidden></small>
 <div id="choice45"  hidden><button>Wasser links</button><button>Wasser rechts</button><button id="selecta51">Selecta</button></div>
 <small id="result45" role="status">Leser auswählen und «Zum Leser» antippen.</small><small>Nur Modell · Funktionen der Leser sind angenommen.</small>`;
 const quick=document.createElement('button');quick.id='badgeNear';quick.hidden=true;document.body.append(ui,quick);
 const q=s=>ui.querySelector(s),sel=q('select'),output=q('#result45');
 let near='',until=0,flow=null;
 const tag=id=>names[readers.findIndex(d=>d.id===id)];
 const input=q('#seconds46');
 function bedUI(){
  const d=unit(sel.value);
  q('#beds46').hidden=q('#time46').hidden=!d;
  q('#present45').textContent=d?'Badge · Nur Tür':'Badge vorhalten';
  if(!d)return;
  input.value=d.seconds;refreshBed()
 }
 function refreshBed(){
  const d=unit(sel.value);if(!d||ui.hidden)return;
  const live=d.until>0;
  const label=d.name+' · '+d.circuit+' · '+(live?'Ein · '+clockLeft(d):'Aus · '+(sessions.power?d.reason:'A1.1 gesperrt'))+' · Echtzeit';
  if(q('#time46').textContent!==label)q('#time46').textContent=label;
  input.disabled=live;q('#end46').hidden=!live;q('#start46').hidden=live
 }
 function viewBed(d){showGear();go(...d.camera)}
 input.onchange=()=>{const d=unit(sel.value);if(d&&valid(input.valueAsNumber))d.seconds=input.valueAsNumber};
 q('#start46').onclick=()=>{
  const d=unit(sel.value);if(!d)return;
  if(!valid(input.valueAsNumber)){output.textContent='Bitte 1 bis 3600 ganze Sekunden eingeben.';return}
  d.seconds=input.valueAsNumber;
  if(!sessions.power){output.textContent='Start gesperrt · SPS-Ausgang A1.1 ist aus.';return}
  present(d.id,false);
  if(sessions.start(d)){viewBed(d);if(d.i<2)close();output.textContent='Badge erkannt · '+d.name+' gestartet.'}
  else output.textContent='Tür freigegeben. Start gesperrt. Prüfe in der SPS den Ausgang A1.1.';
  refreshBed()
 };
 q('#end46').onclick=()=>{const d=unit(sel.value);if(d){sessions.end(d,'Stopp');refreshBed();output.textContent=d.name+' gestoppt.'}};
 q('#see46').onclick=()=>viewBed(unit(sel.value));
 q('#logic46').onclick=()=>{close();showLogic()};
 function reset(){q('#choice45').hidden=q('#turn45').hidden=true}
 function open(id){stop();document.getElementById('deskKeys').hidden=true;ui.hidden=false;quick.hidden=true;reset();if(id)sel.value=id;bedUI();output.textContent='Bereit · '+tag(sel.value)}
 function close(){ui.hidden=true}
 function locate(id){
  const r=readers.find(d=>d.id===id);if(!r)return;
  showGear();
  const [x,y,z]=r.xyz;
  if(id==='A2'||id==='A3')go(id==='A2'?31:34.03,6.178,32.535,6.178,.79);
  else if(id==='A7')go(32.45,12.31,x,y,z);
  else if(id in doors){const d=entries[doors[id]];go(x+(x>d.a?1.25:-1.25),d.b,d.a,d.b,1.25)}
  else{const a=id==='A10'?44.143:id==='A9'?46.314:45.226;go(a,id==='A8'?5.05:6.23,a,7.49,1.38)}
 }
 function note(t){output.textContent=t;log('Badge · '+t);draw()}
 function cylinder(group,r,h,y,z,material){
  const m=new T.Mesh(new T.CylinderGeometry(r,r,h,32),material);m.rotation.x=Math.PI/2;m.position.set(0,y,z);group.add(m);return m
 }
 const cups=[44.143,46.314].map((x,i)=>{
  const g=new T.Group();g.position.x=x;scene.add(g);g.visible=false;
  const water=new T.MeshBasicMaterial({color:0x38bfff,transparent:true,opacity:.82});
  const cup=cylinder(g,.061,.158,7.49,1.15,new T.MeshStandardMaterial({color:0xbceaf8,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide}));
  const rim=new T.Mesh(new T.TorusGeometry(.061,.003,8,32),new T.MeshBasicMaterial({color:0xd7f4ff}));rim.position.set(0,7.49,1.229);g.add(rim);
  const fill=cylinder(g,.057,1,7.49,1.08,water),jet=cylinder(g,.008,1,7.49,1.28,water);
  for(const m of g.children)m.userData.badge=i?'A9':'A10';
  return {g,fill,jet}
 });
 function finish(){
  if(!flow)return;
  flow.jet.visible=false;q('#stop45').hidden=true;
  note(flow.name+' · '+Math.round(flow.t*300)+' ml · gestoppt');flow=null
 }
 function pour(i){
  finish();reset();showGear();locate(i?'A9':'A10');
  const c=cups[i];c.g.visible=true;c.jet.visible=true;
  flow={...c,start:performance.now(),t:0,name:i?'Wasser rechts':'Wasser links'};
  q('#stop45').hidden=false;note(flow.name+' · Ausgabe gestartet')
 }
 function present(id,move=false){
  if(!id)return false;
  if(flow)finish();
  if(id==='A8'&&vending.active()){
   close();until=performance.now()+1600;mounts.get(id)?.material.color.setHex(0x20ff93);
   vending.pay();draw();return true
  }
  open(id);if(move)locate(id);
  until=performance.now()+1600;
  for(const [key,m] of mounts)m.material.color.setHex(key===id?0x20ff93:0x42c8ff);
  if(id==='A2'||id==='A3'){if(!grant()){output.textContent='Durchgang bereits aktiv.';return true}q('#turn45').hidden=false;output.textContent=tag(id)+' · 1 Durchgang frei. Geradeaus gehen.'}
  else if(id in doors){const d=entries[doors[id]];showDoor(d);note(id+' · '+d.name+' · Tür freigegeben. Nach dem Durchgang sperrt sie automatisch.')}
  else if(id==='A8'){q('#choice45').hidden=false;note('A8 · Wasserstation oder Selecta wählen')}
  else if(id==='A9'||id==='A10')pour(id==='A9'?1:0);
  else note('A7 · Badge erkannt. Verbraucher im Plan offen.');
  draw();return true
 }
 q('#choice45').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>pour(i));
 q('#selecta51').onclick=()=>{close();showGear();vending.open()};
 q('#turn45').onclick=()=>{locate(sel.value);close()};
 q('#stop45').onclick=finish;q('#dismiss45').onclick=close;
 q('#visit45').onclick=()=>{locate(sel.value);reset();output.textContent='Bereit · '+tag(sel.value)};
 sel.onchange=()=>{reset();bedUI();output.textContent='Auswahl · '+tag(sel.value)};
 q('#present45').onclick=()=>present(sel.value,true);
 toolbar.onclick=()=>ui.hidden?open(near):close();
 quick.onclick=()=>present(near);
 function tick(now){
  refreshBed();
  if(!ui.hidden&&unit(sel.value)&&!unit(sel.value).until&&output.textContent.endsWith('gestartet.'))output.textContent=unit(sel.value).reason;
  if(until&&now>until){until=0;mounts.forEach(m=>m.material.color.setHex(0x42c8ff));draw()}
  if(flow){
   const t=flow.t=Math.min(1,Math.max(0,(now-flow.start)/6000)),h=.003+t*.14;
   flow.fill.scale.y=h;flow.fill.position.z=1.074+h/2;
   flow.jet.scale.y=.258-h;flow.jet.position.z=1.074+h+(.258-h)/2;flow.jet.scale.x=1+.12*Math.sin(now*.06);
   output.textContent=flow.name+' · '+Math.round(t*300)+' / 300 ml';draw();if(t===1)finish()
  }
  const [x,y,yaw]=where();let closest='',best=1.85;
  for(const {id,xyz:[a,b]} of readers){
   if(id in doors&&entries[doors[id]].accessSide(x)<0)continue;
   const dx=a-x,dy=b-y,d=Math.hypot(dx,dy);
   if(d<best&&(dx*Math.sin(yaw)+dy*Math.cos(yaw)>.15*d||d<.43)){closest=id;best=d}
  }
  if(closest!==near){near=closest;if(near)quick.textContent='Badge · '+tag(near)}
  quick.hidden=vending.active()||!near||!ui.hidden||!enabled()||!document.getElementById('deskKeys').hidden
 }
 return {viewBed,open,close,present,tick,hit:(u,i)=>present(u.badge||taps.get(i))}
}

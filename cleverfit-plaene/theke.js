import {spatial} from './klang.js';
import {turnstile} from './drehkreuz.js';
import {facade,bays,bayName} from './fenster.js';
import * as T from './three.js';
export function reception({speakers,pose,turnView,controls,gateView,equipmentLayer,scene,plc,movable,stop,say,draw,where,visit}){
 const ui=document.createElement('dialog');
 ui.id='ipad';
 const modes=['Betrieb','Putzlicht','Aus','Auto'];
 const cameras=[
  ['Training',26,24.6,2.7,23,40,1.6],['Empfang',30.6,6.1,1.75,31,9,1.3],
  ['Drehkreuz',30.45,6.17,1.55,32.65,6.18,.72],['Schiebetor',30.9,6.1,1.42,28.8,6,.6],
  ['Lounge',39.35,6.5,1.8,39.4,2,1.42],['Küche',37.1,24.6,1.62,35.6,22.1,1.45],
  ['Kursraum',6.8,20,2.25,4,16,1.65],['Front',16.4,6,1.7,16.4,2.4,1.4]
 ];
 const htmlButtons=(arr,key)=>arr.map((v,i)=>'<button data-'+key+'="'+i+'">'+v+'</button>').join('');
 ui.innerHTML=`<style>
 #ipad{box-sizing:border-box;width:min(980px,97vw);max-width:none;max-height:95dvh;margin:auto;padding:0;border:9px solid #101924;border-radius:25px;background:#edf3f7;color:#12314b;font:14px/1.45 system-ui;box-shadow:0 18px 75px #0008;overflow:auto}
 #ipad::backdrop{background:#031323a8}
 #ipad header,#ipad .row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
 #ipad header{background:#10293f;color:white;padding:10px 14px;position:sticky;top:0;z-index:2}
 #ipad header b{display:block;margin-right:auto;font-size:16px}
 #ipad section{background:white;padding:13px;border-radius:13px;min-width:0}
 #ipad main{display:grid;grid-template-columns:1.65fr 1fr;gap:10px;padding:10px}
 #ipad h3{font:700 14px system-ui;margin:0 0 9px}
 #ipad button,#ipad select{font:600 13px system-ui;background:#e6eff5;color:#10324c;border:1px solid #d6e2eb;border-radius:9px;padding:9px;cursor:pointer;min-height:39px;white-space:normal}
 #ipad button:hover{border-color:#0091bc}#ipad button[aria-pressed=true],#ipad .go{background:#007b72;color:white;border-color:transparent}
 #ipad .row>*{flex:auto}#ipad canvas{display:block;width:100%;height:auto;background:#11283a;border-radius:10px;margin:9px 0}
 #ipad small{display:block;color:#466078;margin-top:7px;font-size:12px}
 #ipad hr{border:0;border-top:1px solid #dae6ee;margin:13px 0}
 #ipad .led{font-size:11px;display:inline-block;padding:4px 6px;margin:2px;background:#e7eef4;border-radius:5px}
 #ipad .on{background:#ccf5e6;color:#005743}
 #ipad output{font-variant-numeric:tabular-nums}
 #ipad [data-device]{display:flex;justify-content:space-between;width:100%;margin-top:6px;align-items:center}
 #ipad [data-device] span{font-size:12px}
 @media(max-width:740px){#ipad main{grid-template-columns:1fr;padding:6px}#ipad header b{font-size:13px}#ipad button,#ipad select{padding:7px;font-size:12px}#ipad section{padding:10px}#ipad header{padding:7px}}
 #musicPanel{margin:10px 10px 0;background:#10271f!important;color:#fff}
 #musicPanel input{box-sizing:border-box;flex:3 1 215px;min-width:0;border:0;border-radius:8px;padding:11px;font:16px system-ui}
 #musicPanel a,#musicPanel small{color:#d8eee3}
 #musicPanel iframe{display:block;width:100%;border:0;border-radius:12px;margin:10px 0}
 #ipad #musicToggle{color:#10271f;background:#64ec9a;border:0}
 #musicPanel [role=alert]{color:#ffce95}
 </style><header><b>Empfang · iPad</b><output id="simClock"></output><button id="musicToggle" aria-controls="musicPanel" aria-expanded="false">♫ Raumklang</button><button id="leave">Zur Theke</button><button id="closePad">Schliessen</button></header>
 <section id="musicPanel" hidden>
 <div class="row"><strong>Spotify · ohne Raumklang</strong><a href="https://open.spotify.com/playlist/37i9dQZF1DX76Wlfdnj7AP" id="listenOut" target="_blank" rel="noopener noreferrer">In Spotify öffnen ↗</a><button id="musicEnd">Player beenden</button></div>
 <div id="playerSlot"></div>
 <form id="musicForm" class="row"><input aria-label="Spotify-Link" type="url" placeholder="Spotify-Link einfügen" required><button class="go">Laden</button><button type="button" id="beastMode">Beast Mode laden</button></form>
 <small role="alert"></small><small>Playlist, Album oder Titel teilen und Link kopieren. Zum Starten im Player auf Play tippen. Nur zum privaten Hören. Bei einer Hörprobe «In Spotify öffnen» wählen.</small>
 </section>
 <main><section><div class="row"><strong>3D-Modell · Live</strong><select aria-label="Kamera">${cameras.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select></div>
 <canvas width="768" height="432"></canvas>
 <div class="row"><button id="runPad" class="go"></button><button id="logic">SPS-Logik</button></div>
 <hr><h3>Licht · gesamtes Studio</h3><div class="row">${htmlButtons(modes,'light')}</div>
 <p id="states"></p><small>Die Theke steuert alle normalen Leuchten. Putzlicht ist heller. Auto gibt Wochenprogramm, lokale Schalter und PIR wieder frei. Die Wahl beendet Licht-Handtests. Das Notlicht bleibt unabhängig.</small></section>
 <section><h3>Schalter an der Theke</h3>${['Drehkreuz','Schiebetor','Links · Lounge / Büro','Rechts · Front / Seite'].map((v,i)=>'<button data-device="'+i+'">'+v+'<span></span></button>').join('')}
 <small id="deskInfo" role="status">Schalter antippen, um die Bewegung in 3D zu sehen.</small>
 <hr><h3>Zeiterfassung · Demo</h3><div class="row"><output id="duration"></output><button id="punch" class="go"></button></div>
 <small id="record"></small><small>Die Stempeluhr läuft in Echtzeit bis zum Neuladen. Keine Personaldaten, keine Übermittlung.</small>
 <hr><small>Reine Simulation. Die Schalterzuordnung und die Belegung der 23 Fenster mit Storen sind Modellannahmen.</small>
 </section></main>`;
 document.body.append(ui);
 const q=s=>ui.querySelector(s),screen=q('canvas'),ctx=screen.getContext('2d'),sel=q('select');
 const btn=document.createElement('button');btn.textContent='Theke · iPad';btn.id='theke';document.getElementById('spsBtn').after(btn);
 const camera=new T.PerspectiveCamera(65,16/9,.035,95);camera.up.set(0,0,1);
 let refresh=true;
 function view(i){sel.value=i;const [,a,b,c,d,e,f]=cameras[i];camera.position.set(a,b,c);camera.lookAt(d,e,f);refresh=true;draw()}
 sel.onchange=()=>view(+sel.value);
 const texture=new T.CanvasTexture(screen);texture.colorSpace=T.SRGBColorSpace;
 const pad=new T.Group();pad.position.set(31.33,9.994,1.46);scene.add(pad);
 function box(parent,x,y,z,w,d,h,color){
  const m=new T.Mesh(new T.BoxGeometry(w,d,h),new T.MeshStandardMaterial({color,roughness:.51}));m.position.set(x,y,z);parent.add(m);return m
 }
 box(pad,0,0,0,.352,.024,.236,0x101921).userData.tablet=true;
 const face=new T.Mesh(new T.PlaneGeometry(.323,.182),new T.MeshBasicMaterial({map:texture,toneMapped:false}));
 face.rotation.x=Math.PI/2;face.position.y=-.013;pad.add(face);face.userData.tablet=true;
 // Contrasting markings travel with the transparent BIM gate.
 const edge=new T.Group();equipmentLayer.add(edge);
 for(const z of [.49,.55,.9])box(edge,28.80,6.03,z,.022,1.39,z===.55?.028:.017,z===.55?0xc52635:0x415965);
 for(const y of [5.34,6.72])box(edge,28.80,y,.48,.022,.018,.85,0x526874);
 const placeShade=facade(scene),shades=bays.map(()=>({v:0,to:0,at:0}));
 const direct=document.createElement('aside');direct.id='deskKeys';direct.hidden=true;
 direct.innerHTML=`<style>
 #deskKeys{position:fixed;z-index:9;bottom:14px;left:50%;transform:translateX(-50%);width:min(510px,95vw);box-sizing:border-box;padding:12px;background:#0b2237f5;color:white;border:1px solid #587188;border-radius:16px;font:13px system-ui;box-shadow:0 5px 26px #071a3040}
 #deskKeys[hidden]{display:none}
 #deskKeys div{display:flex;gap:5px;align-items:center;margin-top:5px}
 #deskKeys button,#deskKeys select,#ipad #baySelect{flex:1;min-width:0;padding:9px 4px;border:1px solid #49637c;border-radius:7px;font:600 12px system-ui;color:white;background:#223e58;white-space:normal}
 #deskKeys button[aria-pressed=true]{background:#007968;border-color:#63dac8}
 #deskKeys strong{flex:3}#deskKeys select,#ipad #baySelect{color:#102840;background:#edf6fb;flex:2}
 #deskKeys small{display:block;margin-top:7px;color:#c4e2f4}
 @media(max-height:520px){#deskKeys{right:6px;left:auto;transform:none;width:43vw;max-height:55vh;overflow:auto}}
 </style><div><strong>Theke · Direktschalter</strong><button id="closeKeys">Schliessen</button></div>
 <div>${htmlButtons(modes,'mode')}</div><div><button data-ctrl="0">Drehkreuz</button><button data-ctrl="1">Schiebetor</button></div><div><button id="goTurn">Zum Drehkreuz</button><button id="goGate">Zum Tor</button></div>
 <div><button data-ctrl="2">S10 · Links</button><button data-ctrl="3">S11 · Rechts</button></div>
 <small id="keyStatus" role="status">S5 · Lichtwahl und S10–S14 · Zugänge und Storen</small>`;
 document.body.append(direct);
 const keysBtn=document.createElement('button');keysBtn.id='keysDesk';keysBtn.textContent='Schalter';btn.before(keysBtn);
 const chooser=`<div class="row" style="margin-top:7px"><select aria-label="Storenfeld"><option value="-1">Alle Storen</option>${bays.map((_,i)=>'<option value="'+i+'">'+bayName(i)+'</option>').join('')}</select><button data-way="0">Auf</button><button data-way="1">Ab</button></div>`;
 direct.querySelector('small').insertAdjacentHTML('beforebegin',chooser);
 q('#deskInfo').insertAdjacentHTML('beforebegin',chooser);q('[aria-label="Storenfeld"]').id='baySelect';
 q('#deskInfo').insertAdjacentHTML('afterend','<div class="row"><button id="walkTurn">Zum Drehkreuz</button><button id="walkGate">Zum Schiebetor</button></div>');
 function goTurn(){
  if(ui.open)ui.close();direct.hidden=true;plc.hide();
  if(!equipmentLayer.visible)document.querySelector('.toggleEquipment').click();
  turnView();say(turn.enabled?'Grün · einmal gerade durchgehen':'Gesperrt · zuerst an der Theke freigeben')
 }
 q('#walkTurn').onclick=direct.querySelector('#goTurn').onclick=goTurn;
 function goGate(){if(ui.open)ui.close();direct.hidden=true;plc.hide();gateView()}
 q('#walkGate').onclick=direct.querySelector('#goGate').onclick=goGate;
 const feedback=t=>{q('#deskInfo').textContent=t;direct.querySelector('#keyStatus').textContent=t;if(!ui.open&&direct.hidden)say(t)};
 function control(){stop();plc.hide();controls();direct.hidden=false;sync(false)}
 keysBtn.onclick=control;
 direct.querySelector('#closeKeys').onclick=()=>direct.hidden=true;
 direct.querySelectorAll('[data-mode]').forEach((b,i)=>b.onclick=()=>{plc.master(modes[i]);feedback('S5 · '+modes[i])});
 direct.querySelectorAll('[data-ctrl]').forEach((b,i)=>b.onclick=()=>drive(i));
 const idsFor=i=>shades.map((_,j)=>j).filter(j=>i===-1||i===3&&j<16||i===2&&j>=16);
 function shadeSet(ids,value,name){
  const now=performance.now();
  for(const i of ids){shades[i].to=value;shades[i].at=now}
  if(ui.open){
   if(ids.length===1){
    const [x,y,a]=bays[ids[0]];const r=2.05;
    camera.position.set(x-r*Math.sin(a),y+r*Math.cos(a),1.68);camera.lookAt(x,y,1.46);sel.value='';refresh=true
   }else view(ids[0]===0&&ids.length===16?7:4);
   if(innerWidth<=740||innerHeight<610)ui.scrollTop=0
  }
  const msg=name+' · '+(value?'Ab':'Auf');feedback(msg);plc.log(msg);sync()
 }
 for(const root of [ui,direct]){
  const picker=root.querySelector('[aria-label="Storenfeld"]');
  root.querySelectorAll('[data-way]').forEach(b=>b.onclick=()=>{const i=+picker.value;shadeSet(i<0?idsFor(-1):[i],+b.dataset.way,i<0?'Alle Storen':bayName(i))})
 }
 function shade(i){shadeSet([i],1-shades[i].to,bayName(i))}
 function pane(p){
  const i=bays.findIndex(([x,y,a,w])=>Math.abs((p.x-x)*Math.sin(a)-(p.y-y)*Math.cos(a))<.09&&Math.hypot(p.x-x,p.y-y)<w/2);
  if(i<0)return false;shade(i);return true
 }
 function shadeFrame(){
  const now=performance.now();
  shades.forEach((s,i)=>{
   if(s.v===s.to)return;
   const d=(now-s.at)/1900;s.at=now;s.v+=T.MathUtils.clamp(s.to-s.v,-d,d);
   placeShade[i](s.v);refresh=true;draw()
  })
 }
 const changedAt=[0,0,0,0],target=[0,0,0,0],pos=[0,0,0,0];
 for(const m of movable)m.orig=m.pos.slice(3*m.start,3*(m.start+m.n));
 function place(i,v){
  edge.position.y=1.43*v;
  for(const {attr,orig,start,n} of movable){
   for(let j=1;j<3*n;j+=3)attr.array[3*start+j]=orig[j]+1.43*v;
   attr.addUpdateRange(3*start,3*n);attr.needsUpdate=true
  }
 }
 const turn=turnstile(equipmentLayer,done=>{
  refresh=true;draw();
  if(done){
   target[0]=pos[0]=0;
   const msg='Drehkreuz · Durchgang beendet · wieder gesperrt';
   feedback(msg);plc.log(msg);sync()
  }
 });
 const passage=(x,y)=>turn.passage(x,y)||pos[1]>=.995&&Math.abs(x-28.8)<.44&&Math.abs(y-6.03)<.51;
 const near=(i,x,y)=>i===0?Math.abs(x-32.54)<.13&&Math.abs(y-6.18)<.49:Math.abs(x-28.8)<.44&&Math.abs(y-6.03)<.7;
 function blocked(x,y){return turn.blocked(x,y)||pos[1]<.95&&near(1,x,y)}
 function sync(redraw=true){
  const r=plc.state();
  q('#simClock').textContent=r.time+' · '+(r.running?'×60':'Pause');
  q('#runPad').textContent=r.running?'SPS pausieren':'SPS starten ×60';
  ui.querySelectorAll('[data-light]').forEach((b,i)=>b.setAttribute('aria-pressed',modes[i]===r.mode));
  q('#states').innerHTML=['Grund 1','Grund 2','Cameo','Bilder','PopPack'].map((n,i)=>'<span class="led '+(r.out[i]?'on':'')+'">'+n+' · '+(r.out[i]?'Ein':'Aus')+'</span>').join('');
  direct.querySelectorAll('[data-mode]').forEach((b,i)=>b.setAttribute('aria-pressed',modes[i]===r.mode));
  for(const i of [2,3]){target[i]=pos[i]=+idsFor(i).every(j=>shades[j].to)}
  direct.querySelectorAll('[data-ctrl]').forEach((b,i)=>{b.setAttribute('aria-pressed',!!target[i]);b.textContent=i===0?(target[0]?'Drehkreuz sperren':'Drehkreuz freigeben'):['Drehkreuz','Schiebetor','S10 · Links','S11 · Rechts'][i]+' · '+(i<2?target[i]?'Zu':'Auf':target[i]?'Auf':'Ab')});
  ui.querySelectorAll('[data-device]').forEach((b,i)=>{
   b.setAttribute('aria-pressed',!!target[i]);b.querySelector('span').textContent=i===0?(target[0]?'1 Durchgang · Sperren':'Freigeben'):pos[i]!==target[i]?'In Bewegung':i<2?target[i]?'Offen · Schliessen':'Zu · Öffnen':target[i]?'Unten · Hoch':'Oben · Ab'
  });
  if(redraw){refresh=true;draw()}
 }
 function drive(i,value=1-target[i]){
  if(i>=2)return shadeSet(idsFor(i),value,i===2?'Links · Lounge / Büro':'Rechts · Front / Seite');
  if(!equipmentLayer.visible&&i<2)document.querySelector('.toggleEquipment').click();
  view([2,3,4,4][i]);
  if(i===0){
   if(!turn.set(value)){feedback('Bitte erst den Durchgang verlassen.');return false}
   target[0]=pos[0]=+value;
   const msg=value?'Drehkreuz · für einen Durchgang freigegeben':'Drehkreuz · gesperrt';
   feedback(msg);plc.log(msg);sync();return true
  }
  if(!value&&i<2&&near(i,...where())){feedback('Zum Schliessen zuerst den Durchgang verlassen.');return}
  if(innerWidth<=740||innerHeight<610)ui.scrollTop=0;
  target[i]=value;changedAt[i]=performance.now();
  const msg=['Drehkreuz','Schiebetor','Links · Lounge / Büro','Rechts · Front / Seite'][i]+' · '+(i<2?value?'Öffnen':'Schliessen':value?'Ab':'Hoch');
  feedback(msg);plc.log(msg);sync()
 }
 const gateBtn=document.createElement('button');gateBtn.id='slidingGate';gateBtn.hidden=true;document.body.append(gateBtn);
 gateBtn.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:18%;background:#083650;color:white;border:1px solid #8acbdb;z-index:5;border-radius:10px;padding:11px';
 gateBtn.onclick=()=>drive(1);
 function tick(dt){
  sound.tick();
  const [x,y]=where();
  turn.update(x,y,equipmentLayer.visible);
  gateBtn.hidden=!(equipmentLayer.visible&&direct.hidden&&!ui.open&&Math.abs(y-6.03)<.88&&Math.abs(x-28.8)<1.76&&document.getElementById('measurement').hidden);
  if(!gateBtn.hidden&&gateBtn.dataset.key!==[pos[1],target[1]].join()){gateBtn.dataset.key=[pos[1],target[1]].join();gateBtn.textContent='Schiebetor · '+(pos[1]!==target[1]?'in Bewegung':target[1]?'Schliessen':'Öffnen')}
  shadeFrame();for(let i=1;i<2;i++)if(pos[i]!==target[i]){
   if(i<2&&!target[i]&&near(i,...where()))target[i]=1;
   const now=performance.now(),a=Math.max(dt,(now-changedAt[i])/1000)*(i<2?1.3:.51);changedAt[i]=now;pos[i]+=T.MathUtils.clamp(target[i]-pos[i],-a,a);
   place(i,pos[i]);refresh=true;draw();if(pos[i]===target[i])sync()
  }
 }
 let start=null,total=0,clockTimer;
 const stamp=v=>new Date(v).toLocaleTimeString('de-CH',{hour12:false});
 function clock(){
  const seconds=Math.floor((total+(start===null?0:Date.now()-start))/1000);
  q('#duration').textContent=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':');
  q('#punch').textContent=start===null?'Einstempeln':'Ausstempeln'
 }
 q('#punch').onclick=()=>{
  const now=Date.now();
  if(start===null){start=now;q('#record').textContent='Beginn '+stamp(now)}
  else{total+=now-start;q('#record').textContent='Letzter Einsatz '+stamp(start)+' – '+stamp(now);start=null}
  clock()
 };
 function open(){direct.hidden=true;stop();plc.hide();if(!ui.open){ui.showModal();ui.scrollTop=0;clockTimer=setInterval(clock,500)}clock();sync()}
 ui.onclose=()=>{clearInterval(clockTimer);stop()};
 ui.onkeydown=e=>e.stopPropagation();
 q('#leave').onclick=()=>{ui.close();visit()};
 const music=q('#musicPanel'),slot=q('#playerSlot'),urlField=q('#musicForm input');
 const sound=spatial(ui,speakers,pose);
 document.addEventListener('bma-demo',()=>{slot.replaceChildren();sound.stop()});
 const training='playlist/37i9dQZF1DX76Wlfdnj7AP';
 function musicPanel(show){
  music.hidden=!show;q('#musicToggle').setAttribute('aria-expanded',String(show));ui.scrollTop=0
 }
 function playLink(path){
  sound.stop();
  const frame=document.createElement('iframe');
  frame.title='Spotify Musikplayer';frame.height='152';
  frame.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  frame.src='https://open.spotify.com/embed/'+path;
  q('#listenOut').href='https://open.spotify.com/'+path;
  slot.replaceChildren(frame);q('#musicPanel [role=alert]').textContent='';urlField.value='';
 }
 q('#musicToggle').onclick=()=>{musicPanel(music.hidden)};
 q('#beastMode').onclick=()=>playLink(training);
 q('#musicEnd').onclick=()=>{slot.replaceChildren()};
 q('#musicForm').onsubmit=e=>{
  e.preventDefault();
  const match=urlField.value.trim().match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?((?:playlist|album|track)\/[A-Za-z0-9]{22})\/?(?:[?#].*)?$/);
  if(match)playLink(match[1]);
  else q('#musicPanel [role=alert]').textContent='Bitte einen Link von open.spotify.com für einen Titel, ein Album oder eine Playlist einfügen.'
 };
 q('#closePad').onclick=()=>ui.close();
 q('#logic').onclick=()=>{ui.close();plc.show()};
 q('#runPad').onclick=plc.run;
 ui.querySelectorAll('[data-light]').forEach((b,i)=>b.onclick=()=>plc.master(modes[i]));
 ui.querySelectorAll('[data-device]').forEach((b,i)=>b.onclick=()=>drive(i));
 btn.onclick=open;
 function action(id){
  if(id==='pad')return open();
  if(id==='S5'){direct.hidden=false;stop();sync(false);return}
  const n=+id.slice(1);
  if(n===10||n===11)drive(n-8);
  if(n===12||n===13)drive(0,n===12?1:0);
  if(n===14)drive(1)
 }
 function preview(gl){
  if(!refresh)return;
  refresh=false;
  const el=gl.domElement,w=Math.floor(Math.min(768,el.width,el.height*16/9)),h=Math.floor(w*9/16),pr=gl.getPixelRatio();
  pad.visible=false;gl.setViewport(0,0,w/pr,h/pr);gl.render(scene,camera);
  ctx.drawImage(el,0,el.height-h,w,h,0,0,768,432);
  pad.visible=true;gl.setViewport(0,0,el.width/pr,el.height/pr);
  texture.needsUpdate=true
 }
 view(0);sync();return {grant:()=>drive(0,1),advance:(x,y)=>turn.update(x,y,equipmentLayer.visible),passage,controls:control,windows:()=>{open();view(4)},pane,shade,open,action,tick,preview,blocked,sync,invalidate:()=>{refresh=true;draw()}}
}

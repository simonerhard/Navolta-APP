import * as T from './three.js';
export function reception({equipmentLayer,scene,plc,movable,stop,say,draw,where,visit}){
 const ui=document.createElement('dialog');
 ui.id='ipad';
 const modes=['Betrieb','Putzlicht','Aus','Auto'];
 const cameras=[
  ['Training',26,24.6,2.7,23,40,1.6],['Empfang',30.6,6.1,1.75,31,9,1.3],
  ['Drehkreuz',30.45,6.17,1.55,32.65,6.18,.72],['Schiebetor',30.9,6.1,1.42,28.8,6,.6],
  ['Storen',39.35,6.5,1.8,39.4,2,1.42],['Küche',37.1,24.6,1.62,35.6,22.1,1.45],
  ['Kursraum',6.8,20,2.25,4,16,1.65]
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
 </style><header><b>Empfang · iPad</b><output id="simClock"></output><button id="leave">Zur Theke</button><button id="closePad">Schliessen</button></header>
 <main><section><div class="row"><strong>3D-Modell · Live</strong><select aria-label="Kamera">${cameras.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select></div>
 <canvas width="768" height="432"></canvas>
 <div class="row"><button id="runPad" class="go"></button><button id="logic">SPS-Logik</button></div>
 <hr><h3>Licht · gesamtes Studio</h3><div class="row">${htmlButtons(modes,'light')}</div>
 <p id="states"></p><small>Die Theke steuert alle normalen Leuchten. Putzlicht ist heller. Auto gibt Wochenprogramm, lokale Schalter und PIR wieder frei. Die Wahl beendet Licht-Handtests. Das Notlicht bleibt unabhängig.</small></section>
 <section><h3>Schalter an der Theke</h3>${['Drehkreuz','Schiebetor','Storen links','Storen rechts'].map((v,i)=>'<button data-device="'+i+'">'+v+'<span></span></button>').join('')}
 <small id="deskInfo" role="status">Schalter antippen, um die Bewegung in 3D zu sehen.</small>
 <hr><h3>Zeiterfassung · Demo</h3><div class="row"><output id="duration"></output><button id="punch" class="go"></button></div>
 <small id="record"></small><small>Die Stempeluhr läuft in Echtzeit bis zum Neuladen. Keine Personaldaten, keine Übermittlung.</small>
 <hr><small>Reine Simulation. Die Schalterzuordnung und die zwei Storengruppen an der Loungefront sind Modellannahmen.</small>
 </section></main>`;
 document.body.append(ui);
 const q=s=>ui.querySelector(s),screen=q('canvas'),ctx=screen.getContext('2d'),sel=q('select');
 const btn=document.createElement('button');btn.textContent='Theke · iPad';btn.id='theke';document.getElementById('spsBtn').after(btn);
 const camera=new T.PerspectiveCamera(65,16/9,.035,95);camera.up.set(0,0,1);
 let refresh=true;
 function view(i){sel.value=i;const [,a,b,c,d,e,f]=cameras[i];camera.position.set(a,b,c);camera.lookAt(d,e,f);refresh=true;draw()}
 sel.onchange=()=>view(+sel.value);
 const texture=new T.CanvasTexture(screen);texture.colorSpace=T.SRGBColorSpace;
 const pad=new T.Group();pad.position.set(31.33,9.79,1.46);scene.add(pad);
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
 const bars=[[],[]];
 for(const [i,x,y,angle] of [[0,35.4,2.11,-.04],[0,37.8,2.05,-.04],[1,40.2,2.05,.03],[1,42.6,2.19,.10]]){
  const g=new T.Group();g.position.set(x,y,2.93);g.rotation.z=angle;scene.add(g);
  box(g,0,0,0,2.28,.1,.1,0x293541);
  for(let k=1;k<=35;k++){const m=box(g,0,0,0,2.266,.055,.066,k===35?0x1c3245:0x72889a);m.rotation.x=.24;bars[i].push({m,k})}
 }
 const changedAt=[0,0,0,0],target=[0,0,0,0],pos=[0,0,0,0];
 for(const m of movable)m.orig=m.pos.slice(3*m.start,3*(m.start+m.n));
 function place(i,v){
  if(i>=2){for(const {m,k} of bars[i-2])m.position.z=-.05-k*(.006+.071*v);return}
  if(i===1)edge.position.y=1.43*v;
  for(const {id,attr,orig,start,n} of movable){
   if((id===4059)!==!!i)continue;
   const sign=id===4052?1:-1;
   for(let j=0;j<3*n;j+=3){
    const offset=3*start+j;
    if(i)attr.array[offset+1]=orig[j+1]+1.43*v;
    else{
     const z=orig[j+2]-.72;
     attr.array[offset]=orig[j]+sign*z*Math.sin(v*Math.PI*.667);
     attr.array[offset+2]=.72+z*Math.cos(v*Math.PI*.667)
    }
   }
   attr.addUpdateRange(3*start,3*n);attr.needsUpdate=true
  }
 }
 place(2,0);place(3,0);
 const near=(i,x,y)=>i===0?Math.abs(x-32.54)<.13&&Math.abs(y-6.18)<.49:Math.abs(x-28.8)<.1&&Math.abs(y-6.03)<.7;
 function blocked(x,y){return [0,1].some(i=>pos[i]<.95&&near(i,x,y))}
 function sync(redraw=true){
  const r=plc.state();
  q('#simClock').textContent=r.time+' · '+(r.running?'×60':'Pause');
  q('#runPad').textContent=r.running?'SPS pausieren':'SPS starten ×60';
  ui.querySelectorAll('[data-light]').forEach((b,i)=>b.setAttribute('aria-pressed',modes[i]===r.mode));
  q('#states').innerHTML=['Grund 1','Grund 2','Cameo','Bilder','PopPack'].map((n,i)=>'<span class="led '+(r.out[i]?'on':'')+'">'+n+' · '+(r.out[i]?'Ein':'Aus')+'</span>').join('');
  ui.querySelectorAll('[data-device]').forEach((b,i)=>{
   b.setAttribute('aria-pressed',!!target[i]);b.querySelector('span').textContent=pos[i]!==target[i]?'In Bewegung':i<2?target[i]?'Offen · Schliessen':'Zu · Öffnen':target[i]?'Unten · Hoch':'Oben · Ab'
  });
  if(redraw){refresh=true;draw()}
 }
 function drive(i,value=1-target[i]){
  if(!equipmentLayer.visible&&i<2)document.querySelector('.toggleEquipment').click();
  view([2,3,4,4][i]);
  if(!value&&i<2&&near(i,...where())){q('#deskInfo').textContent='Zum Schliessen zuerst den Durchgang verlassen.';return}
  if(innerWidth<=740||innerHeight<610)ui.scrollTop=0;
  target[i]=value;changedAt[i]=performance.now();
  const msg=['Drehkreuz','Schiebetor','Storen links','Storen rechts'][i]+' · '+(i<2?value?'Öffnen':'Schliessen':value?'Ab':'Hoch');
  q('#deskInfo').textContent=msg;plc.log(msg)
 }
 function tick(dt){
  for(let i=0;i<4;i++)if(pos[i]!==target[i]){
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
 function open(){stop();plc.hide();if(!ui.open){ui.showModal();ui.scrollTop=0;clockTimer=setInterval(clock,500)}clock();sync()}
 ui.onclose=()=>{clearInterval(clockTimer);stop()};
 ui.onkeydown=e=>e.stopPropagation();
 q('#leave').onclick=()=>{ui.close();visit()};
 q('#closePad').onclick=()=>ui.close();
 q('#logic').onclick=()=>{ui.close();plc.show()};
 q('#runPad').onclick=plc.run;
 ui.querySelectorAll('[data-light]').forEach((b,i)=>b.onclick=()=>plc.master(modes[i]));
 ui.querySelectorAll('[data-device]').forEach((b,i)=>b.onclick=()=>drive(i));
 btn.onclick=open;
 function action(id){
  open();
  if(id==='S5'||id==='pad')return;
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
 view(0);sync();return {open,action,tick,preview,blocked,sync,invalidate:()=>{refresh=true;draw()}}
}

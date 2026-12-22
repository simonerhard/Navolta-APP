import {connectUI} from './connect.js';
const names=['Training','Cardio','Freihanteln','Empfang','Lounge','Kursraum','Garderobe Damen','Garderobe Herren'];
function zone(d){
 if(d.id.startsWith('KR'))return 5;
 if(d.t===2)return d.y>17?6:7;
 if(['K16','K17'].includes(d.id))return 4;
 if(d.id==='K15')return 3;
 if(['K07','K09'].includes(d.id))return 1;
 if(['K13','K14','B05'].includes(d.id))return 2;
 return 0
}
function room(x,y){
 if(x<11.95&&y>=13.69&&y<21.66)return 5;
 if(x>=39.68&&y>=8.14&&y<26.77)return y>=17.3?6:7;
 if(x>=34&&y>=8.14&&y<26.77||x>=48&&y<8.14)return -1;
 if(y<8.14&&x>=33.3)return 4;
 if(y<9&&x>=22.3)return 3;
 if(x<=13&&y>=21.66)return 1;
 if(x<21.5&&y<13.69)return 2;
 return 0
}
export function field(points,levels,[x,y,z,yaw]){
 const here=room(x,y),cx=Math.cos(yaw),sy=Math.sin(yaw);
 let peak=0,nearest=null,min=Infinity;
 // Direct sound rolls off with 3D distance. Closed rooms attenuate spill.
 const paths=points.map(d=>{
  const a=d.x-x,b=d.y-y,c=d.z-z,r=Math.hypot(a,b,c);
  const same=d.zone===here;
  const wall=same?1:here<0||here>=5||d.zone>=5?.055:.35;
  const w=wall/(1+(r/3.65)**2);
  if(r<min){nearest=d;min=r}
  peak=Math.max(peak,w);
  return {w,volume:levels[d.zone]/100,pan:(a*cx-b*sy)/Math.max(.1,r)}
 });
 // Normalise the sum of correlated sources. A room at zero stays quiet.
 const weights=paths.map(p=>p.w**4),sum=weights.reduce((a,b)=>a+b,0)||1;
 let total=0;
 paths.forEach((p,i)=>{p.v=peak*weights[i]/sum*(here<0?p.volume:levels[here]/100*p.volume/Math.max(.01,levels[here]/100,p.volume));total+=p.v});
 return {total,paths,here,nearest,min}
}
function demo(ctx){
 const rate=ctx.sampleRate,buf=ctx.createBuffer(1,rate*8,rate),a=buf.getChannelData(0),tau=Math.PI*2;
 const bass=[55,65.406,49,73.416],lead=[4,6,8,12,9,6,8,6];
 for(let i=0;i<a.length;i++){
  const t=i/rate,b=t%.5,h=t%.25,f=bass[Math.floor(t/2)];
  const kick=Math.sin(tau*(52*b+2*(1-Math.exp(-35*b))))*Math.exp(-14*b);
  const pad=Math.sin(tau*f*h)*(1-Math.exp(-120*h))*Math.exp(-8*h);
  const note=Math.sin(tau*f*lead[Math.floor(t*4)%8]*h)*(1-Math.exp(-200*h))*Math.exp(-18*h);
  const hat=(Math.random()-.5)*Math.exp(-75*h);
  a[i]=(.42*kick+.23*pad+.13*note+.13*hat)*Math.min(1,h*500,(.25-h)*500)
 }
 return buf
}
export function spatial(ui,points,pose){
 const q=s=>ui.querySelector(s),panel=q('#musicPanel'),slot=q('#playerSlot');
 points=points.map(d=>({...d,zone:zone(d)}));
 const levels=names.map(()=>65);
 try{const saved=JSON.parse(localStorage.getItem('cfLevels48'));levels.forEach((v,i)=>{if(Number.isInteger(saved?.[i])&&saved[i]>=0&&saved[i]<=100)levels[i]=saved[i]})}catch{}
 panel.insertAdjacentHTML('afterbegin',`<style>
 #cfSound{margin-bottom:14px;border-bottom:1px solid #396050;padding-bottom:14px}
 #cfSound summary{cursor:pointer;font-weight:650;padding:8px 0}
 #cfSound .cfLevels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:5px 15px;margin:10px 0}
 #cfSound label{display:grid;grid-template-columns:1.35fr 1fr 43px;gap:5px;align-items:center;font-size:13px;border-radius:7px;padding:5px 7px;background:#1c3a31}
 #cfSound label.current{box-shadow:inset 3px 0 #64ec9a;background:#21533d}
 #cfSound output{text-align:right}
 #cfSound input[type=range]{accent-color:#66eda5;padding:0;width:100%;height:28px}
 #cfSound input[type=file]{padding:0;font-size:13px;max-width:100%}
 #cfSound #cfClient{width:100%;margin:8px 0}
 #cfRedirect{display:block;overflow-wrap:anywhere;color:#8bf4b7;user-select:all}
 #cfSound meter{width:100%;height:15px}
 </style><div id="cfSound">
 <div class="row"><strong>Raumklang · ${points.length} Lautsprecher</strong><button id="cfDemo" class="go">Testmusik</button><button id="cfStop">Stopp</button></div>
 <small id="cfPosition"></small><meter min="0" max="1" aria-label="Simulierter Pegel"></meter>
 <div class="cfLevels">${names.map((n,i)=>'<label>'+n+'<input type="range" min="0" max="100" value="'+levels[i]+'" aria-label="'+n+'"><output>'+levels[i]+' %</output></label>').join('')}</div>
 <div class="row"><button id="cfMute">Alle stumm</button><button id="cfDefault">Alle auf 65 %</button><button id="cfFile">Musikdatei wählen</button><input hidden type="file" accept="audio/*" id="cfLocal"></div>
 <small id="cfPlaying" role="status">Testmusik starten und das iPad schliessen. Die Regler bleiben auf diesem Gerät gespeichert.</small>
 <details id="cfLogin"><summary>Spotify Premium · Distanzlautstärke</summary>
 <small>Am PC mit eigener Spotify-App verbinden. Im <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">Developer Dashboard</a> Web Playback SDK aktivieren und diese Redirect URI eintragen.</small>
 <code id="cfRedirect"></code><input id="cfClient" aria-label="Öffentliche Spotify Client-ID" placeholder="Eigene Client-ID · kein Secret" autocomplete="off">
 <button id="cfConnect" class="go">Spotify verbinden</button> <button id="cfPlay" hidden>Play / Pause</button>
 <small role="status" id="cfNote"></small></details>
 <small>Spotify regelt den Gesamtpegel nach Position. Stereo-Ortung und Bassfilter gelten für Testmusik und eigene Dateien. Die Raumgrenzen sind simuliert.</small>
 </div>`);
 const labels=[...panel.querySelectorAll('.cfLevels label')],msg=t=>q('#cfPlaying').textContent=t;
 let ctx,channels,source,version=0,next=0;
 const halt=()=>{version++;if(source){source.stop();source.disconnect();source=null}msg('Raumklang gestoppt.')};
 const sp=connectUI(panel,()=>{halt();slot.replaceChildren()});
 function stop(){sp.reset();halt()}
 async function start(file){
  stop();slot.replaceChildren();const token=version;
  try{
   if(!ctx){
    ctx=new AudioContext();
    channels=points.map(d=>{
     const gain=ctx.createGain(),pan=ctx.createStereoPanner();gain.gain.value=0;
     gain.connect(pan).connect(ctx.destination);
     let input=gain;
     if(d.t===1){input=ctx.createBiquadFilter();input.type='lowpass';input.frequency.value=145;input.connect(gain)}
     return {input,gain,pan}
    })
   }
   await ctx.resume();
   const buffer=file?await ctx.decodeAudioData(await file.arrayBuffer()):demo(ctx);
   if(token!==version)return;
   source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
   channels.forEach(c=>source.connect(c.input));next=0;tick();source.start();
   msg((file?file.name:'Testmusik')+' · Raumklang aktiv. Zum Hören im Rundgang das iPad schliessen.')
  }catch{if(token===version)msg('Wiedergabe nicht möglich. Bitte eine andere Audiodatei oder einen anderen Browser verwenden.')}
 }
 function change(value){
  labels.forEach((l,i)=>{const a=l.querySelector('input');if(value!=null)a.value=value;levels[i]=+a.value;l.querySelector('output').textContent=a.value+' %'});
  try{localStorage.setItem('cfLevels48',JSON.stringify(levels))}catch{}next=0;tick()
 }
 q('.cfLevels').oninput=()=>change();q('#cfMute').onclick=()=>change(0);q('#cfDefault').onclick=()=>change(65);
 q('#cfDemo').onclick=()=>start();q('#cfStop').onclick=stop;
 q('#cfFile').onclick=()=>q('#cfLocal').click();q('#cfLocal').onchange=e=>{const f=e.target.files[0];if(f)start(f);e.target.value=''};
 function tick(){
  const t=performance.now();if(t<next)return;next=t+90;
  const v=field(points,levels,pose());sp.level(v.total);
  if(source)channels.forEach(({gain,pan},i)=>{
   gain.gain.setTargetAtTime(v.paths[i].v,ctx.currentTime,.065);
   pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,v.paths[i].pan)),ctx.currentTime,.06)
  });
  if(ui.open&&!panel.hidden){
   labels.forEach((l,i)=>l.classList.toggle('current',i===v.here));
   q('#cfPosition').textContent=(names[v.here]||'Nebenraum')+' · Nächster Lautsprecher '+v.nearest.id+' · '+v.min.toFixed(1).replace('.',',')+' m · Pegel '+Math.round(100*v.total)+' %';
   q('#cfSound meter').value=v.total
  }
 }
 return {stop,tick}
}

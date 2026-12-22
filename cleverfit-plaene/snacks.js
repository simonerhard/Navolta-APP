import * as T from './three.js';
export function snackShop({cx,sd,goods,group,cover},{focus,away,electrical,badge,draw,log}){
 const names=['Crisp','Salzchips','Nussmix','Power','Hafer','Mint','Berry','Cacao'];
 const stock=Array.from({length:36},(_,i)=>{
  const row=Math.floor(i/6),col=i%6,k=(row*3+col)%8;
  const name=row===5?(col%2?'Zero':'Fit')+' · 330 ml':row===3?'Protein · '+names[k]:names[k];
  return {row,col,name,no:String(row+1)+(col+1),x:cx-.3515+.105*col,z:1.62-(.193*row+.004+.164)}
 });
 const ui=document.createElement('aside');ui.id='shop51';ui.hidden=true;
 ui.innerHTML=`<style>
 #shop51{position:fixed;z-index:14;top:48%;right:2vw;transform:translateY(-50%);width:min(290px,29vw);max-height:89dvh;overflow:auto;padding:14px;background:#0d2336f7;border:1px solid #7795a7;border-radius:16px;box-shadow:0 6px 22px #0004;color:white;font:14px system-ui}
 #shop51 .row{display:flex;align-items:center;justify-content:space-between;gap:5px}
 #shop51 strong{font:italic 900 21px Arial}
 #shop51 small{color:#b4d7eb;font-size:12px}
 #shop51 select,#shop51 button{border-radius:9px;padding:10px 8px;font:600 13px system-ui;margin:0;min-width:0;cursor:pointer}
 #shop51 select{width:100%;color:#14283b;background:white;margin:9px 0}
 #shop51 #buy51{width:100%;background:#008774;color:white;border-color:#41ceac}
 #shop51 #buy51:disabled{background:#284658;border-color:#527486;color:#cae1eb}
 #shop51 output{display:block;margin-top:9px;color:#c1f0e6;font-size:13px}
 .shopping51 #quick,.shopping51 #badgeNear,.shopping51 #detectors,.shopping51 #toast,.shopping51 footer,.shopping51 #deskKeys{display:none!important}
 @media(max-aspect-ratio:6/5) and (min-height:501px){
 #shop51{top:auto;bottom:6px;right:50%;transform:translateX(50%);width:min(450px,97vw);padding:8px 11px}
 #shop51 select,#shop51 #buy51{width:49%;margin:5px 0;font-size:12px;padding:9px 3px}
 #shop51 output{margin:0}#shop51 button{padding:7px}
 }
 @media(max-height:500px){#shop51{padding:7px;width:28vw;right:1vw}#shop51 small{display:none}#shop51 button{font-size:11px;padding:7px 3px}}
 </style><div class="row"><strong>Selecta</strong><button id="power51">SD74</button><button id="close51" aria-label="Selecta schliessen">×</button></div>
 <small>Badge A8 · Simulation ohne Abbuchung</small>
 <select aria-label="Snack auswählen"><option value="">Fach wählen …</option>${stock.map(d=>'<option value="'+d.no+'">'+d.no+' · '+d.name+'</option>').join('')}</select>
 <button id="buy51" disabled>Mit Badge bezahlen</button><output role="status"></output>`;
 document.body.append(ui);
 const q=s=>ui.querySelector(s),picker=q('select'),action=q('#buy51'),msg=q('output');
 const solid=color=>new T.MeshBasicMaterial({color});
 function add(geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.userData={g:11,snack:sd,ends:[Infinity]};group.add(m);return m
 }
 const box=(w,d,h,color,x,y,z)=>add(new T.BoxGeometry(w,d,h),solid(color),x,y,z);
 const tray=box(.621,.129,.015,0x596877,cx-.087,7.032,.193);
 const lip=box(.621,.012,.023,0xa4bdc5,cx-.087,6.969,.201);
 const line=box(.588,.008,.006,0x58ffc6,cx-.087,6.961,.205);
 const outline=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(.102,.187)),new T.LineBasicMaterial({color:0x6affc1}));
 outline.rotation.x=Math.PI/2;outline.visible=false;group.add(outline);
 const lamp=box(.081,.006,.009,0x63ffb9,cx+.334,7.097,1.155);
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=320;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const skin=new T.MeshBasicMaterial({map}),side=solid(0xb5bdc2);
 const pack=add(new T.BoxGeometry(1,1,1),[side,side,skin,skin,side,side],0,0,0);
 let state="choose",item=null,time=0,drop=0,rest=0,last=0;
 function hatch(open){
  for(const m of cover)m.visible=!open;
  tray.visible=lip.visible=line.visible=open
 }
 pack.visible=false;hatch(false);
 function choose(d){
  if(state!=='choose')return;
  item=d;picker.value=d?.no||'';action.disabled=!d;outline.visible=!!d;
  if(d)outline.position.set(d.x,7.088,d.z+.07);
  msg.textContent=d?'Fach '+d.no+' · Badge am Leser vorhalten.':'Snack im Automaten antippen oder Fach wählen.';
  draw()
 }
 function open(){
  focus();ui.hidden=false;document.body.classList.add('shopping51');
  if(state==='choose')choose(item);draw()
 }
 function close(){
  ui.hidden=true;document.body.classList.remove('shopping51');
  if(state==='choose')choose(null)
 }
 function pay(){
  if(state!=='choose'||!item)return;
  const {row,col,x,z,no,name}=item;
  const h=[149,149,121,100,100,137][row],w=row===5?70:85;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(goods.material.map.image,(col*105+52-w/2)*1.6,(row*193+168-h)*1.6,w*1.6,(h-25)*1.6,0,0,192,320);
  map.needsUpdate=true;
  pack.scale.set(w/1000,row===5?.064:.037,h/1000);
  pack.position.set(x,7.079,z+h/2000);pack.rotation.set(0,0,0);pack.visible=true;
  rest=.202+w/2000;drop=Math.sqrt(2*(pack.position.z-rest)/9.81);
  last=performance.now();time=0;state='vend';picker.disabled=action.disabled=true;action.textContent='Ausgabe läuft …';
  msg.textContent='Badge erkannt · '+no+' · '+name;lamp.material.color.setHex(0x12ff65);
  log('Selecta · Badge A8 · Fach '+no+' · Zahlung simuliert');draw()
 }
 function take(){
  if(state!=='ready')return;
  pack.visible=false;hatch(false);state='choose';picker.disabled=false;action.textContent='Mit Badge bezahlen';
  const name=item.name;choose(null);msg.textContent=name+' entnommen. Neue Auswahl möglich.';log('Selecta · '+name+' entnommen')
 }
 function tick(dt){
  if(!ui.hidden&&away())close();
  if(state!=='vend')return;
  const now=performance.now();time+=Math.min(.32,Math.max(dt,(now-last)/1000));last=now;draw();
  const t=Math.max(0,(time-.65)/1.85),p=Math.min(t/drop,1),push=Math.min(1,time/.65);
  const bounce=Math.min(.21,Math.max(0,t-drop));
  if(time>.25)hatch(true);
  pack.position.y=7.079-.06*push-.006*p;
  pack.position.x=item.x+(cx-.087-item.x)*p*.25;
  pack.position.z=rest+4.905*(drop*drop-Math.min(t,drop)**2)+4.905*bounce*(.21-bounce);
  pack.rotation.y=Math.PI/2*p+.1*Math.sin(bounce/.21*Math.PI);
  pack.rotation.x=.12*Math.sin(Math.PI*p);
  if(t>=drop+.21){
   state='ready';outline.visible=false;lamp.material.color.setHex(0x63ffb9);
   action.disabled=false;action.textContent='Snack entnehmen';msg.textContent=item.name+' liegt im Ausgabefach.';
  }
 }
 function hit(p){
  if(ui.hidden)open();
  if(state==='ready'&&p.z<.46){take();return}
  if(state!=='choose')return;
  const col=Math.floor((p.x-cx+.404)/.105),row=Math.floor((1.62-p.z)/.193);
  if(col>=0&&col<6&&row>=0&&row<6)choose(stock[row*6+col]);
  else if(p.x>cx+.25&&p.z>.99&&p.z<1.2&&item)badge()
 }
 picker.onchange=()=>choose(stock.find(d=>d.no===picker.value));
 action.onclick=()=>state==='ready'?take():badge();
 q('#power51').onclick=()=>{close();electrical()};q('#close51').onclick=close;
 ui.onkeydown=e=>{if(e.key==='Escape')close();e.stopPropagation()};
 addEventListener('keydown',e=>{if(!ui.hidden&&e.key==='Escape')close()});
 return {pay,open,hit,tick,active:()=>!ui.hidden}
}

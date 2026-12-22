import * as T from './three.js';
import {items} from './elektropunkte.js';
import {zones} from './pir.js';

// Die FWLP-Koordinaten und Raumbezeichnungen stimmen teilweise nicht überein.
const indicators=items.filter(d=>d.title==='Türindikator');
export function room(d){
 if(d.k==='FW'){
  const [x,y]=d.xyz;
  const z=zones.find(([name,,a,b,c,e])=>x>a&&x<c&&y>b&&y<e&&indicators.some(i=>i.room===name));
  if(z)return z[0]
 }
 return ({FW17:'Vorplatz Büro 010055',FW19:'Korridor 010035',FW35:'Eingang 010095',FW37:'Vorraum 010095'})[d.id]||d.room
}
export function lamp(d){
 const name=room(d);
 return indicators.find(i=>i.room===name||(name==='Nebenbereich Kursraum'&&i.room==='Kursraum'))
}
export const coords=d=>d.id==='HFM697'?[27.265,2.95,1.4]:d.xyz;
const outside=d=>false;
const title=d=>d.id+' · '+room(d);
function ring(scene){
 const m=new T.Mesh(new T.TorusGeometry(.16,.013,8,44),new T.MeshBasicMaterial({color:0xff301a,depthTest:false,depthWrite:false,toneMapped:false}));
 m.userData.decor=true;m.visible=false;m.renderOrder=999;scene.add(m);
 return d=>{
  m.visible=!!d;if(!d)return;
  m.position.set(...coords(d));
  const a=d.id==='HFM697'?1:d.normal;
  m.rotation.set(Number.isFinite(a)?Math.PI/2:0,0,(a||0)*Math.PI/2,'ZXY');
  m.scale.setScalar(d.title==='Türindikator'?.59:1)
 }
}
export function modelTarget(id,scene,camera,controls,select,draw){
 if(!id.startsWith('alarm-'))return;
 const d=items.find(e=>e.id===id.slice(6)&&(['BM','FW','HFM'].includes(e.k)||e.title==='Türindikator'));
 if(!d)return;
 if(d.id==='HFM698'||d.id==='HFM699')d.normal=d.id==='HFM698'?2:1;select();ring(scene)(d);
 const led=lamp(d);
 if(led)scene.traverse(o=>{if(o.userData.alarmLens===led.id){o.material=o.material.clone();o.material.toneMapped=false;o.material.color.setHex(0xff1305)}});
 const pos=new T.Vector3(...coords(d)),a=(d.id==='HFM697'?1:d.normal)*Math.PI/2;
 controls.target.copy(pos);
 const delta=Number.isFinite(a)?new T.Vector3(Math.sin(a)*0.85,-Math.cos(a)*0.85,-.22):new T.Vector3(-.45,.45,-1.85);
 if(pos.x>65)delta.set(-1.3,0,-1.35);if(outside(d))delta.set(pos.x>51?-7:6,5,10);
 camera.position.copy(pos).add(delta);controls.update();
 const key=document.getElementById('key');key.textContent=title(d);
 document.getElementById('result').textContent=outside(d)?'FWLP-Position ausserhalb des begehbaren Bereichs':d.k==='FW'?'FWLP · Position schematisch':'Rot markiert · '+title(d);
 if(window.parent!==window){
  for(const sel of ['header','nav','#links'])document.querySelectorAll(sel).forEach(o=>o.hidden=true);
  const style=document.createElement('style');style.textContent='header,nav,#links{display:none!important}';document.head.append(style);
  window.dispatchEvent(new Event('resize'))
 }
 draw()
}
export function alarmTargets({dlg,scene,focus,draw,stop,show,active}){
 const list=dlg.querySelector('#bmFaults'),stamp=new Map(),mark=ring(scene);
 let selected,frame;
 const view=document.createElement('dialog'),bar=document.createElement('div');
 view.id='alarmModel';bar.id='alarmJump';
 document.body.append(view,bar);bar.hidden=true;
 const style=document.createElement('style');
 style.textContent=`
 #bmFaults{max-height:34dvh;overflow:auto}
 #bmFaults article{padding:9px 11px;border-left:4px solid #ff6654;margin:5px 0;background:#122230}
 #bmFaults small{margin:2px 0}#bmFaults button{margin-right:5px;background:#075669}
 #alarmModel{width:100vw;height:100dvh;max-width:none;max-height:none;border:0;padding:0;margin:0;background:#152935;color:white}
 #alarmModel[open]{display:flex;flex-direction:column}#alarmModel iframe{flex:1;width:100%;border:none;min-height:0}
 #alarmModel>div,#alarmJump{background:#132b3ef5;color:white;padding:8px;display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;font:600 13px system-ui}
 #alarmModel button,#alarmJump button{background:#146075;padding:8px;color:white;border:1px solid #7491a1;border-radius:7px;font:600 13px system-ui}
 #alarmJump{position:fixed;z-index:12;bottom:11%;left:50%;transform:translateX(-50%);width:max-content;max-width:94vw;border-radius:11px}
 #alarmJump[hidden]{display:none!important}#alarmJump b,#alarmModel b{max-width:82vw}
 `;
 document.head.append(style);
 function btn(parent,text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.append(b);return b}
 function clear(){bar.hidden=true;mark(null);selected=null;draw()}
 function removeModel(){if(view.open)view.close();view.replaceChildren();frame=null}
 function back(){removeModel();show()}
 function jump(d,toLamp=false){
  const target=toLamp?lamp(d):d;if(!target)return;
  stop();removeModel();dlg.close();selected=d;mark(target);
  focus(new T.Vector3(...coords(target)),title(target),target.id==='HFM697'?1:target.normal);
  bar.replaceChildren();bar.hidden=false;
  const caption=document.createElement('b');caption.textContent=title(target)+(target.k==='FW'?' · FWLP':'');bar.append(caption);
  btn(bar,'BMZ',back);btn(bar,'3D-Modell',()=>model(d,toLamp));
  if(lamp(d))btn(bar,toLamp?'Melder':'Türindikator',()=>jump(d,!toLamp));
  btn(bar,'×',clear).setAttribute('aria-label','Markierung ausblenden');draw()
 }
 function model(d,toLamp=false){
  const target=toLamp?lamp(d):d;
  stop();dlg.close();clear();selected=d;view.replaceChildren();
  const head=document.createElement('div'),name=document.createElement('b');name.textContent=title(target)+(target.k==='FW'?' · FWLP':'');head.append(name);
  btn(head,'Zur BMZ',back);
  if(!outside(d))btn(head,'Rundgang',()=>jump(d,toLamp));
  if(lamp(d))btn(head,toLamp?'Zum Melder':'Zur Tür',()=>jump(d,!toLamp));
  frame=document.createElement('iframe');frame.title='Melder im 3D-Modell';frame.src='modell.html#alarm-'+target.id;
  view.append(head,frame);view.showModal()
 }
 view.oncancel=e=>{e.preventDefault();back()};view.onkeydown=e=>e.stopPropagation();
 function render(circuit){
  if(!active.size){stamp.clear();if(selected)clear();removeModel()}
  list.replaceChildren();
  for(const d of active){
   if(!stamp.has(d))stamp.set(d,new Date().toLocaleTimeString('de-CH'));
   const node=document.createElement('article'),name=document.createElement('b'),route=document.createElement('small'),led=lamp(d);
   name.textContent=(list.childElementCount?'Folgemeldung':'Erstmeldung')+' · '+stamp.get(d)+' · '+title(d);
   route.textContent=circuit.description(d)+' · '+(led?'Türindikator '+led.id+' · '+led.room:'Kein Türindikator zugeordnet');
   node.append(name,route);
   if(room(d)!==d.room&&d.room!=='Ausserhalb Studio'||outside(d)){
    const hint=document.createElement('small');hint.style.color='#ffcb7e';hint.textContent=outside(d)?'Ausserhalb des Rundgangs · Lage gemäss FWLP':'FWLP abweichend · '+d.room+' · Zuordnung nach Modellposition';node.append(hint)
   }
   btn(node,'3D-Modell',()=>model(d));
   if(!outside(d))btn(node,'Rundgang',()=>jump(d));
   else{
    const preview=document.createElement('div');preview.className='epPlan';preview.style.backgroundPosition='calc(50% + '+(863.475-d.fw[0])+'px) calc(50% + '+(610.45-d.fw[1])+'px)';node.append(preview)
   }
   if(led)btn(node,'Türindikator '+led.id,()=>jump(d,true));
   list.append(node)
  }
 }
 return {render,clear}
}

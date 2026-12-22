import {selecta} from './selecta.js';
import * as T from './three.js';
const fronts=[];
let active=0,drain,warning,redraw;
export function isolateDrain(geo,ends,scene,group,cut){
 const ix=geo.index.array,ids=[];
 for(const i of [404,741]){
  const a=ends[i-1]*3,b=ends[i]*3;
  ids.push(...ix.slice(a,b));ix.fill(0,a,b)
 }
 const shape=new T.BufferGeometry();shape.setAttribute('position',geo.attributes.position);shape.setIndex(ids);
 drain=new T.Mesh(shape,new T.MeshStandardMaterial({side:T.DoubleSide,flatShading:true,color:0x516778,clippingPlanes:cut?[cut]:[]}));
 drain.userData={g:12,ends:[Infinity],bim:true};(group||scene).add(drain)
}
function updateDrain(){
 if(!warning||!drain)return;
 warning.hidden=active!==1;
 warning.querySelector('button').textContent=drain.visible?'Ablauf ausblenden':'Ablauf einblenden'
}
export function stationMode(n=0){
 if(active!==n&&drain)drain.visible=true;
 active=n;updateDrain();
 for(const o of fronts)o.visible=o.userData.station!==n
}
export function stationParts(i){return [3186,3187,3188,3189,3339,3467].includes(i)}
export function stations(scene,groups,meshes,cut,draw){
 redraw=draw;
 if(meshes&&drain)meshes.push(drain);
 warning=document.createElement('div');warning.id='s3Notice';warning.hidden=true;
 warning.style.cssText='position:fixed;bottom:12%;left:50%;transform:translateX(-50%);background:#fff0ce;color:#612f04;border-radius:9px;padding:7px 11px;width:max-content;max-width:90vw;box-sizing:border-box;font:600 12px system-ui;text-align:center;z-index:2';
 warning.innerHTML='Modellkonflikt links · Ablauf und RJ45 überlappen. Vor Ort prüfen. <button style="background:#663809;color:white;padding:6px 9px;margin:2px">Ablauf ausblenden</button>';
 document.body.append(warning);warning.querySelector('button').onclick=()=>{drain.visible=!drain.visible;updateDrain();redraw()};
 
 const clip=cut?[cut]:[],group=groups?groups[11]:scene;
 function mat(color,metalness=.08,roughness=.48){return new T.MeshStandardMaterial({color,metalness,roughness,clippingPlanes:clip})}
 const steel=mat(0x9daab6,.44,.28),black=mat(0x151b25),trim=mat(0x3a424b,.36),stone=mat(0xc4c4bf),front=mat(0x575551),white=mat(0xf0f4f6),blue=new T.MeshBasicMaterial({color:0x78e1ff,clippingPlanes:clip});
 function display(k){
  const c=document.createElement('canvas');c.width=512;c.height=368;
  const ctx=c.getContext('2d'),bg=ctx.createLinearGradient(0,0,400,368);
  bg.addColorStop(0,'#ff9c19');bg.addColorStop(1,'#ce3608');ctx.fillStyle=bg;ctx.fillRect(0,0,512,368);
  ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold 28px Arial';ctx.fillText('clever fit    /    0'+k,256,59);
  ctx.font='900 79px Arial';ctx.fillText('WASSER',256,183);ctx.font='bold 24px Arial';ctx.fillText('GETRÄNK WÄHLEN',256,237);
  for(let x=144;x<412;x+=112){ctx.beginPath();ctx.arc(x,301,18,0,2*Math.PI);ctx.fill()}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshBasicMaterial({map,clippingPlanes:clip})
 }
 for(const k of [1,2]){
  const cx=k===1?44.143:46.314;
  function add(geo,m,x,y,z,hide=false){
   const o=new T.Mesh(geo,m);o.position.set(cx+x,y,z);o.userData={g:11,ends:[Infinity],station:k};
   if(hide)fronts.push(o);group.add(o);meshes?.push(o);return o
  }
  function box(x,y,z,w,d,h,m,hide){return add(new T.BoxGeometry(w,d,h),m,x,y,z,hide)}
  function post(x,y,z,r,h,m){add(new T.CylinderGeometry(r,r,h,28),m,x,y,z).rotation.x=Math.PI/2}
  // Höhen und Ausschnitt gemäss BIM. Form der Zapfsäule nach Handbuch S. 28.
  box(0,7.145,.06,1.17,.028,.1,black);
  box(0,7.525,1.011,1.195,.87,.028,stone);
  box(0,7.102,.988,1.17,.028,.018,black,true);
  for(const sign of [-1,1]){
   box(sign*.294,7.114,.549,.582,.026,.877,front,true);
   box(sign*.105,7.091,.934,.147,.019,.012,steel,true);
   box(sign*.229,7.546,1.398,.036,.426,.748,steel);
   box(sign*.21,7.534,1.388,.01,.399,.717,trim)
  }
  box(0,7.74,1.396,.449,.049,.742,black);
  box(0,7.54,1.764,.493,.434,.025,steel);
  box(0,7.536,1.038,.484,.439,.028,black);
  box(0,7.59,1.568,.435,.417,.356,trim);
  box(0,7.359,1.568,.437,.05,.359,black);
  add(new T.PlaneGeometry(.396,.284),display(k),0,7.333,1.578).rotation.x=Math.PI/2;
  box(0,7.407,1.38,.355,.022,.009,blue);
  post(0,7.49,1.371,.035,.052,steel);post(0,7.49,1.34,.016,.02,black);
  box(0,7.516,1.058,.416,.38,.018,steel);
  for(let j=-7;j<=7;j++)box(j*.025,7.516,1.068,.009,.319,.003,black);

  if(groups){
   const map=new T.TextureLoader().load('wandbilder.webp',draw);
   map.colorSpace=T.SRGBColorSpace;map.repeat.set(k===1?.49:-.49,.406);map.offset.set(k===1?.504:.994,.047);
   const panel=add(new T.PlaneGeometry(1.184,.973),new T.MeshBasicMaterial({map,clippingPlanes:clip}),0,7.949,1.512);panel.rotation.x=Math.PI/2
  }
 }
 const machine=selecta(group,meshes,clip);
 stationMode(active);return machine
}

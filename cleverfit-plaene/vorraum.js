import {items} from './elektropunkte.js';
import * as T from './three.js';
// EG, Plan 70118668. Lokale Transformation über FW19, FW37 und FW35.
const X=u=>53.95+(u-147)*.055,Y=v=>31.51+(312-v)*.055;
export const horn={id:'Horn',k:'SG',room:'Eingang 010095',xyz:[65.39,19.08,2.48],normal:-1};
const lifts=[
 ['A1',X(265),Y(596),1.88,1],['A2',X(226),Y(596),1.9,1],['A3',X(184),Y(596),2.48,1],
 ['A7',13.1,40.52,2.37,-1],['A4',30.16,19.06,2.49,-1],['Nebenlift',32.77,19.06,2.49,-1],['A16',X(225),Y(311),2.24,1]
].map(([name,x,y,depth,side])=>({name,x,y,depth,side,t:0,open:false,panels:[]}));
const blocks=[];
export function core(x,y){
 for(const l of lifts){
  const u=Math.abs(x-l.x),v=(l.y-y)*l.side;
  if(u<1.07&&v>-.26&&v<l.depth+.16)return u<.75&&v<l.depth-.26&&(v>.28||u<.59*l.t-.19)
 }
 if(x<10.02&&y>5.58&&y<13.72){
  if(x< -2.5||y<6.17||y>13.20||x>7&&y<7.69)return false;
  if(Math.abs(x)<.25&&Math.abs(y-7.28)>.48)return false;
  if(x>9.36&&Math.abs(y-10.19)>.35)return false;
  return !(x>1.49&&x<4.15&&y>9.62||x<-.55&&y>9.65)
 }
 if(x>2.92&&x<15.12&&y>32.53){
  if(x>11.62&&x<12.51&&y<33.8)return Math.abs(x-12.1)<.32;
  return x>3.38&&y>32.96&&y<42.5&&x<14.54&&!(x<10.7&&y>38)&&!(x>6&&x<8.93&&y>33.9&&y<36.4)
 }
 if(x<51.28)return;
 if(x>65.34||y>42.45||y<5.65||y<5.62+(x-54.7)*.36||x>62.7&&y<16||x<53.23&&y<13.19)return false;
 return !blocks.some(([a,b,c,d])=>x>a&&x<c&&y>b&&y<d)
}
export function shaft(p){return p.z>.095&&p.z<2.64&&p.y>18.96&&p.y<21.65&&[30.16,32.77].some(x=>Math.abs(x-p.x)<1.04)}
export function vorraum(parent,cut,meshes,draw,say=()=>{},where=()=>[]){
 const clip=cut?[cut]:[],stone=0xc6ccc9,ink=0x233746,steel=0x8597a2,red=0xd91822;
 const geo=new T.BoxGeometry(),materials=new Map();
 function add(o,x,y,z,data={}){
  o.position.set(x,y,z);o.userData={g:8,ends:[Infinity],...data};parent.add(o);meshes?.push(o);return o
 }
 function box(x,y,z,w,d,h,c,data){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.59,clippingPlanes:clip}));
  const o=add(new T.Mesh(geo,materials.get(c)),x,y,z,data);o.scale.set(w,d,h);return o
 }
 function tag(text,x,y,z,angle=0,w=1.42,col='#123247',data){
  const cv=document.createElement('canvas');cv.width=512;cv.height=88;const c=cv.getContext('2d');c.fillStyle=col;c.fillRect(0,0,512,88);c.fillStyle='white';c.font='bold 48px Arial';c.textAlign='center';c.fillText(text,256,61,480);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const o=add(new T.Mesh(new T.PlaneGeometry(w,w*88/512),new T.MeshBasicMaterial({map,toneMapped:false,clippingPlanes:clip})),x,y,z,data);o.rotation.set(Math.PI/2,0,angle,'ZXY')
 }
 function wall(a,b,c,d,door=false){
  const x=(X(a)+X(c))/2,y=(Y(b)+Y(d))/2,w=Math.abs(X(c)-X(a))+.12,h=Math.abs(Y(d)-Y(b))+.12;
  if(door){box(x,y,3.08,w,h,1.56,stone);return}
  box(x,y,1.96,w,h,3.8,stone);box(x,y,.14,w+.026,h+.026,.15,ink);
  blocks.push([x-w/2-.165,y-h/2-.165,x+w/2+.165,y+h/2+.165])
 }
 box(58.61,24.05,.02,14.96,37.98,.10,0xb3b9b9);
 function ceiling(x,y,w,d){
  if(!cut){box(x,y,3.94,w,d,.1,0xf2f5fa);return}
  add(new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({side:T.BackSide,color:0xf2f5fa,clippingPlanes:clip})),x,y,3.89)
 }
 ceiling(58.61,24.05,14.96,38);
 if(!cut)for(let j=0;j<15;j++)for(let k=0;k<5;k++)box(52.35+k*2.96,6.45+2.48*j,3.86,1.18,.38,.04,0xffffff).material=new T.MeshBasicMaterial({color:0xffffff,clippingPlanes:clip});
 for(const seg of [[96,106,96,411],[96,429,96,730],[96,106,364,106],[364,106,364,593],[364,593,314,593],[314,593,314,728],[314,728,162,728,true],[160,106,160,283],[160,283,211,283],[247,283,308,283],[334,283,364,283],[211,283,247,283,true],[308,283,334,283,true],[275,221,275,283],[275,221,364,221],[160,310,205,310],[245,310,285,310],[160,310,160,327],[160,351,160,384],[160,407,160,419],[160,363,246,363],[246,310,246,419],[285,310,285,419],[160,419,285,419],[160,419,160,491],[160,491,211,491],[285,419,285,457],[285,457,314,457],[314,457,314,500],[314,542,314,593],[96,593,131,593],[154,593,164,593],[131,593,154,593,true],[160,593,160,650],[160,650,314,650],[129,106,129,229],[129,266,129,396],[129,436,129,490]])wall(...seg);
 // Corridor to office below lift bank and the sloping street façade.
 box(52.96,10.19,1.96,.14,6.4,3.8,stone);
 box(58.03,7.08,1.96,10.99,.14,3.8,stone).rotation.z=.34;
 for(let i=0;i<9;i++){box(57.86,21.96+i*.32,.145+i*.15,2.4,.32,.15,steel);box(57.86,21.814+i*.32,.226+i*.15,2.4,.035,.02,ink)}
 blocks.push([56.5,21.5,59.2,25.7],[54.48,14.02,54.79,15.98]);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=55.92+j*.95,y=29.35-i*2.58;box(x,y,.34,.44,.63,.53,0xf5fafb);box(x,y+.24,.77,.48,.16,.5,0xffffff)}
 for(const [x,y] of [[58,39],[63,39],[63.6,34.3],[59,9.8]]){
  box(x,y,.81,1.7,.78,.08,0xb08056);for(const a of [-.74,.74])box(x+a,y,.43,.07,.68,.74,ink);
  box(x,y,1.14,.54,.08,.48,ink);blocks.push([x-1,y-.56,x+1,y+.56])
 }
 tag('010034   Büro',58.45,Y(283)-.07,2.68);tag('010055   Büro',63.5,Y(283)-.07,2.68);
 tag('010109   Büro',53.7,Y(593)+.07,2.62,Math.PI,1.21);
 tag('010095    /    Treppe 1',56.1,Y(491)-.07,2.57);
 tag('WC D',54.59,29.05,2.18,-Math.PI/2,.84);tag('WC H',54.59,26.85,2.18,-Math.PI/2,.84);
 tag('BMZ    /    010095',54.58,15.01,2.03,-Math.PI/2,1.2,'#a71421');
 for(const dy of [-.69,.69]){box(65.71,19.91+dy,1.23,.13,1.36,2.32,0x7399a9);box(65.60,19.91+dy,1.17,.1,1.34,.075,ink)}
 tag('Eingang',65.59,19.92,2.76,-Math.PI/2,1.48);
 // Modellergänzungen im Westen. EG wie im Studio von +0.07 bis +3.89 m.
 function shell(x,y,w,d){
  box(x,y,.02,w,d,.1,0xb6babe);
  ceiling(x,y,w,d);
  for(let a=-1;a<=1;a++)box(x+a*w*.29,y,3.86,1.04,.38,.035,0xffffff)
 }
 function edge(x,y,w,d){box(x,y,1.98,w,d,3.82,stone);box(x,y,.15,w+.012,d+.012,.16,ink)}
 shell(3.53,9.68,12.56,7.84);edge(-2.74,9.68,.14,7.85);edge(3.53,13.52,12.56,.14);
 edge(2.13,5.87,9.78,.14);edge(8.41,7.43,2.88,.14);edge(7,6.65,.14,1.6);
 edge(0,10.8,.14,5.5);edge(0,6.21,.14,.66);edge(9.64,8.42,.11,1.98);edge(9.64,12.25,.11,2.6);
 shell(9,35.42,11.94,5.52);shell(12.73,40.43,4.25,4.56);
 edge(3.08,35.42,.14,5.6);edge(6.84,38.1,7.68,.14);edge(10.62,40.42,.14,4.72);
 edge(12.71,42.72,4.3,.14);edge(14.87,37.72,.14,10.12);edge(7.14,32.7,8.34,.14);edge(13.97,32.7,1.98,.14);
 for(const [x,y,sign] of [[-1.54,9.95,'Treppe 5'],[2.86,9.95,'Treppe 11'],[7.45,34.08,'Treppe 3']]){
  const w=x<0?1.62:2.18;
  for(let i=0;i<8;i++){box(x,y+i*.295,.15+.16*i,w,.294,.16,steel);box(x,y+i*.295-.13,.235+.16*i,w,.032,.02,ink)}
  tag(sign,x,y+2.37,2.23,0,w*.82)
 }
 for(const [id,x,y,ang] of [['HFM698',4,5.987,Math.PI],['HFM699',-2.55,8.25,Math.PI/2]]){
  const d=items.find(t=>t.id===id),u={alarm:d};
  box(x,y,1.4,.16,.16,.175,red,u);
  tag(id,x+.09*Math.sin(ang),y-.09*Math.cos(ang),1.4,ang,.16,'#950718',u);
  tag(id,x+.09*Math.sin(ang),y-.09*Math.cos(ang),1.7,ang,.58,'#a81119',u)
 }
 for(const d of items.filter(o=>['FW50','FW52','FW53','FW1','FW9','FW10','FW11','FW12'].includes(o.id))){
  const [x,y,z]=d.xyz;box(x,y,z,.22,.22,.13,0xf5f5f5,{alarm:d})
 }
 const h={horn:true};box(65.72,19.08,2.5,.25,.32,.32,red,h);
 for(const [x,r,s,len,c] of [[65.49,.146,.064,.24,red],[65.362,.121,.121,.016,0x3b1010],[65.347,.046,.04,.04,red]]){
  const o=add(new T.Mesh(new T.CylinderGeometry(r,s,len,36),new T.MeshStandardMaterial({color:c,clippingPlanes:clip})),x,19.08,2.48,h);o.rotation.z=Math.PI/2
 }
 for(const [x,y,id] of [[65.52,32.14,'FW17'],[53.95,31.51,'FW19'],[55.03,18.27,'FW37']]){
  box(x,y,3.81,.24,.24,.095,red);box(x,y,3.76,.15,.15,.035,0xf6f6f6)
 }
 for(const l of lifts){
  const {x,y,side:s,depth:d,name}=l,info={lift:l};
  const part=(u,v,z,w,b,h,c,data=info)=>box(x+u,y-v*s,z,w,b,h,c,data);
  part(0,d/2,.074,2,d,.014,steel);part(0,d,1.36,2,.1,2.63,steel);part(0,d/2,2.54,2,d,.09,ink);
  part(0,d/2,2.485,1.48,.81,.04,0xffffff);
  part(0,d-.1,1.02,1.75,.065,.06,ink);
  for(const k of [-1,1]){
   part(.99*k,d/2,1.36,.1,d,2.63,steel);part(.84*k,0,1.22,.44,.16,2.32,ink);
   const o=part(.311*k,0,1.205,.618,.062,2.26,steel);l.panels.push([o,k]);
   part(.63*k,-.09,1.2,.025,.02,2.26,0xd5e0e6)
  }
  part(0,0,2.48,2.12,.18,.28,ink);
  tag('Lift '+name+'   /   EG',x,y+.097*s,2.48,s>0?Math.PI:0,1.27,'#123247',info);
  for(const k of [-1,1]){
   part(.84*s,-.12*k,1.22,.21,.055,.45,steel);
   for(const j of [-1,1]){
    const a={lift:l,open:j>0};
    part(.84*s,-.158*k,1.22+.1*j,.17,.03,.15,j>0?0x008972:0x263548,a);
    tag(j>0?'◀  ▶':'▶  ◀',x+.84*s,y+.176*k*s,1.22+.1*j,s*k>0?Math.PI:0,.16,'#14333d',a)
   }
  }
 }
 let anim=0;
 function tick(now){
  let running=false;const [x,y]=where();
  for(const l of lifts){
   if(!l.open&&Math.abs(x-l.x)<.83&&Math.abs(y-l.y)<.35)l.open=true;
   const n=T.MathUtils.clamp((now-l.start)/1500,0,1);if(!Number.isFinite(n))continue;
   l.t=l.from+(+l.open-l.from)*n*n*(3-2*n);
   for(const [o,k] of l.panels)o.position.x=l.x+k*(.311+.62*l.t);
   if(n<1)running=true
  }
  draw();anim=running?requestAnimationFrame(tick):0
 }
 return u=>{
  const l=u.lift;if(!l)return false;
  const [x,y]=where(),open=u.open??!l.open;
  if(!open&&Math.abs(x-l.x)<.83&&Math.abs(y-l.y)<.35){say('Bitte den Türbereich freihalten');return true}
  l.from=l.t;l.start=performance.now();l.open=open;if(!anim)anim=requestAnimationFrame(tick);
  say('Lift '+l.name+' · '+(open?'Tür öffnet':'Tür schliesst'));return true
 }
}

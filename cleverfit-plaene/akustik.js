(()=>{
// Markierungen der Vorlage, Koordinaten auf 1120 x 792 normiert.
const data=[
 [[496,161],[625,160],[749,162],[495,263],[622,263],[747,264],[226,297],[395,315],[226,384],[491,419],[391,517],[574,518],[352,570],[305,624],[490,624],[699,659],[785,659]],
 [[495,211],[624,210],[749,212],[494,366],[349,597]],
 [[772,395],[824,395],[771,559],[824,559]]
];
const types=['Kugel-Lautsprecher','Subwoofer','Garderobe · Typ offen'],color=['#006ba2','#9a5200','#635087'];
function interp(v,a){let i=1;while(i<a.length-1&&v>a[i][0])i++;let [l,f]=a[i-1],[r,t]=a[i];return f+(v-l)*(t-f)/(r-l)}
const items=data.flatMap((list,t)=>list.map(([x,y],i)=>{
 // Lokale Passpunkte an den Schienen und Aussenwänden im Beleuchtungsplan.
 const u=interp(x,[[116,71],[326,229],[696,540],[881,686]]);
 const v=interp(y,[[87,58],[336,257],[615,499],[678,532]]);
 const X=interp(x,[[116,0],[326,14.1],[696,38.73],[881,51.01]]);
 const Y=interp(y,[[87,43.28],[336,26.758],[615,8.026],[678,3.89]]);
 return {id:['K','B','G'][t]+String(i+1).padStart(2,'0'),t,x:X,y:Y,u,v}
}));
const btn=document.getElementById('audioBtn'),dlg=document.createElement('dialog');
dlg.style.cssText='width:min(450px,92vw);max-height:84dvh;overflow:auto;margin:auto;background:white;color:#113149;padding:20px;border:none;border-radius:16px;box-shadow:0 16px 60px #03223866;font:15px/1.5 system-ui';
dlg.innerHTML='<form method="dialog"><button style="float:right">Schliessen</button></form><b>Lautsprecher · Basel</b><h3></h3><p>17 Kugel-Lautsprecher · 5 Subwoofer · 4 graue Markierungen in den Garderoben</p><p>Positionen aus «LS Standorte» übertragen. Höhen schematisch. Die grauen Kreuze sind in der Legende nicht erklärt.</p>';
document.body.append(dlg);
for(const [file,title] of [['Kursraum_Montageskizze.pdf','Kursraum · Montageskizze'],['LS-Standorte.pdf','Standortplan Basel'],['Audio-Referenz-Fribourg.pdf','Prinzipschema Fribourg · nur Referenz']]){
 const row=document.createElement('p');dlg.append(row);
 for(const label of [title,'Original herunterladen']){let a=document.createElement('a');a.href=file;a.target='_blank';a.rel='noopener';a.textContent=label;a.style.cssText='display:block;color:#006893;text-decoration:underline;padding:3px 0';if(label!==title)a.download=file;row.append(a)}
}
const manual=document.createElement('button');manual.textContent='Elektrohandbuch · S. 53';manual.onclick=()=>{dlg.close();window.cfBook(53)};dlg.append(manual);
function info(d){window.dispatchEvent(new Event('bookopen'));dlg.querySelector('h3').textContent=d?d.id+' · '+types[d.t]:'Plan und Audioschema';dlg.showModal()}
let on=false;function state(v){on=v;btn.textContent=on?'Lautsprecher ✓':'Lautsprecher';btn.setAttribute('aria-pressed',String(on));btn.style.background=on?'#007295':'';btn.style.color=on?'white':''}
if(document.getElementById('plan')){
 const layer=document.createElement('div');layer.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:4';document.getElementById("plan").append(layer);
 for(const d of items){const b=document.createElement('button');b.textContent=d.id;b.title=types[d.t];b.style.cssText='position:absolute;pointer-events:auto;transform:translate(-50%,-50%);padding:0;border:1.5px solid white;box-shadow:0 1px 4px #1237;width:27px;height:27px;font:bold 11px system-ui;color:white;left:'+d.u/10.8+'%;top:'+d.v/6+'%;background:'+color[d.t]+';border-radius:'+(d.t===1?'6px':'50%');b.onclick=()=>info(d);layer.append(b)}
 window.audioLayer=()=>{layer.hidden=!on||key!=='light'||!!routes.light.active;btn.hidden=key!=='light'||!!routes.light.active};
 btn.onclick=()=>{state(!on);window.audioLayer()};
 document.getElementById('showAudio').onclick=()=>{openPlan('light');state(true);window.audioLayer()};
 document.getElementById('audioDocs').onclick=()=>info();window.audioLayer()
}
window.makeAudio=(T,scene,meshes,cut,update)=>{
 if(meshes)document.getElementById('audioBtn').title='Lautsprecher ein- und ausblenden · Höhe schematisch';
 const group=new T.Group();group.visible=false;scene.add(group);
 const cable=new T.CylinderGeometry(.009,.009,.61,6);cable.rotateX(Math.PI/2);
 for(const d of items){
  let z=d.t===2?3.48:3.38;
  function add(geo,mat,h){const m=new T.Mesh(geo,mat);m.position.set(d.x,d.y,h);m.userData={audio:d,g:8,ends:[Infinity]};group.add(m);meshes?.push(m);return m}
  const cfg={clippingPlanes:cut?[cut]:[]},dark=new T.MeshStandardMaterial({...cfg,color:0x252e36,roughness:.64});
  if(meshes){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
   const ctx=canvas.getContext('2d');ctx.fillStyle=color[d.t];ctx.strokeStyle='#fff';ctx.lineWidth=7;ctx.beginPath();ctx.arc(64,64,58,0,2*Math.PI);ctx.fill();ctx.stroke();ctx.fillStyle='white';ctx.font='bold 44px sans-serif';ctx.textAlign='center';ctx.fillText(d.id,64,79);
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
   const badge=new T.Sprite(new T.SpriteMaterial({...cfg,map:texture,depthTest:false,depthWrite:false}));badge.position.set(d.x,d.y,z+.34);badge.scale.setScalar(1.35);badge.renderOrder=8;badge.userData={audio:d};group.add(badge);meshes.push(badge);
   badge.onBeforeRender=(renderer,scene,camera)=>badge.scale.setScalar(Math.min(3.8,.037*badge.position.distanceTo(camera.position)));
  }
  add(cable,dark,z+.48);
  add(d.t===1?new T.BoxGeometry(.44,.46,.46):new T.SphereGeometry(.18,22,16),dark,z);
  add(new T.TorusGeometry(d.t===1?.25:.184,.017,6,32),new T.MeshBasicMaterial({...cfg,color:[0x00caff,0xffb121,0xb49dff][d.t]}),z);
 }
 btn.onclick=()=>{state(!on);group.visible=on;if(on&&meshes&&cut.constant<3.75){const h=document.getElementById('cut');h.value=6;h.dispatchEvent(new Event('input'))}update()};
 if(location.hash==='#audio')btn.click();
 info.points=items.map(d=>({...d,z:d.t===2?3.48:3.38}));return info
};
})();
window.sectionList=(x,y,back)=>{
 const dlg=document.createElement('dialog');dlg.style.cssText='width:min(510px,93vw);max-height:84dvh;margin:auto;border:none;padding:18px;border-radius:16px;color:#113149;background:white;font:15px system-ui;overflow:auto';
 dlg.innerHTML='<form method="dialog"><button style="float:right">Schliessen</button></form><strong>Detailschnitte · Basel</strong><p>Schnittlinien in der Nähe · ungefähre Zuordnung</p>';
 const a=Array.from({length:48},(_,i)=>{
  const [[,u,v],[,r,s]]=points.filter(p=>p[0]===i+1);
  const dx=(r-u)/40,dy=(v-s)/40,X=x-u/40+8.3,Y=y+v/40-59.8;
  const t=Math.max(0,Math.min(1,(X*dx+Y*dy)/(dx*dx+dy*dy||1)));
  return [i+1,Math.hypot(X-dx*t,Y-dy*t)]
 });
 function row(n){
  const b=document.createElement('div');b.style.cssText='display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #dae3e9';
  b.innerHTML='<b style="flex:1">S'+n+(n===17?' · revidiert':'')+'</b><a href="./#S'+n+'" target="_blank" rel="noopener">App-Plan</a><a href="S'+n+'.pdf" target="_blank" rel="noopener">PDF</a><a href="S'+n+'.pdf" download>Download</a>';
  for(const link of b.querySelectorAll('a'))link.style.cssText='color:#006992;text-decoration:underline';
  if(parent!==window)b.querySelector('a').onclick=e=>{e.preventDefault();parent.postMessage({kind:'cut',num:n},location.origin)};
  dlg.append(b)
 }
 if(/^S([1-9]|[1-3]\d|4[0-8])$/.test(back)){const p=document.createElement('strong');p.textContent='Ausgangsschnitt';dlg.append(p);row(+back.slice(1))}
 a.slice().sort((l,r)=>l[1]-r[1]).slice(0,3).forEach(([n])=>row(n));
 const h=document.createElement('h3');h.textContent='Alle 48 Schnitte';dlg.append(h);a.forEach(([n])=>row(n));
 document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal()
}

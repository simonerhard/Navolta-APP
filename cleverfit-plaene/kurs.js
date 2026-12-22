import * as T from './three.js';
const runs=[[1,0,41.4,3.05,17.32793,50.32793,23],[2,0,37.29,3.05,17.32793,50.32793,23],[3,0,33.17,3.05,15.32793,49.82793,25],[4,0,29.46,3.05,5.32793,50.32793,31],[5,0,24.94,3.05,3.57283,33.67284,22],[6,0,20.83,3.05,14.13786,28.26474,19],[7,0,16.72,3.05,14.57383,33.67384,14],[8,0,12.12,3.05,10.57383,33.67384,17],[9,0,8.01,3.05,10.42298,26.52298,12],[10,0,3.89,2.95,8.42316,26.52316,13],[11,0,3.89,3.05,34.70274,47.70274,10],[12,0,6.79,3.05,34.70274,47.70274,10],[13,1,32.48,3.05,7.92724,8.92724,2],[13,1,29.73,3.05,7.92824,9.42824,3],[13,0,7.88,3.05,29.77819,32.43169,4],[14,1,12.96,3.05,16.07319,19.07319,3],[15,0,16.2,3.05,2.28386,11.28386,7],[16,0,19.07,3.05,2.28386,11.28386,6],[17,1,38.73,3.05,8.85676,25.85676,13],[18,0,11.64,3.05,40.69809,48.89809,8],[18,0,15.34,3.05,46.89759,49.89759,4],[18,1,40.65,3.05,11.69252,14.69252,4],[18,1,46.85,3.05,13.79302,15.29302,2],[18,1,48.95,3.05,9.09252,13.69252,5],[18,1,41.75,3.05,9.09252,11.59252,3],[18,1,45.85,3.05,9.09252,11.59252,3],[18,0,13.74,3.05,46.89758,48.89758,3],[19,0,14.98,3.05,41.96283,45.96283,5],[20,1,40.65,3.05,19.96926,22.96926,4],[20,1,46.85,3.05,19.36876,20.86876,2],[20,1,48.95,3.05,20.96926,25.56926,5],[20,1,41.75,3.05,23.06926,25.56926,3],[20,1,45.85,3.05,23.06926,25.56926,3],[20,0,20.92,3.05,46.89759,48.89759,3],[20,0,23.02,3.05,40.69809,48.89809,8],[20,0,19.32,3.05,46.89759,49.89759,4],[21,0,19.77,3.05,41.96283,45.96283,5]];
const rails=runs.flatMap(([num,k,q,z,a,b,n])=>Array.from({length:n},(_,i)=>{
 const step=(b-a-.4)/(n-1),v=a+.2+step*i;
 return [...(k?[q,v]:[v,q]),z,num,n,step,i+1]
}));
// Visualisierung anhand der Montageskizze. Z = 4.05 ist die lokale UK Decke.
export function course({scene,original,meshes,cut,groups,move,draw,stop}){
 const courseParent=groups?.[6]||scene, railParent=groups?.[8]||scene;
 const parts=[],black=0x1b222b,steel=0x8392a1,white=0xeaeff2,materials=new Map();
 function mat(color){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.57,clippingPlanes:cut?[cut]:[]}));
  return materials.get(color)
 }
 function place(geo,x,y,z,color,parent=courseParent){
  const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);parent.add(m);
  m.userData={g:6,ends:[Infinity],course:true};parts.push(m);meshes?.push(m);return m
 }
 function box(x,y,z,l,w,h,col){return place(new T.BoxGeometry(l,w,h),x,y,z,col)}
 function cyl(x,y,z,r,h,col){const m=place(new T.CylinderGeometry(r,r,h,18),x,y,z,col);m.rotation.x=Math.PI/2;return m}
 // Rahmen, Projektionsfläche und Kurzdistanzprojektor
 box(11.79,17.63,2.34,.06,3.31,2.10,black);
 box(11.755,17.63,2.34,.01,3.23,2.02,white);
 box(11,17.63,3.71,.4,.46,.18,white);
 box(11,17.63,3.615,.37,.43,.018,black);
 cyl(11,17.63,3.925,.026,.25,steel);cyl(11,17.63,4.035,.094,.03,black);
 for(let i=-6;i<=6;i++)box(10.798,17.63+i*.026,3.715,.005,.009,.073,black);
 for(const [x,r,col] of [[11.21,.073,black],[11.227,.055,0x175378],[11.244,.032,0x80dafd]])cyl(x,17.63,3.7,r,.032,col).rotation.z=Math.PI/2;
 const speakers=[];
 function speaker(x,y,z,sub=false){
  speakers.push({id:'KR'+(speakers.length+1),x,y,z,t:sub?1:0});
  const body=box(x,y,z,sub?.59:.41,sub?.66:.4,sub?.64:.72,black);
  body.rotation.order='ZYX';body.rotation.z=Math.atan2(17.63-y,6-x);body.rotation.y=.17;
  const front=sub?.30:.212;
  function attach(m){courseParent.remove(m);body.add(m)}
  attach(box(front,0,0,.02,sub?.62:.37,sub?.6:.68,0x313c46));
  for(const [h,r] of sub?[[0,.25]]:[[-.11,.156],[.19,.075]]){
   const cone=cyl(front+.018,0,h,r,.022,0x10171d);cone.rotation.z=Math.PI/2;attach(cone);
   const dome=cyl(front+.035,0,h,r*.4,.018,0x404953);dome.rotation.z=Math.PI/2;attach(dome)
  }
  attach(box(front+.02,0,-.286,.018,.05,.02,0xe8b338));
  for(const sign of [-1,1]){
   const a=body.localToWorld(new T.Vector3(0,sign*.14,sub?.3:.35));
   cyl(a.x,a.y,(a.z+4.05)/2,.008,4.05-a.z,steel);cyl(a.x,a.y,4.03,.038,.04,black)
  }
 }
 for(const y of [14.23,21.04]){
  speaker(11.25,y,3.32);
  speaker(1.681+(y-13.707)*.2194,y,3.32)
 }
 speaker(2.54,17.63,3.36,true);
 // Schienenachsen aus den BIM-Geometrien. Befestigungspunkte sind schematisch.
 const pendants=[];
 for(const [r,h,offset,col] of [[.009,0,0,0x495561],[.028,.045,0,0x182737],[.036,.032,1,0x485567]]){
  const geo=new T.CylinderGeometry(r,r,1,8);geo.rotateX(Math.PI/2);
  const m=new T.InstancedMesh(geo,mat(col),rails.length);
  rails.forEach(([x,y,z],i)=>{
   const len=h||4.05-z;
   m.setMatrixAt(i,new T.Matrix4().makeScale(1,1,len).setPosition(x,y,offset?4.05-len/2:z+len/2))
  });
  m.userData={g:8,pendant:true,ends:[Infinity]};railParent.add(m);meshes?.push(m);pendants.push(m)
 }
 const dlg=document.createElement('dialog');dlg.id='kursInfo';
 dlg.style.cssText='margin:auto;border:none;border-radius:15px;padding:20px;width:min(460px,90vw);box-sizing:border-box;max-height:88dvh;overflow:auto;background:white;color:#13354b;font:15px/1.45 system-ui';
 dlg.innerHTML=`<style>#kursInfo button,#kursInfo a{display:inline-block;background:#075478;color:white;padding:9px;border-radius:8px;margin:3px 2px;border:0;text-decoration:none;font:600 14px system-ui}#kursInfo label{display:block;margin:10px 0;color:#16364a}#kursInfo input{width:auto}#kursInfo::backdrop{background:#07203677}</style>
 <form method="dialog" style="float:right"><button>Schliessen</button></form><b>Kursraum · Audio & Licht</b>
 <p id="pendantRead" style="background:#e7f4fb;padding:9px" hidden></p><p>Montageskizze von Visuell Akustik AG</p>
 <button data-view="front">Leinwand</button><button data-view="rear">Subwoofer</button><button data-view="rail">Seilaufhängung</button>
 <label><input type="checkbox" checked id="useSketch"> Skizze anzeigen · aus für BIM-Original</label>
 <label><input type="checkbox" checked id="useWire"> Lichtseile im Studio anzeigen</label>
 <p>Leinwand 323 × 202 cm, Oberkante 70 cm unter der Decke. Beamer 55 cm vor der Fläche, Oberkante 25 cm unter der Decke.</p>
 <p>Vier leicht geneigte Lautsprecher, je 50 cm zur Seite und zur Projektionsfläche bzw. Rückwand. Subwoofer hinten mittig. Die schräge Rückwand, Gerätehöhen und Befestigungen sind angenähert.</p>
 <p>Die Lichtseile folgen den Stromschienen. 331 Seilabhänger gemäss Stückliste. Pro geradem Lauf liegen die äusseren Seile je 20 cm vom Ende entfernt. Dazwischen sind die Abstände gleich. Die Aufteilung bei Verzweigungen sowie Seillängen und Stärken sind schematisch. Das BIM zeigt abweichende Gerätepositionen und eine Leinwand von 320 × 200 cm.</p>
 <a href="Kursraum_Montageskizze.pdf" target="_blank" rel="noopener">Skizze öffnen</a><a href="Kursraum_Montageskizze.pdf" download>PDF herunterladen</a>`;
 document.body.append(dlg);
 const sketch=dlg.querySelector('#useSketch'),wire=dlg.querySelector('#useWire');
 function update(){
  const poster=scene.getObjectByName("Wandbilder")?.children.find(o=>Math.abs(o.position.x-11.747)<.001);if(poster){poster.position.z=sketch.checked?2.34:1.985;poster.scale.set(sketch.checked?1.122:1,sketch.checked?1.122:1,1)}
  parts.forEach(m=>m.visible=sketch.checked);original.forEach(m=>m.visible=!sketch.checked);
  pendants.forEach(m=>m.visible=wire.checked);draw()
 }
 dlg.onchange=update;update();
 function info(hit){
  stop();const p=dlg.querySelector('#pendantRead'),row=hit?.object?.userData?.pendant&&rails[hit.instanceId];
  p.hidden=!row;if(row){const [x,y,z,num,n,step,i]=row;p.textContent='Strang '+num+' · Seil '+i+' von '+n+' auf diesem Lauf · Rand je 20 cm · Abstand '+(step*100).toFixed(1).replace('.',',')+' cm'}
  dlg.showModal()
 }
 document.getElementById('kursBtn').onclick=info;
 dlg.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{dlg.close();if(b.dataset.view==='rail')wire.checked=true;update();move(b.dataset.view)});
 info.points=speakers;return info
}

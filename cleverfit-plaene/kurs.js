import * as T from './three.js';
const rails=[[47.628,41.4,3.05],[50.028,41.4,3.05],[38.733,23.157,3.05],[38.733,25.557,3.05],[20.823,3.892,2.95],[23.223,3.892,2.95],[14.723,8.006,3.05],[17.123,8.006,3.05],[18.874,16.716,3.05],[21.274,16.716,3.05],[12.873,24.944,3.05],[15.273,24.944,3.05],[41.628,33.172,3.05],[44.028,33.172,3.05],[46.198,11.642,3.05],[48.598,11.642,3.05],[29.628,33.172,3.05],[32.028,33.172,3.05],[32.628,37.286,3.05],[35.028,37.286,3.05],[24.974,12.12,3.05],[27.374,12.12,3.05],[17.723,3.892,2.95],[20.123,3.892,2.95],[25.565,20.83,3.05],[27.965,20.83,3.05],[35.628,41.4,3.05],[38.028,41.4,3.05],[44.628,41.4,3.05],[47.028,41.4,3.05],[38.003,6.792,3.05],[40.403,6.792,3.05],[44.003,6.792,3.05],[46.403,6.792,3.05],[23.628,41.4,3.05],[26.028,41.4,3.05],[32.628,41.4,3.05],[35.028,41.4,3.05],[20.628,41.4,3.05],[23.028,41.4,3.05],[47.628,29.458,3.05],[50.028,29.458,3.05],[32.628,29.458,3.05],[35.028,29.458,3.05],[11.723,3.892,2.95],[14.123,3.892,2.95],[35.003,6.792,3.05],[37.403,6.792,3.05],[35.628,29.458,3.05],[38.028,29.458,3.05],[47.628,37.286,3.05],[50.028,37.286,3.05],[23.823,8.006,3.05],[26.223,8.006,3.05],[17.628,41.4,3.05],[20.028,41.4,3.05],[15.874,16.716,3.05],[18.274,16.716,3.05],[47.198,15.343,3.05],[49.598,15.343,3.05],[21.974,12.12,3.05],[24.374,12.12,3.05],[23.628,37.286,3.05],[26.028,37.286,3.05],[8.628,29.458,3.05],[11.028,29.458,3.05],[12.874,12.12,3.05],[15.274,12.12,3.05],[21.973,24.944,3.05],[24.373,24.944,3.05],[20.628,37.286,3.05],[23.028,37.286,3.05],[6.873,24.944,3.05],[9.273,24.944,3.05],[2.584,16.201,3.05],[4.984,16.201,3.05],[12.963,16.373,3.05],[12.963,18.773,3.05],[23.823,3.892,2.95],[26.223,3.892,2.95],[14.723,3.892,2.95],[17.123,3.892,2.95],[42.098,11.642,3.05],[44.498,11.642,3.05],[9.873,24.944,3.05],[12.273,24.944,3.05],[22.565,20.83,3.05],[24.965,20.83,3.05],[24.974,16.716,3.05],[27.374,16.716,3.05],[26.628,37.286,3.05],[29.028,37.286,3.05],[41.628,41.4,3.05],[44.028,41.4,3.05],[38.628,41.4,3.05],[41.028,41.4,3.05],[29.628,41.4,3.05],[32.028,41.4,3.05],[26.628,41.4,3.05],[29.028,41.4,3.05],[44.628,37.286,3.05],[47.028,37.286,3.05],[41.628,37.286,3.05],[44.028,37.286,3.05],[38.628,37.286,3.05],[41.028,37.286,3.05],[35.628,37.286,3.05],[38.028,37.286,3.05],[29.628,37.286,3.05],[32.028,37.286,3.05],[35.003,3.892,3.05],[37.403,3.892,3.05],[17.628,37.286,3.05],[20.028,37.286,3.05],[44.628,33.172,3.05],[47.028,33.172,3.05],[38.628,33.172,3.05],[41.028,33.172,3.05],[35.628,33.172,3.05],[38.028,33.172,3.05],[32.628,33.172,3.05],[35.028,33.172,3.05],[26.628,33.172,3.05],[29.028,33.172,3.05],[23.628,33.172,3.05],[26.028,33.172,3.05],[20.628,33.172,3.05],[23.028,33.172,3.05],[17.628,33.172,3.05],[20.028,33.172,3.05],[44.628,29.458,3.05],[47.028,29.458,3.05],[41.628,29.458,3.05],[44.028,29.458,3.05],[38.628,29.458,3.05],[41.028,29.458,3.05],[29.628,29.458,3.05],[32.028,29.458,3.05],[26.628,29.458,3.05],[29.028,29.458,3.05],[23.628,29.458,3.05],[26.028,29.458,3.05],[20.628,29.458,3.05],[23.028,29.458,3.05],[17.628,29.458,3.05],[20.028,29.458,3.05],[30.973,24.944,3.05],[33.373,24.944,3.05],[27.973,24.944,3.05],[30.373,24.944,3.05],[24.973,24.944,3.05],[27.373,24.944,3.05],[18.873,24.944,3.05],[21.273,24.944,3.05],[15.873,24.944,3.05],[18.273,24.944,3.05],[19.465,20.83,3.05],[21.865,20.83,3.05],[16.465,20.83,3.05],[18.865,20.83,3.05],[30.974,16.716,3.05],[33.374,16.716,3.05],[27.974,16.716,3.05],[30.374,16.716,3.05],[21.974,16.716,3.05],[24.374,16.716,3.05],[30.974,12.12,3.05],[33.374,12.12,3.05],[27.974,12.12,3.05],[30.374,12.12,3.05],[18.874,12.12,3.05],[21.274,12.12,3.05],[15.874,12.12,3.05],[18.274,12.12,3.05],[14.628,29.458,3.05],[17.028,29.458,3.05],[11.628,29.458,3.05],[14.028,29.458,3.05],[5.628,29.458,3.05],[8.028,29.458,3.05],[20.823,8.006,3.05],[23.223,8.006,3.05],[17.723,8.006,3.05],[20.123,8.006,3.05],[11.723,8.006,3.05],[14.123,8.006,3.05],[8.723,3.892,2.95],[11.123,3.892,2.95],[38.003,3.892,3.05],[40.403,3.892,3.05],[41.003,3.892,3.05],[43.403,3.892,3.05],[44.003,3.892,3.05],[46.403,3.892,3.05],[41.003,6.792,3.05],[43.403,6.792,3.05],[38.733,20.157,3.05],[38.733,22.557,3.05],[38.733,17.157,3.05],[38.733,19.557,3.05],[38.733,14.157,3.05],[38.733,16.557,3.05],[38.733,11.157,3.05],[38.733,13.557,3.05],[40.648,11.993,3.05],[40.648,14.393,3.05],[8.584,16.201,3.05],[10.984,16.201,3.05],[5.584,16.201,3.05],[7.984,16.201,3.05],[5.584,19.071,3.05],[7.984,19.071,3.05],[8.584,19.071,3.05],[10.984,19.071,3.05],[2.584,19.071,3.05],[4.984,19.071,3.05],[46.847,19.619,3.05],[48.948,25.319,3.05],[41.748,25.319,3.05],[45.848,25.319,3.05],[40.798,11.643,3.05],[41.598,11.643,3.05],[10.523,8.006,3.05],[11.323,8.006,3.05],[14.674,16.715,3.05],[15.474,16.715,3.05],[4.073,24.943,3.05],[46.803,3.892,3.05],[47.603,3.892,3.05],[46.803,6.792,3.05],[47.603,6.792,3.05],[44.898,11.643,3.05],[45.698,11.643,3.05],[32.482,8.427,3.05],[29.728,8.028,3.05],[29.728,8.828,3.05],[15.528,33.171,3.05],[17.128,33.171,3.05],[38.733,9.057,3.05],[38.733,10.657,3.05],[41.748,9.793,3.05],[45.848,9.793,3.05],[48.948,9.793,3.05],[48.948,11.393,3.05],[45.849,23.269,3.05],[45.849,24.869,3.05],[48.947,21.169,3.05],[48.947,22.769,3.05],[47.098,20.92,3.05],[48.698,20.92,3.05],[41.749,23.269,3.05],[41.749,24.869,3.05],[48.949,23.269,3.05],[48.949,24.869,3.05],[10.774,12.12,3.05],[12.374,12.12,3.05],[44.163,19.774,3.05],[45.763,19.774,3.05],[44.163,14.982,3.05],[45.763,14.982,3.05],[47.098,13.743,3.05],[48.698,13.743,3.05],[4.773,24.944,3.05],[6.373,24.944,3.05],[42.163,19.774,3.05],[43.763,19.774,3.05],[30.632,7.878,3.05],[32.232,7.878,3.05],[42.163,14.982,3.05],[43.763,14.982,3.05],[40.648,20.269,3.05],[40.648,22.669,3.05],[46.198,23.019,3.05],[48.598,23.019,3.05],[42.098,23.019,3.05],[44.498,23.019,3.05],[47.198,19.318,3.05],[49.598,19.318,3.05],[46.847,15.043,3.05],[41.748,9.343,3.05],[45.848,9.343,3.05],[48.948,11.893,3.05],[48.948,13.493,3.05],[14.341,20.829,3.05],[15.962,20.829,3.05],[46.847,14.693,3.05],[48.949,9.343,3.05],[47.578,33.171,3.05],[49.578,33.171,3.05],[30.105,7.878,3.05],[29.728,9.178,3.05],[40.798,23.019,3.05],[44.898,23.019,3.05],[46.847,19.969,3.05]];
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
 function speaker(x,y,z,sub=false){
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
 <p>Montageskizze von Visuell Akustik AG</p>
 <button data-view="front">Leinwand</button><button data-view="rear">Subwoofer</button><button data-view="rail">Seilaufhängung</button>
 <label><input type="checkbox" checked id="useSketch"> Skizze anzeigen · aus für BIM-Original</label>
 <label><input type="checkbox" checked id="useWire"> Lichtseile im Studio anzeigen</label>
 <p>Leinwand 323 × 202 cm, Oberkante 70 cm unter der Decke. Beamer 55 cm vor der Fläche, Oberkante 25 cm unter der Decke.</p>
 <p>Vier leicht geneigte Lautsprecher, je 50 cm zur Seite und zur Projektionsfläche bzw. Rückwand. Subwoofer hinten mittig. Die schräge Rückwand, Gerätehöhen und Befestigungen sind angenähert.</p>
 <p>Die Lichtseile folgen den Stromschienen. Abstände, Längen und Seilstärken sind schematisch. Das BIM zeigt abweichende Gerätepositionen und eine Leinwand von 320 × 200 cm.</p>
 <a href="Kursraum_Montageskizze.pdf" target="_blank" rel="noopener">Skizze öffnen</a><a href="Kursraum_Montageskizze.pdf" download>PDF herunterladen</a>`;
 document.body.append(dlg);
 const sketch=dlg.querySelector('#useSketch'),wire=dlg.querySelector('#useWire');
 function update(){
  const poster=scene.getObjectByName("Wandbilder")?.children.find(o=>Math.abs(o.position.x-11.747)<.001);if(poster){poster.position.z=sketch.checked?2.34:1.985;poster.scale.set(sketch.checked?1.122:1,sketch.checked?1.122:1,1)}
  parts.forEach(m=>m.visible=sketch.checked);original.forEach(m=>m.visible=!sketch.checked);
  pendants.forEach(m=>m.visible=wire.checked);draw()
 }
 dlg.onchange=update;update();
 function info(){stop();dlg.showModal()}
 document.getElementById('kursBtn').onclick=info;
 dlg.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{dlg.close();if(b.dataset.view==='rail')wire.checked=true;update();move(b.dataset.view)});
 return info
}

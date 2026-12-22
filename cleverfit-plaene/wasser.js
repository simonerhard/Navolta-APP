import * as T from './three.js';
const pi=Math.PI;
export function sanitation(root,cut,walk){
 const sites=[],clip=cut?[cut]:[];
 const metal=new T.MeshStandardMaterial({color:0x94afc0,metalness:.5,roughness:.26,clippingPlanes:clip});
 const tile=new T.MeshStandardMaterial({color:0xf1f4f6,clippingPlanes:clip});
 const dark=new T.MeshStandardMaterial({color:0x273e50,clippingPlanes:clip});
 const spray=new T.LineBasicMaterial({color:0xacf1ff,transparent:true,opacity:.65,depthWrite:false,clippingPlanes:clip});
 const foam=new T.PointsMaterial({color:0xe5fcff,size:.019,transparent:true,opacity:.76,depthWrite:false,clippingPlanes:clip});
 function mesh(d,geo,m,x,y,z){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.userData={g:13,water:d,ends:[Infinity]};root.add(o);return o
 }
 function cyl(d,x,y,z,r,h,m,rot=pi/2){
  const o=mesh(d,new T.CylinderGeometry(r,r,h,24),m,x,y,z);o.rotation.x=rot;return o
 }
 function add(kind,label,x,y,s,z){
  const d={kind,label,x,y,s,z,start:-1,length:kind===0?20:kind===1?3.6:2.4};
  sites.push(d);
  if(kind===0){
   if(s>0||x<47.5){
    cyl(d,x,y+s*.044,1.66,.013,1.02,metal);
    cyl(d,x,y+s*.094,2.176,.019,.145,metal,0);
    cyl(d,x,y+s*.162,2.15,.063,.032,metal).rotation.x=pi/2+s*.36;
    cyl(d,x,y+s*.17,2.134,.055,.007,dark).rotation.x=pi/2+s*.36
   }
   cyl(d,x,y+s*.16,1.11,.063,.038,metal,0);
   cyl(d,x,y+s*.188,1.11,.04,.025,dark,0);
  }else if(kind===1){
   mesh(d,new T.BoxGeometry(.25,.022,.165),metal,x,y+s*.024,1.061);
   mesh(d,new T.BoxGeometry(.135,.019,.075),dark,x-.035,y+s*.045,1.06);
   mesh(d,new T.BoxGeometry(.052,.019,.075),tile,x+.067,y+s*.045,1.06);
  }
  d.led=mesh(d,new T.BoxGeometry(.044,.006,.008),new T.MeshBasicMaterial({color:0x68d5ef,clippingPlanes:clip}),x,y+s*(kind===0?.205:kind===1?.056:.23),kind===0?1.11:kind===1?1.124:1.04);
  if(kind===1){
   const m=new T.MeshStandardMaterial({color:0x619aa8,transparent:true,opacity:.86,roughness:.18,clippingPlanes:clip});
   d.pool=mesh(d,new T.CircleGeometry(1,40),m,x,y+s*.323,z);d.pool.scale.set(.097,.129,1)
  }
 }
 for(const s of [-1,1]){
  const room=s===1?'Damen':'Herren';
  for(const [i,x] of [47.033,48.063,49.163,50.263].entries())add(0,'Dusche '+room+' '+(i+1),x,s>0?17.596:16.882,s,.085);
  for(const [i,x] of (s>0?[43.889,44.818,45.748]:[44.818,45.748]).entries())add(1,'WC '+room+' '+(i+1),x,s>0?17.595:16.884,s,.413)
 }
 add(1,'WC barrierefrei',41.057,16.915,-1,.457);
 for(const [i,x] of [43.24,43.94].entries())add(2,'Urinal '+(i+1),x,16.884,-1,.63);
 if(!walk)return;
 // Auslauf, Höhe der Beckeninnenseite und Blickrichtung zum Hahn im BIM.
 for(const [label,x,y,h,z,yaw,g=13] of [
  ['WC Herren',44.541,13.174,1.014,.824,pi],['Garderobe Herren',45.541,12.589,1.014,.824,0],
  ['WC Damen',44.541,21.455,1.014,.824,0],['Garderobe Damen',45.541,22.04,1.014,.824,pi],
  ['WC barrierefrei',41.307,15.745,1.018,.827,pi/2],['Putzraum',43.093,18.977,1.19,.955,pi/2],
  ['Küche',36.53,22.342,1.23,.774,pi,11]
 ]){
  const d={label:'Wasser · '+label,x,y,h,z,g,kind:3,length:Infinity,start:-1,nx:Math.sin(yaw),ny:Math.cos(yaw)};
  sites.push(d);
  d.led=cyl(d,x,y,h,.009,.009,metal);
  d.led.material=new T.MeshBasicMaterial({color:0x68d5ef});
 }
 const {draw,where,say}=walk;
 const dryers=[];
 for(const [x,y,s,label] of [[44.741,22.052,1,'Garderobe Damen'],[45.341,21.442,-1,'WC Damen'],[45.341,13.187,1,'WC Herren'],[44.741,12.577,-1,'Garderobe Herren']]){
  const d={kind:4,x,y,s,label:'Trockner · '+label,start:-1,length:8};
  d.led=mesh(d,new T.BoxGeometry(.064,.009,.009),new T.MeshBasicMaterial({color:0x68d5ef}),x,y+s*.006,.93);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(6*40),3));
  d.air=new T.LineSegments(g,new T.LineBasicMaterial({color:0xc4f3ff,transparent:true,opacity:.74,depthWrite:false}));
  d.air.visible=false;d.air.frustumCulled=false;d.air.userData.decor=true;root.add(d.air);dryers.push(d);sites.push(d)
 }
 function fan(d){
  if(d.start>=0){
   d.start=-1;d.air.visible=false;d.led.material.color.setHex(0x68d5ef);draw();return
  }
  sound();d.start=performance.now();d.air.visible=true;d.led.material.color.setHex(0x55ff87);draw()
 }
 function air(d,t){
  const a=d.air.geometry.attributes.position;
  for(let i=0;i<40;i++){
   const f=(i*.618+t*1.75)%1;
   for(let j=0;j<2;j++){
    const v=f+j*.135;
    a.setXYZ(i*2+j,d.x+.011*(i%20-9.5)+.006*Math.sin(v*7+i),d.y+d.s*(-.086+.038*Math.sin(i*1.43)+v*.04),1.024+.205*v)
   }
  }
  a.needsUpdate=true;draw()
 }
 const button=document.createElement('button');button.hidden=true;button.id='flow52';button.style.cssText='position:fixed;bottom:23%;left:50%;transform:translateX(-50%);z-index:5;background:#064862;border:1px solid #83e4f5;max-width:90vw;padding:10px 15px;white-space:nowrap;border-radius:22px';document.body.append(button);
 let active=null,ac,channel,motor;
 function sound(){
  try{
   if(!ac){
    ac=new AudioContext();const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),p=b.getChannelData(0);
    for(let i=0;i<p.length;i++)p[i]=Math.random()*2-1;
    const src=ac.createBufferSource(),filter=ac.createBiquadFilter();src.buffer=b;src.loop=true;filter.type='bandpass';filter.frequency.value=1600;filter.Q.value=.36;
    channel=ac.createGain();channel.gain.value=0;src.connect(filter).connect(channel).connect(ac.destination);src.start();
    const wind=ac.createBiquadFilter();wind.type='lowpass';wind.frequency.value=640;
    motor=ac.createGain();motor.gain.value=0;src.connect(wind).connect(motor).connect(ac.destination);
    const hum=ac.createOscillator(),level=ac.createGain();hum.frequency.value=172;level.gain.value=.065;hum.connect(level).connect(motor);hum.start()
   }
   ac.resume().catch(()=>{})
  }catch{}
 }
 function particles(d){
  function create(Type,n,m){
   const g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(n*3),3);a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',a);
   const o=new Type(g,m);o.frustumCulled=false;o.userData.decor=true;root.add(o);return o
  }
  d.jets=create(T.LineSegments,d.kind===0?1008:192,spray);d.drops=create(T.Points,108,foam);
  if(d.kind===3){
   d.stream=cyl(d,d.x,d.y,d.h,.007,1,new T.MeshBasicMaterial({color:0x8ae5ff,transparent:true,opacity:.78,depthWrite:false}));
   d.stream.userData.decor=true;
   d.drops.material=foam.clone();d.drops.material.size=.006
  }
 }
 function end(d){
  if(d.stream)d.stream.visible=false;d.start=-1;d.jets.visible=d.drops.visible=false;d.led.material.color.setHex(0x68d5ef);
  if(d.pool)d.pool.position.z=d.z;draw()
 }
 function toggle(d){
  if(!d)return;
  if(d.kind===4)return fan(d);
  if(d.start>=0){if(!d.kind||d.kind===3)end(d);return}
  sound();if(!d.jets)particles(d);
  if(d.stream)d.stream.visible=true;d.jets.visible=d.drops.visible=true;d.start=performance.now();d.led.material.color.setHex(0x39ffa5);draw()
 }
 button.onclick=()=>toggle(active);
 function animate(d,t){
  const {x,y,z,s,kind}=d,A=d.jets.geometry.attributes.position,B=d.drops.geometry.attributes.position;
  if(kind===3){
   const span=d.h-z,v=Math.min(1,t*6);
   for(let i=0;i<A.count;i++){
    const f=v*(Math.floor(i/2)+i%2)/(A.count/2),a=f*22-t*14;
    A.setXYZ(i,x+.001*Math.sin(a),y+.001*Math.cos(a),d.h-span*f)
   }
   d.stream.scale.y=span*v;d.stream.position.z=d.h-span*v/2;
   for(let i=0;i<B.count;i++){
    const f=(i*.618+t*3.7)%1,a=i*2.399,r=f*(.027+.052*(i%9)/8);
    B.setXYZ(i,x+r*Math.sin(a),y+r*Math.cos(a),z+4*f*(1-f)*(.016+.036*(i%11)/10))
   }
   d.drops.visible=v===1;A.needsUpdate=B.needsUpdate=true;draw();return
  }
  const intensity=Math.min(1,(d.length-t)*2.8);
  if(d.pool)d.pool.position.z=z+.029*Math.sin(t*pi/d.length)+.004*Math.sin(t*15);
  function point(j,k,f){
   const a=j*2.39996,r=Math.sqrt((j%41+1)/42);
   if(!kind){
    const v=Math.min(f,t*1.75),w=(.038+v*.195)*r;
    A.setXYZ(k,x+w*Math.cos(a),y+s*(.165+.58*v+w*Math.sin(a)),2.13-(2.13-z)*(.28*v+.72*v*v))
   }else if(kind===1){
    const u=a+f*1.55-t*3.7,w=1-f*.54;
    A.setXYZ(k,x+.112*w*Math.cos(u),y+s*(.323+.142*w*Math.sin(u)),z+.056-.068*f+.008*Math.sin(a+t*4))
   }else A.setXYZ(k,x+.099*Math.cos(a)*(1-f),y-s*(-.14-.08*f),.99-.36*f)
  }
  for(let i=0;i<A.count/2;i++){
   const f=(t*(kind?1.53:1.69)+i*.61803)%1;
   point(i,i*2,f);point(i,i*2+1,Math.min(1,f+.034*intensity))
  }
  for(let i=0;i<B.count;i++){
   const p=(i*.373+t*3.1)%1,a=i*2.4+t*(kind?3:.25),r=kind?.084:.17;
   B.setXYZ(i,x+r*(.45+p)*Math.cos(a),y+s*((kind===0?.745:kind===1?.323:.22)+r*(.45+p)*Math.sin(a)),z+4*p*(1-p)*(.024+.04*(i%7)/7)*intensity)
  }
  A.needsUpdate=B.needsUpdate=true;d.drops.visible=kind!==0||t>.54;draw()
 }
 function tick(now){
  const [x,y,yaw,available]=where();let best=Infinity,gain=0,blow=0;active=null;
  for(const d of sites){
   const dx=d.x-x,dy=d.y-y,r=Math.hypot(dx,dy);
   if(d.start>=0){
    const t=(now-d.start)/1000;
    if(d.kind===4){
     if(t>=d.length)fan(d);else{air(d,t);blow+=.29*Math.min(1,t*6,(d.length-t)*4)/(1+r*r*.7)}
    }else if(t>=d.length)end(d);
    else{animate(d,t);gain+=(d.kind===3?.045:.105)*Math.min(1,(d.length-t)*2)/(1+r*r*.55)}
   }
   const limit=d.kind===0?1.95:d.kind===1?1.43:1.65;
   if(!available||r>limit)continue;
   if(d.kind===3){
    if(dx*d.nx+dy*d.ny<.04||Math.abs(dx*d.ny-dy*d.nx)>.68)continue
   }else if(dy*d.s>=0||Math.abs(dx)>(d.kind===0?.54:.44))continue;
   const dot=(dx*Math.sin(yaw)+dy*Math.cos(yaw))/Math.max(.01,r);
   if(dot>.36&&r-dot<best){best=r-dot;active=d}
  }
  if(motor)motor.gain.setTargetAtTime(Math.min(.34,blow),ac.currentTime,.07);
  if(channel)channel.gain.setTargetAtTime(Math.min(.16,gain),ac.currentTime,.09);
  button.hidden=!active;button.style.bottom=active?.kind?'19%':'23%';
  if(active){
   const running=active.start>=0;
   const text=active.kind===4?active.label+(running?' · Stopp · '+Math.ceil(active.length-(now-active.start)/1000)+' s':' · Start'):active.kind===3?active.label+(running?' · Aus':' · Ein'):active.label+' · '+(running?(active.kind?'Spült …':'Aus · '+Math.ceil(active.length-(now-active.start)/1000)+' s'):(active.kind?'Spülen':'Ein'));
   if(button.textContent!==text)button.textContent=text;
   button.disabled=running&&(active.kind===1||active.kind===2)
  }
 }
 function hit(u,p){
  if(u.mirror)return false;
  const dryer=u.water?.kind===4?u.water:u.g===13&&dryers.find(d=>Math.abs(p.x-d.x)<.155&&(d.y-p.y)*d.s>-.012&&(d.y-p.y)*d.s<.205&&p.z>.365&&p.z<1.05);
  if(dryer){
   const [x,y,,available]=where();if(!available)return false;
   if(Math.hypot(x-dryer.x,y-dryer.y)>2.5||(y-dryer.y)*dryer.s<0)say('Bitte vor den Handtrockner gehen');else fan(dryer);
   return true
  }
  const tap=u.water?.kind===3?u.water:sites.find(d=>d.kind===3&&u.g===d.g&&p.z>d.z-.09&&p.z<d.h+.13&&Math.abs(p.x-d.x)<.26&&Math.abs(p.y-d.y)<.26);
  if(tap){
   const [x,y,,available]=where();
   if(!available)return false;
   if(Math.hypot(tap.x-x,tap.y-y)>2.6||(tap.x-x)*tap.nx+(tap.y-y)*tap.ny<0)say('Bitte vor das Becken gehen');
   else toggle(tap);
   return true
  }
  if(u.g!==13)return false;
  const d=u.water||sites.find(d=>d.kind<3&&Math.abs(p.x-d.x)<(d.kind?.235:.42)&&(p.y-d.y)*d.s>-.02&&(p.y-d.y)*d.s<(d.kind?.62:.35)&&p.z>.22&&p.z<(d.kind?1.19:2.25));
  if(!d)return false;
  const [x,y]=where();if(Math.hypot(d.x-x,d.y-y)>2.8||d.s*(y-d.y)<0){say('Bitte näher an die Armatur gehen');return true}
  toggle(d);return true
 }
 return {tick,hit}
}

import {parts} from './dispo.js';
let doors;
async function cabinet(){
 const tex=await new T.TextureLoader().loadAsync('dispo.png');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const group=new T.Group();group.position.set(35.66,19.65,1.26);group.rotation.z=Math.PI;scene.add(group);
 let partIndex=-1;const blocks=[],unit=1.5/709;
 function box(x,z,w,h,offset,depth,color){blocks.push([new T.Matrix4().makeScale(w*unit,depth,h*unit).setPosition((x-354.5)*unit,-offset-depth/2,(330.5-z)*unit),new T.Color(color),partIndex])}
 box(354.5,330.5,709,661,0,.096,0xdddcd4);
 const face=new T.Mesh(new T.PlaneGeometry(1.5,1.4),new T.MeshBasicMaterial({map:tex,color:0xc8c8bd}));face.rotation.x=Math.PI/2;face.position.y=-.097;group.add(face);
 for(const x of [3,236,472,706])box(x,330,5,660,.098,.106,0xf2f1e8);
 for(const y of [6,655])box(354,y,708,11,.098,.107,0xf0efe6);
 for(const [name,x,y,w] of parts){
  partIndex++;const terminal=name.includes('X'),nh=name.startsWith('-30F'),plc=name.startsWith('-30')&&!nh,ls=name.includes('F')&&!nh&&name!='-13F1',main=name=='-10Q1',h=terminal?30:nh?94:42;
  box(x,y,w-.55,h,.098,.056,terminal?0x919797:plc?0x485960:name=='-13F1'?0x27292a:0xe3e1d8);
  if(terminal){box(x,y,3,4,.154,.004,0x41464c);continue}
  if(plc){box(x,y,w*.76,16,.154,.006,0x253434);box(x,y-4,w*.65,6,.16,.002,0x93b8ae);continue}
  if(nh){box(x,y,18,72,.154,.02,0xb4b7b4);box(x,y,14,52,.174,.012,0x626665);continue}
  box(x,y,w-.8,20,.154,.012,0xf6f4ed);
  for(let a=4;a<w;a+=8.5)for(const j of [-16,16])box(x-w/2+a,y+j,2.6,2.8,.154,.002,0x4d5554);
  if(ls||main){box(x,y-9,w-1,1.6,.166,.001,0x118b65);box(x,y+3,w*.74,6,.166,.019,main?0xc93824:0x33383b);if(name.includes('F')&&w>=16)box(x-w*.33,y-4,3,3,.166,.003,0x95999b)}
  else box(x,y,w*.62,5,.166,.009,name==='-13F1'?0xc33121:0x52595f)
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.58}),blocks.length);
 blocks.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});group.add(mesh);
 const dlg=$('dispo'),panel=$('sheet'),view=$('viewport'),list=$('devices');
 let zoom=1,selected=null;
 function scale(v){zoom=Math.max(1,Math.min(6,v));panel.style.width=Math.min(view.clientWidth,view.clientHeight*709/661)*zoom+'px';if(selected)selected.scrollIntoView({block:'center',inline:'center'})}
 function pick(i,focus=true){
  const [id,x,y,w,page,desc]=parts[i];list.value=i;
  selected?.classList.remove('on');selected=panel.children[i+1];selected.classList.add('on');
  $('info').textContent=id+' · '+desc;$('circuit').href='uv.pdf#page='+page;$('circuit').textContent='Schema '+id.match(/\d+/)[0]+'';
  if(focus)scale(Math.max(zoom,innerWidth<700?4:2))
 }
 parts.forEach(([id,x,y,w,,desc],i)=>{
  const b=document.createElement('button');b.title=id+' · '+desc;b.ariaLabel=b.title;
  b.style.cssText='left:'+x/7.09+'%;top:'+y/6.61+'%;width:'+(w/7.09)+'%;height:'+(id.startsWith('-30F')?14:id.includes('X')?4.5:6.3)+'%';b.onclick=()=>pick(i,false);panel.append(b)
 });
 parts.map((p,i)=>i).sort((a,b)=>parts[a][0].localeCompare(parts[b][0],'de',{numeric:true})).forEach(i=>list.add(new Option(parts[i][0],i)));
 list.onchange=()=>pick(+list.value);
 $('larger').onclick=()=>scale(zoom+1);$('smaller').onclick=()=>scale(zoom-1);$('fit').onclick=()=>scale(1);
 $('closeUV').onclick=()=>dlg.close();$('openUV').onclick=()=>{stop();dlg.showModal();scale(1)};
 addEventListener('resize',()=>{if(dlg.open)scale(zoom)});
 let press;world.addEventListener('pointerdown',e=>press=[e.clientX,e.clientY]);
 world.addEventListener('click',e=>{if($('openUV').hidden||!press||Math.hypot(press[0]-e.clientX,press[1]-e.clientY)>6)return;
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
 const hit=ray.intersectObject(mesh)[0];if(hit||ray.intersectObject(face).length){$('openUV').click();if(hit&&blocks[hit.instanceId][2]>=0)pick(blocks[hit.instanceId][2])}})
}
import * as T from './three.js';
import {equipment} from './geraete.js';
const $=id=>document.getElementById(id),world=$('world'),map=$('map'),ctx=map.getContext('2d'),scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.038,135);
const locations=[['Training',26,24.6,-.18],['01 Windfang',30.55,3.45,0],['02 Empfang',28.1,6.1,.26],['03 Lounge',40.7,5.5,1.5],['04 Studioleitung',49.5,5.25,-.35],['05 Solarium 1',37,10.25,-2.7],['06 Solarium 2',37,13.8,-2.65],['07 Massage',37,16.7,-2.35],['08 Lager',37,18.6,-1.65],['09 Technikraum',36.17,21.05,-2.74],['10 Personal / Küche',36.9,25.2,-2.4],['11 Korridor',38.7,9.8,0],['12 Putzraum',40.3,18.7,1.8],['13 WC Damen',42.6,20.18,1.55],['14 Garderobe Damen',46.5,23.13,-1.55],['15 Dusche Damen',49.55,19.4,-2],['16 WC barrierefrei',40.27,15.73,.15],['17 WC Herren',42.8,14.1,1.35],['18 Garderobe Herren',46.4,11.2,-1.56],['19 Dusche Herren',49.55,15.2,-1.15],['Cardio',8.6,24.3,-.06],['Freihanteln',19.6,10.6,-1.96],['Training hinten',39,38.4,-1.8],['Kursraum',10.4,17.6,-1.57]];

let gl,data,texture,labels,gear,shadow,mini,dirty=true,x,y,yaw,pitch,fx=0,fy=0,phase=0,joyX=0,joyY=0;
const keys=new Set(),floorMap=document.createElement('canvas'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('bob').checked=!reduced;
if(parent!==window&&location.search==='?plan=1'){
 $('back').textContent='← Zum Plan';$('back').onclick=e=>{e.preventDefault();parent.postMessage('cf-close',location.origin)}
}
const back=location.hash.slice(1);if(/^(map|power|light|S\d+|L\d+|bsp|situation|fwlp|uv\d*)$/.test(back))$('back').href='modell.html#'+back;
let timer;
function say(t){$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2000)}
function free(a,b){
 if(a<.1||a>=54||b<0||b>=46||data[4*(Math.floor(b*24)*1296+Math.floor(a*24))]<59)return false;
 if(gear.group.visible)for(const q of gear.boxes){const dx=a-q.x,dy=b-q.y;if(Math.abs(dx*q.c+dy*q.s)<q.w+.22&&Math.abs(dy*q.c-dx*q.s)<q.h+.22)return false}
 return true
}
function jump(a,b,dir){
 if(!free(a,b)){say('Bitte eine freie Bodenfläche wählen');return false}
 x=a;y=b;yaw=dir;pitch=-.065;fx=fy=phase=0;dirty=true;return true
}
function spawn(i){const [,a,b,d]=locations[i];if(jump(a,b,d)){$('place').value=i;if(i===9)pitch=-.36}}
function miniMap(){
 mini=document.createElement('canvas');mini.width=432;mini.height=368;const m=mini.getContext('2d'),im=m.createImageData(432,368);
 for(let j=0;j<368;j++)for(let i=0;i<432;i++){
  const k=4*(i+j*432),h=4*(3*i+(367-j)*3*1296);
  im.data.set(data[h]?[185,208,216,240]:[12,31,44,192],k)
 }
 m.putImageData(im,0,0)
 if(gear.group.visible)for(const q of gear.boxes){m.save();m.translate(q.x*8,368-q.y*8);m.rotate(-Math.atan2(q.s,q.c));m.fillStyle='#728893';m.fillRect(-q.w*8,-q.h*8,q.w*16,q.h*16);m.restore()}
}
function drawMap(){
 ctx.clearRect(0,0,432,368);ctx.drawImage(mini,0,0);ctx.save();ctx.translate(x*8,368-y*8);ctx.rotate(yaw);ctx.fillStyle='#008dd877';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,68,-2.16,-.98);ctx.fill();ctx.fillStyle='#0069a2';ctx.strokeStyle='white';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(12,10);ctx.lineTo(0,6);ctx.lineTo(-12,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
}
function size(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.87?83:cam.aspect>2?56:69;cam.updateProjectionMatrix();gl.setPixelRatio(Math.min(devicePixelRatio,1.45,Math.sqrt(2100000/(innerWidth*innerHeight))));gl.setSize(innerWidth,innerHeight,false);dirty=true}
function stop(){keys.clear();fx=fy=joyX=joyY=0;$('knob').style.transform='none';dirty=true}
function input(){
 addEventListener('resize',size);addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
 addEventListener('keydown',e=>{if(!$('dispo').open&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&$('panel').hidden&&['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();keys.add(e.code)}});
 addEventListener('keyup',e=>keys.delete(e.code))
 let drag=null,stick=null;
 world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY];$('panel').hidden=true};
 world.onpointermove=e=>{if(drag&&e.pointerId===drag[0]){const s=2.3/Math.max(400,Math.min(innerHeight,innerWidth));yaw-=(e.clientX-drag[1])*s;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[2])*s,-1.36,1.36);drag=[drag[0],e.clientX,e.clientY];dirty=true}};
 world.onlostpointercapture=()=>drag=null;
 const pad=$('stick');
 pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e)};
 pad.onpointermove=e=>{if(e.pointerId!==stick)return;const r=pad.getBoundingClientRect(),u=e.clientX-r.left-r.width/2,v=e.clientY-r.top-r.height/2,l=Math.max(36,Math.hypot(u,v));joyX=u/l;joyY=-v/l;$('knob').style.transform='translate('+joyX*36+'px,'+(-joyY*36)+'px)'};
 pad.onlostpointercapture=()=>{stick=null;joyX=joyY=0;$('knob').style.transform='none'};
 $('place').onchange=e=>{spawn(+e.target.value);e.target.blur()};
 map.onclick=e=>{const r=map.getBoundingClientRect();if(jump(54*(e.clientX-r.left)/r.width,46-46*(e.clientY-r.top)/r.height,yaw))$('place').value=''};
 $('settings').onclick=$('done').onclick=()=>{stop();$('panel').hidden=!$('panel').hidden};
 $('eye').oninput=e=>{$('metres').textContent=Number(e.target.value).toFixed(2).replace('.',',')+' m';dirty=true};
 $('gear').onchange=e=>{gear.group.visible=e.target.checked;gl.shadowMap.needsUpdate=true;if(!free(x,y))spawn(0);miniMap();$('state').textContent=e.target.checked?'Geräte und Materialien beispielhaft':'Beispielgeräte ausgeblendet';dirty=true};
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('Vollbild in diesem Browser nicht verfügbar')}};
 if(!document.fullscreenEnabled)$('full').hidden=true;
 if(matchMedia('(pointer:coarse)').matches||innerWidth<700)$('hint').firstChild.textContent='Links gehen · Im Bild umsehen';
}
let prev=0;
function loop(now){
 requestAnimationFrame(loop);const dt=Math.min((now-prev)*.001,.105);prev=now;
 const key=(a,b)=>Number(keys.has(a)||keys.has(b));
 const turn=key('KeyE')-key('KeyQ');if(turn){yaw+=turn*dt*1.6;dirty=true}
 let f=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+joyY,r=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+joyX;
 const speed=($('slow').checked?.72:1.47)/Math.max(1,Math.hypot(f,r)),s=Math.sin(yaw),c=Math.cos(yaw),a=1-Math.exp(-dt*14);
 fx+=((s*f+c*r)*speed-fx)*a;fy+=((c*f-s*r)*speed-fy)*a;
 if(Math.hypot(fx,fy)>.004){
  const ax=x,ay=y;
  const steps=Math.ceil(dt/.022)||1;
  for(let j=0;j<steps;j++){const u=fx*dt/steps,v=fy*dt/steps;if(free(x+u,y))x+=u;if(free(x,y+v))y+=v}
  phase+=Math.hypot(x-ax,y-ay)*4.45;dirty=true
 }
 if(!dirty)return;dirty=false;
 if((fx||fy)&&Math.hypot(fx,fy)<.004){fx=fy=0}
 
 const bob=$('bob').checked?Math.min(1,Math.hypot(fx,fy))*.014:0;
 cam.position.set(x+c*bob*Math.cos(phase),y-s*bob*Math.cos(phase),.07+Number($('eye').value)+bob*Math.sin(phase*2));
 cam.lookAt(cam.position.x+s*Math.cos(pitch),cam.position.y+c*Math.cos(pitch),cam.position.z+Math.sin(pitch));
 $('openUV').hidden=!(x>33.8&&x<37.7&&y>19.65&&y<21.92);
 if($('place').value!==''&&Math.hypot(x-locations[$('place').value][1],y-locations[$('place').value][2])>1.8)$('place').value='';
 gl.render(scene,cam);drawMap()
}
async function read(file){
 const r=await fetch(file+'.bin');if(!r.ok)throw Error(file);
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
const palette=[0x747879,0x555555,0x888888,0x666666,0x676e70,0xc1c0bc,0x333637,0xa7a49e,0x272829,0x37393c,0xbbb4aa,0x63534a,0x7c8585,0x898f92,0x505458,0x292b2f];
function finish(g,name){
 if(g===7&&name==='Stützen')return 0xa32022;
 if(/verkehrsrot|RAL 3020/i.test(name))return 0xc11e21;
 if(/weiss|9016/i.test(name))return 0xe7e4df;
 if(/graphit|7024|schwarz/i.test(name))return 0x37383b;
 if(/platingrau|7036/i.test(name))return 0x98948f;
 if(/vinyl/i.test(name))return 0xa48970;
 if(/brick/i.test(name))return 0x925442;
 if(/glas/i.test(name))return 0x86b3c5;
 if(/Holz/i.test(name))return 0xad845a;
 if(/Belco Sport/i.test(name))return 0x3a3c40;
 if(/RRK|Alu|Rahmen/.test(name))return 0x41454a;
 return palette[g]
}
function material(){
 const m=new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.68,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
 s.uniforms.doors={value:doors};s.uniforms.lightWalk={value:texture};s.uniforms.furn={value:shadow};s.uniforms.showGear={value:1};m.userData.shader=s;
 s.vertexShader='attribute float kind; varying float k; varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;k=kind;');
 s.fragmentShader=`varying float k; varying vec3 wp; uniform sampler2D doors; uniform sampler2D lightWalk; uniform sampler2D furn; uniform float showGear;
 float grain(vec2 p){vec3 t=fract(vec3(p.xyx)*.1031);t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(wp.z>.10&&wp.z<2.15&&texture2D(doors,wp.xy/vec2(54.,46.)).r>.5)discard;vec3 wn=abs(normalize(cross(dFdx(wp),dFdy(wp))));
 vec2 uvw=wn.z>.6?wp.xy:vec2(wn.x>.6?wp.y:wp.x,wp.z);
 float noise=grain(floor(uvw*250.));
 diffuseColor.rgb*=.93+.14*noise;
 if(k>.5&&k<1.5){
 vec2 plank=uvw/vec2(1.38,.192);plank.x+=grain(vec2(floor(plank.y)))*8.;
 vec2 edge=min(fract(plank),1.-fract(plank));
 diffuseColor.rgb*=(.82+.3*grain(floor(plank))+.04*sin(plank.y*160.+sin(plank.x*6.)*2.))*(.76+.24*smoothstep(0.,.002,min(edge.x*1.38,edge.y*.192)));
 }
 if(k>1.5&&k<2.5){vec2 brick=uvw/vec2(.25,.072);brick.x+=mod(floor(brick.y),2.)*.5;
 vec2 edge=min(fract(brick),1.-fract(brick));diffuseColor.rgb=mix(vec3(.35),diffuseColor.rgb*(.58+.71*grain(floor(brick))),smoothstep(.002,.006,min(edge.x*.25,edge.y*.072)));}
 if(k>2.5&&k<3.5){diffuseColor.rgb+=vec3(.12)*step(.967,noise);}
 `).replace('#include <opaque_fragment>',`
 vec2 coord=wp.xy/vec2(54.,46.);
 vec3 l=texture2D(lightWalk,coord).rgb;
 float floorFade=1.-smoothstep(.09,.9,wp.z);
 float occ=mix(1.,l.g,floorFade)*mix(1.,texture2D(furn,coord).r,showGear*floorFade);
 float daylight=exp(-max(0.,wp.y-3.)*.27)+.62*exp(-max(0.,wp.x-1.)*.25);
 outgoingLight*=occ*(vec3(.63,.64,.68)+vec3(1.05,.93,.78)*l.b+vec3(.54,.66,.82)*daylight);
 if(k>3.5)outgoingLight=vec3(2.8,2.55,2.2);
 #include <opaque_fragment>`);
 };
 return m
}
const mats=[];
function make(g,b){
 const head=new Uint32Array(b,0,2),pos=new Float32Array(head[0]*3),idx=new Uint32Array(head[1]*3),color=new Uint8Array(pos.length),ends=[];
 let j=8,k=0,m=0;const types=new Float32Array(head[0]),glass=[];
 while(j<b.byteLength){
  const [n,ni,nc]=new Uint32Array(b,j,3),[x,y,z,s,t,u]=new Float32Array(b,j+12,6);j+=36;
  const q=new Uint16Array(b,j,n*3);j+=n*6;const ix=new Uint16Array(b,j,ni);j+=ni*2;if(j%4)j+=2;
  for(let i=0;i<nc;i++){
   const a=new Float32Array(b,j,12),rgba=new Uint8Array(b,j+48,4);j+=52;
   const shade=.69+.31*(rgba[0]+rgba[1]+rgba[2])/765;
   const name=labels[g][ends.length],base=new T.Color(finish(g,name)).multiplyScalar(shade);
   let type=/vinyl/i.test(name)?1:/brick/i.test(name)?2:/Belco Sport/i.test(name)?3:0;
   const start=k/3;
   const id=ends.length;if(g===8&&((id>=3744&&id<=3753)||(id>=3761&&id<=3765)||id===3775)){m+=ni;k+=n*3;ends.push(0);continue}
   if(/^Glas$/.test(name)){for(let h=0;h<ni;h++)glass.push(ix[h]+start);m+=ni}else for(let h=0;h<ni;h++)idx[m++]=ix[h]+k/3;
   ends.push(m/3);
   for(let h=0;h<n*3;h+=3){
    const X=q[h]*s+x,Y=q[h+1]*t+y,Z=q[h+2]*u+z;
    for(let l=0;l<12;l+=4)pos[k++]=a[l]*X+a[l+1]*Y+a[l+2]*Z+a[l+3];
    color[k-3]=base.r*255;color[k-2]=base.g*255;color[k-1]=base.b*255
   }
   if(g===8&&name==='Teil'){
    let lo=Infinity,hi=-Infinity;for(let t=start;t<k/3;t++){lo=Math.min(lo,pos[3*t+2]);hi=Math.max(hi,pos[3*t+2])}
    if(lo>2.5&&lo<3&&hi-lo>.08&&hi-lo<.105)type=4
   }
   types.fill(type,start,k/3)
  }
 }
 if(k!==pos.length||m!==idx.length||ends.length!==labels[g].length)throw Error('Modellprüfung '+g);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(color,3,true));geo.setIndex(new T.BufferAttribute(idx,1));

 geo.setAttribute('kind',new T.BufferAttribute(types,1));
 const mat=material();if(g===10){mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-3}mats.push(mat);// Give the camera smaller batches to cull behind the visitor.
 const tiles=new Map();
 for(let a=0;a<idx.length;a+=3){
  const ii=idx[a]*3;
  const cell=idx.length<40000?0:Math.floor(pos[ii]/8)+100*Math.floor(pos[ii+1]/8);
  if(!tiles.has(cell))tiles.set(cell,[]);
  tiles.get(cell).push(idx[a],idx[a+1],idx[a+2])
 }
 for(const indices of tiles.values()){
  const tile=new T.BufferGeometry();
  for(const [name,attr] of Object.entries(geo.attributes))tile.setAttribute(name,attr);
  tile.setIndex(indices);
  const box=new T.Box3(),pt=new T.Vector3();
  for(const i of indices)box.expandByPoint(pt.fromArray(pos,i*3));
  tile.boundingSphere=box.getBoundingSphere(new T.Sphere());
  const obj=new T.Mesh(tile,mat);obj.receiveShadow=true;scene.add(obj)
 }
 if(glass.length){const panes=new T.BufferGeometry();panes.setAttribute('position',geo.attributes.position);panes.setIndex(glass);
 const glassMat=new T.MeshBasicMaterial({color:0x8cc4db,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
 glassMat.onBeforeCompile=s=>{s.uniforms.doors={value:doors};s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;');s.fragmentShader='varying vec3 wp;uniform sampler2D doors;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(wp.z>.10&&wp.z<2.15&&texture2D(doors,wp.xy/vec2(54.,46.)).r>.5)discard;')};
 scene.add(new T.Mesh(panes,glassMat))}
}
async function init(){
 gl=new T.WebGLRenderer({canvas:world,antialias:true});cam.up.set(0,0,1);size();gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;
 scene.background=new T.Color(0xd6e4ef);scene.fog=new T.FogExp2(0xc4ccd1,.009);
 const hemi=new T.HemisphereLight(0xfff5e9,0x9eadbb,1.95);hemi.position.set(0,0,1);scene.add(hemi);
 for(const [x,y,z,l,c] of [[-6,-9,8,1.85,0xfff1dc],[4,6,3,.99,0xdbeafa]]){const d=new T.DirectionalLight(c,l);d.position.set(x+26,y+23,z+32);d.target.position.set(26,23,0);scene.add(d,d.target);if(x<0){d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:.5,far:75});d.shadow.camera.updateProjectionMatrix();d.shadow.normalBias=.025;d.shadow.bias=-.0004}}
 const img=new Image();img.src='raum.png';await img.decode();floorMap.width=1296;floorMap.height=1104;
 const p=floorMap.getContext('2d');p.drawImage(img,0,0);data=p.getImageData(0,0,1296,1104).data;texture=new T.CanvasTexture(floorMap);texture.flipY=false;
 gear=equipment(T,scene);const sh=document.createElement('canvas');sh.width=1296;sh.height=1104;const sc=sh.getContext('2d');sc.fillStyle='white';sc.fillRect(0,0,1296,1104);
 for(const q of gear.boxes){sc.save();sc.translate(q.x*24,q.y*24);sc.rotate(Math.atan2(q.s,q.c));sc.filter='blur(6px)';sc.fillStyle='#555';sc.fillRect(-q.w*24,-q.h*24,q.w*48,q.h*48);sc.restore()}
 shadow=new T.CanvasTexture(sh);shadow.flipY=false;
 doors=await new T.TextureLoader().loadAsync('tueren.png');doors.flipY=false;doors.magFilter=doors.minFilter=T.NearestFilter;doors.generateMipmaps=false;
 await cabinet();
 labels=JSON.parse(new TextDecoder().decode(await read('labels')));
 await Promise.all([0,4,5,6,7,8,9,10,11,12,13,14,15].map(async g=>{make(g,await read('cf'+g));document.querySelector('progress').value++}));
 for(const [i,[name]] of locations.entries())$('place').add(new Option(name,i));
 $('place').add(new Option('Freie Position',''));$('place').lastChild.disabled=true;
 miniMap();spawn(back==='technik'?9:0);input();$('gear').addEventListener('change',()=>{for(const m of mats)if(m.userData.shader)m.userData.shader.uniforms.showGear.value=+gear.group.visible});
 $('wait').hidden=true;requestAnimationFrame(loop)
}
init().catch(e=>{console.error(e);$('loading').textContent='Rundgang konnte nicht starten. Bitte WebGL 2 und Internetverbindung prüfen.'})

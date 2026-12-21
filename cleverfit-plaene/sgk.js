import * as T from './three.js';
import {parts} from './dispo.js';
export async function switchboard(scene,cut){
 const tex=await new T.TextureLoader().loadAsync('dispo.png');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const group=new T.Group();group.position.set(35.66,19.65,1.26);group.rotation.z=Math.PI;scene.add(group);const clip=cut?[cut]:[];
 let partIndex=-1;const blocks=[],unit=1.5/709;
 function box(x,z,w,h,offset,depth,color){blocks.push([new T.Matrix4().makeScale(w*unit,depth,h*unit).setPosition((x-354.5)*unit,-offset-depth/2,(330.5-z)*unit),new T.Color(color),partIndex])}
 box(354.5,330.5,709,661,0,.096,0xdddcd4);
 const face=new T.Mesh(new T.PlaneGeometry(1.5,1.4),new T.MeshBasicMaterial({clippingPlanes:clip,map:tex,color:0xc8c8bd}));face.rotation.x=Math.PI/2;face.position.y=-.097;group.add(face);
 for(const x of [3,236,472,706])box(x,330,5,660,.098,.106,0xf2f1e8);
 for(const y of [6,655])box(354,y,708,11,.098,.107,0xf0efe6);
 for(const [name,x,y,w] of parts){
  partIndex++;if(/^-30F[135]$/.test(name))continue;const terminal=name.includes('X'),nh=name.startsWith('-30F'),plc=name.startsWith('-30')&&!nh,ls=name.includes('F')&&!nh&&name!='-13F1',main=name=='-10Q1',h=terminal?30:nh?94:42;
  box(x,y,w-.55,h,.098,.056,terminal?0x919797:plc?0x485960:name=='-13F1'?0x27292a:0xe3e1d8);
  if(terminal){box(x,y,3,4,.154,.004,0x41464c);continue}
  if(plc){box(x,y,w*.76,16,.154,.006,0x253434);box(x,y-4,w*.65,6,.16,.002,0x93b8ae);continue}
  if(nh){box(x,y,18,72,.154,.02,0xb4b7b4);box(x,y,14,52,.174,.012,0x626665);continue}
  box(x,y,w-.8,20,.154,.012,0xf6f4ed);
  for(let a=4;a<w;a+=8.5)for(const j of [-16,16])box(x-w/2+a,y+j,2.6,2.8,.154,.002,0x4d5554);
  if(ls||main){box(x,y-9,w-1,1.6,.166,.001,0x118b65);box(x,y+3,w*.74,6,.166,.019,main?0xc93824:0x33383b);if(name.includes('F')&&w>=16)box(x-w*.33,y-4,3,3,.166,.003,0x95999b)}
  else box(x,y,w*.62,5,.166,.009,name==='-13F1'?0xc33121:0x52595f)
 }
 // Lokale Achsen: x entlang der Front, z über dem Schrankmittelpunkt.
 const zinc=0x9eaebc,edge=0x607384,rim=0xdee6eb;
 function rect(x,y,z,w,d,h,c){
  blocks.push([new T.Matrix4().makeScale(w,d,h).setPosition(x,-y,z-1.26),new T.Color(c),-1])
 }
 // Bodenstehendes Gehäuse mit Sockel. Disposition separat im Original.
 rect(0,.111,.132,1.46,.22,.12,0x364657);
 rect(0,.105,.385,1.5,.21,.39,0xe7ebe9);
 rect(0,.213,.372,1.47,.015,.333,0xd5dcde);
 rect(0,.225,.50,.14,.015,.027,edge);
 for(const x of [-.74,.74])rect(x,.112,1.07,.025,.231,1.79,rim);
 rect(0,.113,1.975,1.5,.23,.03,zinc);
 // Abdeckung an Stelle der im Schema noch enthaltenen NH-Elemente.
 rect(-.533,.16,1.37,.428,.145,.317,0xe1e7e9);
 for(let i=0;i<6;i++)rect(-.535,.236,1.33+i*.018,.29,.008,.005,edge);
 // Seitliche Steigleiter mit Sprossen und vorhandenen Bodenrohren.
 for(const x of [.825,1.135]){
  rect(-x,.115,1.23,.028,.095,2.31,zinc);
  rect(-x,.168,1.23,.036,.012,2.31,rim)
 }
 for(let i=0;i<11;i++)rect(-.98,.11,.24+i*.20,.30,.032,.035,edge);
 // Zwei Wandkonsolen unter der waagrechten Kabelleiter.
 for(const x of [-.54,.56]){
  rect(x,.01,2.165,.082,.042,.29,zinc);
  rect(x,.20,2.272,.062,.402,.044,edge);
  rect(x,.20,2.294,.069,.401,.012,rim);
  for(const z of [2.07,2.21])rect(x,.039,z,.031,.018,.03,edge)
 }
 for(const y of [.068,.337]){
  rect(-.18,y,2.35,1.92,.02,.10,zinc);
  rect(-.18,y,2.404,1.92,.032,.012,rim)
 }
 for(let i=0;i<12;i++)rect(.72-i*.16,.202,2.323,.032,.26,.027,edge);
 partIndex=-1;
 const cableMat=[0x202b39,0x36424e,0x284968].map(color=>new T.MeshStandardMaterial({color,clippingPlanes:clip}));
 for(let i=0;i<8;i++){
  const x=.865+.032*i,dx=-.61+i*.158,y=.131+.018*i,h=2.36+i*.019;
  rect(-x,.201,.195,.031,.031,.246,zinc);
  rect(-dx,y,2,.04,.041,.028,edge);
  const pts=[[x,.201,.30],[x,.201,2.16],[x,.201,h-.108],[x-.031,.201,h-.032],[x-.115,.201,h],[dx+.19,y,h],[dx+.072,y,h-.024],[dx+.011,y,h-.093],[dx,y,2.205],[dx,y,1.992]];
  const path=new T.CatmullRomCurve3(pts.map(([a,b,c])=>new T.Vector3(-a,-b,c-1.26)));
  group.add(new T.Mesh(new T.TubeGeometry(path,80,.011,8,false),cableMat[i%3]))
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({clippingPlanes:clip,roughness:.58}),blocks.length);
 blocks.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});group.add(mesh);

 group.name='Standverteiler +SS.22.1';
 for(const item of group.children)item.userData={sgk:true,g:8,ends:[Infinity]};
 return {mesh,face,blocks,group}
}

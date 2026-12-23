import {isolateDrain} from './getraenke.js';
import * as T from './three.js';
import {items} from './elektropunkte.js';
export const shifts=new Map([[2273, [0, -0.2473, 0]], [2292, [0, 0.1949, 0]], [2294, [0, -0.2473, 0]], [2298, [0, 0.0917, 0]], [3283, [-0.8548, 0, 0]], [3284, [-0.8548, 0, 0]], [3287, [0, -0.2473, 0]]]);
for(const d of items)if(d.move)for(const i of d.mesh)shifts.set(i,d.move);

export function install(scene,groups,meshes,cut){
 const panels=[],clip=cut?[cut]:[],V=T.Vector3;
 function add(g,o,index){
  o.userData={g,ends:[Infinity],appliance:index};
  (groups?groups[g]:scene).add(o);meshes?.push(o);return o
 }
 function face(o,x,y,z,angle){
  o.position.set(x,y,z);o.rotation.set(Math.PI/2,0,angle,'ZXY');return o
 }
 const silver=new T.MeshBasicMaterial({color:0xbad5e4,clippingPlanes:clip});
 function mirror(g,x,y,z,w,h,a){
  const o=face(add(g,new T.Mesh(new T.PlaneGeometry(w,h),silver)),x,y,z,a);
  o.userData.mirror=true;
  panels.push({o,n:new V(Math.sin(a),-Math.cos(a),0),r:Math.hypot(w,h)/2});
 }
 for(const [g,x,y,z,w,h,a] of [[9,8.368,21.478,1.117,1.5,2,0],[9,12.921,12.858,1.54,1.5,2,0],[9,38.886,43.278,1.54,1.5,2,0],[9,31.386,43.278,1.54,1.5,2,0],[9,28.386,43.278,1.54,1.5,2,0],[9,46.335,43.278,1.54,1.5,2,0],[9,43.335,43.278,1.54,1.5,2,0],[9,49.335,43.278,1.54,1.5,2,0],[9,44.835,43.278,1.54,1.5,2,0],[9,47.835,43.278,1.54,1.5,2,0],[9,40.386,43.278,1.54,1.5,2,0],[9,32.886,43.278,1.54,1.5,2,0],[9,29.886,43.278,1.54,1.5,2,0],[9,35.886,43.278,1.54,1.5,2,0],[9,29.915,22.06,1.54,1.5,2,2],[9,49.092,26.769,1.54,1.5,2,2],[9,44.592,26.769,1.54,1.5,2,2],[9,46.092,26.769,1.54,1.5,2,2],[9,47.592,26.769,1.54,1.5,2,2],[9,43.092,26.769,1.54,1.5,2,2],[9,41.592,26.769,1.54,1.5,2,2],[9,11.421,12.858,1.54,1.5,2,0],[9,32.915,22.06,1.54,1.5,2,2],[9,23.886,43.278,1.54,1.5,2,0],[9,7.826,5.446,1.54,2,2,1],[9,31.415,22.06,1.54,1.5,2,2],[9,37.386,43.278,1.54,1.5,2,0],[9,4.533,21.478,1.117,1.5,2,0],[9,3.033,21.478,1.117,1.5,2,0],[9,1.533,21.478,1.117,1.5,2,0],[9,25.386,43.278,1.54,1.5,2,0],[9,17.886,43.278,1.54,1.5,2,0],[9,19.386,43.278,1.54,1.5,2,0],[9,20.886,43.278,1.54,1.5,2,0],[9,22.386,43.278,1.54,1.5,2,0],[9,26.886,43.278,1.54,1.5,2,0],[9,34.386,43.278,1.54,1.5,2,0],[9,6.033,21.478,1.117,1.5,2,0],[11,42.918,12.738,1.627,1.8,1.11,0],[11,42.918,21.891,1.627,1.8,1.11,2],[13,43.192,18.98,1.57,.58,.76,-1],[13,41.485,15.745,1.472,0.65,0.8,-1],[13,45.541,12.751,1.572,0.6,0.9,0],[13,45.541,21.878,1.572,0.6,0.9,2],[13,44.541,21.613,1.572,0.6,0.9,0],[13,44.541,13.012,1.572,0.6,0.9,2]])mirror(g,x,y,z,w,h,a*Math.PI/2);
 
 const basic=color=>new T.MeshBasicMaterial({color,clippingPlanes:clip});
 const pearl=basic(0xf3f7fa),rim=basic(0x607687),lens=basic(0xe55317),dark=basic(0x263644);
 function block(g,x,y,z,w,b,h,m,i){
  const o=add(g,new T.Mesh(new T.BoxGeometry(w,b,h),m),i);o.position.set(x,y,z);return o
 }
 for(const {o,n} of panels){
  if(o.userData.g===9)continue;
  const {width:w,height:h}=o.geometry.parameters;
  const {x,y,z}=o.position,side=Math.abs(n.x)>.5;
  block(o.userData.g,x-.007*n.x,y-.007*n.y,z,side?.01:w+.024,side?w+.024:.01,h+.024,rim).userData.mirror=true
 }
 for(const [x,y,i] of [[35.935,23.1355,3008],[35.936,25.4205,3003]])block(8,x,y,3.764,1.197,.061,.004,basic(0xfffce9),i);
 for(const d of items){
  const [x,y,z]=d.xyz,i=d.mesh?.[0],a=d.normal*Math.PI/2;
  if(d.ceiling){
   const ring=add(8,new T.Mesh(new T.TorusGeometry(.043,.0025,6,36),rim),i);
   ring.position.set(x,y,d.ceiling/1000-.041);
   block(8,x+.019,y,d.ceiling/1000-.053,.009,.005,.004,dark,i);
  }
  if(d.title==='Türindikator'||d.title==='Wandanschluss'||d.title==='Anschluss neben Gerät'||d.k==='PIR'&&Number.isFinite(a)){
   const indicator=d.title==='Türindikator',pir=d.k==='PIR';
   const part=(w,h,b,m,dz,dx=0)=>face(add(8,new T.Mesh(new T.BoxGeometry(w,h,b),m),i),x,y,z,a).translateZ(dz).translateX(dx);
   const dz=indicator?.022:pir?.03:.005;
   part(.085,pir?.059:.085,.012,rim,dz);part(.081,pir?.056:.081,.009,pearl,dz+.009);
   if(d.id==='PIR1'){
    part(.057,.042,.006,dark,.046);
    const dome=face(add(8,new T.Mesh(new T.SphereGeometry(.019,32,20),basic(0xe2f6ff)),i),x,y,z,a);
    dome.translateZ(.049);dome.scale.set(1.32,.94,.77);
    part(.008,.003,.002,basic(0x198690),.05,.032)
   }else if(pir){
    face(add(8,new T.Mesh(new T.SphereGeometry(.021,20,12),basic(0xc5d9e3)),i),x,y,z,a).translateZ(dz+.013)
   }else if(indicator){
    part(.063,.034,.008,dark,dz+.017);part(.055,.024,.009,basic(0x671b18),dz+.022).userData.alarmLens=d.id;
    part(.046,.004,.002,basic(0xe37961),dz+.027)
   }else part(.012,.012,.004,dark,dz+.015)
  }
 }
 if(cabinet){
  function trim(x,y,z,w,b,h,c){
   const o=new T.Mesh(new T.BoxGeometry(w,b,h),basic(c));o.position.set(x,y,z);cabinet.add(o)
  }
  for(const x of [35.33,35.93,36.53]){
   trim(x,22.321,1.823,.592,.006,.767,0xc5d0d6);
   trim(x,22.327,1.455,.52,.012,.012,0x607180);
   trim(x,22.599,.488,.592,.005,.601,0xced8dd);
   trim(x,22.599,.869,.592,.005,.136,0xe3e9ed);
   trim(x,22.617,.858,.17,.032,.012,0x506270)
  }
  trim(35.93,22.016,1.201,1.79,.01,.46,0xf0f7f9);
  trim(35.93,22.026,1.42,1.78,.009,.017,0xfaffff);
  for(const [x,z,h] of [[34.713,1.198,2.02],[37.15,.542,.705],[37.15,1.558,1.30]]){
   trim(x,22.601,z,.59,.005,h,0xb7c5ce);
   trim(x,22.617,z>1?1.01:.817,.17,.032,.015,0x506270)
  }
 }
 for(const d of items){
  const [x,y,z]=d.xyz,i=d.mesh?.[0];
  if(d.title.startsWith('Wandgerät')){
   block(8,x,y+.028,z,.291,.074,.174,rim,i);
   block(8,x,y+.067,z,.271,.008,.15,pearl,i)
  }

 }
 const skins=new Map();
 function skin(type){
  if(skins.has(type))return skins.get(type);
  const cv=document.createElement('canvas');cv.width=type==='pair'?320:128;cv.height=128;
  const ctx=cv.getContext('2d');
  function rect(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
  const width=cv.width;
  rect(0,0,width,128,0,'#252b30');rect(3,3,width-6,122,7,'#b8bfc3');
  rect(5,5,width-10,117,6,'#eef2f3');
  if(type==='pair'){
   rect(0,0,320,128,0,'#101319');rect(4,4,312,120,5,'#292d32');
   rect(31,6,124,116,7,'#41444a');rect(164,6,124,116,7,'#393d42');
   for(const y of [37,91]){
    rect(47,y-24,91,48,21,'#20242b');
    for(const [dx,dy] of [[-21,-6],[21,-6],[0,7]])rect(87+dx,y+dy-6,12,12,6,'#030508')
   }
   rect(206,44,40,40,20,'#61666b');rect(211,49,30,30,15,'#101318')
  }else if(type==='T25'){
   rect(9,9,110,110,52,'#c2ccd3');
   for(const [x,y] of [[30,74],[98,74],[64,87],[39,39],[89,39]])rect(x-6,y-6,12,12,1,'#14181e')
  }else if(type==='switch'){rect(12,11,104,106,4,'#798086');rect(14,13,100,97,4,'white');rect(52,25,24,5,1,'#5e878d')}
  else if(type.startsWith('RJ')){
   for(const x of type==='RJ2'?[35,93]:[64]){
    rect(x-26,40,52,43,2,'#171b22');rect(x-10,81,20,7,1,'#171b22');
    for(let j=-18;j<=18;j+=5)rect(x+j,43,2,11,1,'#d3aa5d')
   }
  }else{
   for(const x of type==='pair'?[96,224]:[64]){
    rect(x-56,9,112,110,7,'#87919a');rect(x-54,11,108,106,6,'#fafafa');
    rect(x-46,35,92,59,18,'#c9cfd4');
    for(const [dx,dy] of [[-21,-5],[21,-5],[0,8]])rect(x+dx-5,59+dy,10,11,type==='T23'?1:5,'#161a20')
   }
  }
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshBasicMaterial({map,clippingPlanes:clip});skins.set(type,m);return m
 }
 const edge=new T.MeshBasicMaterial({color:0x55616b,clippingPlanes:clip});
 for(const d of items){
  if(!d.face)continue;
  const [x,y,z,a]=d.face;
  const type=d.ref===7337?'T25':d.h===900?'pair':d.k==='RJ'?(/2x/.test(d.title)?'RJ2':'RJ'):d.k==='S'?'switch':/T23/.test(d.title)?'T23':'SD';
  if(d.section===30){
   block(8,x,y-.005,z,.088,.013,.088,rim,d.mesh[0]);
   block(8,x,y+.002,z,.077,.004,.077,pearl,d.mesh[0])
  }
  const w=type==='pair'?.149:a===4?.084:.059;
  const plate=add(8,new T.Mesh(new T.BoxGeometry(w,a===4?.084:.059,.008),[edge,edge,edge,edge,skin(type),edge]),d.mesh[0]);
  if(a===4)plate.position.set(x,y,z);
  else face(plate,x,y,z,a*Math.PI/2).translateZ(.005)
 }
 for(const [x,w,ref] of [[44.515,.269,7320],[46.065,.269,7327],[45.825,.088,7337]]){
  const d=items.find(e=>e.ref===ref);
  block(8,x,7.997,.31,w,.014,.088,pearl,d.mesh[0]);
  block(8,x,7.99,.31,w-.013,.003,.071,rim,d.mesh[0])
 }
 for(const d of items.filter(t=>[7219,7221,7223].includes(t.ref))){
  const [x,y,z]=d.xyz,i=d.mesh[0];
  if(d.ref===7219){
    block(8,x,7.052,z,.078,.012,.078,dark,i);block(8,x,7.045,z+.022,.031,.004,.004,basic(0x75e6bf),i)
  }else{
    block(8,x,y,1.048,.078,.06,.059,dark,i);
    block(8,x,y,1.079,.046,.011,.004,basic(0x75e6bf),i)
  }
 }
 // Ein gemeinsames Spiegelbild je Wand, weitere Ziele nur für andere Ebenen.
 const walls=scene.children.filter(o=>o.isMesh&&o.userData.g===5),ray=new T.Raycaster();
 const planes=new Map(),slots=[],frustum=new T.Frustum(),vp=new T.Matrix4();
 for(const panel of panels){
  const {o,n}=panel,key=[n.x,n.y,n.dot(o.position)].map(v=>Math.round(v*1000)).join('/');
  if(!planes.has(key))planes.set(key,[]);
  planes.get(key).push(panel)
 }
 function slot(size){
 const rt=new T.WebGLRenderTarget(size,size),eye=new T.PerspectiveCamera(),matrix=new T.Matrix4();
 const live=new T.MeshBasicMaterial({map:rt.texture,color:0xf9fcff,clippingPlanes:clip});
 live.onBeforeCompile=s=>{
  s.uniforms.reflection={value:matrix};
  s.vertexShader='uniform mat4 reflection; varying vec4 projected;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n projected=reflection*modelMatrix*vec4(position,1.);');
  s.fragmentShader='varying vec4 projected;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=texture2D(map,projected.xy/projected.w*.5+.5).rgb;');
 };
  return {rt,eye,matrix,live}
 }
 return (gl,c)=>{
  c.updateMatrixWorld();
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
  const candidates=[],forward=c.getWorldDirection(new V());
  for(const wall of planes.values()){
   let score=Infinity;
   for(const {o,n,r} of wall){
    o.material=silver;
    if(!o.visible||!o.parent.visible||cut&&o.position.z-r>cut.constant)continue;
    const delta=o.position.clone().sub(c.position),d=delta.length();
    if(d>32+r||delta.dot(n)>-.02||!frustum.intersectsSphere(new T.Sphere(o.position,r)))continue;
    if(walls.length&&d>2.3){
     ray.set(c.position,delta.clone().normalize());ray.far=d-.24;
     if(ray.intersectObjects(walls,false).length)continue
    }
    const angle=forward.dot(delta.normalize());
    score=Math.min(score,d+4*(1-angle))
   }
   if(Number.isFinite(score))candidates.push({wall,score})
  }
  const chosen=candidates.sort((a,b)=>a.score-b.score).slice(0,cut?1:3);
  if(!chosen.length)return;
  const old=gl.getRenderTarget(),visible=panels.filter(p=>p.o.visible);
  try{
   for(const p of visible)p.o.visible=false;
   for(const [i,{wall}] of chosen.entries()){
    const {o,n}=wall[0],dir=forward.clone();
    const {rt,eye,matrix,live}=slots[i]??=slot(i===0?768:384);
  eye.copy(c,false);
  eye.position.addScaledVector(n,2*n.dot(o.position.clone().sub(c.position)));
  eye.up.set(0,1,0).applyQuaternion(c.quaternion).reflect(n);
  eye.lookAt(eye.position.clone().add(dir.reflect(n)));eye.updateMatrixWorld();
  const plane=new T.Plane().setFromNormalAndCoplanarPoint(n,o.position).applyMatrix4(eye.matrixWorldInverse);
  const v=new T.Vector4(...plane.normal.toArray(),plane.constant),p=eye.projectionMatrix.elements;
  const q=new T.Vector4((Math.sign(v.x)+p[8])/p[0],(Math.sign(v.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
  v.multiplyScalar(2/v.dot(q));p[2]=v.x;p[6]=v.y;p[10]=v.z+1;p[14]=v.w;
  matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    gl.setRenderTarget(rt);gl.render(scene,eye);
    for(const p of wall)p.o.material=live
   }
  }finally{
   gl.setRenderTarget(old);
   for(const p of visible)p.o.visible=true
  }
 }
}

// BIM-Quader 2785 überlagert die vertikale Beinpresse G-002, Pos. 30. Wert 0 blendet nur den Platzhalter aus.
const furniture={"2785": 0, "127": 2, "824": 2, "1150": 1, "1214": 2, "2375": 2, "2376": 2, "2389": 2, "2390": 2, "2391": 2, "2392": 2, "2398": 2, "2399": 2, "2403": 2, "2404": 2, "2406": 1, "2407": 1, "2408": 1, "2409": 2, "2410": 2, "2411": 2, "2412": 2, "2413": 2, "2414": 2, "2415": 2, "2416": 2, "2417": 2, "2418": 1, "2538": 1, "2539": 1, "2581": 1, "2582": 1, "2626": 0, "2627": 2, "2628": 2, "2629": 2, "2630": 2, "2631": 2, "2632": 2, "2633": 2, "2634": 2, "2635": 2, "2636": 2, "2637": 2, "2638": 2, "3017": 2, "3018": 2, "3019": 2, "3020": 2, "3021": 2, "3022": 2, "3023": 2, "3081": 2, "3082": 1, "3083": 1, "3117": 2, "3120": 0, "3121": 0, "3122": 0, "3128": 2, "3130": 1, "3131": 1, "3132": 1, "3171": 0, "3172": 0, "3173": 0, "3354": 0, "3464": 0, "3546": 1, "3548": 2, "3549": 2, "3550": 2, "3551": 2, "3552": 2, "3553": 2, "3562": 0, "3563": 0, "3564": 0, "3568": 0, "3569": 0, "3573": 3, "3579": 3, "3580": 1, "3581": 1, "3582": 1, "3583": 1, "3584": 1, "3585": 1, "3586": 1, "3587": 2, "3588": 1, "3589": 1, "3590": 1, "3591": 3, "3592": 1, "3593": 1, "3594": 1, "3595": 1, "3597": 2, "3598": 2, "3599": 2, "3600": 2, "3601": 2, "3602": 2, "3603": 2, "3604": 2, "3605": 2, "3606": 2, "3607": 2, "3608": 2, "3609": 2, "3610": 2, "3611": 2, "3612": 2, "3613": 2, "3614": 2, "3615": 2, "3616": 2, "3617": 2, "3618": 2, "3622": 1, "3623": 2, "3625": 2, "3628": 1, "3629": 1, "3630": 2, "3631": 2, "3632": 2, "3633": 2, "3637": 1, "3638": 1, "3639": 1, "3640": 2, "3641": 2, "3642": 2, "3643": 2, "3644": 2, "3645": 2, "3646": 2, "3647": 2, "3648": 2, "3649": 2, "3650": 2, "3651": 2, "3653": 1, "3654": 2, "3655": 2, "3656": 2, "3657": 2, "3705": 2, "3706": 2, "3707": 2, "3708": 1, "3709": 1, "3710": 2, "3711": 2, "3714": 2, "3715": 2, "3716": 2, "3735": 2, "3736": 2, "3737": 2, "3738": 2, "3743": 2, "3744": 1, "3745": 1, "3746": 1, "3747": 2, "3748": 2, "3749": 2, "3752": 2, "3753": 2, "3754": 2, "3755": 2, "3756": 2, "3757": 2, "3761": 1, "3762": 1, "3763": 1, "3764": 2, "3765": 2, "3766": 2, "3767": 1, "3768": 1, "3772": 2, "3773": 1, "3774": 1, "3775": 1, "3776": 1, "3777": 1, "3792": 2, "3793": 1, "3794": 2, "3795": 1, "3796": 2, "3797": 2, "3798": 2, "3799": 2, "3800": 2, "3801": 2, "3805": 1, "3806": 2, "3807": 1, "3809": 2, "3810": 2, "3811": 1, "3812": 1, "3813": 2, "3814": 2, "3815": 2, "3816": 1, "3818": 2, "3819": 2, "3820": 2, "3821": 2, "3822": 2, "3823": 2, "3824": 2, "3825": 2, "3826": 2, "3827": 2, "3828": 2, "3829": 2, "3830": 2, "3831": 2, "3832": 2, "3833": 2, "3834": 2, "3835": 2, "3836": 2, "3837": 2, "3838": 2, "3839": 2, "3840": 2, "3841": 2, "3842": 2, "3843": 2, "3844": 2, "3845": 2, "3846": 2, "3847": 2, "3848": 2, "3849": 2, "3850": 2, "3851": 2, "3852": 2, "3853": 2, "3854": 2, "3855": 2, "3856": 2, "3857": 2, "3858": 2, "3859": 2, "3860": 2, "3861": 2, "3862": 2, "3863": 2, "3864": 2, "3865": 2, "3866": 2, "3867": 2, "3868": 2, "3869": 2, "3870": 2, "3871": 2, "3872": 2, "3873": 2, "3874": 2, "3875": 2, "3876": 2, "3877": 2, "3878": 2, "3879": 2, "3880": 2, "3881": 2, "3882": 2, "3883": 2, "3884": 2, "3885": 2, "3886": 2, "3887": 2, "3888": 2, "3889": 2, "3890": 2, "3891": 2, "3892": 2, "3893": 2, "3894": 2, "3895": 2, "3896": 2, "3897": 2, "3898": 2, "3899": 2, "3900": 2, "3901": 3, "3905": 1, "3906": 1, "3907": 2, "3908": 1, "3909": 2, "3913": 1, "3914": 2, "3915": 2, "3916": 1, "3917": 1, "3918": 2, "3919": 2, "3920": 2, "3921": 2, "3922": 2, "3923": 2, "3924": 2, "3925": 2, "3926": 1, "3927": 2, "3928": 2, "3929": 2, "3930": 1, "3931": 1, "3932": 1, "3933": 1, "3934": 1, "3935": 1, "3937": 2, "3938": 2, "3940": 2, "3941": 2, "3942": 1, "3943": 1, "3944": 2, "3945": 2, "3947": 2, "3948": 2, "3949": 2, "3951": 2, "3952": 2, "3954": 2, "3955": 2, "3957": 2, "3958": 2, "3961": 2, "3963": 2, "3964": 2, "3965": 2, "3967": 2, "3968": 2, "3970": 2, "3971": 2, "3974": 2, "3977": 2, "3978": 1, "3983": 2, "3986": 1, "3987": 1, "3989": 2, "3994": 2, "3998": 2, "3999": 2, "4000": 2, "4001": 2, "4003": 2, "4004": 2, "4006": 2, "4007": 2, "4009": 2, "4010": 2, "4014": 2, "4016": 2, "4017": 2, "4018": 2, "4020": 3, "4021": 1, "4022": 1, "4024": 1, "4025": 1, "4027": 1, "4029": 1, "4030": 2, "4032": 2, "4033": 2, "4037": 2, "4038": 2, "4041": 2, "4042": 2, "4045": 0, "4049": 2},vanities=new Set([2306, 2395, 3123, 3125, 3134, 3969, 3972, 3973, 3975, 4050, 4051, 4056, 4099, 4101, 4102, 4103, 4104, 4151, 4155, 4156, 4158, 4159, 4160, 4161, 4162, 4163, 4168, 4169, 4170, 4171, 4172, 4173, 4174, 4175, 4176, 4177, 4178, 4179, 4180, 4181, 4182, 4183]);
let cabinet;
export function finishRoom(g,geo,ends,scene,group,cut){
 // S25: retain the BIM location of the fire blanket, with a transparent cover.
 // Unterkante der kompletten Löscherbaugruppen auf Oberkante Fertigboden.
 if(g===10){
  const pos=geo.attributes.position,idx=geo.index.array;
  for(const [dz,ids] of [
   [.151,[888,889,1175,2480,2492,2647,2731,2792,2890,2937,3041,3072,3093,3606,3657,3660]],
   [1.19,[887,892,1176,2482,2491,2648,2733,2794,2891,2939,3040,3071,3092,3608,3659,3662]]
  ]){
   const vertices=new Set();
   for(const i of ids)for(let k=ends[i-1]*3;k<ends[i]*3;k++)vertices.add(idx[k]);
   for(const j of vertices)pos.setZ(j,pos.getZ(j)-dz)
  }
 }
 if(g===10||g===11){
  const ix=geo.index.array,col=geo.attributes.color;
  const palette=g===10?[[[2647,2648,2649],0xe61016],[[2480,2481,2482],0x1c2127]]:
   [[[4189,4186,4187,4192,4193],0x282733],[[4126,4140,4188],0xfaf4e5],
   [[2397,4194,4195,4198,3962,4201,4202,4203,4204,4205,4206,4207],0x20232b],
   [[4196],0xc30b20],[[2138,2139,2140,3084],0xbac4cd],
   [[2183,2184,2185,2186,2187,2393,2624,2625,2786,2787,2788,2789,2790,2791,2922,2923,2924,3118,3119,3124,3129,3174],0x343844]];
  for(const [ids,hex] of palette){
   const c=new T.Color(hex);
   for(const id of ids)for(let k=3*ends[id-1];k<3*ends[id];k++)col.setXYZ(ix[k],c.r,c.g,c.b)
  }
  if(g===11){
   const add=(x,y,z,w,d,h,color)=>{
    const o=new T.Mesh(new T.BoxGeometry(w,d,h),new T.MeshBasicMaterial({color,clippingPlanes:cut?[cut]:[],toneMapped:false}));
    o.position.set(x,y,z);o.userData.decor=true;(group||scene).add(o)
   };
   const surface=(o,x,y,z)=>{
    o.position.set(x,y,z);o.userData.decor=true;(group||scene).add(o)
   };
   for(const [i,x] of [40.953,41.702,42.451].entries()){
    const edge=new T.Mesh(new T.TorusGeometry(.104,.007,8,48),new T.MeshStandardMaterial({color:0xe6edf1,roughness:.3,metalness:.45,clippingPlanes:cut?[cut]:[]}));
    surface(edge,x,7.632,.812);
    const bowl=new T.Mesh(new T.CylinderGeometry(.10,.1,.09,40,1,true),new T.MeshBasicMaterial({color:0x16191d,side:T.DoubleSide,clippingPlanes:cut?[cut]:[]}));
    bowl.rotation.x=Math.PI/2;surface(bowl,x,7.632,.766);
    surface(new T.Mesh(new T.CircleGeometry(.101,40),new T.MeshBasicMaterial({color:0x08090b,clippingPlanes:cut?[cut]:[]})),x,7.632,.723);
    const cv=document.createElement('canvas');cv.width=512;cv.height=165;
    const ctx=cv.getContext('2d');ctx.fillStyle='#1b2027';ctx.fillRect(0,0,512,165);
    ctx.fillStyle=['#48aadb','#d0d6de','#e40e28'][i];ctx.fillRect(0,0,512,16);
    ctx.fillStyle='#fff';ctx.font='bold 70px Arial';ctx.textAlign='center';ctx.fillText(['PET','ALU','ABFALL'][i],256,118);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
    const plaque=new T.Mesh(new T.PlaneGeometry(.31,.10),new T.MeshBasicMaterial({map,toneMapped:false,clippingPlanes:cut?[cut]:[]}));
    plaque.rotation.x=Math.PI/2;surface(plaque,x,7.249,.558)
   }
   add(41.71,7.251,.784,2.26,.009,.016,0xd40b24);
   for(const [x,y,w,d] of [[31.105,7.324,3.334,.009],[29.174,8.34,.009,1.5],[33.035,8.04,.009,.9]]){
    add(x,y,.585,w,d,.939,0xf4ecda);
    add(x,y,1.042,w+.003,d+.003,.016,0xb1dcff);
    add(x,y,.134,w+.003,d+.003,.022,0xffdfaa)
   }
   const cv=document.createElement('canvas');cv.width=1024;cv.height=256;
   const ctx=cv.getContext('2d');ctx.font='1000 220px Arial';ctx.textAlign='center';
   ctx.fillStyle='#e10a19';ctx.fillText('clever',355,192,640);ctx.fillStyle='#17151c';ctx.fillText('fit',811,192);
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
   const logo=new T.Mesh(new T.PlaneGeometry(1.52,.38),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false,clippingPlanes:cut?[cut]:[]}));
   logo.position.set(31.105,7.314,.61);logo.rotation.x=Math.PI/2;logo.userData.decor=true;(group||scene).add(logo)
  }
 }
 if(g===10){
  const ix=geo.index.array,start=ends[1401]*3,end=ends[1402]*3;
  const bounds=new T.Box3(),v=new T.Vector3();
  for(let j=start;j<end;j++)bounds.expandByPoint(v.fromBufferAttribute(geo.attributes.position,ix[j]));
  const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  if(center.distanceTo(new T.Vector3(37.637,25.059,1.075))<.005 && Math.abs(size.y-.25)<.002){
   ix.fill(0,start,end);
   const shell=new T.BoxGeometry(size.x,size.y,size.z),clippingPlanes=cut?[cut]:[];
   const pane=new T.Mesh(shell,new T.MeshBasicMaterial({color:0xe54a35,transparent:true,opacity:.085,depthWrite:false,clippingPlanes}));
   const outline=new T.LineSegments(new T.EdgesGeometry(shell),new T.LineBasicMaterial({color:0xaf392d,clippingPlanes}));
   for(const obj of [pane,outline]){
    obj.position.copy(center);obj.name='Löschdecke · S25';obj.raycast=()=>{};(group||scene).add(obj)
   }
  }
 }
 if(g===12)isolateDrain(geo,ends,scene,group,cut);
 if(g!==11)return;
 const ix=geo.index.array,col=geo.attributes.color,faces=[];
 let from=0;
 for(let i=0;i<ends.length;i++){
  const end=ends[i]*3,t=furniture[i];
  if(t!==undefined||vanities.has(i)){
   const c=new T.Color([0,0xbac9d1,0x8296a2,0x6a808e][t??1]);
   for(let j=from;j<end;j++){
    if(t)faces.push(ix[j]);
    col.setXYZ(ix[j],c.r,c.g,c.b);
    if(t!==undefined)ix[j]=0;
   }
  }
  from=end
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',geo.attributes.position);geometry.setAttribute('color',col);geometry.setIndex(faces);
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,flatShading:true,vertexColors:true,roughness:.49,clippingPlanes:cut?[cut]:[],emissive:0x1b2024});
 cabinet=new T.Mesh(geometry,mat);cabinet.userData={g:11,bim:true,ends:[Infinity]};(group||scene).add(cabinet)
}
export function kitchenView(hide){if(cabinet)cabinet.visible=!hide}

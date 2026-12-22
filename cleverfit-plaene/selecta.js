import * as T from './three.js';
import {items} from './elektropunkte.js';
// Lounge S3. Visualisation within the 900 mm clear opening, not a manufacturer drawing.
export function selecta(group,meshes,clip){
 const cx=45.229,sd=items.find(d=>d.id==='SD74');
 const mat=(color,metalness=.25)=>new T.MeshStandardMaterial({color,metalness,roughness:.35,clippingPlanes:clip});
 const lit=color=>new T.MeshBasicMaterial({color,clippingPlanes:clip});
 const coal=mat(0x171c23),steel=mat(0x81919d,.6),red=mat(0xc90920),led=lit(0xe0faff),black=lit(0x07090c);
 function part(geo,m,x,y,z){
  const p=new T.Mesh(geo,m);p.position.set(cx+x,y,z);p.userData={g:11,ends:[Infinity],snack:sd};
  group.add(p);meshes?.push(p);return p
 }
 const box=(x,y,z,w,d,h,m)=>part(new T.BoxGeometry(w,d,h),m,x,y,z);
 function face(x,y,z,w,h,f,alpha=false){
  const c=document.createElement('canvas');c.width=Math.round(w*1600);c.height=Math.round(h*1600);
  const g=c.getContext('2d');g.scale(1.6,1.6);g.textAlign='center';g.textBaseline='middle';
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function text(str,x,y,size,c='#fff',style='bold'){g.font=style+' '+size+'px Arial';g.fillStyle=c;g.fillText(str,x,y)}
  function shade(x,w,...colors){const t=g.createLinearGradient(x,0,x+w,0);colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c));return t}
  f(g,rect,text,shade);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const plane=part(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:alpha,depthWrite:!alpha,clippingPlanes:clip}),x,y,z);plane.rotation.x=Math.PI/2;return plane
 }
 box(0,7.17,1.781,.872,.035,.027,black);
 box(0,7.54,.898,.872,.766,1.745,coal);
 box(0,7.135,1.709,.864,.058,.120,red);
 face(0,7.104,1.709,.858,.116,(g,r,t,s)=>{
  r(0,0,858,116,s(0,858,'#b6001b','#ee1024','#cf0018'));t('Selecta',429,62,95,'white','italic 900')
 });
 box(-.089,7.143,1.04,.666,.035,1.20,black);
 const goods=face(-.089,7.121,1.04,.63,1.16,(g,r,t,s)=>{
  const colors=['#eb8615','#c63427','#41844b','#4153a2','#c0965e','#187f97','#912962','#cc4b1c'];
  const labels=['CRISP','SALZ','NUTS','POWER','HAFeR','MINT','BERRY','CACAO'];
  for(let j=0;j<6;j++){
   const y=j*193+4;r(0,y,630,190,s(0,630,'#314050','#121b22','#22313c'));
   for(let i=0;i<6;i++){
    const x=i*105+52,k=(j*3+i)%8,c=colors[k];
    g.save();g.translate(x,y+164);
    if(j===5){
     r(-35,-132,70,132,s(-35,70,'#68727b','#adc8d8','#edf7fc','#92b0c9','#405a6a'));
     r(-31,-137,62,6,'#dbe7ed');r(-35,-104,70,89,c);t(i%2?'ZERO':'FIT',0,-61,20);t('330 ml',0,-22,9)
    }else{
     const h=j<2?149:j===2?121:100;
     g.rotate((i%3-1)*.045);
     g.beginPath();g.moveTo(-47,-h);g.lineTo(47,-h);g.quadraticCurveTo(35,-h*.52,46,0);g.lineTo(-46,0);g.quadraticCurveTo(-34,-h*.52,-47,-h);g.fillStyle=c;g.fill();
     for(let a=1;a<8;a+=2)r(-45,-h+a,90,1,'#ffffff55');
     g.fillStyle='#ffebbe';g.beginPath();g.ellipse(0,-h*.49,35,29,-.25,0,7);g.fill();
     t(j===3?'PROTEIN':labels[k].toUpperCase(),0,-h*.5,14,'#321e1a','italic 900');
     t(j===3?'20 g':'FIT',0,-h*.29,10);r(-43,-h,86,h,s(-43,86,'#08080970','#ffffff3d','#ffffff00','#11101722','#ffffff33','#11111488'))
    }
    for(let a=0;a<3;a++){
     g.beginPath();g.ellipse(0,-28-a*10,47,22,0,0,Math.PI);g.lineWidth=6;g.strokeStyle='#080a0d';g.stroke();g.lineWidth=2;g.strokeStyle='#aab0b7';g.stroke()
    }
    g.restore();r(x-51,y+165,102,23,'#101419');t(''+(j+1)+(i+1),x,y+177,15)
   }
  }
 });
 for(let j=0;j<7;j++)box(-.089,7.112,1.621-j*.193,.632,.022,.004,steel);
 for(const x of [-.408,.230])box(x,7.11,1.04,.005,.015,1.166,led);
 face(-.089,7.097,1.04,.63,1.16,(g,r,t,s)=>{
  g.transform(1,0,-.39,1,300,0);r(-200,0,850,1160,s(-200,850,'#b9e6ff03','#e2f4ff22','#c6f3ff05','#d9f6ff12'));r(120,0,40,1160,'#fff1')
 },true);
 box(.334,7.132,1.039,.17,.052,1.202,coal);
 face(.334,7.103,1.279,.146,.511,(g,r,t)=>{
  r(0,0,146,511,'#0e1116');r(6,8,134,142,'#b50617');t('Selecta',73,51,29,'white','italic 900');t('Bitte wählen',73,107,16);
  for(let n=0;n<12;n++){const x=n%3*44+10,y=169+Math.floor(n/3)*43;r(x,y,38,36,'#39424c');t('123456789×0✓'[n],x+19,y+19,20)}
  r(13,366,120,133,'#242d34');r(33,378,80,5,'#4dfbb0');t(')))',73,423,33);t('KARTE',73,472,13)
 });
 box(.334,7.095,.896,.123,.04,.063,steel);box(.334,7.071,.896,.098,.013,.017,black);
 box(0,7.135,.239,.858,.05,.392,coal);
 box(-.087,7.104,.293,.644,.028,.224,black);
 const flap=box(-.087,7.09,.315,.607,.017,.155,mat(0x303943));
 const grip=box(-.087,7.065,.244,.58,.032,.016,steel);
 const sign=face(-.087,7.078,.319,.4,.056,(g,r,t)=>{r(0,0,400,56,'#232d36');t('A U S G A B E    ↓',200,28,24)});
 for(let i=0;i<7;i++)box(.331,7.101,.24+i*.02,.112,.01,.009,black);
 box(0,7.106,.11,.846,.025,.065,black);
 return {cx,sd,goods,group,cover:[flap,grip,sign]}
}

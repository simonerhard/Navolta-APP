// Basel BIM panel centres and outward normals, metres. Prints are visual layers only.
export async function wallArt(T,scene,renderer,cut){
 const img=new Image();img.src='wandbilder.webp';await img.decode();
 const group=new T.Group();group.name='Wandbilder';scene.add(group);
 function print(x,y,z,w,h,angle,id,words=[],shift=.5){
  const el=document.createElement('canvas'),c=el.getContext('2d');
  const H=720,W=Math.round(w/h*H);el.width=W;el.height=H;
  const sx=id%2*627+3,sy=Math.floor(id/2)*627+3;
  const banner=words.length>0,photoWidth=banner?Math.min(W,H*1.23):W;
  c.fillStyle='#16161d';c.fillRect(0,0,W,H);
  const scale=Math.max(photoWidth,H)/621,sw=photoWidth/scale,sh=H/scale;
  c.drawImage(img,sx+(621-sw)*shift,sy+(621-sh)*.28,sw,sh,0,0,photoWidth,H);
  if(x===29.639){
   const g=c.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,'#ce041700');g.addColorStop(1,'#ce0417');c.fillStyle=g;c.fillRect(0,0,W,H);
   c.fillStyle='#fff';c.font='900 83px Arial';c.fillText('UPGRADE',36,H*.79,W-72);c.font='bold 61px Arial';c.fillText('your life.',40,H*.9)
  }
  if(x===50.944){
   c.fillStyle='#10141b';c.fillRect(0,0,W,H);
   c.save();c.transform(1,0,-.25,1,95,0);
   c.fillStyle='#df1326';c.fillRect(80,124,W-155,36);c.fillRect(80,H-160,W-155,36);
   c.font='1000 405px Arial';c.textAlign='center';c.fillStyle='white';c.fillText('HS',W/2,505,W-170);c.restore()
  }
  if(banner){
   const wide=W>1.65*H,start=wide?.22:.03;
   let g=c.createLinearGradient(W*start,0,W*.96,0);
   g.addColorStop(0,'rgba(147,7,25,0)');g.addColorStop(.37,'rgba(184,6,24,.76)');g.addColorStop(.5,'#ce0c22');g.addColorStop(1,'#ed2327');
   c.fillStyle=g;c.fillRect(0,0,W,H);
   c.fillStyle='#fff';c.textAlign='right';c.textBaseline='middle';
   const font=(size,bold)=>{c.font=(bold?'1000 ':'700 ')+size+'px Arial, sans-serif'};
   font(147,true);c.fillText(words[0],W*.94,H*.38,W*(wide?.51:.7));
   font(106,false);c.fillText(words[1],W*.94,H*.58,W*(wide?.43:.64));
   c.fillRect(W*.84,H*.73,W*.10,6);
   font(42,true);c.fillText(x===37.778||x===38.182?'BASEL':'clever fit',W*.94,H*.88,W*.23)
  }
  const texture=new T.CanvasTexture(el);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const mat=new T.MeshBasicMaterial({map:texture,clippingPlanes:cut?[cut]:[],toneMapped:false,color:0xeeeeee});
  const face=new T.Mesh(new T.PlaneGeometry(w-.014,h-.014),mat);
  face.position.set(x,y,z);face.rotation.order='ZXY';face.rotation.z=angle;face.rotation.x=Math.PI/2;
  face.userData.decor=true;group.add(face)
 }
 const east=Math.PI/2,west=-east,north=Math.PI,south=0;
 // Beidseitige LCD-Flächen im Raumteiler.
 for(const [x,a,id] of [[37.778,west,0],[38.182,east,1]]){
  print(x,4.409,1.735,1.198,.679,a,id,['CLEVER','FIT']);
 }
 print(50.944,31.225,1.805,1.75,1.47,west,0);
 print(34.010,14.662,1.51,4,2,west,1,['UPGRADE','your life.']);
 print(4.124,21.732,1.51,5,2,north,0,['DEIN','ZIEL.']);
 print(28.601,20.657,1.745,1.75,1.47,west,1);
 print(34.006,24.352,1.807,1.75,1.47,west,0);
 print(14.204,17.165,1.745,1.75,1.47,east,1);
 print(29.639,9.949,1.65,1.12,1.28,south,1,[],.32);
 print(44.143,7.950,1.506,1.195,.993,south,3);
 print(46.314,7.950,1.506,1.195,.993,south,3);
 group.children.at(-1).material.map.repeat.x=-1;group.children.at(-1).material.map.offset.x=1;
 print(11.747,17.63,1.985,2.86,1.79,west,1,['UPGRADE','your life.']);
 print(34.225,16.032,1.245,2.78,2.22,east,2);
 // The wellness ceiling print faces down.
 print(35.93,16.032,2.365,3.46,2.798,0,2);group.children.at(-1).rotation.x=Math.PI;
 return group
}

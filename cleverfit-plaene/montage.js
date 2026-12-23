// Achsparallele Hüllkörper der 31 BIM-Abschnitte aus cf0.bin, in Metern.
const trays=
[[12.7275, 28.1982, 3.9355, 12.9275, 32.9098, 3.9855], [21.5925, 16.9289, 3.5751, 26.9838, 17.1289, 3.7568], [12.7275, 27.7836, 3.4968, 12.9591, 28.234, 3.9857], [12.7275, 17.0083, 3.5666, 12.9275, 17.754, 3.6166], [12.7275, 17.737, 3.5666, 12.9275, 18.1688, 3.9355], [12.7275, 16.9308, 3.5868, 21.6117, 17.2066, 3.6368], [12.7275, 24.74, 3.4968, 12.9587, 25.2439, 3.9356], [12.7275, 18.1518, 3.8855, 12.9275, 24.7703, 3.9355], [12.7575, 25.2136, 3.4968, 12.9575, 27.8194, 3.5468], [34.367, 20.4358, 3.6368, 38.8058, 20.6513, 3.6868], [39.0196, 37.2363, 3.8176, 39.2196, 43.1377, 3.8676], [49.3027, 6.4059, 3.8268, 49.5027, 12.0626, 3.8768], [49.4027, 12.2026, 3.8268, 50.9991, 12.4026, 3.8768], [34.2691, 2.4839, 3.8118, 34.4691, 6.0785, 3.8618], [34.2691, 6.6855, 3.8068, 34.4691, 13.3866, 3.8568], [34.6699, 6.3059, 3.8018, 49.1547, 6.5059, 3.8518], [26.9766, 6.3059, 3.8718, 34.2747, 6.5059, 3.9218], [15.3993, 6.3059, 3.8768, 20.8932, 6.5059, 3.9268], [20.8132, 6.4059, 3.8768, 21.0132, 11.177, 3.9268], [20.755, 11.3782, 3.6668, 20.9832, 27.5461, 3.745], [26.9838, 16.9289, 3.7068, 39.0405, 17.171, 3.7568], [39.0405, 6.4059, 3.8068, 39.2405, 12.8905, 3.8568], [39.0405, 26.3938, 3.3749, 39.2405, 32.3775, 3.4563], [39.0405, 32.5865, 3.0568, 39.2405, 36.5647, 3.1068], [39.0405, 13.1052, 3.6318, 39.2405, 26.1352, 3.6818], [39.0197, 36.5259, 3.0553, 39.2405, 37.2377, 3.8522], [39.0405, 32.3772, 3.0568, 39.2405, 32.6282, 3.4024], [39.0405, 26.0952, 3.4063, 39.2405, 26.3867, 3.6695], [39.0405, 12.8905, 3.6318, 39.2405, 13.1368, 3.8456], [20.7837, 11.1699, 3.6594, 21.0127, 11.4217, 3.9188], [32.262, 12.3134, 3.8731, 37.4899, 12.4134, 3.9231]];
export function mount(x,y){
 let best=null;
 for(const [a,b,c,d,e,f] of trays){
  const vertical=e-b>d-a;
  if(Math.max(e-b,d-a)<.5||f-c>.21)continue;
  const gap=Math.hypot(Math.max(0,a-x,x-d),Math.max(0,b-y,y-e));
  if(gap>.045||best&&gap>=best.gap)continue;
  const sign=(vertical?x-(a+d)/2:y-(b+e)/2)<0?-1:1;
  const edge=vertical?(sign>0?d:a):(sign>0?e:b);
  const offset=edge+sign*.05;
  best={gap,x:vertical?offset:x,y:vertical?y:offset,z:c+.012,angle:vertical?sign*Math.PI/2:sign>0?Math.PI:0,matched:true};
 }
 return best||{x,y,z:3.78,angle:0,matched:false}
}
export function mountBox(box,part,T,c,feed,matched){
 // Front nach lokal -Y. Tragprofil und Halter am seitlichen Trassenrand.
 const steel=0x9caebe;
 box(.17,.015,.035,steel,0,.034,0);
 for(const z of [-.015,.015])box(.17,.007,.005,0xe7edf1,0,.024,z);
 for(const x of [-.065,.065]){
  box(.019,.011,.05,steel,x,.046,.01);
  box(.011,.004,.007,0x33424e,x,.025,0)
 }
 box(.09,.045,.09,c,0,.002,0);
 box(.092,.006,.092,c,0,-.023,0);
 for(const x of [-.036,.036])for(const z of [-.036,.036])part(new T.CylinderGeometry(.0027,.0027,.003,8),0xcccccc,x,-.027,z);
 for(const side of [-1,1])part(new T.CylinderGeometry(.009,.009,.014,12),0x596877,side*.051,0,0).rotation.z=Math.PI/2;
 const cv=document.createElement('canvas');cv.width=512;cv.height=160;
 const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,512,160);ctx.fillStyle='#0a263c';ctx.font='bold 68px sans-serif';ctx.textAlign='center';
 ctx.fillText('ZULEITUNG',256,66,480);ctx.fillText(feed,256,142,490);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 const plate=part(new T.PlaneGeometry(.084,.029),0xffffff,0,-.0265,0);
 plate.rotation.x=Math.PI/2;plate.material.map=tex;plate.material.emissiveMap=tex;plate.material.emissive.setHex(0x666666);
}
export function projectionMesh(T,key,draw,status){
 const cad=key==='geraete';
 const texture=new T.TextureLoader().load(cad?'geraete-boden.webp':key+'-lage.webp',()=>{status('');draw()},undefined,()=>status('Planbild konnte nicht geladen werden. Verbindung prüfen.'));
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,depthTest:false});
 mat.forceSinglePass=true;
 mat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a = min(0.94, diffuseColor.a*3.0);')};
 const floor=new T.Mesh(cad?new T.PlaneGeometry(54,46):new T.PlaneGeometry(8500/157.5,6820/157.5),mat);
 if(cad)floor.position.set(27,23,.096);else floor.position.set((5000-901)/157.5,(7652-4090)/157.5,.092);floor.renderOrder=300;
 floor.userData.decor=true;floor.raycast=()=>{};return floor
}

// Simulation zones in model metres, not measured sensor coverage.
export const zones=[
 ['Personal / Küche',10,34.08,21.90,37.72,26.73],
 ['Lager',8,34.08,17.49,37.72,19.61],
 ['Putzraum',12,39.69,17.53,43.32,19.52],
 ['WC barrierefrei',16,39.69,15.08,41.68,17.06],
 ['Studioleitung',4,48.1,3.1,51.09,8.11],
 ['Nordbereich',-1,14.98,36.50,16.60,43.40],
 ['Technikraum',9,34.08,19.61,37.72,21.90]
];
export const zoneAt=(x,y)=>zones.findIndex(([,room,a,b,c,d])=>x>=a&&x<c&&y>=b&&y<d);
export const pirShader=zones.map(([,room,a,b,c,d],i)=>
 'if(wp.x>='+a.toFixed(3)+'&&wp.x<'+c.toFixed(3)+'&&wp.y>='+b.toFixed(3)+'&&wp.y<'+d.toFixed(3)+') pirLight=pirLevels['+i+'];').join('\n');
export const standardDelay=30;
export const validDelay=n=>Number.isInteger(n)&&n>=1&&n<=3600;
export function detectorBank(changed){
 const sensors=zones.map(([name],i)=>({id:'PIR'+(i+1),name,delay:standardDelay,last:-Infinity,motion:false,on:false,seconds:0}));
 let previous=null,room=-1;
 function tick(now,x,y,yaw,pitch){
  const next=zoneAt(x,y);
  const moved=!previous||room!==next||Math.hypot(x-previous.x,y-previous.y)>.008||Math.abs(yaw-previous.yaw)+Math.abs(pitch-previous.pitch)>.006;
  if(moved)previous={x,y,yaw,pitch};
  let refresh=next!==room;
  room=next;
  sensors.forEach((d,i)=>{
   if(i===room&&moved)d.last=now;
   const age=now-d.last,seconds=Math.max(0,Math.ceil(d.delay-age/1000)),motion=age<450&&room===i;
   if(d.seconds!==seconds||d.motion!==motion)refresh=true;
   d.motion=motion;d.seconds=seconds;
   if(d.on!==(seconds>0)){
    d.on=seconds>0;changed(i,d);refresh=true;
    if(!d.on)d.last=-Infinity
   }
  });
  return refresh
 }
 return {sensors,tick,reenter(){previous=null},get room(){return room},reset(){previous=null;for(const d of sensors){d.delay=standardDelay;d.last=-Infinity}}}
}

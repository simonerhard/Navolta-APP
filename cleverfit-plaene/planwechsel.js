(()=>{
const aims=cfAnchors.filter(a=>['NL','L','W','P'].includes(a[0]));
const go=document.createElement('button'),lamps=document.createElement('select');
lamps.setAttribute('aria-label','Leuchte in beiden Plänen');lamps.style.maxWidth='158px';
lamps.add(new Option('Leuchte wählen',''));
for(const [type,id] of aims)lamps.add(new Option(id+' · '+({L:'Beleuchtung',NL:'Notleuchte',P:'Fluchtwegzeichen',W:'Exit-Würfel'}[type]),id));
go.style.cssText='background:#05635e;color:white;border:0';$('tour').after(go,lamps);
function lightXYZ(){const a=aims.find(a=>a[1]===lamps.value);if(a)return {x:a[2],y:a[3],z:a[4],id:a[1]}}
function point(x,y,zoom){
 if(key==='ist'){centrePoint(901+x*157.5,7652-y*157.5)}
 else{
  window.clearLights();cx=(373.5+60*x)/5400;cy=(2897-60*y)/3000;
  pointer.style.left=cx*100+'%';pointer.style.top=cy*100+'%';pointer.hidden=false;z=14
 }
 if(zoom)z=Math.min(32,Math.max(1,zoom));draw()
}
function showLamp(id){lamps.value=id;const a=lightXYZ();if(a){pick.value=feedPick.value='';point(a.x,a.y)}else{pointer.hidden=true;$('fit').click()}}
window.showLightPoint=id=>{openPlan('light');showLamp(id)};
window.clearPlanLamp=()=>lamps.value="";window.selectPlanLamp=showLamp;
lamps.onchange=()=>showLamp(lamps.value);
for(const s of [pick,feedPick])s.addEventListener('change',()=>lamps.value='');
window.planPair=k=>{
 go.hidden=lamps.hidden=!['light','ist'].includes(k);go.textContent=k==='ist'?'↔ Lichtplan':'↔ 400 Starkstrom';lamps.value=''
};
window.planPair(key);
go.onclick=()=>{
 const old=key,id=lamps.value;
 const x=old==='ist'?(cx*12600-901)/157.5:(cx*5400-373.5)/60;
 const y=old==='ist'?(7652-cy*7874)/157.5:(2897-cy*3000)/60;
 const scale=w/(old==='ist'?80:90),fit=z<=1.1;
 openPlan(old==='ist'?'light':'ist');
 if(id)showLamp(id);else if(!fit)point(x,y,scale*(key==='ist'?80:90)*z/w);
 else {if(key==='light')window.clearLights();z=1;cx=cy=.5;draw()}
};
window.cfJump=(file,d,mode='standort')=>{
 const p=new URLSearchParams({plan:'1',focus:[d.x,d.y,d.z].join(','),label:d.id});
 if(mode==='audio')p.set('ls',d.id);
 modelFrame.src=file+'.html?'+p+'#'+mode;modelBox.showModal()
};
window.cfDetail=file=>{
 const sp=window.selectedLS?.();
 if(sp){window.cfJump(file,sp,'audio');return true}
 const d=lightXYZ();
 if(d&&['light','ist'].includes(key)){window.cfJump(file,d);return true}
 if(key==='light'&&file==='rundgang'){
  const i=window.currentStrand();
  if(i>=0){const [l,t,r,b]=licht[i];window.cfJump(file,{x:((l+r)*5400/3200-373.5)/60,y:(2897-(t+b)*3000/1778)/60,z:2.8,id:'Licht '+(i+1)});return true}
  modelFrame.src='rundgang.html?plan=1#light';modelBox.showModal();return true
 }
 return false
};
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==modelFrame.contentWindow||!['light','ist'].includes(e.data?.lightPlan))return;
 modelBox.close();openPlan(e.data.lightPlan);if(e.data.lamp)showLamp(e.data.lamp)
});
$('fit').addEventListener('click',()=>{pointer.hidden=true;lamps.value=pick.value=feedPick.value='';window.clearSpeaker?.()});
})();
if(location.hash==='#light'&&new URLSearchParams(location.search).has('lampe'))window.showLightPoint(new URLSearchParams(location.search).get('lampe'));

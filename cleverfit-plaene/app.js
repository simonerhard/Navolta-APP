'use strict';
const $=id=>document.getElementById(id);
const view=$('view'),plan=$('plan'),pins=$('pins'),sheet=$('sheet'),side=$('side'),guide=$('guide');
const names={map:'Schnittübersicht',ist:'400 · Starkstrom',isw:'500 · Schwachstrom',iba:'300 · Brandmeldeanlage',power:'Apparateplan',light:'Beleuchtung',uv:'Elektroschema',fwlp:'FWLP · Erdgeschoss',situation:'Brandschutz · Situation',bsp:'Brandschutz · Erdgeschoss'};
const instKeys=['ist','isw','iba'],pick=document.createElement('select'),cross=document.createElement('select');
const cables=[[1484, 3148, "47F7 · 5 × 2,5 mm²"], [2500, 3916, "48F3 · 5 × 2,5 mm²"], [6348, 4054, "45F1 · 3 × 2,5 mm²"], [6551, 4054, "45F5 · 3 × 2,5 mm²"], [7633, 4090, "46F3 · 5 × 2,5 mm²"], [6164, 4419, "40F1 · 5 × 4 mm²"], [6721, 4499, "XXFX offen · 5 × 2,5 mm²"], [3282, 5278, "48F1 · 5 × 2,5 mm²"], [8100, 5460, "46F5 · 3 × 2,5 mm²"], [7619, 5755, "46F1 · 5 × 2,5 mm²"], [7260, 5851, "ab AD5 · 3 × 2,5 mm²"], [2724, 4482, "44F3 · 3 × 2,5 mm²"], [6356, 6110, "40F3 · 5 × 6 mm²"], [6505, 3402, "51F5 · 3 × 2,5 mm²"], [6837, 3571, "53F1 · 7 × 2,5 mm²"], [6177, 6155, "150X7 · 5 × 1,5 mm²"], [5879, 6276, "42F7 · 3 × 2,5 mm²"]];
const feedPick=document.createElement('select');feedPick.style.maxWidth='155px';feedPick.setAttribute('aria-label','Weitere Leitungsangaben');
feedPick.add(new Option('Weitere Leitungen',''));cables.forEach(([x,y,c],i)=>feedPick.add(new Option(c,i+1)));feedPick.onchange=()=>{if(feedPick.value){pick.value='';centrePoint(...cables[feedPick.value-1])}};
const sheetData=window.cfPlanData;
pick.setAttribute('aria-label','Betriebsmittel suchen');cross.setAttribute('aria-label','Verknüpfte Unterlagen');
pick.style.maxWidth='min(290px,62vw)';cross.style.maxWidth='165px';
$('tour').after(pick,feedPick,cross);
const sharp=document.createElement('div'),pointer=document.createElement('span');
sharp.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';
pointer.style.cssText='position:absolute;width:38px;height:38px;border:3px solid #00628e;box-shadow:0 0 0 3px white,0 0 0 6px #009b8d;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:5';
$('sheet').after(sharp,pointer);
function installBar(k){window.resetPlanField?.(k);window.planPair?.(k);
 const active=instKeys.includes(k);
 sharp.replaceChildren();pointer.hidden=true;feedPick.hidden=k!=='ist';feedPick.value='';pick.hidden=!active;pick.replaceChildren();cross.replaceChildren(new Option('Verknüpfungen',''));
 if(active){
  $('flag').textContent=' · Verbindlich · Druck 22.12.2026';
  $('wayOriginal').download=names[k]+'.pdf';
  pick.add(new Option('Standorte · '+sheetData.filter(d=>d[0]===k).length,''));
  sheetData.forEach(([p,x,y,t,n,f,w],i)=>{if(p===k)pick.add(new Option('P'+(i+1)+' · '+n+' · '+f+' · '+w,i+1))})
 }
 for(const a of [...instKeys,'map','power','light','uv','fwlp','bsp'])if(a!==k)cross.add(new Option(names[a],a));
 cross.add(new Option('Allgemeine Unterlagen','docs'))
}
cross.onchange=()=>{const a=cross.value;cross.value='';if(a==='docs')$('docsOpen').click();else openPlan(a)};
function flashPosition(){
 pointer.getAnimations?.().forEach(a=>a.cancel());
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 pointer.animate?.([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(-50%,-50%) scale(1.68)',opacity:.4},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:1100,iterations:5})
}
function centrePoint(x,y){
 cx=x/12600;cy=y/7874;pointer.style.left=cx*100+'%';pointer.style.top=cy*100+'%';pointer.hidden=false;flashPosition();z=Math.max(12,Math.min(27,15000/view.clientWidth));draw()
}
pick.onchange=()=>{feedPick.value='';if(!pick.value){pointer.hidden=true;z=1;cx=cy=.5;draw();return}const [,x,y]=sheetData[+pick.value-1];centrePoint(x,y)};
function detailTiles(){
 pointer.style.display=routes[key]?.active?'none':'';
 if(!instKeys.includes(key)||w<4500){if(sharp.childElementCount)sharp.replaceChildren();return}
 for(let i=0;i<12;i++){
  const X=i%4/4,Y=Math.floor(i/4)*2625/7874,rx=view.clientWidth/w/2,ry=view.clientHeight/h/2;
  let el=sharp.querySelector('[data-tile="'+i+'"]');
  if(X>cx+rx||X+.25<cx-rx||Y>cy+ry||Y+.334<cy-ry){el?.remove();continue}
  if(!el){el=new Image();el.dataset.tile=i;el.src=key+i+'.webp';el.style.cssText='position:absolute;left:'+X*100+'%;top:'+Y*100+'%;width:25%;height:'+262500/7874+'%;max-width:none';sharp.append(el)}
 }
}
function projectPoint(x,y){if(Number.isFinite(x+y))centrePoint(901+157.5*x,7652-157.5*y)}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==modelFrame.contentWindow||!instKeys.includes(e.data?.cfInstall))return;
 modelBox.close();openPlan(e.data.cfInstall);
 if(e.data.point){pick.value=e.data.point;pick.onchange()}else projectPoint(e.data.x,e.data.y)
});
window.addEventListener('load',()=>{const xy=new URLSearchParams(location.search).get('xy');if(xy&&instKeys.includes(key))projectPoint(...xy.split(',').map(Number))});

let uvPage=1;
schemaPages.forEach((s,i)=>$('chooseUV').add(new Option('Blatt '+s,i+1)));
function setUV(n){
 if(n<1||n>schemaPages.length)return;
 uvPage=n;openPlan('uv',false);z=1;cx=cy=.5;draw()
}
$('beforeUV').onclick=()=>setUV(uvPage-1);
$('afterUV').onclick=()=>setUV(uvPage+1);
$('chooseUV').onchange=e=>setUV(+e.target.value);
let key='',z=1,cx=.5,cy=.5,w,h,marks=true,serial=0;
const saved={}, touches=new Map();
const clamp=(a,l,r)=>Math.min(r,Math.max(l,a));
for(let i=1;i<=48;i++)names['S'+i]='S'+i;
for(const [k,label] of Object.entries(names)){
 let b=document.createElement('button');b.textContent=label;b.dataset.k=k;
 if(instKeys.includes(k)){let sub=document.createElement('small');sub.textContent='Verbindlich · 1:100 · 22.12.2026';b.style.borderLeft='4px solid #009982';b.append(sub)}
 if(k==='situation'||k==='bsp'){const sub=document.createElement('small');sub.textContent=(k==='bsp'?'Blatt 02 · 1:200':'Blatt 01 · 1:750')+' · 14.12.2026';b.append(sub)}
 if(k==='uv'||k==='fwlp'){
  const sub=document.createElement('small');
  sub.textContent=k==='uv'?'+SS.22.1 · 37 Seiten · 20.12.2026':'White Plaza · 70118668 · Siemens';
  b.append(sub)
 }
 if(k==='S17'){b.title='Massänderung 14.12.2026';b.style.borderColor='#c43722'}b.onclick=()=>openPlan(k);$(k.startsWith('S')?'grid':'tabs').append(b)
}
$('search').oninput=e=>{let q=e.target.value.trim().toUpperCase().replace(/^S/,'');for(let b of $('grid').children)b.hidden=!b.dataset.k.slice(1).startsWith(q)};
$('search').onkeydown=e=>{if(e.key==='Enter')$('grid').querySelector('button:not([hidden])')?.click()};
function draw(){
 window.cfDismissSymbol?.();
 if(!key)return;
 let W=view.clientWidth,H=view.clientHeight,r=instKeys.includes(key)?12600/7874:key==='uv'?1214.22/865.56:['fwlp','bsp','situation'].includes(key)?1191/842:key==='map'?8859/7677:key.startsWith('S')?4962/3509:10631/5906;
 w=Math.min(W,H*r)*z;h=w/r;
 let a=Math.min(.5,W/(2*w)),b=Math.min(.5,H/(2*h));
 cx=clamp(cx,a,1-a);cy=clamp(cy,b,1-b);
 Object.assign(plan.style,{width:w+'px',height:h+'px',left:(W/2-cx*w)+'px',top:(H/2-cy*h)+'px'});
 $('level').textContent=Math.round(z*100)+'%';
 drawRoute();detailTiles();window.audioLayer?.();
 if(window.drawLights)window.drawLights();
 if(key==='map'){
 let size=clamp(w/77,8,37);
 for(let p of pins.children){p.style.width=p.style.height=size+'px';p.textContent=size>=25?p.title:''}
 }
}
for(const [n,x,y] of points){
 let b=document.createElement('button');b.style.left=x/30+'%';b.style.top=y/26+'%';b.title='S'+n;b.setAttribute('aria-label','Schnitt S'+n);
 b.onclick=e=>{if(e.detail===0)openPlan('S'+n)};pins.append(b)
}
function openPlan(k,record=true){
 if(!names[k])return;
 if(key)saved[key]=[z,cx,cy];
 if(record&&key!==k){if(k.startsWith('S')&&!key.startsWith('S'))history.pushState({},'','#'+k);else history.replaceState({},'','#'+k)}
 key=k;side.classList.remove('show');touches.clear();
 const detail=k.startsWith('S'),map=k==='map';
 [z,cx,cy]=saved[k]||(map?[1.24,.46,.568]:[1,.5,.5]);
 $('title').textContent=detail?'Schnitt '+k:names[k];
 $('lightList').hidden=k!=='light';
 $('flag').textContent=k==='S17'?' · Änderung 14.12.2026':detail||map?'':' · Vorabzug';
 $('pdf').href=k+'.pdf';$('back').hidden=map;$('toggle').hidden=!map;
 prepareRoute(k);installBar(k);
 $('sheetbar').hidden=k!=='uv';$('sgkHint').hidden=k!=='uv';
 if(k==='uv'){
  $('chooseUV').value=uvPage;$('num').textContent=uvPage+' / 37';
  $('beforeUV').disabled=uvPage===1;$('afterUV').disabled=uvPage===37;
  $('flag').textContent=' · +SS.22.1';$('pdf').href='uv.pdf#page='+uvPage
 }
 if(k==='fwlp'){$('title').textContent='FWLP · EG';$('flag').textContent=' · 70118668'}
 if(k==='bsp'||k==='situation'){$('title').textContent=k==='bsp'?'Brandschutz · EG':'Brandschutz · Situation';$('flag').textContent=' · 14.12.2026';$('pdf').href='bsp.pdf#page='+(k==='bsp'?2:1)}
 pins.hidden=!map||!marks;
 $('prev').hidden=$('next').hidden=!detail;
 $('prev').disabled=k==='S1';$('next').disabled=k==='S48';
 $('hint').textContent=map?'Blaue Punkte öffnen die Detailschnitte':detail?'Plan 0'+(+k.slice(1)+1):'Planstand gemäss Original-PDF';
 if(k==='S17')$('hint').textContent='Plan 018 · Massänderung prüfen';
 $('hint').style.marginRight='auto';
 for(let b of document.querySelectorAll('[data-k]'))b.classList.toggle('on',b.dataset.k===k);
 let id=++serial;sheet.style.visibility='hidden';sheet.alt=names[k];$('msg').hidden=false;$('msg').textContent='Plan wird geladen …';
 sheet.onload=()=>{if(id===serial){sheet.style.visibility='visible';$('msg').hidden=true}};
 sheet.onerror=()=>{$('msg').textContent='Plan nicht geladen. Verbindung prüfen oder PDF öffnen.'};
 sheet.src=(k==='uv'?'uv'+uvPage:k)+'.webp';draw()
}
window.onpopstate=()=>openPlan(names[location.hash.slice(1)]?location.hash.slice(1):'map',false);
window.onpopstate();const initialPoint=new URLSearchParams(location.search).get('punkt');if(initialPoint&&instKeys.includes(key)){pick.value=initialPoint;if(pick.value)pick.onchange()}new ResizeObserver(draw).observe(view);
function zoom(f,x=0,y=0){let t=clamp(z*f,1,32);cx+=x/w*(1-z/t);cy+=y/h*(1-z/t);z=t;draw()}
view.onwheel=e=>{e.preventDefault();let r=view.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0017),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)};
let origin,moved;
function gesture(){
 let [a,b=a]=touches.values(),r=view.getBoundingClientRect();
 return [(a.x+b.x)/2-r.left-r.width/2,(a.y+b.y)/2-r.top-r.height/2,Math.hypot(a.x-b.x,a.y-b.y)]
}
view.onpointerdown=e=>{
 if(e.button!==0||e.target.closest('button:not(#pins button)'))return;
 view.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 origin=[e.clientX,e.clientY];moved=touches.size>1
};
view.onpointermove=e=>{
 if(!touches.has(e.pointerId))return;
 if(!moved&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<5)return;
 moved=true;let [x,y,d]=gesture();touches.set(e.pointerId,{x:e.clientX,y:e.clientY});let [u,v,l]=gesture();
 cx+=(x-u)/w;cy+=(y-v)/h;zoom(d&&l?l/d:1,u,v)
};
view.onpointercancel=e=>{touches.delete(e.pointerId);moved=true};
view.onpointerup=e=>{
 if(!touches.delete(e.pointerId)||moved)return;
 if(routes[key]?.active){placeWaypoint(e);return}
 if(key!=='map'||!marks)return;
 let r=plan.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 let ds=points.map(([n,a,b])=>[Math.hypot(x-a*w/3000,y-b*h/2600),n]).sort((a,b)=>a[0]-b[0]);
 if(ds[0][0]>22)return;
 if(ds[0][0]>w/270&&ds[1][0]-ds[0][0]<5&&ds[0][1]!==ds[1][1]&&z<12){cx=x/w;cy=y/h;zoom(2.5);return}
 openPlan('S'+ds[0][1])
};
$('back').onclick=()=>openPlan('map');$('prev').onclick=()=>openPlan('S'+(+key.slice(1)-1));$('next').onclick=()=>openPlan('S'+(+key.slice(1)+1));
$('plus').onclick=()=>zoom(1.5);$('minus').onclick=()=>zoom(1/1.5);$('fit').onclick=()=>{if(key==='light')window.clearLights();z=1;cx=cy=.5;draw()};
$('toggle').onclick=()=>{marks=!marks;pins.hidden=!marks;$('toggle').textContent=marks?'Punkte':'Punkte aus'};
$('menu').onclick=()=>side.classList.add('show');$('closeSide').onclick=()=>side.classList.remove('show');
$('full').onclick=async()=>{if(document.fullscreenElement)return document.exitFullscreen();if(document.body.classList.contains('focus'))return document.body.classList.remove('focus');try{await document.documentElement.requestFullscreen()}catch{document.body.classList.add('focus')}};

const guideSearch=$('manualFilter'), chapters=[...guide.querySelectorAll('details')];
function filterGuide(){
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const query=fold(guideSearch.value.trim());
 for(const item of chapters){
  const content=fold(item.textContent);
  item.hidden=!query.split(/\s+/).every(word=>content.includes(word));
  item.open=!!query&&!item.hidden
 }
 $('noGuide').hidden=chapters.some(d=>!d.hidden);
 guide.scrollTop=0
}
guideSearch.oninput=filterGuide;
function showGuide(install){
 guideSearch.value='';filterGuide();guide.showModal();$('schnell').open=!install;guide.scrollTop=0;
 if(install){$('how').open=true;$('how').scrollIntoView()}
}
$('help').onclick=()=>showGuide(false);
$('install').onclick=()=>showGuide(true);
$('done').onclick=()=>guide.close();
guide.addEventListener('click',async e=>{
 const action=e.target.closest('[data-go]')?.dataset.go;
 if(!action)return;
 guide.close();side.classList.remove('show');
 const [kind,arg]=action.split(':');
 if(kind==='docs')return $('docsOpen').click();
 if(kind==='book')return window.cfBook(+arg);
 if(kind==='audio')return $('audioDocs').click();
 if(kind==='list')return $('openList').click();
 if(!arg)return openPlan(kind);
 const {details}=await import('./details.js');
 const target=['suche','ebenen','bmz','bma','linien','horn','foyer','lift','lift4','treppe','treppe11','solarium1','solarium2','technik','kursraum','training','PIR1','sps','pir','theke','raumklang','wellness','badge','schalter','fenster','wand'].includes(arg)?arg:'S'+details[+arg][0];
 if(target.startsWith('S'))openPlan(target);
 modelFrame.src=(kind==='3d'?'modell':'rundgang')+'.html?plan=1'+(!target.startsWith('S')?'':'&detail='+arg)+'#'+target;
 modelBox.showModal()
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();$('native').hidden=false;$('native').onclick=async()=>{await e.prompt();$('native').hidden=true}});
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('state').textContent='Alle Pläne, die Stückliste, das Elektroschema und der FWLP sind offline verfügbar.'}).catch(()=>{$('state').textContent='Offline-Speicherung nicht verfügbar.'})
}else $('state').textContent='Offline-Speicherung wird hier nicht unterstützt.';

function showSource(page,sec){
 if(Number.isInteger(page)&&page>0&&page<=schemaPages.length)setUV(page);
 else if(Number.isInteger(sec)&&sec>=1&&sec<=48)openPlan('S'+sec)
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==modelFrame.contentWindow||!e.data?.cfSource)return;
 modelBox.close();showSource(e.data.page,e.data.sec)
});
if(location.hash==='#uv')showSource(Number(new URLSearchParams(location.search).get('blatt')));

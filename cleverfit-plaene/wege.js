// Metres across the original sheet, independent of on-screen zoom.
const routes={
 fwlp:{width:1191*25.4/72*.2,height:842*25.4/72*.2,points:[],active:false},
 power:{width:90,height:50,points:[],active:false}
};
for(const [k,width,height] of [['ist',80,50],['iba',80,50],['isw',80,50],['map',75,65],['light',90,50],['bsp',84,59.4],['situation',315,222.75],...Array.from({length:48},(_,i)=>['S'+(i+1),10.5,7.425])])routes[k]={width,height,points:[],active:false};
const wayEl=id=>document.getElementById(id);
const choice=wayEl('detailChoice');
let views=[];
function setDetail(k){
 const active=/^S([1-9]|[1-3]\d|4[0-8])$/.test(k);
 wayEl('local3d').textContent=active?k+' · 3D-Detail':'3D-Modell';
 wayEl('tour').textContent=active?k+' · Rundgang':'Rundgang';
 if(choice.dataset.key===k&&choice.options.length)return;
 choice.dataset.key=k;choice.replaceChildren();
 if(active)views.forEach(([n,title],i)=>{if(k==='S'+n)choice.add(new Option(title,i))});
 choice.hidden=choice.options.length<2;
}
import('./details.js').then(m=>{views=m.details;setDetail(key)});
function prepareRoute(k){setDetail(k);window.audioLayer?.();
 const route=routes[k];
 updateModel(k);
 wayEl('ratio').textContent=route?(layered32(k)?'':k==='fwlp'?'≈ 1:200':'1:'+({ist:100,iba:100,isw:100,map:100,power:50,light:50,bsp:200,situation:750}[k]||25)):'';
 for(const id of ['wayStart','wayOriginal','wayUndo','wayClear','distance'])wayEl(id).hidden=!route;
 wayEl('toggle').hidden=k!=='map'||!!route?.active;
 wayEl('view').classList.toggle('measuring',!!route?.active);
 if(!route)return;
 const link=wayEl('wayOriginal');
 link.href=k==='situation'?'bsp.pdf':k+'.pdf';
 link.download=k==='power'?'Clever_fit_Apparateplan_001.pdf':k==='fwlp'?'70118668-FWLP_Projektplan_NEU(2).pdf':link.getAttribute('href');
 wayEl('wayStart').textContent=route.active?'Ausblenden':'Messen';
 wayEl('wayStart').classList.toggle('on',route.active);
 for(const el of ['wayUndo','wayClear','distance'])wayEl(el).hidden=!route.active;
}
const chain32=wayEl('chain32');
chain32.onclick=()=>{const r=routes[key];r.multi=!r.multi;if(!r.multi)r.points.splice(2);drawRoute()};
const direction32=wayEl('axis32'),snap32=wayEl('snap32'),nl32=wayEl('em32');
const layered32=k=>k==='light'||k==='power';
const coords32=(d,k)=>[(373.5+60*d[2])/5400,((k==='power'?2918.5:2897)-60*d[3])/3000];
const layer32=document.createElement('div');
layer32.style.cssText='pointer-events:none;position:absolute;inset:0;z-index:4';
wayEl('plan').append(layer32);
let old32='';
const nlPick=document.createElement('select'),compareNL=document.createElement('button');
nlPick.id='nlPick';nlPick.setAttribute('aria-label','Notleuchte auswählen');
nlPick.add(new Option('40 Standorte',''));
const pairedNL=cfAnchors.filter(d=>d[0]==='NL');
for(const d of pairedNL)nlPick.add(new Option(d[1],d[1]));
compareNL.id='compareNL';compareNL.textContent='Plan wechseln';
wayEl('note32').replaceChildren(nlPick,' ',compareNL,'  Plan 400 · 40 Standorte | ältere Liste 41 · Differenz offen · P 13 Fluchtwegzeichen · E 2 Exit-Würfel');
nlPick.onchange=()=>{
 const d=pairedNL.find(d=>d[1]===nlPick.value);
 [cx,cy]=d?coords32(d,key):[.5,.5];z=d?10:1;draw()
};
compareNL.onclick=()=>{openPlan(key==='light'?'power':'light');nlPick.onchange()};

function paint32(k){
 const route=routes[k],active=route?.active,ok=layered32(k);
 wayEl('basis32').hidden=!ok||!active||!!snap32.value;
 chain32.hidden=!active;chain32.setAttribute('aria-pressed',!!route?.multi);chain32.textContent=route?.multi?'Mehrpunkt ✓':'Mehrpunkt';direction32.hidden=!active;snap32.hidden=!(ok&&active);nl32.hidden=!ok;
 const cat=ok&&active?snap32.value:'',show=ok&&nl32.getAttribute('aria-pressed')==='true',sig=k+cat+show+nlPick.value+(z>=2.5);
 if(old32===sig)return;old32=sig;layer32.replaceChildren();
 if(!ok)return;
 for(const d of cfAnchors){
  const [t,id]=d,n=t==='P'||t==='NL'||t==='W',snap=cat===t||(cat==='L'&&t==='NL');
  if(!(show&&n)&&!snap)continue;
  const [x,y]=coords32(d,k),o=document.createElement('span');
  o.style.cssText='position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);border:1px solid white;box-shadow:0 0 0 1px #00293960;color:white;font:bold 10px system-ui;left:'+x*100+'%;top:'+y*100+'%;';
  o.style.background=n?'#007344':t==='SD'?'#0073af':'#bb5900';
  o.style.width=o.style.height=n&&show?(t==='NL'?'12px':'18px'):'7px';o.style.borderRadius=t==='P'||t==='W'?'3px':'100%';
  if(show&&n)o.textContent=t==='P'?'P':t==='W'?'E':'×';
  if(show&&t==='NL'&&(z>=2.5||id===nlPick.value)){
   o.textContent=id.slice(2);o.style.height=o.style.width='19px';
   if(id===nlPick.value){o.style.outline='3px solid #ffae31';o.style.zIndex='1'}
  }
  layer32.append(o)
 }
}
nl32.onclick=()=>{const on=nl32.getAttribute('aria-pressed')!=='true';nl32.setAttribute('aria-pressed',on);nl32.textContent=on?'Notlicht ✓':'Notlicht';wayEl('note32').hidden=!on;draw()};
wayEl('basis32').onchange=()=>drawRoute();direction32.onchange=()=>drawRoute();
snap32.onchange=()=>{routes[key].points.length=0;drawRoute()};
function placeWaypoint(e){
 const r=sheet.getBoundingClientRect(),route=routes[key];
 if(!r.width||!r.height||sheet.style.visibility==='hidden')return;
 let u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height,id='';
 if(u<0||u>1||v<0||v>1)return;
 if(layered32(key)&&snap32.value){
  let best=24;
  for(const d of cfAnchors){
   if(d[0]!==snap32.value&&!(snap32.value==='L'&&d[0]==='NL'))continue;
   const [x,y]=coords32(d,key),distance=Math.hypot((u-x)*r.width,(v-y)*r.height);
   if(distance<best){best=distance;id=d[1];route.nearest=[x,y]}
  }
  if(!id){wayEl('distance').textContent='Auf eine Markierung tippen oder näher zoomen';return}
  [u,v]=route.nearest
 }
 if(!route.multi&&route.points.length>=2)route.points.splice(1);
 route.points.push([u,v,id]);drawRoute()
}
function drawRoute(){
 const route=routes[key],svg=wayEl('waylayer');
 paint32(key);wayEl('note32').hidden=!layered32(key)||nl32.getAttribute('aria-pressed')!=='true';
 svg.style.display=route?.active?'block':'none';svg.toggleAttribute('hidden',!route?.active);
 const take=wayEl('aTake');take.hidden=!route?.active||route.points.length<2;
 if(!route?.active)return;
 const pts=route.points;
 wayEl('wayUndo').disabled=wayEl('wayClear').disabled=!pts.length;
 let out='',text=pts.length?(pts[0][2]||'Bezugspunkt')+' · Ziel wählen':'Bezugspunkt antippen';
 let sum=0;for(let j=1;j<pts.length;j++){
  const [[a,b,id],[c,d,to]]=[pts[j-1],pts[j]],dx=Math.abs(a-c)*route.width,dy=Math.abs(b-d)*route.height;
  const hor=direction32.value==='auto'?dx>=dy:direction32.value==='h';
  const diag=direction32.value==='d',x=(diag||hor?c:a)*w,y=(diag||!hor?d:b)*h,m=(diag?Math.hypot(dx,dy):hor?dx:dy)*(layered32(key)&&!id?+wayEl('basis32').value:1);
  sum+=m;const fmt=m.toFixed(2).replace('.',',')+' m ('+Math.round(m*100)+' cm)';
  text=(id?'BIM · '+id+' → '+to+' · ':'')+(diag?'Diagonal':hor?'Horizontal':'Vertikal')+' ≈ '+fmt;
  const path='M'+a*w+' '+b*h+'L'+x+' '+y;
  out+='<path d="'+path+'" stroke="white" stroke-width="6"/><path d="'+path+'" stroke="#00628e" stroke-width="3"/><path d="M'+x+' '+y+'L'+c*w+' '+d*h+'" stroke="#506576" stroke-width="1.6" stroke-dasharray="5 4"/><g transform="translate('+clamp((x+a*w)/2,76,w-76)+' '+clamp((y+b*h)/2-19,13,h-13)+')"><rect x="-73" y="-11" width="146" height="22" rx="6" fill="#092e49"/><text fill="white" y="4">'+fmt+'</text></g>'
 }
 pts.forEach(([x,y],i)=>out+='<g transform="translate('+x*w+' '+y*h+')"><circle r="10" stroke="white" stroke-width="1.8" fill="#006b9f"/><text fill="white" y="4">'+(i<26?String.fromCharCode(65+i):i+1)+'</text></g>');
 svg.style.zIndex=7;svg.innerHTML='<g font-family="system-ui" font-weight="600" text-anchor="middle" font-size="11">'+out+'</g>';
 if(route.multi&&pts.length>1)text=(pts.length-1)+' × Teilstrecke · Gesamt ≈ '+sum.toFixed(2).replace('.',',')+' m ('+Math.round(sum*100)+' cm)';
 if(take){
  take.disabled=!(sum>0);
  take.onclick=()=>window.cfAusmass?.({length:sum,k:['iba','ist','isw'].includes(key)?key:'other',source:'Plan '+key.toUpperCase()+' · '+(direction32.selectedOptions?.[0]?.text||direction32.value)+' · '+(pts.length-1)+' Teilstrecken · '+sum.toFixed(2)+' m',ref:pts.map(p=>p[2]).filter(Boolean).join(' > ')})
 }
 wayEl('distance').textContent=text
}
wayEl('wayStart').onclick=()=>{routes[key].active=!routes[key].active;prepareRoute(key);draw()};
wayEl('wayUndo').onclick=()=>{routes[key].points.pop();drawRoute()};
wayEl('wayClear').onclick=()=>{routes[key].points.length=0;drawRoute()};

const modelURL=wayEl('bim').href, box=wayEl('linkBox'), field=wayEl('viewURL');
let storageID;
function allowedView(s){
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&/^(web|app[0-9]+)[.]connect[.]trimble[.]com$/.test(u.hostname)&&(!u.pathname.startsWith('/projects/')||u.pathname.startsWith('/projects/3CuuGTkjv3c/'))}catch{return false}
}
function updateModel(k){
 storageID='cf-basel-3D-'+k+(k==='uv'?'-'+uvPage:'');
 let s='';try{s=localStorage.getItem(storageID)}catch{}
 const custom=allowedView(s);
 wayEl('bim').href=custom?s:modelURL;
 wayEl('bim').textContent=custom?'Trimble-Ansicht':'Trimble';
 wayEl('connectView').textContent=custom?'Ändern':'Verknüpfen';
}
wayEl('connectView').onclick=()=>{
 wayEl('whichPlan').textContent=names[key]+(key==='uv'?' · Seite '+uvPage:'')+' · 3D';
 field.value=wayEl('bim').href===modelURL?'':wayEl('bim').href;
 field.setCustomValidity('');box.showModal()
};
field.oninput=()=>field.setCustomValidity('');
function saveLink(s){
 try{if(s)localStorage.setItem(storageID,s);else localStorage.removeItem(storageID)}
 catch{alert('Lokaler Speicher nicht verfügbar.');return}
 updateModel(key);box.close()
}
wayEl('viewForm').onsubmit=e=>{
 e.preventDefault();if(allowedView(field.value))saveLink(field.value);
 else{field.setCustomValidity('Bitte einen HTTPS-Link aus Trimble Connect für Clever Fit Basel verwenden.');field.reportValidity()}
};
wayEl('forgetView').onclick=()=>saveLink('');
wayEl('cancelView').onclick=()=>box.close();

const modelBox=wayEl('modelBox'),modelFrame=modelBox.querySelector('iframe');
function intoDetail(file){
 if(window.cfDetail?.(file))return true;
 if(instKeys.includes(key)){
  modelFrame.src=file+'.html?plan=1'+(pick.value?'&punkt='+pick.value:'')+'#'+key;modelBox.showModal();return true
 }
 if(!key.startsWith('S'))return false;
 const i=choice.value||String(+key.slice(1)-1);
 modelFrame.src=file+'.html?plan=1&detail='+i+'#'+key;modelBox.showModal();return true
}
wayEl('tour').onclick=()=>{if(intoDetail('rundgang'))return;modelBox.showModal();modelFrame.src='rundgang.html?plan=1'+(key==='uv'?'#technik':key.startsWith('S')?'#'+key:'')};
wayEl('local3d').onclick=()=>{if(intoDetail('modell'))return;
 modelBox.showModal();
 modelFrame.src='modell.html#'+(key==='uv'?'uv'+uvPage:key==='light'&&window.currentStrand()>=0?'L'+(window.currentStrand()+1):key);
};
modelBox.onclose=()=>modelFrame.src='about:blank';
window.addEventListener('message',e=>{
 if(e.origin===location.origin&&e.source===modelFrame.contentWindow&&e.data==='cf-close')modelBox.close()
});

window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==modelFrame.contentWindow||!modelBox.open)return;
 const {kind,num}=e.data||{};
 if(!Number.isInteger(num)||num<1)return;
 if(kind==='cut'&&num<=48){modelBox.close();openPlan('S'+num)}
 if((kind==='light'||kind==='parts')&&num<=23){modelBox.close();window.openStrand(num-1,kind==='parts')}
});

// Metres across the original sheet, independent of on-screen zoom.
const routes={
 fwlp:{width:1191*25.4/72*.2,height:842*25.4/72*.2,points:[],active:false},
 power:{width:45,height:25,points:[],active:false}
};
for(const [k,width,height] of [['map',75,65],['light',45,25],['bsp',84,59.4],['situation',315,222.75],...Array.from({length:48},(_,i)=>['S'+(i+1),10.5,7.425])])routes[k]={width,height,points:[],active:false};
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
 wayEl('ratio').textContent=route?(k==='fwlp'?'≈ 1:200':'1:'+({map:100,power:50,light:50,bsp:200,situation:750}[k]||25)):'';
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
function placeWaypoint(e){
 const r=sheet.getBoundingClientRect(),route=routes[key];
 if(!r.width||!r.height||sheet.style.visibility==='hidden')return;
 const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
 if(u<0||u>1||v<0||v>1)return;
 const last=route.points.at(-1);
 if(last&&Math.hypot((u-last[0])*r.width,(v-last[1])*r.height)<2)return;
 route.points.push([u,v]);drawRoute()
}
function drawRoute(){
 const route=routes[key],svg=wayEl('waylayer');
 svg.style.display=route?.active?'block':'none';
 svg.toggleAttribute('hidden',!route?.active);
 if(!route?.active)return;
 const pts=route.points, pixels=pts.map(([x,y])=>[x*w,y*h]);
 let total=0,last=0,labels='',nodes='',line='';
 const fmt=n=>n.toFixed(2)+' m';
 if(pts.length>1){
 const path=pixels.map(p=>p.join(',')).join(' ');
 line='<polyline points="'+path+'" fill="none" stroke="white" stroke-width="6"/><polyline points="'+path+'" fill="none" stroke="#005d93" stroke-width="3"/>';
 }
 pixels.forEach(([x,y],i)=>{
 if(i){
 const [a,b]=pixels[i-1];
 last=Math.hypot((pts[i][0]-pts[i-1][0])*route.width,(pts[i][1]-pts[i-1][1])*route.height);total+=last;
 const X=clamp((a+x)/2,35,w-35),Y=clamp((b+y)/2-17,12,h-12);
 labels+='<g transform="translate('+X+' '+Y+')"><rect x="-32" y="-10" width="64" height="20" rx="5" fill="#092e49"/><text y="4" fill="white">'+fmt(last)+'</text></g>';
 }
 nodes+='<g transform="translate('+x+' '+y+')"><circle r="10" stroke="white" stroke-width="1.8" fill="#006b9f"/><text fill="white" y="4">'+(i+1)+'</text></g>'
 });
 svg.innerHTML='<g font-family="system-ui" font-weight="600" text-anchor="middle" font-size="11">'+line+labels+nodes+'</g>';
 wayEl('wayUndo').disabled=wayEl('wayClear').disabled=!pts.length;
 wayEl('distance').textContent=pts.length<2?(pts.length?'Nächsten Wegpunkt setzen':'Startpunkt im Plan antippen'):'Gesamt ≈ '+fmt(total)+' · Letzte Strecke ≈ '+fmt(last)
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
 if(!key.startsWith('S'))return false;
 const i=choice.value||String(+key.slice(1)-1);
 modelFrame.src=file+'.html?plan=1&detail='+i+'#'+key;modelBox.showModal();return true
}
wayEl('tour').onclick=()=>{if(intoDetail('rundgang'))return;modelBox.showModal();modelFrame.src='rundgang.html?plan=1'+(key.startsWith('S')?'#'+key:key==='light'&&wayEl('audioBtn').getAttribute('aria-pressed')==='true'?'#audio':'')};
wayEl('local3d').onclick=()=>{if(intoDetail('modell'))return;
 modelBox.showModal();
 modelFrame.src='modell.html#'+(key==='light'&&wayEl('audioBtn').getAttribute('aria-pressed')==='true'?'audio':key==='uv'?'uv'+uvPage:key==='light'&&window.currentStrand()>=0?'L'+(window.currentStrand()+1):key);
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

// Metres across the original sheet, independent of on-screen zoom.
const routes={
 fwlp:{width:1191*25.4/72*.2,height:842*25.4/72*.2,points:[],active:false},
 power:{width:45,height:25,points:[],active:false}
};
const wayEl=id=>document.getElementById(id);
function prepareRoute(k){
 const route=routes[k];
 wayEl('waybar').hidden=!route;
 wayEl('view').classList.toggle('measuring',!!route?.active);
 if(!route)return;
 const link=wayEl('wayOriginal');
 link.href=k+'.pdf';
 link.download=k==='power'?'Clever_fit_Apparateplan_001.pdf':'70118668-FWLP_Projektplan_NEU(2).pdf';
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

const materials=[["Stromschiene 1m Dali", "PRO-0610-B", 14], ["Stromschiene 2m Dali", "PRO-0620-B", 32], ["Stromschiene 3m Dali", "PRO-0630-B", 116], ["Einspeiser links", "PRO-D631L-B", 11], ["Einspeiser Rechts", "PRO-D631R-B", 6], ["Einspeiser Mitte", "PRO-D634-B", null], ["Verbinder", "PRO-D633-B", 119], ["Verbinder Abdeckung", "PRO-RX631-B", 120], ["L-Verbinder links (aussen)", "PRO-D635L-B", 4], ["L-Verbinder rechts (innen)", "PRO-D635R-B", 6], ["L-Verbinder Abdeckung", "PRO-RX435-B", 6], ["T-Verbinder links (aussen)", "PRO-D636L1-B", 0], ["T-Verbinder links (innen)", "PRO-D636L2-B", 0], ["T-Verbinder rechts (aussen)", "PRO-D636R1-B", 6], ["T-Verbinder rechts (innen)", "PRO-D636R2-B", 0], ["T-Verbinder Abdeckung", "PRO-RX436-B", 6], ["Endkappe", "PRO-0432-B", 27], ["Deckenbefestigung", "PRO-045K-B", 0], ["Seilabhänger", "PRO-EZ0449-B", 331], ["LED Leuchte Diablo", "LOGICA-LED", 255], ["LED Leuchte Diablo DALI", "LOGICA-DALI", 30], ["Cameo", "131001835", 94], ["Euroadapter mit Schraubklemmen", "PRO-0440-B ??", 92], ["Nippel M13", "PRO-M10-008", 92], ["Pendelleuchte Lounge", "Typ 1", 7], ["Pendelleuchte Theke", "Typ 2", 6], ["Spiegel-Wandleuchte", "Typ 3", 2]], strands=[["Trainingsfläche 3", [0, 0, 11, 1, 0, 0, 10, 10, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 23, 22, 0, 6, 6, 6, 0, 0, 0]], ["Trainingsfläche 3", [0, 0, 11, 1, 0, 0, 10, 10, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 23, 22, 0, 6, 6, 6, 0, 0, 0]], ["Trainingsfläche 3", [0, 1, 11, 1, 0, 0, 10, 10, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 25, 23, 0, 6, 6, 6, 0, 0, 0]], ["Trainingsfläche 3", [0, 0, 15, 1, 0, 0, 14, 14, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 31, 31, 0, 9, 9, 9, 0, 0, 0]], ["Trainingsfläche 1 + 3", [1, 1, 9, 0, 0, 1, 10, 10, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 22, 20, 0, 5, 5, 5, 0, 0, 0]], ["Trainingsfläche 1", [0, 1, 8, 0, 0, 1, 8, 8, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 19, 18, 0, 5, 5, 5, 0, 0, 0]], ["Trainingsfläche 1", [1, 0, 6, 0, 0, 1, 6, 6, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 14, 13, 0, 4, 4, 4, 0, 0, 0]], ["Trainingsfläche 2", [0, 1, 7, 0, 0, 1, 7, 7, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 17, 14, 0, 4, 4, 4, 0, 0, 0]], ["Trainingsfläche 1 + 2", [1, 0, 5, 0, 0, 1, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 12, 11, 0, 4, 4, 4, 0, 0, 0]], ["Trainingsfläche 2", [0, 0, 6, 0, 0, 1, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 13, 12, 0, 3, 3, 3, 0, 0, 0]], ["Empfang Lounge", [1, 0, 4, 0, 1, 0, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 10, 10, 0, 2, 2, 2, 7, 0, 0]], ["Empfang Lounge", [1, 0, 4, 0, 1, 0, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 10, 8, 0, 2, 2, 2, 0, 0, 0]], ["Empfang Theke", [2, 3, 0, 0, 1, 0, 5, 5, 0, 2, 2, 0, 0, 0, 0, 0, 1, 0, 9, 5, 0, 3, 3, 3, 0, 6, 0]], ["Kursraum", [0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3, 0, 4, 5, 5, 5, 0, 0, 0]], ["Kursraum", [0, 0, 3, 1, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 7, 0, 15, 4, 4, 4, 0, 0, 0]], ["Kursraum", [1, 0, 2, 2, 1, 0, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 6, 0, 11, 3, 3, 3, 0, 0, 0]], ["Korridor", [0, 1, 5, 1, 0, 0, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 13, 10, 0, 7, 7, 7, 0, 0, 0]], ["Garderobe Herren", [3, 10, 4, 1, 0, 0, 6, 6, 2, 2, 2, 0, 0, 3, 0, 3, 4, 0, 32, 10, 0, 7, 7, 7, 0, 0, 0]], ["WC Herren", [0, 2, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 5, 4, 0, 0, 0, 0, 0, 0, 1]], ["Garderobe Damen", [3, 10, 4, 1, 0, 0, 6, 6, 2, 2, 2, 0, 0, 3, 0, 3, 4, 0, 32, 18, 0, 7, 7, 7, 0, 0, 0]], ["WC Damen", [0, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 5, 4, 0, 0, 0, 0, 0, 0, 1]], ["Solarium 1", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]], ["Solarium 2", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]]];
function setupList(){
 const by=id=>document.getElementById(id), dlg=by('materials'), filter=by('strand'), q=by('article'), list=by('parts');
 const labels=strands.map(([room],i)=>i<21?'Strang '+(i+1)+' · '+room:room);
 labels.forEach((s,i)=>filter.add(new Option(s,i)));
 function render(){
  let i=Number(filter.value), query=q.value.toLowerCase().trim(), count=0;
  list.replaceChildren();
  materials.forEach(([name,code,total],j)=>{
   const entries=strands.map(([,row],k)=>[labels[k],row[j],k]).filter(([,v,k])=>v&&(i<0||k===i));
   const match=(name+' '+code).toLowerCase().includes(query);
   const found=entries.filter(([s])=>match||s.toLowerCase().includes(query));
   if(!found.length&&(i>=0||!match))return;
   const amount=found.reduce((a,[,v])=>a+v,0);
   const d=document.createElement('details');
   d.innerHTML='<summary><span>'+name+'<small>'+code.replace(' ??','')+(code.includes('?')?' · Artikelnummer prüfen':'')+(total===null&&i<0?' · Summe berechnet':'')+'</small></span><b>'+amount+' Stk.</b></summary>';
   for(const [s,n] of found){let p=document.createElement('p');p.textContent=s+' · '+n+' Stk.';d.append(p)}
   if(!found.length)d.append('Keine Menge zugeordnet.');
   if(total===null)d.append('Im PDF fehlt das Total. Die Einzelmengen ergeben insgesamt 6 Stück.');
   if(code.includes('?'))d.append('Die Artikelnummer ist im Original mit «??» vermerkt.');
   list.append(d);count++;
  });
  by('hits').textContent=count+' Positionen · Mengen für die aktuelle Auswahl';
  if(!count)list.textContent='Keine Treffer. Auswahl oder Suchbegriff ändern.';
  list.scrollTop=0;
 }
 q.oninput=filter.onchange=render;
 by('clearList').onclick=()=>{filter.value='-1';q.value='';render()};
 function show(){by('side').classList.remove('show');if(!dlg.open)dlg.showModal()}
 by('openList').onclick=by('lightList').onclick=()=>{history.pushState({},'','#stueckliste');show()};
 dlg.onclose=()=>{if(location.hash==='#stueckliste')history.replaceState({},'','#'+key)};
 by('exitList').onclick=()=>dlg.close();
 by('toLight').onclick=()=>{dlg.close();openPlan('light')};
 const prev=window.onpopstate;
 window.onpopstate=()=>{if(location.hash==='#stueckliste')show();else{dlg.close();prev()}};
 render();
 if(location.hash==='#stueckliste'){openPlan('light',false);show()}
}
setupList();

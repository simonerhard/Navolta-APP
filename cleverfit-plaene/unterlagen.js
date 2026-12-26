(()=>{
 const btn=document.createElement('button');btn.id='docsOpen';btn.textContent='Allgemeine Unterlagen';
 btn.style.cssText='background:#00678e;color:white;display:block;width:100%;text-align:left;margin:5px 0';
 document.getElementById('tabs').before(btn);
 const d=document.createElement('dialog');d.id='docsHub';d.setAttribute('aria-label','Allgemeine Unterlagen');
 d.innerHTML=`<style>
 #docsHub{width:700px;max-width:94vw;max-height:90dvh;padding:0;color:#10314a}
 #docsHub .dh{position:sticky;top:0;background:#ecf6fb;padding:14px;z-index:1}
 #docsHub input{width:100%;font:16px system-ui;padding:10px 12px;border:1px solid #b5cad6;border-radius:9px;margin:8px 0}
 #docsHub form{display:flex;align-items:center;justify-content:space-between;gap:5px}
 #docsHub .dr{padding:12px 16px;display:flex;align-items:center;gap:7px;flex-wrap:wrap;border-bottom:1px solid #dae6ed;font-size:14px}
 #docsHub .dr b{flex:1 1 230px}#docsHub a,#docsHub button{padding:10px 11px;font-size:14px;text-decoration:none}
 #docsHub a[download],#docsHub .dh button[data-mode]{color:white;background:#00668e}
 #docsHub h3{color:#00668e;margin:15px 16px 0;font-size:15px}
 @media(max-width:540px){#docsHub .dr b{flex-basis:100%}#docsHub .dh{font-size:14px;padding:10px}#docsHub .dh button{font-size:13px}}
 </style><div class="dh"><form method="dialog"><strong>Allgemeine Unterlagen</strong><button>Schliessen</button></form>
 <input type="search" placeholder="Datei suchen, z. B. Kursraum oder S46" aria-label="Datei suchen">
 <button data-mode="modell">Kursraum in 3D</button> <button data-mode="rundgang">Zum Rundgang</button> <button data-mode="modell" data-room="training">Trainingsfläche 3D</button> <button data-mode="rundgang" data-room="cardio">Cardio · Rundgang</button></div><section></section>`;
 document.body.append(d);
 const files=[
 ['Verbindliche Installationspläne · 1:100 · Druck 22.12.2026',instKeys.map(k=>[k,names[k]])],
 ["Elektroplanung · Vorabzüge vom 21.12.2026", [["technik/CleverFit_Basel_IA_125A_Rev02", "Installationsanzeige (IA) · Leistungsberechnung 3 × 125 A · Rev. 02"], ["technik/CleverFit_Basel_TAG_125A_Rev02", "Technisches Anschlussgesuch (TAG) · Prüfliste 125 A · Rev. 02"], ["technik/CleverFit_Basel_Siemens_LOGO_Vorabzug", "Siemens LOGO! · Steuerung und Funktionsprüfung · A3"]]],
 ['Kursraum und Audio',[['Kursraum_Montageskizze','Kursraum · Montageskizze'],['LS-Standorte','Lautsprecherstandorte Basel'],['Audio-Referenz-Fribourg','Prinzipschema Fribourg · Referenz']]],
 ['Pläne und Listen',[['map','Schnittübersicht'],['power','Apparateplan'],['light','Beleuchtungsplan'],['stueckliste','Stückliste Beleuchtung'],['uv','Elektroschema +SS.22.1 · 20.12.2026'],['fwlp','FWLP Erdgeschoss'],['bsp','Brandschutz · Situation und Erdgeschoss']]],
 ['Anleitungen',[['Trailer','Navolta Engineering · Trailer zur Elektro-App · 1 Min.'],['Produktfilm','Produktfilm · Elektroinstallation und Messen · 1 Min.'],['Anleitung-3D','3D-Anleitung · Leuchte, Sicherung und Bodenlinien · Video mit deutschem Sprecher · 1 Min.'],['CleverFit_Kurzanleitung_Elektro','Kurzanleitung · Elektroinstallateur · 1 Seite mit QR-Codes'],['CleverFit_Praxisanleitung_Elektro','Praxisanleitung · Elektroinstallation · 10 Seiten mit QR-Codes'],['Anleitung','Bildband · Simulation und Elektro-Praxis · 55 Seiten mit QR-Codes'],['Elektrohandbuch-2026','Elektrohandbuch 2026']]],
["Basel · Layout und Leitungen", [["technik/G-001", "G-001 · Layoutplan"], ["technik/G-002", "G-002 · Layout mit Fitnessgeräten"], ["technik/Grundriss-Leitungen", "Grundriss mit allen Leitungen · 11.02.2026"], ["technik/2102-Apparate", "2102 · Apparateplan 05.05.2026 · früherer Stand"], ["technik/Licht-V1", "Stückliste Licht · Ausschreibung V1 · frühere Mengen"]]], ["Brandschutz · Mieterausbau", [["technik/BS-4UG", "Brandschutz 4. UG · Index A"], ["technik/BS-3UG", "Brandschutz 3. UG · Index A"], ["technik/BS-2UG", "Brandschutz 2. UG · Index A"], ["technik/BS-1UG", "Brandschutz 1. UG · Index A"], ["technik/BS-EG", "Brandschutz EG · Index C"], ["technik/BS-1OG", "Brandschutz 1. OG · Index C"], ["technik/BS-2OG", "Brandschutz 2. OG · Index A"], ["technik/BS-3OG", "Brandschutz 3. OG · Index A"], ["technik/BS-4OG", "Brandschutz 4. OG · Index A"]]], ["HLKS und Antriebe", [["technik/HLKS", "Elektroangaben HLKS · Rev. 01 · 26.08.2026"], ["technik/BSK", "Antrieb Brandschutzklappe · BSK"], ["technik/VAV", "Antrieb Volumenstromregler · VAV"]]], ["Referenz · anderer Standort", [["technik/Lueftung-Referenz", "Koordination Lüftung · Dokument nennt Volketswil, Dateiname Basel · Zuordnung offen"]]],
 ['Schnitte',Array.from({length:48},(_,i)=>['S'+(i+1),'Schnitt S'+(i+1)+([39,43,44,46,47].includes(i+1)?' · Kursraum':'')])]
 ];
 const input=d.querySelector('input'),out=d.querySelector('section');
 function render(){
  const q=input.value.trim().toLowerCase();out.replaceChildren();
  for(const [title,rows] of files){
   const result=rows.filter(([file,name])=>/^s\d+$/.test(q)?file.toLowerCase()===q:(file+' '+name+' '+title).toLowerCase().includes(q));
   if(!result.length)continue;
   const h=document.createElement('h3');h.textContent=title;out.append(h);
   for(const [file,name] of result){
    const row=document.createElement('div');row.className='dr';
    row.innerHTML='<b>'+name+'</b><a href="'+file+'.pdf" target="_blank" rel="noopener">Öffnen</a><a download href="'+file+'.pdf">Herunterladen</a>';
    if(file==='Anleitung-3D')row.innerHTML='<b>'+name+'</b><button type="button" data-cf-film>Abspielen</button><a download href="Anleitung-3D.mp4">Herunterladen</a>';
    if(['Trailer','Produktfilm'].includes(file))row.innerHTML='<b>'+name+'</b><button type="button" data-film="'+file.toLowerCase()+'">Abspielen</button><a download href="'+file+'.mp4?navolta=6">Herunterladen</a>';
    if(instKeys.includes(file)){const go=document.createElement('button');go.textContent='Im Plan messen';go.onclick=()=>{d.close();openPlan(file);if(!routes[file].active)wayEl('wayStart').click()};row.append(go);row.querySelector('[download]').download=names[file]+'.pdf'}
    for(const a of row.querySelectorAll('a'))a.setAttribute('aria-label',name+' '+a.textContent);
    out.append(row)
   }
  }
  if(!out.children.length)out.innerHTML='<p style="padding:16px">Keine Datei gefunden.</p>';
  d.scrollTop=0
 }
 input.oninput=render;
 btn.onclick=()=>{side.classList.remove('show');input.value='';render();d.showModal();d.scrollTop=0};
 d.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{d.close();modelFrame.src=b.dataset.mode+'.html?plan=1#'+(b.dataset.room||'kursraum');modelBox.showModal()});
 if(location.hash==='#unterlagen')btn.click()
})();

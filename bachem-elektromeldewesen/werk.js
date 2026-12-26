const col8=n=>n>26?col8(Math.floor((n-1)/26))+col8((n-1)%26+1):String.fromCharCode(64+n)
const typ8=()=>k===11?d.Dokumenttyp:''
const tab8=()=>k===11?(!typ8()?-1:typ8()==='Kontrollbericht'?20:register.findIndex(r=>r[3]===typ8())):[1,2,3,4,7,6,5,5,5,20,25][k]
const floorKeys=Array.from({length:18},(_,y)=>Array.from({length:y<7?22:21},(_,x)=>col8(3+x*2)+(40+y)))
const motKeys=[11,12,13,14,17,18,19,20,21],captions=['Schirmanschluss Frequenzumformer','Schirmanschluss Motor','Anschlussbrett Motor','PA Anschluss Motor']
const terminal8=()=>[9,10,11,12,22,24].includes(tab8())
const ik8=()=>[9,11,12].includes(tab8())
const map8=(i=tab8())=>i===9?['AI31','Spannung','AI32','AI33','R0','RL','AI35']:['13','14','17','18','15','19','21']
const num8=s=>{s=String(s??'').trim().replace(',','.');return /^(?:\d+\.?\d*|\.\d+)$/.test(s)&&isFinite(+s)?+s:NaN}
const fmt8=n=>Number.isFinite(n)?String(+n.toPrecision(7)):''
const rv8=a=>d['Z.'+a]||''
function calc8(side='F'){
 const m=tab8()===9,keys=map8().map(x=>m?x:side+x),raw=keys.slice(0,4).map(rv8)
 const [a,v,l,q]=raw.map(num8),ok=a>0&&v>0&&l>=0&&q>0,r=v/a,w=.0175*l*2/q,i=v/(r+w)
 const valid=ok&&[r,w,i].every(Number.isFinite)&&i>0
 return {keys,raw,valid,active:raw.some(Boolean),out:valid?[r,w,i].map(fmt8):['','','']}
}
function floor8(){
 let a=floorKeys.flat().map(rv8).filter(Boolean).map(num8),n=a.length
 return {n,ok:n>0&&a.every(Number.isFinite),avg:n?fmt8(a.reduce((s,v)=>s+v/n,0)):'',min:fmt8(Math.min(...a)),max:fmt8(Math.max(...a))}
}
function stat8(){
 let a=rows.map(r=>r['Istwert mit Einheit']?.trim()).filter(Boolean),unit=tab8()===26?'Ω':'lx'
 if(!a.length)return ''
 let v=a.map(x=>num8(x.replace(unit==='Ω'?/\s*(Ω|ohm)$/i:/\s*(lx|lux)$/i,'')))
 return v.every(Number.isFinite)?'Min. '+fmt8(Math.min(...v))+' · Ø '+fmt8(v.reduce((a,b)=>a+b/v.length,0))+' · Max. '+fmt8(Math.max(...v))+' '+unit:'Für die Statistik bitte einheitliche Werte in '+unit+' eingeben.'
}
function check8(){
 let i=tab8()
 if(k===11&&!typ8()||k===10&&!plan())return 'Bitte zuerst den Dokumenttyp oder Prüfplan auswählen.'
 if(i===22&&floorKeys.flat().some(a=>rv8(a).trim().length>8))return 'Bitte Messwerte im Raster auf maximal 8 Zeichen begrenzen.'
 if(i===22&&!floor8().ok)return 'Mindestens einen gültigen Messwert in kΩ eintragen. Leere Felder bleiben unberücksichtigt.'
 if(i===22&&['H35','H36','AO36'].some(a=>rv8(a)&&!(num8(rv8(a))>0)))return 'Raummasse und Rastermass müssen positiv sein.'
 if(ik8()&&(i!==9||calc8().active)&&(!calc8().valid||i!==9&&calc8('N').active&&!calc8('N').valid))return 'Bitte alle vier Eingaben je begonnener Berechnung prüfen. Nur die Länge darf null sein.'
 if(i===10&&!photos8().length)return 'Bitte mindestens ein Motorfoto hinzufügen.'
 if(i===22&&rv8('AH37')&&!/^-?(?:[0-9]+[.,]?[0-9]*|[.,][0-9]+)$/.test(rv8('AH37')))return 'Bitte Raumtemperatur als Zahl eingeben.'
 if(i===9&&[24,25,26,27,28].some(n=>rv8('AI'+n)&&!isFinite(num8(rv8('AI'+n)))))return 'Bitte die Widerstandswerte prüfen.'
 if(i===24&&!ex8.some(([r,n,id])=>rv8((id<32?'L':'K')+r)))return 'Vor der endgültigen Ausgabe mindestens einen geprüften Punkt mit Visum und Datum erfassen.'
 if(i===24&&ex8.some(([r,n,id])=>!!rv8((id<32?'L':'K')+r)!==!!rv8((id<32?'M':'L')+r)))return 'Bitte Visum und Datum je geprüftem Punkt vollständig eintragen.'
 return ''
}
function zinput(a,t='text',hint=''){
 const v=rv8(a),check=t==='checkbox'
 return '<input aria-label="'+esc(hint||a)+'" data-z="'+a+'" '+(t==='num'?'inputmode="decimal" type=text':'type='+t)+' '+(check?(v?'checked':''):'value="'+esc(v)+'"')+'>'
}
function ikPanel(side){
 let c=calc8(side),m=tab8()===9
 return '<h3>'+(m?'Kurzschlussstrom · optional':side==='F'?'Berechnung 1 · links':'Berechnung 2 · rechts, optional')+'</h3><div class=grid>'+(m?'':'<label>Betriebsmittel'+zinput(side==='F'?'C10':'K10')+'</label>')+[(tab8()===12?'Ik Anfang':'Ik Frequenzumformer')+' (A)','Spannung L–PE (V)','Leitungslänge (m)','Kupferquerschnitt (mm²)'].map((t,j)=>'<label>'+t+zinput(c.keys[j],'num',t+' '+side)+'</label>').join('')+'</div><div class=sum8 id=sum'+side+'></div>'
}
function special8(){
 const i=tab8()
 if(i===22)return panel(4,'Bodenableitfähigkeit · kΩ','<div class=grid>'+['Raumbreite (m)','Raumlänge (m)','Raumtemperatur (°C)','Rastermass (m)'].map((t,j)=>'<label>'+t+zinput(['H35','H36','AH37','AO36'][j],'num',t)+'</label>').join('')+field('Art der Kontrolle:Abnahmekontrolle|Periodische Kontrolle')+'</div><p>Messwerte gemäss Raumposition eintragen oder einen Bereich aus Excel einfügen. Leere Zellen zählen nicht. Die Null zählt als Messwert.</p><div class=sum8 id=floorSum></div><div class=scroll8><table class=matrix8><thead><tr><th>kΩ</th>'+floorKeys[0].map((a,j)=>'<th>'+(j+1)+'</th>').join('')+'</tr></thead><tbody>'+floorKeys.map((r,j)=>'<tr><th>'+(j+1)+'</th>'+r.map(a=>'<td>'+zinput(a,'num','Messwert '+a)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>')
 if(ik8())return (i===9?panel(3,'Sichtprüfung und Niederohmmessung',motKeys.map(n=>'<label class=mot8>'+zinput('AL'+n,'checkbox')+esc((n<15?'FU · ':'Motor · ')+motor8[n]+' '+(books[9].v['P'+n]||''))+'</label>').join('')+'<div class=grid>'+[24,25,26,27,28].map(n=>'<label>'+esc(motor8[n])+' (Ω)'+zinput('AI'+n,'num')+'</label>').join('')+'</div>'):'')+panel(2,'Ik-Berechnung · Kupfer','<p>'+(i===12?'Formeln aus dem Gruppenblatt.':'Vergleichsrechnung nach Gruppenblatt. Bei FU Herstellerdaten und Schutzkonzept separat prüfen.')+' Keine automatische Freigabe.</p>'+ikPanel('F')+(i===9?'':ikPanel('N'))+'<small>R₀ = U / Ik · RLeitung = 0,0175 × 2 × Länge / Querschnitt · Ik Ende = U / (R₀ + RLeitung)</small>')
 if(i===24)return panel(3,'Erstprüfung · 103 Prüfpunkte','<p>Nur tatsächlich geprüfte Punkte visieren. Datum und Visum erscheinen in der zugehörigen Zeile des PDF.</p>'+[30,31,32,33].map((id,j)=>'<details class=ex8><summary>'+['Ex d, e, n, t · 1–28','Ex d, e, n, t · 29–53','Ex i · 1–25','Ex p · 1–25'][j]+' <span id="done'+id+'"></span></summary>'+ex8.filter(a=>a[2]===id).map(([r,n])=>'<div class=check><span>'+n+' · '+esc(books[24].v['C'+r])+'</span><label>Visum'+zinput((id<32?'L':'K')+r)+'</label><label>Datum'+zinput((id<32?'M':'L')+r,'date')+'</label></div>').join('')+'</details>').join(''))
 if([26,27].includes(i))return panel(2,'Messwertübersicht · '+(i===26?'Ω':'lx'),'<div id=stat8 class=sum8></div><small>Berechnet aus den Istwerten aller Positionen. Keine automatische Beurteilung.</small>')
 return ''
}
function update8(){
 if($('floorSum')){let f=floor8();$('floorSum').textContent=f.ok?f.n+' Messwerte · Minimum '+f.min+' · Mittelwert '+f.avg+' · Maximum '+f.max+' kΩ':f.n?'Ungültige Eingabe · nur Zahlen ab 0 verwenden':'Noch keine Messwerte'}
 if($('stat8'))$('stat8').textContent=stat8()||'Istwerte unten bei den Positionen eintragen.'
 for(let side of ['F','N'])if($('sum'+side)){let c=calc8(side);$('sum'+side).textContent=c.valid?'Schleife '+c.out[0]+' Ω · Leitung '+c.out[1]+' Ω · Ik Ende '+c.out[2]+' A':c.active?'Werte prüfen oder ergänzen':'Noch keine Eingaben'}
 if($('done30'))for(let id of [30,31,32,33])$('done'+id).textContent=' · '+ex8.filter(([r,n,q])=>id===q&&rv8((id<32?'L':'K')+r)&&rv8((id<32?'M':'L')+r)).length+' visiert'
 for(let el of document.querySelectorAll('[data-z][inputmode=decimal]'))el.classList.toggle('bad',!!el.value&&!isFinite(num8(el.value))&&el.dataset.z!=='AH37')
 if(document.querySelector('.book8')){let values=auto8();document.querySelectorAll('[data-auto]').forEach(e=>e.textContent=values[e.dataset.auto]||'')}
}
function setZ(a,v){if(v)d['Z.'+a]=v;else delete d['Z.'+a]}
document.addEventListener('input',e=>{
 let el=e.target,a=el.dataset.z
 if(a){setZ(a,el.type==='checkbox'?el.checked?'X':'':el.value);document.querySelectorAll('[data-z="'+CSS.escape(a)+'"]').forEach(b=>{if(b!==el){b.value=el.value;b.checked=el.checked}});change();save()}
 if(a||el.dataset.name)update8()
})
document.addEventListener('paste',e=>{
 let el=e.target,txt=e.clipboardData.getData('text/plain');if(!el.closest('.matrix8')||el.closest('.book8')||!/[\n\t]/.test(txt.trimEnd()))return
 e.preventDefault();let y=el.closest('tr').sectionRowIndex,x=el.closest('td').cellIndex-1,data=txt.replace(/\r/g,'').replace(/\n$/,'').split('\n').map(s=>s.split('\t'))
 if(data.some((r,j)=>!floorKeys[y+j]||x+r.length>floorKeys[y+j].length))return alert('Bereich zu gross für das Messraster.')
 if(data.some((r,j)=>r.some((v,h)=>rv8(floorKeys[y+j][x+h])))&&!confirm('Vorhandene Messwerte im Bereich ersetzen?'))return
 data.forEach((r,j)=>r.forEach((v,h)=>{let a=floorKeys[y+j][x+h];setZ(a,v.trim());document.querySelectorAll('[data-z="'+a+'"]').forEach(t=>t.value=v.trim())}));change();save();update8()
})
function auto8(i=tab8()){
 const c=p.c,b=c.Gebäude,r=c.Raum,t=c['Anlage / Apparatur'],s=c['Schema-Nr.'],j=c['Auftrags-Nr. Besteller'],f=c.Installationsfirma,dt=d.Prüfdatum
 let a={}
 if([1,3,5,14,22].includes(i))a={AC2:j,AC3:c['Auftrags-Nr. Installateur'],AC4:c['Laufnummer Netzbetreiber'],I7:[b,r,t].filter(Boolean).join(' / '),E8:b,N8:r,U8:c.Stockwerk,AB8:t,H11:c.Eigentümer,Y11:c.Auftraggeber,H18:f,H19:c.Fachkundiger,Y18:c.Kontrollorgan,Y19:c['Kontrollberechtigte Person'],M10:c.Telefon,AD10:c['Kontakt Auftraggeber'],M17:c['Telefon / E-Mail'],AD17:c['Kontakt Kontrollorgan']}
 if([1,3,5,14,22].includes(i)){
 for(let [v,u,x] of [[c.Adresse,'H14','H15'],[c['Adresse Auftraggeber'],'Y14','Y15'],[c['Adresse Installationsfirma'],'H20','H21'],[c['Adresse Kontrollorgan'],'Y20','Y21']]){let [st,...city]=(v||'').split(',');if(st)a[u]=st;if(city.length)a[x]=city.join(',').trim()}
 if(i===3||i===14){
 let old={...a,AuftragsnummerBesteller:a.AC4,AuftragsnummerKontrollorgan:j,AuftragsnummerInstallateur:a.AC3};a={}
 for(let [target,formula] of Object.entries(books[i].f)){let ref=formula.split('!').pop().split(')')[0];if(old[ref])a[target]=old[ref]}
 }
 }
 if(i===1)Object.assign(a,{C32:d.Installationsbeschrieb,H37:d['Nennspannung (V)'],H38:d['Nennleistung (kVA)'],H39:d['Nennstrom (A)']})
 if(i===4||i===7)Object.assign(a,{BM4:j,BM6:c['Auftrags-Nr. Installateur'],BM8:c['Laufnummer Netzbetreiber'],AC6:b,AE8:t})
 if(i===8||i===13)Object.assign(a,{BE6:c['Auftrags-Nr. Installateur'],AC8:t,...(i===13?{AA6:b}:{})})
 if([4,7,8,13].includes(i))rows.slice(0,18).forEach((r,j)=>{
 const y=j+19,ex=i===8||i===13
 let z=ex?{A:[r.Bezeichnung,r.Beurteilung,r['Istwert mit Einheit']].filter(Boolean).join(' / '),R:c.Stockwerk,BE:dt}:{A:[r['Stromkreis / Abgang'],r.Beurteilung].filter(Boolean).join(' / '),R:c.Stockwerk,U:r['Schutzorgan / In'],W:r['Leitung / Querschnitt'],AZ:r['Riso (MΩ)'],BJ:r['RPE (Ω)'],BM:dt,BF:r['RCD (mA / ms)']?.split('/')[0],BH:r['RCD (mA / ms)']?.split('/')[1]}
 for(let [k,v] of Object.entries(z))if(v)a[k+y]=v
 })
 if(i===22){let g=floor8();Object.assign(a,{AO35:g.ok?g.avg:'',Y35:'',U30:d['Art der Kontrolle']==='Abnahmekontrolle'?'X':'',AI30:d['Art der Kontrolle']==='Periodische Kontrolle'?'X':'',K38:d.Ergebnis==='Ohne festgestellte Mängel'?'X':'',AA38:d.Ergebnis==='Mängel behoben'?'X':'',Y27:d['Messgerät / Seriennummer']})}
 if(i===9||i===10)a={AJ2:j,N4:i===9?b:[t,s].filter(Boolean).join(' / '),...(i===9?{N5:r,N6:t,N7:s,D39:dt}:{})}
 if(i===11||i===12)a={C8:b,C9:t,C11:s,K8:b,K9:t,K11:s,F4:j,N4:j,B34:dt,J34:dt}
 if(i===24)for(let offset of [0,105,170]){let q=offset?'L':'M';Object.assign(a,{['D'+(10+offset)]:b,['D'+(11+offset)]:r,['D'+(13+offset)]:c.Stockwerk,['D'+(15+offset)]:t,[q+(8+offset)]:dt,[q+(9+offset)]:d.Prüfperson,[q+(11+offset)]:s})}
 if(ik8()&&i===tab8())for(let h of i===9?['F']:['F','N']){let z=calc8(h);z.out.forEach((v,j)=>a[z.keys[4+j]]=v)}
 for(let key of Object.keys(a))if(!a[key]&&!(i===22&&['Y35','AO35','AI30','U30','K38','AA38'].includes(key))&&!(ik8()&&/^(AI35|[FN](15|19|21))$/.test(key)))delete a[key]
 return a
}
const custom8=i=>[15,26,27].includes(i)
function grid8(){
 let i=tab8(),b=books[i],m=b.m,skip=new Set(),auto=auto8(),out='<table class=matrix8><colgroup><col style="width:52px">'+b.s.map(n=>'<col style="width:'+Math.max(51,n)+'px">').join('')+'</colgroup><thead><tr><th></th>'+b.s.map((n,j)=>'<th>'+col8(j+1)+'</th>').join('')+'</tr></thead><tbody>'
 for(let y=1;y<=b.h;y++){
 out+='<tr><th>'+y+'</th>'
 for(let x=1;x<=b.w;x++){
 let a=col8(x)+y;if(skip.has(a))continue
 let [w,h]=m[a]||[1,1]
 for(let r=0;r<h;r++)for(let j=0;j<w;j++)if(j||r)skip.add(col8(x+j)+(y+r))
 let t=b.v[a],ctrl=b.b.includes(a),isAuto=a in auto
 let inner=sheetValue8(i,a)||(isAuto?'<span data-auto="'+a+'">'+esc(auto[a])+'</span>':ctrl?zinput(a,'checkbox'):t?esc(t):a in b.f?'<small title="'+esc(b.f[a])+'">ƒx</small>':zinput(a,numberKey8(a,i)?'num':i===24&&ex8.some(([r,n,id])=>a===(id<32?'M':'L')+r)?'date':'text'))
 out+='<td colspan='+w+' rowspan='+h+' title="'+a+'" class="'+(isAuto?'auto8':t?'heading8':'')+'">'+inner+'</td>'
 }
 out+='</tr>'
 }
 return out+'</tbody></table>'
}
function sheetValue8(i,a){
 if(i===10&&['A6','W6','A24','W24'].includes(a))return '<small>Bild unter «Fotodokumentation» erfassen</small>'
 if(i===22&&/^A[ST](4[7-9]|5[0-7])$/.test(a))return '<small>–</small>'
 return ''
}
function show8(){
 let i=tab8()
 if(i<0)return alert('Bitte zuerst den Dokumenttyp wählen.')
 if(custom8(i))return draft8()
 modal('<div class=line><h2>'+esc(register[i][0])+'</h2>'+closeBtn+'</div><p>Weiss ist editierbar. Grün übernimmt Formularwerte. ƒx kennzeichnet Excel-Formeln. Zusätzliche Eingaben erscheinen im PDF als Zellliste, sofern kein Druckfeld zugeordnet ist.</p><div class=actions><button onclick="draft8()">PDF-Entwurf</button><button onclick="xlsx8()">Excel speichern</button><input id=goto8 placeholder="Zelle, z. B. C24" aria-label="Zelle suchen" style="max-width:160px"><button onclick="find8()">Gehe zu</button></div><div class="scroll8 book8">'+grid8()+'</div>')
 $('goto8').onkeydown=e=>{if(e.key==='Enter')find8()}
}
function find8(){let a=$('goto8').value.trim().toUpperCase(),t=$('dlg').querySelector('td[title="'+CSS.escape(a)+'"]');if(!t)return alert('Zelle nicht gefunden. Bei verbundenen Zellen die erste Adresse eingeben.');t.scrollIntoView({block:'center',inline:'center'});t.querySelector('input')?.focus();t.animate([{background:'#ffe385'},{background:'transparent'}],1800)}
function bar8(){
 let i=tab8();if(i<0||k===10&&!plan())return ''
 return panel(0,esc(register[i][0]),'<div class=actions>'+(!custom8(i)?'<button onclick="show8()">Excel-Blatt ausfüllen</button><button onclick="xlsx8()">Excel speichern</button>':'')+'<button class=primary onclick="draft8()">PDF-Entwurf</button></div><small>'+(custom8(i)?'Ergänztes Formular direkt unten ausfüllen.':'Die Arbeitsmappe enthält die Zelleneingaben des aktuellen Blatts. Fotos sind im PDF verfügbar.')+'</small>')+special8()+(k===11?panel(9,'Fotodokumentation','<p>Fotos bleiben lokal in diesem Browser und werden direkt im PDF eingebettet. Die JSON-Sicherung enthält nur die Verweise.</p><div id=photos8></div>'):'')
}
function photos8(o=d){return Array.from({length:12},(_,j)=>j).filter(j=>o['foto'+j])}
function mediaDB8(){
 return new Promise((res,rej)=>{let q=indexedDB.open('bbu-bilder',1);q.onupgradeneeded=()=>q.result.createObjectStore('bilder');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})
}
async function media8(id,val){
 let db=await mediaDB8()
 return new Promise((res,rej)=>{let t=db.transaction('bilder',val===undefined?'readonly':'readwrite'),s=t.objectStore('bilder'),q=val===undefined?s.get(id):val===null?s.delete(id):s.put(val,id);t.oncomplete=()=>{db.close();res(q.result)};t.onabort=()=>{db.close();rej(t.error)}})
}
function photoPanel8(){
 let root=$('photos8');if(!root)return
 let motor=tab8()===10,used=photos8(),slot=Array.from({length:12},(_,i)=>i).find(i=>!used.includes(i)),list8=motor?[0,1,2,3]:used.concat(slot??[])
 root.innerHTML='<div class=gallery8>'+list8.map(i=>'<div class=card8><b>'+esc(motor?captions[i]:'Foto '+(i+1))+'</b>'+(d['foto'+i]?'<img id="img8'+i+'" alt="Foto lokal nicht verfügbar"><label>Beschriftung'+zinput('bild'+i)+'</label><button onclick="remove8('+i+')">Entfernen</button>':'<div class=actions>'+['Kamera','Bild auswählen'].map((t,j)=>'<label class=upload8>'+t+'<input type=file hidden accept="image/*" '+(j?'':'capture=environment')+' onchange="take8(this,'+i+')"></label>').join('')+'</div>')+'</div>').join('')+'</div>'
 for(let i of used){let img=$('img8'+i);media8(d['foto'+i]).then(blob=>{if(img&&blob){img.src=URL.createObjectURL(blob);img.onload=()=>URL.revokeObjectURL(img.src)}}).catch(()=>{})}
}
async function take8(input,i){
 let file=input.files[0],o=d;if(!file)return
 try{
 let img=await createImageBitmap(file),c=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
 let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close()
 let jpg=await new Promise(res=>c.toBlob(res,'image/jpeg',.84)),id=crypto.randomUUID()
 if(!jpg)throw Error();await media8(id,jpg)
 if(o!==d||o['foto'+i]){await media8(id,null);return alert('Formular gewechselt. Bitte Foto erneut hinzufügen.')}
 d['foto'+i]=id;change();save();photoPanel8()
 }catch{alert('Bild konnte nicht gespeichert werden. Bitte JPEG oder PNG und lokalen Speicher prüfen.')}input.value=''
}
function remove8(i){if(confirm('Foto aus diesem Stand entfernen?')){delete d['foto'+i];setZ('bild'+i,'');change();save();photoPanel8();clean8()}}
async function clean8(){
 try{if(conflict)return;let db=await mediaDB8(),keep=JSON.stringify(list),q=db.transaction('bilder').objectStore('bilder').getAllKeys();q.onsuccess=()=>{db.close();for(let id of q.result)if(!keep.includes(id)&&!JSON.stringify(list).includes(id))media8(id,null)}}catch{}
}

// Koordinaten aus dem farbcodierten Excel-Druck, in Zehntelpunkt ab linker oberer Ecke.
function pageIds9(){
 if(k===10)return plan()?[24+['Ex d','Ex e','Ex i','Ex t','Ex p'].indexOf(plan())]:[]
 return register[tab8()]?.[1]||[]
}
function rect9(id,a){return cells9[id]?.[a]?.map(v=>v/10)}
function isBox9(i,a){return books[i]?.b.includes(a)||books[i]?.v[a]==='☐'}
function available9(a){
 if(tab8()===9&&a==='A36')return false
 if(tab8()===22&&/^(X36|Y35)$/.test(a))return false
 return pageIds9().some(id=>rect9(id,a))
}
function exRows9(id){
 return Object.keys(cells9[id]).filter(k=>/^E\d+$/.test(k)&&/^[A-Z]\d/.test(books[25].v['A'+k.slice(1)]||'')).sort((a,b)=>+a.slice(1)-b.slice(1))
}
function slots9(){
 const ids=pageIds9(),i=tab8(),slots=[]
 const box=(page,x,y,w,h,title)=>slots.push({page,x,y,w,h,title})
 const strip=(page,x,y,w,h,n)=>{for(let j=0;j<n;j++)box(page,x+(w+5)*j,y,w,h,'Foto '+(slots.length+1))}
 if(i===10)['A6','W6','A24','W24'].forEach((a,j)=>{let [x,y,X,Y]=rect9(11,a);box(0,x+3,y+3,X-x-6,Y-y-6,captions[j])})
 else if(i===25){
 let id=ids[0];if(!id)return []
 let edge=Math.max(...Object.values(cells9[id]).map(r=>r[2]/10))+10
 for(let j=0;j<6;j++)box(0,edge+(j%2)*(828-edge)/2,53+Math.floor(j/2)*164,(828-edge)/2-6,155,'Foto '+(j+1))
 }
 else if(custom8(i))rows.forEach((r,j)=>box(Math.floor(j/9),198,396+(j%9)*19,89,17,'Position '+(j+1)+' · '+(r.Bezeichnung||'Foto')))
 else if(i===24)ids.forEach((id,j)=>{for(let t=0;t<3;t++)box(j,[347,317,401,440][j],91+t*220,[204,234,150,111][j],199,'Seite '+(j+1)+' · Foto '+(t+1))})
 else if(i===22)strip(0,57,741,119,80,4)
 else if(i===20||i===23)for(let j=0;j<4;j++)box(0,319,56+177*j,245,164,'Foto '+(j+1))
 else if(i===21||i===18)for(let j=0;j<2;j++)strip(0,53,(i===21?264:532)+j*(i===21?259:132),230,i===21?246:120,2)
 else if(i===11||i===12)for(let j=0;j<2;j++)box(0,247+j*407,393,140,69,'Berechnung '+(j+1))
 else if(i===16)for(let j=0;j<3;j++)box(0,983,90+219*j,180,208,'Foto '+(j+1))
 else if(i===14)strip(0,55,759,145,58,3)
 else if(i===17)strip(0,356,796,94,42,2)
 else if(i===9)strip(0,369,781,89,54,2)
 else if(i===8||i===13){
 let x=165
 for(let j=0;j<3;j++)box(0,x+72*j,3,69,64,'Foto '+(j+1))
 }
 else if(i===19)strip(0,532,568,91,25,3)
 return slots
}
function syncPhotos9(){
 let root=$('photos8');if(!root)return
 let used=photos8(),slots=slots9(),list9=[...new Set([...slots.keys(),...used])]
 if(!list9.length){root.textContent='Auf dieser Seite gibt es keine freie Bildfläche.';return}
 let ex=k===10,points=ex?exRows9(pageIds9()[0]):[]
 root.innerHTML='<div class=gallery8>'+list9.map(i=>{
 let title=slots[i]?.title||'Kein freies Bildfeld · Foto '+(i+1)
 let picker=ex?'<label>Prüfpunkt<select data-z="punkt'+i+'"><option value="">Auswählen</option>'+points.map(a=>'<option value="'+a+'" '+(rv8('punkt'+i)===a?'selected':'')+'>'+esc(books[25].v['A'+a.slice(1)]+' · '+books[25].v['B'+a.slice(1)])+'</option>').join('')+'</select></label>':''
 return '<div class=card8><b>'+esc(title)+'</b>'+(d['foto'+i]?'<img id="img8'+i+'" alt="Foto lokal nicht verfügbar">'+picker+'<label>Beschriftung'+zinput('bild'+i)+'</label><button onclick="remove8('+i+')">Entfernen</button>':'<div class=actions>'+['Kamera','Bild auswählen'].map((t,j)=>'<label class=upload8>'+t+'<input type=file hidden accept="image/*" '+(j?'':'capture=environment')+' onchange="take8(this,'+i+')"></label>').join('')+'</div>')+'</div>'
 }).join('')+'</div>'
 for(let i of used){let img=$('img8'+i);media8(d['foto'+i]).then(blob=>{if(img&&blob){img.src=URL.createObjectURL(blob);img.onload=()=>URL.revokeObjectURL(img.src)}}).catch(()=>{})}
}
function text9(page,font,box,value,limit=9,align='left',key='Text'){
 if(!value)return
 if(!box)throw Error('Fehlendes Druckfeld - '+key)
 let [x,y,X,Y]=box,w=X-x,h=Y-y,pad=Math.min(1.8,w*.07),s=String(value).replace(/^(\d{4})-(\d\d)-(\d\d)$/,'$3.$2.$1').replace(/Ω/g,'Ohm').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/\s+/g,' ').trim()
 if(!s)return
 let width=(t,z)=>font.widthOfTextAtSize(t,z),z=Math.min(limit,h*.73),min=Math.min(4,z),a
 try{font.encodeText(s)}catch{throw Error(key+' enthält ein nicht darstellbares Zeichen.')}
 for(;;){
 a=[];let row=''
 for(let t of s.split(' ')){
 let r=row?row+' '+t:t
 if(width(r,z)>w-2*pad&&row){a.push(row);row=t}else row=r
 }
 if(a.length*z*1.14+z<=h&&width(row,z)<=w-2*pad&&a.every(t=>width(t,z)<=w-2*pad)){a.push(row);break}
 if(z<=min){overflowNotes.push(key+' · '+s);return}
 z=Math.max(min,z-.25)
 }
 let baseline=y+(h-(a.length-1)*z*1.14)/2+z*.33
 a.forEach((r,n)=>page.drawText(r,{x:align==='center'?x+(w-width(r,z))/2:x+pad,y:page.getHeight()-baseline-n*z*1.14,font,size:z}))
}
async function placeImages9(out,font){
 const slots=slots9(),pages=out.getPages(),i=tab8()
 for(let n of photos8()){
 let slot=slots[n]
 if(!slot||!pages[slot.page])throw Error('Für Foto '+(n+1)+' fehlt ein Bildfeld. Bitte Position ergänzen oder Foto entfernen.')
 let {x,y,w,h}=slot,page=pages[slot.page],title=rv8('bild'+n)
 let blob=await media8(d['foto'+n]);if(!blob)throw Error('Foto '+(n+1)+' ist auf diesem Gerät nicht vorhanden. Bitte neu auswählen.')
 let img=await out.embedJpg(await blob.arrayBuffer())
 if(i===25){
 let a=rv8('punkt'+n),id=pageIds9()[0]
 if(!exRows9(id).includes(a))throw Error('Bitte bei Foto '+(n+1)+' den Prüfpunkt wählen.')
 let refs=photos8().filter(j=>rv8('punkt'+j)===a)
 if(n===refs[0])text9(page,font,rect9(id,a),[rv8(a),refs.map(j=>'F'+(j+1)).join(', ')].filter(Boolean).join(' '),6,'center',a)
 title='F'+(n+1)+' · '+books[25].v['A'+a.slice(1)]+' '+title
 }
 let side=custom8(i),caption=side?[title,rows[n]?.['Referenz / Foto']].filter(Boolean).join(' · '):title
 let footer=caption&&!side?Math.min(15,h*.28):0
 let size=img.scaleToFit(side&&caption?30:w,h-footer)
 page.drawImage(img,{x:x+((side&&caption?30:w)-size.width)/2,y:page.getHeight()-y-(h-footer+size.height)/2,...size})
 if(caption)text9(page,font,side?[x+31,y,x+w,y+h]:[x,y+h-footer,x+w,y+h],caption,side?6:8,'center','Bildbeschriftung '+(n+1))
 }
}
function fields9(page,id,font,placed,used){
 let i=tab8(),raw=zfields8(),auto=auto8()
 
 for(let [key,val] of Object.entries(raw)){
 let box=rect9(id,key);if(!box||used.has(key))continue
 if(auto[key]&&auto[key]!==val){throw Error('Zelle '+key+' enthält bereits einen Formularwert. Bitte den abweichenden Zellwert vor dem Export bereinigen.')}
 if(k===10&&photos8().some(n=>rv8('punkt'+n)===key)){used.add(key);continue}
 let [x,y,X,Y]=box
 if(photos8().some(n=>{let b=slots9()[n];return b&&pageIds9()[b.page]===id&&Math.min(X,b.x+b.w)-Math.max(x,b.x)>1&&Math.min(Y,b.y+b.h)-Math.max(y,b.y)>1}))throw Error('Im Feld '+key+' befindet sich ein Foto. Bitte Eintrag oder Bild verschieben.')
 if(isBox9(i,key)){
 let center=checkPoints[id]?.[key]||[(x+X)/2,(y+Y)/2]
 if(!placed.some(r=>r[0]<=center[0]&&r[2]>=center[0]&&r[1]<=center[1]&&r[3]>=center[1]))for(let sign of [-1,1])page.drawLine({start:{x:center[0]-2,y:page.getHeight()-center[1]-2*sign},end:{x:center[0]+2,y:page.getHeight()-center[1]+2*sign},thickness:.85})
 }else{
 let overlaps=placed.filter(([u,v,U,V])=>Math.min(X,U)-Math.max(x,u)>.5&&Math.min(Y,V)-Math.max(y,v)>.6)
 if(overlaps.some(b=>b[4]===val)){used.add(key);continue}
 let start=Math.max(x,...overlaps.map(b=>b[2]+1))
 if(start>=X-2)throw Error('Zelle '+key+' ist bereits durch Formulardaten belegt. Bitte die doppelte Eingabe entfernen.')
 text9(page,font,[start,y,X,Y],val,9,'left',key)
 }
 used.add(key)
 }
}
function info9(obj,keys){return keys.split(';').filter(t=>obj[t]).map(t=>t+' '+String(obj[t]).replace(/^(\d{4})-(\d\d)-(\d\d)$/,'$3.$2.$1')).join(' · ')}
function print9(page,id,font,put,cross,used,j){
 let cell=(a,v,b=a)=>{if(v){let box=rect9(id,b);if(!box)throw Error('Druckfeld fehlt für '+b);text9(page,font,box,v,9,'center',a);used.add(a)}}
 let note=(box,v,size=8)=>text9(page,font,box,v,size,'left','Bemerkungen')
 let info=info9(d,'Prüfnummer;Prüfdatum;Prüfperson;Messgerät / Seriennummer;Prüfumfang;Ergebnis')
 if(id===10){
 put(94,771,56,d.Prüfdatum,8);put(307,733,101,p.c.Installationsfirma,8);put(448,733,104,p.c.Kontrollorgan,8);put(274,751,135,d.Prüfperson,8)
 info=info9(d,'Prüfnummer;Messgerät / Seriennummer;Prüfumfang;Ergebnis')
 }
 if(id===22){
 info=info9(d,'Prüfperson;Prüfumfang;Ergebnis')
 let g=floor8()
 for(let a of floorKeys.flat())cell(a,rv8(a))
 cell('H35',rv8('H35'),'Y35');cell('H36',rv8('H36'),'X36')
 for(let a of ['AH37','AO36'])cell(a,rv8(a))
 if(g.ok){cell('AO35',g.avg);note([55,699,565,712],g.n+' Messwerte · Minimum '+g.min+' · Maximum '+g.max+' kOhm')}
 if(d['Art der Kontrolle'])cross(d['Art der Kontrolle']==='Abnahmekontrolle'?288:462,356,2.2)
 }
 if(id===10||id===12||id===13)for(let off of id===10?[0]:[0,407]){
 let a=calc8(off?'N':'F')
 if(id!==10){used.add(off?'K10':'C10');put(283+off,476,109,p.c.Installationsfirma,8);put(283+off,535,109,d.Prüfperson,8);put(65+off,535,119,d.Prüfdatum,8)}
 if(!a.active)continue
 a.keys.forEach((key,n)=>{if(/\d/.test(key)&&!['R0','RL'].includes(key))cell(key,[...a.raw,...a.out][n])})
 if(id===10&&rv8('A36'))throw Error('A36 ist für die Vergleichsrechnung reserviert. Bitte den alten Eintrag löschen.')
 if(id===10)note(rect9(id,'A36'),'Vergleichsrechnung · U = '+a.raw[1]+' V'+(a.valid?' · R0 = '+a.out[0]+' Ohm · RL = '+a.out[1]+' Ohm':'')+' · FU separat prüfen',7)
 else{
 put(24+off,372,368,(id===12?'Vergleich nach Gruppenblatt · FU separat prüfen':'Berechnung gemäss Gruppenblatt')+' · Kupfer',8)
 put(24+off,387,365,'R0 = U / Ik      RL = 0,0175 × 2 × L / S      Ik Ende = U / (R0 + RL)',8)
 }
 }
 if(id===35||id===36)put(71,690,472,stat8(),7)
 if(id===4)note([68,805,535,833],[info9(d,'Netzdaten;Beurteilung / Datenblatt'),info9(rows[j],'Phasen / Spannung;Betriebsart;Leistung (kW);Kapazität (kWh);Weitere Gerätedaten;Oberschwingungen / Flicker')].filter(Boolean).join(' · '))
 if(id===6)note([69,821,366,839],info9(d,'Prüfnummer;Messgerät / Seriennummer;Sicherheitsberater;Massnahmen;Nachkontrolle;Datum der Übergabe;Nachweise / Unterschriften'),7)
 if([5,8].includes(id))note([40,556,792,581],info9(d,'Prüfnummer;Prüfumfang;Ergebnis'))
 if(id===7)note([65,793,530,830],info9(d,'Prüfnummer;Prüfumfang;Ergebnis'))
 if(id===20&&k===9)note([57,809,450,830],info9(d,'Bericht-Nr.'))
 if(k===10){
 let values=[info9(d,'Betriebsmittel;Kennzeichnung;Messgerät / Seriennummer;Prüfumfang;Ergebnis'),...rows.map(r=>info9(r,measure.replace('*','')))].filter(Boolean)
 note([37,560,812,592],values.join(' / '))
 }
 if(k===11&&id<34&&id!==31){
 let box={9:[38,574,775,593],10:[57,783,359,837],11:[57,780,550,836],12:[23,560,813,586],13:[23,560,813,586],14:[38,574,807,593],15:[52,820,529,840],16:[217,807,974,836],17:[57,800,350,837],18:[52,794,530,835],19:[15,564,527,593],20:[57,804,544,837],21:[57,207,525,255],22:[55,713,566,738],23:[37,804,542,836],30:[53,796,542,833],32:[53,796,542,833],33:[53,796,542,833]}[id]
 if(box)note(box,[info,...(terminal8()?rows.map(r=>Object.values(r).filter(Boolean).join(' / ')):[])].filter(Boolean).join(' · '),7.5)
 }
}

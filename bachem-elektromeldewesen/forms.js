const exPositions=[[67.43, 3.8, [97.99, 103.24, 108.49, 115.29, 122.08, 127.33, 136.08, 144.84, 155.56, 169.77, 182.04, 190.8, 199.55, 211.81, 220.57, 227.37, 239.41, 248.16, 267.64, 278.35, 285.15, 297.19, 302.44, 309.24, 317.58, 325.92, 340.14, 354.37, 364.67, 376.93, 387.24, 395.58, 405.88, 416.19, 429.78, 440.08, 448.84, 455.63, 462.43, 469.23, 477.57, 485.91, 494.26, 509.8, 518.56]], [52.59, 4.1, [84.92, 90.47, 96.02, 103.2, 110.39, 115.94, 125.19, 134.45, 145.78, 157.1, 166.35, 175.61, 181.16, 186.71, 192.26, 197.81, 204.99, 217.72, 223.27, 232.52, 253.11, 264.44, 271.62, 284.36, 289.9, 297.09, 305.91, 320.94, 335.98, 346.87, 359.83, 370.73, 379.55, 388.37, 402.74, 413.62, 422.88, 430.07, 437.25, 444.44, 453.26, 462.08, 470.9, 485.27, 501.7, 510.96, 516.51]], [59.3, 5.7, [107.04, 119.44, 131.84, 144.23, 154.33, 164.43, 176.82, 186.92, 197.02, 218.14, 236.98, 258.72, 280.46, 288.26, 296.06, 306.15, 326.35, 338.74, 348.84, 358.94, 371.33, 389.55, 407.77, 417.87, 425.67, 438.67, 453.98, 466.38, 478.78, 501.87, 514.89]], [54.86, 4.6, [91.51, 97.8, 104.1, 112.26, 122.27, 130.43, 136.72, 147.22, 157.74, 170.59, 183.45, 193.95, 204.47, 210.76, 218.92, 227.07, 233.37, 241.53, 251.54, 259.7, 267.85, 282.3, 288.6, 299.1, 322.47, 335.33, 343.49, 357.94, 364.24, 372.39, 382.41, 399.47, 416.54, 428.9, 441.27, 451.28, 467.59, 479.95, 500.96, 511.47, 517.77]], [66.46, 7.5, [125.83, 136.03, 149.23, 162.44, 172.63, 189.65, 206.65, 216.85, 237.24, 250.45, 278.09, 305.71, 321.92, 338.13, 354.34, 370.55, 383.76, 393.96, 410.98, 434.8, 454.81, 485.03, 502.03]]]
async function originalPDF(){
 const {PDFDocument,StandardFonts}=PDFLib
 const src=await PDFDocument.load(await (await fetch('Formulare.pdf')).arrayBuffer())
 const out=await PDFDocument.create(),font=await out.embedFont(StandardFonts.Helvetica)
 const c=p.c,a=p.d[0],asset=c['Anlage / Apparatur'],building=c.Gebäude,room=c.Raum,floor=c.Stockwerk,job=c['Auftrags-Nr. Besteller'],firm=c.Installationsfirma,ref=c['Schema-Nr.'],loc=[building,room,asset].join(' / ')
 const variantIndex=doc[3].split(';')[0].split(':')[1]?.split('|').indexOf(d.Dokumenttyp)
 const ids=[[0],[1,2,3],rows.map(()=>4),[],[],[7],[6],[6],[6],[20],[24+['Ex d','Ex e','Ex i','Ex t','Ex p'].indexOf(plan())],[[10],[11],[12],[13],[14],[15],[],[16],[17],[18],[19],[22],[],[],[23],[20]][variantIndex]][k]
 if([3,4].includes(k))for(let j=0;j<rows.length;j+=18)ids.push(k===3?5:8)
 if(!ids?.length)return pdf()
 let page,extra=[],done=new Set(),all=sections()
 function put(x,y,w,t,size=8,count=1,step=13){
 if(!t?.trim())return
 let s=t.trim().replace(/^(\d{4})-(\d\d)-(\d\d)$/,'$3.$2.$1').replace(/Ω/g,'Ohm').replace(/\s+/g,' ')
 try{font.encodeText(s)}catch{throw Error('Nicht darstellbares Zeichen im Feld «'+t.slice(0,35)+'». Bitte Eingabe prüfen.')}
 let width=v=>font.widthOfTextAtSize(v,size)
 for(let j=0;j<count&&s;j++){
 let v=s
 if(j===count-1&&width(v)>w)size=Math.max(size*.76,size*w/width(v))
 while(width(v)>w&&v.length)v=v.slice(0,-1)
 if(v.length<s.length){
 if(j===count-1){extra.push(['Vollständiger Eintrag',t]);v=v.slice(0,-4)+'…'}
 else if(v.lastIndexOf(' ')>0)v=v.slice(0,v.lastIndexOf(' '))
 }
 page.drawText(v,{x,y:page.getHeight()-y-j*step,size,font})
 s=s.slice(v.length).trimStart()
 }
 }
 function fieldsAt(o,m){for(let [name,[x,y,w,z,l,h]] of Object.entries(m)){put(x,y,w,o[name],z,l,h);done.add(name)}}
 function orders(x,y,w,h){fieldsAt(c,{'Auftrags-Nr. Besteller':[x,y,w],'Auftrags-Nr. Installateur':[x,y+h,w],'Laufnummer Netzbetreiber':[x,y+h*2,w]})}
 function mark(t,x,y){if(t)put(x,y,8,'X',7)}
 function address(t,x,y,w,h){let [street,...city]=(t||'').split(',');put(x,y,w,street);put(x,y+h,w,city.join(', '))}
 const names=['Anlage / Apparatur','Gebäude','Raum','Stockwerk']
 for(let [j,id] of ids.entries()){
 ;[page]=await out.copyPages(src,[id]);out.addPage(page)
 if(id===0||id===6){
 let si=id===6,u=si?1:0
 orders(457-10*u,34+3*u,90,17)
 put(166,129,355,loc,9)
 fieldsAt(c,{'Anlage / Apparatur':[442-10*u,143,104],Gebäude:[106,143,93],Raum:[236,143,39],Stockwerk:[342-8*u,143,38],Eigentümer:[144,177-u,141],Telefon:[221,163-u,67,7],Auftraggeber:[376,177-u,161],'Kontakt Auftraggeber':[444-12*u,163-u,92,7],Installationsfirma:[143,265-3*u,143],Fachkundiger:[156,279+4*u,130],'Telefon / E-Mail':[221,250-u,68,7],Kontrollorgan:[380,265-3*u,155],'Kontakt Kontrollorgan':[444-12*u,250-u,90,7],'Installateur-Nr.':[140,320+6*u,145],'Kontrollorgan-Nr.':[388-7*u,320+6*u,31,7]})
 put(405,279+4*u,131,d['Kontrollberechtigte Person']||c['Kontrollberechtigte Person'])
 address(c.Adresse,141,218,101,14-u);address(c['Adresse Auftraggeber'],380,218,96,14-u)
 address(c['Adresse Installationsfirma'],141,293+3*u,87,13);address(c['Adresse Kontrollorgan'],380,293+3*u,90,13)
 ;['Adresse','Adresse Auftraggeber','Adresse Installationsfirma','Adresse Kontrollorgan','Kontrollberechtigte Person'].forEach(t=>done.add(t))
 const type=a.Installationsart,system=d.Schutzsystem||a.Schutzsystem
 ;['Neuanlage','Erweiterung / Änderung','Demontage','Periodische Kontrolle'].forEach((t,i)=>mark(t===type,[81,139,254,316][i]-i*2*u,401))
 ;['TN-S','TN-C','TN-C-S','TT','IT','Schema III'].forEach((t,i)=>mark(t===system,[81,124,168,225,273,316][i]-i*2*u,438-4*u))
 done.add('Installationsart');if(system!=='Andere')done.add('Schutzsystem')
 put(71,470-3*u,456,[a.Installationsbeschrieb,si&&d.Prüfumfang,si&&d['MSRE-Schema']].filter(Boolean).join(' / '),8.5,3,13.3)
 ;['Installationsbeschrieb','Prüfumfang','MSRE-Schema'].forEach(t=>done.add(t))
 if(!si){
 fieldsAt(d,{'Nennspannung (V)':[150,525,40],'Nennleistung (kVA)':[150,539,40],'Nennstrom (A)':[150,555,40],'Visum / Auflagen':[151,723,380,8,2],'Eingangsdatum':[204,772,90],Dokumentdatum:[70,686,47,7]})
 put(152,573,390,[d['Raumart / Ex-Zone'],d['Stoffgruppe / Temperaturklasse']].filter(Boolean).join(' / '),8,2)
 done.add('Raumart / Ex-Zone');done.add('Stoffgruppe / Temperaturklasse')
 put(136,686,250,c.Sachbearbeitung);done.add('Sachbearbeitung')
 ;['Bewilligt','Abgelehnt','Mit Vorbehalt'].forEach((t,i)=>mark(d['Entscheid EW']===t,[287,345,417][i],709))
 }else{
 let control=k===6?'Schlusskontrolle':k===8?'Abnahmekontrolle':d.Kontrollart
 mark(control==='Schlusskontrolle',196,512);mark(control==='Technische Kontrolle',309,512);mark(control==='Periodische Kontrolle',79,526)
 ;['1 Jahr','3 Jahre','5 Jahre','10 Jahre','20 Jahre'].forEach((t,i)=>mark(t===d.Kontrollperiode,309+i*44,526))
 if(['Technische Kontrolle','Periodische Kontrolle'].includes(control)){
 mark(d.Ergebnis==='Ohne festgestellte Mängel',196,546);mark(d.Ergebnis==='Mängel behoben',420,546)}
 put(control==='Schlusskontrolle'?70:320,710,38,d.Prüfdatum,7)
 }
 }
 if(id>=1&&id<=3){
 if(id===1){
 fieldsAt(d,{'Netzbetreiber':[135,84,155,5],'VNB Objekt-Nr.':[135,92,155,5],'VNB TAG-Nr.':[135,99,155,5],Parzelle:[236,164,77,5],'Zähler-Nr.':[93,171,78,5],'Hausanschluss (HAK)':[235,171,78,5],'Max. Einspeisung (kW)':[473,400,46,5]})
 put(93,122,170,c.Eigentümer,5);put(93,129,120,c.Adresse,5);put(93,135,76,c.Telefon,5)
 put(93,150,135,c.Adresse?.split(',')[0],5);put(78,157,70,c.Adresse?.split(',')[1],5);put(360,149,168,loc,5);put(93,185,220,firm,5);put(93,192,135,c['Adresse Installationsfirma'],5);put(93,199,76,c['Telefon / E-Mail'],5);put(93,206,195,c.Sachbearbeitung,5)
 }else{
 put(54,77,215,firm,5);put(98,90,91,loc,5);put(92,98,137,c.Adresse,5)
 ;[d['VNB Objekt-Nr.'],d['VNB TAG-Nr.'],d.Netzbetreiber].forEach((v,i)=>put(401,77+i*7,137,v,5))
 }
 if(id===3)put(54,123,480,[loc,d['Bemerkungen zum Anschluss']].filter(Boolean).join(' / '),6,6,7)
 let counts=[0,0,0,0,0]
 for(let r of rows){
 const t=r.Geräteart||'',g=/speicher|batterie/i.test(t)?3:/lade|wallbox/i.test(t)?4:/pv|solar|photovoltaik|erzeug/i.test(t)?1:/wärme|heiz|kälte|^wp$/i.test(t)?0:2
 if(id!==(g<2?1:2))continue
 let h=counts[g]++
 if(h>3)continue
 let y=[266,358,155,254,389][g]+h*7
 put(52,y,57,t,4.6);put(113,y,37,r.Hersteller,4.6);put(154,y,g===3?58:37,r.Typ,4.6)
 if(g===0||g===1||g===4)put([339,297,0,0,379][g],y,g===1?18:18,r.Anzahl,4.5)
 if(g===2)put(257,y,37,r['Leistung (kW)'],4.6)
 if(g===3)put(523,y,17,r['Kapazität (kWh)'],4.4)
 }
 }
 if(id===4){
 orders(437,45,90,15);put(157,184,365,loc);put(100,199,95,building);put(231,199,52,room);put(334,199,41,floor);put(424,199,102,asset)
 put(115,224,165,c.Eigentümer);put(205,212,76,c.Telefon,7);put(351,224,165,c.Auftraggeber);put(136,275,145,firm)
 fieldsAt(rows[j],{'Geräteart':[156,351,128],Hersteller:[354,275,168],Typ:[346,351,174],Anzahl:[346,420,25],'Anlaufstrom (A)':[346,403,26],'Nennstrom (A)':[346,391,26],'Scheinleistung (kVA)':[436,391,31],'Anläufe pro Stunde':[156,438,28]})
 put(157,364,126,d.Betriebsweise)
 }
 if(id===5||id===8){
 orders(730,72,98,19);put(361,91,154,building);put(382,110,135,asset)
 put(60,178,130,ref,7);put(2,191,189,room);put(351,496,165,c.Fachkundiger);put(619,496,163,c['Kontrollberechtigte Person'])
 rows.slice(j*18,j*18+18).forEach((r,i)=>{
 let y=215+i*12.45
 put(2,y,190,r['Stromkreis / Abgang'],7);put(196,y,25,floor,6);put(224,y,42,r['Schutzorgan / In'],6);put(270,y,46,r['Leitung / Querschnitt'],6);put(321,y,25,a['Nennspannung (V)'],6)
 put(592,y,15,r['Riso (MΩ)'],6);put(689,y,21,r['RPE (Ω)'],6)
 let rcd=r['RCD (mA / ms)']?.split('/')
 if(rcd?.length===2){put(650,y,15,rcd[0],6);put(670,y,15,rcd[1],6)}
 put(730,y,39,d.Prüfdatum,6)
 })
 }
 if(id===7){
 orders(436,54,95,17);put(377,655,153,d.Prüfperson);put(377,672,152,d.Prüfdatum);put(66,643,212,d['Messgerät / Seriennummer']);put(66,723,460,loc)
 checks.Checkliste.forEach((t,i)=>{
 let x=i%2?309:66,y=176+Math.floor(i/2)*13.41
 if(i>=36){x=i%2?337:66;y=442+Math.floor((i-36)/2)*13.4}
 if(i===49){x=66;y=536}
 if(!isHeading(t))put(x,y,24,d['Checkliste'+i],6.5)
 })
 }
 if(id===20){
 put(246,47,53,job,5);put(58,72,83,c.Eigentümer,5);put(146,72,71,c.Adresse?.split(',')[0],5);put(224,72,74,c.Adresse?.split(',')[1],5)
 put(58,88,83,asset,5);put(58,105,82,building,5);put(146,105,73,room,5);put(223,105,76,asset,5)
 put(58,701,84,d['Kontrollorgan / Kontakt']||c.Kontrollorgan,5);put(246,703,53,d.Kontrolldatum||d.Prüfdatum,5)
 if(k===9){
 const groups=[0,0,0]
 for(let r of rows){
 let g=['1','2','3'].indexOf(r.Priorität?.charAt(0)),i=groups[g]++
 if(g<0||i>=[1,8,1][g])continue
 let y=[142,187,568][g]+i*30.6
 put(58,y,30,floor,5);put(92,y,50,r['Ort / Betriebsmittel'],5);put(146,y,96,r.Mangel,5,g?4:1,6);put(246,y,25,r['Behoben am'],4.4)
 }
 }
 }
 if(id===10||id===11){
 put(463,69,78,job)
 if(id===10){[building,room,asset,ref].forEach((v,i)=>put(215,92+i*19.5,335,v,10))}
 else put(216,92,330,[asset,ref].filter(Boolean).join(' / '),10)
 }
 if(id===12||id===13){
 for(let off of [0,407]){
 put(306+off,61,86,job)
 ;[building,asset,rows[off?1:0]?.Bezeichnung,ref].forEach((v,i)=>put(117+off,153+i*14.5,274,v,9))
 }}
 if(id===14){orders(668,76,144,20);put(335,96,160,building);put(357,116,140,asset);put(3,190,202,ref);put(3,202,202,room)}
 if(id===15){orders(446,94,77,13.5);put(145,183,369,loc);put(81,197,97,building);put(214,197,52,room);put(314,197,42,floor);put(424,197,94,asset)}
 if(id===16){page.drawRectangle({x:919,y:page.getHeight()-115,width:16,height:16,color:PDFLib.rgb(1,1,1)});put(885,110,84,job);put(478,207,480,asset)}
 if(id===17){put(453,65,91,job);put(101,128,188,c.Auftraggeber);put(363,128,168,firm);put(340,193,188,asset);address(c['Adresse Installationsfirma'],361,143,169,14)}
 if(id===18){put(60,259,193,ref);put(271,259,193,asset)}
 if(id===19){orders(737,50,86,21);put(321,70,175,building)}
 if(id===22){
 orders(378,30,74,14);put(143,107,302,loc);put(94,119,78,building,6);put(201,119,31,room,6);put(284,119,31,floor,6);put(367,119,81,asset,6)
 put(119,146,122,c.Eigentümer,7);put(319,146,130,c.Auftraggeber,7);address(c.Adresse,121,179,84,11)
 }
 if(id===23){
 put(86,93,26,building,5);put(86,100,26,room,5);put(86,115,26,floor,5);put(86,130,26,asset,5);put(255,100,34,ref,5);put(255,85,34,c.Sachbearbeitung,5);put(255,78,34,d.Prüfdatum,5)
 }
 if(id>=24){
 let [y,z,ys]=exPositions[id-24],scale=[1,1.05,1.48,1.2,1.94][id-24],pos=v=>36+(v-36)*scale
 put(pos(66),y,97*scale,d.Prüfnummer,z);put(pos(66),y+7.6*scale,97*scale,d.Prüfperson,z);put(pos(66),y+13*scale,97*scale,c.Kontrollorgan,z)
 put(pos(186),y,51*scale,d.Prüfdatum,z);put(pos(186),y+7.5*scale,51*scale,room+' / '+asset,z)
 put(pos(272),y,23*scale,building,z);put(pos(272),y+7.5*scale,22*scale,d['Zone Gas / Staub'],z)
 let m=0;checks[plan()].forEach((t,i)=>{if(!isHeading(t)){let y=ys[m++];put(pos(167),y,16*scale,d[plan()+i],z*.94);put(pos(187),y,49*scale,d[plan()+i+' Notiz'],z*.94)}})
 }
 }
 
 let rest=all.map(([title,items])=>[title,items.filter(([name,v])=>(title.startsWith('Verbraucher ')||!done.has(name))&&!(name==='Status'&&v==='Entwurf'))]).filter(x=>x[1].length)
 if(extra.length)rest.push(['Längere Eingaben',extra])
 if(rest.length){
 const annex=await PDFDocument.load(pdf(rest))
 for(let q of await out.copyPages(annex,annex.getPageIndices()))out.addPage(q)
 }
 out.setTitle(subject());return out.save()
}

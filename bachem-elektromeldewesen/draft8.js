let engine8,render8=0
async function viewer8(){
 for(let t of [Map,WeakMap]){t.prototype.getOrInsertComputed??=function(k,f){if(!this.has(k))this.set(k,f(k));return this.get(k)};t.prototype.getOrInsert??=function(k,v){if(!this.has(k))this.set(k,v);return this.get(k)}};
 const compat='for(let t of [Map,WeakMap]){t.prototype.getOrInsertComputed??=function(k,f){if(!this.has(k))this.set(k,f(k));return this.get(k)};t.prototype.getOrInsert??=function(k,v){if(!this.has(k))this.set(k,v);return this.get(k)}};Uint8Array.prototype.toHex??=function(){return Array.from(this,v=>v.toString(16).padStart(2,"0")).join("")};Uint8Array.fromBase64??=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));'
 Uint8Array.prototype.toBase64??=function(){return b64(this)}
 Uint8Array.fromBase64??=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 let lib=await import('./reader.mjs')
 let parts=await Promise.all(['00','01'].map(async q=>{let r=await fetch('render-part-'+q);if(!r.ok)throw Error();return r.arrayBuffer()}))
 lib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([compat,...parts],{type:'text/javascript'}))
 return lib
}
async function draft8(){
 if(k===11&&!typ8()||k===10&&!plan())return alert(check8())
 let generation=++render8,active=d,warning=check8()
 modal('<h2>PDF-Entwurf</h2><p>Vorschau wird erstellt …</p>'+closeBtn)
 try{
 const data=await originalPDF(true)
 if(generation!==render8||d!==active||!$('dlg').open)return
 let link=URL.createObjectURL(new Blob([data],{type:'application/pdf'})),name=(typ8()||doc[0]).replace(/[^a-zA-ZäöüÄÖÜ0-9_-]+/g,'_')
 $('dlg').innerHTML='<div class=line><h2>PDF-Entwurf · '+esc(typ8()||doc[0])+'</h2>'+closeBtn+'</div><div class=actions><a href="'+link+'" download="BBU_'+name+'_Entwurf.pdf">Entwurf speichern</a><a href="'+link+'" target=_blank>Öffnen</a><button id=minus8>−</button><button id=plus8>＋</button><small id=pages8></small></div><p>'+esc(warning||$('count').textContent)+(overflowNotes.length?' · Gekürzte Texte prüfen.':'')+'</p><div class=canvas8 id=canvas8></div>'
 let root=$('canvas8'),pdf,zoom=100
 $('dlg').addEventListener('close',()=>{pdf?.destroy();setTimeout(()=>URL.revokeObjectURL(link),60000)},{once:true})
 try{
 let lib=await(engine8??=viewer8())
 pdf=await lib.getDocument({data,disableEval:true,isEvalSupported:false,useSystemFonts:true}).promise
 if(!root.isConnected)return
 $('pages8').textContent=pdf.numPages+' Seite'+(pdf.numPages===1?'':'n')
 for(let dir of ['plus','minus'])$(dir+'8').onclick=()=>{zoom=Math.max(100,Math.min(400,zoom+(dir==='plus'?50:-50)));root.style.setProperty('--zoom',zoom+'%')}
 for(let n=1;n<=pdf.numPages&&root.isConnected;n++){
 let page=await pdf.getPage(n),viewport=page.getViewport({scale:Math.min(2.2,1650/page.view[2])}),c=document.createElement('canvas')
 c.width=viewport.width;c.height=viewport.height;root.append(c)
 await page.render({canvasContext:c.getContext('2d'),viewport}).promise
 }
 }catch(e){console.warn(e.message);if(root.isConnected)root.innerHTML='<iframe title="PDF-Entwurf" style="border:0;width:100%;height:60vh" src="'+link+'"></iframe>'}
 }catch(e){if($('dlg').open)modal('<h2>Entwurf prüfen</h2><p>'+esc(e.message)+'</p>'+closeBtn)}
}
function extras8(){
 let i=tab8(),m=new Set()
 if(i===22)m=new Set([...floorKeys.flat(),'H35','H36','AH37','AO36'])
 if(ik8())m=new Set([...(i===9?['AI24','AI25','AI26','AI27','AI28',...motKeys.map(n=>'AL'+n)]:['C10','K10']),...calc8().keys,...calc8('N').keys])
 if(i===24)m=new Set(ex8.flatMap(([r,n,id])=>id<32?['L'+r,'M'+r]:['K'+r,'L'+r]))
 if([4,7,8,13].includes(i))for(let y=19;y<=36;y++)for(let a of columns8(i)[0])m.add(a+y)
 return Object.entries(zfields8()).filter(([a])=>!m.has(a)).map(([a,v])=>{
 let x=a.match(/[A-Z]+/)[0].split('').reduce((n,s)=>n*26+s.charCodeAt(0)-64,0),r=a.match(/\d+/)[0],l=''
 for(let j=x-1;j>=1&&!l;j--)l=books[i]?.v[col8(j)+r]||''
 return [a+(l?' · '+l.slice(0,68):''),v]
 })
}
async function supplement8(out,font){
 let i=tab8(),additional=extras8()
 if(additional.length){
 let aux=await PDFLib.PDFDocument.load(pdf([['Ergänzende Zellen · '+register[i][0],additional]]))
 for(let page of await out.copyPages(aux,aux.getPageIndices()))out.addPage(page)
 }
 if(k!==11)return
 let page
 for(let [j,n] of photos8().entries()){
 let blob=await media8(d['foto'+n]);if(!blob)throw Error('Foto '+(n+1)+' ist lokal nicht verfügbar. Bitte ersetzen oder entfernen.')
 let image=await out.embedJpg(await blob.arrayBuffer()),motor=i===10
 let pos=motor?n:j%4
 if(motor)page=out.getPage(0)
 else if(pos===0){
 page=out.addPage([595,842])
 page.drawText('BACHEM   /   Fotodokumentation',{x:34,y:790,font,size:18,color:PDFLib.rgb(.02,.26,.48)})
 page.drawText((typ8()+'  ·  '+label(p)).slice(0,75),{x:34,y:764,font,size:10})
 }
 let x=motor?61+pos%2*249:34+pos%2*268,y=motor?(pos<2?120:471):103+Math.floor(pos/2)*350,w=motor?241:258,h=motor?(pos<2?302:284):306
 let size=image.scaleToFit(w,h)
 page.drawImage(image,{x:x+(w-size.width)/2,y:page.getHeight()-y-(h+size.height)/2,...size})
 let title=(motor?'':'Foto '+(n+1)+'   ')+rv8('bild'+n),z=8
 if(font.widthOfTextAtSize(title,z)>w)z=Math.max(6,w/font.widthOfTextAtSize(title,1))
 if(font.widthOfTextAtSize(title,z)>w)throw Error('Bitte Beschriftung von Foto '+(n+1)+' kürzen.')
 page.drawText(title,{x,y:page.getHeight()-y-h-12,size:z,font})
 }
}
function print8(page,id,put,cross){
 let i=tab8(),white=(x,y,w,h)=>page.drawRectangle({x,y:page.getHeight()-y-h,width:w,height:h,color:PDFLib.rgb(1,1,1)})
 if([5,8,9,14].includes(id)){
 let [cols,xs]=columns8(i),ex=id===9||id===14,auto=auto8()
 cols.forEach((col,l)=>{for(let n=0;n<18;n++){
 let key=col+(n+19),text=rv8(key)
 if(!text||auto[key])continue
 let y=ex?228+n*13.35:215+n*12.45
 put(xs[l]+1.6,y,xs[l+1]-xs[l]-3.2,text,6)
 }})
 }
 if(id===22){
 white(49,387,531,55);white(53,459,525,245);white(390,0,81,10)
 let a=floor8()
 put(56,401,220,'Messwerte in kOhm',9);put(290,401,270,'Kontrolle: '+(d['Art der Kontrolle']||''),8)
 put(56,416,135,'Breite (m): '+rv8('H35'));put(191,416,124,'Länge (m): '+rv8('H36'));put(319,416,120,'Temperatur (°C): '+rv8('AH37'));put(443,416,115,'Raster (m): '+rv8('AO36'))
 put(56,433,500,a.ok?'Anzahl: '+a.n+'     Minimum: '+a.min+'     Mittelwert: '+a.avg+'     Maximum: '+a.max+' kOhm':'Keine vollständige Auswertung',9)
 if(d['Art der Kontrolle'])cross(d['Art der Kontrolle']==='Abnahmekontrolle'?288:462,356,2.2)
 let x=77,y=463,w=22.3,h=12
 for(let j=0;j<19;j++)for(let l=0;l<23;l++){
 let px=x+l*w-21,py=y+j*h,head=!j||!l,key=floorKeys[j-1]?.[l-1],v=head?String(j||l||''):key?rv8(key):''
 page.drawRectangle({x:px,y:page.getHeight()-py-h,width:w,height:h,borderWidth:.32,borderColor:PDFLib.rgb(.6,.65,.7),color:head||!key?PDFLib.rgb(.9,.94,.97):PDFLib.rgb(1,1,1)})
 if(v){let size=Math.min(7,34/v.length);if(size<3.8)throw Error('Bitte Messwert '+key+' auf maximal 8 Zeichen kürzen.');put(px+1.3,py+8.5,w-2,v,size)}
 }
 put(57,710,505,'Prüfperson: '+(d.Prüfperson||'')+'      Datum: '+(d.Prüfdatum||''),8)
 put(57,753,499,d.Prüfumfang,8,3,12)
 }
 if(id===10){
 for(let [a,[x,y]] of Object.entries(motorPoints))if(rv8(a))cross(x,y)
 for(let n=24;n<=28;n++)put(448,483+(n-24)*19.49,68,rv8('AI'+n),9)
 let a=calc8();[a.raw[0],a.raw[2],a.raw[3],a.out[2]].forEach((v,j)=>put(448,[616,635,655,694][j],68,v,9))
 if(a.valid)put(58,713,476,'Vergleichsrechnung · U = '+a.raw[1]+' V · R0 = '+a.out[0]+' Ohm · RL = '+a.out[1]+' Ohm · FU separat prüfen',7)
 }
 if(id===12||id===13)for(let off of [0,407]){
 let a=calc8(off?'N':'F')
 white(300+off,230,49,10);if(id===13)white(205+off,332,19,12)
 if(!a.active)continue
 ;[a.raw[0],a.raw[1],a.out[0],a.raw[2],a.raw[3],a.out[1],a.out[2]].forEach((v,j)=>put(301+off,[225,239.5,254,284,298,313,342][j],46,v,8))
 put(24+off,372,368,(id===12?'Vergleich nach Gruppenblatt · FU separat prüfen':'Berechnung gemäss Gruppenblatt')+' · Kupfer',8)
 put(24+off,387,365,'R0 = U / Ik      RL = 0,0175 × 2 × L / S      Ik Ende = U / (R0 + RL)',8)
 put(283+off,476,109,p.c.Installationsfirma,8);put(283+off,535,109,d.Prüfperson,8);put(65+off,535,119,d.Prüfdatum,8)
 }
 if(id>=30&&id<=33){
 const [x,y,w]=[[273,301,27],[245,269,23],[296,324,26],[356,390,32]][id-30]
 for(let [r,n,q,v] of ex8)if(id===q){put(x,v,w-2,rv8((q<32?'L':'K')+r),5);put(y,v,w,rv8((q<32?'M':'L')+r),4.6)}
 }
 if(id===35||id===36)put(71,690,472,stat8(),7)
}
const motorPoints={"AL11": [496.1, 222.3], "AL12": [496.1, 241.8], "AL13": [496.1, 261.3], "AL14": [496.1, 280.8], "AL17": [496.1, 339.2], "AL18": [496.1, 358.7], "AL19": [496.1, 378.1], "AL20": [496.1, 397.6], "AL21": [496.1, 417.1]}
function columns8(i){
 if(i===4||i===7)return ['A R U W Y AB AG AK AN AQ AT AW AZ BB BD BF BH BJ BM BQ'.split(' '),[0,195,222.5,268.5,317.2,349.4,398.7,438.2,467.7,499.3,530.3,560,589.4,608.5,628.2,648,667.6,687.4,727.4,772.1,832.6]]
 return ['A R U W Z AE AI AL AO AR AT AV AX AZ BB BE BI'.split(' '),[0,209,238.6,288,322.5,375.3,417.6,449.3,481,512.7,...(i===8?[534,555,576,597,618,661,709,782]:[538,559,580,601,623,666,713,818])]]
}

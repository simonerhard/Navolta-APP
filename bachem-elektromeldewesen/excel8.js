// Preserve all other entries of the original workbook, including drawings.
const to8=new TextEncoder(),from8=new TextDecoder()
function crc8(a){let n=-1;for(let v of a){n^=v;for(let j=0;j<8;j++)n=n&1?(n>>>1)^0xedb88320:n>>>1}return (n^-1)>>>0}
async function excelParts8(i,changes){
 const bytes=new Uint8Array(await (await fetch('Bachem_Original_leer.xlsx')).arrayBuffer()),view=a=>new DataView(a.buffer,a.byteOffset,a.byteLength),v=view(bytes),end=bytes.slice(-22),e=view(end)
 if(e.getUint32(0,true)!==0x06054b50)throw Error('Arbeitsmappe nicht verfügbar.')
 let pos=e.getUint32(16,true),files=[],dirs=[],offset=0
 for(let z=0;z<e.getUint16(10,true);z++){
 let nameLen=v.getUint16(pos+28,true),len=46+nameLen+v.getUint16(pos+30,true)+v.getUint16(pos+32,true),dir=bytes.slice(pos,pos+len),dv=view(dir),name=from8.decode(dir.slice(46,46+nameLen)),start=dv.getUint32(42,true),h=30+v.getUint16(start+26,true)+v.getUint16(start+28,true),head=bytes.slice(start,start+h),payload=bytes.slice(start+h,start+h+dv.getUint32(20,true))
 if(name==='xl/worksheets/sheet'+(i+1)+'.xml'||name==='xl/workbook.xml'||name==='xl/worksheets/sheet1.xml'){
 let txt=dv.getUint16(10,true)===8?await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():from8.decode(payload)
 let xml=new DOMParser().parseFromString(txt,'application/xml'),ns=xml.documentElement.namespaceURI,find=(o,n)=>o.getElementsByTagNameNS(ns,n)[0],create=n=>xml.createElementNS(ns,n)
 if(xml.querySelector('parsererror'))throw Error('Excel-Daten konnten nicht gelesen werden.')
 if(name.endsWith('/workbook.xml'))find(xml,'workbookView').setAttribute('activeTab',i)
 else{
 let current=!name.endsWith('/sheet1.xml')
 if(!current)find(xml,'sheetView')?.removeAttribute('tabSelected')
 else{
 find(xml,'sheetView')?.setAttribute('tabSelected',1)
 let data=find(xml,'sheetData'),order=a=>a.replace(/\d/g,'').split('').reduce((v,s)=>v*26+s.charCodeAt(0)-64,0)
 for(let [a,x] of Object.entries(changes)){
 if(!/^[A-Z]{1,2}\d{1,3}$/.test(a)||x==null)continue
 let row=+a.match(/\d+/)[0],r=data.querySelector('row[r="'+row+'"]')
 if(!r){r=create('row');r.setAttribute('r',row);data.insertBefore(r,[...data.children].find(q=>+q.getAttribute('r')>row)||null)}
 let c=r.querySelector('c[r="'+a+'"]')
 if(!c){c=create('c');c.setAttribute('r',a);r.insertBefore(c,[...r.children].find(q=>order(q.getAttribute('r'))>order(a))||null)}
 let isNum=numberKey8(a,i),isCheck=books[i].b.includes(a),f=find(c,'f')
 if(i===22&&a==='AO35'){
 let fx=create('f');fx.textContent='IFERROR(AVERAGE(C40:AT46,C47:AR57),"")';c.replaceChildren(fx);c.removeAttribute('t');if(x){let v=create('v');v.textContent=x;c.append(v)}continue
 }
 if([11,12].includes(i)&&/^[FN](15|19|21)$/.test(a)){let l=a[0],formula=({'15':l+'14/'+l+'13','19':'0.0175*2*'+l+'17/'+l+'18','21':l+'14/('+l+'15+'+l+'19)'})[a.slice(1)]
 f=f||create('f');c.replaceChildren(f);c.removeAttribute('t');f.textContent='IFERROR(IF(AND(COUNT('+l+'13:'+l+'14,'+l+'17:'+l+'18)=4,'+l+'13>0,'+l+'14>0,'+l+'17>=0,'+l+'18>0),'+formula+',""),"")';find(c,'v')?.remove();if(x){let val=create('v');val.textContent=x;c.append(val)}continue}
 c.replaceChildren();c.removeAttribute('t')
 if(isCheck){c.setAttribute('t','b');let val=create('v');val.textContent=x?'1':'0';c.append(val)}
 else if(x!==''&&isNum&&Number.isFinite(num8(x))){let val=create('v');val.textContent=num8(x);c.append(val)}
 else if(x!==''){c.setAttribute('t','inlineStr');let val=create('is'),t=create('t');t.textContent=x;val.append(t);c.append(val)}
 }
 }}
 payload=to8.encode(new XMLSerializer().serializeToString(xml));let crc=crc8(payload)
 for(let [dv2,off] of [[view(head),0],[dv,2]]){dv2.setUint16(8+off,0,true);dv2.setUint32(14+off,crc,true);dv2.setUint32(18+off,payload.length,true);dv2.setUint32(22+off,payload.length,true)}
 }
 dv.setUint32(42,offset,true);files.push(head,payload);dirs.push(dir);offset+=head.length+payload.length;pos+=len
 }
 e.setUint32(16,offset,true)
 return new Blob([...files,...dirs,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
const floorCell8=new Set(floorKeys.flat())
function numberKey8(a,i){return i===22&&(floorCell8.has(a)||['H35','H36','AO35','AO36','AH37'].includes(a))||i===9&&a.startsWith('AI')||[11,12].includes(i)&&/^[FN](13|14|15|17|18|19|21)$/.test(a)}
function zfields8(){return Object.fromEntries(Object.entries(d).filter(([k,v])=>/^Z\.[A-Z]+\d+$/.test(k)&&v).map(([k,v])=>[k.slice(2),v]))}
async function xlsx8(){
 try{
 let i=tab8(),a={...zfields8(),...auto8()}
 if(i===22){Object.assign(a,{C40:rv8('C40'),AF35:'Durchschnittswert',AF36:'Quadrat entspricht',X36:'',Y35:'',Q35:'Raumbreite (m)',Q36:'Raumlänge (m)'})}
 if(i===12){a.A21=a.I21='Berechneter Kurzschlussstrom'}
 if(i===9){delete a.R0;delete a.RL;delete a.Spannung;if(calc8().active)a.A36='Vergleich Gruppenblatt · U = '+rv8('Spannung')+' V · FU separat prüfen'}
 if(i===11){a.A22=a.I22='Vergleichsrechnung nach Gruppenblatt – FU separat prüfen.'}
 let name='BBU_'+[p.c.Gebäude,p.c['Anlage / Apparatur'],register[i][0]].filter(Boolean).join('_').replace(/[^a-zA-Z0-9äöüÄÖÜ_-]+/g,'_').slice(0,120)+'.xlsx'
 download(await excelParts8(i,a),name)
 }catch(e){alert('Excel-Export fehlgeschlagen. '+e.message)}
}

function download(data,name){let a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function subject(){return ['BBU',doc[1],d.Dokumenttyp||doc[0],d.Prüfplan,p.c.Gebäude&&'Bau '+p.c.Gebäude,p.c.Raum,p.c['Anlage / Apparatur'],p.c['Auftrags-Nr. Besteller'],d.Status].filter(Boolean).join(' – ').replace(/[\r\n]/g,' ')}
function pairs(a,o){return a.split(';').map(fieldName).map(t=>[t,o[t]||'']).filter(x=>x[1].trim()).map(([t,v])=>[t,/^\d{4}-\d\d-\d\d$/.test(v)?v.split('-').reverse().join('.'):v])}
function sections(){
 let all=[['Anlage und Auftrag',pairs(common,p.c)],['Beteiligte',pairs(contacts,p.c)]]
 if(k!==0&&k!==1){let a=pairs(ia,p.d[0]).filter(([t])=>!d[t]);if(a.length)all.push(['Angaben aus der Installationsanzeige',a])}
 all.push([doc[0],pairs(doc[3],d)])
 if(doc[4])rows.forEach((r,j)=>all.push([doc[4]+' '+(j+1),pairs(doc[5],r)]))
 let a=plan();if(checks[a])all.push(['Prüfpunkte '+a,checks[a].map((t,i)=>isHeading(t)?[t,'']: [d[a+i]||'Offen',t+(d[a+i+' Notiz']?' / '+d[a+i+' Notiz']:'')])])
 all.push(['Bearbeitung',pairs(flow,d)])
 
 return all
}
function pdf(data=sections()){
 let objects=['','<< /Type /Catalog /Pages 2 0 R >>','','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'],pages=[],y,s
 const ink='0.06 0.19 0.33',blue='0.01 0.30 0.59',gray='0.3 0.39 0.48',white='1 1 1'
 function enc(t){return String(t).replace(/Ω/g,'Ohm').replace(/²/g,'²').replace(/[–—]/g,'-').replace(/’/g,"'").replace(/…/g,'...').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/[“”„]/g,'"').replace(/[^ -~\xa0-\xff]/g,'?').replace(/[()\\]/g,'\\$&')}
 function box(x,y,w,h,c){s+=c+' rg '+x+' '+(842-y-h)+' '+w+' '+h+' re f\n'}
 function txt(x,y,t,z=10,b=0,c=ink){s+='BT /F'+(b?4:3)+' '+z+' Tf '+c+' rg '+x+' '+(842-y)+' Td ('+enc(t)+') Tj ET\n'}
 function start(){s='';box(0,0,595,96,ink);box(0,96,595,4,'0.02 0.66 0.75');txt(36,33,'BACHEM AG    /    BUBENDORF                                     ELEKTRO-MELDEWESEN',11,1,white);txt(36,71,doc[0],21,1,white);txt(36,125,label(p).slice(0,50),11,1);txt(410,125,'Status: '+d.Status,10,1,blue);y=142}
 function end(){box(36,788,523,1,blue);txt(36,806,'Beiblatt  /  Ohne Unterschrift  /  '+new Date().toLocaleDateString('de-CH'),9,0,gray);txt(500,806,'Seite '+(pages.length+1),9,1);pages.push(s)}
 function wrap(t,n){return t.replace(/Ω/g,'Ohm').split(/\n/).flatMap(l=>{let a=[];while(l.length>n){let i=l.lastIndexOf(' ',n);if(i<n/2)i=n;a.push(l.slice(0,i));l=l.slice(i).trimStart()}a.push(l);return a})}
 start()
 for(let [title,lines] of data){
 if(!lines.length)continue
 function heading(){box(36,y,523,24,'0.89 0.94 0.98');txt(44,y+16,title,11,1,blue);y+=29}
 if(y>719){end();start()}heading()
 for(let [t,v] of lines){let left=wrap(t,27),right=wrap(v,53),count=Math.max(left.length,right.length)
 if(y+count*14+9>774&&count<39){end();start();heading()}
 for(let j=0;j<count;j++){if(y>754){end();start();heading()}txt(44,y+12,left[j]||'',9,1,gray);txt(224,y+12,right[j]||'',10);y+=14}
 y+=5;box(40,y,514,.5,'0.82 0.87 0.91');y+=4}
 y+=9}
 if(y>700){end();start()}txt(38,y+14,'Bitte alle Angaben prüfen und erforderliche Unterschriften einholen.',10,1,blue);txt(38,y+32,'Empfang: '+addr,10);end()
 objects[2]='<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(5+2*i)+' 0 R').join(' ')+'] >>'
 for(let stream of pages){objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F3 3 0 R /F4 4 0 R >> >> /Contents '+(objects.length+1)+' 0 R >>');objects.push('<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream')}
 let out='%PDF-1.4\n',xref='xref\n0 '+objects.length+'\n0000000000 65535 f \n'
 objects.forEach((o,i)=>{if(i){xref+=String(out.length).padStart(10,'0')+' 00000 n \n';out+=i+' 0 obj\n'+o+'\nendobj\n'}})
 out+=xref+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+out.length+'\n%%EOF'
 return Uint8Array.from(out,x=>x.charCodeAt(0))}
function b64(bytes){let s='';for(let j=0;j<bytes.length;j+=8192)s+=String.fromCharCode(...bytes.slice(j,j+8192));return btoa(s)}
function mimeText(s){return b64(new TextEncoder().encode(s))}
function eml(sub,body,parts){
 let bound='BBU_'+Date.now(),cr='\r\n',encode=t=>'=?UTF-8?B?'+mimeText(t)+'?=',lines=['X-Unsent: 1','To: '+addr,'Subject: '+sub.match(/.{1,14}/gu).map(encode).join(cr+' '),'MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+bound+'"','', '--'+bound,'Content-Type: text/plain; charset=utf-8','Content-Transfer-Encoding: base64','',...mimeText(body).match(/.{1,76}/g)]
 let used=new Set()
 for(let [name,type,buf] of parts){let base=name.replace(/[^A-Za-z0-9._-]/g,'_'),fname=base,n=1;while(used.has(fname.toLowerCase()))fname=(++n)+'_'+base;used.add(fname.toLowerCase());lines.push('--'+bound,'Content-Type: '+type+'; name="'+fname+'"','Content-Disposition: attachment; filename="'+fname+'"','Content-Transfer-Encoding: base64','',(b64(buf).match(/.{1,76}/g)||[]).join(cr))}
 return lines.concat('--'+bound+'--','').join(cr)}
let overflowNotes=[]
async function output(mail,omit=false){
 if(check8())return alert(check8());if(!jump())return;checkpoint(mail?"Outlook vorbereitet":"PDF erstellt",true)
 let part=t=>String(t||'').normalize('NFC').replace(/[^0-9a-zA-ZäöüÄÖÜ-]+/g,'_').replace(/^_+|_+$/g,'')
 const kind=part(d.Prüfplan||(d.Dokumenttyp==='Beleuchtungsmessung'?'Luxmessungen':d.Dokumenttyp)||doc[1])
 let name=['BBU',part(p.c.Gebäude).slice(0,15),part(p.c['Anlage / Apparatur']).slice(0,74).replace(/_+$/,''),kind.slice(0,44)].filter(Boolean).join('_')
 let bytes
 const before=JSON.stringify([p,k,files.map(f=>f.name)])
 try{bytes=await originalPDF()}catch(e){console.error(e);return modal('<h2>PDF konnte nicht erstellt werden</h2><p>'+esc(e.message)+'</p>'+closeBtn)}
 if(before!==JSON.stringify([p,k,files.map(f=>f.name)]))return alert('Eingaben geändert. Bitte PDF nochmals erstellen.')
 if(overflowNotes.length&&!$('includeDetails').checked&&!omit){
 modal('<h2>Lange Eingaben prüfen</h2><p>Diese Angaben passen nicht vollständig ins Formular. «Mit Beiblatt» fügt alle Eingaben vollständig an. Bei «Nur Formular» bleiben gekürzte Einträge mit … markiert.</p><ul>'+[...new Set(overflowNotes)].map(t=>'<li>'+esc(t.slice(0,100))+'</li>').join('')+'</ul><div class=actions><button id=full class=primary>Mit Beiblatt</button><button id=short>Nur Formular</button>'+closeBtn+'</div>')
 $('full').onclick=()=>{$('includeDetails').checked=true;$('dlg').close();output(mail)}
 $('short').onclick=()=>{$('dlg').close();output(mail,true)}
 return
 }
 if(!mail)return download(new Blob([bytes],{type:'application/pdf'}),name+'.pdf')
 let missing=['Anlage / Apparatur','Gebäude','Raum'].filter(t=>!p.c[t]?.trim())
 if(missing.length)return modal('<h2>Anlage ergänzen</h2><p>Für die Zuordnung im Outlook-Betreff fehlen '+missing.join(', ')+'.</p>'+closeBtn)
 let body='Guten Tag\n\nIm Anhang erhalten Sie die Unterlagen für '+(d.Dokumenttyp||doc[0])+' zur Anlage '+label(p)+'.\nBearbeitungsstand: '+d.Status+'.\n\nFreundliche Grüsse\n'+(p.c.Sachbearbeitung||'')
 modal('<h2>'+icon(7)+'Outlook-Entwurf</h2><p>An '+addr+'</p><p><b>'+esc(subject())+'</b></p><textarea id=body rows=7>'+esc(body)+'</textarea><p>1 Formular-PDF '+($('includeDetails').checked?'inklusive Beiblatt':'ohne Beiblatt')+'</p>'+(files.length?'<strong>Nur angekreuzte Dateien mitsenden</strong>'+files.map((f,i)=>'<label class=pick><input class=attachOpt type=checkbox value="'+i+'">'+esc(f.name)+'</label>').join(''):'')+'<p>Die EML-Datei in Outlook öffnen, Anhänge prüfen und selbst senden. Falls sie schreibgeschützt öffnet, über «Weiterleiten» den Empfänger neu einsetzen.</p><div class=actions><button class=primary id=send>Entwurf herunterladen</button>'+closeBtn+'</div><p id=notice></p>')
 $('send').onclick=async()=>{try{
 let selected=[...document.querySelectorAll(".attachOpt:checked")].map(el=>files[+el.value]);if(selected.reduce((n,f)=>n+f.size,0)>18000000)throw Error('Beilagen bitte auf insgesamt 18 MB reduzieren.')
 let parts=[[name+'.pdf','application/pdf',bytes]]
 for(let f of selected)parts.push([f.name,f.type||'application/octet-stream',new Uint8Array(await f.arrayBuffer())])
 download(new Blob([eml(subject(),$('body').value||'Guten Tag',parts)],{type:'message/rfc822'}),name+'.eml')
 $('notice').textContent='Entwurf erstellt. Nach dem Versand das Versanddatum nachtragen.'
 }catch(e){$('notice').textContent=e.message}}}

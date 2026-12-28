function download(data,name){let a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function subject(){return ['BBU',doc[1],d.Dokumenttyp||doc[0],d.Prüfplan,p.c.Gebäude&&'Bau '+p.c.Gebäude,p.c.Raum,p.c['Anlage / Apparatur'],p.c['Auftrags-Nr. Besteller'],d.Status].filter(Boolean).join(' – ').replace(/[\r\n]/g,' ')}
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
 if(overflowNotes.length)return modal('<h2>Eingaben kürzen</h2><p>Diese Angaben passen nicht vollständig in die Druckfelder.</p><ul>'+[...new Set(overflowNotes)].map(t=>'<li>'+esc(t.slice(0,100))+'</li>').join('')+'</ul>'+closeBtn)
 if(!mail)return download(new Blob([bytes],{type:'application/pdf'}),name+'.pdf')
 let missing=['Anlage / Apparatur','Gebäude','Raum'].filter(t=>!p.c[t]?.trim())
 if(missing.length)return modal('<h2>Anlage ergänzen</h2><p>Für die Zuordnung im Outlook-Betreff fehlen '+missing.join(', ')+'.</p>'+closeBtn)
 let body='Guten Tag\n\nIm Anhang erhalten Sie die Unterlagen für '+(d.Dokumenttyp||doc[0])+' zur Anlage '+label(p)+'.\nBearbeitungsstand: '+d.Status+'.\n\nFreundliche Grüsse\n'+(p.c.Sachbearbeitung||'')
 modal('<h2>'+icon(7)+'Outlook-Entwurf</h2><p>An '+addr+'</p><p><b>'+esc(subject())+'</b></p><textarea id=body rows=7>'+esc(body)+'</textarea><p>1 Formular-PDF mit allen eingebetteten Fotos</p>'+(files.length?'<strong>Nur angekreuzte Dateien mitsenden</strong>'+files.map((f,i)=>'<label class=pick><input class=attachOpt type=checkbox value="'+i+'">'+esc(f.name)+'</label>').join(''):'')+'<p>Die EML-Datei in Outlook öffnen, Anhänge prüfen und selbst senden. Falls sie schreibgeschützt öffnet, über «Weiterleiten» den Empfänger neu einsetzen.</p><div class=actions><button class=primary id=send>Entwurf herunterladen</button>'+closeBtn+'</div><p id=notice></p>')
 $('send').onclick=async()=>{try{
 let selected=[...document.querySelectorAll(".attachOpt:checked")].map(el=>files[+el.value]);if(selected.reduce((n,f)=>n+f.size,0)>18000000)throw Error('Beilagen bitte auf insgesamt 18 MB reduzieren.')
 let parts=[[name+'.pdf','application/pdf',bytes]]
 for(let f of selected)parts.push([f.name,f.type||'application/octet-stream',new Uint8Array(await f.arrayBuffer())])
 download(new Blob([eml(subject(),$('body').value||'Guten Tag',parts)],{type:'message/rfc822'}),name+'.eml')
 $('notice').textContent='Entwurf erstellt. Nach dem Versand das Versanddatum nachtragen.'
 }catch(e){$('notice').textContent=e.message}}}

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
 $('dlg').innerHTML='<div class=line><h2>PDF-Entwurf · '+esc(typ8()||doc[0])+'</h2>'+closeBtn+'</div><div class=actions><a href="'+link+'" download="BBU_'+name+'_Entwurf.pdf">Entwurf speichern</a><a href="'+link+'" target=_blank>Öffnen</a><button id=minus8>−</button><button id=plus8>＋</button><small id=pages8></small></div><p>'+esc(warning||$('count').textContent)+(overflowNotes.length?' · Zu lang für den Druck, bitte kürzen → '+esc(overflowNotes.join(' / ')):'')+'</p><div class=canvas8 id=canvas8></div>'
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

const FOLDER=[["teil-00", 650000], ["teil-01", 650000], ["teil-02", 650000], ["teil-03", 650000], ["teil-04", 650000], ["teil-05", 650000], ["teil-06", 650000], ["teil-07", 650000], ["teil-08", 650000], ["teil-09", 650000], ["teil-10", 650000], ["teil-11", 54511]]
let folderURL,fetchingFolders=false
async function folderVideo(){
 if(!$('training').open)$('training').showModal()
 $('film').pause();$('playerArea').hidden=$('viewer').hidden=true;$('folderArea').hidden=false
 if(fetchingFolders||folderURL)return
 fetchingFolders=true
 let line=$('folderLoading')
 try{
 const chunks=Array(FOLDER.length);let next=0,received=0
 line.textContent='Video wird geladen …'
 async function fetchPart(){
 while(next<FOLDER.length){
 let i=next++,response=await fetch('ordner/'+FOLDER[i][0])
 if(!response.ok)throw Error()
 let buffer=await response.arrayBuffer()
 if(buffer.byteLength!==FOLDER[i][1])throw Error()
 chunks[i]=buffer;line.textContent='Video laden · '+Math.round(100*++received/FOLDER.length)+' %'
 }}
 await Promise.all([fetchPart(),fetchPart(),fetchPart()])
 folderURL=URL.createObjectURL(new Blob(chunks,{type:'video/mp4'}))
 $('folderFilm').src=folderURL;$('folderDownload').href=folderURL;$('folderDownload').hidden=false;line.textContent='Full HD · Deutsch · 1:20'
 }catch{line.innerHTML='<button onclick="folderVideo()">Video erneut laden</button>'}
 finally{fetchingFolders=false}
}

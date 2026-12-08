import {tableRecords} from './plan.mjs';
import {topwerkRecords} from './topwerk.mjs';
const nodes=(root,name)=>[...root.getElementsByTagNameNS('*',name)];
async function unzipFile(arrayBuffer) {
  const bytes=new Uint8Array(arrayBuffer), view=new DataView(arrayBuffer);
  let footer=bytes.length-22;
  for (;footer>=Math.max(0,bytes.length-65557);footer--) if (view.getUint32(footer,true)===0x06054b50 && footer+22+view.getUint16(footer+20,true)===bytes.length) break;
  if (footer<Math.max(0,bytes.length-65557)) throw Error('Die Excel-Datei konnte nicht als XLSX gelesen werden.');
  const decoder=new TextDecoder(), map=new Map();
  let position=view.getUint32(footer+16,true);
  for (let i=0;i<view.getUint16(footer+10,true);i++) {
    if (view.getUint32(position,true)!==0x02014b50) throw Error('Ungültiges XLSX-Verzeichnis.');
    const method=view.getUint16(position+10,true), size=view.getUint32(position+20,true), plainSize=view.getUint32(position+24,true);
    const length=view.getUint16(position+28,true), local=view.getUint32(position+42,true);
    const path=decoder.decode(bytes.subarray(position+46,position+46+length));
    const start=local+30+view.getUint16(local+26,true)+view.getUint16(local+28,true);
    map.set(path,async ()=>{
      if (plainSize>25000000) throw Error('Ein Excel-Tabellenblatt ist zu gross.');
      const raw=bytes.subarray(start,start+size);
      if (method===0) return decoder.decode(raw);
      if (method!==8) throw Error('Die XLSX-Komprimierung wird nicht unterstützt.');
      const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      const reader=stream.getReader(), chunks=[];
      let total=0;
      for (;;) {
        const chunk=await reader.read();
        if (chunk.done) break;
        total+=chunk.value.length;
        if (total>25000000 || total>plainSize) {
          await reader.cancel();
          throw Error('Ungültige Grösse im XLSX-Archiv.');
        }
        chunks.push(chunk.value);
      }
      return await new Blob(chunks).text();
    });
    position+=46+length+view.getUint16(position+30,true)+view.getUint16(position+32,true);
  }
  return map;
}

function xml(source) {
  const doc=new DOMParser().parseFromString(source,'application/xml');
  if (nodes(doc,'parsererror').length) throw Error('Ungültige Daten in der Excel-Datei.');
  return doc;
}
function cellColumn(reference) {
  const letters=reference?.match(/^[A-Z]{1,3}/)?.[0];
  return letters ? [...letters].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1 : null;
}
export async function xlsxRecords(file) {
  const archive=await unzipFile(await file.arrayBuffer());
  const workbook=archive.get('xl/workbook.xml'), relationships=archive.get('xl/_rels/workbook.xml.rels');
  if (!workbook || !relationships) throw Error('Keine Arbeitsmappe in der XLSX-Datei gefunden.');
  const book=xml(await workbook()), links=xml(await relationships());
  const strings=archive.has('xl/sharedStrings.xml') ?
    nodes(xml(await archive.get('xl/sharedStrings.xml')()),'si').map(item=>nodes(item,'t').map(node=>node.textContent).join('')) : [];
  const targets=new Map(nodes(links,'Relationship').map(item=>[item.getAttribute('Id'),item.getAttribute('Target')]));
  const worksheets=nodes(book,'sheet').filter(sheet=>!['hidden','veryHidden'].includes(sheet.getAttribute('state')));
  const records=[], names=[], kinds=new Set();
  for (const sheet of worksheets) {
    const id=[...sheet.attributes].find(item=>item.localName==='id')?.value;
    const target=targets.get(id);
    if (!target || /:/.test(target)) continue;
    const path=new URL(target,'https://xlsx.invalid/xl/workbook.xml').pathname.slice(1);
    const load=archive.get(path);
    if (!load) continue;
    const rows=nodes(xml(await load()),'row').map(row=>{
      const values=[];
      for (const cell of nodes(row,'c')) {
        const index=cellColumn(cell.getAttribute('r')) ?? values.length;
        const type=cell.getAttribute('t'), raw=nodes(cell,'v')[0]?.textContent;
        if (type==='s') values[index]=strings[Number(raw)] ?? '';
        else if (type==='inlineStr') values[index]=nodes(cell,'t').map(item=>item.textContent).join('');
        else if ((!type || type==='n') && raw!=null && raw.trim() && Number.isFinite(Number(raw))) values[index]=Number(raw);
        else values[index]=raw ?? '';
      }
      values.rowNumber=Number(row.getAttribute('r')) || null;
      return values;
    });
    if (!rows.length) continue;
    let found;
    const topwerk=topwerkRecords(rows);
    try {found=topwerk?.records ?? tableRecords(rows);} catch {continue;}
    if (found.length) {
      const label=sheet.getAttribute('name') ?? 'Tabellenblatt';
      names.push(label);
      kinds.add(topwerk?.kind ?? 'Datei');
      records.push(...found.map(record=>({...record,line:label+' '+record.line})));
    }
  }
  if (!records.length) throw Error('Keine unterstützte Topwerk- oder Aufgabentabelle in der Excel-Datei gefunden.');
  const excel1904=['1','true'].includes(nodes(book,'workbookPr')[0]?.getAttribute('date1904'));
  return {records,excel1904,sheets:names.join(', '),kind:kinds.size===1 ? [...kinds][0] : 'Datei'};
}

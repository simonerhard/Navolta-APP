const journalProject = 'Absteller Gebäude G';
const logoBytes = fetch('navolta.png').then(response => {
  if (!response.ok) throw new Error('Das Navolta-Logo konnte nicht geladen werden.');
  return response.arrayBuffer();
});
logoBytes.catch(() => {});

async function createJournalPdf(journal, date, media = {signatures:{},photos:[]}) {
  const {PDFDocument, StandardFonts, PageSizes, rgb} = window.PDFLib;
  const document = await PDFDocument.create();
  document.setTitle('Baujournal – Gebäude G – ' + date);
  const author = journal.recorder?.trim() || '';
  if (author) document.setAuthor(author);
  document.setCreator('Navolta | Gebäudeabsteller G');
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const logo = await document.embedPng(await logoBytes);
  const navy = rgb(.09, .23, .32);
  const blue = rgb(.31, .51, .74);
  const grey = rgb(.945, .961, .969);
  const black = rgb(.12, .16, .19);
  const white = rgb(1, 1, 1);
  const margin = 47;
  const [width, height] = PageSizes.A4;
  const bodyWidth = width - margin * 2;
  const displayDate = date.split('-').reverse().join('.');
  let page;
  let top;
  let phase;

  function supported(text) {
    return Array.from(String(text ?? '').normalize('NFC'), char => {
      if (char.charCodeAt(0) < 128 || 'ÄÖÜäöüéèàçÉÈÀÇâêîôûëïöüñÅØåø–—’‘“”°ß€•…áóúíÁÓÚÍñ'.includes(char)) return char;
      const plain = char.normalize('NFKD').replace(/[^ -~]/g, '');
      if (plain) return plain;
      try { regular.encodeText(char); return char; } catch { return '?'; }
    }).join('').replace(/[\t\u00a0]/g, ' ').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
  }

  function wrap(value, available, size, font) {
    const lines = [];
    const fits = content => font.widthOfTextAtSize(content, size) <= available;
    for (const paragraph of supported(value).split(/\r?\n|\r/)) {
      let line = '';
      for (const word of paragraph.trim().split(/ +/)) {
        const candidate = line ? line + ' ' + word : word;
        if (fits(candidate)) {
          line = candidate;
          continue;
        }
        if (line) lines.push(line);
        line = '';
        for (const char of word) {
          if (!fits(line + char) && line) {
            lines.push(line);
            line = '';
          }
          line += char;
        }
      }
      lines.push(line);
    }
    return lines;
  }

  function write(text, x, y, size, font = regular, color = black) {
    if (text) page.drawText(text, {x, y: height - y - size, size, font, color});
  }

  function rule(y, color) {
    page.drawLine({start:{x:margin,y:height-y},end:{x:width-margin,y:height-y},thickness:.8,color});
  }

  function startPage(continuation = false) {
    page = document.addPage(PageSizes.A4);
    const logoWidth = 142;
    const logoHeight = logo.height * logoWidth / logo.width;
    page.drawImage(logo,{x:width-margin-logoWidth,y:height-38-logoHeight,width:logoWidth,height:logoHeight});
    write(continuation ? phase.title + ' (Fortsetzung)' : phase.title, margin, 48, continuation ? 17 : 22, regular, navy);
    rule(82, blue);
    top = 91;
    if (continuation || phase.attachment) return;
    paragraph(phase.subtitle, 10, bold);
    paragraph('Projekt / Gebäude: ' + journalProject + '     Datum: ' + displayDate, 10);
    paragraph('Bauleiter: ' + (journal.leader.trim() || '____________________') + '     Monteur / Team: ' + (journal.team.trim() || '________________________'), 10);
    if (phase.intro) paragraph(phase.intro, 10);
  }

  function paragraph(content, size = 10, font = regular) {
    const lineHeight = size + 3;
    for (const line of wrap(content, bodyWidth, size, font)) {
      if (top + lineHeight > 788) startPage(true);
      write(line, margin, top, size, font);
      top += lineHeight;
    }
    top += 4;
  }

  function heading(content) {
    if (top + 61 > 788) startPage(true);
    top += 14;
    write(content, margin, top, 15, bold, navy);
    top += 23;
  }

  function table(header, widths, rows, checks = false) {
    const fontSize = 9;
    const lineHeight = 12;
    const drawRow = (cells, rowHeight, fill, isHeader, answer) => {
      let x = margin;
      cells.forEach((lines, index) => {
        const column = widths[index];
        page.drawRectangle({x,y:height-top-rowHeight,width:column,height:rowHeight,color:fill,borderColor:black,borderWidth:.45});
        if (checks && index > 0 && !isHeader) {
          const boxSize = 7;
          const bx = x + (column-boxSize)/2;
          const by = height-top-(rowHeight+boxSize)/2;
          page.drawRectangle({x:bx,y:by,width:boxSize,height:boxSize,borderColor:black,borderWidth:.55});
          if (header[index] === answer) {
            page.drawLine({start:{x:bx+1.1,y:by+3.3},end:{x:bx+3,y:by+1.4},color:black,thickness:.85});
            page.drawLine({start:{x:bx+3,y:by+1.4},end:{x:bx+6,y:by+5.8},color:black,thickness:.85});
          }
        } else {
          const font = isHeader ? bold : regular;
          lines.forEach((line, lineIndex) => {
            const left = checks && index > 0 ? x + (column - font.widthOfTextAtSize(line,fontSize))/2 : x+5;
            write(line,left,top+4+lineIndex*lineHeight,fontSize,font,isHeader ? white : black);
          });
        }
        x += column;
      });
      top += rowHeight;
    };
    const startTable = () => drawRow(header.map(value => [value]), 21, navy, true);
    startTable();
    rows.forEach((row, rowIndex) => {
      const lines = row.values.map((value, index) => wrap(value, widths[index]-10, fontSize, regular));
      const length = Math.max(...lines.map(cell => cell.length));
      let offset = 0;
      while (offset < length) {
        const capacity = Math.floor((788 - top - 7)/lineHeight);
        const remaining = length-offset;
        if (capacity < 1 || (offset === 0 && remaining <= 5 && capacity < remaining)) {
          startPage(true);
          startTable();
          continue;
        }
        const count = Math.min(remaining,capacity);
        drawRow(lines.map(cell => cell.slice(offset,offset+count)),count*lineHeight+7,rowIndex%2 ? grey : white,false,row.answer);
        offset += count;
      }
    });
  }

  function checklist(items, answers) {
    table(['Kontrollpunkt','Ja','Nein','N/A'],[bodyWidth-129,43,43,43],items.map((item,index)=>({values:[item,'','',''],answer:answers[index]})),true);
  }

  phase = {title:'Daily Construction Briefing',subtitle:'Morgenbesprechung · 10 Minuten vor Arbeitsbeginn',intro:template.intro};
  startPage();
  heading('1. Arbeitsplanung und Freigaben');
  checklist(template.morning,journal.morning);
  heading('2. Geplante Arbeiten');
  table(['Heute','Morgen'],[bodyWidth/2,bodyWidth/2],[{values:[journal.today,journal.tomorrow]},{values:['','']}]);
  top += 11;
  paragraph(template.principle,10,bold);

  phase = {title:'Daily Construction Debriefing',subtitle:'Abendbesprechung · 10 Minuten vor Arbeitsende'};
  startPage();
  heading('3. Tagesabschluss und Vorbereitung');
  checklist(template.evening,journal.evening);
  heading('4. Offene Punkte / Massnahmen');
  const measures = journal.measures.filter(measure=>measure.description.trim() || measure.owner.trim() || measure.due);
  const measureRows = measures.map(measure=>({values:[measure.description,measure.owner,measure.due.split('-').reverse().join('.'),measure.status]}));
  while (measureRows.length < 3) measureRows.push({values:['','','','']});
  table(['Massnahme / offener Punkt','Verantwortlich','Termin','Status'],[bodyWidth-269,102,85,82],measureRows);
  heading('5. Verantwortlichkeiten');
  paragraph(template.responsibilities);
  paragraph('Bauleiter / Kürzel: ' + (journal.leaderInitials.trim() || '__________________') + '     Verantwortlicher Monteur: ' + (journal.leadInstaller.trim() || '__________________'));

  if (top + 126 > 788) startPage(true);
  heading('Unterschriften');
  const gap = 17;
  const box = (bodyWidth-gap)/2;
  for (const [index,role] of ['leader','recorder'].entries()) {
    const x = margin+index*(box+gap);
    const title = role === 'leader' ? 'Bauleiter' : 'Erfasser';
    const name = role === 'leader' ? journal.leader : author;
    write(title,x,top,10,bold,navy);
    const labelLines = wrap(name.trim(),box,9,regular).slice(0,2);
    labelLines.forEach((line,i)=>write(line,x,top+14+i*11,9));
    const signatureY = height-top-99;
    page.drawRectangle({x,y:signatureY,width:box,height:60,borderColor:navy,borderWidth:.55});
    if (media.signatures[role]) {
      const signature = await document.embedPng(media.signatures[role]);
      const dimensions = signature.scaleToFit(box-8,54);
      page.drawImage(signature,{x:x+(box-dimensions.width)/2,y:signatureY+(60-dimensions.height)/2,...dimensions});
    }
  }

  if (media.photos.length) {
    phase = {title:'Fotodokumentation',attachment:true};
    for (const [index,data] of media.photos.entries()) {
      if (index%2 === 0) {
        startPage();
        paragraph('Projekt / Gebäude: '+journalProject+'     Datum: '+displayDate,10);
      }
      const photo = await document.embedJpg(data);
      const blockTop = 122+(index%2)*328;
      const dimensions = photo.scaleToFit(bodyWidth,290);
      write('Foto '+(index+1),margin,blockTop,12,bold,navy);
      page.drawImage(photo,{x:margin+(bodyWidth-dimensions.width)/2,y:height-blockTop-22-dimensions.height,...dimensions});
    }
  }

  const pages = document.getPages();
  pages.forEach((item,index)=>{
    page=item;
    rule(802,blue);
    const numbering='Seite '+(index+1)+' / '+pages.length;
    const numberWidth=regular.widthOfTextAtSize(numbering,9);
    const creatorLines=wrap('Ersteller: '+(author || '____________________'),bodyWidth-numberWidth-12,9,regular);
    creatorLines.forEach((line,lineIndex)=>write(line,margin,807+10*lineIndex,9,regular,navy));
    write(numbering,width-margin-numberWidth,807,9,regular,navy);
  });
  const snapshot = {format:'navolta-baujournal',version:1,project:journalProject,date,journal,media};
  await document.attach(new TextEncoder().encode(JSON.stringify(snapshot)), 'navolta-baujournal.json', {
    mimeType:'application/json', description:'Baujournal-Daten zum Wiedereinlesen'
  });
  const bytes = await document.save();
  return new File([bytes], 'Baujournal_Gebaeude_G_'+date+'.pdf', {type:'application/pdf'});
}

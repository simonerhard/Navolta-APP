const commercialDocumentTypes = ['Angebot', 'Auftragsbestätigung', 'Rechnung'];

function parseOfferPdf(text) {
  const value = (pattern, source = text) => source.match(pattern)?.[1]?.trim() ?? '';
  const date = raw => {
    const parts = raw.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!parts) return '';
    const iso = `${parts[3]}-${parts[2].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
    const parsed = new Date(iso);
    return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === iso ? iso : '';
  };
  const moneyValue = raw => raw.replace(/[’'‘`\s]/g, '').replace(',', '.');
  const total = label => {
    const line = text.split('\n').findLast(row => label.test(row));
    return moneyValue(value(/([\d][\d’'‘`.,]*(?:[ \u00a0]\d{3})*(?:[.,]\d{2})?)\s*(?:CHF)?\s*$/i, line ?? ''));
  };
  return {
    number: value(/Dokument\s*-?\s*Nr\.?\s*:\s*([\w./-]+)/i),
    projectNumber: value(/Projekt\s*-?\s*Nr\.?\s*:\s*([\w./-]+)/i),
    customerNumber: value(/Kunden\s*-?\s*Nr\.?\s*:\s*([\w./-]+)/i),
    customer: value(/Auftraggeber\s*:\s*(.+?)(?=\s+Lieferperiode\s*:|$)/im),
    title: value(/^\s*Projekt\s*:\s*(.+)$/im),
    reference: value(/Ihre Referenz\s*:\s*(.+)$/im),
    date: date(value(/,\s*(\d{1,2}\.\d{1,2}\.\d{4})\b/)),
    start: date(value(/Lieferperiode\s*:\s*(\d{1,2}\.\d{1,2}\.\d{4})/i)),
    end: date(value(/Lieferperiode\s*:\s*\d{1,2}\.\d{1,2}\.\d{4}\s*(?:bis|–|-)\s*(\d{1,2}\.\d{1,2}\.\d{4})/i)),
    net: total(/^\s*Summe\s+exkl\.?\s*(?:MWST|MwSt)/i),
    gross: total(/^\s*Summe\s+inkl\.?\s*(?:MWST|MwSt)/i),
    vat: total(/^\s*Zuzüglich\s+MWST/i)
  };
}

async function readOfferPdf(file) {
  const pdfjs = await import('./vendor/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = './vendor/pdf.worker.mjs';
  const task = pdfjs.getDocument({data: await file.arrayBuffer()});
  const pages = [];
  try {
    const pdf = await task.promise;
    for (let index = 1; index <= pdf.numPages; index++) {
      const page = await pdf.getPage(index);
      const {items} = await page.getTextContent();
      const lines = new Map();
      for (const item of items.filter(item => item.str?.trim())) {
        const [, , , , x, y] = item.transform;
        const row = Math.round(y / 2) * 2;
        if (!lines.has(row)) lines.set(row, []);
        lines.get(row).push({x, text: item.str.trim()});
      }
      pages.push([...lines.entries()].sort(([a], [b]) => b - a).map(([, line]) =>
        line.sort((a, b) => a.x - b.x).map(item => item.text).join(' ')).join('\n'));
    }
  } finally {
    await task.destroy();
  }
  return pages.join('\n\n');
}

function showOfferImport(projectId) {
  show(`<h2>Angebot als PDF einlesen</h2>
    <form id="offerImportForm">
      <label>Navolta-Angebot<input name="pdf" type="file" accept=".pdf,application/pdf" required></label>
      <p id="offerImportStatus" role="status">Wähle ein Angebot gemäss Navolta-Vorlage.</p>
      <fieldset id="offerReview" hidden disabled>
        <legend>Erkannte Angaben prüfen</legend>
        <label>Projekt<select name="project" required><option value="">Projekt wählen …</option>${options(projectId)}<option value="new">Neues Projekt aus Angebot anlegen</option></select></label>
        <div class="fields">
          ${input('number', 'Dokument-Nr.', '', 'text', 'required')}
          ${input('projectNumber', 'Projekt-Nr.')}
          ${input('title', 'Projektbezeichnung')}
          ${input('customer', 'Auftraggeber', '', 'text', 'required')}
          ${input('customerNumber', 'Kunden-Nr.')}
          ${input('reference', 'Kundenreferenz')}
          ${input('date', 'Angebotsdatum', '', 'date')}
          ${input('start', 'Lieferperiode von', '', 'date')}
          ${input('end', 'Lieferperiode bis', '', 'date')}
          ${input('net', 'Exkl. MWST (CHF)', '', 'number', 'step="0.01"')}
          ${input('vat', 'MWST (CHF)', '', 'number', 'step="0.01"')}
          ${input('gross', 'Inkl. MWST (CHF)', '', 'number', 'step="0.01"')}
        </div>
        <button class="primary">Angebot speichern</button>
      </fieldset>
    </form>`);
  const form = $('#offerImportForm');
  const review = $('#offerReview');
  const status = $('#offerImportStatus');
  const fields = form.elements;
  let pdfText = '';
  fields.pdf.onchange = async () => {
    const file = fields.pdf.files[0];
    review.hidden = review.disabled = true;
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) || file.size > 25 * 1024 * 1024) {
      status.textContent = 'Bitte ein PDF mit maximal 25 MB wählen.';
      return;
    }
    status.textContent = 'Angebot wird gelesen …';
    let extracted = '';
    let failed = false;
    try {
      extracted = await readOfferPdf(file);
    } catch {
      failed = true;
    }
    if (!form.isConnected || file !== fields.pdf.files[0]) return;
    pdfText = extracted;
    const offer = parseOfferPdf(pdfText);
    for (const [name, value] of Object.entries(offer)) fields.namedItem(name).value = value;
    const project = state.projects.find(item => offer.projectNumber && item.number === offer.projectNumber)
      ?? state.projects.find(item => offer.title && item.name.toLowerCase() === offer.title.toLowerCase());
    fields.project.value = project?.id || projectId || (offer.title ? 'new' : '');
    review.hidden = review.disabled = false;
    status.textContent = failed || !offer.number
      ? 'Vorlage nicht erkannt. Erfasse die Angaben manuell und lege das Original-PDF ab.'
      : 'Angaben erkannt. Prüfe Projekt, Dokumentnummer und Beträge vor dem Speichern.';
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (review.disabled) return;
    const {pdf, project: selection, ...offer} = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(offer)) offer[key] = offer[key].trim();
    if (!offer.number || !offer.customer || (selection === 'new' && !offer.title)) {
      status.textContent = 'Bitte Dokumentnummer, Auftraggeber und bei einem neuen Projekt die Projektbezeichnung erfassen.';
      return;
    }
    if (offer.start && offer.end && offer.end < offer.start) {
      status.textContent = 'Das Ende der Lieferperiode liegt vor dem Anfang.';
      return;
    }
    review.disabled = fields.pdf.disabled = true;
    status.textContent = 'Angebot wird gespeichert …';
    let addedProject, addedFile;
    try {
      const data = await readData(pdf);
      const existingProject = selection === 'new'
        ? state.projects.find(item => (offer.projectNumber && item.number === offer.projectNumber)
          || item.name.toLowerCase() === offer.title.toLowerCase())
        : state.projects.find(item => item.id === selection);
      if (!existingProject && selection !== 'new') throw Error('Bitte ein gültiges Projekt wählen.');
      const project = existingProject || {
        id: uid(), name: offer.title, description: offer.customer, number: offer.projectNumber
      };
      if (state.files.some(file => file.project === project.id && file.offer?.number.toLowerCase() === offer.number.toLowerCase())) {
        throw Error('Diese Angebotsnummer ist für das Projekt bereits abgelegt.');
      }
      if (!existingProject) {
        addedProject = project;
        state.projects.push(project);
      }
      addedFile = {id: uid(), project: project.id, parent: '', category: 'Angebot', offer,
        name: pdf.name, size: pdf.size, type: 'application/pdf', data, text: pdfText};
      state.files.push(addedFile);
      await save();
    } catch (error) {
      state.files = state.files.filter(file => file !== addedFile);
      state.projects = state.projects.filter(project => project !== addedProject);
      status.textContent = error?.message || 'Angebot konnte nicht gespeichert werden.';
      review.disabled = fields.pdf.disabled = false;
      return;
    }
    projectSelect();
    $('#project').value = addedFile.project;
    $('#search').value = '';
    documentCategory = 'Angebot';
    $('#modal').close();
    render();
    toast('Angebot eingelesen und PDF abgelegt.');
  };
}

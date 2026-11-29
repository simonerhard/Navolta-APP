const egliseFolderUrl = 'https://navolta.sharepoint.com/sites/Egliseestrasse60/Shared%20Documents/Projektstatus';
const isEgliseProject = project => /^(?:sanierung mfh )?egliseestrasse 60(?:,? basel)?$/i.test(project.name.trim());
function projectFolder(project) {
  try {
    const url = new URL(project.folderUrl ?? (isEgliseProject(project) ? egliseFolderUrl : ''));
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

let documentCategory = '';

function offerOptions(projectId, selected = '') {
  return '<option value="">Ohne Angebotszuordnung</option>' + state.files
    .filter(file => file.project === projectId && file.category === 'Angebot')
    .map(file => `<option value="${esc(file.id)}" ${file.id === selected ? 'selected' : ''}>${esc(file.offer?.number || file.name)}</option>`)
    .join('');
}

function renderDocuments(view) {
  const projects = state.projects.filter(project => !chosen() || project.id === chosen());
  const folders = projects.map(project => {
    const id = esc(project.id);
    const url = projectFolder(project);
    const count = state.files.filter(file => file.project === project.id).length;
    return `<article class="card"><h3>${esc(project.name)}</h3><p class="muted">${count} ${count === 1 ? 'Datei' : 'Dateien'} im Cockpit</p>
      <div class="actions">
        ${chosen() ? '' : `<button type="button" data-project-files="${id}">Dateien anzeigen</button>`}
        <button type="button" class="primary" data-upload-project="${id}">+ Dateien ablegen</button>
        ${url ? `<a class="button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ordner öffnen ↗</a>` : ''}
        <button type="button" data-project-folder="${id}">${url ? 'Ordnerlink bearbeiten' : 'Ordner verknüpfen'}</button>
      </div></article>`;
  }).join('');
  const query = $('#search').value.trim().toLowerCase();
  const files = state.files.filter(file => (!chosen() || file.project === chosen())
    && (!documentCategory || file.category === documentCategory)
    && [file.name, file.category, projectName(file.project), parentName(file.parent),
      JSON.stringify(file.offer ?? {}), state.files.find(item => item.id === file.offerId)?.offer?.number, file.text]
      .some(value => String(value ?? '').toLowerCase().includes(query)));
  const rows = files.map(file => {
    const offer = file.offer;
    const linkedOffer = file.offerId && state.files.find(item => item.id === file.offerId);
    const linkedFiles = offer ? state.files.filter(item => item.offerId === file.id) : [];
    const amount = [offer?.net && `${money(offer.net)} exkl. MWST`, offer?.gross && `${money(offer.gross)} inkl. MWST`].filter(Boolean).join(' · ');
    return `<tr><td><a href="${esc(file.data)}" download="${esc(file.name)}">${esc(file.name)}</a>
      <small>${esc(file.category || 'Sonstiges')} · ${(file.size / 1024).toFixed(0)} KB</small>
      ${offer ? `<small>${esc([offer.number, offer.customer, offer.date && fmt(offer.date)].filter(Boolean).join(' · '))}</small>
        ${amount ? `<small>${esc(amount)}</small>` : ''}
        <details><summary>Offertendaten</summary><div>
          ${[offer.projectNumber && `Projekt-Nr. ${offer.projectNumber}`, offer.customerNumber && `Kunden-Nr. ${offer.customerNumber}`, offer.reference, offer.start && offer.end && `Lieferperiode ${fmt(offer.start)}–${fmt(offer.end)}`, offer.vat && `MWST ${money(offer.vat)}`].filter(Boolean).map(detail => `<small>${esc(detail)}</small>`).join('')}
        </div></details>
        ${linkedFiles.length ? `<div class="files">${linkedFiles.map(item => `<a href="${esc(item.data)}" download="${esc(item.name)}">${esc(item.category)} · ${esc(item.name)}</a>`).join('')}</div>` : ''}` : ''}</td>
      <td>${esc(projectName(file.project))}<small>${esc(parentName(file.parent))}</small>
      ${linkedOffer ? `<small>Angebot ${esc(linkedOffer.offer?.number || linkedOffer.name)}</small>` : ''}</td>
      <td>${offer ? `<button type="button" data-add-followup="${esc(file.id)}">+ Auftragsbestätigung / Rechnung</button> ` : ''}
      <button type="button" data-file-ocr="${esc(file.id)}">Text / OCR</button> <button type="button" data-file-remove="${esc(file.id)}">Entfernen</button></td></tr>`;
  }).join('');
  view.innerHTML = `<div class="note">Cockpit-Dateien werden im Browser gespeichert und sind in der JSON-Sicherung enthalten. Für Unterlagen, die das Team gemeinsam nutzt, öffne den verknüpften Ordner und lade sie dort hoch.</div>
    <div class="actions"><button type="button" class="primary" id="readOfferPdf">+ Angebot als PDF einlesen</button></div>
    <div class="grid">${folders}</div>
    <div class="row"><h2>Dateien im Cockpit</h2>
      <label>Dokumentart<select id="documentCategory"><option value="">Alle Dokumentarten</option>
        ${commercialDocumentTypes.map(type => `<option>${type}</option>`).join('')}</select></label></div>
    ${rows ? `<div class="tablewrap"><table><tr><th>Dokument</th><th>Projekt / Zuordnung</th><th>Verarbeitung</th></tr>${rows}</table></div>` : '<p class="muted">Keine Dateien für diese Auswahl.</p>'}
    <a class="button" href="assets/Vorlage.docx" download>Original-Wordvorlage</a>`;
  $('#readOfferPdf').onclick = () => showOfferImport(chosen());
  $('#documentCategory').value = documentCategory;
  $('#documentCategory').onchange = event => { documentCategory = event.target.value; render(); };
  for (const [selector, key, action] of [
    ['[data-add-followup]', 'addFollowup', id => {
      const offer = state.files.find(file => file.id === id);
      if (offer) uploadDialog(offer.project, offer.id);
    }],
    ['[data-project-files]', 'projectFiles', id => { $('#project').value = id; render(); }],
    ['[data-upload-project]', 'uploadProject', uploadDialog],
    ['[data-project-folder]', 'projectFolder', editProjectFolder],
    ['[data-file-ocr]', 'fileOcr', processFile],
    ['[data-file-remove]', 'fileRemove', removeFile]
  ]) {
    view.querySelectorAll(selector).forEach(button => {
      button.onclick = () => action(button.dataset[key]);
    });
  }
}

function editProjectFolder(id) {
  const project = state.projects.find(item => item.id === id);
  if (!project) return;
  show(`<h2>Dateiordner · ${esc(project.name)}</h2><form id="projectFolderForm">
    ${input('folderUrl', 'Ordnerlink (HTTPS)', projectFolder(project), 'url')}
    <p class="muted">Füge einen Link zu einem bestehenden Ordner ein, zum Beispiel in SharePoint. Leere das Feld, um die Verknüpfung zu entfernen.</p>
    <button class="primary">Speichern</button></form>`);
  $('#projectFolderForm').onsubmit = async event => {
    event.preventDefault();
    const field = event.currentTarget.elements.namedItem('folderUrl');
    const value = field.value.trim();
    if (value && !projectFolder({name: project.name, folderUrl: value})) {
      field.setCustomValidity('Bitte einen gültigen HTTPS-Ordnerlink eingeben.');
      field.reportValidity();
      field.oninput = () => field.setCustomValidity('');
      return;
    }
    const previous = project.folderUrl;
    project.folderUrl = value;
    try {
      await save();
    } catch {
      project.folderUrl = previous;
      return;
    }
    $('#modal').close();
    render();
    toast(value ? 'Ordnerlink gespeichert.' : 'Ordnerlink entfernt.');
  };
}

function uploadDialog(projectId, selectedOfferId = '') {
  if (!state.projects.some(project => project.id === projectId)) return;
  show(`<h2>Dateien ablegen</h2><form id="projectUploadForm">
    <label>Projekt<select name="project" required>${options(projectId)}</select></label>
    <label>Dokumentart<select name="category"><option value="">Sonstiges</option>
      ${commercialDocumentTypes.map(type => `<option>${type}</option>`).join('')}</select></label>
    <label>Zuordnung<select name="parent"></select></label>
    <label id="uploadOfferLink" hidden>Angebot<select name="offerId" disabled></select></label>
    <label>Dateien<input name="documents" type="file" multiple required></label>
    <p class="muted">Bis zu 25 MB je Datei. Die Dateien werden im Cockpit gespeichert.</p>
    <p role="status" id="projectUploadStatus"></p>
    <button class="primary">Ablegen</button></form>`);
  const form = $('#projectUploadForm');
  const projectField = form.elements.namedItem('project');
  const parentField = form.elements.namedItem('parent');
  const categoryField = form.elements.namedItem('category');
  const offerField = form.elements.namedItem('offerId');
  const offerLabel = $('#uploadOfferLink');
  if (selectedOfferId) categoryField.value = 'Auftragsbestätigung';
  const linked = [...state.tasks, ...state.entries, ...state.invoices, ...(state.materialOrders || [])];
  function updateParents() {
    parentField.innerHTML = '<option value="">Projektablage</option>' + linked
      .filter(item => item.project === projectField.value)
      .map(item => `<option value="${esc(item.id)}">${esc(item.title || item.number)}</option>`).join('');
  }
  function updateOffers(selected = offerField.value) {
    const canLink = ['Auftragsbestätigung', 'Rechnung'].includes(categoryField.value);
    offerLabel.hidden = offerField.disabled = !canLink;
    offerField.innerHTML = offerOptions(projectField.value, selected);
  }
  projectField.onchange = () => { updateParents(); updateOffers(); };
  categoryField.onchange = () => updateOffers();
  updateParents();
  updateOffers(selectedOfferId);
  form.onsubmit = async event => {
    event.preventDefault();
    const files = Array.from(form.elements.namedItem('documents').files);
    const project = projectField.value;
    const parent = parentField.value;
    const category = categoryField.value;
    const offerId = offerField.disabled ? '' : offerField.value;
    const status = $('#projectUploadStatus');
    const submit = form.querySelector('button');
    const tooLarge = files.find(file => file.size > 25 * 1024 * 1024);
    if (tooLarge) {
      status.textContent = `${tooLarge.name} überschreitet 25 MB. Bitte passe die Dateiauswahl an.`;
      return;
    }
    submit.disabled = true;
    status.textContent = 'Dateien werden gespeichert …';
    let added = [];
    try {
      added = await Promise.all(files.map(async file => ({
        id: uid(), project, parent, category, offerId, name: file.name, size: file.size, type: file.type, data: await readData(file)
      })));
      if (!state.projects.some(item => item.id === project)
        || (offerId && !state.files.some(file => file.id === offerId && file.project === project))) {
        throw Error('Das gewählte Projekt oder Angebot ist nicht mehr vorhanden.');
      }
      state.files.push(...added);
      await save();
      $('#project').value = project;
      $('#search').value = '';
      documentCategory = category;
      $('#modal').close();
      render();
      toast(`${added.length} ${added.length === 1 ? 'Datei abgelegt' : 'Dateien abgelegt'}.`);
    } catch (error) {
      state.files = state.files.filter(file => !added.includes(file));
      status.textContent = error?.message || 'Dateien konnten nicht gespeichert werden. Bitte erneut versuchen.';
      submit.disabled = false;
    }
  };
}

function showEgliseImport() {
  const project = state.projects.find(isEgliseProject);
  if (!project) return;
  show(`<h2>Excel-Pendenzen · ${esc(project.name)}</h2>
    <p>Wähle die Projektstatus-Datei im Excel-Format. Der Import übernimmt offene, laufende und blockierte Aufgaben. Bereits importierte Nummern werden übersprungen.</p>
    <form id="egliseImportForm"><label>Projektstatus-Datei<input type="file" accept=".xlsx" required></label>
    <p role="status" id="egliseImportStatus"></p><button class="primary">Offene Pendenzen importieren</button></form>`);
  const form = $('#egliseImportForm');
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    const status = $('#egliseImportStatus');
    const file = form.querySelector('input').files[0];
    button.disabled = true;
    status.textContent = 'Excel-Datei wird gelesen …';
    let additions = [];
    try {
      const rows = await readEgliseWorkbook(file);
      const existing = new Set(state.tasks.filter(task => task.project === project.id).map(task => task.excelRef));
      additions = rows.filter(row => !existing.has(row.excelRef))
        .map(row => ({...row, id: uid(), project: project.id, hours: 0, priority: 'Normal', depends: ''}));
      if (additions.length) {
        state.tasks.push(...additions);
        await save();
      }
      $('#project').value = project.id;
      $('#search').value = '';
      $('#modal').close();
      nav('Aufgaben');
      toast(`${additions.length} importiert · ${rows.length - additions.length} bereits vorhanden.`);
    } catch (error) {
      state.tasks = state.tasks.filter(task => !additions.includes(task));
      status.textContent = error.message || 'Import fehlgeschlagen.';
      button.disabled = false;
    }
  };
}

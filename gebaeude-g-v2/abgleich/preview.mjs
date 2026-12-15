const vendor = new URL('../../projektcockpit/vendor/', import.meta.url);
let library;

function loadPdfJs() {
  library ??= import(new URL('pdf.mjs',vendor).href).then(pdf => {
    pdf.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.mjs',vendor).href;
    return pdf;
  }).catch(error => {
    library = undefined;
    throw error;
  });
  return library;
}

export function topwerkPdfPreview() {
  const byId = id => document.getElementById(id);
  const section = byId('topwerk-preview');
  const day = byId('preview-day');
  const week = byId('preview-week');
  const previous = byId('preview-previous');
  const next = byId('preview-next');
  const status = byId('preview-status');
  const canvas = byId('preview-page');
  let reports = [];
  let selected = 0;
  let pageNumber = 1;
  let version = 0;
  let documentTask;

  function releaseDocument() {
    version++;
    documentTask?.destroy().catch(() => {});
    documentTask = undefined;
  }

  async function draw() {
    const revision = ++version;
    const {period,bytes} = reports[selected];
    canvas.hidden = true;
    previous.disabled = next.disabled = true;
    status.textContent = period.title+' wird geladen …';
    try {
      const pdf = await loadPdfJs();
      if (revision!==version) return;
      documentTask ??= pdf.getDocument({data:bytes.slice(),isEvalSupported:false});
      const report = await documentTask.promise;
      const page = await report.getPage(pageNumber);
      if (revision!==version) return;
      const viewport = page.getViewport({scale:1.65});
      const buffer = document.createElement('canvas');
      buffer.width = Math.ceil(viewport.width);
      buffer.height = Math.ceil(viewport.height);
      await page.render({canvasContext:buffer.getContext('2d'),viewport}).promise;
      if (revision!==version) return;
      canvas.width = buffer.width;
      canvas.height = buffer.height;
      canvas.getContext('2d').drawImage(buffer,0,0);
      const label = 'Seite '+pageNumber+' von '+report.numPages;
      canvas.setAttribute('aria-label',period.title+' · '+label);
      status.textContent = label;
      canvas.hidden = false;
      previous.disabled = pageNumber===1;
      next.disabled = pageNumber===report.numPages;
    } catch {
      if (revision!==version) return;
      status.textContent = 'Vorschau nicht verfügbar. Nutze «PDF öffnen».';
    }
  }

  function select(index) {
    releaseDocument();
    selected = index;
    pageNumber = 1;
    day.setAttribute('aria-pressed',String(index===0));
    week.setAttribute('aria-pressed',String(index===1));
    draw();
  }

  day.addEventListener('click',() => select(0));
  week.addEventListener('click',() => select(1));
  previous.addEventListener('click',() => {pageNumber--; draw();});
  next.addEventListener('click',() => {pageNumber++; draw();});

  return {
    show(items) {
      reports = items;
      section.hidden = false;
      select(selected);
    },
    clear() {
      releaseDocument();
      reports = [];
      section.hidden = true;
      canvas.hidden = true;
    }
  };
}

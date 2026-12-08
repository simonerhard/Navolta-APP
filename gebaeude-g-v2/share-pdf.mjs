export async function sharePdf(file, notify) {
  const data = {files:[file]};
  try {
    if (typeof navigator.share === 'function' && navigator.canShare?.(data)) {
      await navigator.share(data);
      notify('PDF an das Teilen-Menü übergeben.');
      return;
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      notify('Teilen abgebrochen. Das PDF ist weiterhin verfügbar.');
      return;
    }
  }
  const dialog = document.getElementById('share-dialog');
  const link = dialog.querySelector('[data-share-download]');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = file.name;
  link.hidden = false;
  dialog.addEventListener('close', ()=>{
    URL.revokeObjectURL(url);
    link.removeAttribute('href');
    link.hidden = true;
  },{once:true});
  dialog.showModal();
}

export function pdfShareButton(file, notify, label='Per WhatsApp teilen') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = label;
  button.addEventListener('click', async ()=>{
    button.disabled = true;
    try { await sharePdf(file,notify); }
    finally { button.disabled = false; }
  });
  return button;
}

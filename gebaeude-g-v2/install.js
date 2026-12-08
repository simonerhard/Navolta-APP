(() => {
  const install = document.getElementById('install-app');
  const guide = document.getElementById('install-guide');
  const status = document.getElementById('install-status');
  const standalone = window.matchMedia('(display-mode: standalone)');
  let promptEvent;

  const updateVisibility = () => {
    install.hidden = standalone.matches || navigator.standalone === true;
  };
  standalone.addEventListener?.('change',updateVisibility);
  updateVisibility();

  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    promptEvent = event;
  });
  function showGuide(message='') {
    status.textContent = message;
    status.hidden = !message;
    if (!guide.open) guide.showModal();
  }

  window.addEventListener('appinstalled',()=>{
    promptEvent=undefined;
    updateVisibility();
  });

  install.addEventListener('click',async()=>{
    if (!promptEvent) {
      showGuide();
      return;
    }
    const event=promptEvent;
    promptEvent=undefined;
    install.disabled=true;
    try {
      await event.prompt();
      const choice=await event.userChoice;
      if (choice.outcome==='accepted') {
        showGuide('Die App wurde zur Installation hinzugefügt. Unter Windows kannst du sie jetzt an die Taskleiste anheften.');
      }
    } catch {
      showGuide();
    } finally {
      install.disabled=false;
    }
  });
})();

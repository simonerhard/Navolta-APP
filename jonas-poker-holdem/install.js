'use strict';

const installButton = document.getElementById('installApp');
const installDialog = document.getElementById('installDialog');
const standalone = window.matchMedia('(display-mode: standalone)');
let installPrompt = null;

function updateInstallButton() {
  installButton.hidden = standalone.matches || navigator.standalone === true;
}

updateInstallButton();
standalone.addEventListener?.('change', updateInstallButton);
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  installButton.hidden = true;
});

function showInstallHelp() {
  const agent = navigator.userAgent;
  const appleMobile = /iPhone|iPad|iPod/i.test(agent) ||
    (/Macintosh/i.test(agent) && navigator.maxTouchPoints > 1);
  document.getElementById('androidInstall').hidden = appleMobile;
  document.getElementById('iosInstall').hidden = /Android/i.test(agent);
  installDialog.showModal();
}

installButton.addEventListener('click', async () => {
  const prompt = installPrompt;
  if (!prompt) {
    showInstallHelp();
    return;
  }
  installPrompt = null;
  try {
    await prompt.prompt();
  } catch {
    showInstallHelp();
  }
});

document.getElementById('closeInstall').addEventListener('click', () => installDialog.close());

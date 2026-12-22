/* Optional installation help – right aligned, non-blocking */
(()=>{
  'use strict';
  let deferredPrompt=null;
  const content={
    de:{title:'Auf dem Handy installieren',intro:'Optional: Bachem LOTO direkt vom Homebildschirm starten.',install:'Zum Homebildschirm',open:'Anleitung anzeigen',close:'Schliessen',optional:'Die Simulation funktioniert auch ohne Installation.',iphone:'iPhone: In Safari öffnen → Teilen → Zum Home-Bildschirm → Hinzufügen.',android:'Android: In Chrome öffnen → Menü ⋮ → App installieren / Zum Startbildschirm hinzufügen.',desktop:'Windows: In Edge öffnen → Menü ⋯ → Apps → Diese Website als App installieren. Danach an Taskleiste anheften.'},
    en:{title:'Install on your phone',intro:'Optional: launch Bachem LOTO directly from your home screen.',install:'Add to home screen',open:'Show instructions',close:'Close',optional:'The simulation also works without installation.',iphone:'iPhone: Open in Safari → Share → Add to Home Screen → Add.',android:'Android: Open in Chrome → menu ⋮ → Install app / Add to Home Screen.',desktop:'Windows: Open in Edge → menu ⋯ → Apps → Install this site as an app. Then pin to taskbar.'},
    it:{title:'Installa sul telefono',intro:'Opzionale: avvia Bachem LOTO dalla schermata Home.',install:'Aggiungi alla Home',open:'Mostra istruzioni',close:'Chiudi',optional:'La simulazione funziona anche senza installazione.',iphone:'iPhone: Apri in Safari → Condividi → Aggiungi alla schermata Home.',android:'Android: Apri in Chrome → menu ⋮ → Installa app / Aggiungi alla schermata Home.',desktop:'Windows: Apri in Edge → menu ⋯ → App → Installa questo sito come app. Poi aggiungi alla barra delle applicazioni.'},
    fr:{title:'Installer sur téléphone',intro:'Facultatif : accéder à Bachem LOTO depuis l’écran d’accueil.',install:'Ajouter à l’accueil',open:'Afficher la procédure',close:'Fermer',optional:'La simulation fonctionne aussi sans installation.',iphone:'iPhone : Ouvrir dans Safari → Partager → Sur l’écran d’accueil → Ajouter.',android:'Android : Ouvrir dans Chrome → menu ⋮ → Installer l’application / Ajouter à l’écran d’accueil.',desktop:'Windows : Ouvrir dans Edge → menu ⋯ → Applications → Installer ce site comme application, puis épingler à la barre des tâches.'}
  };
  function language(){return document.querySelector('#langSelect')?.value||document.querySelector('#lang')?.value||'de'}
  function labels(){return content[language()]||content.de}
  function platform(){const ua=navigator.userAgent||'';return /iPhone|iPad|iPod/i.test(ua)?'iphone':/Android/i.test(ua)?'android':'desktop'}
  function init(){
    if(document.getElementById('bachem-install-panel'))return;
    const host=document.querySelector('main')||document.body;
    const style=document.createElement('style');
    style.textContent='#bachem-install-panel{display:flex;align-items:center;gap:12px;width:min(350px,100%);margin:0 0 15px auto;padding:13px;border:1px solid #a9d7e8;border-radius:15px;background:#f3faff;box-shadow:0 3px 13px #082d4414;color:#16384e}#bachem-install-panel img{width:57px;height:57px;border-radius:12px;flex:none}#bachem-install-panel .install-text{flex:1;min-width:0}#bachem-install-panel .install-title{display:block;font-size:13px;font-weight:800;line-height:1.35}#bachem-install-panel .install-note{display:block;font-size:11px;color:#55778a;line-height:1.4;margin-top:3px}#bachem-install-panel button{font-size:12px;min-width:116px;border:0;border-radius:8px;background:#0878a8;color:#fff;padding:10px;font-weight:700;cursor:pointer}#bachem-install-panel button:hover{background:#00557b}#bachem-install-instructions{display:none;width:min(390px,100%);margin:-8px 0 18px auto;background:white;border:1px solid #add3e6;border-radius:12px;padding:15px;color:#17394d;box-shadow:0 8px 25px #1234}#bachem-install-instructions.open{display:block}#bachem-install-instructions p{font-size:13px;line-height:1.6;margin:8px 0}#bachem-install-instructions .muted-install{color:#6f8592;font-size:12px}@media(max-width:600px){#bachem-install-panel{width:min(330px,100%);margin-left:auto;margin-right:0;padding:10px;gap:9px}#bachem-install-panel img{width:45px;height:45px}#bachem-install-panel button{min-width:100px;font-size:11px}#bachem-install-instructions{margin-right:0}}';
    document.head.appendChild(style);
    const wrapper=document.createElement('div');
    wrapper.id='bachem-install-container';
    wrapper.innerHTML='<aside id="bachem-install-panel" aria-label="Bachem LOTO installieren"><img src="./icon.svg" alt="Bachem LOTO App-Symbol"><div class="install-text"><strong class="install-title"></strong><span class="install-note"></span></div><button type="button" id="installTrigger"></button></aside><section id="bachem-install-instructions" aria-live="polite"><strong id="installHeading"></strong><p id="installDevice"></p><p id="installDesktop"></p><p class="muted-install" id="installOptional"></p><button type="button" id="installDismiss" style="border:0;border-radius:8px;padding:8px 13px;background:#edf5fa;color:#145478;cursor:pointer"></button></section>';
    host.insertBefore(wrapper,host.firstChild);
    const panel=wrapper.querySelector('#bachem-install-panel');
    const steps=wrapper.querySelector('#bachem-install-instructions');
    function update(){
      const t=labels();
      wrapper.querySelector('.install-title').textContent=t.title;
      wrapper.querySelector('.install-note').textContent=t.intro;
      wrapper.querySelector('#installTrigger').textContent=t.install;
      wrapper.querySelector('#installHeading').textContent=t.open;
      wrapper.querySelector('#installDevice').textContent=t[platform()];
      wrapper.querySelector('#installDesktop').textContent=platform()==='desktop'?t.iphone+' '+t.android:t.desktop;
      wrapper.querySelector('#installOptional').textContent=t.optional;
      wrapper.querySelector('#installDismiss').textContent=t.close;
    }
    wrapper.querySelector('#installTrigger').addEventListener('click',async()=>{
      if(deferredPrompt){
        const prompt=deferredPrompt;deferredPrompt=null;
        try{await prompt.prompt();await prompt.userChoice;return}catch{}
      }
      steps.classList.toggle('open');
    });
    wrapper.querySelector('#installDismiss').addEventListener('click',()=>steps.classList.remove('open'));
    document.querySelector('#langSelect')?.addEventListener('change',update);
    document.querySelector('#lang')?.addEventListener('change',update);
    window.addEventListener('appinstalled',()=>{panel.style.display='none';steps.classList.remove('open')});
    update();
  }
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredPrompt=event});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
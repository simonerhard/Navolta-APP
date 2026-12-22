/* Navolta Bachem LOTO – install UI with platform-specific instructions */
(()=>{
'use strict';
let deferredPrompt=null, installed=false;
const messages={
de:{title:'Bachem LOTO als App installieren',button:'App installieren',ready:'Jetzt installieren',ios:'iPhone / iPad: In Safari öffnen, auf Teilen tippen und «Zum Home-Bildschirm» wählen.',android:'Android: In Chrome öffnen, Menü ⋮ → «App installieren» oder «Zum Startbildschirm hinzufügen».',pc:'Windows / PC: In Edge oder Chrome öffnen, Menü ⋯ → «Apps» → «Diese Website als App installieren». Anschliessend an die Taskleiste anheften.',hint:'Die App erhält ihr eigenes Symbol. Falls der Browser keinen Installationsdialog anbietet, die entsprechende Anweisung verwenden.',close:'Schliessen'},
en:{title:'Install Bachem LOTO as an app',button:'Install app',ready:'Install now',ios:'iPhone / iPad: Open in Safari, tap Share and choose Add to Home Screen.',android:'Android: Open in Chrome, menu ⋮ → Install app or Add to Home Screen.',pc:'Windows / PC: Open in Edge or Chrome, menu ⋯ → Apps → Install this site as an app. Pin it to the taskbar afterward.',hint:'The app has its own icon. If your browser does not offer an install prompt, follow the corresponding instructions.',close:'Close'},
it:{title:'Installa Bachem LOTO come app',button:'Installa app',ready:'Installa ora',ios:'iPhone / iPad: apri in Safari, tocca Condividi e scegli Aggiungi alla schermata Home.',android:'Android: apri in Chrome, menu ⋮ → Installa app o Aggiungi alla schermata Home.',pc:'Windows / PC: apri in Edge o Chrome, menu ⋯ → App → Installa questo sito come app. Poi aggiungi alla barra delle applicazioni.',hint:'L’app ha un’icona dedicata. Se il browser non propone l’installazione, segui le istruzioni corrispondenti.',close:'Chiudi'},
fr:{title:'Installer Bachem LOTO comme application',button:'Installer l’application',ready:'Installer maintenant',ios:'iPhone / iPad : ouvrir dans Safari, toucher Partager puis Sur l’écran d’accueil.',android:'Android : ouvrir dans Chrome, menu ⋮ → Installer l’application ou Ajouter à l’écran d’accueil.',pc:'Windows / PC : ouvrir dans Edge ou Chrome, menu ⋯ → Applications → Installer ce site comme application, puis épingler à la barre des tâches.',hint:'L’application possède sa propre icône. Si le navigateur ne propose pas d’installation, suivre les instructions correspondantes.',close:'Fermer'}};
function locale(){return document.querySelector('#langSelect')?.value||document.querySelector('#lang')?.value||'de'}
function copy(){return messages[locale()]||messages.de}
function platform(){let ua=navigator.userAgent||'';return /iPad|iPhone|iPod/i.test(ua)?'ios':/Android/i.test(ua)?'android':'pc'}
function addUI(){
 if(document.getElementById('bachem-install-panel'))return;
 const host=document.querySelector('.topline')?.parentElement||document.querySelector('main')||document.body;
 const panel=document.createElement('div');
 panel.id='bachem-install-panel';
 panel.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin:14px 0 18px;padding:13px 16px;background:linear-gradient(105deg,#f5fbff,#e7f4fb);border:1px solid #add5e9;border-radius:15px;box-shadow:0 4px 16px #0929420c';
 panel.innerHTML='<img src="./icon.svg" alt="Bachem LOTO App-Symbol" width="68" height="68" style="border-radius:14px;flex:none"><div style="flex:1;min-width:170px"><strong style="display:block;font-size:17px;color:#12334c">Bachem LOTO · Navolta AG</strong><span style="font-size:13px;color:#57758a" id="installCaption">Auf Handy oder PC installieren · Ersteller Simon Erhard</span></div><button id="bachemInstallButton" type="button" style="padding:13px 17px;border:0;border-radius:10px;background:#006f9d;color:#fff;font-weight:800">App installieren</button>';
 host.insertBefore(panel,host.firstChild);
 const dialog=document.createElement('div');
 dialog.id='bachemInstallModal';
 dialog.hidden=true;
 dialog.style.cssText='position:fixed;inset:0;z-index:10003;display:none;align-items:center;justify-content:center;background:#06233aba;padding:20px';
 dialog.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="bachemInstallTitle" style="background:#fff;color:#133147;max-width:460px;width:100%;border-radius:17px;padding:23px;box-shadow:0 15px 60px #0005"><div style="display:flex;align-items:center;gap:12px"><img src="./icon.svg" alt="" width="63" height="63"><strong id="bachemInstallTitle"></strong></div><p id="bachemInstallSteps" style="line-height:1.6;margin-top:16px"></p><p id="bachemInstallHint" style="font-size:13px;color:#567489;line-height:1.5"></p><button type="button" id="bachemCloseInstall" style="padding:11px 19px;background:#006f9d;color:#fff;border:0;border-radius:10px"></button></div>';
 document.body.appendChild(dialog);
 function update(){
   const t=copy();
   document.getElementById('bachemInstallButton').textContent=t.button;
   document.getElementById('bachemInstallTitle').textContent=t.title;
   document.getElementById('bachemInstallSteps').textContent=t[platform()];
   document.getElementById('bachemInstallHint').textContent=t.hint;
   document.getElementById('bachemCloseInstall').textContent=t.close;
 }
 function hide(){dialog.style.display='none';dialog.hidden=true}
 function show(){update();dialog.hidden=false;dialog.style.display='flex'}
 document.getElementById('bachemInstallButton').addEventListener('click',async()=>{
   if(deferredPrompt){const p=deferredPrompt;deferredPrompt=null;try{await p.prompt();await p.userChoice}catch{show()}return}
   show();
 });
 document.getElementById('bachemCloseInstall').addEventListener('click',hide);
 dialog.addEventListener('click',e=>{if(e.target===dialog)hide()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 document.querySelector('#langSelect')?.addEventListener('change',update);
 document.querySelector('#lang')?.addEventListener('change',update);
 update();
 if(installed){document.getElementById('bachemInstallButton').style.display='none'}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e});
window.addEventListener('appinstalled',()=>{installed=true;const btn=document.getElementById('bachemInstallButton');if(btn)btn.style.display='none'});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addUI,{once:true});else addUI();
})();

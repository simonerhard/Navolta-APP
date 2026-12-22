// Public client, Authorization Code + PKCE. Credentials stay in memory for this walk.
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const random=()=>b64(crypto.getRandomValues(new Uint8Array(48)));
let sdk;
function load(){
 if(window.Spotify?.Player)return Promise.resolve();
 if(!sdk)sdk=new Promise((ok,fail)=>{
  window.onSpotifyWebPlaybackSDKReady=ok;
  const el=document.createElement('script');el.src='https://sdk.scdn.co/spotify-player.js';
  el.onerror=()=>{sdk=null;fail(Error('Spotify SDK nicht erreichbar.'))};document.head.append(el)
 });
 return sdk
}
export function connectUI(root,activate){
 const q=s=>root.querySelector(s),msg=t=>q('#cfNote').textContent=t;
 const redirect=new URL('spotify.html',location.href).href;
 q('#cfRedirect').textContent=redirect;
 const id=q('#cfClient'),btn=q('#cfConnect'),play=q('#cfPlay');
 try{id.value=localStorage.getItem('cfClient48')||''}catch{}
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 let player,popup,listener,timer,serial=0,last=-1,gain=0;
 function reset(){
  serial++;clearInterval(timer);removeEventListener('message',listener);
  popup?.close();popup=null;player?.disconnect();player=null;
  play.hidden=true;btn.textContent='Spotify verbinden';id.disabled=false;last=-1;msg('')
 }
 function issue(t){reset();msg(t)}
 if(ios){btn.disabled=true;msg('iOS steuert die Spotify-Lautstärke am Gerät. Bitte für Spotify mit Raumpegel einen PC verwenden.')}
 btn.onclick=async()=>{
  if(player||popup){reset();return}
  const client_id=id.value.trim();
  if(!/^[a-f0-9]{32}$/i.test(client_id)){msg('Bitte die öffentliche Client-ID deiner eigenen Spotify-App eingeben.');return}
  if(!window.isSecureContext){msg('Bitte über HTTPS öffnen.');return}
  popup=open('about:blank','_blank','popup,width=530,height=730');
  if(!popup){msg('Bitte Pop-ups für die Anmeldung zulassen.');return}
  const run=++serial,verifier=random(),state=random();
  id.disabled=true;btn.textContent='Abbrechen';msg('Anmeldung bei Spotify …');
  const challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
  if(run!==serial)return;
  const redirect_uri=redirect;
  listener=async e=>{
   if(e.origin!==location.origin||e.source!==popup||e.data?.kind!=='cf-login'||e.data.state!==state)return;
   removeEventListener('message',listener);clearInterval(timer);
   if(!e.data.code){issue('Anmeldung abgebrochen.');return}
   let token,expiry,refresh;
   async function auth(args){
    const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',body:new URLSearchParams({client_id,...args})});
    if(!r.ok)throw Error('Anmeldung fehlgeschlagen. Client-ID und Redirect URI prüfen.');
    const t=await r.json();token=t.access_token;expiry=Date.now()+t.expires_in*1000-60000;refresh=t.refresh_token||refresh
   }
   try{
    await auth({grant_type:'authorization_code',code:e.data.code,redirect_uri,code_verifier:verifier});
    if(run!==serial)return;
    try{localStorage.setItem('cfClient48',client_id)}catch{}
    await load();if(run!==serial)return;
    activate();
    const p=player=new Spotify.Player({name:'Clever Fit · Rundgang',volume:gain,getOAuthToken:async cb=>{
     try{if(Date.now()>=expiry)await auth({grant_type:'refresh_token',refresh_token:refresh});if(run===serial)cb(token)}
     catch{if(run===serial)issue('Bitte Spotify erneut verbinden.')}
    }});
    for(const k of ['initialization_error','authentication_error','account_error','playback_error'])p.addListener(k,err=>{if(run===serial)issue(err.message)});
    p.addListener('ready',()=>{if(run!==serial)return;last=-1;btn.textContent='Trennen';play.hidden=false;msg('In Spotify unter Geräte «Clever Fit · Rundgang» wählen und Musik starten.')});
    p.addListener('not_ready',()=>{if(run===serial)msg('Gerät offline. Bitte erneut verbinden.')});
    p.addListener('player_state_changed',s=>{if(run===serial&&s){last=-1;msg((s.paused?'Pause · ':'')+(s.track_window.current_track?.name||'Spotify'))}});
    if(!await p.connect()&&run===serial)issue('Keine Verbindung zum Spotify-Player.')
   }catch(err){if(run===serial)issue(err.message)}
  };
  addEventListener('message',listener);
  popup.location='https://accounts.spotify.com/authorize?'+new URLSearchParams({response_type:'code',client_id,redirect_uri,state,scope:'streaming user-read-email user-read-private',code_challenge_method:'S256',code_challenge:challenge});
  timer=setInterval(()=>{if(popup?.closed)issue('Anmeldung beendet. Client-ID und Redirect URI prüfen.')},1500)
 };
 play.onclick=async()=>{try{await player.activateElement();await player.togglePlay()}catch{msg('Bitte zuerst in Spotify das Gerät «Clever Fit · Rundgang» wählen.')}};
 addEventListener('pagehide',reset);
 return {reset,level(v){
  gain=Math.round(v*100)/100;
  if(!player||play.hidden||last===gain)return;
  last=gain;const p=player;p.setVolume(gain).catch(()=>{if(player===p)issue('Lautstärkesteuerung nicht verfügbar.')})
 }}
}

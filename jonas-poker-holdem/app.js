'use strict';

const el=id=>document.getElementById(id);
const guests=['Maya','Kenji','Rafael'];
const venues=[
  {id:'club',title:'Altstadt Club',sb:5,bb:10,stack:500,chip:'#a83c3d',felt:'#164334',room:'altstadt-room.webp',style:-.055,names:['Jonas','Maya','Fitim','Kenji','Rafael'],legacy:[['Jonas','Fitim'],['Jonas',...guests]],outfits:['#6f4743','#41627e','#5d5440','#4d526b']},
  {id:'rhein',title:'Rheinlounge',sb:10,bb:20,stack:1000,chip:'#285c9a',felt:'#63282c',room:'rhein.webp',style:.015,names:['Jonas','Maya','Fitim','Kenji','Simon','Rafael'],legacy:[['Jonas','Fitim','Simon'],['Jonas','Maya','Simon','Rafael']],outfits:['#3c6162','#607358','#705243','#324d5d','#6e4749']},
  {id:'deck',title:'Skydeck Basel',sb:25,bb:50,stack:2500,chip:'#69399c',felt:'#223c66',room:'skydeck.webp',style:.075,names:['Jonas','Simon','Maya','Fitim','Kenji','Michelle','Rafael'],legacy:[['Jonas','Simon','Fitim','Michelle']],outfits:['#647698','#5d477c','#575667','#51697e','#4f638b','#62537b']},
  {id:'terrasse',title:'Final-Lounge',sb:15,bb:30,stack:1500,chip:'#985b24',felt:'#40372b',room:'final-lounge.webp',style:.04,names:['Jonas','Simon','Maya','Fitim','Kenji','Michelle','Rafael'],legacy:[['Jonas','Simon','Fitim','Michelle']],outfits:['#293754','#5e2637','#33332d','#4b443d','#694132','#1e3a46']}
];
const bodyPhoto=name=>name.toLowerCase()+'-seat.webp';
const states=new Map();
const milestones=[2,3,4];
const countedHands=new WeakMap();
const sessionKey='jonas-poker-session-v1';
const profileKey='jonas-poker-profile-v1';
const defaultAvatar='jonas.webp';
function readStored(key) {
  try {return JSON.parse(localStorage.getItem(key));} catch {return null;}
}
const storedProfile=readStored(profileKey);
function playerName(value) {
  return typeof value==='string'?Array.from(value.trim()).slice(0,32).join(''):'';
}
const profile={
  name:playerName(storedProfile?.name)||'Jonas',
  photo:typeof storedProfile?.photo==='string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(storedProfile.photo)?storedProfile.photo:''
};
function wonTable(table) {
  return table?.done && table.players[0].stack>0 &&
    table.players.slice(1).every(player=>player.stack===0);
}
function restoreTable(venue,saved) {
  const current=Poker.Table.restore(venue,saved);
  if(current) return current;
  const names=venue.legacy.find(roster=>roster.length===saved?.players?.length);
  const prior=names?Poker.Table.restore({...venue,names},saved):null;
  if(!prior) return null;
  const byName=new Map(prior.players.map(player=>[player.name,player]));
  const indexes=names.map(name=>venue.names.indexOf(name));
  prior.dealer=indexes[prior.dealer];
  prior.actor=prior.actor<0?-1:indexes[prior.actor];
  prior.pending=new Set([...prior.pending].map(index=>indexes[index]));
  prior.players=venue.names.map((name,i)=>{
    const existing=byName.get(name);
    if(existing) {existing.i=i;return existing;}
    return {name,i,stack:venue.stack,bet:0,total:0,folded:true,cards:[],last:'Ab nächster Hand',actedAt:null,rank:null};
  });
  prior.venue=venue;
  return prior;
}
const storedSession=readStored(sessionKey);
const prizeContents={
  club:'Leder-Notizbuch und Metall-Kugelschreiber',
  rhein:'Isolierflasche und Edelstahl-Thermobecher',
  deck:'Leder-Reiseetui und Kartenetui',
  terrasse:'Champagnerflasche · Kubanische Zigarre · Rolex-Uhr'
};
function savedPrizes(session) {
  return venues.filter(venue=>{
    if(venue.id==='terrasse' && session?.finalAwarded===true) return true;
    if(Array.isArray(session?.tableAwards) && session.tableAwards.includes(venue.id)) return true;
    const saved=session?.tables?.[venue.id];
    const legacy=venue.legacy.find(names=>names.length===saved?.players?.length);
    return wonTable(Poker.Table.restore(legacy?{...venue,names:legacy}:venue,saved));
  }).map(venue=>venue.id);
}
const trophies=new Set(savedPrizes(storedSession));
let lastVenueId=storedSession?.lastVenue||'';
const wins=Object.fromEntries(venues.map(venue=>[venue.id,0]));
const savedWins=storedSession?.wins||readStored('jonas-poker-career-v1');
for(const venue of venues) {
  const count=savedWins?.[venue.id];
  if(Number.isSafeInteger(count) && count>=0) wins[venue.id]=count;
  const restored=restoreTable(venue,storedSession?.tables?.[venue.id]);
  if(restored) {
    restored.players[0].name=profile.name;
    states.set(venue.id,restored);
    if(restored.done) countedHands.set(restored,restored.number);
  }
}
function sessionData() {
  const tables=Object.fromEntries([...states].map(([id,state])=>[id,state.snapshot()]));
  return {wins,lastVenue:lastVenueId,tables,finalAwarded:trophies.has('terrasse'),tableAwards:[...trophies]};
}
function persistSession() {
  const notice=el('saveStateNotice');
  try {
    localStorage.setItem(sessionKey,JSON.stringify(sessionData()));
    notice.hidden=true;
  } catch {
    notice.textContent='Dieser Browser konnte den Spielstand nicht speichern.';
    notice.hidden=false;
  }
}
let dealerTimer=0;
let dealPhaseTimer=0;
let shuffling=false;
const stages=['Preflop','Flop','Turn','River'];
let table=null;
let botTimer=0;
let audio=null;
let sound=false;
let betKey='';
let lastBoard='';
let lastPocket='';
let pocketCards=[];
let lifted=false;
let peekPointer=null;
let peekTimer=0;
let suppressPeekClick=false;
let seats=[];
let trickTimer=0;
const number=n=>new Intl.NumberFormat('de-CH').format(n);
function cardNode(card,reverse=false) {
  const node=document.createElement('span');
  node.className='card';
  if(reverse) {
    node.classList.add('cover');
    node.setAttribute('role','img');
    node.setAttribute('aria-label','Verdeckte Navolta-Karte');
  } else if(!card) {
    node.classList.add('empty');
    node.setAttribute('aria-hidden','true');
  } else {
    if(card.suit==='♥' || card.suit==='♦') node.classList.add('red');
    node.textContent=({11:'B',12:'D',13:'K',14:'A'})[card.rank]||card.rank;
    const suit=document.createElement('em');
    suit.textContent=card.suit;
    node.append(suit);
  }
  return node;
}
function paintCards(container,cards,slots=cards.length,covered=false) {
  container.replaceChildren(...Array.from({length:slots},(_,i)=>cardNode(cards[i],covered)));
}
function tone(kind) {
  if(!sound || !audio) return;
  const now=audio.currentTime;
  const freqs=kind==='win'?[392,523,660]:kind==='trick'?[230,300,345,292]:kind==='chips'?[185,280]:[112];
  for(const [i,hz] of freqs.entries()) {
    const wave=audio.createOscillator();
    const gain=audio.createGain();
    const start=now+i*(kind==='win'?.075:.023);
    wave.type=kind==='win'?'sine':'triangle';
    wave.frequency.setValueAtTime(hz,start);
    wave.frequency.exponentialRampToValueAtTime(hz*.82,start+.09);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(.11,start+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,start+.13);
    wave.connect(gain).connect(audio.destination);
    wave.start(start);
    wave.stop(start+.15);
  }
}
el('sound').onclick=async()=>{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio) return;
  audio ||= new Audio();
  sound=!sound;
  if(sound) {
    try {await audio.resume();} catch {sound=false;}
  }
  el('sound').textContent=sound?'Ton an':'Ton aus';
  el('sound').setAttribute('aria-pressed',String(sound));
  if(sound) tone('chips');
};
el('help').onclick=()=>el('rules').showModal();
el('closeRules').onclick=()=>el('rules').close();

function theme(node,venue) {
  node.style.setProperty('--room','url("'+venue.room+'")');
  node.style.setProperty('--chip',venue.chip);
  node.style.setProperty('--felt',venue.felt);
}
const make=(tag,cls,value)=>Object.assign(document.createElement(tag),{className:cls,textContent:value});
function isUnlocked(index) {
  return venues.slice(0,index).every((venue,i)=>wins[venue.id]>=milestones[i]);
}
function resumeVenue() {
  const previous=venues.findIndex(venue=>venue.id===lastVenueId);
  if(previous>=0 && isUnlocked(previous)) return venues[previous];
  return venues.filter((_,index)=>isUnlocked(index)).at(-1);
}
function paintLobby() {
  const resume=resumeVenue();
  el('continueGame').textContent=states.has(resume.id)?'Weiterspielen · '+resume.title:'Spielen · '+resume.title;
  el('continueGame').onclick=()=>enter(resume);
  el('lobbyGift').hidden=trophies.size===0;
  const unlocked=venues.filter((_,index)=>isUnlocked(index)).length;
  el('careerSummary').textContent=unlocked+' von '+venues.length+' Tischen frei · '+Object.values(wins).reduce((a,b)=>a+b,0)+' gewonnene Hände';
  el('venues').replaceChildren(...venues.map((venue,index)=>{
    const button=make('button','venue','');
    button.type='button';
    button.disabled=!isUnlocked(index);
    theme(button,venue);
    const caption=make('span','','');
    caption.append(make('b','',(index+1)+'. '+venue.title),make('small','','Blinds '+venue.sb+'/'+venue.bb+' · '+number(venue.stack)+' Chips'));
    const progress=button.disabled?'Freispielen: '+milestones[index-1]+' Siege bei '+venues[index-1].title:
      trophies.has(venue.id)?'Tisch gewonnen · Geschenk erhalten':venue.id==='terrasse'?'Ziel: Finaltisch gewinnen':
      Math.min(wins[venue.id],milestones[index])+' / '+milestones[index]+' Siege'+(wins[venue.id]>=milestones[index]?' · Ziel erreicht':'');
    caption.append(make('small','',progress));
    const chip=make('span','chip',venue.bb);
    chip.setAttribute('aria-hidden','true');
    button.append(caption,chip);
    button.onclick=()=>enter(venue);
    return button;
  }));
}
function recordWin() {
  if(!table.done || countedHands.get(table)===table.number) return false;
  countedHands.set(table,table.number);
  const won=table.winners.some(w=>w.player.i===0);
  if(!won) return false;
  wins[table.venue.id]++;
  return wins[table.venue.id]===milestones[venues.indexOf(table.venue)];
}
paintLobby();
paintProfile();
function enter(venue) {
  if(!isUnlocked(venues.indexOf(venue))) return;
  const newTable=!states.has(venue.id);
  if(newTable) {
    const state=new Poker.Table(venue);
    state.start();
    states.set(venue.id,state);
  }
  table=states.get(venue.id);
  table.players[0].name=profile.name;
  lastVenueId=venue.id;
  clearTalk();
  theme(el('game'),venue);
  el('lobby').hidden=true;
  el('game').hidden=false;
  el('venueTitle').textContent=venue.title;
  el('blinds').textContent='Blinds '+venue.sb+'/'+venue.bb+' · '+venue.names.length+' Plätze';
  el('scene').classList.toggle('crowded',venue.names.length>4);
  el('scene').classList.toggle('final-table',venue.id==='terrasse');
  el('scene').classList.add('has-characters');
  el('scene').dataset.venue=venue.id;
  el('scene').style.setProperty('--opponent-count',venue.names.length-1);
  seats=table.players.slice(1).map(p=>buildSeat(p,venue));
  el('opponents').replaceChildren(...seats.map(seat=>seat.node));
  layoutSeats();
  selectView(null);
  stopTrick();
  resetPeek();
  lastBoard='';
  lastPocket='';
  betKey='';
  el('back').focus({preventScroll:true});
  applyLook(0,0);
  if(newTable) showDealer();
  else {render();schedule();}
}
el('back').onclick=()=>{
  clearTimeout(botTimer);
  stopDealer();
  clearTalk();
  stopTrick();
  resetPeek();
  table=null;
  el('game').hidden=true;
  el('lobby').hidden=false;
  paintLobby();
  el('continueGame').focus();
};
function buildSeat(p,venue) {
  const node=make('div','seat','');
  const portrait=make('div','portrait','');
  const bodySource=bodyPhoto(p.name);
  const body=document.createElement('img');
  body.className='full-body';
  body.src=bodySource;
  body.alt='';
  const alternate=document.createElement('img');
  alternate.className='full-body alternate-pose';
  alternate.alt='';
  alternate.onload=()=>portrait.classList.add('pose-ready');
  alternate.onerror=()=>portrait.classList.remove('pose-ready');
  const outfit=make('span','outfit','');
  outfit.style.setProperty('--fabric',venue.outfits[p.i-1]);
  outfit.style.setProperty('--jacket','url("'+bodySource.replace('.webp','-jacket.webp')+'")');
  portrait.append(body,alternate,outfit);
  node.classList.add('has-body');
  node.dataset.character=p.name.toLowerCase();
  portrait.dataset.image=bodySource;
  if(p.name==='Simon' || p.name==='Fitim') {
    const smoke=make('span','smoke','');
    smoke.setAttribute('aria-hidden','true');
    smoke.append(make('i','',''),make('i','',''),make('i','',''));
    portrait.append(smoke);
  }
  const gesture=document.createElement('img');
  gesture.alt='';
  gesture.className='gesture';
  gesture.src='hand.webp';
  portrait.append(gesture);
  const tag=make('div','tag','');
  const name=make('b','','');
  const choose=make('button','choose-seat','');
  choose.type='button';
  choose.setAttribute('aria-label',p.name+' ansehen');
  choose.onclick=()=>selectView(p.i);
  choose.append(name);
  const dealer=make('span','dealer-token','D');
  dealer.setAttribute('aria-label','Dealer-Button');
  dealer.hidden=true;
  const stack=make('span','','');
  const last=make('span','','');
  tag.append(choose,dealer,stack,last);
  const cards=make('div','cards','');
  node.append(portrait,tag,cards);
  return {node,name,stack,last,cards,dealer,choose,cardKey:'',actionKey:''};
}
function updateSeat(seat,p) {
  const active=table.actor===p.i;
  seat.node.classList.toggle('active',active);
  seat.node.classList.toggle('out',p.folded);
  seat.name.textContent=p.name;
  seat.dealer.hidden=p.i!==table.dealer;
  seat.stack.textContent=number(p.stack)+' Chips';
  seat.last.textContent=p.rank?Poker.handNames[p.rank[0]]:p.last;
  seat.last.hidden=!seat.last.textContent;
  const covered=!p.folded && !table.done;
  const cards=table.showdown && p.rank || covered?p.cards:[];
  const key=JSON.stringify([cards,covered]);
  if(seat.cardKey!==key) {
    paintCards(seat.cards,cards,cards.length,covered);
    seat.cardKey=key;
  }
  const winner=table.done && table.winners.some(w=>w.player===p);
  const raised=/^(Bet|Raise|All-in)/.test(p.last);
  const mood=winner?'smile':p.folded?'fold':raised?'pokerface':active?'focus':p.last==='Check'?'relaxed':'idle';
  if(seat.node.dataset.mood!==mood) {
    seat.node.dataset.mood=mood;
    const portrait=seat.node.querySelector('.portrait');
    const variant=portrait.querySelector('.alternate-pose');
    portrait.classList.remove('pose-ready');
    if(variant && (mood==='smile' || mood==='pokerface')) {
      variant.src=portrait.dataset.image.replace('.webp','-'+mood+'.webp');
    } else if(variant) {
      variant.removeAttribute('src');
    }
  }
  const actionKey=[table.number,table.street,p.last,p.bet,winner].join('/');
  if(actionKey===seat.actionKey) return;
  seat.actionKey=actionKey;
  delete seat.node.dataset.reaction;
  const reaction=winner?'win':p.last==='Fold'?'fold':p.last==='Check'?'check':p.last.startsWith('All-in ')?'all-in':/^(Bet|Raise)/.test(p.last)?'raise':p.last.startsWith('Call')?'chips':'';
  if(reaction) requestAnimationFrame(()=>{
    if(seat.actionKey===actionKey) seat.node.dataset.reaction=reaction;
  });
}
function replaceCardsIfChanged(node,cards,slots,previous) {
  const key=JSON.stringify(cards);
  if(key!==previous) paintCards(node,cards,slots);
  return key;
}
function render() {
  const hero=table.players[0];
  const unlockedNow=recordWin();
  const awardId=table.venue.id;
  const awardNow=!trophies.has(awardId) && wonTable(table);
  if(awardNow) trophies.add(awardId);
  persistSession();
  el('tableGift').hidden=!trophies.has(awardId);
  if(awardNow) queueMicrotask(()=>openGift(awardId));
  const venueIndex=venues.indexOf(table.venue);
  const nextVenue=venues[venueIndex+1];
  el('promote').hidden=shuffling || !table.done || !nextVenue || !isUnlocked(venueIndex+1);
  if(nextVenue) el('promote').textContent='Weiter: '+nextVenue.title;
  el('hand').textContent='Hand '+table.number;
  el('heroDealer').hidden=table.dealer!==0;
  el('heroStack').textContent=number(hero.stack)+' Chips'+(hero.last?' · '+hero.last:'');
  const pot=table.done?table.winners.reduce((sum,w)=>sum+w.gain,0):table.pot;
  const potText=(table.done?'Ausbezahlt ':'Pot ')+number(pot);
  if(el('pot').textContent!==potText) {
    el('pot').textContent=potText;
    const chip=el('potChip');
    chip.classList.remove('bump');
    requestAnimationFrame(()=>chip.classList.add('bump'));
  }
  el('potChip').textContent=table.venue.bb;
  el('street').textContent=table.done?(table.showdown?'Showdown':'Hand beendet'):stages[table.street];
  lastBoard=replaceCardsIfChanged(el('board'),table.board,5,lastBoard);
  const pocketKey=JSON.stringify([table.venue.id,table.number,hero.cards]);
  if(pocketKey!==lastPocket) {
    pocketCards=hero.cards;
    resetPeek();
    lastPocket=pocketKey;
  }
  el('peek').disabled=shuffling || !pocketCards.length;
  el('trick').disabled=shuffling || !el('trickView').hidden;
  table.players.slice(1).forEach((p,i)=>updateSeat(seats[i],p));
  const yourTurn=!shuffling && !table.done && table.actor===0;
  const options=yourTurn?table.options():null;
  el('actions').hidden=!yourTurn;
  el('betLine').hidden=!options?.canRaise;
  el('next').hidden=shuffling || !table.done;
  if(shuffling) {
    el('status').textContent=el('dealerCaption').textContent;
  } else if(table.done) {
    const seriesDone=!hero.stack || table.players.filter(p=>p.stack).length<2;
    el('next').textContent=seriesDone?'Tisch neu starten':'Nächste Hand';
    const result=table.winners.map(({player,gain})=>player.name+' +'+number(gain)+(player.rank?' ('+Poker.handNames[player.rank[0]]+')':'')).join(' · ');
    el('status').textContent=(result||'Einsätze zurückgegeben')+(seriesDone?(hero.stack?' · '+hero.name+' gewinnt den Tisch.':' · '+hero.name+' hat keine Chips mehr.'):'');
    if(unlockedNow && nextVenue) el('status').textContent+=' · '+nextVenue.title+' freigeschaltet.';
    if(awardNow) el('status').textContent+=awardId==='terrasse'?' · Fitim hat ein Geschenk für dich.':' · Simon und Michelle haben ein Geschenk für dich.';
  } else {
    el('status').textContent=yourTurn?hero.name+' ist am Zug.':table.players[table.actor].name+' ist am Zug …';
  }
  if(!options) {betKey='';return;}
  el('call').textContent=options.call?'Call '+number(options.call):'Check';
  el('raise').disabled=!options.canRaise;
  if(!options.canRaise) {el('raise').textContent='Raise';return;}
  const key=[table.number,table.street,options.min,options.max].join('/');
  const slider=el('bet');
  if(key!==betKey) {
    slider.min=options.min;
    slider.max=options.max;
    slider.value=options.min;
    betKey=key;
  }
  paintAmount();
}
function paintAmount() {
  const options=table?.options();
  if(!options?.canRaise) return;
  const value=Number(el('bet').value);
  el('amount').textContent=number(value)+' Chips';
  el('raise').textContent=(value===options.max?'All-in':options.current?'Raise':'Bet')+' '+number(value);
}
el('bet').oninput=paintAmount;
function action(kind,target) {
  if(shuffling || table?.actor!==0) return;
  const actor=table.players[0];
  const before=turnSnapshot(actor);
  if(!table.act(kind,target)) return;
  reactToTurn(actor,before);
  tone(table.done && table.winners.some(w=>w.player.i===0)?'win':kind==='fold'?'deal':'chips');
  render();
  schedule();
}
el('fold').onclick=()=>action('fold');
el('call').onclick=()=>action('call');
el('raise').onclick=()=>action('raise',Number(el('bet').value));
el('next').onclick=()=>{
  if(shuffling || !table?.done) return;
  if(!table.start()) {
    states.delete(table.venue.id);
    enter(table.venue);
    return;
  }
  showDealer();
};
el('promote').onclick=()=>{
  if(table?.done) {
    const next=venues[venues.indexOf(table.venue)+1];
    if(next) enter(next);
  }
};
function stopDealer() {
  clearTimeout(dealPhaseTimer);
  clearTimeout(dealerTimer);
  shuffling=false;
  el('dealer').hidden=true;
}
function showDealer() {
  stopDealer();
  clearTalk();
  shuffling=true;
  el('dealerCaption').textContent='Dealer mischt die Karten …';
  el('dealer').hidden=false;
  render();
  tone('trick');
  dealPhaseTimer=setTimeout(()=>{
    el('dealerCaption').textContent='Dealer teilt verdeckt aus …';
    el('status').textContent=el('dealerCaption').textContent;
    tone('deal');
  },1430);
  dealerTimer=setTimeout(()=>{
    stopDealer();
    render();
    if(table.number===1) {
      const greeter=table.venue.id==='terrasse'?'Fitim':table.venue.id==='rhein'?'Simon':'Dealerin';
      speakLine(greeter,'welcome',true);
    }
    schedule();
  },2490);
}
function schedule() {
  clearTimeout(botTimer);
  if(shuffling || !table || table.done || table.actor===0) return;
  const active=table;
  botTimer=setTimeout(()=>{
    if(table!==active || table.done || table.actor===0) return;
    const actor=table.players[table.actor];
    const before=turnSnapshot(actor);
    if(!table.bot()) return;
    reactToTurn(actor,before);
    tone(table.done && table.winners.some(w=>w.player.i===0)?'win':'chips');
    render();
    schedule();
  },540+Math.round(Math.random()*370));
}
function showPocket(open) {
  lifted=open && pocketCards.length>0;
  el('peek').setAttribute('aria-pressed',String(lifted));
  paintCards(el('pocket'),pocketCards,2,!lifted && pocketCards.length>0);
  const description=[...el('pocket').children].map(card=>card.textContent).join(', ');
  el('peek').setAttribute('aria-label',lifted?'Karten zurücklegen. '+description:'Karten anheben');
  el('peek').querySelector('.peek-label').textContent=lifted?'Zurücklegen':'Karten anheben';
}
function resetPeek() {
  clearTimeout(peekTimer);
  peekPointer=null;
  suppressPeekClick=false;
  showPocket(false);
}
function liftOnHold() {
  if(!peekPointer || peekPointer.held) return;
  peekPointer.held=true;
  showPocket(true);
}
el('peek').addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0 || !pocketCards.length) return;
  suppressPeekClick=false;
  peekPointer={id:e.pointerId,y:e.clientY,held:false};
  el('peek').setPointerCapture(e.pointerId);
  peekTimer=setTimeout(liftOnHold,150);
});
el('peek').addEventListener('pointermove',e=>{
  if(peekPointer?.id===e.pointerId && peekPointer.y-e.clientY>7) liftOnHold();
});
for(const type of ['pointercancel','lostpointercapture','pointerup']) {
  el('peek').addEventListener(type,e=>{
    if(peekPointer?.id!==e.pointerId) return;
    clearTimeout(peekTimer);
    suppressPeekClick=peekPointer.held || type!=='pointerup';
    if(suppressPeekClick) showPocket(false);
    peekPointer=null;
  });
}
el('peek').addEventListener('click',e=>{
  if(e.detail===0 || !suppressPeekClick) showPocket(!lifted);
  suppressPeekClick=false;
});
function stopTrick() {
  clearTimeout(trickTimer);
  el('trick').disabled=shuffling;
  el('trickView').hidden=true;
}
el('trick').onclick=()=>{
  if(shuffling || !table || !el('trickView').hidden) return;
  el('trick').disabled=true;
  el('trickView').dataset.move=el('trickChoice').value;
  for(const chip of el('trickView').querySelectorAll('.chip')) chip.textContent=table.venue.bb;
  el('trickView').hidden=false;
  tone('trick');
  trickTimer=setTimeout(stopTrick,1960);
};
let viewX=0;
let viewY=0;
let lookDrag=null;
let viewedPerson=null;
let sightOrder=[];
const ring={
  4:[[14,57],[29,34],[71,34],[86,57]],
  5:[[13,59],[17,43],[30,33],[71,34],[87,59]],
  6:[[13,61],[17,44],[29,33],[71,33],[83,44],[87,61]]
};
function layoutSeats() {
  const positions=ring[seats.length];
  const left=[];
  const right=[];
  seats.forEach((seat,i)=>{
    const [x,y]=positions[i];
    seat.node.style.setProperty('--seat-x',x+'%');
    seat.node.style.setProperty('--seat-y',y+'%');
    seat.node.style.setProperty('--seat-depth',((y-30)/40).toFixed(3));
    (x<50?left:right).push(i+1);
  });
  sightOrder=[...left,'dealer',...right,0];
}
function selectView(person) {
  viewedPerson=person;
  const scene=el('scene');
  scene.dataset.view=person===null?'overview':person==='dealer'?'dealer':person===0?'hero':'player';
  for(const [i,seat] of seats.entries()) {
    const visible=person===null || person===i+1;
    seat.node.hidden=!visible;
    seat.choose.setAttribute('aria-pressed',String(person===i+1));
  }
  el('dealerSeat').hidden=person!==null && person!=='dealer';
  el('viewHero').hidden=person!==null && person!==0;
  el('lookOverview').disabled=person===null;
  el('lookLabel').textContent=person===null?'Tischübersicht':person==='dealer'?'Dealerin':table.players[person].name;
  applyLook(0,0);
}
function lookAround(step) {
  if(!sightOrder.length) return;
  const at=sightOrder.indexOf(viewedPerson);
  const next=at<0?(step>0?0:sightOrder.length-1):(at+step+sightOrder.length)%sightOrder.length;
  selectView(sightOrder[next]);
}
el('viewDealer').onclick=()=>selectView('dealer');
el('viewHero').onclick=()=>selectView(0);
el('lookPrevious').onclick=()=>lookAround(-1);
el('lookNext').onclick=()=>lookAround(1);
el('lookOverview').onclick=()=>selectView(null);
function applyLook(x,y) {
  viewX=Math.max(-1,Math.min(1,x));
  viewY=Math.max(-1,Math.min(1,y));
  const scene=el('scene');
  for(const [key,value] of Object.entries({
    '--dx':viewX*24+'px','--dy':viewY*13+'px',
    '--seatx':viewX*11+'px','--seaty':viewY*6+'px','--seat-rot':viewX*4+'deg',
    '--feltx':viewX*-7+'px','--felty':viewY*-4+'px','--felt-rot':viewX*-3+'deg'
  })) scene.style.setProperty(key,value);
}
const look=el('scene');
look.addEventListener('pointerdown',e=>{
  if(e.target.closest('button') || !e.isPrimary || e.button!==0) return;
  lookDrag={id:e.pointerId,x:e.clientX,y:e.clientY,viewX,viewY};
  look.setPointerCapture(e.pointerId);
  look.classList.add('looking');
});
look.addEventListener('pointermove',e=>{
  if(lookDrag?.id!==e.pointerId) return;
  applyLook(lookDrag.viewX+(e.clientX-lookDrag.x)/95,lookDrag.viewY+(e.clientY-lookDrag.y)/65);
});
for(const type of ['pointerup','pointercancel','lostpointercapture']) look.addEventListener(type,e=>{
  if(lookDrag?.id!==e.pointerId) return;
  const dx=e.clientX-lookDrag.x;
  const dy=e.clientY-lookDrag.y;
  lookDrag=null;
  look.classList.remove('looking');
  if(type==='pointerup' && Math.abs(dx)>41 && Math.abs(dx)>Math.abs(dy)) lookAround(dx<0?1:-1);
});
look.addEventListener('keydown',e=>{
  if(e.target!==look) return;
  const shifts={ArrowUp:[0,-.2],ArrowDown:[0,.2]};
  if(e.key==='Home') {e.preventDefault();selectView(null);return;}
  if(e.key==='ArrowLeft' || e.key==='ArrowRight') {e.preventDefault();lookAround(e.key==='ArrowLeft'?-1:1);return;}
  const shift=shifts[e.key];
  if(!shift) return;
  e.preventDefault();
  applyLook(viewX+shift[0],viewY+shift[1]);
});


const defaultMusic='https://open.spotify.com/playlist/37i9dQZF1DWV7EzJMK2FUI';
let musicSelection=defaultMusic;
function spotifyEntity(raw) {
  try {
    const url=new URL(raw);
    if(url.origin!=='https://open.spotify.com' || url.username || url.password) return null;
    const match=url.pathname.match(/^\/(?:intl-[a-z]{2}\/)?(?:embed\/)?(playlist|track|album|artist)\/([a-zA-Z0-9]{22})\/?$/);
    return match ? match[1]+'/'+match[2] : null;
  } catch {return null;}
}
function loadMusic(value) {
  const entity=spotifyEntity(value);
  if(!entity) {
    el('musicStatus').textContent='Bitte einen Spotify-Link zu einem Song, Album, Künstler oder einer Playlist einsetzen.';
    return;
  }
  musicSelection='https://open.spotify.com/'+entity;
  const iframe=document.createElement('iframe');
  iframe.title='Spotify-Musikplayer';
  iframe.src='https://open.spotify.com/embed/'+entity;
  iframe.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
  el('spotifyPlayer').replaceChildren(iframe);
  el('openSpotify').href=musicSelection;
  el('musicStatus').textContent='';
}
el('musicToggle').onclick=()=>{
  const open=el('music').hidden;
  el('music').hidden=!open;
  el('musicToggle').setAttribute('aria-expanded',String(open));
  if(open && !el('spotifyPlayer').firstChild) loadMusic(musicSelection);
};
el('musicForm').onsubmit=e=>{
  e.preventDefault();
  loadMusic(el('musicUrl').value.trim()||defaultMusic);
};
el('stopMusic').onclick=()=>{
  el('spotifyPlayer').replaceChildren();
  el('music').hidden=true;
  el('musicToggle').setAttribute('aria-expanded','false');
  el('musicToggle').focus();
};

const tableLines={
  gift:['Gratulation zum Sieg! Dieses Geschenk ist von der Navolta AG.'],
  welcome:['Die Karten sind ausgeteilt. Viel Glück euch allen.','Willkommen am Tisch. Die erste Hand läuft.','Die Runde ist eröffnet.'],
  fold:['Die Hand lasse ich euch.','Für mich ist diese Runde vorbei.','Ich warte auf die nächste Hand.','Da bin ich raus.'],
  check:['Ich schiebe.','Mal sehen, was als Nächstes kommt.','Von mir kein Einsatz.','Du bist dran.'],
  call:['Ich bin dabei.','Den Einsatz gehe ich mit.','Ich möchte die nächste Karte sehen.','Gut, ich bezahle.'],
  raise:['Ich erhöhe. Wer geht mit?','Ich lege noch etwas drauf.','Machen wir die Runde etwas grösser.','Jetzt gibt es einen neuen Einsatz.'],
  allin:['Alles in die Mitte.','Ich bin all-in.','Der ganze Stapel geht rein.'],
  win:['Der Pot geht an mich.','Danke für die Runde.','Das war eine gute Hand.','Gut gespielt. Nächste Runde?']
};
const houseLines={
  'Simon:welcome':['Schön, dass du da bist, Jonas. Viel Glück am Tisch.','Willkommen in meiner Runde. Jetzt sprechen die Karten.'],
  'Simon:raise':['Als Gastgeber darf ich auch mal erhöhen.','Ich erhöhe. Schauen wir, wer mitgeht.'],
  'Fitim:welcome':['Jonas, willkommen im Finale. Spielen wir eine gute Runde.','Da bist du ja, Jonas. Ich bin gespannt auf deine erste Hand.'],
  'Fitim:call':['Ich schaue mir die nächste Karte an, Jonas.','Ich gehe mit. Zeig, was du hast.'],
  'Fitim:win':['Gute Runde. Die nächste kann ganz anders laufen.','Den Pot nehme ich. Weiter geht’s.'],
  'Michelle:call':['Ich gehe mit. Die nächste Karte möchte ich sehen.','Ich bleibe dabei.'],
  'Michelle:win':['Den Pot nehme ich mit. Gut gespielt.','Das war knapp. Spielen wir weiter?'],
  'Jonas:raise':['Ich mache den Pot ein bisschen grösser.','Ich erhöhe. Wer bleibt dabei?']
};
let voiceEnabled=false;
let lastLineAt=-Infinity;
let lastUtterance=null;
const recentLines=new Map();
const heardLines=[];
function clearTalk() {
  el('speaker').textContent='';
  el('spoken').textContent='';
  lastLineAt=-Infinity;
  if(voiceEnabled) window.speechSynthesis?.cancel();
  lastUtterance=null;
}
function speakLine(name,kind,force=false) {
  const time=performance.now();
  if(!force && time-lastLineAt<2800) return;
  const key=name+':'+kind;
  const pool=[...(houseLines[key]||[]),...(tableLines[kind]||[])];
  if(!pool.length) return;
  const usable=pool.filter(line=>line!==recentLines.get(key) && !heardLines.includes(line));
  const choices=usable.length?usable:pool.filter(line=>line!==recentLines.get(key));
  const chosen=choices[Math.floor(Math.random()*choices.length)]||pool[0];
  recentLines.set(key,chosen);
  heardLines.push(chosen);
  const line=chosen.replace(/\bJonas\b/g,()=>profile.name);
  if(heardLines.length>4) heardLines.shift();
  lastLineAt=time;
  el('speaker').textContent=name;
  el('spoken').textContent='«'+line+'»';
  if(!voiceEnabled || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try {
    window.speechSynthesis.cancel();
    const utterance=new window.SpeechSynthesisUtterance(line);
    const local=window.speechSynthesis.getVoices().filter(v=>v.localService && /^de([-_]|$)/i.test(v.lang));
    const preferred=local.filter(v=>/^de[-_]ch$/i.test(v.lang));
    const voices=preferred.length?preferred:local;
    const index=[...name].reduce((sum,c)=>sum+c.charCodeAt(0),0);
    if(voices.length) utterance.voice=voices[index%voices.length];
    utterance.lang=utterance.voice?.lang||'de-CH';
    utterance.rate=.93+index%9/100;
    utterance.pitch=.92+index%15/100;
    lastUtterance=utterance;
    window.speechSynthesis.speak(lastUtterance);
  } catch {}
}
el('voice').onclick=()=>{
  if(!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    speakLine('Dealerin','welcome',true);
    el('voice').textContent='Nur Untertitel';
    el('voice').disabled=true;
    return;
  }
  voiceEnabled=!voiceEnabled;
  el('voice').setAttribute('aria-pressed',String(voiceEnabled));
  el('voice').textContent=voiceEnabled?'Stimmen an':'Stimmen aus';
  if(voiceEnabled) speakLine('Dealerin','welcome',true);
  else {window.speechSynthesis.cancel();lastUtterance=null;}
};
function turnSnapshot(player) {
  return {total:player.total,call:table.options()?.call||0,stack:player.stack};
}
function reactToTurn(player,before) {
  if(table.done && table.winners.length) {
    const winner=table.winners.reduce((a,b)=>a.gain>=b.gain?a:b);
    speakLine(winner.player.name,'win',true);
    return;
  }
  const paid=player.total-before.total;
  const event=player.folded?'fold':paid===0?'check':paid===before.stack?'allin':paid>before.call?'raise':'call';
  speakLine(player.name,event);
}

function paintProfile() {
  el('profileHeading').textContent=profile.name+' am Tisch.';
  el('profileLobbyImage').src=profile.photo||defaultAvatar;
  el('profileLobbyImage').alt=profile.name;
  el('profileGameImage').src=profile.photo||defaultAvatar;
  el('heroSpotImage').src=profile.photo||defaultAvatar;
  el('profileGameName').textContent=profile.name;
  el('pocket').setAttribute('aria-label','Karten von '+profile.name);
}
let pendingPhoto='';
let photoRequest=0;
let cameraRequest=0;
let selfieStream=null;
const selfieVideo=el('selfieVideo');
function stagePhoto(photo) {
  pendingPhoto=photo;
  el('profilePreview').src=pendingPhoto||defaultAvatar;
}
function stopCamera() {
  cameraRequest++;
  selfieStream?.getTracks().forEach(track=>track.stop());
  selfieStream=null;
  selfieVideo.srcObject=null;
  el('cameraPanel').hidden=true;
  el('openCamera').disabled=false;
}
el('editProfile').onclick=()=>{
  el('profileName').value=profile.name;
  el('profilePhoto').value='';
  el('nativeSelfie').value='';
  el('profileNotice').textContent='';
  el('saveProfile').disabled=false;
  stagePhoto(profile.photo);
  el('profileDialog').showModal();
};
function closeProfile() {
  el('profileDialog').close();
}
el('closeProfile').onclick=closeProfile;
el('profileDialog').addEventListener('close',()=>{
  photoRequest++;
  stopCamera();
});
window.addEventListener('pagehide',stopCamera);
el('removePhoto').onclick=()=>{
  photoRequest++;
  stopCamera();
  el('profilePhoto').value='';
  el('nativeSelfie').value='';
  el('profileNotice').textContent='';
  el('saveProfile').disabled=false;
  stagePhoto('');
};
function encodePhoto(source,width,height) {
  const edge=Math.min(width,height);
  if(!edge) throw Error('empty image');
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  canvas.getContext('2d').drawImage(source,(width-edge)/2,(height-edge)/2,edge,edge,0,0,256,256);
  return canvas.toDataURL('image/jpeg',.86);
}
function resizePhoto(file) {
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file);
    const img=new Image();
    img.onload=()=>{
      try {resolve(encodePhoto(img,img.naturalWidth,img.naturalHeight));}
      catch(error) {reject(error);}
      finally {URL.revokeObjectURL(url);}
    };
    img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('unreadable image'));};
    img.src=url;
  });
}
async function selectProfilePhoto(input) {
  const file=input.files[0];
  if(!file) return;
  stopCamera();
  const request=++photoRequest;
  el('profileNotice').textContent='';
  el('saveProfile').disabled=true;
  try {
    const photo=await resizePhoto(file);
    if(request===photoRequest) stagePhoto(photo);
  } catch {
    if(request===photoRequest) el('profileNotice').textContent='Dieses Foto konnte nicht geöffnet werden. Versuche JPG, PNG oder WebP.';
  } finally {
    if(request===photoRequest) el('saveProfile').disabled=false;
  }
}
el('choosePhoto').onclick=()=>el('profilePhoto').click();
for(const id of ['profilePhoto','nativeSelfie']) el(id).onchange=e=>selectProfilePhoto(e.target);
el('openCamera').onclick=async()=>{
  if(!navigator.mediaDevices?.getUserMedia || /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    el('nativeSelfie').value='';
    el('nativeSelfie').click();
    return;
  }
  stopCamera();
  const request=++cameraRequest;
  el('openCamera').disabled=true;
  el('profileNotice').textContent='';
  try {
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:720}},audio:false});
    if(request!==cameraRequest || !el('profileDialog').open) {
      stream.getTracks().forEach(track=>track.stop());
      return;
    }
    selfieStream=stream;
    selfieVideo.srcObject=stream;
    el('cameraPanel').hidden=false;
    await selfieVideo.play();
  } catch {
    if(request===cameraRequest) {
      stopCamera();
      el('profileNotice').textContent='Die Kamera konnte nicht geöffnet werden. Du kannst ein Foto aus deiner Mediathek wählen.';
    }
  }
};
el('closeCamera').onclick=stopCamera;
el('takeSelfie').onclick=()=>{
  if(!selfieVideo.videoWidth) {
    el('profileNotice').textContent='Die Kamera startet noch.';
    return;
  }
  photoRequest++;
  el('saveProfile').disabled=false;
  stagePhoto(encodePhoto(selfieVideo,selfieVideo.videoWidth,selfieVideo.videoHeight));
  el('profileNotice').textContent='';
  stopCamera();
};
el('profileForm').onsubmit=e=>{
  e.preventDefault();
  if(el('saveProfile').disabled) return;
  const name=playerName(el('profileName').value);
  if(!name) {
    el('profileNotice').textContent='Gib einen Namen für deine Spielfigur ein.';
    el('profileName').focus();
    return;
  }
  const changed={name,photo:pendingPhoto};
  try {localStorage.setItem(profileKey,JSON.stringify(changed));}
  catch {el('profileNotice').textContent='Das Profil konnte in diesem Browser nicht gespeichert werden.';return;}
  Object.assign(profile,changed);
  for(const state of states.values()) state.players[0].name=profile.name;
  paintProfile();
  closeProfile();
};

const transferDialog=el('transferDialog');
const transferField=el('transferText');
const transferStatus=el('transferStatus');
el('openTransfer').onclick=()=>{
  transferField.value='';
  transferStatus.textContent='';
  transferDialog.showModal();
};
el('closeTransfer').onclick=()=>transferDialog.close();
el('exportTransfer').onclick=async()=>{
  transferField.value=JSON.stringify({format:'jonas-poker-transfer-1',session:sessionData(),profile});
  transferField.focus();
  transferField.select();
  try {
    await navigator.clipboard.writeText(transferField.value);
    transferStatus.textContent='Spielstand kopiert.';
  } catch {
    transferStatus.textContent='Kopiere den markierten Spielstand.';
  }
};
el('importTransfer').onclick=()=>{
  let data;
  try {data=JSON.parse(transferField.value);} catch {}
  if(data?.format!=='jonas-poker-transfer-1' || !data.session?.wins) {
    transferStatus.textContent='Der eingefügte Spielstand konnte nicht gelesen werden.';
    return;
  }
  if(profile.name==='Jonas' && !profile.photo) {
    const name=playerName(data.profile?.name)||profile.name;
    const photo=typeof data.profile?.photo==='string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(data.profile.photo)?data.profile.photo:'';
    try {
      localStorage.setItem(profileKey,JSON.stringify({name,photo}));
      Object.assign(profile,{name,photo});
    } catch {}
  }
  for(const id of savedPrizes(data.session)) trophies.add(id);
  for(const venue of venues) {
    const count=data.session.wins[venue.id];
    if(Number.isSafeInteger(count) && count>=0) wins[venue.id]=Math.max(wins[venue.id],count);
    if(!states.has(venue.id)) {
      const saved=restoreTable(venue,data.session.tables?.[venue.id]);
      if(saved) {
        states.set(venue.id,saved);
        if(saved.done) countedHands.set(saved,saved.number);
      }
    }
    const state=states.get(venue.id);
    if(state) state.players[0].name=profile.name;
  }
  const imported=venues.findIndex(venue=>venue.id===data.session.lastVenue);
  const previous=venues.findIndex(venue=>venue.id===lastVenueId);
  if(imported>previous && isUnlocked(imported)) lastVenueId=data.session.lastVenue;
  persistSession();
  paintLobby();
  paintProfile();
  transferStatus.textContent=el('saveStateNotice').hidden?'Spielstand übernommen.':'Der importierte Spielstand ist für diese Sitzung verfügbar.';
};

function paintGift(id) {
  const final=id==='terrasse';
  el('giftVenue').textContent=venues.find(venue=>venue.id===id).title;
  el('giftImage').src=final?'fitim-siegergeschenk.webp':'navolta-premien.webp';
  el('giftImage').alt=final?'Fitim überreicht das Geschenkset am Pokertisch':'Simon und Michelle überreichen die Navolta-Geschenke am Pokertisch';
  el('giftMessage').textContent='Gratulation, '+profile.name+'! '+(final?'Fitim überreicht dir':'Simon und Michelle überreichen dir')+' dieses Geschenk von der Navolta AG.';
  el('giftItems').textContent=prizeContents[id];
  el('giftChoice').value=id;
}
function openGift(id) {
  const dialog=el('giftDialog');
  if(!trophies.has(id) || dialog.open) return;
  const choices=venues.filter(venue=>trophies.has(venue.id));
  el('giftChoice').replaceChildren(...choices.map(venue=>{
    const option=make('option','',venue.title);
    option.value=venue.id;
    return option;
  }));
  el('giftPicker').hidden=choices.length<2;
  paintGift(id);
  dialog.showModal();
  speakLine(id==='terrasse'?'Fitim':'Michelle','gift',true);
}
el('giftChoice').onchange=()=>paintGift(el('giftChoice').value);
el('lobbyGift').onclick=()=>openGift(venues.filter(venue=>trophies.has(venue.id)).at(-1)?.id);
el('tableGift').onclick=()=>openGift(table?.venue.id);
el('closeGift').onclick=()=>el('giftDialog').close();

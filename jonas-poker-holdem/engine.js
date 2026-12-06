'use strict';

const Poker = (() => {
  const handNames = ['Hohe Karte','Ein Paar','Zwei Paare','Drilling','Strasse','Flush','Full House','Vierling','Straight Flush'];
  const suits = ['♠','♥','♦','♣'];
  function deck(random) {
    const cards = suits.flatMap(suit => Array.from({length:13}, (_,i) => ({rank:i+2,suit})));
    for (let i=cards.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [cards[i],cards[j]]=[cards[j],cards[i]];
    }
    return cards;
  }
  function compare(a,b) {
    for(let i=0;i<Math.max(a.length,b.length);i++) {
      const delta=(a[i]||0)-(b[i]||0);
      if(delta) return Math.sign(delta);
    }
    return 0;
  }
  function scoreFive(cards) {
    const ranks=cards.map(c=>c.rank).sort((a,b)=>b-a);
    const counts=new Map();
    for(const rank of ranks) counts.set(rank,(counts.get(rank)||0)+1);
    const groups=[...counts].sort(([a,ac],[b,bc])=>bc-ac||b-a);
    const [major,n]=groups[0];
    const [minor,m]=groups[1];
    const flush=cards.every(c=>c.suit===cards[0].suit);
    const straight=counts.size===5 && (ranks[0]-ranks[4]===4 ? ranks[0] : ranks.join(',')==='14,5,4,3,2' ? 5 : 0);
    if(flush && straight) return [8,straight];
    if(n===4) return [7,major,minor];
    if(n===3 && m===2) return [6,major,minor];
    if(flush) return [5,...ranks];
    if(straight) return [4,straight];
    if(n===3) return [3,...groups.map(([r])=>r)];
    if(n===2 && m===2) return [2,...groups.map(([r])=>r)];
    if(n===2) return [1,...groups.map(([r])=>r)];
    return [0,...ranks];
  }
  function best(cards) {
    let result=[-1];
    for(let a=0;a<cards.length-4;a++) for(let b=a+1;b<cards.length-3;b++)
      for(let c=b+1;c<cards.length-2;c++) for(let d=c+1;d<cards.length-1;d++)
        for(let e=d+1;e<cards.length;e++) {
          const score=scoreFive([cards[a],cards[b],cards[c],cards[d],cards[e]]);
          if(compare(score,result)>0) result=score;
        }
    return result;
  }
  const savedFields=['dealer','number','done','actor','showdown','street','board','cards','lastPot','current','increment'];
  function validCard(card) {
    return Number.isInteger(card?.rank) && card.rank>=2 && card.rank<=14 && suits.includes(card.suit);
  }
  class Table {
    constructor(venue, random=Math.random) {
      this.venue=venue;
      this.random=random;
      this.players=venue.names.map((name,i)=>({name,i,stack:venue.stack}));
      this.dealer=this.players.length-1;
      this.number=0;
      this.done=true;
      this.actor=-1;
    }
    snapshot() {
      const hand=Object.fromEntries(savedFields.map(key=>[key,this[key]]));
      const players=this.players.map(({stack,bet,total,folded,cards,last,actedAt,rank})=>({stack,bet,total,folded,cards,last,actedAt,rank}));
      const winners=this.winners.map(({player,gain})=>({seat:player.i,gain}));
      return {hand,players,winners,pending:[...this.pending]};
    }
    static restore(venue,saved,random=Math.random) {
      if(!saved || !Array.isArray(saved.players) || saved.players.length!==venue.names.length) return null;
      const {hand,players,winners,pending}=saved;
      if(!hand || !Array.isArray(pending) || !Array.isArray(winners)) return null;
      const natural=value=>Number.isSafeInteger(value) && value>=0;
      const seat=value=>natural(value) && value<players.length;
      if(!['number','street','lastPot','current','increment'].every(key=>natural(hand[key])) ||
         hand.number<1 || hand.street>3 || !seat(hand.dealer) ||
         typeof hand.done!=='boolean' || typeof hand.showdown!=='boolean' ||
         (hand.done?hand.actor!==-1:!seat(hand.actor)) ||
         !Array.isArray(hand.board) || !Array.isArray(hand.cards) ||
         !pending.every(seat) || !winners.every(w=>seat(w?.seat) && natural(w.gain))) return null;
      if(!players.every(p=>p && ['stack','bet','total'].every(key=>natural(p[key])) &&
         typeof p.folded==='boolean' && typeof p.last==='string' &&
         (p.actedAt===null || natural(p.actedAt)) && (p.rank===null || Array.isArray(p.rank)) &&
         Array.isArray(p.cards) && p.cards.length<=2)) return null;
      const cards=[...hand.board,...hand.cards,...players.flatMap(p=>p.cards)];
      if(!cards.every(validCard) || new Set(cards.map(c=>c.rank+c.suit)).size!==cards.length) return null;
      const chips=players.reduce((sum,p)=>sum+p.stack+(hand.done?0:p.total),0);
      if(chips!==venue.stack*players.length) return null;
      const table=new Table(venue,random);
      for(const key of savedFields) table[key]=hand[key];
      table.players=players.map(({stack,bet,total,folded,cards,last,actedAt,rank},i)=>({
        name:venue.names[i],i,stack,bet,total,folded,cards,last,actedAt,rank
      }));
      table.pending=new Set(pending);
      table.winners=winners.map(w=>({player:table.players[w.seat],gain:w.gain}));
      return table;
    }
    nextIndex(i,predicate) {
      for(let step=1;step<=this.players.length;step++) {
        const at=(i+step)%this.players.length;
        if(predicate(this.players[at])) return at;
      }
      return -1;
    }
    get pot() { return this.players.reduce((sum,p)=>sum+(p.total||0),0); }
    get live() { return this.players.filter(p=>!p.folded); }
    get eligible() { return this.live.filter(p=>p.stack>0); }
    pay(p,value) {
      const n=Math.min(p.stack,value);
      p.stack-=n;
      p.bet+=n;
      p.total+=n;
      return n;
    }
    start() {
      if(!this.done) return false;
      if(!this.players[0].stack || this.players.filter(p=>p.stack>0).length<2) return false;
      this.done=false;
      this.showdown=false;
      this.number++;
      this.street=0;
      this.board=[];
      this.cards=deck(this.random);
      this.winners=[];
      this.lastPot=0;
      this.dealer=this.nextIndex(this.dealer,p=>p.stack>0);
      for(const p of this.players) Object.assign(p,{bet:0,total:0,folded:p.stack===0,cards:[],last:'',actedAt:null,rank:null});
      for(let round=0;round<2;round++) {
        let i=this.dealer;
        for(let count=0;count<this.live.length;count++) {
          i=this.nextIndex(i,p=>!p.folded);
          this.players[i].cards.push(this.cards.pop());
        }
      }
      const headsUp=this.live.length===2;
      const small=headsUp?this.dealer:this.nextIndex(this.dealer,p=>!p.folded);
      const big=this.nextIndex(small,p=>!p.folded);
      for(const [i,blind,label] of [[small,this.venue.sb,'SB'],[big,this.venue.bb,'BB']]) {
        const paid=this.pay(this.players[i],blind);
        this.players[i].last=label+' '+paid;
      }
      this.current=this.eligible.length>1?this.venue.bb:Math.max(...this.live.map(p=>p.bet));
      this.increment=this.venue.bb;
      this.pending=new Set(this.eligible.map(p=>p.i));
      this.advance(big);
      return true;
    }
    options() {
      const p=this.players[this.actor];
      if(this.done || !p) return null;
      const call=Math.max(0,this.current-p.bet);
      const max=p.bet+p.stack;
      const min=this.current+this.increment;
      const reopened=p.actedAt===null || this.current-p.actedAt>=this.increment;
      return {call:Math.min(call,p.stack),canRaise:max>this.current && reopened && this.eligible.length>1,min:Math.min(min,max),max,current:this.current};
    }
    act(kind,target) {
      const opts=this.options();
      if(!opts) return false;
      const p=this.players[this.actor];
      if(kind==='fold') {
        p.folded=true;
        p.last='Fold';
      } else if(kind==='call') {
        const paid=this.pay(p,opts.call);
        p.last=paid?(p.stack?'Call ':'All-in ')+paid:'Check';
      } else if(kind==='raise' && opts.canRaise && Number.isInteger(target) && target>=opts.min && target<=opts.max) {
        this.pay(p,target-p.bet);
        const raise=target-this.current;
        p.last=(p.stack===0?'All-in ':this.current?'Raise ':'Bet ')+target;
        this.current=target;
        if(raise>=this.increment) {
          this.increment=raise;
          for(const other of this.players) other.actedAt=null;
        }
        for(const other of this.eligible) if(other.i!==p.i && other.bet<this.current) this.pending.add(other.i);
      } else return false;
      p.actedAt=this.current;
      this.pending.delete(p.i);
      this.advance(p.i);
      return true;
    }
    drawStreet() {
      this.street++;
      this.cards.pop();
      const count=this.street===1?3:1;
      for(let i=0;i<count;i++) this.board.push(this.cards.pop());
    }
    advance(after) {
      if(this.live.length===1) { this.settle(false); return; }
      const eligible=this.eligible;
      if(eligible.length<=1) {
        const p=eligible[0];
        const owing=p && this.live.some(other=>other.i!==p.i && other.bet>p.bet);
        if(owing && this.pending.has(p.i)) {this.actor=p.i;return;}
        while(this.street<3) this.drawStreet();
        this.settle(true);
        return;
      }
      this.actor=this.nextIndex(after,p=>!p.folded && p.stack>0 && this.pending.has(p.i));
      if(this.actor>=0) return;
      if(this.street===3) {this.settle(true);return;}
      this.drawStreet();
      this.current=0;
      this.increment=this.venue.bb;
      this.pending=new Set(eligible.map(p=>p.i));
      for(const p of this.players) {
        p.bet=0;
        p.actedAt=null;
        if(!p.folded) p.last=p.stack?'':'All-in';
      }
      this.actor=this.nextIndex(this.dealer,p=>this.pending.has(p.i));
    }
    settle(showdown) {
      this.done=true;
      this.showdown=showdown;
      this.actor=-1;
      this.lastPot=this.pot;
      if(showdown) for(const p of this.live) p.rank=best([...p.cards,...this.board]);
      const levels=[...new Set(this.players.map(p=>p.total).filter(Boolean))].sort((a,b)=>a-b);
      const awarded=new Map();
      let previous=0;
      for(const level of levels) {
        const contributors=this.players.filter(p=>p.total>=level);
        const amount=(level-previous)*contributors.length;
        previous=level;
        const contenders=contributors.filter(p=>!p.folded);
        if(contributors.length===1 || !contenders.length) {
          for(const p of contributors) p.stack+=amount/contributors.length;
          continue;
        }
        const highest=showdown?contenders.map(p=>p.rank).sort((a,b)=>compare(b,a))[0]:null;
        const winners=contenders.filter(p=>!showdown || compare(p.rank,highest)===0);
        winners.sort((a,b)=>(a.i-this.dealer-1+this.players.length)%this.players.length-(b.i-this.dealer-1+this.players.length)%this.players.length);
        for(const [i,p] of winners.entries()) {
          const gain=Math.floor(amount/winners.length)+Number(i<amount%winners.length);
          p.stack+=gain;
          awarded.set(p.i,(awarded.get(p.i)||0)+gain);
        }
      }
      this.winners=[...awarded].map(([i,gain])=>({player:this.players[i],gain}));
    }
    bot() {
      const p=this.players[this.actor];
      const options=this.options();
      if(!options) return false;
      const [a,b]=p.cards;
      const high=Math.max(a.rank,b.rank);
      const low=Math.min(a.rank,b.rank);
      const ranked=this.board.length?best([...p.cards,...this.board]):null;
      const boardRank=this.board.length===5?best(this.board):null;
      const sharesBoard=boardRank && compare(ranked,boardRank)===0;
      const grade=ranked?(sharesBoard?0.40:0.31+ranked[0]*.10+(ranked[1]||0)*.015):
        0.13+high*.022+low*.014+(high===low?.30:0)+(a.suit===b.suit?.055:0)+(high-low<3?.045:0);
      const pressure=options.call/Math.max(this.pot+options.call,1);
      const nerve=this.random();
      const style=this.venue.style+(p.i-2)*.045;
      if(options.call && grade+nerve*.24+style < .33+pressure*.74) return this.act('fold');
      if(options.canRaise && grade+style+nerve*.28>.84) {
        const size=grade>.83?this.increment*2:this.increment;
        return this.act('raise',Math.min(options.max,Math.max(options.min,options.current+size)));
      }
      return this.act('call');
    }
  }
  return {Table,best,compare,handNames};
})();
if(typeof module!=='undefined') module.exports=Poker;

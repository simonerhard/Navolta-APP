// Virtual sessions use real elapsed seconds, independent of the accelerated weekly clock.
export const units=[
 ['A6','Solarium 1','40F3',36.88,9.6,35.04,9.56,1.03],
 ['A5','Solarium 2','40F5',36.88,12.8,35.04,12.81,1.03],
 ['A4','Massageliege','41F7',36.61,16.15,34.79,16.25,.48]
].map(([id,name,circuit,...camera],i)=>({id,name,circuit,camera,i,seconds:30,until:0,reason:'Bereit'}));
export const unit=id=>units.find(d=>d.id===id);
export const clockLeft=(d,now=performance.now())=>{
 const n=Math.max(0,Math.ceil((d.until-now)/1000));
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
};
export const valid=n=>Number.isInteger(n)&&n>=1&&n<=3600;
export function runtime(onChange){
 let power=false;
 function end(d,reason){
  if(!d.until)return;
  d.until=0;d.reason=reason;onChange(d,d.name+' · Aus · '+reason)
 }
 function supply(v){
  power=!!v;
  if(!power)for(const d of units)end(d,'A1.1 aus')
 }
 function start(d){
  if(!power){d.reason='A1.1 aus';onChange(d,d.name+' · Start gesperrt · A1.1 aus');return false}
  if(d.until)return true;
  d.until=performance.now()+d.seconds*1000;d.reason='Badge '+d.id;
  onChange(d,d.name+' · Ein · Badge '+d.id+' · '+d.seconds+' s');return true
 }
 return {start,supply,end,get power(){return power},
  tick(now){for(const d of units)if(d.until&&now>=d.until)end(d,'Zeit abgelaufen')},
  reset(){for(const d of units){d.seconds=30;end(d,'Reset');d.reason='Bereit'}}}
}

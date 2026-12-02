/* User-selected estimate: at each prefix of the attack sequence, all possible
   cumulative reduction values from minimum to maximum are equally likely.
   This is NOT convolution of independent wave rolls or a verified game distribution.
   Use half-point integer units, with a half-point lattice if a variable brewery
   wave occurs. Zero loyalty is sufficient; a Viking hero alone cannot conquer. */
(function(root){
"use strict";
const ranges={romans:[20,30],teutons:[20,25],gauls:[20,25],egyptians:[20,25],huns:[15,30],spartans:[20,25],vikings:[15,30]};
const speeds=[1,2,3,5,10];
function wave(w,def){
 const range=ranges[w.tribe],n=Number(w.count);
 if(!range||!Number.isInteger(n)||n<0||n>3)throw Error("Geçersiz reis sayısı veya kabile.");
 const hero=w.tribe==="vikings"&&!!w.hero;
 if(!n&&!hero)throw Error("Her dalgada en az bir reis veya Viking kahramanı olmalı.");
 const delta=(w.party?5:0)-(def?5:0),brew=w.tribe==="teutons"&&!!w.brew,heroDamage=hero?5+delta:0;
 const amounts=[]; // half-point units avoid floating point drift
 for(let x=(range[0]+delta)*n;x<=(range[1]+delta)*n;x++)amounts.push(x*(brew?1:2)+heroDamage*2);
 return {min:Math.min(...amounts)/2,max:Math.max(...amounts)/2,amounts,n,hero,heroDamage,delta,brew};
}
// Count repetitions of the whole configured sequence, not individual waves.
function repeatBounds(loyalty,ws){
 const last=ws.reduce((index,w,i)=>w.n>0?i:index,-1);
 if(last<0)return {earliest:null,latest:null};
 const prefix=ws.slice(0,last+1);
 const bound=key=>{
  const total=ws.reduce((s,w)=>s+w[key],0);
  const throughAdmin=prefix.reduce((s,w)=>s+w[key],0);
  if(throughAdmin>=loyalty)return 1;
  if(total<=0)return null;
  return 1+Math.ceil((loyalty-throughAdmin)/total);
 };
 return {earliest:bound("max"),latest:bound("min")};
}
function rangeOdds(loyalty,min,max,step){
 const outcomes=(max-min)/step+1;
 const wins=Math.max(0,outcomes-Math.max(0,Math.ceil((loyalty*2-min)/step)));
 return {outcomes,wins,probability:wins/outcomes};
}
function repeatOdds(loyalty,ws,repeats){
 if(!Number.isSafeInteger(repeats)||repeats<1)return null;
 const last=ws.reduce((index,w,i)=>w.n>0?i:index,-1);
 if(last<0)return 0;
 // The last administrator in the final repetition is the last opportunity
 // to conquer. A trailing hero-only wave can help only the next repetition.
 const prefix=ws.slice(0,last+1),before=repeats-1;
 const sum=(arr,key)=>arr.reduce((s,w)=>s+Math.round(w[key]*2),0);
 const min=before*sum(ws,"min")+sum(prefix,"min");
 const max=before*sum(ws,"max")+sum(prefix,"max");
 const step=(before?ws:prefix).some(w=>w.brew&&w.amounts.length>1)?1:2;
 return rangeOdds(loyalty,min,max,step).probability;
}
function calculate(loyalty,def,waves,speed=1){
 if(!Number.isInteger(loyalty)||loyalty<0||loyalty>125||!speeds.includes(speed)||!Array.isArray(waves)||!waves.length||waves.length>40)throw Error("Geçersiz hesaplama ayarı.");
 const ws=waves.map(w=>wave(w,def));
 let cumulative=0,minTotal=0,maxTotal=0,step=2;
 const rows=ws.map(w=>{
  const previous=cumulative;
  minTotal+=Math.round(w.min*2);maxTotal+=Math.round(w.max*2);
  if(w.brew&&w.amounts.length>1)step=1;
  const {outcomes,wins,probability}=rangeOdds(loyalty,minTotal,maxTotal,step);
  // Only a wave with an administrator can complete conquest.
  if(w.n>0)cumulative=Math.max(previous,probability);
  const first=Math.max(0,cumulative-previous);
  const conditional=previous===1?null:cumulative===1?1:first/(1-previous);
  return {...w,first,conditional,cumulative,low:Math.max(0,loyalty-maxTotal/2),high:Math.max(0,loyalty-minTotal/2),
   totalMin:minTotal/2,totalMax:maxTotal/2,outcomes,wins,step:step/2};
 });
 const {earliest,latest}=repeatBounds(loyalty,ws);
 return {rows,probability:cumulative,earliest,latest,earliestOdds:repeatOdds(loyalty,ws,earliest),latestOdds:repeatOdds(loyalty,ws,latest),admins:ws.reduce((s,w)=>s+w.n,0),min:ws.reduce((s,w)=>s+w.min,0),max:ws.reduce((s,w)=>s+w.max,0)};
}
root.AHIR_CONQUEST={ranges,speeds,wave,calculate};
})(typeof window!=="undefined"?window:globalThis);

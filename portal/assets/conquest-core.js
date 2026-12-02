/* Standard T4.6 loyalty reference. Probability model: discrete uniform integer roll,
   shared by administrators in a wave; independent rolls across waves.
   Brewery order follows Kirilloid: festival adjustment, then halve. */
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
 for(let x=range[0];x<=range[1];x++)amounts.push((x+delta)*n*(brew?1:2)+heroDamage*2);
 return {min:Math.min(...amounts)/2,max:Math.max(...amounts)/2,amounts,n,hero,heroDamage,delta,brew};
}
function bound(loyalty,ws,key){
 if(!ws.some(w=>w.n>0)||!ws.some(w=>w[key]>0))return null;
 let left=loyalty;
 for(let i=0;i<100000;i++){
  const w=ws[i%ws.length];left=Math.max(0,left-w[key]);
  if(left===0&&w.n>0)return i+1;
 }
 return null;
}
function calculate(loyalty,def,waves,speed=1){
 if(!Number.isInteger(loyalty)||loyalty<0||loyalty>125||!speeds.includes(speed)||!Array.isArray(waves)||!waves.length||waves.length>40)throw Error("Geçersiz hesaplama ayarı.");
 const ws=waves.map(w=>wave(w,def));
 let states=new Map([[loyalty*2,1]]),cumulative=0,low=loyalty,high=loyalty;
 const rows=ws.map(w=>{
  const next=new Map();let first=0;
  for(const [remaining,p] of states)for(const dmg of w.amounts){
   const chance=p/w.amounts.length,r=Math.max(0,remaining-dmg);
   if(r===0&&w.n>0)first+=chance;
   else next.set(r,(next.get(r)||0)+chance);
  }
  states=next;cumulative=Math.min(1,cumulative+first);
  low=Math.max(0,low-w.max);high=Math.max(0,high-w.min);
  const remaining=[...states.keys()];
  return {...w,first:Math.min(1,first),cumulative,low,high,
   remainingMin:remaining.length?Math.min(...remaining)/2:0,remainingMax:remaining.length?Math.max(...remaining)/2:0};
 });
 return {rows,probability:cumulative,earliest:bound(loyalty,ws,"max"),latest:bound(loyalty,ws,"min"),admins:ws.reduce((s,w)=>s+w.n,0),min:ws.reduce((s,w)=>s+w.min,0),max:ws.reduce((s,w)=>s+w.max,0)};
}
root.AHIR_CONQUEST={ranges,speeds,wave,calculate};
})(typeof window!=="undefined"?window:globalThis);

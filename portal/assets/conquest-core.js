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
 let cumulative=0,minTotal=0,maxTotal=0,step=2;
 const rows=ws.map(w=>{
  const previous=cumulative;
  minTotal+=Math.round(w.min*2);maxTotal+=Math.round(w.max*2);
  if(w.brew&&w.amounts.length>1)step=1;
  const outcomes=(maxTotal-minTotal)/step+1;
  const firstWinning=Math.max(0,Math.ceil((loyalty*2-minTotal)/step));
  const wins=Math.max(0,outcomes-firstWinning);
  // Only a wave with an administrator can complete conquest.
  if(w.n>0)cumulative=Math.max(previous,wins/outcomes);
  const first=Math.max(0,cumulative-previous);
  const conditional=previous===1?null:cumulative===1?1:first/(1-previous);
  return {...w,first,conditional,cumulative,low:Math.max(0,loyalty-maxTotal/2),high:Math.max(0,loyalty-minTotal/2),
   totalMin:minTotal/2,totalMax:maxTotal/2,outcomes,wins,step:step/2};
 });
 return {rows,probability:cumulative,earliest:bound(loyalty,ws,"max"),latest:bound(loyalty,ws,"min"),admins:ws.reduce((s,w)=>s+w.n,0),min:ws.reduce((s,w)=>s+w.min,0),max:ws.reduce((s,w)=>s+w.max,0)};
}
root.AHIR_CONQUEST={ranges,speeds,wave,calculate};
})(typeof window!=="undefined"?window:globalThis);

/* Standard T4.6 single-village training planner, using the shared troop and item datasets.
   Each queue has two blocks with an explicit time allocation. Completed whole units only.
   Seconds rounded per unit, matching the existing troop table display. */
(function(root){
"use strict";
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const queues=[["barracks","Kışla","barracks",1],["greatBarracks","Büyük Kışla","barracks",3],["stable","Ahır","stable",1],["greatStable","Büyük Ahır","stable",3],["workshop","Tamirhane","workshop",1]];
const allowed=(v,ls)=>ls.includes(v);
const levels=Array.from({length:21},(_,i)=>i);
const perc=[0,2,4,6,8,10];
function trainingTime(u,level,o){
 if(!level)return null;
 let t=u.t*Math.pow(.9,level-1)/o.speed*(1-o.recruit/100)*o.artifact;
 const helmet=o.helmets? (o.helmets[u.building]??0):(u.building===o.helmetType?o.helmet:0);
 t*=1-helmet/100;
 if(o.tribe==="romans"&&u.building==="stable")t*=1-o.trough/100;
 return Math.max(1,Math.round(t));
}
function upkeep(u,o){
 const threshold={"romans-3":10,"romans-4":15,"romans-5":20}[u.id];
 return (u.u-(o.tribe==="romans"&&threshold&&o.trough>=threshold?1:0))*o.diet;
}
function attack(u,o,weapon){
 if(u.type==="scout")return 0;
 const base=u.a+(u.a+300*u.u/7)*(Math.pow(1.007,o.smithy)-1);
 return (base*(1+o.metal/100)+(weapon?.unit?.id===u.id?(weapon.effects.find(e=>e[0]==="unit")?.[1]||0):0))*(1+o.hero/100)*(1+(o.tribe==="teutons"?o.brewery:0)/100);
}
function calculate(data,items,o){
 const tribe=data.tribes.find(t=>t.id===o.tribe&&t.playable);
 if(!tribe||!allowed(o.speed,[1,2,3,5,10])||!Number.isFinite(o.hours)||o.hours<=0||o.hours>8766*999)throw Error("Geçersiz süre veya sunucu.");
 if(![o.smithy,o.trough,o.brewery].every(v=>allowed(v,levels))||![o.recruit,o.metal].every(v=>allowed(v,perc))||!(o.helmets?["barracks","stable"].every(k=>allowed(o.helmets[k],[0,10,15,20])):allowed(o.helmet,[0,10,15,20])&&allowed(o.helmetType,["none","barracks","stable"]))||!allowed(o.artifact,[1,.75,.5,1.5,2])||!allowed(o.diet,[1,.75,.5])||!Number.isFinite(o.hero)||o.hero<0||o.hero>20)throw Error("Geçersiz bonus.");
 const units=tribe.units.slice(0,8),byId=Object.fromEntries(units.map(u=>[u.id,u]));
 const weapon=items.flat().find(x=>x.id===o.weapon&&x.tribe===o.tribe&&x.cat==="weapons");
 const duration=Math.floor(o.hours*3600),counts=Object.fromEntries(units.map(u=>[u.id,0])),costs=[0,0,0,0],rows=[];
 for(const [key,label,building,mult] of queues){
  const q=o.queues[key];if(!q||!allowed(q.level,levels)||!Number.isInteger(q.mix)||q.mix<0||q.mix>100)throw Error("Geçersiz bina ayarı.");
  const a=byId[q.a],b=byId[q.b];if(!a||!b||a.building!==building||b.building!==building)throw Error("Geçersiz asker seçimi.");
  const ta=trainingTime(a,q.level,o),tb=trainingTime(b,q.level,o);
  let na=0,nb=0,used=0;
  if(q.level){
   if(a.id===b.id){na=Math.floor(duration/ta);used=na*ta}
   else{
    const first=Math.floor(duration*q.mix/100);
    na=Math.floor(first/ta);
    // Unused seconds from the first training block are available to the second.
    nb=Math.floor((duration-na*ta)/tb);
    if(q.mix===100){nb=0}
    used=na*ta+nb*tb;
   }
  }
  counts[a.id]+=na;counts[b.id]+=nb;
  const cost=a.c.map((v,i)=>(v*na+b.c[i]*nb)*mult);cost.forEach((v,i)=>costs[i]+=v);
  rows.push({key,label,level:q.level,a:a.id,b:b.id,ta,tb,na,nb,used,cost,total:sum(cost),mult});
 }
 const result=units.map(u=>({id:u.id,name:u.name,count:counts[u.id],attack:attack(u,o,weapon)*counts[u.id],upkeep:upkeep(u,o)*counts[u.id],type:u.type}));
 const infantry=sum(result.filter(u=>u.type!=="cavalry").map(u=>u.attack)),cavalry=sum(result.filter(u=>u.type==="cavalry").map(u=>u.attack));
 return {rows,units:result,costs,totalCost:sum(costs),hourlyCost:sum(costs)/o.hours,total:sum(Object.values(counts)),infantry,cavalry,attack:infantry+cavalry,upkeep:sum(result.map(u=>u.upkeep)),duration};
}
root.AHIR_OFFENSE={queues,calculate,trainingTime,upkeep,attack};
})(typeof window!=="undefined"?window:globalThis);
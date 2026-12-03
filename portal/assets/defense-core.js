/* Defense planner: standard T4.6, two independent queues. Shared training and upkeep
   helpers are reused from the existing offensive planner. Defense values apply to
   all trained troops, regardless of whether the defending unit is infantry or cavalry. */
(function(root){
"use strict";
const {trainingTime,upkeep}=root.AHIR_OFFENSE;
const roster={"romans":[0,1,4,5],"teutons":[1,4,5],"gauls":[0,4,5],"egyptians":[0,1,4,5],"huns":[0,1,4,5],"spartans":[0,2,4,5],"vikings":[1,4]};
const queues=[["barracks","Kışla","barracks",1],["stable","Ahır","stable",1]];
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const levels=Array.from({length:21},(_,i)=>i);
const perc=[0,2,4,6,8,10];
function defense(u,o,weapon,key){
 if(key!=="di"&&key!=="dc")throw Error("Geçersiz savunma türü.");
 const base=u[key]+(u[key]+300*u.u/7)*(Math.pow(1.007,o.smithy)-1);
 const bonus=weapon?.unit?.id===u.id?(weapon.effects.find(e=>e[0]==="unit")?.[1]||0):0;
 return (base+bonus)*(1+o.metal/100)*(1+o.hero/100);
}
function calculate(data,items,o){
 const tribe=data.tribes.find(t=>t.id===o.tribe&&t.playable);
 if(!tribe||!roster[o.tribe]||![1,2,3,5,10].includes(o.speed)||!Number.isFinite(o.hours)||o.hours<=0||o.hours>8766*999)throw Error("Geçersiz süre veya sunucu.");
 if(![o.smithy,o.trough].every(v=>levels.includes(v))||![o.recruit,o.metal].every(v=>perc.includes(v))||!o.helmets||!["barracks","stable"].every(k=>[0,10,15,20].includes(o.helmets[k]))||![1,.75,.5].includes(o.artifact)||![1,.75,.5].includes(o.diet)||!Number.isFinite(o.hero)||o.hero<0||o.hero>20)throw Error("Geçersiz bonus.");
 const units=roster[o.tribe].map(i=>tribe.units[i]),byId=Object.fromEntries(units.map(u=>[u.id,u]));
 const weapon=items.flat().find(x=>x.id===o.weapon&&x.tribe===o.tribe&&x.cat==="weapons"&&byId[x.unit?.id]);
 const duration=Math.floor(o.hours*3600),counts=Object.fromEntries(units.map(u=>[u.id,0])),costs=[0,0,0,0],rows=[];
 for(const [key,label,building] of queues){
  const q=o.queues[key];
  if(!q||!levels.includes(q.level)||!Number.isInteger(q.mix)||q.mix<0||q.mix>100)throw Error("Geçersiz bina ayarı.");
  const a=byId[q.a],b=byId[q.b];
  if(!a||!b||a.building!==building||b.building!==building)throw Error("Geçersiz asker seçimi.");
  const ta=trainingTime(a,q.level,o),tb=trainingTime(b,q.level,o);
  let na=0,nb=0,used=0;
  if(q.level){
   if(a.id===b.id)na=Math.floor(duration/ta);
   else{
    na=Math.floor(Math.floor(duration*q.mix/100)/ta);
    nb=q.mix===100?0:Math.floor((duration-na*ta)/tb);
   }
   used=na*ta+nb*tb;
  }
  counts[a.id]+=na;counts[b.id]+=nb;
  const cost=a.c.map((v,i)=>v*na+b.c[i]*nb);cost.forEach((v,i)=>costs[i]+=v);
  rows.push({key,label,level:q.level,a:a.id,b:b.id,ta,tb,na,nb,used,cost,total:sum(cost)});
 }
 const result=units.map(u=>({id:u.id,name:u.name,count:counts[u.id],di:defense(u,o,weapon,"di")*counts[u.id],dc:defense(u,o,weapon,"dc")*counts[u.id],upkeep:upkeep(u,o)*counts[u.id]}));
 const infantry=sum(result.map(u=>u.di)),cavalry=sum(result.map(u=>u.dc));
 return {rows,units:result,costs,totalCost:sum(costs),hourlyCost:sum(costs)/o.hours,total:sum(Object.values(counts)),infantry,cavalry,average:(infantry+cavalry)/2,upkeep:sum(result.map(u=>u.upkeep)),duration};
}
root.AHIR_DEFENSE={roster,queues,calculate,defense,trainingTime,upkeep};
})(typeof window!=="undefined"?window:globalThis);

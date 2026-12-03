/* Standard Legends T4.6 crop investment planner.
   Cost and population tables: official knowledgebase buildings 4,8,9,37,45,15.
   Greedy marginal ROI with prerequisite bundle lookahead, not a global optimum.
   No construction times, storage costs, quest rewards, or troop losses unless entered as oasis extra cost. */
(function(root){"use strict";
const prod=[3,7,13,21,31,46,70,98,140,203,280,392,525,693,889,1120,1400,1820,2240,2800,3430,4270,5250];
const cost={
 field:[0,250,415,695,1165,1945,3250,5425,9055,15125,25255,42180,70445,117640,196445,328070,547880,914960,1527985,2551735,4261410,7116555,11884640],
 mill:[0,2560,4605,8295,14925,26875],bakery:[0,5150,9270,16690,30035,54060],
 mansion:[0,2310,3070,4090,5430,7225,9620,12790,17005,22620,30080,40010,53215,70765,94120,125185,166490,221430,294510,391690,520950],
 water:[0,3105,4065,5325,6980,9145,11975,15695,20555,26925,35280,46215,60545,79310,103895,136105,178300,233560,305965,400815,525070],
 main:[0,190,240,315,395,510],rally:[0,430]};
const pop={field:[0,0,0,0,0,0,1,2,3,4,5,6,7,8,9,10,12,14,16,18,20,22,24],mill:[0,3,5,7,9,11],bakery:[0,4,6,8,10,12],mansion:[0,2,3,4,5,6,8,10,12,14,16,18,20,22,24,26,29,32,35,38,41],water:[0,1,2,3,4,5,6,7,8,9,10,12,14,16,18,20,22,24,26,28,30],main:[0,2,3,4,5,6],rally:[0,1]};
const names={field:"Tarla",mill:"Değirmen",bakery:"Ekmek Fırını",mansion:"Kahraman Köşkü",water:"Su İşleri",main:"Merkez Binası",rally:"Askeri Üs",oasis:"Vaha"};
const sum=a=>a.reduce((s,x)=>s+x,0),clone=s=>({...s,fields:s.fields.slice(),owned:s.owned.slice()});
function production(s,o){return sum(s.fields.map(l=>prod[l]))*o.speed*(1+(s.mill+s.bakery)*.05+sum(s.owned.map((v,i)=>v?o.oases[i]:0))/100*(1+s.water*.05))*(o.gold?1.25:1)}
function consumption(s){return sum(s.fields.map(l=>pop.field[l]))+sum(["mill","bakery","mansion","water","main","rally"].map(k=>pop[k][s[k]]))}
function slots(m){return m>=20?3:m>=15?2:m>=10?1:0}
function validate(o){
 const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 if(![6,7,9,15].includes(o.count)||![1,2,3,5,10].includes(o.speed)||!int(o.target,1,o.capital?22:10)||!Array.isArray(o.oases)||o.oases.length!==3||!o.oases.every(v=>[0,25,50].includes(v))||!Number.isFinite(o.extra)||o.extra<0||o.extra>1e9)throw Error("Geçersiz köy ayarı.");
 const s=o.start;
 if(s.fields.length!==o.count||!s.fields.every(v=>int(v,0,o.capital?22:10))||!int(s.mill,0,5)||!int(s.bakery,0,5)||!int(s.mansion,0,20)||!int(s.water,0,o.egypt?20:0)||!int(s.main,0,5)||!int(s.rally,0,1)||s.owned.length!==3||!s.owned.every((v,i)=>!v||o.oases[i]>0)||s.owned.filter(Boolean).length>slots(s.mansion))throw Error("Başlangıç seviyelerini ve fethedilmiş vahaları kontrol edin.");
 // Existing buildings may survive after prerequisites have been demolished; waterworks still Egypt-only.
}
function choices(s,o){
 const out=[],before=production(s,o),pc=consumption(s),highest=()=>s.fields.indexOf(Math.max(...s.fields));
 function make(kind,fn){
  const t=clone(s),actions=[];let expense=0;
  function up(k,to,index){
   let from=k==="field"?t.fields[index]:t[k];
   if(to<=from)return;
   if(k==="field"&&to>o.target)throw Error("Tarla hedefi aşıldı");
   for(let l=from+1;l<=to;l++)expense+=cost[k][l];
   actions.push({k,from,to,index});
   if(k==="field")t.fields[index]=to;else t[k]=to;
  }
  function unlock(n){if(Math.max(...t.fields)<n)up("field",n,t.fields.indexOf(Math.max(...t.fields)))}
  function mill(n){if(n>t.mill){if(!t.mill)unlock(5);up("mill",n)}}
  function mansion(n){if(n>t.mansion){if(!t.mansion){up("main",3);up("rally",1)}up("mansion",n)}}
  function capture(n){
   const remain=o.oases.map((v,i)=>({v,i})).filter(x=>x.v&&!t.owned[x.i]).sort((a,b)=>b.v-a.v||a.i-b.i).slice(0,n);
   if(!remain.length)return;
   const required=t.owned.filter(Boolean).length+remain.length;
   mansion([0,10,15,20][required]);
   for(const x of remain){t.owned[x.i]=true;expense+=o.extra;actions.push({k:"oasis",index:x.i,bonus:x.v})}
  }
  fn({t,up,unlock,mill,mansion,capture});
  if(!actions.length)return;
  const after=production(t,o),grossGain=after-before,deltaPop=consumption(t)-pc,gain=grossGain-(o.net?deltaPop:0);
  if(gain<=0)return;
  out.push({kind,state:t,actions,cost:expense,grossGain,deltaPop,gain,roi:expense/gain,production:after});
 }
 const seen=new Set();
 s.fields.forEach((l,i)=>{if(l<o.target&&!seen.has(l)){seen.add(l);make("field",({up})=>up("field",l+1,i))}});
 const reachable=Math.max(o.target,...s.fields);
 if(reachable>=5||s.mill)for(let l=s.mill+1;l<=5;l++)make("mill",({mill})=>mill(l));
 if(reachable>=10||s.bakery)for(let l=s.bakery+1;l<=5;l++)make("bakery",({t,up,unlock,mill})=>{if(!t.bakery){unlock(10);mill(5);up("main",5)}up("bakery",l)});
 const rem=o.oases.filter((v,i)=>v&&!s.owned[i]).length;
 for(let n=1;n<=rem;n++)make("oasis",({capture})=>capture(n));
 if(o.egypt)for(let n=0;n<=rem;n++)if(n||s.owned.some(Boolean))for(let l=s.water+1;l<=20;l++)make("water",({up,mansion,capture})=>{capture(n);if(!s.water)mansion(10);up("water",l)});
 return out.sort((a,b)=>a.roi-b.roi||a.actions.length-b.actions.length||a.cost-b.cost);
}
function plan(o){
 validate(o);let s=clone(o.start),total=0,rows=[];const initial=production(s,o),initialConsumption=consumption(s);
 for(let i=0;i<450;i++){
  const cs=choices(s,o);if(!cs.length)break;
  const best=cs[0];s=best.state;total+=best.cost;rows.push({...best,step:i+1,total,alternatives:cs.slice(1,3).map(a=>({kind:a.kind,roi:a.roi}))});
 }
 return {initial,initialConsumption,rows,final:production(s,o),finalConsumption:consumption(s),total,state:s,complete:s.fields.every(l=>l>=o.target)};
}
root.AHIR_CROP_PLAN={prod,cost,pop,names,production,consumption,choices,plan,validate};
})(typeof window!=="undefined"?window:globalThis);

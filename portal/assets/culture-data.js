/* Official Travian Legends support articles 20, 51, 82, 90, 93, 16, 88, 154.
   50 settlement-slot thresholds transcribed exactly (not divided by server speed).
   Artwork x10 multiplier is approximate per official article 20. */
(function(root){"use strict";
const thresholds=[
[0,0,0,0,0],
[2000,800,500,300,200],
[8000,3900,2600,1600,800],
[20000,10000,6700,4000,2000],
[39000,19400,12900,7800,3900],
[65000,32400,21600,13000,6500],
[99000,49300,32900,19700,9900],
[141000,70300,46900,28100,14100],
[191000,95500,63700,38200,19100],
[251000,125300,83500,50100,25100],
[319000,159600,106400,63800,31900],
[397000,198700,132500,79500,39700],
[486000,242800,161900,97100,48600],
[584000,291800,194600,116700,58400],
[692000,346100,230700,138400,69200],
[811000,405600,270400,162200,81100],
[941000,470500,313700,188200,94100],
[1082000,540900,360600,216400,108200],
[1234000,616900,411300,246800,123400],
[1397000,698600,465700,279400,139700],
[1572000,786100,524000,314400,157200],
[1759000,879400,586300,351800,175900],
[1957000,978700,652500,391500,195700],
[2168000,1084100,722700,433600,216800],
[2391000,1195600,797000,478200,239100],
[2627000,1313300,875500,525300,262700],
[2874000,1437200,958200,574900,287400],
[3135000,1567600,1045000,627000,313500],
[3409000,1704300,1136200,681700,340900],
[3695000,1847600,1231700,739000,369500],
[3995000,1997400,1331600,799000,399500],
[4308000,2153900,1435900,861600,430800],
[4634000,2317000,1544700,926800,463400],
[4974000,2487000,1658000,994800,497400],
[5327000,2663700,1775800,1065500,532700],
[5695000,2847400,1898300,1139000,569500],
[6076000,3038000,2025300,1215200,607600],
[6471000,3235600,2157100,1294200,647100],
[6881000,3440300,2293500,1376100,688100],
[7304000,3652100,2434700,1460800,730400],
[7742000,3871000,2580700,1548400,774200],
[8195000,4097300,2731500,1638900,819500],
[8662000,4330800,2887200,1732300,866200],
[9143000,4571600,3047700,1828600,914300],
[9640000,4819800,3213200,1927900,964000],
[10151000,5075500,3383700,2030200,1015100],
[10677000,5338700,3559100,2135500,1067700],
[11219000,5609400,3739600,2243800,1121900],
[11775000,5887700,3925100,2355100,1177500],
[12347000,6173600,4115800,2469500,1234700]
];
const speeds=[
{speed:1,start:500,small:500,large:2000,divisor:1,artFactor:1,artLabel:"1×",artCap:2000,cooldown:24},
{speed:2,start:250,small:500,large:2000,divisor:1,artFactor:2/3,artLabel:"2/3",artCap:1300,cooldown:24},
{speed:3,start:167,small:250,large:1000,divisor:2,artFactor:.5,artLabel:"1/2",artCap:1000,cooldown:12},
{speed:5,start:100,small:250,large:1000,divisor:2,artFactor:1/3,artLabel:"1/3",artCap:700,cooldown:12},
{speed:10,start:50,small:125,large:500,divisor:4,artFactor:1/6,artLabel:"≈1/6",artCap:400,cooldown:6}];
const nonneg=v=>Math.max(0,Number.isFinite(Number(v))?Number(v):0);
function requirement(speed,slots){const i=speeds.findIndex(s=>s.speed===speed);return i<0?null:thresholds[slots-1]?.[i]??null;}
function forecast(speed,slots,current,daily,extra=0){const target=requirement(speed,slots);if(target===null)return null;const missing=Math.max(0,target-nonneg(current)-nonneg(extra));return{target,missing,hours:missing===0?0:nonneg(daily)>0?missing/nonneg(daily)*24:Infinity};}
function rewards(speed,village,account){const s=speeds.find(s=>s.speed===speed);return{small:Math.min(s.small,nonneg(village)),large:Math.min(s.large,nonneg(account)),art:Math.min(s.artCap,nonneg(account)*s.artFactor)};}
function buildingCP(b,l){return l<=0?0:Math.round(b.cp*Math.pow(1.2,Math.min(l,b.max)));}
function buildingCost(b,l){return l<=0?0:b.base.reduce((n,v)=>n+Math.round(v*Math.pow(b.k,l-1)/5)*5,0);}

function buildingTotalCost(b,l){
 const level=Math.min(b.max,Math.floor(nonneg(l)));
 let total=0;
 for(let i=1;i<=level;i++)total+=buildingCost(b,i);
 return total;
}
function nextSlot(speed,current){
 const i=speeds.findIndex(s=>s.speed===speed);
 if(i<0)return null;
 const j=thresholds.findIndex(r=>r[i]>nonneg(current));
 return j<0?null:{slot:j+1,target:thresholds[j][i],missing:thresholds[j][i]-nonneg(current)};
}
function festivalHours(speed,type,level){
 const s=speeds.find(s=>s.speed===speed);
 const l=Math.trunc(nonneg(level));
 if(!s||!["small","large"].includes(type)||l<(type==="large"?10:1)||l>20)return null;
 return (type==="large"?60:24)*Math.pow(.964,l-1)/s.divisor;
}
function festivalRate(speed,row,account){
 const s=speeds.find(s=>s.speed===speed),count=Math.min(999,Math.trunc(nonneg(row.count)));
 const hours=festivalHours(speed,row.type,row.level);
 const cp=row.type==="large"?Math.min(s.large,nonneg(account)):Math.min(s.small,row.cp==null?s.small:nonneg(row.cp));
 return {count,hours,cp,daily:hours?count*cp*24/hours:0};
}
function plan(speed,{current=0,missing=null,daily=0,bonus=0,extra=0,rows=[]}={}){
 const next=missing==null?nextSlot(speed,current):null;
 const need=missing==null?next?.missing??null:nonneg(missing);
 const rates=rows.map(row=>festivalRate(speed,row,daily));
 const festival=rates.reduce((n,r)=>n+r.daily,0),total=nonneg(daily)+nonneg(bonus)+festival;
 const remaining=need==null?null:Math.max(0,need-nonneg(extra));
 return {next,need,remaining,rates,festival,total,hours:remaining==null?null:remaining===0?0:total>0?remaining/total*24:Infinity};
}
root.AHIR_CULTURE={buildingTotalCost,nextSlot,festivalHours,festivalRate,plan,thresholds,speeds,requirement,forecast,rewards,buildingCP,buildingCost};
})(typeof window!=="undefined"?window:globalThis);

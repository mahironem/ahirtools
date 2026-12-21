/* Standard Travian Legends land travel. No game requests or automation. */
(function(root){
"use strict";
const factors={1:1,2:2,3:2,5:2,10:4};
function distance(a,b,r,wrap=true){
 if(!Number.isInteger(r)||r<1||[...a,...b].some(x=>!Number.isInteger(x)||Math.abs(x)>r))throw Error("Koordinatlar harita sınırları içinde tam sayı olmalı.");
 const width=2*r+1,axis=(x,y)=>{const d=Math.abs(x-y);return wrap?Math.min(d,width-d):d};
 const dx=axis(a[0],b[0]),dy=axis(a[1],b[1]);
 return {dx,dy,d:Math.hypot(dx,dy),wrapped:dx!==Math.abs(a[0]-b[0])||dy!==Math.abs(a[1]-b[1])};
}
function calculate(o){
 const dist=distance(o.from,o.to,o.radius,o.wrap);
 return travel(o,dist);
}
function travel(o,dist){
 const mult=factors[o.server];if(!mult)throw Error("Geçersiz sunucu.");
 const hero=!!o.hero||o.mode==="hero",mounted=hero&&o.mount>0;
 const mount=[7,14,17,20][o.mount];
 const spurs=mounted&&o.boots>=4?[3,4,5][o.boots-4]:0;
 const heroBase=hero?mount+(mounted&&o.tribe==="gauls"?5:0)+spurs:0;
 let base=o.mode==="hero"?heroBase:hero&&!o.heroIgnoreSpeed?Math.min(o.unitSpeed,heroBase):o.unitSpeed;
 if(!Number.isFinite(base)||base<=0)throw Error("Hız sıfırdan büyük olmalı.");
 const hun=mounted&&o.tribe==="huns"&&(o.mode==="hero"||o.cavalryOnly)?3:0;
 base=(base+hun)*mult;
 const longBoot=hero&&o.boots>=1&&o.boots<=3?[.25,.5,.75][o.boots-1]:0;
 const arena=Number(o.arena);if(!Number.isInteger(arena)||arena<0||arena>20)throw Error("Turnuva Yeri 0–20 olmalı.");
 if(!Number.isFinite(o.artefact)||o.artefact<=0)throw Error("Tılsım çarpanı geçersiz.");
 const tier=(o.left-1)%3;
 const pennant=hero&&o.left>=1&&o.left<=3&&o.relation==="own"?[.3,.4,.5][tier]:0;
 const standard=hero&&o.left>=4&&o.left<=6&&o.relation==="ally"?[.15,.2,.25][tier]:0;
 const map=hero&&o.left>=7&&o.left<=9?[.3,.4,.5][tier]:0;
 const shortSpeed=base*o.artefact*(1+pennant+standard);
 const longFactor=1+arena*.2+longBoot;
 const longSpeed=shortSpeed*longFactor;
 const first=Math.min(20,dist.d),rest=Math.max(0,dist.d-20);
 const leg=returning=>{const f=returning?1+map:1;return Math.round(3600*(first/(shortSpeed*f)+rest/(longSpeed*f)))};
 return {...dist,base,heroBase,mult,hun,longBoot,pennant,standard,map,shortSpeed,longSpeed,longFactor,first,rest,out:leg(false),back:leg(true)};
}
function duration(sec){const sign=sec<0?"−":"";sec=Math.abs(sec);return sign+Math.floor(sec/3600)+":"+String(Math.floor(sec/60)%60).padStart(2,"0")+":"+String(sec%60).padStart(2,"0")}
function parseWall(s){if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(s))return NaN;const d=new Date(s+"Z");return Number.isFinite(d.getTime())?d.getTime()/1000:NaN}
function wall(sec){return new Date(sec*1000).toISOString().slice(0,19)}
root.AHIR_DISTANCE={factors,distance,calculate,travel,duration,parseWall,wall};
})(typeof window!=="undefined"?window:globalThis);

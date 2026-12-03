/* Standard Legends land travel; pure calculator, no game access or automated sending.
 * Uses the shared distance model for both legs; official server movement factors,
 * equipment, map wrapping and Tournament Square. Times are game-clock wall times.
 */
(function(root){"use strict";
const travel=root.AHIR_DISTANCE;
function parseTime(value){
 const sec=travel.parseWall(value);
 if(!Number.isFinite(sec)||travel.wall(sec)!==(value.length===16?value+":00":value))throw Error("Geçerli bir tarih ve saat gir.");
 return sec;
}
function parseDuration(value){
 if(value==="")return null;
 const m=/^(\d{1,5}):([0-5]\d):([0-5]\d)$/.exec(value.trim());
 if(!m)throw Error("Süreyi saat:dakika:saniye olarak gir (ör. 2:15:30).");
 const t=Number(m[1])*3600+Number(m[2])*60+Number(m[3]);if(t<=0)throw Error("Süre sıfırdan büyük olmalı.");return t;
}
function leg(o,from,to,settings){
 if(!["unit","manual","hero"].includes(settings.mode)||![0,1,2,3].includes(settings.mount)||![0,1,2,3,4,5,6].includes(settings.boots)||![0,7,8,9].includes(settings.left)||!Number.isFinite(settings.unitSpeed)||settings.unitSpeed<=0)throw Error("Ordu hız ayarlarını kontrol et.");
 return travel.calculate({...settings,from,to,radius:o.radius,server:o.server,wrap:true,relation:"other"});
}
function calculate(o){
 if(![200,250,400].includes(o.radius)||!Object.hasOwn(travel.factors,o.server)||!Number.isInteger(o.offset)||o.offset<0||o.offset>9)throw Error("Sunucu, harita veya kilit aralığı geçersiz.");
 if(![o.attacker,o.defender,o.locker].every(p=>Array.isArray(p)&&p.length===2))throw Error("Üç köyün koordinatlarını gir.");
 const enemy=leg(o,o.attacker,o.defender,o.enemy),own=leg(o,o.locker,o.attacker,o.own);
 if(!enemy.d||!own.d)throw Error("Saldıran köy, savunan ve kilit atan köyden farklı olmalı.");
 const attack=parseTime(o.attackAt),knownReturn=parseDuration(o.returnOverride||""),knownOwn=parseDuration(o.ownOverride||"");
 const back=knownReturn??enemy.back,out=knownOwn??own.out,home=attack+back,hit=home+o.offset,send=hit-out;
 const now=o.gameNow?parseTime(o.gameNow):null;
 const scenarios=knownReturn===null&&(o.enemy.hero||o.enemy.mode==="hero")?[0,7,8,9].map(left=>{
  const r=leg(o,o.attacker,o.defender,{...o.enemy,left}),h=attack+r.back;
  return {left,back:r.back,home:h,send:h+o.offset-out};
 }):[];
 return {enemy,own,attack,back,out,home,hit,send,remaining:now===null?null:send-now,knownReturn,knownOwn,scenarios};
}
root.AHIR_TROOP_LOCK={parseTime,parseDuration,calculate};
})(typeof window!=="undefined"?window:globalThis);

/* Travian Legends / T4.6.
 * Current skill and production rules: official articles 45, 141, 20.
 * Revival duration: official article 47. Revival cost and XP reference:
 * Kirilloid src/model/base/hero.ts, t4/hero.ts, t4.fs/hero.ts.
 * Spartan and Viking cost coefficients not verified: do not fabricate values.
 */
(function(){
"use strict";
const root=document.getElementById("hero-reference");if(!root)return;
const tribes=[
 {id:"romans",name:"Romalılar",cost:[130,115,180,75],ability:"Savaş gücü puanı başına +100 (diğerleri +80)."},
 {id:"teutons",name:"Cermenler",cost:[180,130,115,75],ability:"Kahramanla yağmada düşmanın sığınak koruması %20 azalır."},
 {id:"gauls",name:"Galyalılar",cost:[115,180,130,75],ability:"Atlı kahraman +5 alan/saat; hareket hızı katsayısıyla ölçeklenir."},
 {id:"egyptians",name:"Mısırlılar",cost:[115,180,130,75],ability:"Puan başına daha yüksek hammadde üretimi: dengeli 12, tek kaynak 40 (1x)."},
 {id:"huns",name:"Hunlar",cost:[180,130,115,75],ability:"Atlı kahramanın eşlik ettiği tamamen atlı ordu +3 alan/saat (1x)."},
 {id:"spartans",name:"Spartalılar",cost:null,ability:"Sparta silahlarından %50 fazla savaş gücü ve Sparta birlikleri için artan silah bonusu."},
 {id:"vikings",name:"Vikingler",cost:null,ability:"Düşman köyünün bağlılığını %5 düşürebilir; tek başına köy fethedemez."}
];
const speeds=[1,2,3,5,10],names=["Odun","Tuğla","Demir","Tahıl"],keys=["wood","clay","iron","crop"];
const skills=["Savaş Gücü","Saldırı Bonusu","Savunma Bonusu","Hammadde"];
const state={tribe:"romans",speed:1,points:[0,0,0,4],gold:[false,false,false,false]};
const nf=new Intl.NumberFormat("tr-TR",{maximumFractionDigits:2}),fmt=n=>nf.format(n);
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const clamp=v=>Math.max(0,Math.min(100,Math.trunc(Number(v)||0)));
const xp=l=>25*l*(l+1);
const minLevel=p=>Math.max(0,Math.ceil(sum(p)/4)-1);
const strength=(tribe,p)=>100+p*(tribe==="romans"?100:80);
const bonus=p=>p/5;
function production(tribe,p,speed,gold){
 const egypt=tribe==="egyptians";
 return {all:gold.map(b=>p*(egypt?12:9)*speed*(b?1.25:1)),single:gold.map(b=>p*(egypt?40:30)*speed*(b?1.25:1))};
}
function cost(tribe,level){
 const base=tribes.find(t=>t.id===tribe)?.cost;
 if(!base)return null;
 const step=level>=10?100:level>=5?50:10;
 return base.map(n=>Math.round(n*(24+level)*(level+1)/(24*step))*step);
}
function revivalSeconds(level,speed){
 return Math.round(Math.min(level+1,24)*3600/Math.floor(speed/3+1));
}
const duration=s=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,"0")).join(":");
const icon=k=>'<img class="he-icon" src="/portal/assets/metric-icons/'+k+'-v1.webp" width="20" height="20" alt="" aria-hidden="true">';
const res=i=>'<img class="he-icon" src="/portal/assets/resources/'+keys[i]+'-v2.webp" width="20" height="20" alt="" aria-hidden="true">';
const resHeads=()=>names.map((n,i)=>'<th scope="col">'+res(i)+' '+n+'</th>').join("");
const opts=(xs,label,val=x=>x)=>xs.map(x=>'<option value="'+val(x)+'">'+label(x)+'</option>').join("");
const table=(heads,rows)=>'<div class="he-wrap"><table class="he-table"><thead><tr>'+heads.map(x=>'<th scope="col">'+x+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map(x=>'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const panel=(title,body)=>'<section class="he-panel"><h2>'+title+'</h2>'+body+'</section>';
const skillIcons=["attack","attack","infantry-defense","total-resources"];
const controls=i=>'<div class="he-points"><button type="button" data-skill="'+i+'" data-set="0" aria-label="'+skills[i]+' sıfırla">0</button><button type="button" data-skill="'+i+'" data-delta="-4" aria-label="'+skills[i]+' dört azalt">−4</button><input type="number" id="he-point-'+i+'" min="0" max="100" step="1" value="'+state.points[i]+'" aria-label="'+skills[i]+' puanı"><button type="button" data-skill="'+i+'" data-delta="4" aria-label="'+skills[i]+' dört artır">+4</button><button type="button" data-skill="'+i+'" data-set="100" aria-label="'+skills[i]+' maksimum">100</button></div>';
root.innerHTML=
 '<section class="he-panel he-main"><div class="he-toolbar"><label>Sunucu <select id="he-speed">'+opts(speeds,n=>"T4.6 "+n+"x")+'</select></label><label>Kahraman seç <select id="he-tribe">'+opts(tribes,t=>t.name,t=>t.id)+'</select></label><button type="button" id="he-reset">Sıfırla</button></div>'+
 '<h2>Kahraman özellikleri</h2><div class="he-wrap"><table class="he-table he-skills"><thead><tr><th scope="col">Özellik</th><th scope="col">Puanlar (0–100)</th><th scope="col">Değerler</th></tr></thead><tbody>'+skills.map((n,i)=>'<tr><th scope="row">'+icon(skillIcons[i])+' '+n+'</th><td>'+controls(i)+'</td><td class="he-value" id="he-value-'+i+'"></td></tr>').join("")+'</tbody></table></div>'+
 '<div class="he-summary" aria-live="polite"><span>Gerekli en düşük seviye <strong id="he-level"></strong></span><span>Harcanan puan <strong id="he-spent"></strong></span><span>Kalan puan <strong id="he-left"></strong></span><span>Gerekli deneyim <strong id="he-xp"></strong></span></div>'+
 '<h2 class="he-subtitle">Saatlik hammadde üretimi</h2><div class="he-wrap"><table class="he-table he-production"><thead><tr><th scope="col">Üretim şekli</th>'+resHeads()+'</tr></thead><tbody><tr><th scope="row"><label class="he-check"><input type="checkbox" id="he-gold-all"> Altın (+%25)</label></th>'+keys.map((k,i)=>'<td><input type="checkbox" id="he-gold-'+i+'" aria-label="'+names[i]+' %25 üretim bonusu"></td>').join("")+'</tr><tr><th scope="row">Dengeli (4 kaynak)</th>'+keys.map((k,i)=>'<td id="he-all-'+i+'" class="he-value"></td>').join("")+'</tr><tr><th scope="row">Tek kaynağa odaklı</th>'+keys.map((k,i)=>'<td id="he-single-'+i+'" class="he-value"></td>').join("")+'</tr></tbody></table></div><p class="he-note">Tek kaynak satırındaki dört değer birbirinin alternatifidir; aynı anda üretilmez. Ekipman, köyün üretimi ve tahıl tüketimi dahil değildir. Altın üretim bonusu her kaynak için ayrı seçilebilir.</p><div class="he-ability"><strong id="he-ability-title"></strong><span id="he-ability"></span></div></section>'+
 '<section class="he-panel"><div class="he-toolbar he-revive-heading"><div><h2>Canlandırma maliyeti &amp; zamanı</h2><p id="he-revive-note" class="he-note"></p></div><label>Seviyeye git <select id="he-jump">'+opts(Array.from({length:100},(_,i)=>i),n=>"Seviye "+n)+'</select></label></div>'+
 '<div class="he-wrap he-scroll" id="he-scroll" tabindex="0" aria-label="Seviyeye göre canlandırma tablosu"><table class="he-table he-revival"><thead><tr><th scope="col">Seviye</th>'+resHeads()+'<th scope="col">'+icon("total-resources")+' Toplam</th><th scope="col">'+icon("clock")+' Süre</th><th scope="col">Deneyim</th></tr></thead><tbody id="he-revival"></tbody></table></div>'+
 '<p class="he-note">0–99 seviyeleri gösterilir. Deneyim sütunu ilgili seviyeye ulaşmak için gereken toplam XP’dir (Kirilloid referansı). Canlandırma süresi resmî formülle hesaplanır: min(seviye + 1, 24) / aşağı yuvarla(hız/3 + 1), saat. Maliyet katsayıları yalnızca doğrulanmış kabileler için gösterilir. 99 üzeri seviyelerde farklı süre kuralı bulunur.</p></section>'+
 '<div class="he-grid">'+
 panel("Kabileye özel kahraman avantajları",table(["Kabile","Pasif özellik"],tribes.map(t=>[t.name,t.ability])))+
 panel("Temel kahraman bilgileri",table(["Özellik","Değer"],[["Başlangıç seviyesi","0"],["Başlangıç puanı","4 (hammaddeye atanmış)"],["Seviye başına yeni puan","+4"],["Özellik başına üst sınır","100"],["Dört özelliğin toplam sınırı","400"],["Temel savaş gücü","100"],["Saldırı / savunma bonusu üst sınırı","%20 / %20"],["Doğal can yenilenmesi","%10 / gün"],["Seviye atlama","Can tamamen yenilenir (ölü kahramanı canlandırmaz)"],["Savaş deneyimi","Öldürülen düşman birliğinin tahıl tüketimi başına 1 XP (savunmada paylaşılır)"],["Vaha yuvası açılan konak seviyeleri","10 · 15 · 20"],["Kahraman tek başına yağma taşıması","0"]]))+'</div>'+
 '<section class="he-panel he-sources"><h2>Kaynaklar</h2><p>Travian: Legends standart referansı. Özel oyun dünyalarında kurallar değişebilir. Canlandırma maliyetleri Kirilloid’in açık modeline göre hesaplanır; yeni kabilelerin katsayıları doğrulanmadığından boş bırakılır. Üretim değerleri eski model yerine güncel resmî rehberden alınmıştır.</p><div><a href="https://support.travian.com/en/articles/45-hero-overview" target="_blank" rel="noopener noreferrer">Kahraman özellikleri</a> · <a href="https://support.travian.com/en/articles/141-hero-in-the-early-game" target="_blank" rel="noopener noreferrer">Üretim</a> · <a href="https://support.travian.com/en/articles/47-hero-health-and-revival" target="_blank" rel="noopener noreferrer">Canlandırma</a> · <a href="https://support.travian.com/en/articles/49-hero-experience" target="_blank" rel="noopener noreferrer">Deneyim</a> · <a href="https://support.travian.com/en/articles/20-game-versions-and-speed" target="_blank" rel="noopener noreferrer">Sunucu hızları</a> · <a href="https://github.com/kirilloid/travian/blob/master/src/model/t4/hero.ts" target="_blank" rel="noopener noreferrer">Kirilloid maliyet modeli</a> · <a href="https://github.com/kirilloid/travian/blob/master/src/model/t4.fs/hero.ts" target="_blank" rel="noopener noreferrer">Mısır / Hun modeli</a></div></section>';
const $=id=>document.getElementById(id);
function renderStats(){
 const p=state.points,l=minLevel(p),t=tribes.find(x=>x.id===state.tribe);
 const rates=production(state.tribe,p[3],state.speed,state.gold);
 $("he-value-0").textContent=fmt(strength(state.tribe,p[0]));
 $("he-value-1").textContent="%"+fmt(bonus(p[1]));
 $("he-value-2").textContent="%"+fmt(bonus(p[2]));
 const same=xs=>xs.every(x=>x===xs[0]);
 $("he-value-3").textContent=(same(rates.all)?"4 × "+fmt(rates.all[0]):fmt(sum(rates.all))+" toplam")+" /sa";
 $("he-level").textContent=fmt(l);$("he-spent").textContent=fmt(sum(p));$("he-left").textContent=fmt(4*(l+1)-sum(p));$("he-xp").textContent=fmt(xp(l));
 for(let i=0;i<4;i++){ $("he-all-"+i).textContent=fmt(rates.all[i]);$("he-single-"+i).textContent=fmt(rates.single[i]);}
 $("he-gold-all").checked=state.gold.every(Boolean);$("he-gold-all").indeterminate=state.gold.some(Boolean)&&!state.gold.every(Boolean);
 $("he-ability-title").textContent=t.name+" · ";$("he-ability").textContent=t.ability;
}
function renderRevival(){
 const t=tribes.find(x=>x.id===state.tribe);
 $("he-revive-note").textContent=t.cost?t.name+" · Kirilloid maliyet referansı":t.name+" · Maliyet katsayısı doğrulanmadı; süre ve XP gösteriliyor.";
 $("he-revival").innerHTML=Array.from({length:100},(_,l)=>{
  const c=cost(state.tribe,l);
  return '<tr id="he-row-'+l+'"><th scope="row">'+l+'</th>'+ (c?c.map(n=>'<td>'+fmt(n)+'</td>').join(""):'<td>—</td>'.repeat(4))+'<td class="he-cost-total">'+(c?fmt(sum(c)):"—")+'</td><td>'+duration(revivalSeconds(l,state.speed))+'</td><td>'+fmt(xp(l))+'</td></tr>';
 }).join("");
}
function setPoint(i,v){state.points[i]=clamp(v);$("he-point-"+i).value=String(state.points[i]);renderStats();}
for(let i=0;i<4;i++){
 $("he-point-"+i).addEventListener("input",e=>{if(e.target.value!=="")setPoint(i,e.target.value)});
 $("he-point-"+i).addEventListener("change",e=>setPoint(i,e.target.value));
 $("he-gold-"+i).addEventListener("change",e=>{state.gold[i]=e.target.checked;renderStats()});
}
root.addEventListener("click",e=>{const b=e.target.closest("button[data-skill]");if(!b)return;const i=Number(b.dataset.skill);setPoint(i,b.dataset.set!==undefined?Number(b.dataset.set):state.points[i]+Number(b.dataset.delta));});
$("he-gold-all").addEventListener("change",e=>{state.gold.fill(e.target.checked);state.gold.forEach((v,i)=>{$("he-gold-"+i).checked=v});renderStats()});
$("he-speed").addEventListener("change",e=>{state.speed=Number(e.target.value);renderStats();renderRevival()});
$("he-tribe").addEventListener("change",e=>{state.tribe=e.target.value;renderStats();renderRevival()});
$("he-reset").addEventListener("click",()=>{state.points=[0,0,0,4];state.gold.fill(false);state.points.forEach((v,i)=>{$("he-point-"+i).value=String(v);$("he-gold-"+i).checked=false});renderStats()});
$("he-jump").addEventListener("change",e=>{const row=$("he-row-"+e.target.value);if(row){const wrap=$("he-scroll");wrap.scrollTop=row.offsetTop-wrap.offsetTop-wrap.querySelector("thead").offsetHeight;row.classList.add("he-selected");wrap.querySelectorAll("tr.he-selected").forEach(r=>{if(r!==row)r.classList.remove("he-selected")});}});
renderStats();renderRevival();
})();

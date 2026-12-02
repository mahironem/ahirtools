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
 {id:"romans",name:"Romalılar",cost:[130,115,180,75],ability:"Savaş gücüne verilen her yetenek puanı kahramanın gücünü 80 yerine 100 artırır."},
 {id:"teutons",name:"Cermenler",cost:[180,130,115,75],ability:"Yağma bonusu: kahraman yağmaya katıldığında düşmanın sığınak koruması %20 azalır."},
 {id:"gauls",name:"Galyalılar",cost:[115,180,130,75],ability:"Atlı kahraman saatte +5 tarla hız bonusu kazanır (oyun hızına göre ölçeklenir)."},
 {id:"egyptians",name:"Mısırlılar",cost:[115,180,130,75],ability:"Kahramanın hammadde üretimi daha yüksektir: 1x sunucuda puan başına dengeli üretimde her kaynaktan 12, tek kaynakta 40."},
 {id:"huns",name:"Hunlar",cost:[180,130,115,75],ability:"Atlı kahramanın eşlik ettiği atlı ordular saatte +3 tarla hız bonusu kazanır (1x); orduda piyade bulunamaz."},
 {id:"spartans",name:"Spartalılar",cost:null,ability:"Spartalı silahlarından %50 daha fazla savaş gücü kazanır; Spartalı askerler daha yüksek silah bonusları alır."},
 {id:"vikings",name:"Vikingler",cost:null,ability:"Yöneticiler gibi düşman köyünün vatan sevgisini %5 azaltabilir. Yağmalarda da geçerlidir ancak köy fethedemez."}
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
const skillIcons=["attack","hero-attack-bonus","hero-defense-bonus","total-resources"];
const controls=i=>'<div class="he-points"><button type="button" data-skill="'+i+'" data-set="0" aria-label="'+skills[i]+' sıfırla">0</button><button type="button" data-skill="'+i+'" data-delta="-4" aria-label="'+skills[i]+' dört azalt">−4</button><input type="number" id="he-point-'+i+'" min="0" max="100" step="1" value="'+state.points[i]+'" aria-label="'+skills[i]+' puanı"><button type="button" data-skill="'+i+'" data-delta="4" aria-label="'+skills[i]+' dört artır">+4</button><button type="button" data-skill="'+i+'" data-set="100" aria-label="'+skills[i]+' maksimum">100</button></div>';
root.innerHTML=
 '<section class="he-panel he-main"><div class="he-toolbar"><label>Sunucu <select id="he-speed">'+opts(speeds,n=>"T4.6 "+n+"x")+'</select></label><label>Kahraman seç <select id="he-tribe">'+opts(tribes,t=>t.name,t=>t.id)+'</select></label><button type="button" id="he-reset">Sıfırla</button><label class="he-gold-toggle" title="Tüm hammaddelere %25 altın üretim bonusu uygula"><input type="checkbox" id="he-gold-all"> Altın (+%25)</label></div>'+
 '<h2>Kahraman özellikleri hesaplayıcısı</h2><div class="he-wrap"><table class="he-table he-skills"><thead><tr><th scope="col">Özellik</th><th scope="col">Puanlar (0–100)</th><th scope="col">Değerler</th></tr></thead><tbody>'+skills.map((n,i)=>'<tr><th scope="row">'+icon(skillIcons[i])+' '+n+'</th><td>'+controls(i)+'</td><td class="he-value" id="he-value-'+i+'"></td></tr>').join("")+'</tbody></table></div>'+
 '<div class="he-summary" aria-live="polite"><span>Gerekli en düşük seviye <strong id="he-level"></strong></span><span>Harcanan puan <strong id="he-spent"></strong></span><span>Gerekli deneyim <strong id="he-xp"></strong></span></div>'+
 '<p class="he-note he-production-note">Hammadde: 4× değer dengeli üretimde her bir kaynağın, | sonrasındaki değer tek kaynak seçildiğinde o kaynağın saatlik üretimidir.</p><div class="he-ability"><strong id="he-ability-title"></strong><span id="he-ability"></span></div></section>'+
 '<section class="he-panel"><div class="he-toolbar he-revive-heading"><div><h2>Canlandırma maliyeti &amp; zamanı</h2><p id="he-revive-note" class="he-note"></p></div></div>'+
 '<div class="he-wrap he-scroll" id="he-scroll" tabindex="0" aria-label="Seviyeye göre canlandırma tablosu"><table class="he-table he-revival"><thead><tr><th scope="col">Seviye</th>'+resHeads()+'<th scope="col">'+icon("total-resources")+' Toplam</th><th scope="col">'+icon("clock")+' Süre</th><th scope="col">Deneyim</th></tr></thead><tbody id="he-revival"></tbody></table></div>'+
 '<p class="he-note">0–99 seviyeleri gösterilir. Deneyim sütunu ilgili seviyeye ulaşmak için gereken toplam XP’dir (Kirilloid referansı). Canlandırma süresi resmî formülle hesaplanır: min(seviye + 1, 24) / aşağı yuvarla(hız/3 + 1), saat. Maliyet katsayıları yalnızca doğrulanmış kabileler için gösterilir. 99 üzeri seviyelerde farklı süre kuralı bulunur.</p></section>'+
 '<div class="he-grid he-reference-grid">'+
 panel("Kabileye özel kahraman avantajları",table(["Kabile","Kahraman yeteneği"],tribes.map(t=>[t.name,t.ability])))+
 panel("Kahraman Özellikleri",table(["Özellik","Etkisi"],[
 [icon("attack")+" Savaş gücü","Kahramanın kendi saldırı ve savunma değerlerini artırır. Atı yoksa piyade, atı varsa süvari sayılır."],
 [icon("hero-attack-bonus")+" Saldırı bonusu","Her puan, ordunun saldırı değerini %0,2 artırır; üst sınır %20’dir. Yalnızca kahraman saldırıya katıldığında uygulanır."],
 [icon("hero-defense-bonus")+" Savunma bonusu","Kahramanla birlikte savunma yapan kendi askerlerinin savunmasını puan başına %0,2 (en fazla %20) artırır. Askerlerin bağlı olduğu köy önemli değildir; müttefik askerler etkilenmez."],
 [icon("total-resources")+" Hammadde","Kahramanın bağlı olduğu köyün hammadde üretimini artırır. Tek bir kaynak seçilebilir veya üretim dört kaynak arasında dağıtılabilir. Tercih istenildiğinde değiştirilebilir."]
 ]))+
 panel("Temel kahraman bilgileri",table(["Özellik","Açıklama"],[
 ["Başlangıç seviyesi","0"],
 ["Başlangıç puanı","4 (hammaddeye atanmış)"],
 ["Seviye başına yeni puan","+4"],
 ["Temel savaş gücü","100"],
 ["Doğal can yenilenmesi","%10 / gün"],
 ["Seviye atlama","Can tamamen yenilenir (ölü kahramanı canlandırmaz)."],
 ["Savaş deneyimi","Öldürülen düşman birliğinin tahıl tüketimi başına 1 XP; savunmada paylaştırılır."],
 ["Kahramanı taşımak","Kahraman kendi diğer köylerine normal askerler gibi destek olarak gönderilebilir."],
 ["Merkez köyü değiştirme","1. Kahramanı kendi köyüne destek olarak gönder. <br>2. Göndermeden önce “Merkez köyü değiştir” seçeneğini işaretle. <br>3. Ulaştığında kahraman yeni köye bağlanır ve oradan kontrol edilir."],
 ["Hareket hızı","Eşyalar ve bonuslar hızı etkiler; birlikte hareket eden bir grup en yavaş birimin hızıyla sınırlıdır."],
 ["Kahraman Konağı","Yakındaki vahaları görmeyi ve fethetmeyi sağlar. 10, 15 ve 20. seviyelerde birer yeni vaha yuvası açılır. Fethedilen her vaha bağlı köye hammadde üretim bonusu verir."],
 ["Macera konumları","Maceralar başkentin ve Kahraman Konağı bulunan köylerin çevresinde oluşabilir. 20 Kasım 2025 ve sonrasında başlayan dünyalarda her köyden maceraya aynı seyahat süresiyle gidilebilir."],
 ["Yağma taşıma kapasitesi","Kahraman tek başına yağmadan hammadde taşıyamaz; beraberindeki askerler kendi taşıma kapasiteleriyle kaynak taşır."],
 ["Yağma bonusu eşyaları","Bu eşyaların etkisi yalnızca kahramanla birlikte seyahat eden askerlere uygulanır."],
 ["Sağlık","Savaş ve maceralar kahramanın canını azaltabilir. Sağlık durumunu düzenli kontrol et."]
 ]))+
 '<section class="he-panel he-experience"><h2>Kahraman Deneyimi</h2>'+
 table(["Konu","Açıklama"],[
 ["XP kazanma yolları","Savaşlar, maceralar, günlük görevler, görev sistemi ve bazı kahraman eşyaları XP kazandırır."],
 ["Seviye atlama","Bir sonraki XP eşiğine ulaşınca 4 yeni özellik puanı kazanılır ve kahramanın canı tamamen yenilenir."],
 ["Savaşlarda XP","Öldürülen düşman askerlerinin her 1 tahıl tüketimi 1 XP kazandırır."],
 ["Saldırı savaşları","Kahraman saldırıya katılırsa öldürülen düşman askerlerinin toplam tahıl tüketimi kadar XP kazanır. Savaş kaybedilse veya kahraman savaşta ölse bile XP kazanılır."],
 ["Savunma savaşları","XP, savunan kahramanların beraberindeki orduların tahıl tüketimi payına göre bölüşülür. Sonuçlar en yakın tam sayıya yuvarlanır."]
 ])+
 '<p class="he-note he-xp-links">İlgili rehberler: <a href="https://support.travian.com/articles/46" target="_blank" rel="noopener noreferrer">Maceralar</a> · <a href="https://support.travian.com/articles/16" target="_blank" rel="noopener noreferrer">Günlük görevler</a> · <a href="https://support.travian.com/articles/17" target="_blank" rel="noopener noreferrer">Görev sistemi</a> · <a href="https://support.travian.com/articles/89" target="_blank" rel="noopener noreferrer">Kahraman eşyaları</a> · <a href="https://support.travian.com/articles/45" target="_blank" rel="noopener noreferrer">Kahramana genel bakış</a> · <a href="https://support.travian.com/articles/49" target="_blank" rel="noopener noreferrer">Kahraman deneyimi</a></p></section></div>'+
 '<section class="he-panel he-adventure"><h2>Kahraman Sağlık Kaybı ve Macera Ödülleri</h2><p class="he-adventure-intro">İlk maceralar riskli olabilir. Kahramanını hazırlıksız göndermek gereksiz kayıplara yol açabilir.<br>Aşağıda, oyuncu testlerine dayanan ve 0 savaş gücüne sahip kahramanlar için macera ödüllerinin yaklaşık sağlık kaybını ve ne zaman geldiğini gösteren verileri bulabilirsiniz:</p>'+
 table(["#","Normal macera","Zor macera","Ödül","Görünür (başlangıçtan kaç saat sonra)"],[
 ["1","1–3%","3–4%","At","Başlangıçtan itibaren kullanılabilir"],
 ["2","2–4%","4–8%","İkmal.","Başlangıçtan itibaren kullanılabilir"],
 ["3","2–7%","7–12%","Askeri birim","Başlangıçtan itibaren kullanılabilir"],
 ["4","3–9%","9–16%","Gümüş","0–8 sa"],
 ["5","3–11%","11–20%","Şifa Merhemi","8–16 sa"],
 ["6","4–14%","14–24%","Öngörü Kitabı","16–24 saat"],
 ["7","4–16%","16–28%","İkmal.","24–32 saat"],
 ["8","4–18%","18–32%","Gümüş","32–40 saat"],
 ["9","5–21%","21–36%","—","40–48 saat"],
 ["10–15","5–34%","23–54%","Çeşitli/Bilinmeyen","48 saatten fazla"]
 ])+'<p class="he-note"><em>(Hızlı oyun dünyalarında saatleri dünya hızına bölün — ör. x2 için /2, x3 için /3.)</em></p></section>'+
 '<section class="he-panel he-adventure he-item-drops"><h2>Macera Eşya Düşüşleri</h2><p class="he-adventure-intro">Kahramanınızın maceralarda bulabileceği öğeler, oyunda ne kadar ilerlediğinize bağlıdır:</p>'+
 table(["Macera Aralığı","Eşya Bulunabilirliği"],[
 ["1–31","Parşömen, küçük veya büyük sargı ve sanat eseri yok"],
 ["32–61","Büyük sargı yok"],
 ["62+","Tüm eşyalar bulunabilir"]
 ])+'<p class="he-note">Not: Annual Special dünyalarında, kahraman bir Natar Boynuzu bulmak yerine (sargı bulmaya "geçerse"), küçük sargılar 31. maceradan önce nadiren ortaya çıkabilir.</p></section>'+
 '<section class="he-panel he-sources"><h2>Kaynaklar</h2><p>Travian: Legends standart referansı. Özel oyun dünyalarında kurallar değişebilir. Canlandırma maliyetleri Kirilloid’in açık modeline göre hesaplanır; yeni kabilelerin katsayıları doğrulanmadığından boş bırakılır. Üretim değerleri eski model yerine güncel resmî rehberden alınmıştır.</p><div><a href="https://support.travian.com/en/articles/45-hero-overview" target="_blank" rel="noopener noreferrer">Kahraman özellikleri</a> · <a href="https://support.travian.com/en/articles/141-hero-in-the-early-game" target="_blank" rel="noopener noreferrer">Üretim</a> · <a href="https://support.travian.com/en/articles/47-hero-health-and-revival" target="_blank" rel="noopener noreferrer">Canlandırma</a> · <a href="https://support.travian.com/en/articles/49-hero-experience" target="_blank" rel="noopener noreferrer">Deneyim</a> · <a href="https://support.travian.com/en/articles/20-game-versions-and-speed" target="_blank" rel="noopener noreferrer">Sunucu hızları</a> · <a href="https://github.com/kirilloid/travian/blob/master/src/model/t4/hero.ts" target="_blank" rel="noopener noreferrer">Kirilloid maliyet modeli</a> · <a href="https://github.com/kirilloid/travian/blob/master/src/model/t4.fs/hero.ts" target="_blank" rel="noopener noreferrer">Mısır / Hun modeli</a></div></section>';
const $=id=>document.getElementById(id);
function renderStats(){
 const p=state.points,l=minLevel(p),t=tribes.find(x=>x.id===state.tribe);
 const rates=production(state.tribe,p[3],state.speed,state.gold);
 $("he-value-0").textContent=fmt(strength(state.tribe,p[0]));
 $("he-value-1").textContent="%"+fmt(bonus(p[1]));
 $("he-value-2").textContent="%"+fmt(bonus(p[2]));
 $("he-value-3").innerHTML='<span class="he-resource-value" title="Dengeli üretim: her kaynaktan saatlik miktar | Tek kaynak: seçilen kaynağın saatlik miktarı">4×'+fmt(rates.all[0])+' | '+fmt(rates.single[0])+' '+icon("total-resources")+'</span>';
 $("he-level").textContent=fmt(l);$("he-spent").textContent=fmt(sum(p));$("he-xp").textContent=fmt(xp(l));
 $("he-gold-all").checked=state.gold.every(Boolean);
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
}
root.addEventListener("click",e=>{const b=e.target.closest("button[data-skill]");if(!b)return;const i=Number(b.dataset.skill);setPoint(i,b.dataset.set!==undefined?Number(b.dataset.set):state.points[i]+Number(b.dataset.delta));});
$("he-gold-all").addEventListener("change",e=>{state.gold.fill(e.target.checked);renderStats()});
$("he-speed").addEventListener("change",e=>{state.speed=Number(e.target.value);renderStats();renderRevival()});
$("he-tribe").addEventListener("change",e=>{state.tribe=e.target.value;renderStats();renderRevival()});
$("he-reset").addEventListener("click",()=>{state.points=[0,0,0,4];state.gold.fill(false);state.points.forEach((v,i)=>{$("he-point-"+i).value=String(v)});renderStats()});
renderStats();renderRevival();
})();

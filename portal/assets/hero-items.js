(function(){
"use strict";
const root=document.getElementById("hero-items-reference");if(!root)return;
const groups=window.AHIR_HERO_ITEMS;
const imageIds={"male":[1,10,100,101,102,103,104,105,106,107,108,109,11,110,111,112,113,114,115,116,117,118,119,12,120,121,122,123,124,125,126,127,128,129,13,130,131,132,133,134,135,136,137,138,139,14,140,141,142,143,144,145,146,147,148,15,16,17,18,19,2,20,21,22,23,24,25,26,27,28,29,3,30,31,32,33,34,35,36,37,38,39,4,40,41,42,43,44,45,46,47,48,49,5,50,51,52,53,54,55,56,57,58,59,6,60,61,62,63,64,65,66,67,68,69,7,73,74,75,76,77,78,79,8,80,81,82,83,84,85,86,87,88,89,9,90,91,92,93,94,95,96,97,98,99],"female":[1,10,100,101,102,11,115,116,117,118,119,12,120,121,122,123,124,125,126,127,128,129,13,130,131,132,133,134,135,136,137,138,139,14,140,141,142,143,144,145,146,147,148,15,16,17,18,19,2,20,21,22,23,24,25,26,27,28,29,3,30,31,32,33,34,35,36,37,38,39,4,40,41,42,43,44,45,46,47,48,49,5,50,51,52,53,54,55,56,57,58,59,6,60,61,62,63,64,65,66,67,68,69,7,73,74,75,76,77,78,79,8,80,81,82,83,84,85,86,87,88,89,9,90,91,92,93,94,95,96,97,98,99]};
const artBase="https://raw.githubusercontent.com/xPh03n1x/Travian-T4.6-Gpack/d1ddaadfb6bd437f8df4da0f6fa2d41bbe49f830/mainPage/img_ltr/hero/";
const categories=[["helmets","Miğferler","infantry-helmet"],["weapons","Sağ el silahları","attack"],["left","Sol el eşyaları","infantry-defense"],["armor","Zırhlar","armor-effects"],["boots","Çizmeler","speed"],["mounts","Atlar","speed"],["consumables","Sarf malzemeleri","capacity"]];
const tribes=[["romans","Romalılar"],["teutons","Cermenler"],["gauls","Galyalılar"],["egyptians","Mısırlılar"],["huns","Hunlar"],["spartans","Spartalılar"],["vikings","Vikingler"]];
const speeds=[1,2,3,5,10],movement={1:1,2:2,3:2,5:2,10:4};
const limits={1:2000,2:1300,3:1000,5:700,10:400},fraction={1:"%100",2:"2/3",3:"1/2",5:"1/3",10:"yaklaşık 1/6"},cool={1:24,2:24,3:12,5:12,10:6};
const fmt=n=>Number(n).toLocaleString("tr-TR",{maximumFractionDigits:2});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const metric=k=>"/portal/assets/metric-icons/"+k+"-v1.webp";
const unitArt=u=>"/portal/assets/troop-icons-v2/"+u.id+".webp";
const icon=(k)=>'<img class="hi-metric" src="'+metric(k)+'" alt="" width="20" height="20">';
const options=(xs)=>xs.map(([v,n])=>'<option value="'+esc(v)+'">'+esc(n)+'</option>').join("");
const state={sex:"male",speed:1,tribe:"all",category:"all",query:"",global:1,tiers:{},compare:false,spartan:true};
const openSections=new Set(["helmets","weapons-romans"]);
const normalize=s=>String(s).toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");
const roman=["I","II","III"];
function consumable(id,speed){
 const c={106:["Her merhem +%1 can yeniler; en fazla %100 can.","health"],107:["Her ferman +10 XP verir; deneyim bonusları da uygulanır.","xp"],108:["Ölü kahramanı ücretsiz, anında canlandırır. 1x için 24 saat bekleme; hızlı dünyalarda daha kısa.","health"],109:["Bağlı köyün vatan sevgisini her yazıt +%1 artırır; üst sınır %125.","shield"],110:["Özellik puanlarını sıfırlar; yeniden dağıtabilirsin.","xp"],111:["Günlük KP üretiminin "+fraction[speed]+" kadarı; en fazla "+fmt(limits[speed])+" KP. Kullanım aralığı "+cool[speed]+" saat. İlk 31 macerada bulunmaz (eşya üretimli dünyalarda farklıdır).","cp"],112:["Her sargı bir kaybı kurtarır, toplam kaybın en fazla %25’i. Savaştan önce kuşan; dönüş veya en az 24 saat iyileşme süresi.","health"],113:["Her sargı bir kaybı kurtarır, toplam kaybın en fazla %33’ü. Küçük sargıyla aynı kullanım koşulları.","health"],114:["Her kafes bir hayvan yakalar; savaş olmaz. Hayvanlar ücretsiz savunur ve tahıl tüketmez.","shield"]};return c[id][0];
}
function value(e,key,v,speed=state.speed){
 if(key==="unit"&&e.tribe==="spartans"&&state.spartan){const map={3:4,4:6,5:8,6:8,8:12,10:16,9:12,12:18,15:24};return map[v]}
 if(key==="strength"&&e.tribe==="spartans"&&state.spartan)return v*1.5;
 if(key==="cp")return speed===3?v/2:v;
 if(key==="regen")return speed===3?v*2:v;
 if(key==="spurs"||key==="mount")return v*movement[speed];
 return v;
}
function describe(e,[key,base],speed=state.speed){
 const n=value(e,key,base,speed),v=fmt(n),pct="%"+v;
 const t={xp:"Deneyim +"+pct,regen:"Günlük +"+v+" can yenilenmesi"+(![1,3].includes(speed)?" (1x referansı)":""),cp:"Günlük "+v+" kültür puanı"+(![1,3].includes(speed)?" (1x referansı)":""),stable:"Ahır eğitim süresi −"+pct,barracks:"Kışla eğitim süresi −"+pct,strength:"Kahraman savaş gücü +"+v,unit:e.unit?e.unit.name+" başına +"+v+" saldırı, +"+v+" savunma":"",return:"Dönüş hızı +"+pct,own:"Kendi köyleri arasında hareket hızı +"+pct,alliance:"Birlik / konfederasyon içi hareket hızı +"+pct,cranny:"Düşmanın sığınak koruması −"+pct,natar:"Natarlara karşı saldırı +"+pct,damage:"Alınan hasar −"+v+" can puanı",longmarch:"İlk 20 tarladan sonraki hareket hızı +"+pct,spurs:"Kahraman hızı +"+v+" tarla/sa",mount:"Kahramanın atlı hızı "+v+" tarla/sa",consumable:e.cat==="consumables"?consumable(e.id,speed):""};
 return t[key];
}
const effectsIcons={xp:"training-bonus",regen:"armor-effects",cp:"kp",stable:"cavalry-helmet",barracks:"infantry-helmet",strength:"attack",return:"speed",own:"speed",alliance:"speed",cranny:"capacity",natar:"hero-attack-bonus",damage:"hero-defense-bonus",longmarch:"speed",spurs:"speed",mount:"speed",consumable:"capacity"};
function art(e,sex){
 const neutral=e.cat==="mounts"||e.cat==="consumables";
 const use=neutral?"male":sex;
 const exists=imageIds[use].includes(e.id);
 const fallback=e.unit?unitArt(e.unit):metric(categories.find(c=>c[0]===e.cat)[2]);
 return {src:exists?artBase+use+"/items/item"+e.id+".png":fallback,fallback,exists};
}
function card(g){
 const i=state.tiers[g[0].group]??state.global;const e=g[Math.min(i-1,g.length-1)],a=art(e,state.sex);
 return '<article class="hi-card" data-group="'+e.group+'"><div class="hi-picture"><img class="hi-art" src="'+esc(a.src)+'" data-fallback="'+esc(a.fallback)+'" alt="'+esc(e.name)+'" loading="lazy" width="76" height="76">'+(!a.exists?'<small>Temsili ikon</small>':'')+'</div><div class="hi-body"><h3>'+esc(e.name)+'</h3>'+(e.original?'<span class="hi-original">'+esc(e.original)+'</span>':"")+'<div class="hi-effects">'+e.effects.map(f=>'<div><img class="hi-metric" src="'+esc(f[0]==="unit"?unitArt(e.unit):metric(effectsIcons[f[0]]))+'" alt="" width="20" height="20"><span>'+esc(describe(e,f))+'</span></div>').join("")+'</div>'+(state.compare&&g.length===3?'<div class="hi-compare">'+g.map((x,j)=>'<div><b>'+roman[j]+'</b> '+esc(x.effects.map(f=>describe(x,f)).join(" · "))+'</div>').join("")+'</div>':"")+'</div>'+(g.length===3?'<div class="hi-tiers" role="group" aria-label="Eşya kademesi">'+g.map((x,j)=>'<button type="button" data-tier="'+(j+1)+'" data-group="'+e.group+'" aria-pressed="'+(j+1===i)+'" title="'+esc(x.name)+'">'+roman[j]+'</button>').join("")+'</div>':"")+'</article>';
}
function matches(g){
 const e=g[0];if(state.category!=="all"&&e.cat!==state.category)return false;
 if(e.tribe&&state.tribe!=="all"&&e.tribe!==state.tribe)return false;
 const q=normalize(state.query.trim());if(!q)return true;
 return g.some(x=>normalize([x.name,x.original,x.unit?.name,...x.effects.map(f=>describe(x,f)),categories.find(c=>c[0]===x.cat)[1],tribes.find(t=>t[0]===x.tribe)?.[1]].join(" ")).includes(q));
}
function detail(id,title,items,ic){
 if(!items.length)return "";
 return '<details class="hi-section" data-section="'+id+'" '+(openSections.has(id)||state.query.trim()||state.category!=="all"||state.tribe!=="all"&&id.startsWith("weapons-")?"open":"")+'><summary>'+icon(ic)+'<strong>'+esc(title)+'</strong><span class="hi-count">'+items.length+'</span></summary><div class="hi-grid">'+items.map(card).join("")+'</div></details>';
}
function render(){
 const filtered=groups.filter(matches);let html="";
 for(const [key,label,ic] of categories){
  if(key==="weapons"){const arr=filtered.filter(g=>g[0].cat===key);if(arr.length)html+='<section class="hi-weapons"><h2>'+icon(ic)+' '+label+'</h2><p class="hi-small">Silah bonusu, kahramanla birlikte savaşan ve aynı köye bağlı ilgili birliklere uygulanır.</p>'+tribes.map(([t,n])=>detail("weapons-"+t,n,arr.filter(g=>g[0].tribe===t),ic)).join("")+'</section>';}
  else html+=detail(key,label,filtered.filter(g=>g[0].cat===key),ic);
 }
 document.getElementById("hi-catalog").innerHTML=html||'<p class="hi-empty">Aramana uygun eşya bulunamadı.</p>';
 document.getElementById("hi-count").textContent=filtered.length+" eşya ailesi · "+filtered.reduce((n,g)=>n+g.length,0)+" eşya";
 document.getElementById("hi-timing").innerHTML='<span>I. kademe <b>Başlangıç</b></span><span>II. kademe <b>'+fmt(70/state.speed)+' gün</b></span><span>III. kademe <b>'+fmt(140/state.speed)+' gün</b></span><span>Açık artırma <b>~'+fmt(24/state.speed)+' sa</b></span>';
}
root.innerHTML='<section class="hi-panel"><div class="hi-toolbar"><label>Sunucu<select id="hi-speed">'+options(speeds.map(s=>[s,"T4.6 "+s+"x"]))+'</select></label><label>Kahraman<select id="hi-sex">'+options([["male","♂ Erkek"],["female","♀ Kadın"]])+'</select></label><label>Kabile<select id="hi-tribe">'+options([["all","Tümü"],...tribes])+'</select></label><label>Kategori<select id="hi-category">'+options([["all","Tümü"],...categories.map(c=>c.slice(0,2))])+'</select></label><label class="hi-search">Eşya ara<input id="hi-query" type="search" placeholder="Miğfer, Lejyoner, deneyim…"></label></div><div class="hi-actions"><span>Tüm kademeler</span><div class="hi-global">'+roman.map((n,i)=>'<button type="button" data-global="'+(i+1)+'" aria-pressed="'+(i===0)+'">'+n+'</button>').join("")+'</div><label><input type="checkbox" id="hi-compare"> Kademeleri karşılaştır</label><label title="Spartalı kahramana özel gerçek değerler"><input type="checkbox" id="hi-spartan" checked> Sparta avantajı</label><button type="button" id="hi-expand">Tümünü aç</button><button type="button" id="hi-collapse">Tümünü kapat</button><button type="button" id="hi-reset">Sıfırla</button></div><div id="hi-timing" class="hi-timing"></div><p class="hi-small">Standart dünyalarda yaklaşık kademe açılışları; özel oyun dünyalarında nadirlik ve eşya üretimi farklıdır. Kadın/erkek seçimi yalnızca görselleri değiştirir. <span id="hi-count" aria-live="polite"></span></p></section><div id="hi-catalog"></div><section class="hi-panel hi-notes"><h2>Kurallar ve kaynaklar</h2><p>1x standart eşya değerleri ve doğrulanmış 3x farkları kullanılır. Diğer hızlarda kültür puanı ve iyileşme için 1x referansı gösterilir. Hareket hızı katsayısı 1x/2x/3x/5x/10x için 1/2/2/2/4 olarak uygulanır. At hızları Galya kabile avantajı hariçtir. Cermen yağma avantajı hırsız torbasıyla birleşir. Eğitim miğferi ve silah etkileri için resmî kullanım koşulları geçerlidir.</p><p>Gönderilen Kirilloid dökümü katalog temeli olarak kullanıldı; resmî rehberdeki III. kademe kültür miğferi (1.600 KP), parçalı zırh (+125/+500/+2.000 güç) ve sığınak etkileriyle uyumlu güncellendi. Bazı yeni kabile eşya adları açıklayıcı Türkçe çeviridir; kaynak adları ayrıca görünür. Eksik eşya görsellerinde temsili AhirTools ikonları gösterilir. Görseller üçüncü taraf grafik arşivinden yüklenir; arşivin kullanım hakları ilgili hak sahiplerine aittir.</p><div><a href="https://support.travian.com/articles/89" target="_blank" rel="noopener noreferrer">Eşyalar ve atlar</a> · <a href="https://support.travian.com/articles/93" target="_blank" rel="noopener noreferrer">Miğfer, zırh, çizme</a> · <a href="https://support.travian.com/articles/92" target="_blank" rel="noopener noreferrer">Sol el</a> · <a href="https://support.travian.com/articles/90" target="_blank" rel="noopener noreferrer">Sarf malzemeleri</a> · <a href="https://support.travian.com/articles/99" target="_blank" rel="noopener noreferrer">Sparta silahları</a> · <a href="https://support.travian.com/articles/20" target="_blank" rel="noopener noreferrer">Oyun hızları</a> · <a href="https://support.travian.com/articles/23" target="_blank" rel="noopener noreferrer">Özel eşya nadirlikleri</a> · <a href="https://support.travian.com/articles/194" target="_blank" rel="noopener noreferrer">Eşya üretimi</a> · <a href="https://travian.xgread.com/items.php" target="_blank" rel="noopener noreferrer">Kirilloid referansı</a> · <a href="https://github.com/xPh03n1x/Travian-T4.6-Gpack" target="_blank" rel="noopener noreferrer">Grafik arşivi</a></div></section>';
const $=id=>document.getElementById(id);
function globalButtons(){root.querySelectorAll("[data-global]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.global)===state.global)))}
for(const [id,key,convert] of [["hi-speed","speed",Number],["hi-sex","sex",String],["hi-tribe","tribe",String],["hi-category","category",String]])$(id).addEventListener("change",e=>{state[key]=convert(e.target.value);render()});
$("hi-query").addEventListener("input",e=>{state.query=e.target.value;render()});
$("hi-compare").addEventListener("change",e=>{state.compare=e.target.checked;render()});
$("hi-spartan").addEventListener("change",e=>{state.spartan=e.target.checked;render()});
root.addEventListener("toggle",e=>{if(e.target.matches?.("details[data-section]")&&e.target.isConnected){if(e.target.open)openSections.add(e.target.dataset.section);else openSections.delete(e.target.dataset.section)}},true);
root.addEventListener("error",e=>{const im=e.target;if(im.classList?.contains("hi-art")&&im.dataset.fallback&&im.getAttribute("src")!==im.dataset.fallback){im.src=im.dataset.fallback;const parent=im.parentElement;if(!parent.querySelector("small")){const s=document.createElement("small");s.textContent="Temsili ikon";parent.append(s)}}},true);
root.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.tier){state.tiers[b.dataset.group]=Number(b.dataset.tier);const g=groups.find(g=>g[0].group===Number(b.dataset.group));const old=b.closest(".hi-card");old.outerHTML=card(g);root.querySelector('[data-group="'+g[0].group+'"] [data-tier="'+b.dataset.tier+'"]')?.focus()}else if(b.dataset.global){state.global=Number(b.dataset.global);state.tiers={};globalButtons();render()}});
$("hi-expand").addEventListener("click",()=>root.querySelectorAll("details[data-section]").forEach(d=>{d.open=true;openSections.add(d.dataset.section)}));
$("hi-collapse").addEventListener("click",()=>root.querySelectorAll("details[data-section]").forEach(d=>{d.open=false;openSections.delete(d.dataset.section)}));
$("hi-reset").addEventListener("click",()=>{Object.assign(state,{sex:"male",speed:1,tribe:"all",category:"all",query:"",global:1,tiers:{},compare:false,spartan:true});for(const [id,val] of [["hi-speed",1],["hi-sex","male"],["hi-tribe","all"],["hi-category","all"],["hi-query",""]])$(id).value=String(val);$("hi-compare").checked=false;$("hi-spartan").checked=true;openSections.clear();openSections.add("helmets");openSections.add("weapons-romans");globalButtons();render()});
render();
})();
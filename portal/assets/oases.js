/* Travian Legends oasis reference. Data: official Help Center 48, 190, 20, 149.
   Production follows the farming guide (190): 10 / 40 / 80, including crop.
   Storage is the published reference per resource, not an asserted speed-dependent capacity. */
(function(){
"use strict";
const root=document.getElementById("oasis-reference");if(!root)return;
const names=["Odun","Tuğla","Demir","Tahıl"],keys=["wood","clay","iron","crop"];
const fmt=n=>new Intl.NumberFormat("tr-TR",{maximumFractionDigits:2}).format(n);
const speeds=[1,2,3,5,10];
const data=[];
for(let i=0;i<3;i++){
 for(const type of [1,2,3]){
  const bonus=[0,0,0,0],rate=[10,10,10,10];
  bonus[i]=type===3?50:25;rate[i]=type===3?80:40;
  if(type===2){bonus[3]=25;rate[3]=40}
  data.push({id:keys[i]+type,group:i,type,bonus,rate,cap:type===1?1000:2000,natar:type===3});
 }
}
for(const type of [1,2])data.push({id:"crop"+type,group:3,type,bonus:[0,0,0,type*25],rate:[10,10,10,type*40],cap:type*1000,natar:false});
const animals=[["Sıçan",1],["Örümcek",1],["Yılan",1],["Yarasa",1],["Yaban Domuzu",2],["Kurt",2],["Ayı",3],["Timsah",3],["Kaplan",3],["Fil",5]];
const initial=[5,3,3,2,1];
const icon=i=>'<img class="oa-icon" src="/portal/assets/resources/'+keys[i]+'-v2.webp" width="20" height="20" alt="" aria-hidden="true">';
const metric=(name,alt="")=>'<img class="oa-icon" src="/portal/assets/metric-icons/'+name+'-v1.webp" width="20" height="20" alt="'+alt+'" aria-hidden="true">';
const bonusText=o=>o.bonus.map((v,i)=>v?names[i]+" +%"+v:"").filter(Boolean).join(" · ");
const opts=(xs,fn)=>xs.map(x=>'<option value="'+x+'">'+fn(x)+'</option>').join("");
const select=(id,label,options)=>'<select id="'+id+'" aria-label="'+label+'">'+options+'</select>';
const sum=a=>a.reduce((x,y)=>x+y,0);
const table=(heads,rows)=>'<div class="oa-table-wrap"><table class="oa-table"><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(v=>'<td>'+v+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const card=(title,body)=>'<section class="oa-panel"><h2>'+title+'</h2>'+body+'</section>';
// Typical animals per individual oasis type, in display order.
const fauna={
  "wood1": [
    4,
    5,
    6
  ],
  "wood2": [
    4,
    5,
    6
  ],
  "wood3": [
    4,
    5,
    6,
    8
  ],
  "clay1": [
    0,
    1,
    4
  ],
  "clay2": [
    0,
    1,
    4
  ],
  "clay3": [
    0,
    1,
    4,
    7
  ],
  "iron1": [
    0,
    1,
    3
  ],
  "iron2": [
    0,
    1,
    3
  ],
  "iron3": [
    0,
    1,
    3,
    6
  ],
  "crop1": [
    0,
    2,
    6,
    8
  ],
  "crop2": [
    0,
    2,
    7,
    8
  ]
};
const fields=names.map((n,i)=>icon(i)+" "+n);
const resourceHeads=()=>names.map((n,i)=>'<th scope="col" title="'+n+'"><span class="oa-resource-head" aria-label="'+n+'">'+icon(i)+'<span>'+n+'</span></span></th>').join("");
const percent=v=>v?"%"+v:"—";
function typeRows(){
 return data.map((o,i)=>'<tr data-oasis="'+o.id+'"><td><input type="radio" name="oa-type" value="'+o.id+'" aria-label="'+bonusText(o)+(o.natar?" · Natar bölgesi":"")+'"'+(i===0?' checked':'')+'></td>'+o.bonus.map(v=>'<td class="'+(v?"oa-positive":"oa-zero")+'">'+percent(v)+'</td>').join("")+'<td class="oa-region">'+(o.natar?'Natar':'—')+'</td></tr>').join("");
}
function fillTime(cap,rate){
 const seconds=Math.ceil(cap*3600/rate);
 return [Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
}
// Share the exact Nature unit stats and artwork used by the Askerler page.
const natureUnits=window.AHIR_TROOPS?.tribes?.find(t=>t.id==="nature")?.units||[];
const animalName=index=>index===0?"Sıçan":natureUnits.find(u=>u.id==="nature-"+index)?.name||animals[index]?.[0]||"";
function faunaDetail(oasisId){
 const listed=fauna[oasisId];
 const units=listed.map(index=>natureUnits.find(u=>u.id==="nature-"+index));
 const valid=units.every(u=>u&&Number.isFinite(u.di)&&Number.isFinite(u.dc));
 const avg=key=>valid?fmt(Math.round(sum(units.map(u=>u[key]))/units.length)):"—";
 const rows=listed.map((index,i)=>{
  const name=animalName(index);
  const u=units[i];
  const img=u?'<img class="oa-animal-icon" src="/portal/assets/troop-icons-v2/'+u.id+'.webp" width="24" height="24" alt="" aria-hidden="true">':"";
  return '<div class="oa-animal">'+img+'<span>'+name+'</span></div>';
 }).join("");
 return '<div class="oa-animal-list">'+rows+'</div>'+
 '<div class="oa-defense-average" title="Listelenen hayvan türlerinin eşit ağırlıklı, hayvan başına ortalama temel savunması; en yakın tam sayıya yuvarlanır.">'+
 '<span class="oa-defense-value" aria-label="Ortalama piyade savunması '+avg("di")+'">'+metric("infantry-defense")+' <strong>'+avg("di")+'</strong></span>'+
 '<span class="oa-defense-value" aria-label="Ortalama süvari savunması '+avg("dc")+'">'+metric("cavalry-defense")+' <strong>'+avg("dc")+'</strong></span>'+
 '<span class="oa-defense-label">/ hayvan (ort.)</span></div>'+
 '<small>Sık görülen türler; kesin liste değildir.</small>';
}
function detailRows(o,speed){
 const rates=o.rate.map(v=>v*speed);
 const row=(label,values,cls="")=>'<tr class="'+cls+'"><th scope="row">'+label+'</th>'+values.map(v=>'<td>'+v+'</td>').join("")+'</tr>';
 return row("Bonus",o.bonus.map(percent),"oa-detail-bonus")+row("Üretim /sa",rates.map(fmt),"oa-detail-rate")+row("Kapasite",rates.map(()=>fmt(o.cap)))+row("Dolma süresi",rates.map(v=>fillTime(o.cap,v)),"oa-time")+ '<tr><th scope="row">Doğa</th><td colspan="4" class="oa-fauna">'+faunaDetail(o.id)+'</td></tr>';
}
const sources=[["Vaha türleri ve fetih","https://support.travian.com/tr/articles/48-vaha"],["Erken oyun vaha yağmacılığı","https://support.travian.com/en/articles/190-early-game-oasis-farming"],["Oyun hızları","https://support.travian.com/tr/articles/20-oyun-surumleri-ve-hiz"],["Su İşleri","https://support.travian.com/en/articles/149-5-things-to-consider-about-egyptians"],["Kirilloid (karşılaştırma bağlantısı)","https://travian.kirilloid.ru/oases.php"]];
root.innerHTML=
 '<section class="oa-panel oa-primary"><div class="oa-toolbar"><div><h2>Vaha türleri, üretim ve kapasite</h2><p>Vaha türünü seçerek detaylarını incele.</p></div><label>Sunucu '+select("oa-speed","Sunucu hızı",opts(speeds,n=>"T4.6 "+n+"x"))+'</label></div>'+
 '<div class="oa-reference-layout"><div class="oa-type-panel"><h3>Vaha türleri</h3><div class="oa-table-wrap"><table class="oa-table oa-types"><thead><tr><th scope="col" aria-label="Seçim"></th>'+resourceHeads()+'<th scope="col">Bölge</th></tr></thead><tbody id="oa-types">'+typeRows()+'</tbody></table></div></div>'+
 '<div class="oa-detail-panel"><h3 id="oa-selected-title"></h3><div class="oa-table-wrap"><table class="oa-table oa-detail"><thead><tr><th scope="col">Özellik</th>'+resourceHeads()+'</tr></thead><tbody id="oa-detail"></tbody></table></div><div class="oa-summary" aria-live="polite"><span>Toplam üretim <strong id="oa-total-rate"></strong> /sa</span><span>Toplam kapasite <strong id="oa-total-cap"></strong></span></div></div></div>'+
 '<details class="oa-reference-note"><summary>Üretim ve kapasite açıklamaları</summary><p class="oa-note">Saatlik üretim seçilen hıza göre çarpılır. Dolma süresi, boş depodan başlayarak kesintisiz üretimle her hammaddenin kendi kapasitesine ulaşması için gereken süredir (saat:dakika:saniye). Kapasite, resmî vaha tablosundaki kaynak başına 1.000 / 2.000 referansıdır; farklı dünyalardaki kapasite değişimleri ayrıca doğrulanmalıdır. Üretimde Kirilloid ve resmî erken oyun vaha rehberiyle uyumlu 10 / 40 / 80 değerleri kullanılır; tahıl için de aynı kural geçerlidir. Natar bölgesine özel %50 odun, tuğla ve demir vahaları Avrupa haritasında bulunmaz.</p></details></section>'+
 '<div class="oa-grid">'+
 card("Fetih ve kahraman konağı",table(["Kahraman Konağı","Vaha yuvası"],[["Seviye 0–9",0],["Seviye 10–14",1],["Seviye 15–19",2],["Seviye 20",3]])+'<h3>Rakip köyün vahasını alma</h3>'+table(["Rakibin vaha sayısı","Gerekli kahraman saldırısı"],[[1,3],[2,2],[3,1]])+'<p class="oa-note">Köyün çevresindeki 7×7 alanda (her yönde en fazla 3 kare) boş vaha yuvası gerekir. Savunmayı temizle; kahramanla vatan sevgisi sıfırlanana kadar saldır. Saldırı adetleri tam bağlılık için referanstır. Kahraman tüketilmez.</p>')+
 card("Yağma, vatan sevgisi ve terk etme",table(["Mekanik","Değer"],[["Sahipli vaha yağması","En fazla %10"],["Yağma hakkının yenilenmesi","10 dk"],["Vatan sevgisi artışı","+%1 / 30 dk"],["Vahayı bırakma · 1x","Yaklaşık 6 sa"],["Vahayı bırakma · 3x","Yaklaşık 2 sa"],["Kendi vahanı yağmalama","Net kazanç 0"]])+'<p class="oa-note">Sahipli vaha yağmasında kaynaklar bağlı köyden gelir. Köy el değiştirirse vahalar serbest kalır. Vahaya gönderilen destekler bağlı köyden beslenir.</p>')+
 card("Başlangıç koruması ve doğa",table(["Sunucu hızı","İlk koruma / yeniden doğma başlangıcı"],speeds.map((s,i)=>[s+"x",initial[i]+" gün"]))+'<p class="oa-note">İlk hayvanlar temizlenmeden sahipsiz vahanın üretimini varsayma. Başlangıç korumasında yeni doğa birliği oluşmaz. Koruma bitince hayvanlar yeniden doğabilir. Saldırıdan önce haritadaki gerçek hayvan sayısını kontrol et.</p>')+
 card("Vaha türlerine göre sık görülen hayvanlar",table(["Vaha","Doğa birlikleri"],data.map(o=>[icon(o.group)+" "+bonusText(o),fauna[o.id].map(animalName).join(", ")]))+'<p class="oa-note">Bunlar yaygın türlerdir, kesin doğma olasılıkları veya tam birlik listesi değildir.</p>')+
 card("Doğa birliği öldürme ödülleri",table(["Hayvan",icon(3)+" Tüketim","Her kaynak","Toplam ödül"],animals.map(([name,upkeep])=>[name,upkeep,fmt(upkeep*40),fmt(upkeep*160)]))+'<p class="oa-note">Öldürülen her doğa birliğinin tüketim puanı başına 40 adet her hammaddeden kahraman envanterine eklenir. Kahramanın savaşa katılması veya hayatta kalması şart değildir. Bu ödül, vahanın yağmalanabilir deposundan ayrıdır.</p>')+
 '</div><section class="oa-panel oa-sources"><h2>Kaynaklar ve kapsam</h2><p>Travian: Legends standart referansları; özel dünyalarda farklı kurallar uygulanabilir. Kirilloid vaha sayfası araştırma sırasında erişim hatası verdi; sayısal tablo resmî kaynaklara dayanır.</p><div>'+sources.map(([n,u])=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+n+'</a>').join(" · ")+'</div></section>';
const $=id=>document.getElementById(id);
let selected=data[0].id;
function renderDetail(){
 const o=data.find(v=>v.id===selected)||data[0];
 const speed=Number($("oa-speed").value);
 $("oa-selected-title").textContent=bonusText(o)+(o.natar?" · Natar bölgesi":"");
 $("oa-detail").innerHTML=detailRows(o,speed);
 $("oa-total-rate").textContent=fmt(sum(o.rate)*speed);
 $("oa-total-cap").textContent=fmt(o.cap*4);
 $("oa-types").querySelectorAll("tr[data-oasis]").forEach(row=>{
  const active=row.dataset.oasis===o.id;
  row.classList.toggle("oa-selected",active);
  row.querySelector("input").checked=active;
 });
}
$("oa-speed").addEventListener("change",renderDetail);
$("oa-types").addEventListener("change",e=>{
 if(e.target.name!=="oa-type"||!data.some(o=>o.id===e.target.value))return;
 selected=e.target.value;renderDetail();
});
$("oa-types").addEventListener("click",e=>{
 if(e.target.closest("input"))return;
 const row=e.target.closest("tr[data-oasis]");if(!row)return;
 selected=row.dataset.oasis;renderDetail();row.querySelector("input").focus();
});
renderDetail();
})();

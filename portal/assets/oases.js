/* Travian Legends oasis reference. Data: official Help Center 48, 190, 20, 149.
   The detailed oasis table (48) takes precedence over the simplified farming guide (190).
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
  const bonus=[0,0,0,0],rate=[10,10,10,11];
  bonus[i]=type===3?50:25;rate[i]=type===3?80:40;
  if(type===2){bonus[3]=25;rate[3]=41}
  data.push({id:keys[i]+type,group:i,type,bonus,rate,cap:type===1?1000:2000,natar:type===3});
 }
}
for(const type of [1,2])data.push({id:"crop"+type,group:3,type,bonus:[0,0,0,type*25],rate:[10,10,10,1+type*40],cap:type*1000,natar:false});
const animals=[["Fare",1],["Örümcek",1],["Yılan",1],["Yarasa",1],["Yaban Domuzu",2],["Kurt",2],["Ayı",3],["Timsah",3],["Kaplan",3],["Fil",5]];
const initial=[5,3,3,2,1];
const icon=i=>'<img class="oa-icon" src="/portal/assets/resources/'+keys[i]+'-v2.webp" width="20" height="20" alt="" aria-hidden="true">';
const metric=(name,alt="")=>'<img class="oa-icon" src="/portal/assets/metric-icons/'+name+'-v1.webp" width="20" height="20" alt="'+alt+'" aria-hidden="true">';
const bonusText=o=>o.bonus.map((v,i)=>v?names[i]+" +%"+v:"").filter(Boolean).join(" · ");
const bonusMarkup=o=>o.bonus.map((v,i)=>v?'<span class="oa-bonus">'+icon(i)+' +%'+v+'</span>':"").join("");
const opts=(xs,fn)=>xs.map(x=>'<option value="'+x+'">'+fn(x)+'</option>').join("");
const select=(id,label,options)=>'<select id="'+id+'" aria-label="'+label+'">'+options+'</select>';
const sum=a=>a.reduce((x,y)=>x+y,0);
const table=(heads,rows)=>'<div class="oa-table-wrap"><table class="oa-table"><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(v=>'<td>'+v+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const card=(title,body)=>'<section class="oa-panel"><h2>'+title+'</h2>'+body+'</section>';
function rateRows(speed,filter){
 return data.filter(o=>filter==="all"||(filter==="natar"?o.natar:o.group===Number(filter))).map(o=>{
  const rate=o.rate.map(x=>x*speed);
  return '<tr><th scope="row"><span class="oa-kind">'+icon(o.group)+' '+names[o.group]+' · Tür '+o.type+'</span>'+(o.natar?'<small class="oa-natar">Natar bölgesi</small>':"")+'</th><td class="oa-bonuses">'+bonusMarkup(o)+'</td>'+rate.map((v,i)=>'<td class="'+(o.bonus[i]?"oa-main-rate":"")+'">'+fmt(v)+'</td>').join("")+'<td class="oa-total-rate">'+fmt(sum(rate))+'</td><td>'+fmt(o.cap)+'</td><td>'+fmt(o.cap*4)+'</td></tr>';
 }).join("");
}
function combined(ids,water){
 const base=[0,0,0,0];for(const id of ids){const o=data.find(x=>x.id===id);if(o)o.bonus.forEach((v,i)=>base[i]+=v)}
 return {base,effective:base.map(v=>v*(1+water*.05))};
}
const fields=names.map((n,i)=>icon(i)+" "+n);
const oasisOptions='<option value="">Yok</option>'+data.map(o=>'<option value="'+o.id+'">'+bonusText(o)+(o.natar?" (Natar)":"")+'</option>').join("");
const sources=[["Vaha türleri ve fetih","https://support.travian.com/tr/articles/48-vaha"],["Erken oyun vaha yağmacılığı","https://support.travian.com/tr/articles/190-erken-oyun-vaha-ciftciligi"],["Oyun hızları","https://support.travian.com/tr/articles/20-oyun-surumleri-ve-hiz"],["Su İşleri","https://support.travian.com/en/articles/149-5-things-to-consider-about-egyptians"],["Kirilloid (karşılaştırma bağlantısı)","https://travian.kirilloid.ru/oases.php"]];
root.innerHTML=
 '<section class="oa-panel oa-primary"><div class="oa-toolbar"><div><h2>Vaha türleri, üretim ve kapasite</h2><p>Fetih bonusu ile sahipsiz vahanın kendi üretimi ayrı değerlerdir.</p></div><label>Sunucu '+select("oa-speed","Sunucu hızı",opts(speeds,n=>"T4.6 "+n+"x"))+'</label><label>Vaha türü '+select("oa-filter","Vaha türü",'<option value="all">Tümü</option>'+opts([0,1,2,3],i=>names[i])+'<option value="natar">Natar bölgesi</option>')+'</label></div>'+
 '<div class="oa-table-wrap"><table class="oa-table oa-reference"><thead><tr><th scope="col" rowspan="2">Vaha türü</th><th scope="col" rowspan="2">Köy bonusu</th><th scope="colgroup" colspan="5">Sahipsiz vaha · saatlik üretim</th><th scope="colgroup" colspan="2">'+metric("capacity")+' Kapasite (referans)</th></tr><tr>'+fields.map(x=>'<th scope="col">'+x+'</th>').join("")+'<th scope="col">Toplam</th><th scope="col">Her kaynak</th><th scope="col">Toplam</th></tr></thead><tbody id="oa-rates"></tbody></table></div>'+
 '<p class="oa-note">Saatlik üretim seçilen hıza göre çarpılır. Kapasite, resmî vaha tablosundaki kaynak başına 1.000 / 2.000 referansıdır; farklı dünyalardaki kapasite değişimleri ayrıca doğrulanmalıdır. Üretimde ayrıntılı resmî tablonun 11 / 41 / 81 tahıl değerleri esas alınır; erken oyun rehberinde bunlar 10 / 40 / 80 olarak verilir. Natar bölgesine özel %50 odun, tuğla ve demir vahaları Avrupa haritasında bulunmaz.</p></section>'+
 '<div class="oa-grid">'+
 card("Vaha bonusu hesaplayıcısı",'<div class="oa-controls"><label>1. vaha '+select("oa-slot-0","1. vaha",oasisOptions)+'</label><label>2. vaha '+select("oa-slot-1","2. vaha",oasisOptions)+'</label><label>3. vaha '+select("oa-slot-2","3. vaha",oasisOptions)+'</label><label>Su İşleri (Mısır) '+select("oa-water","Su İşleri seviyesi",opts(Array.from({length:21},(_,i)=>i),n=>n?"Seviye "+n+" (+%"+n*5+")":"Yok"))+'</label></div><div class="oa-table-wrap"><table class="oa-table oa-combined"><thead><tr><th scope="col">Bonus</th>'+fields.map(x=>'<th scope="col">'+x+'</th>').join("")+'</tr></thead><tbody id="oa-combined"></tbody></table></div><p class="oa-note">Bonuslar toplanır ve köyün temel üretimine uygulanır. Su İşleri yalnızca vaha bonusunu seviye başına %5 artırır; 20. seviyede iki katına çıkarır. Seçimler teoriktir; haritadaki erişilebilir vahalar kontrol edilmez.</p>')+
 card("Fetih ve kahraman konağı",table(["Kahraman Konağı","Vaha yuvası"],[["Seviye 0–9",0],["Seviye 10–14",1],["Seviye 15–19",2],["Seviye 20",3]])+'<h3>Rakip köyün vahasını alma</h3>'+table(["Rakibin vaha sayısı","Gerekli kahraman saldırısı"],[[1,3],[2,2],[3,1]])+'<p class="oa-note">Köyün çevresindeki 7×7 alanda (her yönde en fazla 3 kare) boş vaha yuvası gerekir. Savunmayı temizle; kahramanla vatan sevgisi sıfırlanana kadar saldır. Saldırı adetleri tam bağlılık için referanstır. Kahraman tüketilmez.</p>')+
 card("Yağma, vatan sevgisi ve terk etme",table(["Mekanik","Değer"],[["Sahipli vaha yağması","En fazla %10"],["Yağma hakkının yenilenmesi","10 dk"],["Vatan sevgisi artışı","+%1 / 30 dk"],["Vahayı bırakma · 1x","Yaklaşık 6 sa"],["Vahayı bırakma · 3x","Yaklaşık 2 sa"],["Kendi vahanı yağmalama","Net kazanç 0"]])+'<p class="oa-note">Sahipli vaha yağmasında kaynaklar bağlı köyden gelir. Köy el değiştirirse vahalar serbest kalır. Vahaya gönderilen destekler bağlı köyden beslenir.</p>')+
 card("Başlangıç koruması ve doğa",table(["Sunucu hızı","İlk koruma / yeniden doğma başlangıcı"],speeds.map((s,i)=>[s+"x",initial[i]+" gün"]))+'<p class="oa-note">İlk hayvanlar temizlenmeden sahipsiz vahanın üretimini varsayma. Başlangıç korumasında yeni doğa birliği oluşmaz. Koruma bitince hayvanlar yeniden doğabilir. Saldırıdan önce haritadaki gerçek hayvan sayısını kontrol et.</p>')+
 card("Vaha türlerine göre sık görülen hayvanlar",table(["Vaha","Doğa birlikleri"],[[icon(0)+" Odun / Odun + Tahıl","Yaban Domuzu, Kurt, Ayı"],[icon(1)+" Tuğla / Tuğla + Tahıl","Fare, Örümcek, Yaban Domuzu"],[icon(2)+" Demir / Demir + Tahıl","Fare, Örümcek, Yarasa"],[icon(3)+" Tahıl","Fare, Yılan, Ayı, Timsah, Kaplan"]])+'<p class="oa-note">Bunlar yaygın türlerdir, kesin doğma olasılıkları veya tam birlik listesi değildir.</p>')+
 card("Doğa birliği öldürme ödülleri",table(["Hayvan",icon(3)+" Tüketim","Her kaynak","Toplam ödül"],animals.map(([name,upkeep])=>[name,upkeep,fmt(upkeep*40),fmt(upkeep*160)]))+'<p class="oa-note">Öldürülen her doğa birliğinin tüketim puanı başına 40 adet her hammaddeden kahraman envanterine eklenir. Kahramanın savaşa katılması veya hayatta kalması şart değildir. Bu ödül, vahanın yağmalanabilir deposundan ayrıdır.</p>')+
 '</div><section class="oa-panel oa-sources"><h2>Kaynaklar ve kapsam</h2><p>Travian: Legends standart referansları; özel dünyalarda farklı kurallar uygulanabilir. Kirilloid vaha sayfası araştırma sırasında erişim hatası verdi; sayısal tablo resmî kaynaklara dayanır.</p><div>'+sources.map(([n,u])=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+n+'</a>').join(" · ")+'</div></section>';
const $=id=>document.getElementById(id);
function renderRates(){$("oa-rates").innerHTML=rateRows(Number($("oa-speed").value),$("oa-filter").value)}
function renderBonus(){
 const {base,effective}=combined([0,1,2].map(i=>$("oa-slot-"+i).value),Number($("oa-water").value));
 $("oa-combined").innerHTML=[["Vaha toplamı",base],["Etkin bonus",effective]].map(([label,arr])=>'<tr><th scope="row">'+label+'</th>'+arr.map(v=>'<td class="oa-main-rate">%'+fmt(v)+'</td>').join("")+'</tr>').join("");
}
$("oa-speed").addEventListener("change",renderRates);$("oa-filter").addEventListener("change",renderRates);
["oa-slot-0","oa-slot-1","oa-slot-2","oa-water"].forEach(id=>$(id).addEventListener("change",renderBonus));
renderRates();renderBonus();
})();

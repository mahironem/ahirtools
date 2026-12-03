(function(){"use strict";
const root=document.getElementById("culture-reference"),a=window.AHIR_CULTURE;if(!root||!a)return;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=v=>Number(v).toLocaleString("tr-TR",{maximumFractionDigits:2});
const num=v=>Math.max(0,Number.isFinite(Number(v))?Number(v):0);
const $=id=>document.getElementById("cp-"+id);
const kp='<img class="cp-icon" src="/portal/assets/metric-icons/kp-v1.webp" alt="">';
const clock='<img class="cp-icon" src="/portal/assets/metric-icons/clock-v1.webp" alt="">';
const options=(list,selected)=>list.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(t)+'</option>').join("");
const sel=(id,list,selected)=>'<select id="cp-'+id+'">'+options(list,selected)+'</select>';
const field=(id,name,value,max=1000000000)=>'<label>'+esc(name)+'<input type="number" id="cp-'+id+'" min="0" max="'+max+'" step="1" value="'+value+'"></label>';
const table=(headers,rows,cls="")=>'<div class="cp-scroll '+cls+'"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const section=(title,content)=>'<section class="cp-panel"><h2>'+esc(title)+'</h2>'+content+'</section>';
const metrics=rows=>rows.map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join("");
const sources=[
["Kültür puanı","https://support.travian.com/tr/articles/51-kultur-puani-cp"],
["Oyun sürümleri ve hız","https://support.travian.com/tr/articles/20-oyun-surumleri-ve-hiz"],
["Festivaller ve Belediye","https://support.travian.com/tr/articles/82-festivaller-ve-belediye-binasi"],
["Pasif kültür puanları","https://support.travian.com/tr/articles/174-pasif-kultur-puanlari"],
["Sanat eseri ve tüketilebilir eşyalar","https://support.travian.com/en/articles/90-hero-consumable-items"],
["Kahraman miğferleri","https://support.travian.com/en/articles/93-hero-armour-items"],
["Birlik bonusları","https://support.travian.com/en/articles/88-alliance-bonuses"],
["Günlük görevler","https://support.travian.com/tr/articles/16-gunluk-gorevler"],
["Genişleme boşlukları","https://support.travian.com/en/articles/52-expansion-slots"],
["Köy kurma","https://support.travian.com/en/articles/56-settling-villages"],
["Gri bölge","https://support.travian.com/en/articles/154-settling-and-securing-village-in-a-grey-area"],
["Özel sunucular: şehirler","https://support.travian.com/en/articles/79-special-servers-cities"],
["Görev sistemi","https://support.travian.com/tr/articles/17-gorev-sistemi"],
["Başlangıç kahramanı","https://support.travian.com/en/articles/141-hero-in-the-early-game"],
["Belediye maliyetleri (tarihî referans)","https://travian.fandom.com/wiki/Town_hall"]
];
root.innerHTML=
section("Köy kurmak için gereken kültür puanları",'<div class="cp-toolbar"><label>Sunucu '+sel("speed",a.speeds.map(s=>[s.speed,"T4.6 "+s.speed+"x"]),1)+'</label><label class="cp-check"><input type="checkbox" id="cp-compare"> Tüm hızları karşılaştır</label></div><div class="cp-split"><div><div class="cp-scroll cp-threshold"><table><thead id="cp-head"></thead><tbody id="cp-rows"></tbody></table></div></div><div class="cp-side cp-planner"><h3>'+kp+' Yeni köy için KP hesabı</h3><div class="cp-mode"><label>KP giriş şekli '+sel("mode",[["total","Mevcut toplam KP"],["missing","Eksik KP (oyundaki değer)"]],"total")+'</label><div id="cp-auto-target" class="cp-auto-target"></div></div><div class="cp-inputs"><label><span id="cp-current-label">Mevcut toplam KP</span><input type="number" id="cp-current" min="0" step="1" value="500"></label>'+field("daily","Günlük KP üretimi",100)+field("bonus-daily","Miğfer / ek günlük KP",0)+field("extra","Tek seferlik ek KP",0)+'</div><div class="cp-party-head"><strong>Festivaller</strong><button type="button" id="cp-add-party">+ Festival ekle</button></div><div class="cp-scroll"><table class="cp-parties"><thead><tr><th>Köy</th><th>Festival</th><th>KP</th><th>Belediye</th><th>KP/gün</th><th></th></tr></thead><tbody id="cp-party-rows"></tbody></table></div><p class="cp-muted">Köy = aynı ayarlarda sürekli festival düzenleyen köy sayısı. Miğfer bonusunu yalnız günlük üretime dahil değilse ekle.</p><div id="cp-forecast" class="cp-metrics" aria-live="polite"></div><div id="cp-time-result" class="cp-time-result" aria-live="polite"></div><progress id="cp-progress" max="100" value="0" aria-label="Hedef KP ilerlemesi"></progress><p id="cp-forecast-note" class="cp-muted"></p><p class="cp-muted">Süre ortalama günlük festival getirisine göre tahmin edilir; festivallerin gerçek başlama anları ve mevcut bekleme süreleri farklılık yaratır. Her satır farklı köyleri temsil etmeli. Festival süreleri mevcut yaklaşık T4 modeliyle hesaplanır.</p></div></div><p class="cp-muted">Toplam KP harcanıp sıfırlanmaz. Otomatik hedef henüz ulaşılmamış ilk eşiği gösterir. Kullanılmamış yerleşim hakkın varsa yeni köyü daha erken kurabilirsin. 50. hak sonrasındaki eşikler için eksik KP girişini kullan.</p>')+
section("Sunucu hızına göre kültür puanı kuralları",'<div id="cp-speed-metrics" class="cp-metrics cp-wide" aria-live="polite"></div><div class="cp-scroll"><table><thead><tr><th>Özellik</th>'+a.speeds.map(s=>'<th data-speed="'+s.speed+'">'+s.speed+'x</th>').join("")+'</tr></thead><tbody id="cp-speed-rows"></tbody></table></div>')+
section("Küçük festival, büyük festival ve sanat eseri",'<div class="cp-toolbar"><label>Belediye seviyesi '+sel("hall",Array.from({length:21},(_,i)=>[i,i===0?"Yok":"Seviye "+i]),10)+'</label>'+field("village","Köyün günlük teorik KP üretimi",350)+field("account","Hesabın günlük teorik KP üretimi",1500)+'</div><div class="cp-scroll"><table><thead><tr><th>Kaynak</th><th>KP getirisi</th><th>Üst sınır</th><th>Bekleme / koşul</th><th>Toplam maliyet*</th><th>Hammadde / KP*</th></tr></thead><tbody id="cp-rewards"></tbody></table></div><p class="cp-muted">Festival ve sanat eseri puanları anında eklenir. Bekleme süresi yeni kullanımı sınırlar. Gri bölgedeki teorik KP de getiri hesabına katılır. Girilen üretim değerleri festival ve sanat eseri için geçerli oyun içi hesaplama tabanı olmalıdır; birlik bonusu ikinci kez eklenmez. 10x sanat eseri değeri yaklaşık 1/6 üzerinden tahmin edilir.</p><details><summary>Festival maliyetleri ve süre modeli</summary>'+table(["Festival","Odun","Tuğla","Demir","Tahıl","Toplam"],[["Küçük","6.400","6.650","5.940","1.340","20.330"],["Büyük","29.700","33.250","32.000","6.700","101.650"]])+'<p class="cp-muted">* Maliyetler tarihî Legends referansından alınmıştır; güncel resmî yardım makalesinde kaynak tutarları ve seviye bazlı kesin süreler yayımlanmıyor. Süreler 24 ve 60 saatlik tabanlar, 0,964^(seviye−1) tarihî modeli ve resmî sunucu süre bölücüsü ile yaklaşık hesaplanır. Oyunda doğrulanmalıdır. Sanat eserinin sabit hammadde maliyeti yoktur.</p></details>')+
section("Binaların günlük KP üretimi",'<div class="cp-toolbar"><label>Bina grubu '+sel("group",[["all","Tümü"],["Hammadde","Hammadde"],["Askeri","Askeri"],["Altyapı","Altyapı"]],"all")+'</label><label>Seviye '+sel("level",Array.from({length:20},(_,i)=>[i+1,i+1]),10)+'</label><label>Sıralama '+sel("sort",[["cp","En yüksek KP"],["eff","En düşük hammadde / ek KP"],["name","Bina adı"]],"cp")+'</label><label>Birlik Felsefe bonusu (isteğe bağlı) '+sel("bonus",[0,2,4,6,8,10,12,16,20].map(v=>[v,"%"+v]),0)+'</label></div><div class="cp-scroll cp-building"><table><thead><tr><th>Bina</th><th>Seviye</th><th>KP/gün</th><th>Ek KP/gün</th><th>Son seviye maliyeti</th><th>Hammadde / ek KP</th><th>Bonuslu KP/gün</th></tr></thead><tbody id="cp-buildings"></tbody></table></div><p class="cp-muted">Bu bölüm Binalar sayfamızdaki tarihî T4/T4.6 modelini yeniden kullanır; oyun içi güncel bina değerleri farklı olabilir. Ek KP, seçilen seviyenin bir önceki seviyeye göre artışıdır. Bina ön koşulları ve inşaat süresi maliyet sıralamasına dahil değildir. Seviye sınırını aşan binalar gösterilmez. <a href="/portal/tablolar/binalar/">Binalar tablosu ↗</a></p>')+
section("KP üretimini artıran diğer kaynaklar",table(["Kaynak","Etki / kullanım"],[
["Pasif KP","Her bina ve hammadde alanı seviyesine göre günlük üretim yapar. Üretim zaman içinde otomatik birikir; bina yıkılması gelecekteki üretimi azaltır."],
["Birlik Felsefe bonusu","Bina ve kahraman miğferi KP üretimini artırır. Standart dünyalarda festival ve sanat eseri limitlerini yükseltmez. Northern Legends 2024 istisnasında bu limitler de artar."],
["Gladyatör Miğferi","1x: +100 KP/gün; 3x: +50 KP/gün."],
["Diplomat Miğferi","1x: +400 KP/gün; 3x: +200 KP/gün."],
["Önderlik Miğferi","1x: +1.600 KP/gün; 3x: +800 KP/gün. Miğferler aynı anda takılamaz."],
["Günlük görevler","25 görev puanı ödül döngüsünde +50 KP; 100 görev puanı döngüsünde +400 KP. Her gün aynı ödül gelmez. Sunucu hızı tutarı değiştirmez."],
["Sanat eseri","İlk 31 macerada çıkmaz. 32. maceradan sonra bulunabilir; açık artırmadan da edinilebilir."],
["Gri bölge","Standart Dünya Harikası dünyalarında pasif KP üretimi yoktur. Teorik üretim festival/sanat eseri hesabında kullanılabilir."],
["Travian Plus","Merkezî köy görünümünden günlük KP, aktif festivaller ve yerleşim hakları izlenebilir; tek başına KP üretim bonusu değildir."]
])+'<p class="cp-muted">Miğferlerin 1x ve 3x değerleri resmî eşya makalesinde açıkça verilir; diğer hızlar için doğrulanmamış değer türetilmedi. <a href="/portal/tablolar/kahraman-esyalari/">Kahraman eşyaları ↗</a></p>')+
section("Köy kurma, fetih ve genişleme hakkı",table(["Konu","Kural"],[
["Yeni köy","KP eşiğinin hem göçmenler gönderildiğinde hem hedefe vardıklarında karşılanması gerekir."],
["Göçmenler","3 göçmen, her hammaddeden 750 ve boş genişleme yuvası gerekir."],
["Fetih","Saldırı ulaştığında yeterli KP ve boş genişleme hakkı gerekir; KP yetersizliği vatan sevgisinin düşürülmesini engeller."],
["Köşk","10 ve 20. seviyelerde genişleme yuvası."],
["Saray","10, 15 ve 20. seviyelerde genişleme yuvası."],
["Komuta Merkezi","Kabileye özel yönetim binası; 3 genişleme yuvası. Seviye koşullarını Binalar sayfasından incele."],
["Yerleşim yuvası","Köy bazlı genişleme yuvası ile hesap bazlı KP hakkı ayrı koşullardır. Fethedilen köyün kullanılmış yuvaları devralınır."],
["Şehirler (özel dünyalar)","Belediye 20 ve boş yerleşim hakkı gerekir; şehir iki KP hakkı kullanır. Normal Legends dünyalarında şehir yükseltmesi yoktur."],
["Büyük festival","Saldıran veya savunan köyde savaş anında aktifse reisleme etkisini en fazla 5 yüzde puan artırır / azaltır."],
["Belediye yıkılırsa","Süren ve kuyruğa alınmış festivaller devam eder; yeniden inşa edilene kadar yeni festival başlatılamaz."]
])+'<p class="cp-muted"><a href="/portal/hesaplayicilar/reisleme/">Reisleme Hesaplayıcı ↗</a></p>')+
section("Verimli KP köyü kurmak",table(["Bina","Seviye","KP/gün (resmî örnek)"],[
["Merkez Binası / Köşk","20","77 (her biri)"],["Hammadde Deposu / Tahıl Ambarı","20","38 (her biri)"],["Elçilik / Akademi","20","153 (her biri)"],["Pazar","20","115"],["Belediye","10","31"],["Ticari Merkez","10","19"],["Ahır","10","12"],["Kışla / Sur / Askeri Üs","20","38 (her biri)"],["Demirci","20","77"],["Üretim bonusu binaları","5","2 (her biri)"]
])+'<p class="cp-muted">Resmî pasif KP rehberinin örnek yapı değerleri. Erken oyunda ucuz bina seviyelerini karşılaştır; geç oyunda elçilik, akademi, pazar ve belediyeyi günlük KP üretimi açısından değerlendir. Köyün üretim ve savunma ihtiyaçlarını ihmal etme. Resmî örnek yaklaşık 1.000 KP/gün üzeri bir kaynak köyü hedefler.</p>')+
'<details class="cp-panel cp-sources"><summary>Kaynaklar ve veri kapsamı</summary><p class="cp-muted">Standart T4.6 Legends, 1x/2x/3x/5x/10x. KP eşikleri ve hız sınırları resmî tablolardan; festival maliyet/süre modeli ve genel bina hesapları tarihî veri olarak ayrıca etiketlenmiştir. Özel oyun dünyaları farklı kurallar içerebilir.</p>'+sources.map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a>').join("")+'</details>';
function speed(){return Number($("speed").value);}
function value(id){return num($(id).value);}
function time(hours){if(!Number.isFinite(hours))return "Üretim gerekli";const m=Math.ceil(hours*60);return (m>=1440?Math.floor(m/1440)+"g ":"")+Math.floor(m%1440/60)+"sa "+m%60+"dk";}
let partyId=2;
let parties=[{id:1,count:0,type:"small",cp:null,level:1},{id:2,count:0,type:"large",cp:null,level:10}];
let inputValues={total:null,missing:0};
function renderParties(){
 const s=a.speeds.find(x=>x.speed===speed());
 $("party-rows").innerHTML=parties.map(row=>{
 const r=a.festivalRate(speed(),row,value("daily"));
 const lv=Array.from({length:row.type==="large"?11:20},(_,i)=>i+(row.type==="large"?10:1));
 return '<tr data-party="'+row.id+'"><td><input aria-label="Festival düzenleyen köy sayısı" data-key="count" type="number" min="0" max="999" step="1" value="'+row.count+'"></td><td><select aria-label="Festival türü" data-key="type">'+options([["small","Küçük"],["large","Büyük"]],row.type)+'</select></td><td>'+(row.type==="small"?'<input aria-label="Küçük festival KP" data-key="cp" type="number" min="0" max="'+s.small+'" step="1" value="'+r.cp+'">':'<output data-cp="'+row.id+'">'+fmt(r.cp)+'</output>')+'</td><td><select aria-label="Belediye seviyesi" data-key="level">'+options(lv.map(l=>[l,l]),row.level)+'</select></td><td><output class="cp-value" data-rate="'+row.id+'">'+fmt(r.daily)+'</output></td><td><button type="button" data-remove-party="'+row.id+'" aria-label="Festival satırını sil">−</button></td></tr>';
 }).join("")||'<tr><td colspan="6" class="cp-muted">Festival ekleyerek günlük üretimi artırabilirsin.</td></tr>';
 $("add-party").disabled=parties.length>=50;
}
function renderForecast(){
 const manual=$("mode").value==="missing",current=value("current"),extra=value("extra");
 const f=a.plan(speed(),{current,missing:manual?current:null,daily:value("daily"),bonus:value("bonus-daily"),extra,rows:parties});
 $("auto-target").textContent=manual?"Elle girilen hedef":f.next?f.next.slot+". yerleşim hakkı · "+fmt(f.next.target)+" KP":"50. hak eşiğine ulaşıldı";
 $("forecast").innerHTML=metrics([["Eksik KP",f.remaining===null?"—":fmt(f.remaining)],["Festival KP/gün",fmt(f.festival)],["Toplam KP/gün",fmt(f.total)]]);
 $("time-result").innerHTML=clock+'<div><small>Tahmini kalan süre</small><strong>'+(f.hours===null?"—":f.hours===0?"Hazır":time(f.hours))+'</strong></div>';
 $("progress").hidden=manual||!f.next;
 $("progress").value=f.next?Math.min(100,100*(current+extra)/Math.max(1,f.next.target)):0;
 $("forecast-note").textContent=f.remaining===null?"Resmî tablo 50 hak ile sınırlı. Eksik KP girişini kullanabilirsin.":f.remaining===0?"KP koşulu sağlandı. Boş genişleme yuvasını kontrol et.":"Festival planı ve günlük üretim sabit kabul edilir.";
 parties.forEach((row,i)=>{
 const cp=root.querySelector('[data-cp="'+row.id+'"]'),rate=root.querySelector('[data-rate="'+row.id+'"]');
 if(cp)cp.textContent=fmt(f.rates[i].cp);
 if(rate)rate.textContent=fmt(f.rates[i].daily);
 });
 const target=manual?null:f.next?.slot;
 root.querySelectorAll("[data-target]").forEach(tr=>tr.classList.toggle("cp-selected",Number(tr.dataset.target)===target));
}
function renderThresholds(){
 const s=speed(),all=$("compare").checked,i=a.speeds.findIndex(x=>x.speed===s);
 $("head").innerHTML='<tr><th>Köy / hak</th>'+(all?a.speeds.map(x=>'<th class="'+(x.speed===s?"cp-active":"")+'">'+x.speed+'x</th>').join(""):'<th>Toplam KP</th><th>Önceki köye göre ek KP</th>')+'</tr>';
 $("rows").innerHTML=a.thresholds.map((r,j)=>'<tr data-target="'+(j+1)+'"><th scope="row">'+(j+1)+'</th>'+(all?r.map((v,k)=>'<td class="'+(k===i?"cp-active":"")+'">'+fmt(v)+'</td>').join(""):'<td class="cp-value">'+fmt(r[i])+'</td><td>'+fmt(j?r[i]-a.thresholds[j-1][i]:0)+'</td>')+'</tr>').join("");
 renderForecast();
}
function renderSpeed(){const s=a.speeds.find(x=>x.speed===speed());$("speed-metrics").innerHTML=metrics([["Başlangıç KP",fmt(s.start)],["2. köy için toplam",fmt(a.requirement(s.speed,2))],["Başlangıçtan eksik",fmt(a.requirement(s.speed,2)-s.start)]]);
const rows=[["Başlangıç KP",x=>fmt(x.start)],["2. köy eşiği",x=>fmt(a.requirement(x.speed,2))],["Küçük festival sınırı",x=>fmt(x.small)],["Büyük festival sınırı",x=>fmt(x.large)],["Festival süre bölücüsü",x=>"÷"+x.divisor],["Sanat eseri çarpanı",x=>x.artLabel],["Sanat eseri sınırı",x=>fmt(x.artCap)],["Sanat eseri bekleme",x=>x.cooldown+" sa"]];
$("speed-rows").innerHTML=rows.map(([k,fn])=>'<tr><th scope="row">'+k+'</th>'+a.speeds.map(x=>'<td class="'+(x.speed===s.speed?"cp-active":"")+'">'+fn(x)+'</td>').join("")+'</tr>').join("");}
function renderRewards(){const s=a.speeds.find(x=>x.speed===speed()),l=value("hall"),r=a.rewards(s.speed,value("village"),value("account"));const out=[["Küçük festival",l>=1?r.small:null,s.small,l>=1?"≈ "+time(a.festivalHours(s.speed,"small",l)):"Belediye 1 gerekli",20330],["Büyük festival",l>=10?r.large:null,s.large,l>=10?"≈ "+time(a.festivalHours(s.speed,"large",l)):"Belediye 10 gerekli",101650],["Sanat eseri",r.art,s.artCap,s.cooldown+" sa",null]];
$("rewards").innerHTML=out.map(([k,v,cap,wait,cost])=>'<tr><th scope="row">'+k+'</th><td class="cp-value">'+(v===null?"—":(k==="Sanat eseri"&&s.speed===10?"≈ ":"")+fmt(v))+'</td><td>'+fmt(cap)+'</td><td>'+esc(wait)+'</td><td>'+(cost===null?"—":fmt(cost))+'</td><td>'+(v&&cost?fmt(cost/v):"—")+'</td></tr>').join("");}
function renderBuildings(){const l=value("level"),g=$("group").value,sort=$("sort").value,bonus=value("bonus");
const rows=(window.AHIR_BUILDINGS||[]).filter(b=>(g==="all"||b.group===g)&&b.max>=l).map(b=>{const cp=a.buildingCP(b,l),delta=cp-a.buildingCP(b,l-1),cost=a.buildingCost(b,l);return{b,cp,delta,cost,eff:delta>0?cost/delta:Infinity};});
rows.sort((x,y)=>sort==="name"?x.b.name.localeCompare(y.b.name,"tr"):sort==="eff"?x.eff-y.eff||y.cp-x.cp:y.cp-x.cp||x.eff-y.eff);
$("buildings").innerHTML=rows.map(x=>'<tr><th scope="row"><a href="/portal/tablolar/binalar/?b='+encodeURIComponent(x.b.id)+'">'+esc(x.b.name)+'</a></th><td>'+l+'</td><td class="cp-value">'+fmt(x.cp)+'</td><td>'+fmt(x.delta)+'</td><td>'+fmt(x.cost)+'</td><td>'+(!Number.isFinite(x.eff)?"—":fmt(x.eff))+'</td><td>'+fmt(x.cp*(1+bonus/100))+'</td></tr>').join("");}
function editParty(target,final){
 const key=target.dataset.key, tr=target.closest("[data-party]");
 if(!key||!tr)return false;
 const row=parties.find(r=>r.id===Number(tr.dataset.party));if(!row)return false;
 if(key==="type"){
  row.type=target.value;row.level=Math.max(row.type==="large"?10:1,row.level);renderParties();
 }else if(key==="level"){row.level=Number(target.value);renderParties();}
 else if(key==="count"){row.count=Math.min(999,Math.trunc(num(target.value)));if(final)target.value=row.count;}
 else if(key==="cp"){
  const cap=a.speeds.find(x=>x.speed===speed()).small;
  row.cp=Math.min(cap,Math.trunc(num(target.value)));if(final)target.value=row.cp;
 }
 renderForecast();return true;
}
root.addEventListener("click",e=>{
 const remove=e.target.closest("[data-remove-party]");
 if(remove){parties=parties.filter(r=>r.id!==Number(remove.dataset.removeParty));renderParties();renderForecast();}
 else if(e.target.closest("#cp-add-party")&&parties.length<50){parties.push({id:++partyId,count:1,type:"small",cp:null,level:1});renderParties();renderForecast();}
});
root.addEventListener("change",e=>{
 const id=e.target.id;
 if(e.target.dataset.key){editParty(e.target,true);return;}
 if(id==="cp-speed"){renderParties();renderThresholds();renderSpeed();renderRewards();}
 else if(id==="cp-mode"){
  const mode=$("mode").value,previous=mode==="total"?"missing":"total";
  inputValues[previous]=$("current").value;
  $("current-label").textContent=mode==="total"?"Mevcut toplam KP":"Yeni köy için eksik KP";
  $("current").value=inputValues[mode]??a.speeds.find(x=>x.speed===speed()).start;
  renderForecast();
 }else if(id==="cp-compare")renderThresholds();
 else if(["cp-group","cp-level","cp-sort","cp-bonus"].includes(id))renderBuildings();
 else if(id==="cp-hall")renderRewards();
});
root.addEventListener("input",e=>{
 if(["count","cp"].includes(e.target.dataset.key)){editParty(e.target,false);return;}
 if(["cp-current","cp-daily","cp-extra","cp-bonus-daily"].includes(e.target.id))renderForecast();
 if(["cp-village","cp-account"].includes(e.target.id))renderRewards();
});
renderParties();renderThresholds();renderSpeed();renderRewards();renderBuildings();
})();
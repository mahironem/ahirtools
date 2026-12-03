(function(){"use strict";
const root=document.getElementById("artefact-reference"),a=window.AHIR_ARTEFACTS;if(!root||!a)return;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>n.toLocaleString("tr-TR",{maximumFractionDigits:2});
const icon=f=>f.image?'<img src="/portal/assets/metric-icons/'+f.image+'-v1.webp" alt="">':'<i data-lucide="'+f.icon+'"></i>';
const family=id=>a.families.find(f=>f.id===id);
const label=id=>a.sizes.find(s=>s.id===id).title;
const tabs=[["all","Tümü"],["small","Küçük"],["large","Büyük"],["unique","Eşsiz"],["fool","Çılgın"]];
const effectFamilies={"Bina dayanıklılığı":"architect","Asker hızı":"speed","Casus gücü":"spy","Tahıl tüketimi":"diet","Asker eğitim süresi":"trainer","Sığınak kapasitesi":"cranny","Büyük depo / ambar":"storage"};
const table=(headers,rows)=>'<div class="af-scroll"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+(headers[0]==="Etki"&&effectFamilies[v]?'<span class="af-effect-label">'+icon(family(effectFamilies[v]))+esc(v)+'</span>':esc(v))+'</th>':'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const section=(title,content)=>'<section class="af-panel"><h2>'+(title==="Çılgın tılsımın olası etkileri"?'<span class="af-effect-label">'+icon(family("fool"))+esc(title)+'</span>':esc(title))+'</h2>'+content+'</section>';
const sources=[
 ["Tılsımlar","https://support.travian.com/tr/articles/101-tilsimlar"],
 ["Tılsım Etkileri (İngilizce)","https://support.travian.com/en/articles/102-artefact-effects"],
 ["Tılsım SSS","https://support.travian.com/tr/articles/151-artefakt-sss"],
 ["Etkinleşme sınırları","https://support.travian.com/en/articles/105-artefact-limitations-how-artefact-activation-works"],
 ["Asker hızı ve Turnuva Yeri","https://support.travian.com/tr/articles/71-asker-hizi-artisi-ve-turnuva-alani"],
 ["Oyun sürümleri ve hız","https://support.travian.com/tr/articles/20-oyun-surumleri-ve-hiz"],
 ["Tılsım hazırlığı","https://support.travian.com/tr/articles/150-eserlerin-cikisina-hazirlanma"],
 ["Dünya Harikası inşa planları","https://support.travian.com/en/articles/104-construction-plans"],
 ["Özel sunucular","https://support.travian.com/en/articles/27-special-servers-regional-map"],
 ["Standart adet dağılımı (topluluk rehberi)","https://travguild.com/guide/artefact-guide"]
];
root.innerHTML=section("Tılsım türleri ve etkileri",'<div class="af-top"><div class="af-tabs" role="group" aria-label="Tılsım boyutu">'+tabs.map(([id,name])=>'<button type="button" data-size="'+id+'" aria-pressed="'+(id==="all")+'">'+name+' <small>'+a.totals(a.filter(id))+'</small></button>').join("")+'</div><label class="af-filter">Etki türü <select id="af-family"><option value="all">Tümü</option>'+a.families.map(f=>'<option value="'+f.id+'">'+esc(f.title)+'</option>').join("")+'</select></label></div><div class="af-layout"><div><div class="af-scroll"><table class="af-list"><thead><tr><th aria-label="Seç"></th><th>Tılsım</th><th>Etki</th><th>Kapsam</th><th>Hazine</th><th>Adet</th></tr></thead><tbody id="af-rows"></tbody></table></div><p class="af-muted" id="af-count"></p></div><aside id="af-detail" class="af-detail" aria-live="polite"></aside></div><p class="af-muted">Adetler standart Dünya Harikası sunucularındaki başlangıç dağılımıdır. Çılgın tılsımlar küçük/eşsiz sayılarına dahildir; ayrıca toplanmaz. Oyuncu ve köy sahipliği canlı olarak izlenmez.</p>')+
section("Sunucu hızı ve etkinleşme",'<div class="af-server"><label>Sunucu <select id="af-speed">'+a.speeds.map(s=>'<option value="'+s.speed+'">T4.6 '+s.speed+'x</option>').join("")+'</select></label><div class="af-metrics" id="af-metrics" aria-live="polite"></div></div>'+table(["Sunucu","Tılsımların çıkışı","Etkinleşme","DH inşa planları"],a.speeds.map(s=>[s.speed+"x",s.day+". gün",s.activation+" saat",s.plans+". gün"]))+'<p class="af-muted">Standart sunucu takvimi; kesin çıkış saatini oyun duyurusundan kontrol et.</p>')+
section("Tılsım ele geçirme ve kullanma",table(["Konu","Kural"],[
["Hazine","Küçük tılsım için seviye 10; büyük ve eşsiz için 20. Kahramanın çıktığı köyde saldırı ulaşmadan önce boş ve tamamlanmış olmalı."],
["Kahramanla ele geçirme","Yağma değil normal saldırı gönder. Hedefin hazinesini yık, savaşı kazan ve kahramanın sağ kalmasını sağla."],
["Köyü fethetme","Tılsım köyle birlikte el değiştirir; gerekli Hazine koşulları geçerlidir."],
["Aktarım","Başarılı ele geçirme anında tılsım uygun Hazineye aktarılır; kahramanın eve dönmesi beklenmez."],
["Natar köyleri","Natarların elindeyken etkileri çalışmaz. Normal tılsımlar başlangıçta Hazine 20, DH planları Hazine 10 içinde bulunur."],
["Köyün yok olması","Tılsım bulunan köy, tılsım kaldırılmadan haritadan silinmez."],
["Etkinleşme","Sahip değişiminde sunucu hızına göre bekleme gerekir. Sırf aktif tılsım sınırına takılan ve süresini doldurmuş tılsım yeniden beklemez."]
]))+
section("Aktif tılsım sınırı ve öncelik",table(["Durum","Sonuç"],[
["Sahiplik","Sahip olunan tılsım sayısı sınırsız; aynı anda en çok 3 aktif."],
["Hesap kapsamlı tılsım varsa","En eski hesap kapsamlı + en eski 2 köy kapsamlı tılsım."],
["Hesap kapsamlı tılsım yoksa","En eski 3 köy kapsamlı tılsım."],
["Aynı etki","Çarpanlar toplanmaz veya çarpılmaz. Aktif köy kapsamlı etki kendi köyünde hesap kapsamlı etkinin yerine geçer; eşsiz olsa bile."],
["Öncelik","Ele geçirilme sırası belirleyicidir. Kendi tılsımını yeniden ele geçirmek sırasını yeniler; etkinleşme gecikmesi uygulanır."],
["Çılgın kapsam değişimi","Köyden hesap kapsamına geçerse aktif tılsım dağılımı yeniden değerlendirilir."]
]))+
section("Çılgın tılsımın olası etkileri",table(["Etki","Normal çarpan örnekleri","Negatif çarpan örnekleri"],[
["Bina dayanıklılığı","2× · 3× · 4× · 5×","1/2 · 1/3 · 1/4 · 1/5"],
["Asker hızı","1,5× · 2×","2/3 · 1/2"],
["Casus gücü","3× · 5× · 10×","1/3 · 1/5 · 1/10"],
["Tahıl tüketimi","1/2 · 3/4","2× · 4/3"],
["Asker eğitim süresi","1/2 · 3/4","2× · 4/3"],
["Sığınak kapasitesi","100× · 200× · 500×","1/100 · 1/200 · 1/500"],
["Büyük depo / ambar","Çıkmaz","Çıkmaz"]
])+'<p class="af-muted">Değerler bilinen standart etkiler ve tersleri üzerinden örneklenmiştir; rastgele dağılım veya tüm olası ara değerler yayımlanmamıştır. Eşsiz çılgın negatif etki almaz. Casus etkisi negatif olsa bile gelen asker türleri görülebilir. Mancınık korumasında çılgın tılsımın boyutu belirleyicidir: küçükte Hazine ve Dünya Harikası, eşsizde yalnız Dünya Harikası doğrudan hedeflenebilir.</p>')+
section("Natar savunması ve tılsımların konumu",table(["Konu","Bilgi"],[
["Savunma gücü","Oyun dünyasının önde gelen 100 saldırı ordusuna göre belirlenir; kesin asker sayısı sunucuya özgüdür."],
["Savunma oranları","Resmî hazırlık rehberi: aynı boyuttaki tılsımlar benzer savunma; büyük/küçük ≈ 1,5384, eşsiz/büyük ≈ 1,5. Keşif raporu ile doğrula."],
["Yaklaşık dağılım","Eşsizler merkeze yakın (0–25), büyükler ve bazı küçükler 20–60, diğer küçükler 40–110 civarında. Nüfusa bağlı değişir; kesin koordinat değildir."],
["Hazine yıkımı","Resmî hazırlık örneği: standart koşullarda Hazine 20 için tek hedefli 55 yükseltilmemiş mancınık. Savaş ve bina etkilerine göre simülatörde doğrula."]
]))+
section("Dünya Harikası inşa planları ve özel sunucular",table(["Konu","Bilgi"],[
["Dünya Harikası inşa planı","Depo planından farklıdır; ele geçirmek için Hazine 10 gerekir. DH sahibi aktif plana sahip olmalıdır."],
["Seviye 50–100","DH sahibinin aktif planına ek olarak aynı birlikte başka bir oyuncunun aktif planı gerekir. Aynı oyuncudaki iki plan yeterli değildir."],
["Annual Special","Bazı özel dünyalarda tılsım yerine bölgeye bağlı kadim güçler bulunur. Bu sayfa standart Dünya Harikası kurallarını gösterir."]
]))+
'<details class="af-panel af-sources"><summary>Kaynaklar ve veri kapsamı</summary><p class="af-muted">Etki ve kurallar resmî Travian Yardım Merkezi, Türkçe tılsım adları oyun içi Hazine örneği, standart adetler topluluk rehberi ile karşılaştırılmıştır. Sunucuya özgü sahiplik, kesin rastgele etki olasılıkları ve özel dünya kuralları kapsam dışıdır.</p>'+sources.map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a>').join("")+'</details>';
const $=id=>document.getElementById("af-"+id);
let size="all",selected=a.rows[0].id;
function icons(){if(window.lucide)window.lucide.createIcons();}
function detail(r){
 if(!r){$("detail").innerHTML='<p class="af-muted">Bu seçimde tılsım bulunmuyor.</p>';return;}
 const f=family(r.family);
 const numbered=r.numbering.length?r.numbering.join(", "):"Numarasız (tek)";
 $("detail").innerHTML='<h3>'+icon(f)+esc(r.name)+'</h3><div class="af-metrics"><div><small>Etki</small><strong>'+a.effect(r)+'</strong></div><div><small>Kapsam</small><strong>'+esc(r.scope)+'</strong></div><div><small>Hazine</small><strong>'+r.treasury+'</strong></div></div><p>'+esc(f.description)+'</p><p class="af-muted"><b>Boyut:</b> '+label(r.size)+' · <b>Adet:</b> '+r.count+'<br><b>Oyun içi numaralar:</b> '+numbered+'</p>'+(f.example?'<div class="af-example"><label>'+esc(f.example[1])+' <input id="af-base" type="number" min="0" max="1000000000000" step="any" value="'+f.example[0]+'"></label><div><small>Tılsımla birlikte</small><strong id="af-result"></strong></div></div>':'')+(r.family==="speed"?'<a class="af-link" href="/portal/hesaplayicilar/mesafe-varis/">Mesafe Hesaplayıcı ↗</a>':r.family==="trainer"||r.family==="diet"?'<a class="af-link" href="/portal/hesaplayicilar/saldiri-ordusu/">Saldırı Ordusu ↗</a> · <a class="af-link" href="/portal/hesaplayicilar/savunma-ordusu/">Savunma Ordusu ↗</a>':'');
 if(f.example){
  const update=()=>{const v=$("base").value,result=v===""?null:a.example(r,Number(v));$("result").textContent=result===null?"—":fmt(result)+" "+f.example[2];};
  $("base").addEventListener("input",update);update();
 }icons();
}
function render(){
 const list=a.filter(size,$("family").value);
 if(!list.some(r=>r.id===selected))selected=list[0]?.id||null;
 $("rows").innerHTML=list.map(r=>'<tr class="'+(r.id===selected?"af-selected":"")+'"><td><input type="radio" name="af-row" data-id="'+r.id+'" aria-label="'+esc(r.name+" "+label(r.size))+'" '+(r.id===selected?"checked":"")+'></td><td><label class="af-name" data-id="'+r.id+'">'+icon(family(r.family))+'<span>'+esc(r.name)+'<small>'+label(r.size)+'</small></span></label></td><td class="af-value">'+a.effect(r)+'</td><td>'+esc(r.scope)+'</td><td>'+r.treasury+'</td><td>'+r.count+'</td></tr>').join("")||'<tr><td colspan="6">Bu filtrede tılsım bulunmuyor.</td></tr>';
 $("count").textContent=list.length+" tılsım çeşidi · "+a.totals(list)+" adet";
 detail(list.find(r=>r.id===selected));
}
function renderSpeed(){const s=a.speeds.find(s=>s.speed===Number($("speed").value));$("metrics").innerHTML=[["Tılsım çıkışı",s.day+". gün"],["Etkinleşme",s.activation+" saat"],["DH planları",s.plans+". gün"]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join("");}
root.addEventListener("click",e=>{
 const tab=e.target.closest("[data-size]");if(tab){size=tab.dataset.size;root.querySelectorAll("[data-size]").forEach(b=>b.setAttribute("aria-pressed",String(b===tab)));$("family").value="all";render();return;}
 const name=e.target.closest("label[data-id]");if(name){selected=name.dataset.id;render();}
});
root.addEventListener("change",e=>{if(e.target.id==="af-family")render();else if(e.target.id==="af-speed")renderSpeed();else if(e.target.name==="af-row"){selected=e.target.dataset.id;render();}});
render();renderSpeed();icons();
})();
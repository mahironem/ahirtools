(function(){"use strict";
const root=document.getElementById("crop-planner");if(!root)return;
const api=window.AHIR_CROP_PLAN,fmt=(n,d=0)=>n.toLocaleString("tr-TR",{maximumFractionDigits:d}),seq=n=>Array.from({length:n+1},(_,i)=>i);
let o,mode="fresh";
const emptyStart=count=>({fields:Array(count).fill(0),mill:0,bakery:0,mansion:0,water:0,owned:[false,false,false]});
function defaults(){return {count:15,capital:true,egypt:false,speed:1,target:20,gold:true,net:false,extra:0,oases:[50,50,50],start:emptyStart(15)}}
o=defaults();
const $=id=>document.getElementById("cp-"+id);
const sel=(key,vals,v)=>'<select data-key="'+key+'" aria-label="'+key+'">'+vals.map(x=>{const [a,b]=Array.isArray(x)?x:[x,x];return '<option value="'+a+'"'+(String(a)===String(v)?" selected":"")+'>'+b+'</option>'}).join("")+'</select>';
const label=(name,control)=>'<label class="cp-field"><span>'+name+'</span>'+control+'</label>';
const check=(key,v,name)=>'<label class="cp-check"><input type="checkbox" data-key="'+key+'"'+(v?" checked":"")+'>'+name+'</label>';
const num=(key,v,min,max)=>'<input type="number" data-key="'+key+'" value="'+v+'" min="'+min+'" max="'+max+'" step="1" aria-label="'+key+'">';
const art={field:"/portal/assets/resources/crop-v2.webp",mansion:"/portal/assets/building-art-v1/heromansion.webp",bakery:"/portal/assets/building-art-v1/bakery.webp"};
const icon=k=>art[k]?'<img src="'+art[k]+'" alt="" class="cp-icon">':k==="mill"?'<span class="cp-icon cp-mill" aria-hidden="true"></span>':k==="water"?'<span class="cp-icon cp-water" aria-hidden="true"></span>':"";
const effective=()=>mode==="fresh"?{...o,start:emptyStart(o.count),extra:0,net:false}:o;
root.innerHTML='<section class="cp-panel"><div class="cp-mode-switch" id="cp-modes" role="group" aria-label="Geliştirme modu"></div><section class="cp-common"><h3>Köy ve hedef ayarları</h3><div id="cp-settings" class="cp-settings"></div><div id="cp-oases" class="cp-oases"></div></section><section id="cp-existing" class="cp-existing" hidden><h3>Mevcut köy durumu</h3><div id="cp-start"></div></section><p id="cp-mode-note" class="cp-mode-note"></p><div id="cp-error" role="alert"></div><div id="cp-summary" class="cp-summary"></div><div id="cp-next" class="cp-next"></div><div class="cp-table-wrap"><table class="cp-table"><thead><tr><th>#</th><th>Önerilen geliştirme</th><th>Tarla seviyeleri</th><th>Maliyet</th><th>Üretim artışı /sa</th><th>Üretim /sa</th><th>Amorti süresi (gün)</th></tr></thead><tbody id="cp-rows"></tbody></table></div><details class="cp-details"><summary>Hesaplama yöntemi ve kaynaklar</summary><p>Her adımda bir tarla veya ön koşullarıyla birlikte bina/vaha yatırım paketi karşılaştırılır. En düşük maliyet / ek saatlik üretim oranı seçilir. Paket içindeki seviyeler sırasıyla yapılmalıdır. Bu yerel ROI yaklaşımıdır; tüm olası inşaat sıraları arasında küresel optimum garantisi vermez. Maliyet dört hammaddenin toplamıdır; kaynaklar eşdeğer kabul edilir. Merkez Binası ve Askeri Üs ön koşullarının hazır olduğu varsayılır; maliyetleri ve nüfusları hesap dışıdır. Süre, yatırım tamamlandıktan sonraki geri ödeme süresidir. İnşaat süresi, depo kapasitesi ve maliyetleri, görev ödülleri, kahraman üretimi ve dış kaynak desteği hesaba katılmaz. Vaha için girilen ek maliyet her fetihte uygulanır. Net seçenek, yalnızca plan kapsamındaki binaların ve tarlaların nüfus tüketimini düşer; diğer köy tüketimi hariçtir. Başkent için 22 planlama sınırıdır, oyun üst sınırı değildir.</p><p><a href="https://knowledgebase.legends.travian.com/en-US/buildings/4" target="_blank" rel="noopener">Tarla</a> · <a href="https://knowledgebase.legends.travian.com/en-US/buildings/8" target="_blank" rel="noopener">Değirmen</a> · <a href="https://knowledgebase.legends.travian.com/en-US/buildings/9" target="_blank" rel="noopener">Ekmek Fırını</a> · <a href="https://knowledgebase.legends.travian.com/en-US/buildings/37" target="_blank" rel="noopener">Kahraman Kışlası</a> · <a href="https://knowledgebase.legends.travian.com/en-US/buildings/45" target="_blank" rel="noopener">Su İşleri</a> · <a href="https://support.travian.com/en/articles/48-oasis" target="_blank" rel="noopener">Vahalar</a> · <a href="https://home.deds.nl/~tardis/Tools/CropcalcT44_extended.html" target="_blank" rel="noopener">Referans hesaplayıcı</a></p></details></section>';
function controls(){
 const max=o.capital?22:10;
 $("modes").innerHTML=[["fresh","Sıfırdan Köy Geliştirme"],["existing","Mevcut Köyü Geliştirme"]].map(([k,name])=>'<button type="button" data-mode="'+k+'" aria-pressed="'+(mode===k)+'">'+name+'</button>').join("");
 $("existing").hidden=mode!=="existing";
 $("mode-note").textContent=mode==="fresh"?"Tüm tarlalar ve üretim binaları 0. seviyeden başlar; hiçbir vaha alınmış sayılmaz.":"Plan, aşağıdaki değil, yukarıda girdiğiniz mevcut seviyeler ve alınmış vahalar üzerinden hazırlanır.".replace("aşağıdaki değil, ","");
 $("settings").innerHTML=label("Sunucu",sel("speed",[1,2,3,5,10].map(v=>[v,"T4.6 "+v+"x"]),o.speed))+label("Köy türü",sel("count",[6,7,9,15].map(v=>[v,v+" tarlalı"]),o.count))+label("Köy",sel("capital",[[1,"Başkent"],[0,"Normal köy"]],+o.capital))+label("Kabile",sel("egypt",[[0,"Diğer kabileler"],[1,"Mısırlılar"]],+o.egypt))+label("Hedef tarla seviyesi",sel("target",seq(max).slice(1),o.target))+check("gold",o.gold,"Altın (+%25)")+ '<button type="button" data-reset>Sıfırla</button>';
 $("oases").innerHTML='<strong>Vahalar</strong>'+o.oases.map((v,i)=>'<div class="cp-oasis">'+label((i+1)+". vaha",sel("oasis"+i,[[0,"Yok"],[25,"%25 tahıl"],[50,"%50 tahıl"]],v))+'</div>').join("");
 $("start").innerHTML=mode==="existing"?'<div class="cp-start-grid">'+label(icon("field")+"Tüm tarlalar",sel("allfields",[["","Seç"],...seq(max)],o.start.fields.every(v=>v===o.start.fields[0])?o.start.fields[0]:""))+["mill","bakery","mansion",...(o.egypt?["water"]:[])].map(k=>label(icon(k)+api.names[k],sel(k,seq(k==="mansion"||k==="water"?20:5),o.start[k]))).join("")+label("Vaha başına ek fetih maliyeti",num("extra",o.extra,0,1e9))+check("net",o.net,"Nüfus tüketimini düş (net)")+'</div><div class="cp-fields">'+o.start.fields.map((v,i)=>label(icon("field")+"Tarla "+(i+1),sel("field"+i,seq(max),v))).join("")+'</div><div class="cp-owned"><strong>Alınmış vahalar</strong>'+o.oases.map((v,i)=>v?check("owned"+i,o.start.owned[i],(i+1)+". vaha (%"+v+")"):'').join("")+(!o.oases.some(Boolean)?'<span>Seçili vaha yok.</span>':'')+'</div>':"";
}
function action(a){if(a.k==="oasis")return (a.index+1)+". vahayı al (%"+a.bonus+")";return icon(a.k)+api.names[a.k]+(a.k==="field"?" "+(a.index+1):"")+" "+a.from+" → "+a.to}
function render(){
 try{
  const active=effective(),r=api.plan(active);$("error").textContent="";
  const show=s=>api.production(s,active)-(active.net?api.consumption(s):0);
  const initial=r.initial-(active.net?r.initialConsumption:0),final=r.final-(active.net?r.finalConsumption:0);
  $("summary").innerHTML=[["Başlangıç /sa",fmt(initial)],["Son üretim /sa",fmt(final)],["Toplam yatırım",fmt(r.total)],["Yatırım adedi",fmt(r.rows.length)]].map(([a,b])=>'<div><small>'+a+'</small><strong>'+b+'</strong></div>').join("");
  $("next").innerHTML=r.rows.length?'<strong>İlk yatırım:</strong> '+r.rows[0].actions.map(action).join(" · ")+' <span>Amorti: '+fmt(r.rows[0].roi/24,2)+' gün</span>':(r.complete?"Hedefe ulaşıldı.":"Pozitif getirili yatırım bulunamadı.");
  $("rows").innerHTML=r.rows.map(x=>'<tr class="'+(x.kind==="field"?"":"cp-bonus")+'"><td>'+x.step+'</td><td>'+x.actions.map(action).join('<br>')+'</td><td class="cp-levels">'+x.state.fields.slice().sort((a,b)=>b-a).join(" · ")+'</td><td>'+fmt(x.cost)+'</td><td class="cp-gain">+'+fmt(x.gain,2)+'</td><td>'+fmt(show(x.state))+'</td><td><strong>'+fmt(x.roi/24,2)+'</strong></td></tr>').join("");
 }catch(e){$("error").textContent=e.message;$("summary").innerHTML="";$("next").innerHTML="";$("rows").innerHTML=""}
}
root.addEventListener("change",e=>{
 const t=e.target,k=t.dataset.key;if(!k)return;if(mode==="fresh"&&(/^(allfields|field\d+|owned\d+|mill|bakery|mansion|water|extra|net)$/.test(k)))return;const v=Number(t.value);
 if(k==="count"){o.count=v;o.start.fields=Array(v).fill(0)}
 else if(k==="capital"){o.capital=!!v;const max=o.capital?22:10;o.target=Math.min(o.target,max);o.start.fields=o.start.fields.map(l=>Math.min(l,max))}
 else if(k==="egypt"){o.egypt=!!v;if(!o.egypt)o.start.water=0}
 else if(k==="gold"||k==="net")o[k]=t.checked;
 else if(k==="allfields"){if(t.value!=="")o.start.fields.fill(v)}
 else if(/^field\d+$/.test(k))o.start.fields[Number(k.slice(5))]=v;
 else if(/^oasis\d$/.test(k)){const i=Number(k.slice(5));o.oases[i]=v;if(!v)o.start.owned[i]=false}
 else if(/^owned\d$/.test(k))o.start.owned[Number(k.slice(5))]=t.checked;
 else if(k in o.start)o.start[k]=v;
 else if(k==="extra")o.extra=Math.max(0,Math.min(1e9,Math.round(v||0)));
 else o[k]=v;
 controls();render();
});
root.addEventListener("click",e=>{const button=e.target.closest("[data-mode]");if(button&&["fresh","existing"].includes(button.dataset.mode)){mode=button.dataset.mode;controls();render();return}if(e.target.closest("[data-reset]")){o=defaults();controls();render()}});
controls();render();
})();
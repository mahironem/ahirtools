(function(){
"use strict";
const root=document.getElementById("conquest-calculator");if(!root)return;
const api=window.AHIR_CONQUEST;
const tribes=window.AHIR_TROOPS.tribes.filter(t=>Object.hasOwn(api.ranges,t.id));
const fmt=n=>n.toLocaleString("tr-TR",{maximumFractionDigits:2});
const interval=(a,b)=>a===b?fmt(a):fmt(a)+"–"+fmt(b);
const pct=n=>"%"+fmt(n);
const probability=n=>n===null?"—":n===0?"%0":n===1?"%100":n<.0001?"< %0,01":n>.9999?"> %99,99":pct(n*100);
const opts=(xs,val)=>xs.map(([v,l])=>'<option value="'+v+'" '+(String(v)===String(val)?"selected":"")+'>'+l+'</option>').join("");
const fresh=()=>({tribe:"romans",count:1,party:false,brew:false,hero:false});
let waves=[fresh()],speed=1,loyalty=100,def=false;
root.innerHTML='<section class="cq-panel"><div class="cq-top"><label>Sunucu <select id="cq-speed">'+opts(api.speeds.map(s=>[s,"T4.6 "+s+"x"]),1)+'</select></label><button type="button" id="cq-reset">Sıfırla</button></div><div class="cq-defense"><h2>Savunma</h2><label class="cq-check"><input type="checkbox" id="cq-def"> Büyük Festival</label><div class="cq-loyalty"><label for="cq-loyalty">Vatan sevgisi (%)</label><input id="cq-loyalty" type="number" min="0" max="125" step="1" value="100"><button type="button" data-loyalty="100">100</button><button type="button" data-loyalty="125">125</button><input type="range" id="cq-slider" min="0" max="125" step="1" value="100" aria-label="Vatan sevgisi"></div></div><h2 class="cq-attack-title">Saldırı dalgaları</h2><div class="cq-scroll"><table class="cq-table"><thead><tr><th>Dalga</th><th>Kabile / Reis</th><th>Adet</th><th>Bonuslar</th><th>Azalış</th><th title="Önceki dalgalarda köy fethedilmediyse bu dalganın başarı ihtimali">Bu dalgada<br>fetih şansı</th><th>Toplam<br>şans</th></tr></thead><tbody id="cq-rows"></tbody></table></div><div class="cq-add"><button type="button" id="cq-add">+ Saldırı ekle</button><span id="cq-error" role="alert"></span></div><div class="cq-summary" aria-live="polite"><div><small>Toplam reis</small><strong id="cq-admins">—</strong></div><div><small>Toplam azalış</small><strong id="cq-drop">—</strong></div><div><small>Fetih şansı (tahmini)</small><strong id="cq-prob">—</strong></div><div><small>Gerekli saldırı dizisi (tekrar)</small><strong id="cq-waves">—</strong></div></div><p class="cq-note">Bu dalgada fetih şansı, önceki dalgalar köyü alamadıysa geçerlidir. Toplam şans, o dalgaya kadar fetih ihtimalidir. Önceden fetih kesinleşmişse sonraki dalganın şansı — gösterilir. Bir tekrar, girilen tüm saldırı dalgalarının aynı sırayla uygulanmasıdır. Gerekli tekrar aralığı, ilk mümkün ve ilk kesin fetih için gereken tam dizi sayısını gösterir.</p><p class="cq-note">Hesap, reislerin sağ kaldığını, hedefin fethedilebilir olduğunu ve dalgalar arasında vatan sevgisinin yenilenmediğini varsayar. Şans değerleri tahminidir: ilk saldırıdan ilgili dalgaya kadarki toplam azalış aralığındaki tüm tam sayılar eşit olasılıklı kabul edilir. İçecek Fabrikası nedeniyle yarım puanlık olası değerler varsa 0,5 puanlık adımlar kullanılır. Bu yaklaşım bağımsız dalgaların gerçek olasılık dağılımını hesaplamaz; oyunun kesin rastgele dağılımı bilinmiyor. Vatan sevgisinin %0 olması fetih için yeterlidir; Viking kahramanı tek başına fethedemez. Sunucu hızı azalış aralıklarını değiştirmez.</p></section><details class="cq-panel cq-reference"><summary>Reisleme değerleri ve kurallar</summary><div class="cq-scroll"><table class="cq-table"><thead><tr><th>Kabile</th><th>Yönetici</th><th>Normal azalış</th></tr></thead><tbody>'+tribes.map(t=>'<tr><td>'+t.name+'</td><td><img class="cq-icon" src="/portal/assets/troop-icons-v2/'+t.units[8].id+'.webp" alt=""> '+t.units[8].name+'</td><td>%'+api.ranges[t.id].join("–")+'</td></tr>').join("")+'</tbody></table></div><p class="cq-note">Saldıran köyde büyük festival her reis için +5 puan, savunanda −5 puan verir. Cermen içecek festivali reis etkisini yarıya indirir (modelde festival farkından sonra). Viking kahramanı önce 5 puan azaltır; festival farkı onu da etkiler. Yönetim binası yıkılmış olmalı, yeterli kültür puanı bulunmalı ve reis normal saldırıda sağ kalmalıdır. Başkent ve son köy fethedilemez.</p><p class="cq-note"><a href="https://support.travian.com/en/articles/66-loyalty" target="_blank" rel="noopener noreferrer">Vatan sevgisi</a> · <a href="https://support.travian.com/en/articles/54-conquering-villages" target="_blank" rel="noopener noreferrer">Köy fethetme</a> · <a href="https://support.travian.com/en/articles/76-brewery" target="_blank" rel="noopener noreferrer">İçecek Fabrikası</a> · <a href="https://support.travian.com/en/articles/139-vikings-in-travian-legends" target="_blank" rel="noopener noreferrer">Vikingler</a></p></details>';
const $=id=>document.getElementById("cq-"+id);
function renderRows(){
 $("rows").innerHTML=waves.map((w,i)=>{
  const t=tribes.find(t=>t.id===w.tribe);
  return '<tr><td><span class="cq-index">'+(i+1)+'</span> <button class="cq-remove" type="button" data-remove="'+i+'" '+(waves.length===1?"disabled":"")+' aria-label="'+(i+1)+'. dalgayı sil">−</button></td><td><select data-index="'+i+'" data-key="tribe" aria-label="Kabile">'+opts(tribes.map(t=>[t.id,t.name]),w.tribe)+'</select><div class="cq-unit"><img class="cq-icon" src="/portal/assets/troop-icons-v2/'+t.units[8].id+'.webp" alt=""> '+t.units[8].name+'</div></td><td><select data-index="'+i+'" data-key="count" aria-label="Reis sayısı">'+opts((w.tribe==="vikings"&&w.hero?[0,1,2,3]:[1,2,3]).map(n=>[n,n]),w.count)+'</select></td><td><div class="cq-options"><label><input type="checkbox" data-index="'+i+'" data-key="party" '+(w.party?"checked":"")+'> Büyük Festival</label>'+(w.tribe==="teutons"?'<label><input type="checkbox" data-index="'+i+'" data-key="brew" '+(w.brew?"checked":"")+'> İçecek Fabrikası</label>':"")+(w.tribe==="vikings"?'<label><input type="checkbox" data-index="'+i+'" data-key="hero" '+(w.hero?"checked":"")+'> Viking kahramanı</label>':"")+'</div></td>'+["drop","first","total"].map(k=>'<td class="cq-result" id="cq-'+k+'-'+i+'">—</td>').join("")+'</tr>';
 }).join("");
 $("add").disabled=waves.length>=40;
}
function render(){
 try{
  const r=api.calculate(loyalty,def,waves,speed);
  $("error").textContent="";
  r.rows.forEach((w,i)=>{
   $("drop-"+i).textContent="%"+interval(w.min,w.max);
   $("first-"+i).textContent=probability(w.conditional);
   $("first-"+i).title=w.conditional===null?"Önceki dalgalarda fetih kesinleşti.":"Önceki dalgalar başarısız kaldıysa bu dalganın fetih ihtimali.";
   $("total-"+i).textContent=probability(w.cumulative);
   $("total-"+i).title="Toplam azalış: %"+interval(w.totalMin,w.totalMax)+" · "+fmt(w.outcomes)+" olası değer"+(w.n>0?" · "+fmt(w.wins)+" yeterli değer":" · Bu dalga tek başına fethedemez");
  });
  $("admins").textContent=fmt(r.admins);$("drop").textContent="%"+interval(r.min,r.max);
  $("prob").textContent=probability(r.probability);
  $("waves").textContent=r.earliest===null?"Fetih mümkün değil":r.latest===null?fmt(r.earliest)+" veya daha fazla":interval(r.earliest,r.latest);
  $("waves").title=r.earliest===null?"Fetih için en az bir reis gereklidir.":fmt(r.earliest)+". tam dizi: "+probability(r.earliestOdds)+(r.latest!==null&&r.latest!==r.earliest?" · "+fmt(r.latest)+". tam dizi: "+probability(r.latestOdds):"");
 }catch(e){$("error").textContent=e.message}
}
function setLoyalty(n){loyalty=Math.max(0,Math.min(125,Math.round(n)));$("loyalty").value=String(loyalty);$("slider").value=String(loyalty);render()}
$("speed").addEventListener("change",e=>{speed=Number(e.target.value);render()});
$("def").addEventListener("change",e=>{def=e.target.checked;render()});
$("slider").addEventListener("input",e=>setLoyalty(Number(e.target.value)));
$("loyalty").addEventListener("input",e=>{if(e.target.value!==""&&Number.isFinite(Number(e.target.value)))setLoyalty(Number(e.target.value))});
$("loyalty").addEventListener("change",()=>setLoyalty(loyalty));
$("add").addEventListener("click",()=>{if(waves.length<40){waves.push(fresh());renderRows();render()}});
$("reset").addEventListener("click",()=>{waves=[fresh()];speed=1;def=false;$("speed").value="1";$("def").checked=false;renderRows();setLoyalty(100)});
root.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.loyalty!==undefined)setLoyalty(Number(b.dataset.loyalty));if(b.dataset.remove!==undefined&&waves.length>1){waves.splice(Number(b.dataset.remove),1);renderRows();render()}});
$("rows").addEventListener("change",e=>{
 const {index,key}=e.target.dataset;if(index===undefined||!waves[index])return;
 const w=waves[index];if(key==="tribe"){w.tribe=e.target.value;w.brew=false;w.hero=false;if(!w.count)w.count=1;renderRows()}
 else if(key==="count")w.count=Number(e.target.value);
 else if(key==="party"||key==="brew"||key==="hero"){w[key]=e.target.checked;if(key==="hero"){if(!w.hero&&!w.count)w.count=1;renderRows()}}
 render();
});
renderRows();setLoyalty(100);
})();
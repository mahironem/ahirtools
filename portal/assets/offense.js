(function(){
"use strict";
const root=document.getElementById("offense-calculator");if(!root)return;
const api=window.AHIR_OFFENSE,data=window.AHIR_TROOPS,items=window.AHIR_HERO_ITEMS,tribes=data.tribes.filter(t=>t.playable);
const fmt=(n,d=0)=>n.toLocaleString("tr-TR",{maximumFractionDigits:d});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const opts=(xs,v)=>xs.map(([k,l])=>'<option value="'+esc(k)+'"'+(String(k)===String(v)?" selected":"")+'>'+esc(l)+'</option>').join("");
const sel=(key,label,xs,v)=>'<label>'+esc(label)+'<select data-key="'+key+'">'+opts(xs,v)+'</select></label>';
const icon=id=>'<img class="of-icon" src="/portal/assets/troop-icons-v2/'+id+'.webp" alt="">';
const resIcon=k=>'<img class="of-icon" src="/portal/assets/resources/'+k+'-v2.webp" alt="">';
const resources=[["wood","Odun"],["clay","Tuğla"],["iron","Demir"],["crop","Tahıl"]];
const levelOpts=Array.from({length:21},(_,i)=>[i,i===0?"Yok":i]);
const percentOpts=[0,2,4,6,8,10].map(n=>[n,n?"%"+n:"Yok"]);
const tribe=()=>tribes.find(t=>t.id===state.tribe);
let state,amount=1,period=24;
function defaults(id="romans"){
 const t=tribes.find(t=>t.id===id),queues={};
 for(const [key,label,building,mult] of api.queues){
  const us=t.units.slice(0,8).filter(u=>u.building===building&&u.type!=="scout").sort((a,b)=>b.a-a.a);
  const a=building==="workshop"?us.find(u=>u.type==="ram"):us[0],b=building==="workshop"?us.find(u=>u.type==="catapult"):us[1]||a;
  queues[key]={level:mult===3||building==="workshop"?0:20,a:a.id,b:b.id,mix:building==="workshop"?55:100};
 }
 return {tribe:id,speed:1,hours:24,recruit:0,artifact:1,diet:1,helmetType:"none",helmet:0,trough:0,smithy:20,metal:0,brewery:0,hero:0,weapon:0,queues};
}
state=defaults();
root.innerHTML='<section class="of-panel"><div class="of-top" id="of-top"></div><div class="of-layout"><section><h2>Eğitim binaları ve asker dağılımı</h2><div class="of-scroll"><table class="of-table"><thead><tr><th>Bina</th><th>Seviye</th><th>Asker 1</th><th>Eğitim süresi payı</th><th>Asker 2</th><th>Üretilen</th></tr></thead><tbody id="of-queues"></tbody></table></div></section><section><h2>Bonuslar</h2><div id="of-bonuses" class="of-bonuses"></div></section></div><div id="of-error" role="alert"></div><h2>Üretilen saldırı ordusu</h2><div class="of-scroll"><table class="of-table of-army"><thead id="of-army-head"></thead><tbody id="of-army-body"></tbody></table></div><div id="of-summary" class="of-summary"></div><h2>Hammadde maliyeti</h2><div class="of-scroll"><table class="of-table"><thead><tr><th></th>'+resources.map(([k,l])=>'<th>'+resIcon(k)+' '+l+'</th>').join("")+'<th>Toplam</th></tr></thead><tbody id="of-cost"></tbody></table></div><details class="of-details"><summary>Hesaplama notları ve kaynaklar</summary><p>Standart T4.6, kesintisiz eğitim ve boş başlangıç kuyrukları. Her bina bağımsız çalışır; seçilen pay, asker adedini değil eğitim süresini böler. İlk asker grubu tamamlanınca kalan süre ikinci gruba ayrılır. Bina seviyesi 0 ise eğitim yapılmaz. Büyük binaların asker maliyeti üç kattır; başkentte kullanılamaz. Araştırmaların ve gerekli binaların hazır olduğu varsayılır. Asker başına süre en yakın saniyeye yuvarlanır. Yalnız tamamlanan askerler sayılır. Maliyetler bu askerlerin eğitim hammaddeleridir; bina, araştırma ve eğitim süresince tüketilen tahıl dahil değildir. Tahıl tüketimi sonuç ordusunun saatlik tüketimidir.</p><p>Miğfer ve diğer bonuslar süre boyunca sabit kabul edilir. Kahraman saldırı bonusu ve sağ el silahı, kahraman orduya katılıyorsa geçerlidir; kahramanın kendi savaş gücü dahil değildir. Casuslar saldırı gücüne eklenmez. Dökümhane seviyesi tüm savaş birimleri için ortak varsayılır. İçecek Fabrikası festival aktifken uygulanır. Özel dünya kuralları dahil değildir.</p><p><a href="https://support.travian.com/en/articles/20-game-versions-and-speed" target="_blank" rel="noopener">Sunucu hızları</a> · <a href="https://support.travian.com/en/articles/102-artefact-effects" target="_blank" rel="noopener">Tılsımlar</a> · <a href="https://support.travian.com/en/articles/81-reducing-crop-consumption-and-horse-drinking-trough" target="_blank" rel="noopener">Yalak</a> · <a href="https://support.travian.com/en/articles/88-alliance-bonuses" target="_blank" rel="noopener">Birlik bonusları</a> · <a href="https://support.travian.com/en/articles/179-what-is-the-best-hammer-for-my-tribe" target="_blank" rel="noopener">Ordu kıyaslaması</a></p></details></section>';
const $=id=>document.getElementById("of-"+id);
function controls(){
 $("top").innerHTML=sel("speed","Sunucu",[1,2,3,5,10].map(n=>[n,"T4.6 "+n+"x"]),state.speed)+sel("tribe","Kabile",tribes.map(t=>[t.id,t.name]),state.tribe)+'<label>Eğitim süresi<input data-key="amount" type="number" min="1" max="999" step="1" value="'+amount+'"></label>'+sel("period","Süre birimi",[[1,"Saat"],[24,"Gün"],[168,"Hafta"],[730,"Ay (730 sa)"],[8766,"Yıl (8.766 sa)"]],period)+'<button type="button" data-reset>Sıfırla</button>';
 const weapons=items.flat().filter(x=>x.cat==="weapons"&&x.tribe===state.tribe);
 $("bonuses").innerHTML=sel("recruit","Birlik eğitim bonusu",percentOpts,state.recruit)+sel("artifact","Asker Eğitme Tılsımı",[[1,"Yok"],[.75,"Büyük (3/4)"],[.5,"Küçük / Eşsiz (1/2)"],[1.5,"Negatif 1,5x"],[2,"Negatif 2x"]],state.artifact)+sel("helmetChoice","Miğfer",[["none:0","Yok"],...["barracks","stable"].flatMap(k=>[10,15,20].map(n=>[k+":"+n,(k==="barracks"?"Piyade":"Süvari")+" %"+n]))],state.helmetType+":"+state.helmet)+sel("smithy","Asker zırh seviyesi",levelOpts,state.smithy)+sel("metal","Metalürji bonusu",percentOpts,state.metal)+sel("diet","Tahıl tüketimi tılsımı",[[1,"Yok"],[.75,"Büyük (3/4)"],[.5,"Küçük / Eşsiz (1/2)"]],state.diet)+'<label>Kahraman saldırı bonusu (%)<input type="number" data-key="hero" min="0" max="20" step="0.2" value="'+state.hero+'"></label>'+sel("weapon","Kahraman silahı",[[0,"Yok"],...weapons.map(x=>[x.id,x.name+" (+"+(x.effects.find(e=>e[0]==="unit")?.[1]||0)+")"])],state.weapon)+(state.tribe==="romans"?sel("trough","Yalak",levelOpts,state.trough):"")+(state.tribe==="teutons"?sel("brewery","İçecek Fabrikası (aktif)",levelOpts,state.brewery):"");
 drawQueues();
}
function drawQueues(){
 $("queues").innerHTML=api.queues.map(([key,label,building,mult])=>{
  const q=state.queues[key],us=tribe().units.slice(0,8).filter(u=>u.building===building&&u.type!=="scout"), choices=us.map(u=>[u.id,u.name]);
  const select=(field,xs,val)=>'<select data-queue="'+key+'" data-field="'+field+'" aria-label="'+label+' '+field+'">'+opts(xs,val)+'</select>';
  return '<tr><th>'+label+(mult===3?'<small>3× maliyet</small>':"")+'</th><td>'+select("level",levelOpts,q.level)+'</td><td><div class="of-unit-select">'+icon(q.a)+select("a",choices,q.a)+'</div></td><td><div class="of-mix"><input type="range" data-queue="'+key+'" data-field="mix" min="0" max="100" step="1" value="'+q.mix+'" aria-label="'+label+' birinci asker süre payı"><output id="of-mix-'+key+'">'+q.mix+' / '+(100-q.mix)+'</output></div></td><td><div class="of-unit-select">'+icon(q.b)+select("b",choices,q.b)+'</div></td><td id="of-queue-'+key+'">—</td></tr>';
 }).join("");
}
function render(){
 try{
  state.hours=amount*period;const r=api.calculate(data,items,state);
  $("error").textContent="";
  for(const q of r.rows){const cell=$("queue-"+q.key);cell.textContent=fmt(q.na+q.nb);cell.title=q.level?fmt(q.na)+" + "+fmt(q.nb)+" asker · "+q.ta+" / "+q.tb+" sn":"Bina kapalı";$("mix-"+q.key).textContent=state.queues[q.key].mix+" / "+(100-state.queues[q.key].mix)}
  $("army-head").innerHTML='<tr>'+r.units.map(u=>'<th>'+icon(u.id)+'<small>'+esc(u.name)+'</small></th>').join("")+'<th>Toplam</th></tr>';
  $("army-body").innerHTML='<tr>'+r.units.map(u=>'<td>'+fmt(u.count)+'</td>').join("")+'<td><strong>'+fmt(r.total)+'</strong></td></tr>';
  $("summary").innerHTML=[["Toplam saldırı",fmt(r.attack)],["Piyade / kuşatma",fmt(r.infantry)],["Süvari saldırısı",fmt(r.cavalry)],["Tahıl tüketimi /sa",fmt(r.upkeep,2)]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join("");
  $("cost").innerHTML=[["Toplam",r.costs,r.totalCost],["Saatlik ortalama",r.costs.map(n=>n/state.hours),r.hourlyCost]].map(([k,cs,total])=>'<tr><th>'+k+'</th>'+cs.map(n=>'<td>'+fmt(n,2)+'</td>').join("")+'<td><strong>'+fmt(total,2)+'</strong></td></tr>').join("");
 }catch(e){$("error").textContent=e.message}
}
function changed(e){
 const t=e.target,{key,queue,field}=t.dataset;
 if(queue){const q=state.queues[queue];if(!q)return;q[field]=field==="a"||field==="b"?t.value:Number(t.value);if(field==="a"||field==="b")drawQueues();render();return}
 if(!key)return;
 if(key==="tribe"){const old=state;state=defaults(t.value);for(const k of ["speed","recruit","artifact","diet","helmetType","helmet","smithy","metal","hero"])state[k]=old[k];for(const [k] of api.queues)state.queues[k].level=old.queues[k].level;controls()}
 else if(key==="helmetChoice"){const [type,n]=t.value.split(":");state.helmetType=type;state.helmet=Number(n)}
 else if(key==="amount"||key==="hero"){if(t.value===""||!Number.isFinite(Number(t.value)))return;const n=key==="amount"?Math.max(1,Math.min(999,Math.round(Number(t.value)))):Math.max(0,Math.min(20,Math.round(Number(t.value)*5)/5));if(key==="amount")amount=n;else state.hero=n;if(Number(t.value)!==n)t.value=n}
 else if(key==="period")period=Number(t.value);
 else state[key]=Number(t.value);
 render();
}
root.addEventListener("change",changed);root.addEventListener("input",e=>{if(e.target.type==="range"||e.target.type==="number")changed(e)});
root.addEventListener("focusout",e=>{if(e.target.dataset.key==="amount"&&e.target.value==="")e.target.value=amount;if(e.target.dataset.key==="hero"&&e.target.value==="")e.target.value=state.hero});
root.addEventListener("click",e=>{if(e.target.closest("[data-reset]")){state=defaults();amount=1;period=24;controls();render()}});
controls();render();
})();
(function(){
"use strict";
const root=document.getElementById("offense-calculator");if(!root)return;
const api=window.AHIR_OFFENSE,data=window.AHIR_TROOPS,items=window.AHIR_HERO_ITEMS,tribes=data.tribes.filter(t=>t.playable);
// Explicit offensive roster: includes viable dual-purpose attackers, excludes scouts and defensive specialists.
const roster={romans:[0,2,4,5,6,7],teutons:[0,2,5,6,7],gauls:[1,3,5,6,7],egyptians:[1,2,4,5,6,7],huns:[0,1,3,4,5,6,7],spartans:[0,2,3,4,5,6,7],vikings:[0,2,4,5,6,7]};
const groups=[["barracks","Piyade",["barracks","greatBarracks"]],["stable","Süvari",["stable","greatStable"]],["workshop","Kuşatma",["workshop"]]];
const fmt=(n,d=0)=>n.toLocaleString("tr-TR",{maximumFractionDigits:d});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const opts=(xs,v)=>xs.map(([k,l])=>'<option value="'+esc(k)+'"'+(String(k)===String(v)?" selected":"")+'>'+esc(l)+'</option>').join("");
const select=(key,xs,v,label)=>'<select data-key="'+key+'" aria-label="'+esc(label)+'">'+opts(xs,v)+'</select>';
const icon=(id,name="")=>'<img class="of-icon" src="/portal/assets/troop-icons-v2/'+id+'.webp" alt="'+esc(name)+'" title="'+esc(name)+'">';
const metric=k=>'<img class="of-icon" src="/portal/assets/metric-icons/'+k+'-v1.webp" alt="">';
const greatBuilding=k=>'<img class="of-icon" src="/portal/assets/building-art-v2/'+(k==="greatBarracks"?"greatbarracks":"greatstables")+'.webp" alt="">';
const resource=k=>'<img class="of-icon" src="/portal/assets/resources/'+k+'-v2.webp" alt="">';
const res=[["wood","Odun"],["clay","Tuğla"],["iron","Demir"],["crop","Tahıl"]];
const perc=[0,2,4,6,8,10].map(n=>[n,n?"%"+n:"Yok"]);
const tribe=()=>tribes.find(t=>t.id===state.tribe);
const eligible=(id,building)=>{const t=tribes.find(t=>t.id===id);return roster[id].map(i=>t.units[i]).filter(u=>!building||u.building===building)};
const levelNames=Object.fromEntries(api.queues.map(([k,n])=>[k,n]));
let state,amount=1,period=1;
function defaults(id="romans"){
 const queues={};
 for(const [building,,keys] of groups){
  const us=eligible(id,building),a=us[0],b=us[us.length-1];
  for(const k of keys)queues[k]={level:k==="barracks"||k==="stable"?20:0,a:a.id,b:b.id,mix:building==="workshop"?55:building==="barracks"||building==="stable"&&["egyptians","spartans","vikings"].includes(id)?0:100};
 }
 return {tribe:id,speed:1,hours:1,recruit:0,artifact:1,diet:1,helmets:{barracks:0,stable:0},trough:0,smithy:20,metal:0,brewery:0,hero:0,weapon:0,queues};
}
state=defaults();
root.innerHTML='<section class="of-panel"><div class="of-top" id="of-top"></div><div class="of-layout"><div class="of-controls"><div id="of-queues" class="of-queues"></div><div id="of-bonuses" class="of-bonuses"></div><div id="of-error" role="alert"></div><div class="of-scroll"><table class="of-army"><thead id="of-army-head"></thead><tbody id="of-army-body"></tbody></table></div></div><aside class="of-results" aria-label="Hesaplama sonuçları"><div id="of-cost"></div><div id="of-summary"></div><div id="of-diet" class="of-diet"></div></aside></div><details class="of-details"><summary>Hesaplama bilgileri</summary><p>Boş kuyruklar ve kesintisiz eğitim varsayılır. Kaydırıcılar asker sayısını değil eğitim süresi payını belirler; normal ve büyük binalar aynı dağılımı kullanır. Yalnız tamamlanan askerler sayılır. Büyük binalar 3 kat maliyetlidir ve başkentte kullanılamaz. Kahramanın kendi savaş gücü dahil değildir. Piyade ve süvari miğferleri kendi eğitim kuyruklarına bağımsız uygulanır; iki kuyruk için ayrı zamanlarda uygun miğfer kullanıldığı varsayılır. Eğitim sırasında tüketilen tahıl ve bina maliyetleri dahil değildir.</p></details></section>';
const $=id=>document.getElementById("of-"+id);
const field=(label,key,xs,v,ic="")=>'<label class="of-field"><span>'+ic+esc(label)+'</span>'+select(key,xs,v,label)+'</label>';
const num=(key,v,min,max,step,label)=>'<input type="number" data-key="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" aria-label="'+esc(label)+'">';
function levelBox(k,label,value,ic=""){
 return '<div class="of-level"><span>'+ic+esc(label)+'</span><div class="of-level-input"><button type="button" data-level="'+k+'" data-value="0" aria-label="'+esc(label)+' seviye 0">0</button>'+num(k,value,0,20,1,label+' seviyesi')+'<button type="button" data-level="'+k+'" data-value="20" aria-label="'+esc(label)+' seviye 20">20</button></div></div>';
}
function controls(){
 $("top").innerHTML=field("Sunucu","speed",[1,2,3,5,10].map(n=>[n,"T4.6 "+n+"x"]),state.speed)+field("Kabile","tribe",tribes.map(t=>[t.id,t.name]),state.tribe)+'<label class="of-field"><span>Eğitim süresi</span><span class="of-duration">'+num("amount",amount,1,999,1,"Eğitim süresi")+' × '+select("period",[[1,"Saat"],[24,"Gün"],[168,"Hafta"],[730,"Ay"],[8766,"Yıl"]],period,"Süre birimi")+'</span></label><button type="button" data-reset>Sıfırla</button>';
 drawQueues();drawBonuses();
}
function drawQueues(){
 $("queues").innerHTML=groups.map(([building,label,keys])=>{
  const q=state.queues[keys[0]],us=eligible(state.tribe,building),a=us.find(u=>u.id===q.a),b=us.find(u=>u.id===q.b);
  const endpoint=(u,side)=>'<span class="of-endpoint">'+icon(u.id,u.name)+(us.length>2?'<select data-group="'+building+'" data-side="'+side+'" aria-label="'+label+' '+(side==="a"?"ilk":"ikinci")+' asker">'+opts(us.map(x=>[x.id,x.name]),u.id)+'</select>':'<span>'+esc(u.name)+'</span>')+'</span>';
  const distribution=us.length===1?'<div class="of-single">'+icon(a.id,a.name)+'<strong>'+esc(a.name)+'</strong></div>':'<div class="of-distribution"><div class="of-endpoints">'+endpoint(a,"a")+endpoint(b,"b")+'</div><div class="of-range"><output id="of-share-a-'+building+'">'+q.mix+'%</output><input type="range" data-group="'+building+'" data-side="mix" min="0" max="100" step="1" value="'+(100-q.mix)+'" aria-label="'+label+' eğitim süresi dağılımı"><output id="of-share-b-'+building+'">'+(100-q.mix)+'%</output></div></div>';
  return '<div class="of-queue-row">'+levelBox(keys[0],levelNames[keys[0]],q.level,metric("training-building"))+(keys.length===2?levelBox(keys[1],levelNames[keys[1]],state.queues[keys[1]].level,greatBuilding(keys[1])):state.tribe==="romans"?levelBox("trough","Yalak",state.trough,metric("trough-control")):'<div class="of-level of-empty"></div>')+distribution+'</div>';
 }).join("");
}
function drawBonuses(){
 const allowed=new Set(eligible(state.tribe).map(u=>u.id));
 const weapons=items.flat().filter(x=>x.cat==="weapons"&&x.tribe===state.tribe&&allowed.has(x.unit?.id));
 const helmet=(kind,label,ic)=>'<div class="of-helmet"><span>'+metric(ic)+label+'</span><div class="of-choices">'+[0,10,15,20].map(n=>'<button type="button" data-helmet="'+kind+'" data-value="'+n+'" aria-pressed="'+(state.helmets[kind]===n)+'" title="'+label+' %'+n+'">'+n+'</button>').join("")+'</div></div>';
 const training=field("Asker Eğitme Tılsımı","artifact",[[1,"Yok"],[.75,"Büyük (3/4)"],[.5,"Küçük / Eşsiz (1/2)"]],state.artifact,metric("trainer-artifact"))+field("Birlik eğitim bonusu","recruit",perc,state.recruit,metric("training-bonus"))+helmet("barracks","Piyade miğferi","infantry-helmet")+helmet("stable","Süvari miğferi","cavalry-helmet");
 const combat=field("Kahraman silahı","weapon",[[0,"Yok"],...weapons.map(x=>[x.id,x.name+" (+"+(x.effects.find(e=>e[0]==="unit")?.[1]||0)+")"])],state.weapon,metric("hero-weapon"))+field("Asker zırh seviyesi","smithy",Array.from({length:21},(_,i)=>[i,i]),state.smithy,metric("smithy-control"))+field("Metalürji bonusu","metal",perc,state.metal,metric("metallurgy-control"))+'<label class="of-field"><span>'+metric("hero-attack-bonus")+'Kahraman bonusu</span><span class="of-hero-input">'+num("hero",state.hero,0,20,.2,"Kahraman saldırı bonusu")+' %</span></label>'+(state.tribe==="teutons"?field("İçecek Fabrikası","brewery",Array.from({length:21},(_,i)=>[i,i?"%"+i:"Yok"]),state.brewery,metric("brewery-control")):"");
 const section=(kind,title,ic,body)=>'<section class="of-bonus-group of-'+kind+'" aria-label="'+title+'"><h3>'+metric(ic)+title+'</h3><div class="of-bonus-grid">'+body+'</div></section>';
 $("bonuses").innerHTML=section("training","Eğitim Hızı","clock",training)+section("combat","Zırh ve Saldırı Etkileri","armor-effects",combat);
 $("diet").innerHTML=field("Tahıl tüketimi tılsımı","diet",[[1,"Yok"],[.75,"Büyük (3/4)"],[.5,"Küçük / Eşsiz (1/2)"]],state.diet,metric("diet-artifact"));
}
function sync(building,field,value){
 const g=groups.find(x=>x[0]===building);
 if(!g)return;
 for(const k of g[2])state.queues[k][field]=value;
}
function render(){
 try{
  state.hours=amount*period;const r=api.calculate(data,items,state);
  $("error").textContent="";
  for(const [building,,keys] of groups){const a=$("share-a-"+building),b=$("share-b-"+building);if(a&&b){a.textContent=state.queues[keys[0]].mix+"%";b.textContent=(100-state.queues[keys[0]].mix)+"%"}}
  const counts=new Map(r.units.map(u=>[u.id,u.count]));
  const units=tribe().units.map(u=>({...u,count:counts.get(u.id)??0}));
  $("army-head").innerHTML='<tr>'+units.map(u=>'<th title="'+esc(u.name)+'">'+icon(u.id,u.name)+'</th>').join("")+'<th>Toplam</th></tr>';
  $("army-body").innerHTML='<tr>'+units.map(u=>'<td title="'+esc(u.name)+'"'+(u.count===0?' class="of-zero"':'')+'>'+fmt(u.count)+'</td>').join("")+'<td><strong>'+fmt(r.total)+'</strong></td></tr>';
  const line=(ic,label,value,em=false,title="")=>'<div class="of-result'+(em?' of-em':'')+'"'+(title?' title="'+esc(title)+'"':'')+'><span>'+ic+esc(label)+'</span><strong>'+value+'</strong></div>';
  $("cost").innerHTML=res.map(([k,l],i)=>line(resource(k),l,fmt(r.costs[i]),false,"Saatlik ortalama: "+fmt(r.costs[i]/state.hours))).join("")+line(metric("total-resources"),"Toplam",fmt(r.totalCost),true)+line(metric("clock"),"Maliyet /sa",fmt(r.hourlyCost));
  $("summary").innerHTML=line(metric("attack"),"Piyade / kuşatma",fmt(r.infantry))+line(metric("attack"),"Süvari",fmt(r.cavalry))+line(metric("attack"),"Toplam saldırı",fmt(r.attack),true)+line(metric("crop-upkeep"),"Tahıl /sa",fmt(r.upkeep,2),true);
 }catch(e){$("error").textContent=e.message}
}
function change(e){
 const t=e.target,{key,group,side}=t.dataset;
 if(group){
  if(side==="mix")sync(group,"mix",100-Number(t.value));
  else{
   const q=state.queues[group],other=side==="a"?"b":"a",prior=q[side];
   if(t.value===q[other])sync(group,other,prior);
   sync(group,side,t.value);drawQueues();
  }
 }else if(key==="tribe"){
  const old=state;state=defaults(t.value);
  for(const k of ["speed","recruit","artifact","diet","helmets","smithy","metal","hero"])state[k]=old[k];
  for(const [k] of api.queues)state.queues[k].level=old.queues[k].level;
  controls();
 }else if(key==="period")period=Number(t.value);
 else if(key==="amount"||key==="hero"||key==="trough"||Object.hasOwn(state.queues,key)){
  if(t.value===""||!Number.isFinite(Number(t.value)))return;
  const n=key==="amount"?Math.max(1,Math.min(999,Math.round(Number(t.value)))):key==="hero"?Math.max(0,Math.min(20,Math.round(Number(t.value)*5)/5)):Math.max(0,Math.min(20,Math.round(Number(t.value))));
  if(key==="amount")amount=n;else if(Object.hasOwn(state.queues,key))state.queues[key].level=n;else state[key]=n;
  if(Number(t.value)!==n)t.value=n;
 }else if(key)state[key]=Number(t.value);else return;
 render();
}
root.addEventListener("change",change);
root.addEventListener("input",e=>{if(e.target.type==="range"||e.target.type==="number")change(e)});
root.addEventListener("focusout",e=>{const t=e.target,k=t.dataset.key;if(t.value===""&&t.type==="number"){const n=k==="amount"?amount:Object.hasOwn(state.queues,k)?state.queues[k].level:state[k];if(n!==undefined)t.value=n}});
root.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.hasAttribute("data-reset")){state=defaults();amount=1;period=1;controls();render()}
 else if(b.dataset.level){const k=b.dataset.level,n=Number(b.dataset.value);if(k==="trough")state.trough=n;else state.queues[k].level=n;drawQueues();render()}
 else if(b.dataset.helmet){const type=b.dataset.helmet,n=Number(b.dataset.value);state.helmets[type]=n;drawBonuses();render()}
});
controls();render();
})();
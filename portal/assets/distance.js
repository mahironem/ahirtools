(function(){
"use strict";
const root=document.getElementById("distance-calculator");if(!root)return;
const api=window.AHIR_DISTANCE,tribes=window.AHIR_TROOPS.tribes.filter(t=>!["nature","natars"].includes(t.id));
const units=tribes.flatMap(t=>t.units.map(u=>({...u,tribe:t.id})));
const lookup=id=>units.find(u=>u.id===id);
const fmt=(n,d=3)=>n.toLocaleString("tr-TR",{maximumFractionDigits:d});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icon=k=>'<img class="dc-icon" src="/portal/assets/metric-icons/'+k+'-v1.webp" alt="">';
const opts=xs=>xs.map(([v,n])=>'<option value="'+esc(v)+'">'+esc(n)+'</option>').join("");
const select=(id,label,values,ic="")=>'<label for="'+id+'">'+ic+esc(label)+'</label><select id="'+id+'">'+opts(values)+'</select>';
const num=(id,v)=>'<input type="number" id="'+id+'" value="'+v+'" step="1" aria-label="'+id.replace("dc-","")+'">';
const mountOpts=[[0,"Yaya kahraman · 7"],[1,"Koşu Atı · 14"],[2,"Soylu At · 17"],[3,"Savaş Atı · 20"]];
const bootsOpts=[[0,"Yok"],[1,"Paralı Asker Pabucu (+%25)"],[2,"Asker Pabucu (+%50)"],[3,"Lider Pabucu (+%75)"],[4,"Küçük Topuzlu Çizme (+3)"],[5,"Topuzlu Çizme (+4)"],[6,"Büyük Topuzlu Çizme (+5)"]];
const leftOpts=[[0,"Yok"],[1,"Küçük Flama (+%30)"],[2,"Flama (+%40)"],[3,"Büyük Flama (+%50)"],[4,"Küçük Sancak (+%15)"],[5,"Sancak (+%20)"],[6,"Büyük Sancak (+%25)"],[7,"Küçük Harita (+%30)"],[8,"Harita (+%40)"],[9,"Büyük Harita (+%50)"]];
let chosen="romans-2",last=null,anchor="send";
root.innerHTML='<section class="dc-panel"><div class="dc-coords"><div><label>Çıkış koordinatı (X | Y)</label><div class="dc-pair">'+num("dc-x1",0)+num("dc-y1",0)+'</div></div><button type="button" id="dc-swap" title="Koordinatları değiştir">⇄</button><div><label>Hedef koordinatı (X | Y)</label><div class="dc-pair">'+num("dc-x2",3)+num("dc-y2",4)+'</div></div><div class="dc-distance"><small>Mesafe</small><strong id="dc-distance">—</strong><small id="dc-wrap-note"></small></div></div><div class="dc-map-options">'+select("dc-server","Sunucu",[[1,"T4.6 1x"],[2,"T4.6 2x"],[3,"T4.6 3x"],[5,"T4.6 5x"],[10,"T4.6 10x"]])+select("dc-radius","Harita boyutu",[[200,"±200 · 401×401"],[250,"±250 · 501×501"],[400,"±400 · 801×801"]])+'<label class="dc-check"><input type="checkbox" id="dc-wrap" checked> Harita kenarından geçiş</label></div><div id="dc-error" role="alert" hidden></div></section>'+
 '<div class="dc-layout"><section class="dc-panel"><h2>En yavaş birimi seç</h2><p class="dc-note">Ordudaki en yavaş askeri seç; hızlar 1x temel değerleridir.</p><div class="dc-unit-scroll"><table class="dc-units"><tbody>'+tribes.map(t=>'<tr><th scope="row">'+esc(t.name)+'</th>'+t.units.map(u=>'<td><button type="button" class="dc-unit" data-unit="'+u.id+'" title="'+esc(u.name+' · '+u.v+' tarla/sa')+'" aria-label="'+esc(t.name+' '+u.name+' '+u.v)+'" aria-pressed="false"><img src="/portal/assets/troop-icons-v2/'+u.id+'.webp" alt="" width="24" height="24"><small>'+u.v+'</small></button></td>').join("")+'</tr>').join("")+'</tbody></table></div><div class="dc-choice"><div id="dc-selected"></div><label>Hız kaynağı<select id="dc-mode">'+opts([["unit","Asker seçimi"],["manual","Manuel hız"],["hero","Yalnız kahraman"]])+'</select></label><label id="dc-manual-label">Temel hız (1x)<input id="dc-manual" type="number" min="0.01" max="1000" step="0.01" value="7"></label></div></section>'+
 '<section class="dc-panel"><h2>Hız ve bonuslar</h2><div class="dc-settings"><label for="dc-arena">'+icon("speed")+'Turnuva Yeri</label><div class="dc-range"><input type="range" id="dc-arena" min="0" max="20" value="0"><output id="dc-arena-out">0</output></div>'+
 select("dc-artefact","Hızlı ordu tılsımı",[[1,"Yok"],[1.5,"Büyük · 1,5×"],[2,"Küçük / Eşsiz · 2×"],[3,"Özel / Aptal · 3×"],[1/1.5,"Aptal · 1/1,5×"],[.5,"Aptal · 1/2×"],[1/3,"Aptal · 1/3×"]],icon("titan-artifact"))+
 '<label for="dc-hero">Kahraman eşlik ediyor</label><input type="checkbox" id="dc-hero">'+
 select("dc-tribe","Kahramanın kabilesi",tribes.map(t=>[t.id,t.name]))+
 select("dc-mount","Binek",mountOpts)+
 '<label for="dc-cavalry">Tamamen atlı Hun ordusu</label><input type="checkbox" id="dc-cavalry">'+
 select("dc-boots","Çizmeler",bootsOpts,icon("speed"))+
 select("dc-left","Sol el eşyası",leftOpts)+
 select("dc-relation","Hedef köy", [["other","Diğer / düşman"],["own","Kendi köyüm"],["ally","Birlik / konfederasyon"]])+
 '</div><p class="dc-note" id="dc-bonus-note"></p></section></div>'+
 '<section class="dc-panel dc-results"><div class="dc-summary" aria-live="polite"><div><small>Gidiş süresi</small><strong id="dc-out">—</strong></div><div><small>Dönüş süresi</small><strong id="dc-back">—</strong></div><div><small>Gidiş + dönüş</small><strong id="dc-total">—</strong></div></div><div class="dc-timing"><label>Gönderim zamanı<input id="dc-send" type="datetime-local" step="1"></label><button type="button" id="dc-now">Şimdi</button><label>Varış zamanı<input id="dc-arrive" type="datetime-local" step="1"></label><div><small>Köye dönüş</small><strong id="dc-home">—</strong></div></div><p class="dc-note">Gönderim veya varış tarihini değiştirerek diğerini hesapla. Saatleri oyun içindeki saat dilimine göre gir. Gidiş/dönüş anında aynı bonusların geçerli olduğu varsayılır.</p><div class="dc-buttons"><button type="button" id="dc-copy">Sonucu kopyala</button><button type="button" id="dc-reset">Sıfırla</button><span id="dc-copy-status" role="status"></span></div><details class="dc-breakdown"><summary>Hesaplama ayrıntıları</summary><div id="dc-breakdown"></div></details></section>'+
 '<section class="dc-panel dc-help"><h2>Hesaplama kuralları</h2><p>Standart T4.6 Legends kara hareketi. Mesafe, her eksende en kısa geçişten Pisagor yöntemiyle hesaplanır. Harita kenarları kapalı özel dünyalarda kenar geçişini kapat. 1x / 2x / 3x / 5x / 10x asker hareket katsayıları sırasıyla 1 / 2 / 2 / 2 / 4.</p><p>Turnuva Yeri her seviyede ilk 20 tarladan sonraki hız çarpanına 0,20 ekler. Ordu çizmeleri aynı çarpana 0,25 / 0,50 / 0,75 ekler. Tılsım ve geçerli sol el bonusu tüm mesafede çarpan olarak uygulanır. Harita yalnız dönüşü hızlandırır. Mahmuz yalnız atlı kahramanın kendi hızını etkiler; ordunun en yavaş birimi sınır koyar. Atlı Galya kahramanı +5, uygun atlı Hun ordusu +3 temel hız alır.</p><p>Son süre en yakın saniyeye yuvarlanır. Oyun içindeki kesin varış önizlemesi esas alınmalıdır. Gemi hareketi, özel eşya nadirliği ve geçici özel sunucu kuralları kapsam dışıdır.</p><p><a href="https://support.travian.com/en/articles/71-troops-speed-increase-and-tournament-square" target="_blank" rel="noopener">Hız ve Turnuva Yeri</a> · <a href="https://support.travian.com/en/articles/20-game-versions-and-speed" target="_blank" rel="noopener">Sunucu hızları</a> · <a href="https://support.travian.com/en/articles/215-guide-the-map-coordinates-distance-and-navigation" target="_blank" rel="noopener">Harita</a> · <a href="https://support.travian.com/en/articles/89-hero-item-overview-and-mount-details" target="_blank" rel="noopener">Atlar</a> · <a href="https://support.travian.com/en/articles/92-hero-left-hand-items" target="_blank" rel="noopener">Sol el</a> · <a href="https://support.travian.com/en/articles/93-hero-armour-items" target="_blank" rel="noopener">Çizmeler</a> · <a href="https://support.travian.com/en/articles/45-hero-overview" target="_blank" rel="noopener">Kabile avantajları</a></p></section>';
const $=id=>document.getElementById("dc-"+id),v=id=>$(id).value,n=id=>Number(v(id)),checked=id=>$(id).checked;
const timeNow=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19)};
function config(){
 const coord=id=>{if(v(id).trim()==="")throw Error("Dört koordinatı da gir.");return n(id)};
 const mode=v("mode"),u=lookup(chosen),hero=mode==="hero"||checked("hero");
 return {from:[coord("x1"),coord("y1")],to:[coord("x2"),coord("y2")],radius:n("radius"),wrap:checked("wrap"),server:n("server"),mode,unitSpeed:mode==="manual"?(v("manual").trim()===""?0:n("manual")):u.v,hero,tribe:v("tribe"),mount:n("mount"),cavalryOnly:checked("cavalry")&&(mode!=="unit"||u.type==="cavalry"||["romans-3","gauls-2","egyptians-3","huns-2"].includes(u.id)),arena:n("arena"),artefact:n("artefact"),boots:n("boots"),left:n("left"),relation:v("relation")};
}
function refreshTime(){
 if(!last)return;
 const chosenTime=$(anchor==="send"?"send":"arrive"),sec=api.parseWall(chosenTime.value);
 if(!Number.isFinite(sec)){$("home").textContent="—";return}
 const send=anchor==="send"?sec:sec-last.out,arrive=send+last.out;
 $(anchor==="send"?"arrive":"send").value=api.wall(anchor==="send"?arrive:send);
 $("home").textContent=api.wall(arrive+last.back).replace("T"," ");
}
function render(){
 const u=lookup(chosen),mode=v("mode"),hero=mode==="hero"||checked("hero"),mounted=hero&&n("mount")>0;
 $("hero").disabled=mode==="hero";$("manual").disabled=mode!=="manual";
 $("manual-label").hidden=mode!=="manual";
 ["tribe","mount","boots","left"].forEach(id=>$(id).disabled=!hero);
 $("relation").disabled=!hero||n("left")<1||n("left")>6;
 $("cavalry").disabled=!mounted||v("tribe")!=="huns"||mode==="hero";
 root.querySelectorAll("[data-unit]").forEach(b=>b.setAttribute("aria-pressed",String(mode==="unit"&&b.dataset.unit===chosen)));
 $("selected").textContent=mode==="unit"?tribes.find(t=>t.id===u.tribe).name+" · "+u.name+" · "+u.v+" tarla/sa":mode==="manual"?"Manuel temel hız":"Yalnız kahraman";
 $("arena-out").textContent=n("arena")+" (+"+n("arena")*20+"%)";
 ["x1","y1","x2","y2"].forEach(id=>{$(id).min=-n("radius");$(id).max=n("radius")});
 try{
  const o=config(),r=api.calculate(o);last=r;
  $("error").hidden=true;$("distance").textContent=fmt(r.d)+" tarla";$("wrap-note").textContent=r.wrapped?"Kenar geçişi kullanıldı":"Doğrudan rota";
  $("out").textContent=api.duration(r.out);$("back").textContent=api.duration(r.back);$("total").textContent=api.duration(r.out+r.back);
  const notes=[];
  if(!hero)notes.push("Kahraman yok: eşya bonusları uygulanmaz.");
  if(hero&&o.boots>=4&&!mounted)notes.push("Mahmuz için at gerekli.");
  if(hero&&o.left>=1&&o.left<=3&&o.relation!=="own")notes.push("Flama yalnız kendi köylerine geçerlidir.");
  if(hero&&o.left>=4&&o.left<=6&&o.relation!=="ally")notes.push("Sancak için birlik / konfederasyon hedefi seç.");
  if(r.d<=20&&(o.arena||r.longBoot))notes.push("Mesafe 20 tarla veya daha az: uzun mesafe bonusu yok.");
  if(r.map)notes.push("Harita yalnız dönüşe uygulanır.");
  if(checked("cavalry")&&mounted&&o.tribe==="huns"&&mode==="unit"&&!o.cavalryOnly)notes.push("Seçili birim atlı değil: Hun bonusu uygulanmaz.");
  $("bonus-note").textContent=notes.join(" ")||"Seçilen bonuslar hesaplamaya dahil.";
  $("breakdown").innerHTML='<table><tbody>'+[["X / Y mesafesi",r.dx+" / "+r.dy],["Sunucu hareket katsayısı",fmt(r.mult)+"×"],["En yavaş birim hızı (sunucu ve kabile dahil)",fmt(r.base)+" tarla/sa"],["İlk "+fmt(r.first)+" tarla",fmt(r.shortSpeed)+" tarla/sa"],["Kalan "+fmt(r.rest)+" tarla",fmt(r.longSpeed)+" tarla/sa"],["Uzun mesafe çarpanı",fmt(r.longFactor)+"×"],["Dönüş haritası çarpanı",fmt(1+r.map)+"×"]].map(([k,x])=>'<tr><th>'+esc(k)+'</th><td>'+esc(x)+'</td></tr>').join("")+'</tbody></table>';
  refreshTime();
 }catch(e){last=null;$("error").hidden=false;$("error").textContent=e.message;["distance","wrap-note","out","back","total","home","breakdown","bonus-note"].forEach(id=>$(id).textContent="—")}
}
function reset(){
 chosen="romans-2";anchor="send";
 for(const [id,val] of Object.entries({x1:0,y1:0,x2:3,y2:4,server:1,radius:200,mode:"unit",manual:7,arena:0,artefact:1,tribe:"romans",mount:0,boots:0,left:0,relation:"other"}))$(id).value=String(val);
 $("wrap").checked=true;$("hero").checked=false;$("cavalry").checked=false;$("send").value=timeNow();$("copy-status").textContent="";render();
}
root.addEventListener("click",e=>{
 const button=e.target.closest("[data-unit]");if(button){chosen=button.dataset.unit;$("mode").value="unit";$("tribe").value=lookup(chosen).tribe;render()}
});
root.addEventListener("input",e=>{if(!e.target.id.startsWith("dc-"))return;const id=e.target.id.slice(3);if(id==="send"||id==="arrive"){anchor=id;refreshTime()}else render()});
$("swap").addEventListener("click",()=>{for(const axis of ["x","y"]){const a=$(axis+"1"),b=$(axis+"2");[a.value,b.value]=[b.value,a.value]}render()});
$("now").addEventListener("click",()=>{anchor="send";$("send").value=timeNow();refreshTime()});
$("reset").addEventListener("click",reset);
$("copy").addEventListener("click",async()=>{if(!last)return;try{await navigator.clipboard.writeText("AhirTools Mesafe Hesaplayıcı\n"+v("x1")+"|"+v("y1")+" → "+v("x2")+"|"+v("y2")+"\nMesafe: "+fmt(last.d)+" tarla\nGidiş: "+api.duration(last.out)+"\nGönderim: "+v("send").replace("T"," ")+"\nVarış: "+v("arrive").replace("T"," ")+"\nDönüş: "+$("home").textContent);$("copy-status").textContent="Kopyalandı"}catch{$("copy-status").textContent="Kopyalama izni yok."}});
reset();
})();
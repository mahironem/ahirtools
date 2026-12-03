(function(){"use strict";
const root=document.getElementById("lock-calculator");if(!root)return;
const api=window.AHIR_TROOP_LOCK,travel=window.AHIR_DISTANCE;
const tribes=window.AHIR_TROOPS.tribes.filter(t=>t.playable);
const fmt=(n,d=3)=>n.toLocaleString("tr-TR",{maximumFractionDigits:d});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById("lk-"+id),v=id=>$(id).value,n=id=>Number(v(id)),ck=id=>$(id).checked;
const date=t=>travel.wall(t).replace("T"," ");
const now=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19)};
const options=a=>a.map(([val,label])=>'<option value="'+esc(val)+'">'+esc(label)+'</option>').join("");
const select=(id,a)=>'<select id="lk-'+id+'">'+options(a)+'</select>';
const num=(id,min,max,step=1)=>'<input type="number" id="lk-'+id+'" min="'+min+'" max="'+max+'" step="'+step+'">';
const field=(name,control)=>'<label class="lk-field"><span>'+name+'</span>'+control+'</label>';
const checkbox=(id,label)=>'<label class="lk-check"><input type="checkbox" id="lk-'+id+'">'+label+'</label>';
const ico=k=>'<img class="lk-icon" src="/portal/assets/metric-icons/'+k+'-v1.webp" alt="">';
const coords=p=>'<div class="lk-pair">'+field("X",num(p+"x",-200,200))+field("Y",num(p+"y",-200,200))+'</div>';
const artifact=[[1,"Yok"],[1.5,"Büyük 1,5x (3/4)"],[2,"Küçük / Eşsiz 2x (1/2)"],[3,"Özel 3x"],[1/1.5,"Negatif 1,5x"],[.5,"Negatif 2x"],[1/3,"Negatif 3x"]];
const maps=[[0,"Yok"],[7,"Küçük Harita (+%30)"],[8,"Harita (+%40)"],[9,"Büyük Harita (+%50)"]];
const army=(p,enemy)=>'<div class="lk-army">'+field("Kabile",select(p+"tribe",tribes.map(t=>[t.id,t.name])))+field(enemy?"Dönüşteki en yavaş asker":"En yavaş asker",'<div class="lk-unit-select"><span id="lk-'+p+'icon"></span>'+select(p+"unit",[])+'</div>')+'<div id="lk-'+p+'manualwrap" hidden>'+field("Temel hız (1x)",num(p+"manual",.01,1000,.01))+'</div>'+field(ico("speed")+"Turnuva Yeri",num(p+"arena",0,20))+field(ico("titan-artifact")+"Hızlı ordu tılsımı",select(p+"artifact",artifact))+checkbox(p+"hero","Kahraman eşlik ediyor")+'<div class="lk-hero" id="lk-'+p+'herobox" hidden>'+field("Binek",select(p+"mount",[[0,"Yaya · 7"],[1,"Koşu Atı · 14"],[2,"Soylu At · 17"],[3,"Savaş Atı · 20"]]))+field("Çizmeler",select(p+"boots",[[0,"Yok"],[1,"Pabuç (+%25)"],[2,"Pabuç (+%50)"],[3,"Pabuç (+%75)"],[4,"Mahmuz (+3)"],[5,"Mahmuz (+4)"],[6,"Mahmuz (+5)"]]))+(enemy?field("Dönüş haritası",select(p+"left",maps)):"")+'<div id="lk-'+p+'hunbox" hidden>'+checkbox(p+"hun","Tamamen atlı Hun ordusu")+'</div></div><small id="lk-'+p+'speedinfo" class="lk-speedinfo"></small></div>';
root.innerHTML='<section class="lk-panel"><div class="lk-top">'+field("Sunucu",select("server",[1,2,3,5,10].map(x=>[x,"T4.6 "+x+"x"])))+field("Harita boyutu",select("radius",[[200,"401 × 401"],[250,"501 × 501"],[400,"801 × 801"]]))+field("Dönüşten sonra",select("offset",Array.from({length:10},(_,i)=>[i,i===0?"Aynı saniye (+0)":"+"+i+" saniye"])))+'<button type="button" id="lk-example">Örnek</button><button type="button" id="lk-reset">Sıfırla</button></div><div class="lk-columns"><section class="lk-card"><h3><span class="lk-dot enemy">1</span> Saldıran köy</h3>'+coords("a")+army("e",true)+'</section><section class="lk-card lk-defender"><h3><span class="lk-dot">2</span> Savunan köy</h3>'+coords("d")+field("Zaman girişi",select("time-mode",[["absolute","Saldırı varış saati"],["relative","Saldırıya kalan süre"]]))+'<div id="lk-absolute">'+field("Saldırı varış zamanı",'<input type="datetime-local" id="lk-attack" step="1">')+'</div><div id="lk-relative" hidden>'+field("Kalan süre (sa:dk:sn)",'<input id="lk-countdown" value="0:20:00" placeholder="0:20:00" autocomplete="off">')+'<small id="lk-countdown-live"></small></div><button type="button" id="lk-same">Savunan köyden kilit at</button><div class="lk-leg"><small>Rakibin dönüş mesafesi</small><strong id="lk-dist1">—</strong><small>Rakibin dönüş süresi</small><strong id="lk-back">—</strong></div></section><section class="lk-card"><h3><span class="lk-dot own">3</span> Kilit atan köy</h3>'+coords("l")+army("k",false)+'<div class="lk-leg lk-ownleg"><small>Kilit mesafesi / süresi</small><strong id="lk-leg2">—</strong></div></section></div><div id="lk-error" role="alert"></div><section class="lk-results" aria-live="polite"><div><small>Rakibin köye dönüşü</small><strong id="lk-home">—</strong></div><div class="lk-send"><small>Kilit gönderim zamanı</small><strong id="lk-send">—</strong></div><div><small>Kilit varış zamanı</small><strong id="lk-hit">—</strong></div></section><div class="lk-bottom">'+'<span id="lk-clock" class="lk-note"></span><span id="lk-remaining" role="status"></span><button type="button" id="lk-copy">Sonucu kopyala</button><span id="lk-status" role="status"></span></div><p id="lk-warning" class="lk-note"></p><details id="lk-scenarios" hidden><summary>Harita ihtimallerine göre alternatif kilit saatleri</summary><div class="lk-scroll"><table><thead><tr><th>Harita</th><th>Dönüş süresi</th><th>Rakip dönüşü</th><th>Kilit gönderimi</th></tr></thead><tbody id="lk-alternatives"></tbody></table></div></details><details><summary>Hesaplama kuralları</summary><p>Standart T4.6 kara hareketi; 20 birimden sonra Turnuva Yeri ve pabuç bonusu, tüm mesafede tılsım ve dönüşte harita uygulanır. Rakibin dönüşte hayatta kalan en yavaş askeri ve kahraman durumu seçilmelidir; tüm askerler ölürse kilit hedefi kalmaz. Hız bonuslarının seçilen yolculuk boyunca geçerli olduğu varsayılır. Aynı saniyedeki işlem sırası garanti değildir. +1 saniye, dönüşten sonra varışı hedefler; Altın Kulüp kaçışının 10 saniyelik kuralı bir garanti değildir. Varış saati modunda cihaz saati oyun saatiyle aynı olmalı. Farklıysa kalan süre modunu kullan; gösterilen mutlak saatler cihaz saatine göredir. Kahramanın bineği yalnız kendi temel hızını değiştirir; ordu en yavaş birime göre hareket eder. Deniz hareketleri ve özel eşya nadirlikleri modellenmez. Araç yalnızca hesaplar; oyuna asker göndermez.</p><p><a href="https://support.travian.com/en/articles/71-troops-speed-increase-and-tournament-square" target="_blank" rel="noopener">Hız kuralları</a> · <a href="https://support.travian.com/en/articles/74-event-order" target="_blank" rel="noopener">İşlem sırası</a> · <a href="https://support.travian.com/en/articles/15-troop-evasion" target="_blank" rel="noopener">Asker kaçışı</a></p></details></section>';
function unitOptions(p,selected){
 const t=tribes.find(t=>t.id===v(p+"tribe"));
 $(p+"unit").innerHTML=options([...t.units.map(u=>[u.id,u.name+" · "+u.v]),["manual","Manuel hız"],["hero","Yalnız kahraman"]]);
 $(p+"unit").value=selected&&[...t.units.map(u=>u.id),"manual","hero"].includes(selected)?selected:t.units[0].id;
}
function armyConfig(p){
 const t=tribes.find(t=>t.id===v(p+"tribe")),unit=t.units.find(u=>u.id===v(p+"unit")),mode=unit?"unit":v(p+"unit"),hero=mode==="hero"||ck(p+"hero"),mounted=hero&&n(p+"mount")>0;
 const isCavalry=unit&&(unit.type==="cavalry"||["romans-3","gauls-2","egyptians-3","huns-2"].includes(unit.id));
 const hunAllowed=mounted&&t.id==="huns"&&(mode==="manual"||isCavalry);
 $(p+"manualwrap").hidden=mode!=="manual";$(p+"herobox").hidden=!hero;$(p+"hero").disabled=mode==="hero";$(p+"hunbox").hidden=!hunAllowed;
 $(p+"icon").innerHTML=unit?'<img class="lk-troop" src="/portal/assets/troop-icons-v2/'+esc(unit.id)+'.webp" alt="">':"";
 return {mode,unitSpeed:unit?unit.v:mode==="manual"?n(p+"manual"):7,hero,tribe:t.id,mount:n(p+"mount"),boots:n(p+"boots"),left:p==="e"?n(p+"left"):0,cavalryOnly:hunAllowed&&ck(p+"hun"),arena:$(p+"arena").value===""?-1:n(p+"arena"),artefact:n(p+"artifact")};
}
let last=null,relativeArrival=null;
function clock(){return api.parseTime(now())}
function updateFeasibility(){
 const current=clock();$("clock").textContent="Cihaz saati: "+date(current).slice(-8);
 if(!last)return;
 const remaining=last.send-current;
 $("remaining").textContent=remaining<0?"Kilit imkânsız · "+travel.duration(-remaining)+" geç kaldın.":remaining===0?"Kilit şimdi gönderilmeli!":"Kilit mümkün · Gönderime "+travel.duration(remaining);
 $("remaining").className=remaining<0?"lk-impossible":"lk-possible";$("send").className=remaining<0?"lk-late":"";
 $("countdown-live").textContent=v("time-mode")==="relative"?"Canlı kalan: "+travel.duration(Math.max(0,last.attack-current)):"";
}
function speedInfo(p,settings,r){
 const t=tribes.find(t=>t.id===settings.tribe),unit=t.units.find(u=>u.id===v(p+"unit"));
 const heroLimits=settings.hero&&settings.mode!=="hero"&&r.heroBase<settings.unitSpeed;
 $(p+"speedinfo").textContent="Temel ordu hızı: "+fmt(r.base/r.mult)+" birim/sa"+(heroLimits?" · Kahraman daha yavaş":settings.mode==="hero"?" · Yalnız kahraman":unit?" · "+unit.name:"")+(r.hun?" (+Hun bonusu)":"");
}
function render(){
 const enemy=armyConfig("e"),own=armyConfig("k"),radius=n("radius");
 for(const p of ["a","d","l"])for(const axis of ["x","y"]){$(p+axis).min=-radius;$(p+axis).max=radius;}
 const point=p=>["x","y"].map(a=>{if(v(p+a).trim()==="")throw Error("Üç köyün koordinatlarını tamamla.");return n(p+a)});
 try{
 const relative=v("time-mode")==="relative";$("absolute").hidden=relative;$("relative").hidden=!relative;
 const current=clock();
 if(relative&&relativeArrival===null)relativeArrival=current+api.parseDuration(v("countdown"));
 const r=api.calculate({attacker:point("a"),defender:point("d"),locker:point("l"),enemy,own,radius,server:n("server"),offset:n("offset"),attackAt:relative?travel.wall(relativeArrival):v("attack"),gameNow:travel.wall(current)});last=r;
 speedInfo("e",enemy,r.enemy);speedInfo("k",own,r.own);
 $("error").textContent="";$("dist1").textContent=fmt(r.enemy.d)+" birim";$("back").textContent=travel.duration(r.back);$("leg2").textContent=fmt(r.own.d)+" birim · "+travel.duration(r.out);
 for(const k of ["home","send","hit"])$(k).textContent=date(r[k]);
 updateFeasibility();
 $("warning").textContent=(n("offset")===0?"Aynı saniye: dönüşün önce işleneceği garanti değildir. ":"+"+n("offset")+" sn: dönüşten sonra varış hedefleniyor. ")+(r.send<r.attack?"Kilit saldırısı, rakibin ilk saldırısı varmadan önce gönderilmeli. ":"")+(v("time-mode")==="absolute"?" Cihaz ve oyun saati farklıysa kalan süre modunu kullan.":" Saatler cihaz saatine göre gösterilir.");
 $("scenarios").hidden=!r.scenarios.length;$("alternatives").innerHTML=r.scenarios.map(x=>'<tr'+(x.left===enemy.left?' class="lk-current"':'')+'><td>'+maps.find(m=>m[0]===x.left)[1]+'</td><td>'+travel.duration(x.back)+'</td><td>'+date(x.home)+'</td><td>'+date(x.send)+'</td></tr>').join("");
 }catch(e){last=null;$("error").textContent=e.message;for(const k of ["dist1","back","leg2","home","send","hit"])$(k).textContent="—";$("remaining").textContent="";$("remaining").className="";$("send").className="";$("countdown-live").textContent="";$("espeedinfo").textContent="";$("kspeedinfo").textContent="";$("warning").textContent="";$("scenarios").hidden=true;$("alternatives").innerHTML=""}
}
function reset(example=false){
 relativeArrival=null;
 for(const [k,val] of Object.entries({server:1,radius:200,offset:1,ax:example?0:"",ay:example?0:"",dx:example?7:"",dy:example?0:"",lx:example?7:"",ly:example?0:"",attack:travel.wall(clock()+(example?1200:0)),"time-mode":"absolute",countdown:"0:20:00"}))$(k).value=String(val);
 for(const p of ["e","k"]){$(p+"tribe").value=p==="e"?"teutons":"gauls";unitOptions(p,p==="e"?"teutons-0":"gauls-3");for(const [k,val] of Object.entries({manual:7,arena:0,artifact:1,mount:1,boots:0}))$(p+k).value=String(val);$(p+"hero").checked=false;$(p+"hun").checked=false;}
 $("eleft").value="0";$("status").textContent="";render();
}
root.addEventListener("input",e=>{if(!e.target.id.startsWith("lk-"))return;const id=e.target.id.slice(3);
 if(["etribe","ktribe"].includes(id))unitOptions(id[0]);
 if(id==="countdown"||id==="time-mode"){relativeArrival=null;if(id==="time-mode"&&v("time-mode")==="absolute"&&last)$("attack").value=travel.wall(last.attack);}
 render()});
$("same").addEventListener("click",()=>{for(const axis of ["x","y"])$("l"+axis).value=v("d"+axis);render()});

$("reset").addEventListener("click",()=>reset());$("example").addEventListener("click",()=>reset(true));
$("copy").addEventListener("click",async()=>{if(!last)return;try{await navigator.clipboard.writeText("AhirTools · Asker Kitleme\nSaldıran: "+v("ax")+"|"+v("ay")+"\nSavunan: "+v("dx")+"|"+v("dy")+"\nKilit atan: "+v("lx")+"|"+v("ly")+"\nRakip dönüşü: "+date(last.home)+"\nKilit gönderimi: "+date(last.send)+"\nKilit varışı: "+date(last.hit)+" (+"+v("offset")+" sn)");$("status").textContent="Kopyalandı."}catch{$("status").textContent="Kopyalama izni yok."}});
reset();
setInterval(updateFeasibility,1000);
})();
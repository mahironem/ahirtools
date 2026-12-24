(function(root){
'use strict';
const hour=3600000,week=168*hour,epoch=Date.UTC(1970,0,5);
const start=t=>epoch+Math.floor((t-epoch)/week)*week;
const local=(t,z)=>new Date(t+z*60000).toISOString().slice(0,16);
const amount=s=>/^-?(?:\d{1,12}|\d{1,3}(?:\.\d{3}){1,3})$/.test(s.trim())?Number(s.trim().replaceAll('.','')):NaN;
// Calendar weeks follow local wall time across daylight saving changes.
function weekStart(t,minute,shift=0){
  const d=new Date(t);
  d.setDate(d.getDate()-(d.getDay()+6)%7+Math.floor(minute/1440));
  d.setHours(Math.floor(minute/60)%24,minute%60,0,0);
  d.setDate(d.getDate()+7*(shift-(+d>t?1:0)));
  return +d;
}
function series(rows,weekly){
  if(!weekly)return rows.filter(r=>r.rate!=null);
  const groups=new Map();
  for(const r of rows){
    if(r.avg==null)continue;
    groups.set(r.base,{...r,rate:r.avg,hours:(r.time-r.base)/hour,count:(groups.get(r.base)?.count||0)+1});
  }
  return [...groups.values()];
}
function analyze(rows,boundary=start){
  let prev;
  return [...rows].sort((a,b)=>a.time-b.time).map(row=>{
    const base=boundary(row.time);
    if(!prev||prev.time<base)prev={time:base,total:0};
    const hours=(row.time-prev.time)/hour,delta=row.total-prev.total;
    const rate=hours?delta/hours:null,avg=row.time===base?null:row.total*hour/(row.time-base);
    prev=row;
    return {...row,base,hours,delta,rate,avg};
  });
}
function mount(node){
  const $=id=>node.querySelector('#hr-'+id);
  const num=n=>n==null?'—':Math.round(n).toLocaleString('tr-TR');
  const span=h=>Math.floor(Math.round(h*60)/60)+' sa '+Math.round(h*60)%60+' dk';
  let minute=0,saving=false;
  const boundary=t=>weekStart(t,minute);
  const stamp=t=>local(t,-new Date(t).getTimezoneOffset());
  const date=t=>stamp(t).slice(0,10).split('-').reverse().join('.');
  const clock=t=>stamp(t).slice(11);
  const days=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
  node.innerHTML=`<section class="hr">
    <form class="hr-head" id="hr-reset">
      <span id="hr-week"></span>
      <fieldset id="hr-controls" disabled>
        <label>Yağma hangi gün sıfırlanıyor? <select id="hr-day"></select></label>
        <input type="time" aria-label="Sıfırlama saati" id="hr-clock" value="00:00" required>
        <button class="button subtle" id="hr-apply">Kaydet</button>
      </fieldset>
      <small role="status" id="hr-result"></small>
    </form>
    <div id="hr-warning" hidden></div>
    <div class="hr-stats" id="hr-stats"></div>
    <form id="hr-form" class="hr-box">
      <label>Haftalık toplam yağma<input id="hr-total" inputmode="numeric" placeholder="Örn. 61.530.797" required maxlength="16" autocomplete="off"></label>
      <label>Ölçüm zamanı<input id="hr-time" type="datetime-local" min="2000-01-01T00:00" required></label>
      <button class="button subtle" type="button" id="hr-now">Şimdi</button>
      <button class="button primary" disabled id="hr-save">Ölçümü kaydet</button>
      <button class="button subtle" type="button" id="hr-cancel" hidden>Vazgeç</button>
      <div id="hr-preview" aria-live="polite"></div>
      <div role="status" id="hr-note">Hesap ve oyun dünyası kontrol ediliyor…</div>
    </form>
    <section class="hr-box">
      <div class="hr-head"><h2>Saatlik yağma gelişimi</h2>
      <div class="hr-options"><select aria-label="Grafik görünümü" id="hr-mode"><option value="auto">Otomatik</option><option value="weekly">Haftalık</option><option value="raw">Ölçüm bazlı</option></select>
      <select aria-label="Grafik dönemi" id="hr-range"><option value="1">Bu hafta</option><option value="4">Son 4 hafta</option><option value="8" selected>Son 8 hafta</option><option value="12">Son 12 hafta</option><option value="0">Tüm zamanlar</option></select></div></div>
      <div id="hr-chart"></div>
    </section>
    <section class="hr-box">
      <div class="hr-head"><h2>Ölçüm geçmişi</h2><select aria-label="Geçmiş haftası" id="hr-filter"></select></div>
      <div id="hr-history"></div>
    </section>
  </section>`;
  const time=$('time'),total=$('total'),save=$('save'),note=$('note'),filter=$('filter');
  let rows=[],scope,client,world,user,editing=null,live=true,loaded=false,busy=false,base=boundary(Date.now()),generation=0;
  for(let i=0;i<7;i++)$('day').add(new Option(days[(i+1)%7],i));
  function setMinute(value){
    minute=value;
    $('day').value=Math.floor(value/1440);
    $('clock').value=new Date(value*60000).toISOString().slice(11,16);
  }
  const now=()=>Math.floor(Date.now()/60000)*60000;
  const instant=()=>Date.parse(time.value);
  function reset(){
    editing=null;live=true;time.value=stamp(now());total.value='';
    $('cancel').hidden=true;save.textContent='Ölçümü kaydet';preview();
  }
  function preview(){
    const t=instant(),v=amount(total.value),out=$('preview');
    save.disabled=true;
    if(!total.value){out.textContent='';return;}
    if(!Number.isFinite(v)){out.textContent='Tam sayı gir. Binlik ayırıcı olarak nokta kullanabilirsin.';return;}
    if(!time.validity.valid||!Number.isFinite(t)||t>now()){out.textContent='Geçerli bir geçmiş zaman veya şu anı seç.';return;}
    if(t===boundary(t)&&v!==0){out.textContent='Hafta başlangıcındaki toplam sıfır olmalı.';return;}
    if(!loaded){out.textContent='';return;}
    if(rows.some(r=>r.id!==editing&&r.time===t)){out.textContent='Bu dakikada kayıt var. Geçmişten düzenleyebilirsin.';return;}
    const sample=analyze([...rows.filter(r=>r.id!==editing),{time:t,total:v}],boundary).find(r=>r.time===t);
    out.textContent=sample.hours?`${span(sample.hours)} içinde ${num(sample.delta)} yağma · Saatlik ${num(sample.rate)} · Hafta ortalaması ${num(sample.avg)} / sa`:'Hafta başlangıcı · 0';
    save.disabled=busy;
    return sample;
  }
  let resizeLabels;
  new ResizeObserver(()=>resizeLabels?.()).observe($('chart'));
  function chart(){
    resizeLabels=null;
    const range=+$('range').value,mode=$('mode').value,target=$('chart');
    const from=range?weekStart(Date.now(),minute,1-range):-Infinity;
    const data=rows.filter(r=>r.base>=from);
    const weekly=mode==='weekly'||(mode==='auto'&&range!==1);
    const points=series(data,weekly);
    if(!points.length){target.innerHTML='<p>Seçilen dönemde ölçüm yok.</p>';return;}
    const key=r=>weekly?r.base:r.time;
    const high=points.reduce((a,r)=>a.rate>=r.rate?a:r);
    const low=points.reduce((a,r)=>a.rate<=r.rate?a:r);
    const rough=(Math.max(0,high.rate)-Math.min(0,low.rate))/4||1;
    const unit=10**Math.floor(Math.log10(rough));
    const step=Math.max(1,[1,2,2.5,5,10].find(n=>n*unit>=rough)*unit);
    const min=Math.min(0,Math.floor(low.rate/step))*step;
    const max=Math.max(min===0?1:0,Math.ceil(high.rate/step))*step;
    const y=v=>100*(v-min)/(max-min);
    const weeklyLabel=weekly?'Haftalık ortalama':'Ölçüm aralığı';
    const describe=r=>weekly?date(r.base)+' haftası':date(r.time)+' '+clock(r.time);
    const last=points.at(-1);
    const caption=weekly?'Her hafta için son toplam, sıfırlamadan son ölçüme kadar geçen saate bölünür. Kayıtsız haftalar boş bırakılır.':
      'Her sütun, aynı haftadaki iki ölçüm arasındaki saatlik yağmayı gösterir. İlk aralık sıfırlamadan başlar.';
    const slots=weekly?1+Math.round((last.base-points[0].base)/week):points.length;
    const position=(r,i)=>weekly?Math.round((r.base-points[0].base)/week):i;
    const label=r=>date(key(r)).slice(0,5);
    const ticks=[];
    for(let k=Math.round(min/step);k<=Math.round(max/step);k++){
      ticks.push(`<div class="hr-gridline" style="bottom:${y(k*step)}%"><span>${num(k*step)}</span></div>`);
    }
    target.innerHTML=`<div class="hr-caption"><b>${weeklyLabel} · ${points.length} ${weekly?'hafta':'ölçüm'}</b><span>En yüksek · ${describe(high)} · <b>${num(high.rate)} / sa</b></span></div>
      <p>${caption}</p>
      <div class="hr-plot">${ticks.join('')}
        <div class="hr-bars" role="group" aria-label="${weeklyLabel}">${points.map((r,i)=>`<button type="button" data-index="${i}" style="left:${100*position(r,i)/slots}%;width:${100/slots}%" aria-label="${describe(r)} · ${num(r.rate)} / sa">
          <i style="bottom:${y(Math.min(0,r.rate))}%;height:${Math.abs(r.rate)*100/(max-min)}%;background:${r.rate<0?'#ec6679':'var(--accent)'}"></i></button>`).join('')}</div>
        <div class="hr-dates" aria-hidden="true"></div>
      </div>
      <div class="hr-readout"><button type="button" aria-label="Önceki değer">‹</button><div id="hr-detail" aria-live="polite"></div><button type="button" aria-label="Sonraki değer">›</button></div>`;
    const bars=target.querySelector('.hr-bars'),buttons=bars.children;
    const [back,forward]=target.querySelectorAll('.hr-readout button');
    let index=-1;
    function show(i){
      if(i===index||!buttons[i])return;
      buttons[index]?.removeAttribute('aria-pressed');
      index=i;
      buttons[i].setAttribute('aria-pressed','true');
      const r=points[i];
      back.disabled=!i;forward.disabled=i===points.length-1;
      $('detail').innerHTML=`<b>${describe(r)} · ${num(r.rate)} / sa</b><span>${weekly?r.count+' ölçüm · Son kayıt '+date(r.time)+' '+clock(r.time):num(r.delta)+' yağma'} · ${span(r.hours)}</span>`;
    }
    back.onclick=()=>show(index-1);forward.onclick=()=>show(index+1);
    for(const b of buttons)b.onfocus=b.onmouseenter=b.onclick=()=>show(+b.dataset.index);
    show(points.length-1);
    function labels(){
      const dates=target.querySelector('.hr-dates');
      const width=bars.clientWidth;
      const stride=Math.max(1,Math.ceil(slots*62/Math.max(1,width)));
      let previous='',lastX=-Infinity;
      dates.replaceChildren();
      points.forEach((r,i)=>{
        const x=position(r,i);
        const text=label(r);
        if(x-lastX<stride||previous===text)return;
        const tag=document.createElement('small');
        tag.textContent=text;tag.style.left='clamp(16px, '+100*(x+.5)/slots+'%, calc(100% - 16px))';
        dates.append(tag);previous=text;lastX=x;
      });
    }
    labels();
    resizeLabels=labels;
  }
  function history(){
    const list=rows.filter(r=>!filter.value||r.base===+filter.value).reverse();
    $('history').innerHTML=list.length?`<div class="hr-scroll"><table><thead><tr><th>Ölçüm</th><th>Haftalık toplam</th><th>Geçen süre</th><th>Fark</th><th>Saatlik yağma</th><th>Hafta ort. / sa</th><th>İşlem</th></tr></thead><tbody>`+list.map((r,i)=>
      (list[i-1]?.base!==r.base?`<tr class="hr-divider"><td colspan="7">Hafta başlangıcı · ${date(r.base)} ${clock(r.base)} · 0</td></tr>`:'')+
      `<tr><td>${date(r.time)} · ${clock(r.time)}</td><td>${num(r.total)}</td><td>${span(r.hours)}</td><td>${num(r.delta)}</td><td><b>${num(r.rate)}</b></td><td>${num(r.avg)}</td><td><button data-edit="${r.id}">Düzenle</button> <button data-delete="${r.id}">Sil</button></td></tr>`).join('')+'</tbody></table></div>':'<p>Bu dönemde kayıt yok.</p>';
  }
  function draw(){
    base=boundary(Date.now());
    const latest=rows.at(-1),r=latest?.base===base?latest:null;
    const weekday=days[new Date(base).getDay()];
    $('week').textContent=(world?world.name+' · ':'')+'Haftalık sıfırlama her '+weekday+' '+clock(base);
    const drops=rows.filter(r=>r.delta<0).length;
    $('warning').hidden=!drops;
    $('warning').textContent=drops?drops+' ölçümde haftalık toplam azalmış. Beklenmedik bir düşüşse sıfırlama gününü, saatini ve girilen toplamları kontrol et.':'';
    $('stats').innerHTML=[
      ['Bu haftaki yağma',loaded?num(r?.total??0):'—',r?date(r.time)+' · '+clock(r.time):date(base)+' · '+clock(base)],
      ['Son aralık / saat',num(r?.rate),r?span(r.hours)+' · '+num(r.delta)+' yağma':'Henüz ölçüm yok'],
      ['Hafta ortalaması / saat',num(r?.avg),r?'İlk '+span((r.time-base)/hour):'Hafta başından son ölçüme']
    ].map(([label,n,info])=>`<div class="hr-box">${label}<strong>${n}</strong><small>${info}</small></div>`).join('');
    const chosen=filter.value;
    filter.replaceChildren(new Option('Tüm haftalar',''));
    for(const w of new Set([base,...rows.map(r=>r.base).reverse()]))filter.add(new Option(w===base?'Bu hafta':date(w)+' haftası',w));
    filter.value=chosen;if(filter.selectedIndex<0)filter.value='';
    chart();history();preview();
  }
  const table=()=>client.from('saatlik_yagma');
  const decode=r=>({id:r.id,time:Date.parse(r.measured_at),total:Number(r.total)});
  const columns='id,measured_at,total';
  async function write(id,sample){
    if(busy||saving||!loaded)return;
    const token=generation;
    busy=$('controls').disabled=true;save.disabled=true;note.textContent='Kaydediliyor…';
    const form=$('form');
    form.inert=true;
    try{
      const values=sample&&{measured_at:new Date(sample.time).toISOString(),total:sample.total};
      const query=id?(values?table().update(values):table().delete()).eq('owner_id',user.id).eq('world_id',world.id).eq('id',id):
        table().insert({...values,owner_id:user.id,world_id:world.id});
      const {data,error}=await query.select(columns).single();
      if(token!==generation)return;
      if(error)throw error;
      rows=rows.filter(r=>r.id!==id);
      if(sample)rows.push(decode(data));
      rows=analyze(rows,boundary);
      if(sample||id===editing)reset();
      if(sample)filter.value='';
      note.textContent=sample?'Ölçüm kaydedildi.':'Ölçüm silindi.';
      draw();
    }catch(e){
      if(token===generation)note.textContent=e.code==='23505'?'Bu dakikada zaten kayıt var.':'İşlem tamamlanamadı. Sayfayı yenileyip tekrar dene.';
    }finally{
      if(token===generation){form.inert=busy=$('controls').disabled=false;preview();}
    }
  }
  $('form').onsubmit=e=>{e.preventDefault();const s=preview();if(s)write(editing,s);};
  $('cancel').onclick=reset;
  $('now').onclick=()=>{live=true;time.value=stamp(now());preview();};
  total.oninput=preview;
  time.oninput=()=>{live=false;preview();};
  time.onfocus=()=>{live=false;};
  $('reset').onsubmit=async e=>{
    e.preventDefault();
    if(!loaded||busy||saving)return;
    const value=+$('day').value*1440+$('clock').valueAsNumber/60000;
    const token=generation;
    saving=$('controls').disabled=$('form').inert=true;
    $('result').textContent='Kaydediliyor…';
    try{
      const {error}=await client.from('yagma_sifirlama').upsert({
        owner_id:user.id,world_id:world.id,week_minute:value
      },{onConflict:'owner_id,world_id'});
      if(token!==generation)return;
      if(error)throw error;
      setMinute(value);rows=analyze(rows,boundary);filter.value='';draw();
      $('result').textContent='Kaydedildi. Tüm ölçümler yeni haftalara göre hesaplandı.';
    }catch{
      if(token===generation)$('result').textContent='Ayar kaydedilemedi. Önceki saat geçerli.';
    }finally{
      if(token===generation)saving=$('controls').disabled=$('form').inert=false;
    }
  };
  $('reset').oninput=()=>$('result').textContent='Değişiklik kaydedilince geçmiş ölçümler de yeniden hesaplanır.';
  filter.onchange=history;$('range').onchange=$('mode').onchange=chart;
  $('history').onclick=e=>{
    if(busy||saving)return;
    const d=e.target.dataset,r=rows.find(x=>x.id===(d.edit||d.delete));
    if(!r)return;
    if(d.delete){
      if(confirm(date(r.time)+' '+clock(r.time)+' ölçümü silinsin mi?'))write(r.id,null);
      return;
    }
    editing=r.id;live=false;time.value=stamp(r.time);total.value=num(r.total);
    save.textContent='Güncelle';$('cancel').hidden=false;note.textContent='';
    total.focus();total.select();preview();
  };
  function tick(){
    if(live&&time.value!==stamp(now())){time.value=stamp(now());preview();}
    if(base!==boundary(Date.now()))draw();
  }
  setInterval(tick,1000);
  document.addEventListener('visibilitychange',tick);
  reset();draw();
  async function connect(db,w,u,ready,worldReady){
    const key=ready&&w&&u?w.id+'|'+u.id:null;
    if(scope===key&&key)return;
    if(scope&&scope!==key){reset();filter.value='';}
    scope=key;client=db;world=w;user=u;
    const token=++generation;
    setMinute(0);$('result').textContent='';$('controls').disabled=true;
    loaded=saving=busy=$('form').inert=false;rows=[];draw();
    if(!key){
      note.textContent=worldReady&&!w?'Oyun dünyası alınamadı.':ready&&!u?'Kayıtlarını görmek için giriş yap.':'Hesap ve oyun dünyası kontrol ediliyor…';
      return;
    }
    note.textContent='Ölçümler yükleniyor…';
    try{
      const setting=client.from('yagma_sifirlama').select('week_minute').eq('owner_id',u.id).eq('world_id',w.id).maybeSingle();
      const all=[];
      for(;;){
        let q=table().select(columns).eq('owner_id',u.id).eq('world_id',w.id).order('measured_at').limit(500);
        if(all.length)q=q.gt('measured_at',all.at(-1).measured_at);
        const [{data,error},pref]=await Promise.all([q,all.length?null:setting]);
        if(token!==generation)return;
        if(error)throw error;
        if(pref?.error)throw pref.error;
        if(pref)setMinute(pref.data?.week_minute??0);
        all.push(...data);
        if(data.length<500)break;
      }
      rows=analyze(all.map(decode),boundary);loaded=true;$('controls').disabled=false;note.textContent='';draw();
    }catch{if(token===generation)note.textContent='Ölçümler alınamadı. Sayfayı yenile.';}
  }
  return {connect};
}
const api={weekStart,series,start,local,amount,analyze,mount};
if(typeof module!=='undefined')module.exports=api;
else root.AhirHourly=api;
})(typeof window==='undefined'?globalThis:window);

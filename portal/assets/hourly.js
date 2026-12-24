(function(root){
'use strict';
const hour=3600000,week=168*hour,epoch=Date.UTC(1970,0,5);
const start=t=>epoch+Math.floor((t-epoch)/week)*week;
const local=(t,z)=>new Date(t+z*60000).toISOString().slice(0,16);
const amount=s=>/^-?(?:\d{1,12}|\d{1,3}(?:\.\d{3}){1,3})$/.test(s.trim())?Number(s.trim().replaceAll('.','')):NaN;
function analyze(rows){
  let prev;
  return [...rows].sort((a,b)=>a.time-b.time).map(row=>{
    const base=start(row.time);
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
  const zoneName=m=>'UTC'+(m<0?'−':'+')+Math.floor(Math.abs(m)/60)+':'+String(Math.abs(m)%60).padStart(2,'0');
  let zone=-new Date().getTimezoneOffset();
  try{const z=localStorage.getItem('ahir-hourly-zone');if(z!==null&&Number.isInteger(+z)&&+z>=-720&&+z<=840)zone=+z;}catch{}
  const stamp=t=>local(t,zone);
  const date=t=>stamp(t).slice(0,10).split('-').reverse().join('.');
  const clock=t=>stamp(t).slice(11);
  const days=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
  node.innerHTML=`<section class="hr">
    <div class="hr-head"><span id="hr-week"></span><label>Oyun saati <select id="hr-zone"></select></label></div>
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
      <select aria-label="Grafik dönemi" id="hr-range"><option value="1">Bu hafta</option><option value="8" selected>Son 8 hafta</option><option value="12">Son 12 hafta</option><option value="0">Tüm haftalar</option></select></div>
      <div id="hr-chart"></div>
    </section>
    <section class="hr-box">
      <div class="hr-head"><h2>Ölçüm geçmişi</h2><select aria-label="Geçmiş haftası" id="hr-filter"></select></div>
      <div id="hr-history"></div>
    </section>
  </section>`;
  const time=$('time'),total=$('total'),save=$('save'),note=$('note'),filter=$('filter');
  let rows=[],scope,client,world,user,editing=null,live=true,loaded=false,busy=false,base=start(Date.now()),generation=0;
  for(let m=-720;m<=840;m+=15)$('zone').add(new Option(zoneName(m),m));
  $('zone').value=zone;
  const now=()=>Math.floor(Date.now()/60000)*60000;
  const instant=()=>Date.parse(time.value+'Z')-zone*60000;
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
    if(t===start(t)&&v!==0){out.textContent='Hafta başlangıcındaki toplam sıfır olmalı.';return;}
    if(!loaded){out.textContent='';return;}
    if(rows.some(r=>r.id!==editing&&r.time===t)){out.textContent='Bu dakikada kayıt var. Geçmişten düzenleyebilirsin.';return;}
    const sample=analyze([...rows.filter(r=>r.id!==editing),{time:t,total:v}]).find(r=>r.time===t);
    out.textContent=sample.hours?`${span(sample.hours)} içinde ${num(sample.delta)} yağma · Saatlik ${num(sample.rate)} · Hafta ortalaması ${num(sample.avg)} / sa`:'Hafta başlangıcı · 0';
    save.disabled=busy;
    return sample;
  }
  function chart(){
    const range=+$('range').value;
    const points=rows.filter(r=>r.rate!=null&&(!range||r.base>=base-(range-1)*week));
    const target=$('chart');
    if(!points.length){target.innerHTML='<p>Seçilen dönemde ölçüm yok. İlk ölçümünle birlikte saatlik hızını burada göreceksin.</p>';return;}
    const max=points.reduce((m,r)=>Math.max(m,r.rate),0);
    const min=points.reduce((m,r)=>Math.min(m,r.rate),0);
    const scale=140/(max-min||1);
    target.innerHTML='<p>Her sütun bir ölçüm aralığının saatlik ortalamasını gösterir. Ayrıntılar için sütunu seç.</p><div class="hr-bars">'+points.map((r,i)=>`<button type="button" data-index="${i}" aria-label="${date(r.time)} ${clock(r.time)} · ${num(r.rate)} / sa"><i style="bottom:${26+(Math.min(0,r.rate)-min)*scale}px;height:${Math.max(2,Math.abs(r.rate)*scale)}px;background:${r.rate<0?'#fa7185':'var(--accent)'}"></i><small>${date(r.time).slice(0,5)}</small></button>`).join('')+'</div><div id="hr-detail"></div>';
    const bars=target.querySelector('.hr-bars');
    function show(b){
      const r=points[b.dataset.index];
      bars.querySelector('[aria-pressed=true]')?.removeAttribute('aria-pressed');
      b.setAttribute('aria-pressed','true');
      $('detail').textContent=`${date(r.time)} ${clock(r.time)} · ${span(r.hours)} · ${num(r.rate)} / sa`;
    }
    for(const b of bars.children)b.onfocus=b.onmouseenter=b.onclick=()=>show(b);
    show(bars.lastElementChild);bars.scrollLeft=bars.scrollWidth;
  }
  function history(){
    const list=rows.filter(r=>!filter.value||r.base===+filter.value).reverse();
    $('history').innerHTML=list.length?`<div class="hr-scroll"><table><thead><tr><th>Ölçüm</th><th>Haftalık toplam</th><th>Geçen süre</th><th>Fark</th><th>Saatlik yağma</th><th>Hafta ort. / sa</th><th>İşlem</th></tr></thead><tbody>`+list.map((r,i)=>
      (list[i-1]?.base!==r.base?`<tr class="hr-divider"><td colspan="7">Hafta başlangıcı · ${date(r.base)} ${clock(r.base)} · 0</td></tr>`:'')+
      `<tr><td>${date(r.time)} · ${clock(r.time)}</td><td>${num(r.total)}</td><td>${span(r.hours)}</td><td>${num(r.delta)}</td><td><b>${num(r.rate)}</b></td><td>${num(r.avg)}</td><td><button data-edit="${r.id}">Düzenle</button> <button data-delete="${r.id}">Sil</button></td></tr>`).join('')+'</tbody></table></div>':'<p>Bu dönemde kayıt yok.</p>';
  }
  function draw(){
    base=start(Date.now());
    const latest=rows.at(-1),r=latest?.base===base?latest:null;
    const weekday=days[new Date(base+zone*60000).getUTCDay()];
    $('week').textContent=(world?world.name+' · ':'')+'Haftalık sıfırlama her '+weekday+' '+clock(base);
    $('stats').innerHTML=[
      ['Bu haftaki yağma',loaded?num(r?.total??0):'—',r?date(r.time)+' · '+clock(r.time):date(base)+' · '+clock(base)],
      ['Son aralık / saat',num(r?.rate),r?span(r.hours)+' · '+num(r.delta)+' yağma':'Henüz ölçüm yok'],
      ['Hafta ortalaması / saat',num(r?.avg),r?'İlk '+span((r.time-base)/hour):'Hafta başından son ölçüme']
    ].map(([label,n,info])=>`<div class="hr-box">${label}<strong>${n}</strong><small>${info}</small></div>`).join('');
    const chosen=filter.value;
    filter.replaceChildren(new Option('Tüm haftalar',''));
    for(const w of new Set([base,...rows.map(r=>r.base).reverse()]))filter.add(new Option(w===base?'Bu hafta':date(w)+' haftası',w));
    filter.value=chosen;
    chart();history();preview();
  }
  const table=()=>client.from('saatlik_yagma');
  const decode=r=>({id:r.id,time:Date.parse(r.measured_at),total:Number(r.total)});
  const columns='id,measured_at,total';
  async function write(id,sample){
    if(busy||!loaded)return;
    const token=generation;
    busy=true;save.disabled=true;note.textContent='Kaydediliyor…';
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
      rows=analyze(rows);
      if(sample||id===editing)reset();
      if(sample)filter.value='';
      note.textContent=sample?'Ölçüm kaydedildi.':'Ölçüm silindi.';
      draw();
    }catch(e){
      if(token===generation)note.textContent=e.code==='23505'?'Bu dakikada zaten kayıt var.':'İşlem tamamlanamadı. Sayfayı yenileyip tekrar dene.';
    }finally{
      if(token===generation){form.inert=busy=false;preview();}
    }
  }
  $('form').onsubmit=e=>{e.preventDefault();const s=preview();if(s)write(editing,s);};
  $('cancel').onclick=reset;
  $('now').onclick=()=>{live=true;time.value=stamp(now());preview();};
  total.oninput=preview;
  time.oninput=()=>{live=false;preview();};
  time.onfocus=()=>{live=false;};
  $('zone').onchange=e=>{
    const t=instant();zone=+e.target.value;
    if(Number.isFinite(t))time.value=stamp(t);
    try{localStorage.setItem('ahir-hourly-zone',zone);}catch{}
    draw();
  };
  filter.onchange=history;$('range').onchange=chart;
  $('history').onclick=e=>{
    if(busy)return;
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
    if(base!==start(Date.now()))draw();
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
    loaded=busy=$('form').inert=false;rows=[];draw();
    if(!key){
      note.textContent=worldReady&&!w?'Oyun dünyası alınamadı.':ready&&!u?'Kayıtlarını görmek için giriş yap.':'Hesap ve oyun dünyası kontrol ediliyor…';
      return;
    }
    note.textContent='Ölçümler yükleniyor…';
    try{
      const all=[];
      for(;;){
        let q=table().select(columns).eq('owner_id',u.id).eq('world_id',w.id).order('measured_at').limit(500);
        if(all.length)q=q.gt('measured_at',all.at(-1).measured_at);
        const {data,error}=await q;
        if(token!==generation)return;
        if(error)throw error;
        all.push(...data);
        if(data.length<500)break;
      }
      rows=analyze(all.map(decode));loaded=true;note.textContent='';draw();
    }catch{if(token===generation)note.textContent='Ölçümler alınamadı. Sayfayı yenile.';}
  }
  return {connect};
}
const api={start,local,amount,analyze,mount};
if(typeof module!=='undefined')module.exports=api;
else root.AhirHourly=api;
})(typeof window==='undefined'?globalThis:window);

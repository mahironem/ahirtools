/* AhirTools Portal — navigation, shared account and active game world. */
(function () {
  "use strict";
  const data = window.AHIR_PORTAL;
  if (!data) return;
  let page = data.pages.find(p => p.id === document.body.dataset.page) || data.pages[0];
  const root = document.getElementById("app");
  const byPath = path => data.pages.find(p => p.path === path);
  const esc = val => String(val == null ? "" : val).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ico = (name, className) => '<i data-lucide="' + esc(name || 'circle') + '" class="' + (className || '') + '"></i>';
  const pageUrl = p => esc(p.path);
  const status = p => p.status === "available" ? '<span class="status-tag existing">Kullanıma açık</span>' : p.status === "existing" ? '<span class="status-tag existing">Çalışan araç</span>' : '<span class="status-tag planned">Geliştiriliyor</span>';
  const metaLink = (p, className) => '<a class="' + (className || "nav-leaf") + (p.id === page.id ? ' active' : '') + '" href="' + pageUrl(p) + '">' + ico(p.icon) + '<span>' + esc(p.title) + '</span>' + (["existing","available"].includes(p.status) ? '<span class="status-dot" title="Kullanılabilir araç"></span>' : '') + '</a>';
  function menu() {
    const html = data.sections.map(s => {
      const selected = page.path.startsWith(s.path);
      let inside;
      if(s.subgroups.length){
        inside = s.subgroups.map(g => {
          const isGroup = page.path.startsWith(g.path);
          return '<details class="nav-subgroup"' + (isGroup ? ' open' : '') + '><summary>' +
            ico(g.icon) + '<span>' + esc(g.title) + '</span>' + ico('chevron-down','chevron') +
            '</summary><div class="nav-leaves">' + g.items.map(it => metaLink(it)).join('') + '</div></details>';
        }).join('');
      } else inside = '<div class="nav-leaves">' + s.items.map(it => metaLink(it)).join('') + '</div>';
      return '<details class="nav-section"' + (selected ? ' open' : '') + '><summary>' +
        ico(s.icon) + '<span>' + esc(s.title) + '</span>' + ico('chevron-down','chevron') +
        '</summary><div class="nav-section-content">' + inside + '</div></details>';
    }).join("");
    return '<nav aria-label="Ana menü">' + html + '</nav>';
  }
  function smallCard(p) {
    return '<a href="' + pageUrl(p) + '" class="tool-card">' +
      '<div class="tool-top">' + ico(p.icon) + status(p) + '</div>' +
      '<div class="tool-title">' + esc(p.title) + '</div><p>' + esc(p.description) + '</p>' +
      '<span class="tool-link">Sayfayı aç ' + ico('arrow-up-right') + '</span></a>';
  }
  function statCard(icon,val,label){
    return '<div class="metric">' + ico(icon) + '<div class="metric-value">' + esc(val) + '</div><div class="metric-label">' + esc(label) + '</div></div>';
  }
  const homeSlides=[
    {icon:"swords",label:"TRAVIAN PLANLAMA ARAÇLARI",title:"Travian planlamanı <em>tek noktada</em> toparla.",description:"Ordunu hesapla, hedef ve varış saatini planla, köy gelişimini karşılaştır. Hesaplayıcılar, tablolar ve birlik yönetimi burada."},
    {icon:"shield",label:"ORDU HESAPLAMA",title:"Gücünü yola çıkmadan <em>hesapla.</em>",description:"Saldırı ve savunma ordularını incele; asker sayılarını, bonusları ve hesaplama sonuçlarını karşılaştır."},
    {icon:"crosshair",label:"HEDEF VE ZAMANLAMA",title:"Hedefine <em>doğru zamanda</em> ulaş.",description:"Mesafe, varış saati, hız bonusları ve asker kilitleme araçlarıyla operasyon zamanlamanı netleştir."},
    {icon:"sprout",label:"KÖY GELİŞİMİ",title:"Üretimini ve gelişimini <em>karşılaştır.</em>",description:"Saatlik üretimi hesapla, tarlalı köy seçeneklerini dene ve gelişim kararlarını verilerle değerlendir."},
    {icon:"book-open",label:"OYUN VERİLERİ",title:"İhtiyacın olan oyun verisi <em>elinin altında.</em>",description:"Asker, bina, vaha, kahraman ve eşya tablolarını tek bir yerde incele."},
    {icon:"flag",label:"BİRLİK PLANLAMASI",title:"Bireysel yönetimden <em>ekip koordinasyonuna.</em>",description:"Orduları kaydet, paylaşımları düzenle, görevleri ve operasyon planlarını birlik içinde takip et."}
  ];
  function homeContent(){
    const sections=data.sections.map(s=>{
      const items=[...s.items,...s.subgroups.flatMap(g=>g.items)];
      return {...s,available:items.filter(p=>p.status==="available").length};
    });
    const activeSections=sections.filter(s=>s.available>0);
    const available=activeSections.reduce((n,s)=>n+s.available,0);
    const planningModes=data.sections.find(s=>s.title==="Birlik Yönetimi")?.subgroups.filter(g=>g.items.some(p=>p.status==="available")).length||0;
    const cards=activeSections.map(s=>{
      const badge='<span class="status-tag existing">'+s.available+' araç</span>';
      return '<a href="'+esc(s.path)+'" class="tool-card"><div class="tool-top">'+ico(s.icon)+badge+'</div><div class="tool-title">'+esc(s.title)+'</div><p>'+esc(s.description)+'</p><span class="tool-link">Alanı görüntüle '+ico('arrow-up-right')+'</span></a>';
    }).join("");
    const first=homeSlides[0];
    return '<section class="hero home-hero" id="home-hero" aria-label="AhirTools tanıtımı" aria-roledescription="slayt gösterisi"><div class="hero-sheen"></div><div class="hero-copy" id="home-slide-copy" aria-live="off">'+
      '<span class="eyebrow" id="home-slide-label">'+ico('sparkles')+' '+esc(first.label)+'</span><h1 id="home-slide-title">'+first.title+'</h1><p id="home-slide-description">'+esc(first.description)+'</p><div class="hero-actions home-hero-actions"><a class="button primary" href="#home-discover">Araçları keşfet '+ico('arrow-down')+'</a><a class="button subtle" href="/portal/birlik/">Birlik Yönetimi '+ico('arrow-right')+'</a></div></div>'+
      '<div class="hero-symbol" id="home-slide-symbol" aria-hidden="true">'+ico(first.icon)+'</div>'+
      '<div class="home-slide-controls"><div class="home-slide-dots" role="group" aria-label="Tanıtım slaytları">'+homeSlides.map((s,i)=>'<button type="button" data-home-slide="'+i+'" aria-label="'+(i+1)+'. slayt: '+esc(s.label)+'" aria-pressed="'+(i===0)+'"></button>').join("")+'</div><div class="home-slide-buttons"><button type="button" id="home-prev" aria-label="Önceki slayt">'+ico('chevron-left')+'</button><button type="button" id="home-pause" aria-label="Slaytları duraklat">'+ico('pause')+'</button><button type="button" id="home-next" aria-label="Sonraki slayt">'+ico('chevron-right')+'</button></div></div></section>'+
      '<section class="metrics home-metrics">'+statCard('check-circle-2',available,'Kullanıma açık araç')+statCard('panels-top-left',activeSections.length,'Aktif araç alanı')+statCard('users-round',planningModes,'Bireysel ve ekip planlaması')+'</section>'+
      '<section class="section-block home-discover" id="home-discover"><div class="section-title"><div><span class="eyebrow">BAŞLAYIN</span><h2>Kullanıma açık araç alanları</h2></div><span class="subtle-text">Hesapla, incele ve birlik operasyonlarını planla.</span></div><div class="tools-grid home-tools-grid">'+cards+'</div></section>';
  }
  function initHomeSlides(){
    const hero=document.getElementById("home-hero");if(!hero)return;
    const dots=Array.from(hero.querySelectorAll("[data-home-slide]"));
    const pause=document.getElementById("home-pause");
    const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index=0,playing=!reduced,timer=null,hover=false,focused=false;
    function show(i){
      index=(i+homeSlides.length)%homeSlides.length;
      const slide=homeSlides[index];
      document.getElementById("home-slide-label").innerHTML=ico("sparkles")+" "+esc(slide.label);
      document.getElementById("home-slide-title").innerHTML=slide.title;
      document.getElementById("home-slide-description").textContent=slide.description;
      document.getElementById("home-slide-symbol").innerHTML=ico(slide.icon);
      dots.forEach((d,j)=>d.setAttribute("aria-pressed",String(j===index)));
      if(window.lucide)window.lucide.createIcons();
    }
    function schedule(){
      if(timer!==null){clearInterval(timer);timer=null;}
      if(playing&&!hover&&!focused&&!document.hidden)timer=setInterval(()=>show(index+1),6500);
    }
    function updatePause(){
      pause.setAttribute("aria-label",playing?"Slaytları duraklat":"Slaytları oynat");
      pause.innerHTML=ico(playing?"pause":"play");
      document.getElementById("home-slide-copy").setAttribute("aria-live",playing?"off":"polite");
      if(window.lucide)window.lucide.createIcons();
      schedule();
    }
    function manual(i){playing=false;show(i);updatePause();}
    dots.forEach((d,i)=>d.addEventListener("click",()=>manual(i)));
    document.getElementById("home-prev").addEventListener("click",()=>manual(index-1));
    document.getElementById("home-next").addEventListener("click",()=>manual(index+1));
    pause.addEventListener("click",()=>{playing=!playing;updatePause();});
    hero.addEventListener("mouseenter",()=>{hover=true;schedule();});
    hero.addEventListener("mouseleave",()=>{hover=false;schedule();});
    hero.addEventListener("focusin",()=>{focused=true;schedule();});
    hero.addEventListener("focusout",e=>{if(!hero.contains(e.relatedTarget)){focused=false;schedule();}});
    document.addEventListener("visibilitychange",schedule);
    updatePause();
    return ()=>{if(timer!==null)clearInterval(timer);document.removeEventListener("visibilitychange",schedule);};
  }
  function listing(items,intro){
    return '<div class="content-intro"><p>'+esc(intro || 'Bu bölümdeki araçlar ayrı adreslerle erişilebilir olacak.')+'</p></div>' +
      '<div class="tools-grid">'+items.map(it=>smallCard(byPath(it.path) || it)).join('')+'</div>';
  }
  function pageContent(){
    if(page.path.startsWith('/portal/harita/'))return '<div id="atlas" class="atlas">Harita kayıtları yükleniyor…</div>';
    if(page.id==="p-yagma-saatlik")return '<div id="hourly-raid"></div>';
    if(page.id==="p-yagma-zamanlayici")return document.getElementById("timer-template").innerHTML;
    if(["p-yagma-pasif-oyuncu-ara","p-yagma-yagma-listesi","p-yagma-kac-asker-gerekli"].includes(page.id)) return '<div id="portal-raid-module"></div>';
    if(page.id === "p-tablolar-binalar") return '<div id="build-calculator"></div>';
    if(page.id === "p-tablolar-askerler") return '<div id="troops-calculator"></div>';
    if(page.id === "p-tablolar-saatlik-uretim") return '<div id="hourly-production"></div>';
    if(page.id === "p-tablolar-vahalar") return '<div id="oasis-reference"></div>';
    if(page.id === "p-tablolar-tilsimlar") return '<div id="artefact-reference"></div>';
    if(page.id === "p-tablolar-kultur-puanlari") return '<div id="culture-reference"></div>';
    if(page.id === "p-tablolar-kahraman") return '<div id="hero-reference"></div>';
    if(page.id === "p-hesaplayicilar-mesafe-varis") return '<div id="distance-calculator"></div>';
    if(page.id === "p-hesaplayicilar-asker-kitleme") return '<div id="lock-calculator"></div>';
    if(page.id === "p-hesaplayicilar-reisleme") return '<div id="conquest-calculator"></div>';
    if(page.id === "p-hesaplayicilar-saldiri-ordusu") return '<div id="offense-calculator"></div>';
    if(page.id === "p-hesaplayicilar-savunma-ordusu") return '<div id="defense-calculator"></div>';
    if(page.id === "p-hesaplayicilar-kaynak-uretimi") return '<div id="crop-planner"></div>';
    if(page.id === "p-tablolar-kahraman-esyalari") return '<div id="hero-items-reference"></div>';
    if(["p-bireysel-ordular","p-bireysel-ordu-arsivi","p-bireysel-rakipler","p-bireysel-operasyon-kurgu","p-bireysel-savunma-organize","p-bireysel-tilsim-yonetimi"].includes(page.id)) return '<div id="portal-army-module" role="region" aria-label="'+esc(page.title)+'"><div class="army-loading" aria-busy="true"><span></span><span></span><span></span><span></span></div></div>';
    if(["p-ekip-ruhu-panelim","p-ekip-ruhu-ordu-ekle","p-ekip-ruhu-ordularim","p-ekip-ruhu-gorevlerim","p-ekip-ruhu-kahramanim","p-ekip-ruhu-birlik-uyeleri","p-ekip-ruhu-ordular","p-ekip-ruhu-ordu-arsivi","p-ekip-ruhu-rakipler","p-ekip-ruhu-operasyon-kurgu","p-ekip-ruhu-savunma-organize","p-ekip-ruhu-tilsim-yonetimi"].includes(page.id)) return '<div id="portal-team-module"></div>';
    if(page.id === "p-hesap-profilim") return '<section class="feature-panel"><h2>Hesap bilgileri</h2><div id="portal-profile-content">Oturum kontrol ediliyor...</div></section>';
    if(page.id === "p-hesap-oyun-dunyalarim") return '<section class="feature-panel"><h2>Aktif oyun dünyası</h2><p>Seçimin portal sayfalarında korunur.</p><div id="portal-world-content">Sunucular yükleniyor...</div></section>';
    if(page.kind === "home") return homeContent();
    if(page.kind === "section"){
      const s=data.sections.find(x=>x.path===page.path);
      if(s.subgroups.length) return listing(s.subgroups.map(g=>({path:g.path,title:g.title,icon:g.icon,description:page.description,status:g.status||'planned'})),page.description);
      return listing(s.items,page.description);
    }
    if(page.kind === 'subgroup'){
      const subgroup=data.sections.flatMap(s=>s.subgroups).find(g=>g.path===page.path);
      return listing(subgroup.items,page.description);
    }
    const existing=page.status === 'existing';
    const extra=page.id==='p-hesap-oyun-dunyalarim' ?
      '<div class="note-panel">'+ico('globe')+' <strong>Plan:</strong> Sunucu seçimi, dünya kimliği ve sunucuya özel kayıt ayrımı. Henüz gerçek sunucu değişimi yapılmaz.</div>' :
      page.id==='p-yagma-pasif-oyuncu-ara' || page.id==='p-harita-aktivite-analizi' ?
      '<div class="note-panel">'+ico('calendar-days')+' <strong>Plan:</strong> Son 7–8 günlük nüfus anlık görüntülerini saklamak ve değişimleri karşılaştırmak. Henüz veri arşivlenmez.</div>' :
      page.section === 'Birlik Yönetimi' && page.subsection === 'Ekip Ruhu' ?
      '<div class="note-panel">'+ico('shield-check')+' <strong>Güvenlik:</strong> Gerçek kullanıcı girişleri, roller ve sunucu tarafı veri izinleri kurulmadan gerçek birlik bilgileri burada açılmayacak.</div>' : '';
    return '<section class="detail-hero"><div class="detail-symbol">'+ico(page.icon)+'</div>'+
      (existing?'<span class="eyebrow">MEVCUT MODÜL — YENİ PORTALA TAŞINACAK</span>':'<span class="eyebrow">YOL HARİTASINDA</span>') +
      '<h1>'+esc(page.title)+'</h1><p>'+esc(page.description)+'</p>'+status(page)+'</section>' +
      (existing ?
       '<div class="feature-panel main-message"><div class="feature-icon">'+ico('check-circle-2')+'</div>'+
       '<h2>Bu araç mevcut AhirTools panelinde çalışıyor.</h2>'+
       '<p>Yeni portal iskeletini güvenle sınamak için çalışan modülü henüz taşımadık. '+
       'Geçiş aşamasında araç bağımsız sayfasına alınacak ve bu adres kalıcı giriş noktası olacak.</p>'+
       '<a class="button primary" id="legacy-module-link" href="/">'+ico('external-link')+' Mevcut Çalışan Panele Git</a></div>' :
       '<div class="feature-panel main-message"><div class="feature-icon">'+ico('hammer')+'</div>'+
       '<h2>Bu araç geliştirme aşamasında.</h2><p>Yeni menü ve paylaşılabilir sayfa adresi hazır. '+
       'Özelliğin gerçek işlevleri ilerleyen geliştirme adımlarında eklenecek.</p>'+
       '<div class="milestones"><div>'+ico('check')+' Sayfa adresi ve menü hazır</div>'+
       '<div>'+ico('circle-dashed')+' Arayüz ve iş akışı</div>'+
       '<div>'+ico('circle-dashed')+' Hesaplama / veri bağlantısı ve test</div></div></div>') +
       extra +
       '<div class="next-links"><a class="button subtle" href="/portal/">'+ico('arrow-left')+' Ana sayfaya dön</a>'+
       '<a class="button subtle" href="/portal/birlik/">'+ico('shield')+' Birlik Yönetimi</a></div>';
  }
  function breadcrumbs(){
    const chain=[];
    if(page.section){
      const sec=data.sections.find(s=>s.title===page.section);
      if(sec)chain.push({path:sec.path,title:sec.title});
    }
    if(page.subsection){
      const sub=data.sections.flatMap(s=>s.subgroups).find(s=>s.title===page.subsection);
      if(sub)chain.push({path:sub.path,title:sub.title});
    }
    if(page.kind!=='home' && page.kind!=='section' && page.kind!=='subgroup')chain.push(page);
    if(page.kind==='section')chain.push({path:page.path,title:page.title});
    if(page.kind==='subgroup')chain.push({path:page.path,title:page.title});
    return chain.map((a,i)=>i===chain.length-1?'<span>'+esc(a.title)+'</span>':'<a href="'+esc(a.path)+'">'+esc(a.title)+'</a>'+ico('chevron-right')).join('');
  }
  function pageHeading(){
    return page.id==='home'?'':'<div class="page-heading"><div><h1 class="page-title">'+esc(page.title)+'</h1></div></div>';
  }
  root.innerHTML='<div class="app-shell">' +
    '<div class="scrim" id="scrim"></div><aside class="sidebar" id="sidebar">' +
      '<a class="brand" href="/portal/" aria-label="AhirTools ana sayfa"><img class="brand-logo" src="/portal/assets/ahirtools-logo.webp" alt="AhirTools" width="210" height="84"></a>'+
      '<div class="sidebar-scroll">'+menu()+'</div>'+
    '</aside><div class="app-main"><header class="topbar">' +
      '<div class="topbar-left"><button class="icon-button menu-button" id="menu-toggle" aria-label="Menüyü aç">'+ico('menu')+'</button>'+
      '<div class="top-breadcrumbs">'+breadcrumbs()+'</div></div>'+
      '<div class="topbar-right"><button class="server-picker" id="server-picker" title="Oyun dünyası seç" aria-label="Oyun dünyası seç">'+ico('globe')+'<span id="portal-world-label">Sunucular yükleniyor</span>'+ico('chevron-down')+'</button>'+
      '<button class="icon-button theme-button" id="theme-toggle" title="Açık / koyu tema" aria-label="Temayı değiştir">'+ico('sun-moon')+'</button>'+
      '<button type="button" id="portal-account-button" class="profile-button" title="Hesap" aria-label="Hesap" disabled>'+ico('user-round')+'<span>Hesap</span></button></div></header>'+
      '<main class="page-content">'+pageHeading()+pageContent()+'</main><footer class="site-footer"><span>© AhirTools</span><span>Travian planlama ve analiz araçları</span></footer></div></div>' +
      '<div id="server-modal" class="server-modal" hidden><div class="server-dialog" role="dialog" aria-modal="true" aria-labelledby="server-title"><button class="close-dialog icon-button" id="server-close" aria-label="Kapat">'+ico('x')+'</button>'+
      '<div class="feature-icon">'+ico('globe')+'</div><h2 id="server-title">Oyun dünyası seçimi</h2><div id="portal-world-options" role="status">Sunucular yükleniyor...</div></div></div>'+
      '<div id="portal-account-modal" class="server-modal" hidden><div class="server-dialog" role="dialog" aria-modal="true" aria-labelledby="portal-account-title"><button class="close-dialog icon-button" id="portal-account-close" aria-label="Kapat">'+ico('x')+'</button><div class="feature-icon">'+ico('user-round')+'</div><h2 id="portal-account-title">AhirTools hesabı</h2><div id="portal-account-content"></div><p id="portal-account-message" role="status" aria-live="polite"></p></div></div>';
  const sidebar=document.getElementById("sidebar");
  const scrim=document.getElementById("scrim");
  function closeMenu(){sidebar.classList.remove("open");scrim.classList.remove("visible");}
  document.getElementById("menu-toggle").addEventListener("click",()=>{sidebar.classList.toggle("open");scrim.classList.toggle("visible");});
  scrim.addEventListener("click",closeMenu);
  const modal=document.getElementById("server-modal");
  document.getElementById("server-picker").addEventListener("click",()=>{modal.hidden=false;});
  document.getElementById("server-close").addEventListener("click",()=>{modal.hidden=true;});
  modal.addEventListener("click",e=>{if(e.target===modal)modal.hidden=true;});
  document.addEventListener("keydown",e=>{if(e.key==='Escape'){modal.hidden=true;closeMenu();}});
  function applyTheme(t){document.documentElement.dataset.theme=t;localStorage.setItem("ahirtools-portal-theme",t);}
  const prior=localStorage.getItem("ahirtools-portal-theme");
  document.documentElement.dataset.theme=(prior==="light"?"light":"dark");
  document.getElementById("theme-toggle").addEventListener("click",()=>{
    applyTheme(document.documentElement.dataset.theme==="light"?"dark":"light");
  });
  if(window.lucide)window.lucide.createIcons();
  else document.getElementById("raid-icons")?.addEventListener("load",()=>window.lucide?.createIcons(),{once:true});
  let homeCleanup=page.kind==="home"?initHomeSlides():null;

  // Common portal session. Existing public tools remain accessible without login.
  const $=id=>document.getElementById(id);
  const WORLD_KEY="ahirtools-active-world-v1";
  const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  let worlds=[],world=null,worldReady=false,client=null,account=null,ready=false,busy=false,epoch=0;
  const accountButton=$("portal-account-button"), accountModal=$("portal-account-modal"),
    accountContent=$("portal-account-content"),message=$("portal-account-message");
  let profileContent=$("portal-profile-content"),legacyLink=$("legacy-module-link"),armyModule=$("portal-army-module");
  const style=document.createElement("style");
  style.textContent=".portal-account-form,.portal-world-list{display:grid;gap:12px}.portal-account-form label,.portal-world-list label{display:grid;gap:6px;font-size:12px;color:var(--muted)}.portal-account-form input,.portal-account-form select,.portal-world-select{box-sizing:border-box;width:100%;max-width:100%;min-width:0;font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:11px}.portal-account-form select option{background:var(--panel);color:var(--text)}.portal-account-form button:disabled,.portal-world-list button:disabled{opacity:.55;cursor:default}.portal-account-actions{display:flex;flex-wrap:wrap;gap:8px;margin:15px 0}.portal-account-detail{overflow-wrap:anywhere}#portal-account-message{margin-top:12px;color:var(--muted)}.portal-world-list p{margin:0}.portal-world-list button{justify-self:start}";
  document.head.appendChild(style);

  // Native portal module: one verified account/client and selected world.
  let armyScope=null,armyCleanup=null,armyRevision=0,teamCleanup=null,teamRevision=0;
  const moduleLoads=new Map();
  const skeleton='<div class="army-loading" aria-busy="true"><span></span><span></span><span></span><span></span></div>';
  function loadArmyEngine(){
    const rivals=page.id==="p-bireysel-rakipler";
    const operation=page.id==="p-bireysel-operasyon-kurgu";
    const existing=operation?window.AhirNativeOperation:rivals?window.AhirNativeRivals:window.AhirNativeArmy;
    if(existing)return Promise.resolve(existing);
    const kind=operation?"operation":rivals?"rivals":"army";
    if(!moduleLoads.has(kind))moduleLoads.set(kind,new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src=operation?"/portal/assets/native-operation.js?v=7":rivals?"/portal/assets/native-rivals.js?v=1":"/portal/assets/native-army.js?v=60";
      script.onload=()=>{const engine=operation?window.AhirNativeOperation:rivals?window.AhirNativeRivals:window.AhirNativeArmy;engine?resolve(engine):reject(Error("Modül yüklenemedi."));};
      script.onerror=()=>reject(Error("Modül yüklenemedi."));
      document.head.appendChild(script);
    }).catch(err=>{moduleLoads.delete(kind);throw err;}));
    return moduleLoads.get(kind);
  }
  function renderArmyModule(){
    if(!armyModule)return;
    if(ready&&account&&world&&!busy){
      const key=page.id+":"+account.id+":"+world.id;
      if(armyScope===key)return;
      if(armyCleanup)armyCleanup();
      armyCleanup=null;armyScope=key;const revision=++armyRevision;
      armyModule.innerHTML=skeleton;
      if(page.id==="p-bireysel-savunma-organize"||page.id==="p-bireysel-tilsim-yonetimi"){
        const relics=page.id==="p-bireysel-tilsim-yonetimi";
        (async()=>{
          const load=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});
          if(!window.AHIR_TROOPS)await load('/portal/assets/troops-data.js');
          if(!window.AHIR_DISTANCE)await load('/portal/assets/distance-core.js?v=2');
          if(!relics&&!window.AhirNativeDefensePlan)await load('/portal/assets/native-team-defense.js?v=35');
          const {data,error}=await client.from('ordular').select('*').eq('world_id',world.id).is('group_id',null).eq('owner_id',account.id).order('id',{ascending:false});
          if(error)throw error;
          if(revision!==armyRevision||armyScope!==key||!armyModule.isConnected)return;
          armyCleanup=(relics?window.AhirRelics:window.AhirNativeDefensePlan).mount(armyModule,data||[],{world,personal:true,db:client,userId:account.id});
        })().catch(()=>{if(revision===armyRevision){armyScope=null;armyModule.textContent='Ordular yüklenemedi. Sayfayı yenile.';}});
        return;
      }
      loadArmyEngine().then(async engine=>{
        if(revision!==armyRevision||armyScope!==key||!account||!world||busy)return;
        if(["p-bireysel-ordular","p-bireysel-ordu-arsivi"].includes(page.id)&&!window.AHIR_TROOPS)await new Promise((resolve,reject)=>{const dataScript=document.createElement("script");dataScript.src="/portal/assets/troops-data.js";dataScript.onload=resolve;dataScript.onerror=reject;document.head.appendChild(dataScript);});
        if(revision!==armyRevision||armyScope!==key||!account||!world||busy)return;
        armyCleanup=engine.mount(armyModule,client,world,page.id==="p-bireysel-ordu-arsivi"?"arsiv":"ordular",page.id==="p-bireysel-ordular"?{combinedArmyView:true}:{});
      }).catch(()=>{
        if(revision!==armyRevision)return;
        armyScope=null;armyModule.textContent="Modül yüklenemedi. Sayfayı yenile.";
      });
      return;
    }
    ++armyRevision;armyScope=null;if(armyCleanup)armyCleanup();armyCleanup=null;
    if(!ready||busy){armyModule.innerHTML=skeleton;return;}
    if(!account){
      armyModule.innerHTML='<section class="feature-panel"><h2>'+esc(page.title)+'</h2><p>Kayıtları görüntülemek ve düzenlemek için giriş yap.</p><button type="button" class="button primary">Giriş yap</button></section>';
      armyModule.querySelector("button").addEventListener("click",openAccount);return;
    }
    if(worldReady)armyModule.textContent="Sunucu bilgisi alınamadı. Sayfayı yenile.";
    else armyModule.innerHTML=skeleton;
  }
  async function renderTeamModule(){
    const target=$("portal-team-module");if(!target)return;
    const revision=++teamRevision;
    if(teamCleanup){teamCleanup();teamCleanup=null;}
    if(!ready||!account||!world){target.textContent=!ready?"Oturum kontrol ediliyor.":"Giriş yapıp etkin dünyayı seç.";return;}
    try{
      if(!window.AHIR_DISTANCE)await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="/portal/assets/distance-core.js?v=2";s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});
      if(!window.AHIR_TROOPS)await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="/portal/assets/troops-data.js";s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});
      if(!window.AhirNativeTeam)await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="/portal/assets/native-team.js?v=80";s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});
      if(revision===teamRevision&&target.isConnected&&account&&world)teamCleanup=window.AhirNativeTeam.mount(target,client,world,page.id,account);
    }catch(_){target.textContent="Ekip ekranı yüklenemedi. Sayfayı yenile.";}
  }
  const raidPages=new Set(['p-yagma-pasif-oyuncu-ara','p-yagma-yagma-listesi','p-yagma-kac-asker-gerekli']);
  let raidView=null,raidTarget=null,raidScope=null;
  let hourlyView;
  function renderAtlas(){
    const el=$('atlas');
    if(!el||!worldReady)return;
    if(!world){el.textContent='Oyun dünyası alınamadı.';return;}
    window.AhirAtlas.connect(el,world,page.id,account?.id);
  }
  function renderRaidModule(){
    const hourly=$("hourly-raid");
    if(hourly){
      hourlyView??=window.AhirHourly.mount(hourly);
      hourlyView.connect(client,world,account,ready,worldReady);
      return;
    }
    const target=$("portal-raid-module");
    const scope=ready&&world?world.id+'|'+(account?.id||'guest'):null;
    // Keep early edits through initial verification. Drop the whole view on account changes.
    if(raidTarget!==target||(raidScope!==null&&scope!==raidScope)){
      raidView?.stop();
      raidView=null;raidTarget=target;raidScope=null;
    }
    if(!target)return;
    if(!window.AhirNativeRaid){target.textContent="Yağma modülü yüklenemedi. Sayfayı yenile.";return;}
    if(!raidView)raidView=window.AhirNativeRaid.mount(target,page.id);
    if(worldReady&&!world){raidView.unavailable();return;}
    if(scope!==null&&scope!==raidScope){
      raidScope=scope;
      raidView.connect(client,world,account);
    }
  }
  function renderWorlds(error){
    worldReady=true;
    renderTeamModule();
    renderRaidModule();
    renderAtlas();
    $("portal-world-label").textContent=world?world.name:"Sunucu alınamadı";
    $("server-picker").title=world?world.name:"Oyun dünyası seç";
    for(const el of [$("portal-world-options"),$("portal-world-content")]){
      if(!el)continue;
      if(!world){el.textContent=error||"Sunucu listesi alınamadı. Sayfayı yenile.";continue;}
      el.innerHTML='<div class="portal-world-list"><label>Oyun dünyası<select class="portal-world-select">'+worlds.map(w=>'<option value="'+esc(w.id)+'"'+(w.id===world.id?' selected':'')+'>'+esc(w.name)+'</option>').join("")+'</select></label><p>'+esc(world.hostname)+'</p><button type="button" class="button primary">Seçimi uygula</button></div>';
      const select=el.querySelector("select"),button=el.querySelector("button");
      select.disabled=button.disabled=worlds.length===1;
      button.addEventListener("click",()=>{
        const chosen=worlds.find(w=>w.id===select.value);if(!chosen)return;
        if(chosen.id!==world.id&&!confirm("Sunucu değiştirilsin mi? Kaydedilmemiş hesaplamalar sıfırlanabilir.")){select.value=world.id;return;}
        try{localStorage.setItem(WORLD_KEY,chosen.id);}catch(_){alert("Sunucu seçimi kaydedilemedi.");return;}
        location.reload();
      });
    }
    if(legacyLink&&world){
      const u=new URL("/",location.origin);
      u.searchParams.set("world",world.id);
      const tab={"p-bireysel-ordular":"ordular","p-bireysel-ordu-arsivi":"arsiv","p-bireysel-rakipler":"rakipler","p-bireysel-operasyon-kurgu":"operasyon"}[page.id];
      if(tab)u.searchParams.set("tab",tab);
      legacyLink.href=u.pathname+u.search;
    }
    renderArmyModule();
  }
  async function loadWorlds(){
    try{
      const response=await fetch("/api/map-read?worlds=1",{cache:"no-store",signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw Error();
      const result=await response.json(),seen=new Set();
      if(result.success!==true||!Array.isArray(result.worlds)||result.worlds.length<1||result.worlds.length>3)throw Error();
      worlds=result.worlds.map(w=>{
        if(!w||!UUID.test(w.id)||seen.has(w.id)||typeof w.name!=="string"||!w.name||
          typeof w.hostname!=="string"||! /^[a-z0-9.-]+\.travian\.com$/i.test(w.hostname)||w.map_radius!==200||typeof w.server_timezone!=="string")throw Error();
        new Intl.DateTimeFormat("en",{timeZone:w.server_timezone});seen.add(w.id);return Object.freeze({...w});
      });
      let saved=null;try{saved=localStorage.getItem(WORLD_KEY);}catch(_){}
      const url=new URL(location.href), requested=url.searchParams.get("world");
      if(requested!==null){
        world=worlds.find(w=>w.id===requested)||null;
        if(!world){renderWorlds("Seçilen sunucu aktif değil. Portal ana sayfasından yeniden başla.");return;}
        url.searchParams.delete("world");history.replaceState(null,"",url);
      }else{
        world=worlds.find(w=>w.id===saved)||worlds.find(w=>w.hostname==="ts11.x1.europe.travian.com")||worlds[0];
      }
      try{localStorage.setItem(WORLD_KEY,world.id);}catch(_){}
      if($("portal-raid-module"))window.AhirNativeRaid?.prepare?.(world.id,page.id);
      renderWorlds();
    }catch(_){worlds=[];world=null;renderWorlds("Sunucu listesi alınamadı. Sayfayı yenile.");}
  }
  if(legacyLink)legacyLink.addEventListener("click",e=>{if(!world){e.preventDefault();alert("Önce sunucu listesinin yüklenmesini bekle.");}});

  function openAccount(){accountModal.hidden=false;message.textContent="";renderAccount();}
  function renderAccount(){
    renderArmyModule();
    renderTeamModule();
    renderRaidModule();
    renderAtlas();
    accountButton.disabled=!ready||busy;
    accountButton.querySelector("span").textContent=!ready?"Hesap":account?account.name:"Giriş yap";
    accountButton.title=account?"Hesap: "+account.name:"Giriş yap";
    if(!ready){accountContent.textContent="Oturum kontrol ediliyor...";if(profileContent)profileContent.textContent="Oturum kontrol ediliyor...";return;}
    if(account){
      const detail='<div class="portal-account-detail"><p><strong>'+esc(account.name)+'</strong></p><p>'+esc(account.email)+'</p><p>Yetki: '+(account.role==="admin"?"Yönetici":"Üye")+'</p></div>';
      accountContent.innerHTML=detail+'<div class="portal-account-actions"><a class="button subtle" href="/portal/hesap/profilim/">Profilim</a><button type="button" class="button primary">Çıkış yap</button></div>';
      accountContent.querySelector("button").disabled=busy;
      accountContent.querySelector("button").addEventListener("click",signOut);
      if(profileContent){profileContent.innerHTML=detail+'<button type="button" class="button subtle">Çıkış yap</button>';profileContent.querySelector("button").disabled=busy;profileContent.querySelector("button").addEventListener("click",signOut);}
    }else{
      if(!client)accountContent.textContent="Giriş hizmeti yüklenemedi. Sayfayı yenile.";
      else{
        accountContent.innerHTML='<form class="portal-account-form"><label>E-posta adresi<input name="email" type="email" autocomplete="username" required></label><label>Şifre<input name="password" type="password" autocomplete="current-password" required></label><button type="submit" class="button primary">Giriş yap</button></form>';
        accountContent.querySelector("button").disabled=busy;
        accountContent.querySelector("form").addEventListener("submit",signIn);
      }
      if(profileContent){profileContent.innerHTML='<p>Hesap bilgilerini görmek için giriş yap.</p><button type="button" class="button primary">Giriş yap</button>';profileContent.querySelector("button").addEventListener("click",openAccount);}
    }
  }
  async function verifyAccount(sessionId){
    const profileFor=id=>client.from("profiller").select("id,kullanici_adi,rol").eq("id",id).maybeSingle();
    const [auth,earlyProfile]=await Promise.all([
      client.auth.getUser(),
      raidPages.has(page.id)&&UUID.test(sessionId||"")?profileFor(sessionId):null
    ]);
    const {data,error}=auth;
    if(error||!data?.user)throw Error("Oturum doğrulanamadı.");
    const user=data.user;
    const {data:profile,error:profileError}=earlyProfile&&sessionId===user.id?earlyProfile:await profileFor(user.id);
    if(profileError)throw Error("Profil okunamadı.");
    const localTest=location.hostname==="127.0.0.1"||location.hostname==="localhost";
    if(!profile||profile.id!==user.id||(profile.rol!=="admin"&&!(localTest&&profile.rol==="oyuncu")))throw Error("Bu hesabın yönetim erişimi yok.");
    return {id:user.id,email:user.email||"",name:profile.kullanici_adi||"Üye",role:profile.rol};
  }
  async function signIn(e){
    e.preventDefault();if(busy||!client)return;
    const form=e.currentTarget,email=form.elements.email.value.trim(),password=form.elements.password.value;
    busy=true;form.querySelector("button").disabled=true;message.textContent="Giriş doğrulanıyor...";
    try{
      const {error}=await client.auth.signInWithPassword({email,password});
      if(error)throw Error("Giriş yapılamadı. E-posta ve şifreni kontrol et.");
      const version=epoch,verified=await verifyAccount();
      if(version!==epoch)throw Error("Oturum değişti. Tekrar giriş yap.");
      account=verified;message.textContent="";accountModal.hidden=true;
    }catch(err){account=null;try{await client.auth.signOut({scope:"local"});}catch(_){}message.textContent=err.message||"Giriş yapılamadı.";}
    finally{form.elements.password.value="";busy=false;renderAccount();}
  }
  async function signOut(){
    if(busy||!client)return;
    busy=true;renderAccount();message.textContent="Çıkış yapılıyor...";
    try{const {error}=await client.auth.signOut({scope:"local"});if(error)throw error;account=null;message.textContent="Çıkış yapıldı.";}
    catch(_){message.textContent="Çıkış tamamlanamadı. Tekrar dene.";accountModal.hidden=false;}
    finally{busy=false;renderAccount();}
  }
  async function initAccount(){
    try{
      if(!window.supabase?.createClient)await new Promise((resolve,reject)=>{
        const script=document.createElement("script"),timeout=setTimeout(()=>reject(Error("Giriş hizmeti zaman aşımı.")),15000);
        script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
        script.onload=()=>{clearTimeout(timeout);resolve();};script.onerror=()=>{clearTimeout(timeout);reject(Error());};
        document.head.appendChild(script);
      });
      client=window.supabase.createClient("https://uugkawqalmdjovzgyrkn.supabase.co","sb_publishable_wwoa8FRqOkjEt4tk4LaLLg_hZV_kXH8");
      client.auth.onAuthStateChange((event,session)=>{
        if(event==="SIGNED_OUT"){epoch++;account=null;if(ready&&!busy)renderAccount();}
        else if(event==="SIGNED_IN"&&ready&&!busy&&(!account||account.id!==session?.user?.id)){
          const version=++epoch;account=null;ready=false;renderAccount();
          setTimeout(async()=>{try{const verified=await verifyAccount();if(version===epoch)account=verified;}catch(_){}finally{ready=true;renderAccount();}},0);
        }
      });
      const {data,error}=await client.auth.getSession();
      if(error)throw error;
      if(data?.session){const version=epoch,verified=await verifyAccount(data.session.user?.id);if(version===epoch)account=verified;}
    }catch(_){account=null;if(client){try{await client.auth.signOut({scope:"local"});}catch(_){}}}
    finally{ready=true;renderAccount();}
  }
  accountButton.addEventListener("click",openAccount);
  $("portal-account-close").addEventListener("click",()=>{accountModal.hidden=true;});
  accountModal.addEventListener("click",e=>{if(e.target===accountModal)accountModal.hidden=true;});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")accountModal.hidden=true;});
  // The shared shell stays mounted on these routes. Calculators and reference
  // tables retain their document-based scripts until they have explicit lifecycle hooks.
  const fastRoutes=new Set(["home","p-bireysel-ordular","p-bireysel-ordu-arsivi","p-bireysel-rakipler","p-bireysel-operasyon-kurgu","p-hesap-profilim","p-hesap-oyun-dunyalarim"]);
  // Both raid documents load the same assets and own their module lifecycle.
  if(page.path.startsWith('/portal/harita/')){
    fastRoutes.clear();
    for(const p of data.pages)if(p.path.startsWith('/portal/harita/'))fastRoutes.add(p.id);
  }
  if(raidPages.has(page.id)){
    fastRoutes.clear();
    for(const id of raidPages)fastRoutes.add(id);
  }
  const routeFor=path=>byPath(path.endsWith("/")?path:path+"/");
  function draftOpen(){
    if(!armyModule)return false;
    if(armyModule.querySelector('#pt-note')?.value.trim())return true;
    return !!armyModule.querySelector('[id^="modal-"]:not(.hidden),#sihirbaz-adim-2:not(.hidden),#sihirbaz-adim-3:not(.hidden)');
  }
  function switchPage(next){
    if(next.id===page.id)return;
    ++armyRevision;armyScope=null;
    if(armyCleanup)armyCleanup();armyCleanup=null;
    if(homeCleanup)homeCleanup();homeCleanup=null;
    page=next;document.body.dataset.page=page.id;
    document.title=page.kind==="home"?"AhirTools | Travian Araçları":page.title+" | AhirTools";
    const description=document.querySelector('meta[name="description"]');
    if(description)description.content=page.description||"Travian hesaplayıcıları, tabloları ve birlik yönetimi araçları.";
    document.querySelector(".top-breadcrumbs").innerHTML=breadcrumbs();
    const main=document.querySelector(".page-content");
    main.innerHTML=pageHeading()+pageContent();
    profileContent=$("portal-profile-content");legacyLink=$("legacy-module-link");armyModule=$("portal-army-module");
    for(const link of sidebar.querySelectorAll(".nav-leaf")){
      const active=link.getAttribute("href")===page.path;
      link.classList.toggle("active",active);
      if(active){link.setAttribute("aria-current","page");let parent=link.parentElement;while(parent&&parent!==sidebar){if(parent.tagName==="DETAILS")parent.open=true;parent=parent.parentElement;}}
      else link.removeAttribute("aria-current");
    }
    closeMenu();modal.hidden=true;accountModal.hidden=true;
    if(page.kind==="home")homeCleanup=initHomeSlides();
    if(worldReady)renderWorlds();
    renderAccount();
    if(window.lucide)window.lucide.createIcons();
    window.scrollTo(0,0);
  }
  document.addEventListener("click",event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||busy)return;
    const link=event.target instanceof Element?event.target.closest("a[href]"):null;
    if(!link||link.hasAttribute("download")||(link.target&&link.target!=="_self"))return;
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||url.search||url.hash||!fastRoutes.has(page.id))return;
    const next=routeFor(url.pathname);
    if(!next||!fastRoutes.has(next.id))return;
    if(link.classList.contains("brand")&&next.id===page.id)return;
    event.preventDefault();
    if(next.id===page.id){closeMenu();return;}
    if(draftOpen()&&!confirm("Kaydedilmemiş form veya operasyon kurgusu kapanacak. Sayfa değiştirilsin mi?"))return;
    history.pushState({ahirPortal:true},"",next.path);
    switchPage(next);
  });
  window.addEventListener("popstate",()=>{
    const next=routeFor(location.pathname);
    if(location.search||location.hash||!next||!fastRoutes.has(page.id)||!fastRoutes.has(next.id)){location.reload();return;}
    switchPage(next);
  });
  // Fetch module code alongside account and world checks rather than serially.
  if(armyModule)loadArmyEngine().catch(()=>{});
  renderRaidModule();
  loadWorlds();initAccount();

})();

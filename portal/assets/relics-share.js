(function(root){
'use strict';
const duration=seconds=>root.AHIR_DISTANCE.duration(seconds);
const label=t=>[t.kind,t.size].filter(Boolean).join(' · ');
function text(list,world){
  return ['*Tılsım planı · '+world.name+'*',...list.map(({army:a,item:t,seconds},i)=>
    `*${i+1}. ${a.name}* · ${duration(seconds)}\n${a.village} (${a.coord}) → ${t.name} (${t.key})\n${label(t)} · TY ${a.arena} · ${a.speed} alan/sa · Pabuç %${a.boots*25}`),
    'Kahramanla saldırı · Süreler tek yön tahminidir.'].join('\n\n');
}
function image(list,world){
  const canvas=document.createElement('canvas');
  const single=list.length===1,cols=Math.ceil(list.length/28),rows=Math.ceil(list.length/cols);
  const width=1080,height=single?292:156;
  canvas.width=width*cols;canvas.height=166+height*rows+82;
  const ctx=canvas.getContext('2d');
  const mint='#40e2b6',white='#f4f8ff',dim='#b4c4dc',gold='#ffd18a';
  function panel(x,y,w,h,color,r=0){
    ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function line(value,x,y,size,color,max,bold=600){
    ctx.fillStyle=color;ctx.font=bold+' '+size+'px "Segoe UI",Arial,sans-serif';
    ctx.fillText(String(value),x,y,max);
  }
  panel(0,0,canvas.width,canvas.height,'#080e1b');
  for(let c=0;c<cols;c++){
    const x=c*width;
    panel(x+40,40,7,85,mint,3);
    line('AHIRTOOLS    /    '+world.name,x+70,65,24,mint,670);
    line(single?'Tılsım görevi':'Tılsım planı',x+68,121,45,white,695,750);
    line(single?'01   /   01':list.length+' atama',x+828,102,30,dim,206);
    line('Kahramanla saldırı   •   Tek yön tahmini yol süresi',x+44,canvas.height-34,25,dim,967);
  }
  list.forEach(({army:a,item:t,seconds},i)=>{
    const x=Math.floor(i/rows)*width,y=166+(i%rows)*height;
    panel(x+36,y,1008,height-12,'#132137',20);
    if(single){
      line(a.name,x+68,y+59,42,white,660,750);
      line(duration(seconds),x+800,y+59,39,mint,212,700);
      line(a.village+'  ('+a.coord+')',x+68,y+107,31,dim,920);
      line('→  '+t.name,x+68,y+170,38,gold,675);
      line('('+t.key+')',x+800,y+170,35,gold,210);
      line(label(t)+'    /    TY '+a.arena+'    /    '+a.speed+' alan/sa    /    Pabuç %'+a.boots*25,x+68,y+234,27,dim,925);
    }else{
      line(String(i+1).padStart(2,'0'),x+59,y+53,25,mint,55);
      line(a.name,x+121,y+53,34,white,410,700);
      line(a.village+'  ('+a.coord+')',x+121,y+104,24,dim,395);
      line(t.name,x+550,y+53,30,gold,460);
      line('('+t.key+')',x+550,y+104,28,white,210);
      line(duration(seconds),x+811,y+104,29,mint,200);
    }
  });
  return canvas;
}
async function copyImage(canvas){
  const blob=new Promise((resolve,reject)=>canvas.toBlob(data=>data?resolve(data):reject(Error('PNG')),'image/png'));
  await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
}
function tasks(list,departure){
  if(!list.length||list.length>100)throw Error('Tek seferde 1–100 görev gönderilebilir.');
  return list.map(({army:a,item:t,seconds})=>{
    if(!a.owner)throw Error(a.name+' için bağlı grup üyesi yok.');
    if(seconds<=0)throw Error('Çıkış ve hedef koordinatlarını kontrol et.');
    return {atanan_uye_id:a.owner,gorev:{
      saldiran_oyuncu:a.name,saldiran_koordinat:'('+a.coord+')',
      hedef_oyuncu:t.name,hedef_koordinat:'('+t.key+')',saldiri_turu:'Tılsım',
      asker_hizi:String(a.speed),papuc:'%'+a.boots*25,tilsim:'1x',turnuva_yeri:a.arena,saldiri_sayisi:1,
      sure:duration(seconds),cikis_saati:new Date(departure).toISOString(),varis_saati:new Date(departure+1000*seconds).toISOString(),
      oyuncu_notu:label(t)+' · Kahramanla saldırı · '+(a.catapults?'Mancınık desteğini kontrol et':'Mancınık desteği gerekli')
    }};
  });
}
root.AhirRelicShare={text,image,copyImage,tasks};
})(typeof window==='undefined'?globalThis:window);

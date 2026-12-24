(()=>{
  'use strict';
  const root=document.querySelector('.rt');
  const el=id=>root.querySelector('#rt-'+id);
  const fields=[...root.querySelectorAll('input')],sound=el('sound'),error=el('error');
  const title=document.title,alarmLength=65000;
  let phase='idle',duration=360000,left=duration,end=0,updateId;
  let context,buffer,source,revision=0;
  const parts=s=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60];
  const format=ms=>parts(Math.ceil(ms/1000)).map(n=>String(n).padStart(2,'0')).join(':');
  const clock=t=>new Date(t).toLocaleTimeString('tr-TR',{hour12:false});
  function silence(){
    revision++;
    if(source){source.stop();source.disconnect();source=null;}
  }
  // Schedule on the audio clock so background tab throttling cannot delay the alarm.
  async function play(preview=false){
    silence();
    const ticket=revision;
    error.textContent='';
    try{
      context??=new AudioContext();
      const ready=context.resume();
      buffer??=fetch('/portal/assets/raid-alarm.wav').then(r=>{
        if(!r.ok)throw Error();
        return r.arrayBuffer();
      }).then(data=>context.decodeAudioData(data));
      const [clip]=await Promise.all([buffer,ready]);
      if(ticket!==revision)return;
      source=context.createBufferSource();
      source.buffer=clip;
      source.playbackRate.value=Number(sound.value);
      source.loop=!preview;
      source.connect(context.destination);
      const when=context.currentTime+(preview?0:Math.max(0,end-Date.now())/1000);
      source.start(when);
      if(!preview)source.stop(when+alarmLength/1000);
    }catch{
      buffer=null;
      if(ticket===revision)error.textContent='Ses açılamadı. Sekmenin ses iznini kontrol edip tekrar dene.';
    }
  }
  function paint(){
    const value=format(left);
    el('time').textContent=value;
    el('progress').style.strokeDashoffset=phase==='done'?0:1-left/(duration||1);
    el('end').textContent=phase==='paused'?'Beklemede':phase==='done'?'Bitiş '+clock(end):'Alarm '+clock(phase==='idle'?Date.now()+left:end);
    document.title=phase==='idle'?title:(phase==='done'?'Yağma zamanı!':value)+' · AhirTools';
  }
  function change(next){
    clearInterval(updateId);
    root.dataset.phase=phase=next;
    const idle=phase==='idle';
    el('fields').disabled=sound.disabled=el('test').disabled=!idle;
    el('start').hidden=!idle;
    root.querySelector('.rt-actions').hidden=idle;
    el('status').textContent={idle:'Hazır',running:'Kalan süre',paused:'Duraklatıldı',done:'Yağma zamanı!'}[phase];
    el('pause').textContent=phase==='done'?'Süreyi değiştir':phase==='paused'?'Devam et':'Duraklat';
    el('stop').textContent=phase==='done'?'Kapat':'Durdur';
    if(phase==='running'||idle)updateId=setInterval(tick,idle?1000:250);
    paint();
  }
  function tick(){
    if(phase==='running'){
      left=Math.max(0,end-Date.now());
      if(!left)return change('done');
    }
    paint();
  }
  function start(ms){
    left=ms;
    end=Date.now()+ms;
    play();
    change('running');
  }
  function stop(){
    silence();
    left=duration;
    change('idle');
  }
  function edit(){
    const [h,m,s]=fields.map(f=>Number(f.value));
    duration=left=fields.every(f=>f.validity.valid)?(h*3600+m*60+s)*1000:0;
    el('start').disabled=!duration;
    for(const b of root.querySelectorAll('.rt-quick button'))b.setAttribute('aria-pressed',duration===Number(b.value)*60000);
    paint();
  }
  function setTime(seconds){
    parts(seconds).forEach((n,i)=>fields[i].value=n);
    edit();
  }
  for(const n of [5,6,10,15,30]){
    const button=document.createElement('button');
    button.type='button';button.value=n;button.textContent=n+' dk';
    button.onclick=()=>setTime(n*60);
    root.querySelector('.rt-quick').append(button);
  }
  const key='ahir-raid-timer-v1';
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved?.seconds>0&&saved.seconds<86400&&Number.isInteger(saved.seconds))setTime(saved.seconds);
    if(['1','0.75','1.25'].includes(saved?.tone))sound.value=saved.tone;
  }catch{}
  el('fields').oninput=edit;
  el('settings').onsubmit=e=>{
    e.preventDefault();
    if(!duration||phase!=='idle')return;
    try{localStorage.setItem(key,JSON.stringify({seconds:duration/1000,tone:sound.value}));}catch{}
    start(duration);
  };
  el('test').onclick=()=>play(true);
  sound.onchange=silence;
  el('restart').onclick=()=>start(duration);
  el('stop').onclick=stop;
  el('pause').onclick=()=>{
    if(phase==='done'){stop();fields[1].select();return;}
    if(phase==='paused')return start(left);
    tick();
    if(phase==='running'){silence();change('paused');}
  };
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pagehide',stop);
  edit();
  change('idle');
})();

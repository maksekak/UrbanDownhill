'use strict';
// Локальная мастерская прототипа. MP3 не отправляется в сеть и не нужен в релизе.
const bikeClips=(()=>{
 const rate=24000,key='urban-clips-v1',slots=['hub','chain'],names=['Втулка','Цепь'];
 let bank={},rev=0,candidates=[],preview,ctx;
 const box=document.createElement('details');box.innerHTML=`<summary>Записи велосипеда</summary><p>Выбери bike-freewheel-161966.mp3 из audio-source. Игра сама подберёт звук для свободного хода и педалирования. Ниже можно изменить выбор вручную.</p><input type="file" accept="audio/mpeg,.mp3" style="max-width:100%"><p role="status"></p><div class="choices"></div><button type="button">Остановить</button> <button type="button">Удалить записи</button>`;
 document.getElementById('sliders').append(box);
 const status=box.querySelector('[role=status]'),choices=box.querySelector('.choices'),file=box.querySelector('input'),[stop,clear]=box.querySelectorAll('button');
 function pack(a){let str='';for(let i=0;i<a.length;i++)str+=String.fromCharCode(128+Math.round(a[i]*126));return btoa(str);}
 function unpack(str){if(typeof str!=='string'||str.length>100000)throw Error();const raw=atob(str);if(raw.length<rate)throw Error();return Float32Array.from(raw,ch=>(ch.charCodeAt(0)-128)/126);}
 function show(note=''){status.textContent=slots.map((s,i)=>names[i]+': '+(bank[s]?bank[s].time+' с':'синтез')).join(' · ')+' '+note;}
 try{const old=JSON.parse(localStorage.getItem(key)||'{}');for(const s of slots)if(old[s])bank[s]={time:old[s].time,a:unpack(old[s].data)};}catch{}show();
 function save(){rev++;try{const data={};for(const s of slots)if(bank[s])data[s]={time:bank[s].time,data:pack(bank[s].a)};localStorage.setItem(key,JSON.stringify(data));show('Сохранено.');}catch{show('Только до перезагрузки.');}}
 function halt(){if(preview){preview.stop();preview.disconnect();preview=null;}}
 stop.onclick=halt;clear.onclick=()=>{halt();bank={};save();};
 document.getElementById('close').addEventListener('click',halt);document.addEventListener('visibilitychange',halt);box.ontoggle=()=>{if(!box.open)halt();};
 function make(c,a){const b=c.createBuffer(1,a.length,rate);b.getChannelData(0).set(a);return b;}
 function listen(a){halt();ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();preview=ctx.createBufferSource();preview.buffer=make(ctx,a);preview.loop=true;const g=ctx.createGain();g.gain.value=.35;preview.connect(g).connect(ctx.destination);preview.start();preview.stop(ctx.currentTime+5);}
 // 2 секунды, 60 мс перекрытия на шве. Убираем гул и ограничиваем пики.
 function cut(x,start){const n=rate*2,f=1440,a=new Float32Array(n+f);let prev=0,sum=0,peak=0;
  for(let i=0;i<a.length;i++){const z=x[start+i];prev+=.045*(z-prev);a[i]=z-prev;}
  for(let i=0;i<n;i++){if(i<f){const t=i/f*Math.PI/2;a[i]=a[i]*Math.sin(t)+a[n+i]*Math.cos(t);}sum+=a[i]*a[i];peak=Math.max(peak,Math.abs(a[i]));}
  const k=Math.min(.96/(peak+1e-7),.16/Math.sqrt(sum/n+1e-10));for(let i=0;i<n;i++)a[i]*=k;return a.slice(0,n);
 }
 function select(x){const found=[];for(let pos=0;pos+rate*2+1440<x.length;pos+=rate/2){let sum=0,sq=0,hi=0,peak=0;
  for(let j=0;j<40;j++){let energy=0;for(let i=pos+j*1200;i<pos+(j+1)*1200;i+=3){const a=x[i];energy+=a*a;hi+=Math.abs(a-x[i+1]);peak=Math.max(peak,Math.abs(a));}const rms=Math.sqrt(energy/400);sum+=rms;sq+=rms*rms;}
  if(sum>.014&&hi>1)found.push({pos,score:40*sq/(sum*sum)+.002*peak*40/sum});}
  const best=[];for(const row of found.sort((a,b)=>a.score-b.score)){if(best.every(b=>Math.abs(b.time-row.pos/rate)>6))best.push({time:row.pos/rate,a:cut(x,row.pos)});if(best.length===8)break;}return best;
 }
 function render(){choices.replaceChildren();for(const clip of candidates){const row=document.createElement('p');row.textContent=clip.time+' с ';for(const [i,title] of ['▶',...names].entries()){const b=document.createElement('button');b.type='button';b.textContent=title;b.style.cssText='font-size:12px;padding:6px;margin:2px';b.onclick=()=>{if(!i)return listen(clip.a);halt();bank[slots[i-1]]=clip;save();};row.append(b);}choices.append(row);}}
 // Эвристика: ищем ритмичные щелчки в огибающей высоких частот.
 function ticks(a){const e=new Float32Array(a.length/24);let avg=0;
  for(let i=1;i<a.length;i++)e[Math.floor(i/24)]+=Math.abs(a[i]-a[i-1]);
  for(const v of e)avg+=v/e.length;
  let power=0,best=0;for(let i=0;i<e.length;i++){e[i]-=avg;power+=e[i]*e[i];}
  for(let lag=5;lag<=55;lag++){let r=0;for(let i=lag;i<e.length;i++)r+=e[i]*e[i-lag];best=Math.max(best,r/(power+1e-9));}
  return best*Math.min(1,Math.sqrt(power/e.length)/(avg+1e-7));
 }
 async function load(src){halt();file.disabled=true;clear.disabled=true;choices.replaceChildren();status.textContent='Автоподбор звуков…';try{
  if(src.size>16*1024*1024)throw Error();const offline=new OfflineAudioContext(1,1,rate);const decoded=await offline.decodeAudioData(await src.arrayBuffer());candidates=select(decoded.getChannelData(0));
  for(const clip of candidates)clip.pulse=ticks(clip.a);
  candidates.sort((a,b)=>b.pulse-a.pulse);render();
  if(candidates.length<2){show('Мало подходящих фрагментов. Настройки не изменены.');return;}
  const hub=candidates[0],chain=candidates[candidates.length-1];bank={hub,chain};save();
 }catch{show('Не удалось обработать MP3. Выбери исходник проекта на ПК.');}finally{file.value='';file.disabled=false;clear.disabled=false;}}
 file.onchange=()=>{if(file.files[0])load(file.files[0]);};
 function mixer(c,out){let seen=-1,voices={};return function(v,pushing,moving,speed,amount){
  if(seen!==rev){for(const obj of Object.values(voices)){obj.s.stop();obj.g.disconnect();}voices={};seen=rev;for(const id of slots){if(!bank[id])continue;const s=c.createBufferSource(),g=c.createGain();g.gain.value=0;s.buffer=make(c,bank[id].a);s.loop=true;s.connect(g).connect(out);s.start();voices[id]={s,g};}}
  for(const id of slots){const obj=voices[id];if(!obj)continue;const hub=id==='hub',active=hub?!pushing:pushing;obj.g.gain.setTargetAtTime(active?amount*moving*(.045+.055*speed):0,c.currentTime,.025);obj.s.playbackRate.setTargetAtTime(hub?.66+.8*speed:.73+.52*speed,c.currentTime,.05);}
  return voices[pushing?'chain':'hub']?amount:0;
 };}
 return {mixer};
})();
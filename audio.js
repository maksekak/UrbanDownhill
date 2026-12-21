'use strict';
// Базовый синтез + необязательные локальные петли трансмиссии.
function createBikeAudio(){
 const AC=window.AudioContext||window.webkitAudioContext;
 const c=new AC(),sr=c.sampleRate,rand=()=>Math.random()*2-1;
 const sat=x=>Math.min(1,Math.max(0,x));
 function gain(out,value=0){const n=c.createGain();n.gain.value=value;n.connect(out);return n;}
 const targets=new WeakMap();function set(param,x,t=.035){if(targets.get(param)===x)return;targets.set(param,x);param.setTargetAtTime(x,c.currentTime,t);}
 const limiter=c.createDynamicsCompressor();limiter.threshold.value=-10;limiter.knee.value=6;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.15;limiter.connect(c.destination);
 const main=gain(limiter),air=gain(main),road=gain(main),drive=gain(main),brakes=gain(main),frame=gain(main);
 function buffer(seconds,fn){const b=c.createBuffer(1,Math.ceil(sr*seconds),sr),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=fn(i/sr,i);return b;}
 function loop(b,out){const src=c.createBufferSource();src.buffer=b;src.loop=true;src.connect(out);src.start();return src;}
 function texture(out,type,f,q){const g=gain(out),filter=c.createBiquadFilter();filter.type=type;filter.frequency.value=f;filter.Q.value=q;filter.connect(g);
  loop(buffer(2,rand),filter);return (level,hz)=>{set(g.gain,level);set(filter.frequency,hz);};}
 const wind=texture(air,'lowpass',160,1),rubber=texture(road,'bandpass',350,.9),tread=texture(road,'bandpass',1700,1.2),corner=texture(road,'bandpass',950,1.7);
 const pads=texture(brakes,'bandpass',1900,1.8),scrape=texture(frame,'bandpass',600,.8);
 const rotor=texture(brakes,'bandpass',1850,12),grit=texture(road,'bandpass',630,1.1);
 // Корпус втулки резонирует на одной частоте даже при изменении оборотов.
 const shell=c.createBiquadFilter();shell.type='lowpass';shell.frequency.value=3300;shell.Q.value=1.5;shell.connect(drive);
 // Короткие затухающие резонансы. Периодические дорожки создаются один раз,
 // чтобы даже при 30 FPS отдельные щелчки не привязывались к кадрам.
 function ring(t,hz,decay){return Math.sin(2*Math.PI*hz*t)*Math.exp(-t/decay);}
 function pattern(out,count,hz,voice,jitter=0){
  const a=new Float32Array(count),offset=new Float32Array(count);for(let j=0;j<count;j++){a[j]=.86+.14*rand();offset[j]=jitter*(1+rand());}
  const b=buffer(count/hz,t=>{const j=Math.floor(t*hz)%count,u=(t*hz%1-offset[j])/hz;return u<0?0:a[j]*voice(u,j);});
  const g=gain(out),s=loop(b,g);return (level,rate)=>{set(g.gain,level,.019);set(s.playbackRate,Math.max(.025,rate),.015);};
 }
 const hub=pattern(shell,216,144,(t,j)=>(j%6===0?1:.73)*(.78*rand()*Math.exp(-t*1700)+.25*ring(t,1960,.0011)+.15*ring(t,3260,.0008)),.036);
 const chain=pattern(drive,64,40,(t,j)=>(.76+.24*Math.cos(j*Math.PI/8))*(.4*rand()*Math.exp(-t*550)+.47*ring(t,1190,.003)+.26*ring(t,2680,.002)+.17*ring(t,420,.004)),.04);
 const stones=pattern(road,48,48,(t)=>.65*ring(t,144+rand()*4,.005)+.36*rand()*Math.exp(-t*215)+.23*ring(t,470,.003),.09);
 const steps=pattern(road,36,36,t=>.84*ring(t,95,.007)+.33*ring(t,222,.004)+.32*rand()*Math.exp(-t*280));
 const slap=pattern(frame,24,18,(t,j)=>(j%3===0?1:.52)*(.4*rand()*Math.exp(-t*425)+.48*ring(t,690,.005)+.35*ring(t,1630,.004)),.27);
 const click=buffer(.06,t=>.6*ring(t,1030,.004)+.38*ring(t,360,.009)+rand()*.5*Math.exp(-t*450));
 const bump=buffer(.21,t=>.74*ring(t,90,.041)+.38*ring(t,260,.016)+rand()*.4*Math.exp(-t*45));
 const crash=buffer(.31,t=>.8*ring(t,76,.056)+.38*ring(t,342,.035)+.22*ring(t,930,.028)+rand()*.7*Math.exp(-t*24));
 function shot(b,out,level,rate=1,side=0){const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate*(1+.045*rand());const g=gain(out,level);
  if(side&&c.createStereoPanner){const pan=c.createStereoPanner();pan.pan.value=.58*side;s.connect(pan).connect(g);}else s.connect(g);
  s.onended=()=>{s.disconnect();g.disconnect();};s.start();}
 const recorded=typeof bikeClips!=='undefined'?bikeClips.mixer(c,drive):()=>0;
 // Короткие непериодические всплески трения. Буферы создаются один раз.
 function squeal(hz,duration,drop){let phase=0,flutter=0;return buffer(duration,t=>{
  const u=t/duration;flutter=.985*flutter+.015*rand();phase+=2*Math.PI*hz*(1-drop*u+.023*Math.sin(91*t)+.17*flutter)/sr;
  return Math.sin(Math.PI*u)**2*(.65+.25*Math.sin(139*t)+flutter)*(.59*Math.sin(phase)+.18*Math.sin(2*phase)+.16*rand());
 });}
 const chirp=squeal(2070,.145,.055),skid=squeal(885,.24,.28);
 const groundHit=buffer(.36,t=>.86*ring(t,64,.076)+.33*ring(t,126,.048)+.52*rand()*Math.exp(-21*t));
 const frameClank=buffer(.48,t=>{
  const clang=u=>u<0?0:.47*ring(u,438,.066)+.29*ring(u,1137,.087)+.22*ring(u,2410,.035)+.39*rand()*Math.exp(-82*u);
  return clang(t)+.61*clang(t-.083)+.31*clang(t-.197);
 });
 let last=null,hitAt=-1,nextPad=0,nextSlip=0,timer;
 let slipArmed=true,quietSince=null;
 function stop(){set(main.gain,0,.009);last=null;hitAt=-1;nextPad=nextSlip=0;clearTimeout(timer);timer=setTimeout(()=>{if(c.state==='running')c.suspend().catch(()=>{});},100);}
 function update(r,p,cfg,pedal,brake){
  const v=r.v,x=sat(v/26),moving=sat(v/2),load=Math.abs(r.steer)*sat(v/10),speed=Math.sqrt(x),t=r.elapsed;
  const stairs=p.type==='stairs',stone=p.type==='stone',rough=stairs?1.5+.38*Math.sin(r.s*13):stone?1.25:1;
  const offset=Number.isFinite(r.d)?r.d:0;
  // У площадок Мегаполиса нет ширины дороги: оставляем базовый шум ветра.
  const edge=p.w>0?Math.abs(offset)/p.w:0;
  const pushing=pedal&&!brake,rolling=moving*speed,side=Math.sign(offset);
  set(main.gain,cfg.sound);set(air.gain,cfg.wind);set(road.gain,cfg.tires);set(drive.gain,cfg.gears);set(brakes.gain,cfg.pads);set(frame.gain,cfg.impacts);
  wind(x**1.5*rough*(.55+.25*edge),160+v*32*rough);
  const grain=.52+.21*Math.sin(1.73*r.s)+.16*Math.sin(.61*r.s)+.11*Math.sin(4.31*r.s);
  rubber(rolling*(.19+.065*load)*(stone?1.35:1)*(.9+.2*grain),220+v*14);
  grit(rolling*grain*(stone?.105:stairs?.072:.038),410+v*14+130*grain);
  tread(rolling*(stairs?.047:stone?.092:.064)*(1+.08*Math.sin(r.s*2.8)),1050+v*52);
  const lateral=Math.abs(Math.tan(r.lean))*15/Math.max(1,cfg.grip),pressure=brake?sat(cfg.brake/15):0;
  // Тихий шорох под нагрузкой, один скрип на предельный манёвр.
  if(!last||t<last.t){slipArmed=true;quietSince=null;nextSlip=0;}
  const demand=lateral*(1+.16*pressure);
  const slip=sat((demand-.68)/.4)*sat((v-8)/8);
  corner(rolling*slip*(stairs?.025:.085),540+v*22+120*grain);
  if(lateral<.4){
   if(quietSince===null)quietSince=t;
   if(t-quietSince>.35)slipArmed=true;
  }else quietSince=null;
  if(slipArmed&&demand>.94&&load>.86){
   slipArmed=false;
   if(!stairs&&!r.contact&&v>(brake?11:16)&&t>=nextSlip){
    shot(skid,road,(stone?.062:.085)*(.6+.4*slip),.87+.16*x+.13*rand());
    nextSlip=t+2.2;
   }
  }
  // Частота стыков зависит от пройденной вдоль улицы дистанции, а не от FPS.
  const ds=last&&t>last.t?Math.min(40,Math.abs(r.s-last.s)/(t-last.t)):v/Math.hypot(1,p.g);
  stones(stone?.139*rolling:0,ds/12);steps(stairs?.225*rolling:0,ds/12);
  slap(rolling*(stairs?.126:stone?.058:.005),.56+ds/26);
  // Колесо 2.25 м, 36 зацепов. При педалировании вместо храповика слышна цепь.
  const dry=1-recorded(v,pushing,moving,speed,sat(cfg.recorded??.8));
  hub(pushing?0:dry*moving*(.048+.036*speed),v/9);
  chain(pushing?.118*moving*dry:0,.46+.92*sat(v/18));
  const bite=pressure*moving*(.82+.18*Math.sin(r.s*2.793));
  pads(bite*(.17+.07*load+.065*grain),880+v*49+140*grain);
  if(brake&&v>1.2&&t>=nextPad){shot(chirp,brakes,bite*(.055+.068*(1-x)),.92+.12*grain);nextPad=t+.34+Math.random()*.57;}
  rotor(brake?rolling*(.025+.082*grain)*(.72+.28*Math.sin(r.s*2.793)):0,1780+135*grain+62*load);
  let drag=0;
  if(r.fallFx){
   const fx=r.fallFx,{ground,dir,power,landing}=fx,age=r.fall-ground;
   if(!fx.struck){
    fx.struck=true;
    if(r.fall<.15)shot(crash,frame,.26+.38*power,landing?.74:1.04,dir);
   }
   if(age>=0){
    if(!fx.down){
     fx.down=true;
     if(age<.13)shot(groundHit,frame,.4+.36*power,stone?1.1:.93,dir*.4);
    }
    if(age>.075&&!fx.rattle){
     fx.rattle=true;
     if(age<.22)shot(frameClank,frame,.18+.24*power,stairs?1.16:1,dir);
    }
    drag=power*(stone||stairs?.44:.31)*Math.max(0,1-age/.73)**2*(1+.15*Math.sin(76*age));
   }
  }
  scrape(r.fallFx?drag:r.contact?.18*rolling:0,r.fallFx?380+1700*drag:430+v*31);
  if(last){
   if(last.brake!==brake)shot(click,brakes,brake?.105:.061,brake?1.1:.83);
   if(last.pushing!==pushing&&moving>.5)shot(click,drive,.092,pushing?.69:1.22);
   if(last.type!==p.type&&(stairs||last.type==='stairs'))shot(bump,frame,.24*rolling,stairs?1.18:.84);
   if(!r.fallFx&&r.hits>last.hits&&t-hitAt>.095){shot(crash,frame,(.13+.47*r.hit)*moving,.95,side);hitAt=t;}
  }
  last={s:r.s,t,type:p.type,brake,pushing,hits:r.hits};
 }
 return {update,stop,resume:()=>{clearTimeout(timer);return c.resume();}};
}

'use strict';
if(window.THREE)startGame();else document.getElementById('info').textContent='Не удалось загрузить Three.js. Проверь интернет.';
function startGame(){
 const rival=makeRace();
 const $=id=>document.getElementById(id),draw=makeScene(rival.root,rival.colors),clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),ease=(x,y,k,dt)=>x+(y-x)*(-Math.expm1(-k*dt));
 const defaults={motion:.75,dust:0,rush:0,slide:1,resolution:80,gravity:1.18,brake:12,grip:15,sens:1,roll:.26,anticipate:.55,zoom:19,shake:.48,sound:.5,wind:1,tires:.8,gears:.8,recorded:.8,pads:.8,impacts:.8},cfg={...defaults},key='urban040-'+route.seed;
 let best=0;try{best=Number(localStorage.getItem(key))||0;const save=JSON.parse(localStorage.getItem('urban02cfg'));for(const k in cfg)if(Number.isFinite(save?.[k]))cfg[k]=save[k];}catch{}
 const reset=[];
 Object.assign(defaults,{streaks:1,fxPower:1});
 cfg.streaks=1;cfg.fxPower=1;
 try{const fx=JSON.parse(localStorage.getItem('urban02cfg'));if(fx?.airLines034!=null)cfg.streaks=Number(fx.airLines034===1);if(Number.isFinite(fx?.fxPower))cfg.fxPower=fx.fxPower;}catch{}
 const speedFX=setupSpeedFX(cfg,defaults,reset);
 // Графика 0.12: 0 — Низко (как 0.11), 1 — Средне, 2 — Высоко. Для телефонов по умолчанию Средне.
 defaults.quality=matchMedia('(pointer:coarse)').matches?1:2;cfg.quality=defaults.quality;let qualitySaved=false;
 try{const q=JSON.parse(localStorage.getItem('urban02cfg'))?.quality;if([0,1,2].includes(q)){cfg.quality=q;qualitySaved=true;}}catch{}
 const gfxHead=document.createElement('small');gfxHead.textContent='ГРАФИКА';$('sliders').append(gfxHead);
 const gfx=document.createElement('select');gfx.setAttribute('aria-label','Качество графики');gfx.style.cssText='display:block;margin:6px 0 10px;padding:6px;border-radius:8px;background:#163343;color:white';
 for(const [v,n] of [[0,'Низко · как 0.11'],[1,'Средне · свет, стекло, вода'],[2,'Высоко · плюс тонирование и пыль']])gfx.add(new Option(n,String(v)));
 function setQuality(v){cfg.quality=+v;gfx.value=String(cfg.quality);}gfx.onchange=()=>{setQuality(gfx.value);qualitySaved=true;};setQuality(cfg.quality);reset.push(()=>setQuality(defaults.quality));$('sliders').append(gfx);
 const mix=[['sound','Общая громкость'],['wind','Ветер'],['tires','Шины и покрытие'],['gears','Цепь и втулка'],['recorded','Доля записи'],['pads','Тормоза'],['impacts','Подвеска и удары']];
 const fxLabel=document.createElement('label');fxLabel.innerHTML='Интенсивность <output></output><input type="range" min="0" max="2" step="0.05">';$('sliders').append(fxLabel);
 const slider=fxLabel.querySelector('input');function strength(v){slider.value=v;cfg.fxPower=+slider.value;fxLabel.querySelector('output').value=Math.round(cfg.fxPower*100)+'%';}slider.oninput=()=>strength(slider.value);strength(cfg.fxPower);reset.push(()=>strength(defaults.fxPower));
 const cameraHead=document.createElement('small');cameraHead.textContent='УПРАВЛЕНИЕ И КАМЕРА';$('sliders').append(cameraHead);
 for(const [k,name,min,max,step] of [['resolution','Разрешение 3D, %',50,100,5],['gravity','Разгон',.6,1.8,.05],['brake','Тормоз',6,18,.5],['grip','Сцепление',8,22,.5],['slide','Выраженность заноса',0,1.5,.05],['sens','Руль',.5,1.6,.05],['roll','Наклон камеры',0,.55,.01],['anticipate','Взгляд по рулю',0,1,.05],['motion','Динамика камеры',0,1,.05],['zoom','Расширение обзора',0,25,1],['shake','Вибрация',0,1,.05],...mix.map(([k,n])=>[k,n,0,1,.05])]){
  if(k==='sound'){const head=document.createElement('small');head.textContent='ЗВУК • M — ВКЛ / ВЫКЛ';$('sliders').append(head);}
  const label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output');label.textContent=name;input.type='range';Object.assign(input,{min,max,step});label.append(out,input);$('sliders').append(label);
  function set(v){input.value=v;out.value=input.value;cfg[k]=+input.value;}input.oninput=()=>set(input.value);reset.push(()=>set(defaults[k]));set(cfg[k]);
 }
 $('reset').onclick=()=>reset.forEach(f=>f());
 const keys=new Set(),pointers=new Map(),buttons=[...document.querySelectorAll('[data-key]')];
 function held(k){if(keys.has(k))return true;if(pointers.size)for(const v of pointers.values())if(k===v)return true;return false;}
 function clear(){if(sport)rider.charge=0;keys.clear();pointers.clear();buttons.forEach(b=>b.classList.remove('down'));}
 for(const b of buttons){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.key);b.classList.add('down');};b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{pointers.delete(e.pointerId);if(!held(b.dataset.key))b.classList.remove('down');};b.oncontextmenu=()=>false;}
 let audio,muted=false;
 const mute=document.createElement('button');$('gear').before(mute);
 function syncMute(){mute.textContent=muted?'🔇':'🔊';mute.title=muted?'Включить звук (M)':'Выключить звук (M)';mute.setAttribute('aria-label',mute.title);mute.setAttribute('aria-pressed',String(muted));}
 function audioError(e){console.warn('Аудио недоступно',e);muted=true;audio?.stop();syncMute();}
 function sound(){if(muted)return;try{audio??=createBikeAudio();audio.resume().catch(audioError);}catch(e){audioError(e);}}
 mute.onclick=()=>{muted=!muted;syncMute();if(muted)audio?.stop();else sound();mute.blur();};syncMute();
 const format=t=>`${Math.floor(t/60)}:${(Math.floor(t*100)%6000/100).toFixed(2).padStart(5,'0')}`;
 const initial=()=>({s:0,d:0,v:0,yaw:0,slip:0,spin:0,breakaway:0,sway:0,pressure:0,rearPressure:0,traction:1,heading:0,steer:0,look:0,lean:0,hit:0,elapsed:0,peak:0,hits:0,contact:false,pitch:.26});
 function spawn(cp=0){const s=route.gates[cp],yaw=route.yaw[cp],x=route.spawn[cp],r={...initial(),cp,s,x,yaw,heading:yaw,pitch:route.at(s,x).g};return route.free?route.init(r):r;}
 let rider=spawn(),mode='ready',prev=0,acc=0,dirty=true;
 const place=route.meta?.name||(route.dam?'Плотина':'Ла-Коста'),raceName=route.meta?.title||(route.dam?'Сброс давления':'Линия прилива');
 document.title='Urban Downhill · '+place+' — '+raceName;
 $('tag').textContent='URBAN DOWNHILL / 0.23';const sector=document.querySelector('#hud small');sector.textContent=place.toUpperCase()+' / '+route.zones[0][1];
 const practice=document.createElement('select');practice.setAttribute('aria-label','Выбор стартового сектора');practice.style.cssText='display:block;margin:10px auto;padding:8px;max-width:100%;border-radius:8px;background:#163343;color:white';
 const maps=practice.cloneNode(false);maps.setAttribute('aria-label','Трасса');
 maps.add(new Option('Плотина · Сброс давления','ridge'));maps.add(new Option('Ла-Коста · Линия прилива','coast'));
 if(typeof extremeMaps!=='undefined')for(const [id,m] of Object.entries(extremeMaps))maps.add(new Option(m.name+' · '+(id==='skyline'?'Вертикальный квартал':m.title)+' · Экстрим',id));
 maps.value=route.extreme||(route.ridge?'ridge':'coast');maps.onkeydown=e=>e.stopPropagation();
 maps.onchange=()=>{const u=new URL(location.href);u.searchParams.set('track',maps.value);u.searchParams.delete('shot');location.href=u.href;};
 const training=route.ridge?route.zones.map(([z,name])=>[z,z?'Тренировка · '+name:'Полный заезд · на время']):[[0,'Полный заезд · на время'],[202,'Тренировка · Синий отель'],[380,'Тренировка · Рынок'],[479,'Тренировка · Старый город'],[648,'Тренировка · Фуникулёр'],[800,'Тренировка · Вылет и серпантин'],[1023,'Тренировка · Тоннель'],[1136,'Тренировка · Финальный спуск']];
 for(const [s,label] of training)practice.add(new Option(label,String(route.gates.indexOf(s))));
 const handling=practice.cloneNode(false);handling.setAttribute('aria-label','Физика управления');
 handling.add(new Option('Спорт · прыжки и занос','sport'));handling.add(new Option('Классика · управление 0.8','classic'));
 const level=practice.cloneNode(false);level.setAttribute('aria-label','Соперник');
 for(const [name,f] of [['Любитель',.78],['Спорт',.94],['Профи',1.12]])level.add(new Option(name,String(f)));
 level.onkeydown=e=>e.stopPropagation();
 const gapLabel=document.createElement('small');gapLabel.style.cssText='position:fixed;top:21%;left:3%;color:#fff4b0;text-shadow:0 1px 3px black;pointer-events:none;z-index:2';document.body.append(gapLabel);
 $('actions').before(maps,handling,practice);rival.mount(level);let startCP=0,sport=true,recordKey=key;
 function pickPhysics(){sport=handling.value==='sport';for(const b of buttons)if(['KeyS','ShiftLeft'].includes(b.dataset.key))b.hidden=!sport;recordKey=sport?'sport09-'+key:key;best=0;try{best=Number(localStorage.getItem(recordKey))||0;}catch{}}
 pickPhysics();handling.onchange=()=>{pickPhysics();menu('ready');};
 const change=document.createElement('button');change.textContent='К контрольной точке';$('actions').append(change);
 function recover(){if(rider.fall)return;const {cp,elapsed,hits,peak,meters}=rider;rider={...spawn(cp),elapsed:elapsed+2,hits,peak,meters};}
 change.onclick=()=>{recover();run(false);};addEventListener('keydown',e=>{if(mode==='run'&&e.code==='KeyC'&&!e.repeat)recover();});
 function menu(next){mode=next;if(next!=='run')audio?.stop();clear();dirty=true;acc=0;prev=performance.now();$('overlay').hidden=next==='run';$('again').hidden=next!=='pause';$('touch').hidden=next!=='run';change.hidden=next!=='pause';$('again').textContent='Старт с выбранной точки';
 $('title').textContent=next==='pause'?'Пауза':next==='finish'?'Финиш':raceName;$('play').textContent=next==='pause'?'Продолжить':next==='finish'?'Ещё заезд':'На старт';
 let msg=`${place} · ${route.length} м · Перепад ${Math.round(route.at(0).y-route.at(route.length).y)} м\nA / D или ← → — руль. W — педали. Пробел — задний тормоз. R — заново, Esc — пауза.\n${route.meta?.hint||'Выравнивай руль до вылета.'} C — возврат (+2 с).`;
 msg+='\nДержишь тормоз — возможна блокировка колеса. Сильный удар — рестарт.';
 change.disabled=!!rider.fall;
 handling.style.display=next==='pause'||next==='run'?'none':'block';
 if(sport)msg+='\nЗажми Shift и отпусти для прыжка. В полёте: W — нос вниз, S — вверх, A/D — крен.';
 practice.hidden=next==='run';practice.style.display=practice.hidden?'none':'block';
 if(next==='finish'&&startCP)msg=`Тренировка · ${route.length-route.gates[startCP]} м до финиша\n${format(rider.elapsed)} · Касаний: ${rider.hits} · ${Math.round(rider.peak*3.6)} км/ч макс.\nРекорд полного заезда не меняется.`;
 if(next==='finish'&&!startCP){
  const record=!best||rider.elapsed<best;let warning='';
  if(record){best=rider.elapsed;try{localStorage.setItem(recordKey,String(best));}catch{warning=' · время не сохранено';}}
  msg=`${record?'Личный рекорд! ':''}${format(rider.elapsed)} · ${rival.finish(rider,record)}${warning}\nСредняя по трассе: ${(3.6*route.length/rider.elapsed).toFixed(1)} км/ч (со штрафами)\nМаксимум: ${Math.round(rider.peak*3.6)} км/ч · Касаний: ${rider.hits}`;
 }
 rival.menu(next,best,format);
 maps.style.display=level.style.display=handling.style.display;
 if(next==='finish'){rival.advance(rider.elapsed);msg+='\n'+rival.result(rider.elapsed);}
 if(next==='pause')msg=`Пройдено ${Math.floor(rider.s)} из ${route.length} м.`;
 if(route.free){msg=msg.replace('526 м ·','Свободный маршрут ·').replace(/Средняя по трассе: [^\n]+/,'Проехал: '+Math.round(rider.meters)+' м').replace(/Тренировка · .* м до финиша/,'Тренировка');if(next==='pause')msg=rider.floor.name+' · '+Math.round(rider.meters)+' м в пути';}
 $('info').textContent=msg;$('actions').hidden=false;
 }
 function newRace(){rider=spawn(startCP);rival.reset(startCP,+level.value,rider,recordKey,best);}
 function run(restart){if(restart){audio?.stop();startCP=Math.max(0,Number(practice.value)||0);newRace();}sound();menu('run');document.activeElement?.blur();}
 function toggle(){if(mode==='run')menu('pause');else if(mode==='pause')run(false);}
 function settings(){if(mode==='run')menu('pause');$('panel').hidden=false;}
 $('play').onclick=()=>run(mode!=='pause');$('again').onclick=()=>run(true);$('pause').onclick=toggle;$('gear').onclick=$('settings').onclick=settings;
 $('close').onclick=()=>{$('panel').hidden=true;dirty=true;try{localStorage.setItem('urban02cfg',JSON.stringify({...cfg,airLines034:cfg.streaks}));}catch{}};
 addEventListener('keydown',e=>{if(e.target===practice||e.target===handling)return;if(!$('panel').hidden){if(e.code==='Escape')$('close').click();return;}if(e.code.startsWith('Arrow'))e.preventDefault();if(e.code==='Space')e.preventDefault();if(e.repeat)return;
 if(e.code==='KeyM')mute.click();else if(e.code==='Escape')toggle();else if(e.code==='KeyR')run(true);else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(mode!=='run')run(mode!=='pause');else if(e.code==='Space')keys.add(e.code);}else keys.add(e.code);});addEventListener('keyup',e=>keys.delete(e.code));
 function suspend(){clear();if(mode==='run')menu('pause');}addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
 // Ход вилки относительно посадки, м. Фиксированный шаг 1/120 с.
function updateFork(r,p,dt,stop){
 const grounded=!(r.alt>0), stairs=p.type==='stairs', stone=p.type==='stone';
 const moving=clamp(r.v/12,0,1), load=grounded?moving:0;
 // Три ступени на метр; на скорости вилка сглаживает частые удары.
 // Вилка отрабатывает серии ступеней, а не только частую рябь.
 const road=stairs ? .024+.039*Math.sin(1.65*r.s)+.019*Math.sin(2.73*r.s)+.008*Math.sin(6*Math.PI*r.s)
   : stone ? .009+.016*Math.sin(1.94*r.s)+.008*Math.sin(3.27*r.s) : 0;
 const dive=grounded ? .082*clamp(stop/12,0,1)*clamp(r.v/3,0,1) : -.032;
 const target=dive+load*road+(grounded?.085*(r.charge||0):0), x=r.forkTravel||0;
 const vel=(r.forkSpeed||0)+dt*(625*(target-x)-23*(r.forkSpeed||0));
 const next=x+dt*vel;
 r.forkTravel=clamp(next,-.035,.145);
 r.forkSpeed=next===r.forkTravel?vel:0;
 const unload=load*clamp((x-target)*3.2,0,.12);
 r.unload=ease(r.unload||0,unload,unload>(r.unload||0)?45:16,dt);
 r.compression=ease(r.compression||0,r.forkTravel,14,dt);
}
function jumpInput(r,dt,air){
 const heldJump=held('ShiftLeft')||held('ShiftRight');
 r.cooldown=Math.max(0,(r.cooldown||0)-dt);
 if(r.contact||r.cooldown>0||(air&&!(r.grace>0))){r.charge=0;return 0;}
 if(heldJump){
  if(!air)r.charge=Math.min(1,(r.charge||0)+dt/.45);
  return 0;
 }
 const charge=r.charge||0;r.charge=0;
 return charge>=.08?.85+2.35*charge:0;
}
function flightPose(r,dt,turn,nose){
 // Угол велосипеда независим от направления скорости и взгляда.
 const slope=Math.atan2(-r.vertical,Math.max(6,r.v));
 r.pitchRate=ease(r.pitchRate,clamp((slope*.54+nose*.44-r.bikePitch)*5,-2,2),9,dt);
 r.bikePitch=clamp(r.bikePitch+r.pitchRate*dt,-.62,.72);
 r.rollRate=ease(r.rollRate,clamp((turn*.68-r.lean)*5,-3,3),8,dt);
 r.lean=clamp(r.lean+r.rollRate*dt,-.94,.94);
 r.airTilt=r.bikePitch-Math.atan(r.pitch);
}
function land(r,g,impact){
 const pitchError=Math.abs(r.bikePitch-Math.atan(g));
 const error=clamp((pitchError+.65*Math.abs(r.lean)-.12)/.55,0,1);
 r.v*=1-.24*error*clamp(impact/3,0,1);
 r.forkSpeed=(r.forkSpeed||0)+Math.min(8,impact*(.92+.58*error));
 r.cooldown=.18;r.charge=r.grace=0;
}
function fall(r,dt,side,hits,speed,shock=0){
 const power=clamp(Math.hypot(speed,shock*1.6)/26,.22,1);
 r.fallFx={power,landing:shock>0,alt:r.alt||0,ground:shock>0?.24:.46-.12*power,dir:Math.sign(side)||1};
 r.wallSide=side||1;r.fall=dt;r.hits=hits+1;r.hit=1;r.v=0;
 r.stuck=r.slip=r.spin=r.charge=r.alt=r.vertical=0;r.contact=true;
}
function step(dt){const r=rider;
 if(r.fall){
  r.fall+=dt;r.hit=Math.max(0,r.hit-3*dt);
  if(r.fall>=1.32){
   newRace();
   lastHUD=lastAudio=-1;lastHits=0;acc=0;
  }
  return;
 }
 if(r.stuck>0){
  r.elapsed+=dt;if((r.stuck-=dt)<=0)recover();return;
 }
 const p=r.floor||route.at(r.s,r.x),turn=Number(held('KeyD')||held('ArrowRight'))-Number(held('KeyA')||held('ArrowLeft'));
 const gradeNow=p.g*Math.cos(r.yaw)-(p.gx||0)*Math.sin(r.yaw);
 const flying=sport&&r.alt>0,back=held('KeyS')||held('ArrowDown');
 const brake=held('Space'),pedal=held('KeyW')||held('ArrowUp');
 r.steer=ease(r.steer,flying?0:turn,(turn===0?18:turn*r.steer<0?16:8)*cfg.sens,dt);
 // Общий запас сцепления: торможение отнимает часть бокового усилия.
 r.traction=ease(r.traction,p.type==='stairs'?.69:p.type==='stone'?.83:1,14,dt);
 r.rearPressure=ease(r.rearPressure,Number(brake),brake?6:22,dt);
 const pace=sport?clamp((r.v-7)/11,0,1):0;
 const grip=cfg.grip*r.traction*(1-.21*pace)*(sport?1-(r.unload||0):1);
 const air=r.alt>0,speed=air?r.v:r.v/Math.hypot(1,p.g);
 const kick=sport?jumpInput(r,dt,air):0;
 if(flying){
  r.grace=Math.max(0,r.grace-dt);
  if(kick){r.vertical+=kick;r.grace=0;}
  flightPose(r,dt,turn,Number(pedal)-Number(back));
 }else if(sport)r.airTilt=ease(r.airTilt||0,0,14,dt);
 // Усилия на единицу массы. Нагрузка сзади: 56% минус перенос при торможении (высота ЦМ / база = 0.52).
 const normalG=9.81/Math.hypot(1,p.g),mu=grip/9.81;
 const request=.55*cfg.brake*r.rearPressure;
 const capacity=m=>.56*normalG*m/(1+.52*m);
 const peakBrake=capacity(mu);
 const slideTarget=air?0:clamp((request/peakBrake-.95)/.22,0,1)*clamp(speed/2,0,1);
 r.lock=ease(r.lock||0,slideTarget,slideTarget>(r.lock||0)?12:18,dt);
 const lock=r.lock,stop=air?0:Math.min(request,capacity(mu*(1-.21*lock)));
 const rearShare=.56-.52*stop/normalG;
 const rearGrip=mu*normalG*rearShare;
 const rearReserve=Math.sqrt(Math.max(0,1-(stop/rearGrip)**2))*(1-.92*lock);
 const lateral=(mu*normalG*(1-rearShare)+rearGrip*rearReserve)*(1-.24*pace);
 // Скорость перекладки ограничена, но короткие коррекции руля остаются точными.
 const wanted=r.steer*Math.min(speed*speed*.26,speed*1.72,cfg.grip*1.32);
 let demand=wanted;
 if(sport){
  // Инерция крена райдера. В полёте руль не меняет опору.
  const gravity=9.81/Math.hypot(1,p.g),omega=17-7*pace;
  if(!air){
   const targetLean=clamp(Math.atan(wanted/gravity),-.94,.94);
   const rollRate=r.rollRate||0;
   r.rollRate=clamp(rollRate+((targetLean-r.lean)*omega*omega-1.9*omega*rollRate)*dt,-4.5,4.5);
   r.lean+=r.rollRate*dt;
  }
  demand=wanted*(1-.82*pace)+gravity*Math.tan(r.lean)*.82*pace;
  demand*=clamp(speed/3,0,1);
 }
 const load=Math.abs(demand)/lateral,fast=clamp((speed-5)/7,0,1);
 // yaw — курс колёс по земле, slip — угол рамы относительно курса.
 // Торможение разгружает заднее колесо. После срыва сцепление возвращается не сразу.
 const counter=r.slip*r.steer<0 && Math.abs(r.slip)>.025;
 const rearLoad=load/(1-.23*lock-.11*r.breakaway);
 const excess=clamp((rearLoad-.98)/.62,0,1)*fast;
 r.breakaway=ease(r.breakaway,counter||flying?0:excess,counter?16:excess>r.breakaway?15:5,dt);
 const dir=Math.sign(Math.abs(r.slip)>.025?r.slip:demand);
 // Заднее колесо может сорваться раньше, чем исчерпан общий запас сцепления.
  const driftPrev=r.brakeDrift||0;
  // Короткое торможение в дуге разгружает заднюю шину до полной блокировки.
  const corner=clamp((Math.abs(r.steer)-.08)/.48,0,1);
  const driftInput=!counter&&r.steer*demand>0?
    clamp((speed-3)/6,0,1)*corner*(1-rearReserve)*(.22+.78*lock):0;
  r.brakeDrift=air||r.contact||!cfg.slide?0:
    ease(driftPrev,driftInput,counter?24:driftInput>driftPrev?24:speed<5?12:2.8,dt);
const baseSlip=r.breakaway*(.32+.105*lock+.17*(1-r.traction));
const target=counter?0:dir*Math.min(sport?.56:.49,cfg.slide*(baseSlip+r.brakeDrift*(.48-.76*baseSlip)));
 // У рамы есть угловая инерция: перекладка сначала гасит вращение.
 const omega=counter?21:Math.abs(target)>Math.abs(r.slip)?15:10;
 r.spin+=((target-r.slip)*omega*omega-1.68*omega*r.spin)*dt;
 const slipCap=sport?.58:.51;
r.slip=clamp(r.slip+r.spin*dt,-slipCap,slipCap);
 if(!cfg.slide){r.slip=r.spin=r.breakaway=0;}
 const loss=Math.abs(r.slip),limitForce=lateral*(1-Math.min(.32,loss*.86));
 // При перегрузке переднего колеса траектория распрямляется.
 const front=1-pace*clamp((load-1)*.18,0,.24);
  let side=clamp(demand+r.slip*speed*1.55,-limitForce,limitForce)*front;
  if(r.brakeDrift>.001&&!counter&&turn*r.slip>=0){
   // На тормозе задняя шина скользит наружу. При зацепе курс догоняет раму.
   const drift=clamp(r.brakeDrift*cfg.slide,0,1);
   const release=(1-lock)**2;
   const catchGrip=release*clamp(drift*4,0,1)*clamp((speed-3)/5,0,1);
   const support=limitForce*front*(1-.65*drift*lock);
   const available=support+(lateral-support)*catchGrip;
   const align=r.slip*speed*(1.55*(1-drift)+5*catchGrip);
   side+=(clamp(demand*front+align,-available,available)-side)*clamp(drift*12,0,1);
  }
 const rate=air?0:side/Math.max(.1,speed);
 const scrub=loss*speed*(.84+.51*clamp((loss-.13)/.16,0,1))*(sport ? .18 : 1);
 const force=9.81*gradeNow*cfg.gravity+(pedal&&!brake?3/(1+r.v*.08):0)-.13-.0036*r.v*r.v-stop-scrub;
 if(!air)r.v=clamp(r.v+force*dt,0,26);
 r.peak=Math.max(r.v,r.peak);r.elapsed+=dt;
 const oldS=r.s;
 const beforeHits=r.hits;
 r.yaw+=rate*dt;
 if(route.free){route.move(r,dt,air?r.v:r.v/Math.hypot(1,gradeNow),air,kick,sport,land,fall);if(r.fall)return;}else{
 rideCity(r,dt,air?r.v:r.v/Math.hypot(1,p.g));
 if(r.wallSide){fall(r,dt,r.wallSide,beforeHits,speed);return;}
 if(!air&&((kick&&!r.contact)||(speed>7&&route.lips.some(z=>oldS<z&&r.s>=z)))){
  r.vertical=-p.g*speed*Math.cos(r.yaw)+kick;r.v=Math.min(r.v,speed);r.alt=.001;
  if(sport){
   r.grace=!kick&&r.charge>0?.1:0;
   r.bikePitch=Math.atan(p.g*Math.cos(r.yaw));r.pitchRate=0;
   r.rollRate=clamp(r.rollRate||0,-2,2);
  }
 }else if(air){
  r.alt+=p.y-route.at(r.s,r.x).y+r.vertical*dt-4.905*dt*dt;r.vertical-=9.81*dt;
  if(r.alt<=0){
   const g=route.at(r.s,r.x).g*Math.cos(r.yaw),impact=Math.max(0,-r.vertical-g*r.v);
   r.v=clamp((r.v-g*r.vertical)/Math.hypot(1,g),0,26);r.alt=0;r.vertical=0;
   const shock=impact/Math.hypot(1,g);
   const tilt=sport?Math.hypot(r.bikePitch-Math.atan(g),.8*r.lean,.65*r.slip):0;
   if(shock>4.2&&tilt>.38&&shock*(1+tilt)>8.6){fall(r,dt,Math.sign(r.lean||r.slip),beforeHits,speed,shock);return;}
   if(sport)land(r,g,shock);else r.compression=clamp(.032+shock*.021,.035,.165);
  }
 }
 }
 if(sport)updateFork(r,p,dt,stop);
 else r.compression=(r.compression||0)*Math.exp(-10*dt);
 /* Старая коридорная физика 0.4 отключена.
 r.d+=speed*Math.sin(rel)*dt;r.s=clamp(r.s+speed*Math.cos(rel)*dt/Math.max(.35,1-p.k*r.d),0,route.length);
 const lane=p.alley;
 if(lane&&lane.side*r.d>lane.base-.42){
  const start=lane.s+.43,end=lane.end-.43;
  if((r.s>=start&&r.s<=end&&lane.side*r.d>lane.base+.25)||r.inLane){
   r.inLane=true;const blocked=r.s<start||r.s>end;r.s=clamp(r.s,start,end);
   if(blocked||lane.side*r.d>=lane.base+lane.depth-.5){r.wrong=1.2;r.returnAt=lane.s-4;r.v=0;r.hits++;r.hit=.6;}
   r.heading=r.yaw-p.a+r.slip;return;
  }
 }
 r.inLane=false;
 const q=route.at(r.s),open=lane&&lane.side*r.d>0&&r.s>=lane.s+.43&&r.s<=lane.end-.43;
 const limit=open?lane.base+.7:(r.d<0?q.left:q.right)-.42;r.hit=Math.max(0,r.hit-dt*3);
 if(Math.abs(r.d)>=limit){const sign=Math.sign(r.d);r.d=sign*limit;const impact=Math.max(0,sign*Math.sin(r.yaw-q.a));
 if(!r.contact){r.hits++;r.hit=clamp(.16+impact*speed*.16,0,1);r.v*=1-.45*r.hit;}
 if(sign*(r.yaw-q.a)>0)r.yaw=q.a;
 r.slip=ease(r.slip,0,30,dt);r.spin=0;r.breakaway=0;
 r.v=Math.max(0,r.v-(1.5+impact*12)*Math.min(1,r.v/5)*dt);r.contact=true;
 */
 r.sway=ease(r.sway,clamp(-.43*Math.sin(r.slip)-.024*r.spin,-.23,.23),13,dt);
 r.heading=r.yaw+r.slip;r.look=ease(r.look,rate*.19*cfg.anticipate,10,dt);
 if(!sport)r.lean=ease(r.lean,Math.atan(rate*speed/15),9,dt);
 const slope=route.free?gradeNow:(p.y-route.at(r.s+3*Math.cos(r.yaw)).y)/3;
 r.pitch=ease(r.pitch,r.alt>0?.58*slope+.42*clamp(-r.vertical/Math.max(7,r.v),-.13,.4):slope,8,dt);
 if(r.cp===route.gates.length-1)menu('finish');}
 const skid=document.createElement('small');skid.textContent='ЗАНОС';skid.hidden=true;skid.style.cssText='position:absolute;bottom:105%;left:50%;transform:translateX(-50%);color:#ffbd61;text-shadow:0 1px 3px black';$('speed').append(skid);
 const counter=document.createElement('small');counter.style.cssText='position:fixed;left:3%;top:15%;pointer-events:none;text-shadow:0 1px 3px black';document.body.append(counter);
 let lastHUD=-1,lastAudio=-1,lastBrake,lastPedal,lastHits,frames=0,startFPS=0;
 function render(){const r=rider,now=performance.now(),running=mode==='run';
 if(running){rival.advance(r.elapsed);if(!r.fall)rival.sample(r);}
 rival.paint(r,running||mode==='pause');gapLabel.hidden=!running||!Number(level.value);
 if(!gapLabel.hidden&&now-lastHUD>=49)gapLabel.textContent=rival.gap(r);
 draw(r,cfg);speedFX(r,running);
 if(!running){counter.hidden=true;frames=startFPS=0;lastAudio=lastHUD=-1;}else if(!startFPS){startFPS=now;}else if(++frames&&now-startFPS>=700){const fps=Math.round(frames*1000/(now-startFPS));counter.hidden=false;counter.textContent=fps+' FPS';if(fps<40&&!qualitySaved&&cfg.quality>0&&r.elapsed>2&&r.elapsed<6){setQuality(cfg.quality-1);qualitySaved=true;}frames=0;startFPS=now;}
 if(!running||lastHUD<0||now-lastHUD>=49||r.elapsed<.02){lastHUD=now;skid.hidden=!running||Math.abs(r.slip)<(skid.hidden?.075:.045);$('time').textContent=format(r.elapsed);$('km').textContent=Math.round(r.v*3.6);$('distance').textContent=Math.ceil(route.length-r.s)+' м';$('progress').style.transform=`scaleX(${r.s/route.length})`;$('km').style.color=r.hit>0?'#ff8050':'';
 const zone=route.zones.reduce((a,[s,n])=>r.s>=s?n:a,route.zones[0][1]);const label=place.toUpperCase()+' / '+zone;if(sector.textContent!==label)sector.textContent=label;
 const fork=route.forks.find(([a,b])=>r.s>=a&&r.s<b)?.[2];
 const lip=route.lips.find(z=>r.s<z&&z-r.s<Math.max(14,r.v*1.55));
 const grade=route.at(r.s,r.x).g,muRear=cfg.grip*r.traction*.8/9.81;
 const decel=Math.max(.65,Math.min(.55*cfg.brake,5.4936*muRear/(1+.52*muRear)/Math.hypot(1,grade))-9.81*grade*cfg.gravity*Math.cos(r.yaw)+.13+.002*r.v*r.v);
 const warn=route.warnings.find(b=>b.end>r.s&&b.s-r.s<Math.min(150,Math.max(18,r.v*1.5,r.v*.85+Math.max(0,r.v*r.v-(b.speed/3.6)**2)/(2*decel))));const urgent=warn&&r.v*3.6>warn.speed+2;
 const cue=r.inLane?'НЕ ТУДА':fork||(lip?'↑ ВЫЛЕТ · '+Math.ceil(lip-r.s)+' м':warn?(warn.degrees>0?'→ ':'← ')+warn.speed+' км/ч'+(warn.s>r.s?' · '+Math.ceil(warn.s-r.s)+' м':''):'');
 if(route.free){sector.textContent='МЕГАПОЛИС / '+r.floor.name;$('distance').textContent=Math.round(r.meters)+' м в пути';$('progress').style.transform=`scaleX(${r.cp/5})`;}
 const notice=r.fall?'ПАДЕНИЕ · РЕСТАРТ':route.free?route.cue(r):cue;
 $('cue').style.color=r.fall||(!fork&&!lip&&urgent)?'#ff9861':'#ddff52';if($('cue').textContent!==notice)$('cue').textContent=notice;
 }
 if(audio&&!muted&&running){const grounded=!(r.alt>0||r.fall),brake=grounded&&r.rearPressure>.08,pedal=grounded&&!brake&&(held('KeyW')||held('ArrowUp'));if(lastAudio<0||now-lastAudio>=32||brake!==lastBrake||pedal!==lastPedal||r.hits!==lastHits||r.elapsed<.02){lastAudio=now;lastBrake=brake;lastPedal=pedal;lastHits=r.hits;try{audio.update(r,route.at(r.s,r.x),cfg,pedal,brake);}catch(e){audioError(e);}}}}
 function frame(now){if(mode==='run'){acc+=Math.min(.1,Math.max(0,(now-prev)/1000));while(acc>=1/120&&mode==='run'){acc-=1/120;step(1/120);}dirty=true;}prev=now;if(dirty){render();dirty=false;}requestAnimationFrame(frame);}
 addEventListener('resize',()=>dirty=true);menu('ready');
 // Служебный режим снимков: ?shot=800&q=2 ставит камеру на ближайшие ворота и прячет меню.
 const shot=new URLSearchParams(location.search);if(shot.has('shot')){const z=+shot.get('shot');let cp=0;route.gates.forEach((g,i)=>{if(Math.abs(g-z)<Math.abs(route.gates[cp]-z))cp=i;});rider=spawn(cp);rider.v=9;if(shot.has('q'))setQuality(+shot.get('q'));for(const id of ['overlay','hud','rail','speed','touch'])$(id).style.display='none';}
 requestAnimationFrame(frame);
}

'use strict';
function setupSpeedFX(cfg,defaults,reset){
 const box=document.getElementById('sliders'),title=document.createElement('small');title.textContent='СКОРОСТЬ • КРАЯ ЭКРАНА';box.append(title);
 let layers=null,last=-1;
 function clear(){if(!layers)return;for(const c of layers)c.canvas.remove();layers=null;last=-1;}
 for(const [id,name] of [['streaks','Потоки воздуха'],['dust','Светлая пыль'],['rush','Блики у стен']]){
  const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.style.cssText='width:18px;height:18px;vertical-align:middle;margin-right:9px';label.append(input,name);box.append(label);
  function set(v){cfg[id]=Number(!!v);input.checked=!!v;clear();}set(cfg[id]);input.onchange=()=>set(input.checked);reset.push(()=>set(defaults[id]));
 }
 function strip(right){const a=document.createElement('canvas');a.width=160;a.height=432;a.setAttribute('aria-hidden','true');a.style.cssText=`inset:0 ${right?'0 auto auto':'auto auto 0'};width:24%;height:100%;pointer-events:none`;const c=a.getContext('2d');if(c)document.querySelector('canvas').after(a);return c;}
 // Мягкие края и затухающие хвосты: три небольших шаблона вместо размытия экрана.
 const sprites=[];
 function sprite(k){
  if(sprites[k])return sprites[k];
  const a=document.createElement('canvas');a.width=96;a.height=16;
  const c=a.getContext('2d'),g=c.createLinearGradient(0,0,96,0),v=c.createLinearGradient(0,0,0,16);
  const color=k===2?'255,237,187':'235,250,255';
  for(const [p,b] of [[0,0],[.18,.22],[.5,.82],[.72,1],[.9,.52],[1,0]])g.addColorStop(p,`rgba(${color},${b})`);
  for(const [p,b] of [[0,0],[.2,.18],[.5,1],[.8,.18],[1,0]])v.addColorStop(p,`rgba(255,255,255,${b})`);
  c.fillStyle=g;c.fillRect(0,0,96,16);c.globalCompositeOperation='destination-in';c.fillStyle=v;c.fillRect(0,0,96,16);
  return sprites[k]=a;
 }
 return (r,active)=>{
  if(!active||!cfg.fxPower||!(cfg.streaks||cfg.dust||cfg.rush)||r.v<6.5){clear();return;}
  if(last>=0&&r.elapsed>=last&&r.elapsed-last<.015)return;last=r.elapsed;
  if(!layers){layers=[strip(false),strip(true)].filter(Boolean);if(layers.length!==2){clear();return;}}
  const intensity=Math.min(1,(r.v-6.5)/11)*cfg.fxPower,street=cfg.rush?(r.street||route.at(r.s)):null;
  for(let j=0;j<2;j++){
   const c=layers[j],side=j?1:-1;c.setTransform(side,0,0,1,j?0:160,0);c.clearRect(0,0,160,432);
   const power=intensity*(1+Math.max(0,-side*r.slip)*1.25);
   const near=cfg.rush?Math.min(1,1.35/Math.max(.4,(side>0?street.right:street.left)+(street.alley?.side===side?street.alley.depth:0)-side*(r.d+r.sway))):0;
   for(let k=0;k<3;k++){
    if(!(k===0?cfg.streaks:k===1?cfg.dust:cfg.rush))continue;
    const img=sprite(k),h=k===0?2.5:k===1?4.5:10;
    c.globalAlpha=Math.min(.85,power*(k===0?.37:k===1?.56:.42*near*near));
    for(let i=0;i<(k===2?9:k===1?32:24);i++){
     const seed=i+j*37+k*83,t=(r.s*(.066+.014*(i%4))+seed*.618034)%1;
     const len=k===0?29+19*Math.min(power,2):k===1?3+4*power:42+31*near;
     const x=t*(165+len)-len,y=208+(((seed*.38197)%1)-.5)*(355+x*.85)+side*r.lean*22;
     c.setTransform(side,(y-208)/(315+x),0,1,j?x:160-x,y);
     c.drawImage(img,0,-h/2,len,h);
    }
   }
   c.setTransform(side,0,0,1,j?0:160,0);
   if(!c.edgeFade){
    const g=c.createLinearGradient(0,0,160,0);
    for(const [p,b] of [[0,0],[.1,.02],[.25,.14],[.45,.47],[.65,.83],[.85,1],[1,1]])g.addColorStop(p,`rgba(255,255,255,${b})`);
    c.edgeFade=g;
   }
   c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.fillStyle=c.edgeFade;c.fillRect(0,0,160,432);c.globalCompositeOperation='source-over';
  }
 };
}

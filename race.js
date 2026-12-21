'use strict';
function makeRace(){
 const root=new THREE.Group(),prefs='ud-race23';
 let options={};try{const data=JSON.parse(localStorage.getItem(prefs));if(data&&typeof data==='object')options=data;}catch{}
 if(String(options.bots)==='0')options.difficulty='0';
 delete options.bots;delete options.ghost;
 const el=id=>document.getElementById(id);
 const medals=document.createElement('div');medals.style.cssText='font-size:13px;color:#ffe8a4;text-align:center;line-height:1.6;margin:8px 0';
 const wardrobe=document.createElement('div');wardrobe.innerHTML='<small>РАСЦВЕТКА · РУЛЬ И ЭКИПИРОВКА</small>';el('sliders').prepend(wardrobe);
 const colors={bar:'#343f4d',kit:'#284462',trim:'#c6ac70'};
 function bind(input,k,update){
  if(typeof options[k]==='string')input.value=options[k];
  const apply=()=>{update(input.value);options[k]=input.value;};apply();
  input.oninput=()=>{apply();try{localStorage.setItem(prefs,JSON.stringify(options));}catch{}};
  input.onkeydown=e=>e.stopPropagation();
 }
 for(const [k,label] of [['bar','Руль и грипсы'],['kit','Рукава и перчатки'],['trim','Вставки перчаток']]){
  const l=document.createElement('label'),input=document.createElement('input');input.type='color';input.value=colors[k];input.style.cssText='width:62px;height:30px;vertical-align:middle;margin-right:10px';
  bind(input,k,v=>colors[k]=v);l.append(input,label);wardrobe.append(l);
 }
 const gold=Math.ceil(route.length/(route.free?15:17)),limits=[gold,Math.ceil(gold*1.2),Math.ceil(gold*1.5)],names=['Золото','Серебро','Бронза'];
 const medal=t=>names[limits.findIndex(n=>t<=n)]||'Без медали';
 function menu(next,best,fmt){
  medals.hidden=next==='run'||next==='pause';
  medals.textContent=(best?'Рекорд: '+fmt(best)+' · '+medal(best)+'\n':'')+limits.map((n,i)=>names[i]+' '+fmt(n)).join('  /  ');medals.style.whiteSpace='pre-line';
 }
 function mount(level){
  el('actions').before(level,medals);
  bind(level,'difficulty',()=>{if(level.selectedIndex<0)level.selectedIndex=0;});
 }
 let bot=null,active=false;
 function reset(factor){
  active=factor>0;
  if(active&&!bot){bot=makeRival(0);root.add(bot.root);}
  if(bot)bot.root.visible=false;
  if(active)bot.reset(0,factor);
 }
 const rank=behind=>behind?'Место 2 / 2':'Место 1 / 2';
 return {root,colors,mount,menu,reset,paint(r,visible){if(active)bot.paint(r,visible);},
  finish:r=>medal(r.elapsed),advance(t){if(active)bot.advance(t);},
  gap:r=>active?rank(bot.ahead(r)):'',result:t=>active?rank(bot.ended()&&bot.ended()<t):''};
}

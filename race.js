'use strict';
function makeRace(){
 const root=new THREE.Group(),pool=[],prefs='ud-race23';
 let options={};try{options=JSON.parse(localStorage.getItem(prefs))||{};}catch{}
 const el=id=>document.getElementById(id);
 const row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin:8px 0';
 const medals=document.createElement('div');medals.style.cssText='font-size:13px;color:#ffe8a4;text-align:center;line-height:1.6;margin:8px 0';
 const wardrobe=document.createElement('div');wardrobe.innerHTML='<small>РАСЦВЕТКА · РУЛЬ И ЭКИПИРОВКА</small>';el('sliders').prepend(wardrobe);
 const colors={bar:'#343f4d',kit:'#284462',trim:'#c6ac70'};
 function bind(input,k,update){
  if(typeof options[k]==='string')input.value=options[k];
  const apply=()=>{options[k]=input.value;update(input.value);};apply();
  input.oninput=()=>{apply();try{localStorage.setItem(prefs,JSON.stringify(options));}catch{}};
  input.onkeydown=e=>e.stopPropagation();
 }
 for(const [k,label] of [['bar','Руль и грипсы'],['kit','Рукава и перчатки'],['trim','Вставки перчаток']]){
  const l=document.createElement('label'),input=document.createElement('input');input.type='color';input.value=colors[k];input.style.cssText='width:62px;height:30px;vertical-align:middle;margin-right:10px';
  bind(input,k,v=>colors[k]=v);l.append(input,label);wardrobe.append(l);
 }
 function choice(title,key,items){
  const sel=document.createElement('select');sel.setAttribute('aria-label',title);sel.style.cssText='background:#163343;color:white;padding:8px;border-radius:8px;max-width:100%';
  for(const [text,value] of items)sel.add(new Option(text,value));
  bind(sel,key,()=>{if(sel.selectedIndex<0)sel.selectedIndex=0;});row.append(sel);return sel;
 }
 const count=choice('Соперники','bots',[['3 бота',3],['2 бота',2],['1 бот',1],['Соло',0]]);
 const replay=choice('Призрак рекорда','ghost',[['Призрак: да',1],['Призрак: нет',0]]);
 let bots=[],ghost,frames=[],track=[],cursor=0,training=false,saveKey='',fmt;
 const gold=Math.ceil(route.length/(route.free?15:17)),limits=[gold,Math.ceil(gold*1.2),Math.ceil(gold*1.5)],names=['Золото','Серебро','Бронза'];
 const medal=t=>names[limits.findIndex(n=>t<=n)]||'Без медали';
 function menu(next,best,format){
  fmt=format;row.hidden=medals.hidden=next==='run'||next==='pause';
  medals.textContent=(best?'Рекорд: '+fmt(best)+' · '+medal(best)+'\n':'')+limits.map((n,i)=>names[i]+' '+fmt(n)).join('  /  ');medals.style.whiteSpace='pre-line';
 }
 function mount(level){
  level.style.margin='0';row.prepend(level);el('actions').before(row,medals);
  bind(level,'difficulty',()=>{if(level.selectedIndex<0)level.selectedIndex=0;});
 }
 function sample(r,force=false){
  if(training||frames.length>=12000)return;
  const t=Math.round(r.elapsed*1000),last=frames.at(-1);
  if(last&&(t===last[0]||(!force&&t-last[0]<80)))return;
  const y=(r.floor||route.at(r.s,r.x)).y+(r.alt||0);
  frames.push([t,...[r.x,y,r.s,r.heading,Math.atan(r.pitch)+(r.airTilt||0),r.lean,r.meters??r.s].map(n=>Math.round(n*1000))]);
 }
 function reset(cp,factor,r,key,best){
  const n=factor?+count.value:0;
  while(pool.length<n){const b=makeRival(pool.length);pool.push(b);root.add(b.root);}
  bots=pool.slice(0,n);pool.forEach(b=>b.root.visible=false);bots.forEach(b=>b.reset(cp,factor));
  training=cp!==0;saveKey='ud23-track-'+key;cursor=0;frames=[];track=[];sample(r,true);
  if(ghost)ghost.root.visible=false;
  if(!training&&best&&+replay.value){
   try{const data=JSON.parse(localStorage.getItem(saveKey));
    if(data?.time===best&&Array.isArray(data.frames)&&data.frames.length>1&&data.frames.every((a,i)=>Array.isArray(a)&&a.length===8&&a.every(Number.isFinite)&&(!i||a[0]>data.frames[i-1][0])))track=data.frames;
   }catch{}
   if(track.length&&!ghost){ghost=makeRival(3);root.add(ghost.root);root.userData.echo=ghost.root;}
  }
 }
 function paint(r,active){
  for(const b of bots)b.paint(r,active);
  if(!ghost)return;
  ghost.root.visible=false;if(!active||!track.length)return;
  const t=r.elapsed*1000;
  while(cursor+1<track.length&&track[cursor+1][0]<=t)cursor++;
  const a=track[cursor],b=track[cursor+1];if(!b||b[0]-a[0]>300)return;
  const u=(t-a[0])/(b[0]-a[0]),v=i=>(a[i]+u*(b[i]-a[i]))/1000;
  if(Math.hypot(v(1)-r.x,v(3)-r.s)<1.35)return;
  ghost.root.visible=true;ghost.pose(v(1),v(2),v(3),v(4),v(5),v(6),v(7));
 }
 function finish(r,record){
  sample(r,true);let note=medal(r.elapsed);
  if(record){
   if(frames.at(-1)?.[0]!==Math.round(r.elapsed*1000))return note+' · запись слишком длинная';
   try{localStorage.setItem(saveKey,JSON.stringify({time:r.elapsed,frames}));}catch{note+=' · призрак не сохранён';}
  }
  return note;
 }
 const rank=n=>'Место '+(1+n)+' / '+(bots.length+1);
 return {root,colors,mount,menu,reset,paint,sample,finish,advance:t=>bots.forEach(b=>b.advance(t)),
  gap:r=>bots.length?rank(bots.filter(b=>b.ahead(r)).length):'',
  result:t=>bots.length?rank(bots.filter(b=>b.ended()&&b.ended()<t).length):''};
}

'use strict';
// Вся декорация статична. Кромка ограждения совпадает с границей коллизии.
function buildCoast(quad,flush){
 const y=z=>route.at(z).y,P=(x,z,h)=>[x,y(z)+h,-z],ink=0x142d3b,ice=0x86ffe8,white=0xfff3dc,hot=0xff542e,gold=0xffca39;
 const edge=(s,d)=>route.bounds(s)[d>0?1:0];
 for(const [a,b,d] of route.views){
  const v=(s,h,o=0)=>P(edge(s,d)+d*o,s,h);
  const rail=(s,t,h,H,c,o=0,k=0)=>quad(v(s,h,o),v(t,h,o),v(t,H,o),v(s,H,o),c,1,null,k);
  for(let s=a;s<b;s++){
   const foot=t=>v(t,y(b)-19-y(t));
   quad(foot(s),foot(s+1),v(s+1,.22),v(s,.22),0x5b6070);
   rail(s,s+1,.22,.31,white);rail(s,s+1,.79,.86,ink,0,3);
   if((s-a)%2===0){rail(s,s+.11,.25,.93,ink,0,3);rail(s,s+.1,.66,.81,gold,-.014,3);}
   quad(v(s,.86),v(s+1,.86),v(s+1,.86,.14),v(s,.86,.14),white);
  }
  for(const s of [a,b]){
   const base=y(b)-19-y(s);
   quad(v(s,base),v(s,9),v(s,9,25),v(s,base,25),0xe3a273);
  }
  const sea=y(b)-18,pt=(x,s,h)=>[x*d,sea+h,-s];
  quad(pt(0,a-16,0),pt(180,a-16,0),pt(180,b+116,0),pt(0,b+116,0),0x437f8c,1,[.69,1.42,1.42,.69],2);
  // За портом два плана холмов, у пристани — паруса.
  for(const x of [68,99]){
   const ridge=s=>16+(x-68)*.47+7*Math.sin(s*.058+x)+2*Math.cos(s*.24);
   for(let s=a-36;s<b+120;s+=4)quad(pt(x,s,0),pt(x,s+4,0),pt(x,s+4,ridge(s+4)),pt(x,s,ridge(s)),x===68?0x557468:0x647888,1,[.77,.77,1.15,1.15]);
  }
  for(let s=a+14;s<b+32;s+=23){
   const x=23+4*Math.sin(s),v=(u,h)=>pt(x,s+u,h);
   quad(v(-1.7,.12),v(1.6,.12),v(2.3,.68),v(-2,.68),ink);
   quad(v(-.04,.6),v(.04,.6),v(.04,5.9),v(-.04,5.9),ink);
   quad(v(.1,1),v(1.94,1),v(.1,5.7),v(.1,5.7),white);
   quad(v(-1.65,1.03),v(-.1,1.03),v(-.1,4.5),v(-.1,4.5),0xbe7954);
  }
  for(let i=0;i<48;i++){
   const s=a-10+i*4,x=40+9*Math.sin(i*.63),h=5+4*Math.cos(i*4.1),c=[0xf5bc84,0xe37b5c,0xffe9be,0x7ac5ba][i%4];
   quad(pt(x,s,0),pt(x,s+4,0),pt(x,s+4,h),pt(x,s,h),c);
   quad(pt(x,s,h),pt(x,s+4,h),pt(x+7,s+4,h),pt(x+7,s,h),0xaf5548);
   quad(pt(x,s,0),pt(x+7,s,0),pt(x+7,s,h),pt(x,s,h),c,.58);
   const k=14+12*Math.sin(i*3.4);quad(pt(k,s,.05),pt(k+3,s,.05),pt(k+3,s+.17,.05),pt(k,s+.17,.05),0x9adbd9);
  }
  flush();
 }
 // Боковые указатели поворотов.
 for(const [s,d] of route.ridge?route.turns.filter(t=>t[3]<=43).map(t=>[t[1],t[2]]):[[242,1],[541,-1],[921,-1],[963,1]]){

  for(let i=0;i<4;i++){
   const z=s+4+i*3,pt=(u,h,o=.095)=>P(edge(z+u,-d)+d*o,z+u,h);
   quad(pt(0,.7),pt(2,.7),pt(2,1.94),pt(0,1.94),ink);
   for(const k of [-1,1]){const f=(u,t)=>pt(u,1.32+k*t,.125);quad(f(.16,.51),f(.84,.51),f(1.85,0),f(1.16,0),gold);}
  }
 }
 // Подсветка галерей, повторяющиеся рёбра задают масштаб движения.
 for(const [a,b,l,r] of route.bridges){
  if(a===420)continue;
  const L=a===1064?-1.55:edge(a,-1),R=a===1064?1.55:edge(a,1);
  for(const [x,d] of [[L,1],[R,-1]])for(let s=a;s<b;s++){
   const F=(u,h,o)=>P(x+d*o,u,h),band=(u,t,h,H,o,c)=>quad(F(u,h,o),F(t,h,o),F(t,H,o),F(u,H,o),c);
   band(s,s+1,-.2,3.46,.09,0x244053);band(s,s+1,.55,.6,.105,ice);
   if((s-a)%4===0){band(s,s+.2,0,3.45,.14,ink);band(s,s+.18,1.1,2.96,.16,b-s<6?gold:ice);}
  }
  flush();
 }
 // Разметка коридора посадки и вылета, не рисовать сквозь ступени.
 for(const s of route.lips){
  const [l,r]=route.bounds(s),x=(l+r)/2;

  for(let i=0;i<8;i++)for(const d of [-1,1]){
   const z=s+3+i*2,u=x+1.5*d;quad(P(u,z,.023),P(u+.12*d,z,.023),P(u+.12*d,z+1,.023),P(u,z+1,.023),white);
  }
 }
 // Тёмные цоколи, ливневые канавки и контрастные направляющие.
 for(let z=0;z<route.length;z++){
  if(route.lanes.some(([a,b])=>z>=a&&z<b)||route.at(z).type==='stairs'||route.at(z).inside)continue;
  for(const d of [-1,1]){
   const v=(s,u)=>P(edge(s,d)-u*d,s,.016);
   quad(v(z,0),v(z,.16),v(z+1,.16),v(z+1,0),ink);
   if(z%3===0)quad(v(z,.16),v(z,.235),v(z+1,.235),v(z+1,.16),white);
  }
  if(z%64===0)flush();
 }
 flush();
}

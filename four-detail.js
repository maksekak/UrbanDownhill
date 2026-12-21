'use strict';
// Blender FourKits: local X,Y,Z -> game X,height,-distance. Static geometry only.
function udStamp(q,key,map,shade=1,kind=0){
 const src=udFourMeshes[key];if(!src)return false;
 const v=src[0].map(([x,y,h])=>map(x,y,h));
 for(const [color,a,b,c,d] of src[1])q(v[a],v[b],v[c],v[d],color,shade,null,kind);
 return true;
}
function udTrail(q,flush){
 const r=route,id=r.extreme||'coast',forest=id==='timber',desert=id==='temple';
 if(!['coast','timber','temple'].includes(id))return;
 const pt=(x,s,h)=>[x,r.at(s).y+h,-s];
 for(let z=0;z<r.length;z++){
  const state=r.at(z),[a,b]=r.bounds(z),[A,B]=r.bounds(z+1),bridge=id!=='coast'&&r.meta.spans.some(([l,u])=>l<=z&&z<u);
  const edge=(d,t)=>d<0?a+(A-a)*t:b+(B-b)*t;
  const rand=n=>{const v=Math.sin(z*92.31+n*215.17)*43758.54;return v-Math.floor(v)};
  const side=rand(2)<.5?-1:1;
  const shade=id==='coast'&&r.bridges.some(([l,u])=>l<=z&&z<u)?.54:1;
  function strip(key,d,off,w=1,light=shade){udStamp(q,key,(x,t,h)=>pt(edge(d,t)-d*(off+x*w),z+t,h),light)}
  function full(key){udStamp(q,key,(x,t,h)=>pt(edge(-1,t)+(edge(1,t)-edge(-1,t))*x,z+t,h),.88+rand(6)*.12)}
  if(!state.inside&&!state.split&&state.type!=='stairs'){
   if(forest){
    if(bridge)full('boards');
    else {
     if(rand(1)<.46)strip('litter',side,.1+rand(3)*.74,.7+rand(5));
     if(z%41<11&&state.type!=='stone')strip('rut',z%82<41?-1:1,.8+(z%41)*.24,1,.93);
     if(state.type==='stone'&&z%3===0)strip('stone',side,.06,1.2,.84);
    }
   }else if(desert){
    if(bridge||state.type==='stone'||z<76||z>1036)full('stone');
    if(bridge||z%31<5)for(const d of [-1,1])strip('inlay',d,.12,1.12);
    if(!bridge&&rand(7)<.23)strip('litter',side,.23,.96,1.35);
   }else{
    if(state.type==='stone'||z>385&&z<461||z>1050&&z<1112){if(z%3!==0)strip('mosaic',side,.18,1.1)}
    else if(z%29===10)strip('drain',1,.24,1,.74*shade);
    else if(rand(5)<.055)strip('patch',side,.55+rand(4)*.48,.63+rand(8)*.7,.94*shade);
   }
  }
  if(id==='coast'&&z>14&&z<1290&&!r.views.some(([l,u])=>z>=l-3&&z<=u)&&!r.bridges.some(([l,u])=>z>=l-3&&z<=u)){
   const market=z>325&&z<472||z>1020&&z<1140;
   if(z%(market?6:19)===2&&b-a>4.7){
    const key=market||rand(4)<.42?'awning':'balcony',base=key==='awning'?3.25:4.2+rand(7)*1.2;
    udStamp(q,key,(x,y,h)=>{const s=z+x;return [r.bounds(s)[side>0?1:0]+side*(key==='awning'?y-1.34:y-.8),r.at(z).y+base+h,-s]});
   }
  }
  if(forest){
   if(r.meta.spans.some(([l,u])=>z===l+1||z===u-1)||[21,128,465,951].includes(z))udStamp(q,'trestle',(x,y,h)=>pt((a+b)/2+x*((b-a)/2+.23),z+y,h*1.22));
   if([8,27,38,76,117,349,554,666,981,1029].includes(z))udStamp(q,'stock',(x,y,h)=>pt(r.bounds(z+y)[side>0?1:0]+side*(.8+x),z+y,h+.23));
  }
  if(desert&&!bridge&&z%32===12)udStamp(q,'shrine',(x,y,h)=>pt(r.bounds(z+y)[side>0?1:0]+side*(1.6+x),z+y,h+.25));
  udLandmark(q,r,id,z,a,b,side,bridge,state,rand);
  if(z%80===79)flush();
 }
 if(desert)for(const poly of r.blocks){
  const start=poly[0][1],end=poly[3][1];
  for(const d of [-1,1])for(let z=start+10;z<end-9;z+=10)udStamp(q,'sunSeal',(x,y,h)=>pt(d*(1.865-y),z+x,h));
 }
 flush();
}
// Side assets follow the edge in plan. Keep rigid facades level.
function udLandmark(q,r,id,z,a,b,side,bridge,state,rand){
 const Y=r.at(z).y,edge=(d,t)=>r.bounds(t)[d<0?0:1];
 const roadside=(key,d,off,h,scale=1)=>udStamp(q,key,(x,y,k)=>{
  const t=z+y*scale;return [edge(d,t)+d*(off+x*scale),Y+h+k*scale,-t];
 });
 const border=(key,d,offset)=>udStamp(q,key,(x,y,h)=>[edge(d,z+y)-d*(offset+x),r.at(z+y).y+h,-z-y]);
 if(id==='coast'){
  if(r.views.concat(r.bridges).some(([l,u])=>z>=l-3&&z<=u+3))return;
  if([354,369,388,403,438,452,1039,1057,1111].includes(z))
   udStamp(q,'fiesta',(x,y,h)=>[(a+b+x*(b-a))/2,Y+5.15+h,-z]);
  if([162,395,660,733,782,1124].includes(z)){
   const mount=(x,h)=>[edge(side,z)+side*x,Y+5.55+h,-z];
   q(mount(-1.06,-.08),mount(.12,-.08),mount(.12,.08),mount(-1.06,.08),0x253747);
   udStamp(q,'portClock',(x,y,h)=>[edge(side,z+y)+side*(.94*(x-1)),Y+4.45+h,-z-y]);
  }
  if(z>20&&z<1290&&z%17===6&&b-a>4.5)
   udStamp(q,'shutters',(x,y,h)=>[edge(side,z+x)+side*(y-.09),Y+7.6+rand(9)*1.25+h,-z-x]);
  if(!state.inside&&!state.split&&state.type!=='stairs'&&((z>=355&&z<405)||(z>=687&&z<728)||(z>=1106&&z<1140)))border('azulejo',z<687?-1:1,.57);
 }else if(id==='timber'){
  if(bridge){
   const [l,u]=r.meta.spans.find(([l,u])=>z>=l&&z<u);
   if((z-l)%5===0)for(const d of [-1,1]){
    const h=1.14+3.4*(2*(z-l)/(u-l)-1)**2;
    roadside('clamp',d,0,h);
    const p=(x,y)=>[edge(d,z)+x,Y+y,-z];
    q(p(-.029,.84),p(.029,.84),p(.029,h),p(-.029,h),0x42433b);
   }
  }else{
   if([17,58,109,982].includes(z)){
    const d=z===58||z===982?-1:1;
    roadside('mill',d,2.82,.12);
    udStamp(q,'wheel',(x,y,k)=>[edge(d,z-2.25+y)+d*(2.82+x),Y+2.08+k,-z+2.25-y]);
   }
   if(rand(13)<.17)for(let j=0;j<3;j++)roadside('fern',side,.74+j*.63,.255,.53+rand(17+j)*.61);
  }
 }else if(id==='temple'&&!bridge){
  if(z>=508&&z<=620&&(z-508)%5===0)
   udStamp(q,'aqueduct',(x,y,h)=>[edge(-1,z+x)-3.4-y,r.at(z+x).y+.2+h,-z-x]);
  if([24,54,176,188,257,528,604,701,740,1040,1054,1139,1168].includes(z))
   for(const d of [-1,1])roadside('obelisk',d,1.62,.19,z<100?.74:1);
  if([188,528,1054].includes(z)){
   const w=(b-a)/2+1.62;
   udStamp(q,'sunWing',(x,y,h)=>[(a+b)/2+x*w/2.8,Y+6.52+h,-z-y]);
  }
  if(!state.inside&&!state.split&&state.type!=='stairs'&&((z>151&&z<188)||(z>1012&&z<1054)||(z>1135&&z<1182)))for(const d of [-1,1])border('frieze',d,.63);
 }
}
// Metro decks overlap in plan: use each deck's own height function, not highest surface.
function udMetroDeck(q,name,l,u,z,Z,H,mode){
 if(mode==='stairs')return;
 const mark=(key,x,s,w=1,d=1)=>udStamp(q,key,(i,j,h)=>[x+i*w,H(s+j*d)+h,-s-j*d]);
 for(let s=z;s<Z;s++){
  if(name==='ПРОСПЕКТ'){
   if(s===268||s===355)for(let x=-15.5;x<15;x+=3.88)mark('crossing',x,s,1,3.6);
   if(s%6<3&&(s<325||s>330)&&(s<268||s>=272)&&(s<355||s>=359))for(const x of [-7,0,7])mark('dash',x,s);
   if(s%19===0)for(const x of [-15.8,15.3])mark('drain',x,s);
  }else if(name==='МЕТРО'){
   for(const x of [-20,-9])mark('tactile',x,s);
   if(s%3===0)for(const x of [-18,-12])mark('tile',x,s,2,3);
  }else if(mode==='wood'){mark('boards',l,s,u-l)}
  else if(name==='СТРЕЛА КРАНА'||name==='ВЫЛЕТ'||name==='СТРОЙКА'||name==='ОБЪЕЗД'){
   if(s%3===0||name==='ВЫЛЕТ')for(const x of [l+.16,u-1.36])mark('warning',x,s);
  }else if(name==='ВЫЕЗД ИЗ ПАРКИНГА'){if(s%5<3)mark('dash',16,s)}
  else if((s-z)%4===0&&s+4<=Z){
   for(let x=l;x+4<=u;x+=4)mark('tile',x,s,4,4);
   if(mode==='stone')for(const x of [l+2,u-4])mark('mosaic',x,s,2,2);
  }
 }
}
function udMetro(q,flush,props,ring){
 // Silhouettes on adjacent service towers, outside the playable roof.
 for(const [x,s] of [[-31,23],[31,43]]){
  const base=1.44-.18*(s+8);
  const P=(i,j,k)=>[x+i,base+k,-s-j];
  for(const d of [-1,1]){
   q(P(-3,3*d,-55),P(3,3*d,-55),P(3,3*d,0),P(-3,3*d,0),0x425775);
   q(P(3*d,-3,-55),P(3*d,3,-55),P(3*d,3,0),P(3*d,-3,0),0x344461);
  }
  q(P(-3,-3,0),P(3,-3,0),P(3,3,0),P(-3,3,0),0x778997);
  udStamp(q,'tank',P);
 }
 for(const x of [-4,2])for(let s=192;s<=256;s+=4)
  udStamp(q,'truss',(i,j,k)=>[x+j,-14.04+k,-s-i],1,3);
 for(let s=394;s<444;s+=6){
  const y=-55-(s-390)/28;
  udStamp(q,'metroBand',(i,j,k)=>[-14+i,y+1.42+k,-s-j]);
  for(const d of [-1,1]){
   const p=(t,h)=>[-14+d*8.94,-55-(t-390)/28+h,-t];
   q(p(s-3,.65),p(s+3,.65),p(s+3,.79),p(s-3,.79),d<0?0x62eeee:0xffb143);
  }
 }
 for(const {x,s,l,u,a,b,h,base} of props){
  const w=u-l,key=s<52&&w===4?'vent':s>=78&&s<145&&w===4?'desk':s>190&&s<254&&w===5?'barrier':s>254&&s<368&&Math.abs(w-2.2)<.01?'car':null;
  if(!key)continue;
  udStamp(q,key,(i,j,k)=>[x+w*i,base+(key==='car'?.22:.12)+k*(key==='car'?.61:h-.15),-a+.02-j]);
  if(key!=='car')for(const d of [-1,1])udStamp(q,key,(i,j,k)=>[x+d*(w/2+.02-j),base+.13+k*(h-.16),-s+i*(b-a)]);
 }
 for(let i=0;i<72;i+=2)udStamp(q,'dash',(x,t,h)=>{const [a,b,c]=ring(i+t,18+x);return [a,b+h+.012,c]});
 for(const s of [398,410,422,434])for(const x of [-23,-5])udStamp(q,'sign',(i,j,k)=>[x+(x===-23?1:-1)*(.07-j),-55-(s-390)/28+1.15+k*1.5,-s+i*5]);
 for(const s of [282,315,349,481,515])for(const d of [-1,1])udStamp(q,'beacon',(i,j,k)=>[d*(s>368?35.4:29.5)+i,(s>368?-55:-39-(s-254)*10/114)+k,-s-j]);
 flush();
}

'use strict';
function buildDam(q,flush){
 const Y=z=>route.at(z).y,P=(x,z,h=0)=>[x,Y(z)+h,-z];
 const steel=0x324955,rust=0xc45631,light=0xffdc66,mint=0x86ffe8,white=0xebe7d5;
 const wall=(x,z,X,Z,h,H,c,k=0)=>q(P(x,z,h),P(X,Z,h),P(X,Z,H),P(x,z,H),c,1,[.57,.57,1,1],k);
 const strip=(x,X,z,Z,h,c,k=0)=>q(P(x,z,h),P(X,z,h),P(X,Z,h),P(x,Z,h),c,1,null,k);
 function tube(x,z,h,X,Z,H,r,c,n=8){
  const a=P(x,z,h),b=P(X,Z,H),dx=X-x,dy=b[1]-a[1],dz=z-Z,d=Math.hypot(dx,dz),l=Math.hypot(d,dy);
  const u=d?[dz/d,0,-dx/d]:[1,0,0],v=[dy*u[2]/l,(dz*u[0]-dx*u[2])/l,-dy*u[0]/l];
  const rim=(p,i)=>p.map((s,j)=>s+r*(Math.cos(i*2*Math.PI/n)*u[j]+Math.sin(i*2*Math.PI/n)*v[j]));
  for(let i=0;i<n;i++)q(rim(a,i),rim(b,i),rim(b,i+1),rim(a,i+1),c,.83+.16*Math.cos(i*2*Math.PI/n),null,3);
 }
 const roadKit=typeof damRoad03!=='undefined'?damRoad03:null;
 // Отдельные полосы настила: края совпадают с гранями столкновений.
 for(let z=-12;z<1140;z++){
  const [a,b]=route.bounds(z),[A,B]=route.bounds(z+1),s=route.at(z),bridge=z>=332&&z<402,hall=z>=740&&z<824,channel=z>=55&&z<222||z>=848&&z<1015;
  const band=(l,r,L,R,h,c,k=0)=>q(P(l,z,h),P(r,z,h),P(R,z+1,h),P(L,z+1,h),c,1,null,k);
  if(s.split||s.type==='stairs'){
   if(s.split)band(a,0,A,0,0,0x83989c,4);
   const left=t=>s.split?0:a+(A-a)*t,right=t=>b+(B-b)*t;
   for(let i=0;i<3;i++){
    const t=i/3,u=(i+1)/3,h=Y(z+t),row=f=>[[left(f),h,-z-f],[right(f),h,-z-f]];
    const [l,r]=row(t),[L,R]=row(u);q(l,r,R,L,i===2?0xbdb8a6:0xaba99d);q(L,R,P(right(u),z+u),P(left(u),z+u),steel);
    const [m,n]=row(u-.058);q(...[m,n,R,L].map(([x,y,z])=>[x,y+.005,z]),light,1.08);
   }
  }else{
   const metal=bridge||hall, wetZone=(z>=213&&z<305)||(z>=596&&z<720);
   const seed=Math.imul(z+37,0x45d9f3b)>>>0, side=(seed>>>16)&1;
   const slab=Math.floor((z+12)/6),tones=channel?[0xa2a49b,0x989e98,0xa4a59f,0x9ca19a]:[0x858b89,0x8c918d,0x838987,0x898e89];
   const tone=metal?(bridge?0x637786:0x53676a):tones[(Math.imul(slab,2654435761)>>>30)];
   band(a,b,A,B,0,tone,metal?3:0);
   if(roadKit){
    // Привязка к плоскости текущего метра, включая вылеты и переломы уклона.
    const y0=s.y,dy=Y(z+1)-y0;
    function stamp(key,flip=0,k=0){
     function point([x,t,h]){
      const l=a+(A-a)*t,r=b+(B-b)*t,u=flip?1-x/6:x/6;
      return [l+(r-l)*u,y0+dy*t+h,-z-t];
     }
     for(const [c,i,j,m,n] of roadKit[key]){
      const pts=flip?[j,i,n,m]:[i,j,m,n];q(...pts.map(point),c,1,null,k);
     }
    }
    const hazard=[228,293,332,402,617,657,697,740,824].some(d=>z>=d-4&&z<d);
    if(metal&&!hazard)stamp('steel',0,3);
    else if(hazard){}
    else if(z%6===0)stamp('joint',0,3);
    else if((channel||wetZone)&&seed%11===0)stamp('drain',side,3);
    else if(wetZone&&seed%5<2)stamp('wet',side,3);
    else if(seed%17===0)stamp('patch',side);
    else if(seed%13===0)stamp('fracture',side);
    for(let edge=0;edge<2;edge++){
     if(channel&&!hazard){
      const u=edge ? .934 : .052,v=u+.014;
      band(a+(b-a)*u,a+(b-a)*v,A+(B-A)*u,A+(B-A)*v,.001,0x586668);
     }
     if(hazard)stamp('warning',edge);
     if((seed+edge*3)%7===0)stamp('paint',edge);
     else if((seed+edge*3)%11!==0)stampEdge(edge);
    }
    function stampEdge(edge){
     const u=edge ? .952 : .028,v=u+.02;
     band(a+(b-a)*u,a+(b-a)*v,A+(B-A)*u,A+(B-A)*v,.009,metal?light:0xd8bd70);
    }
   }else if(bridge||z%6===0)strip(Math.max(a,A),Math.min(b,B),z,z+.042,.009,steel);
  }
  if(!hall){strip(-145,145,z,z+1,-16,0x288990,2);}
  if(!hall&&!channel)band(a,b,A,B,-.84,steel);
  if([55,222,740,824,848,1015].includes(z))wall(a,z,b,z,-16,-.84,steel);
  if(hall){strip(-13,13,z,z+1,10,steel);if(z%6===0){wall(-13,z,13,z,8.9,10,rust);strip(-11,11,z,z+.32,8.87,0xfff1bd);}}
  for(const side of [-1,1]){
   const x=side<0?a:b,X=side<0?A:B;
   const rail=!hall&&!channel;
   wall(x,z,X,z+1,rail?-.84:-16,rail?.22:hall?10:3.8,rail?steel:hall?0x456373:0x989e99);
   if(rail){
    for(const h of [.52,1.02])wall(x,z,X,z+1,h,h+.075,h>1?light:steel,3);
    if(z%2===0)wall(x,z,x+(X-x)*.1,z+.1,.18,1.08,steel);
    if(z%12===0&&!bridge)tube(x,z,-16,x,z,-.5,.38,steel);
   }else{
    const u=x-side*.018,v=X-side*.018;
    wall(u,z,v,z+1,.46,.64,hall?mint:rust);
    if(hall)wall(u,z,v,z+1,4,8.5,z%4===0?steel:0x95cdd4,z%4===0?3:1);
    else if(z%5===0)wall(u,z,u+(v-u)*.07,z+.07,0,3.8,steel);
   }
   if(!roadKit&&!s.split&&s.type!=='stairs')band(x-side*.18,x-side*.29,X-side*.18,X-side*.29,.018,z%4===0?steel:light);
   // Грани каньона на трёх высотах, без копирования фасадов города.
   if(z%8===0){
    const cliff=(t,j)=>{const width=42+29*Math.exp(-(((t-367)/40)**2))+5*Math.cos(t*.018);return P(side*(width+6*Math.sin(t*.14+side+j)+j*6),t,[-22,3,17,38][j]+(j?j*4*Math.sin(t*.087+side+j):0));};
    for(let j=0;j<3;j++){
     const l=cliff(z,j),r=cliff(z+8,j),L=cliff(z,j+1),R=cliff(z+8,j+1);
     q(l,r,R,R,[0x49595b,0x78695d,0x837967][j]);q(l,R,L,L,[0x55615f,0x907f6f,0x687663][j]);
    }
   }
  }
  if(z%40===0)flush();
 }
 const hydro=route.seed==='dam017'&&typeof drawHydro==='function';
 if(hydro)drawHydro(q,P,flush);
 // Два пилона, провисающие ванты и вертикальные подвески.
 for(const z of [336,398]){
  for(const d of [-1,1])tube(d*3.7,z,-17,d*3.7,z,13,.56,rust);
  wall(-4.2,z,4.2,z,10,11.3,rust);wall(-4,z-.02,4,z-.02,10.2,10.38,white);
 }
 for(const d of [-1,1]){
  const cable=z=>4+8*((z-367)/31)**2;
  for(let z=336;z<398;z+=2){tube(d*3.7,z,cable(z),d*3.7,z+2,cable(z+2),.13,steel);tube(d*3.7,z,cable(z),d*3.1,z,0,.038,steel,4);}
  if(!hydro)for(let z=596;z<716;z+=6){const x=d*27;tube(x,z,2,x,z+6,2,2.6,0x4b8987,16);tube(x,z,2,x,z+.34,2,2.77,steel,16);if(z%12===8)tube(x,z,-16,x,z,0,.85,steel);}
  if(!hydro&&d===1)for(const z of [617,657,697]){tube(-27,z,7,27,z,7,1.12,rust,16);for(const x of [-27,27])tube(x,z,2,x,z,7,1.12,rust,16);}
 }
 for(const [id,poly] of route.blocks.entries()){
  const top=id?(hydro?8.05:9):13;
  poly.forEach(([x,z],i)=>{const [X,Z]=poly[(i+1)%poly.length];
   if(hydro&&id&&x===X){
    const d=Math.sign(x-(id===1?-5:5)),u=x-d*2.85;
    wall(x,z,X,Z,-.2,1.46,steel);wall(x,z,X,Z,7.3,8.05,steel);
    wall(u,z,u,Z,1.44,7.4,0x152733,3);
    for(const h of [1.46,7.3])strip(Math.min(x,u),Math.max(x,u),760,800,h,steel,3);
    for(const s of [760,770,780,790,800])wall(x,s,x,s+.24,1.43,7.31,rust,3);
    wall(x+d*.015,z,x+d*.015,Z,1.13,1.26,mint,3);
    return;
   }
   wall(x,z,X,Z,-.2,top,id?0x28797b:0x899390);
   const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
   const face=(t,h)=>P(x+t*dx+dz*.025/len,z+t*dz-dx*.025/len,h);
   for(let k=0;k<12;k++)q(face(k/12,.22),face((k+1)/12,.22),face((k+1)/12,1.43),face(k/12,1.43),k%2?light:steel);
   q(face(0,3),face(1,3),face(1,5),face(0,5),id?0x233e48:rust);
  });
 }
 if(!hydro)for(const z of [233,287]){wall(-11,z,11,z,6,8,steel);for(let i=-10;i<=10;i+=2)tube(i,z,6,i+2,z,8,.11,light);for(const d of [-1,1])tube(d*10.6,z,-16,d*10.6,z,8,.54,rust);}
 for(const z of [0,740,824,1120]){const [a,b]=route.bounds(z);for(const x of [a,b])tube(x,z,0,x,z,6,.18,steel);wall(a,z,b,z,5,6,rust);for(let i=0;i<32;i++)wall(a+(b-a)*i/32,z-.02,a+(b-a)*(i+1)/32,z-.02,5.15,5.85,i%2?steel:white);}
 for(const z of route.gates){const [a,b]=route.bounds(z);strip(a,b,z,z+.13,.023,mint);}


 strip(-160,160,1140,1320,-16,0x288990,2);flush();
}
function buildRoadProps(q){
 for(const {l,u,a,b,h,type,facing} of route.props){
  // Передняя кромка j=0 обращена к проезду с обеих сторон.
  function p(i,j,y){
   const dx=facing?(facing>0?j:1-j):i;
   const dz=facing?(facing>0?1-i:i):j;
   const z=a+dz*(b-a);return [l+dx*(u-l),route.at(z).y+y,-z];
  }
  if(!route.dam&&typeof udStamp==='function'&&udStamp(q,type==='pipes'?'logs':type,(x,y,t)=>p(x,y,t*h)))continue;
  if(route.dam&&!route.extreme&&typeof drawDamKit==='function'&&drawDamKit(type,p,h,q))continue;
  function box(i,I,j,J,y,Y,c,k=0){
   const A=p(i,j,y),B=p(I,j,y),C=p(I,J,y),D=p(i,J,y);
   const E=p(i,j,Y),F=p(I,j,Y),G=p(I,J,Y),H=p(i,J,Y);
   q(A,B,F,E,c,1,[.64,.64,1,1],k);q(B,C,G,F,c,.78,null,k);
   q(C,D,H,G,c,.83,null,k);q(D,A,E,H,c,.91,null,k);q(E,F,G,H,c,1,null,k);
  }
  const iron=0x344754,gold=0xffdc66;
  const wood=0xb97844,cream=0xffedcb,accent=[0xc44c35,0x238989,0x406995,0xd78b27][Math.round((a+b)/2)%4];
  const B=(x,X,z,Z,y,Y,c)=>box(x,X,z,Z,y*h,Y*h,c);
  // Сечения круглых деталей: вертикальные или вдоль дороги.
  function round(x,z,y,r,R,len,c,forward=false){
   const pt=(i,t)=>{const angle=i*Math.PI/6,d=r+(R-r)*t,dx=d*Math.cos(angle),v=d*Math.sin(angle);
    return forward?p(x+dx,z+t*len,h*y+v*(facing?b-a:u-l)):p(x+dx,z+v,h*(y+t*len));};
   const mid=forward?p(x,z+len,h*y):p(x,z,h*(y+len));
   for(let i=0;i<12;i++){
    const A=pt(i,0),D=pt(i,1),C=pt(i+1,1);
    const F=pt(i+1,0);
    q(A,D,C,F,c,.82+.16*Math.cos(i*Math.PI/6));q(D,C,mid,mid,c);
    if(forward){const center=p(x,z,h*y);q(F,A,center,center,c,.78);}
   }
  }
  const ring=(y,r,R,t,c)=>round(.5,.5,y,r,R,t,c);
  if(type==='bench'){
   for(const x of [.08,.84]){B(x,x+.08,.09,.93,0,.46,iron);B(x,x+.08,.84,.95,.45,1,iron);}
   for(let i=0;i<4;i++)B(0,1,.02+i*.2,.19+i*.2,.46,.54,wood);
   for(const y of [.62,.83])B(0,1,.74,.84,y,y+.16,wood);
  }else if(type==='pot'||type==='basket'){
   const pot=type==='pot',t=pot?.42:.76;
   ring(0,.32,.46,t,pot?0xb85936:wood);ring(t-.08,.49,.49,.1,pot?0xe89c66:0xe0a561);
   if(pot){
    ring(t+.02,.048,.038,.35,wood);
    for(let i=0;i<6;i++)round(.5+.25*Math.cos(i*1.047),.5+.25*Math.sin(i*1.047),.55,.24,.09,.3,i%2?0x48854b:0x316346);
    ring(.68,.34,.1,.32,0x619540);
   }else{
    for(const y of [.14,.32,.5])ring(y,.335+y*.18,.344+y*.18,.04,0x805333);
    for(let i=0;i<7;i++)round(.5+.31*Math.cos(i*.898),.5+.31*Math.sin(i*.898),.78,.125,.082,.22,i%2?gold:0xef732c);
   }
  }else if(type==='bin'||type==='drum'){
   const bin=type==='bin';ring(0,.43,.46,.94,bin?0x246557:accent);
   for(const y of [0,.3,.67,.91])ring(y,.48,.48,.038,iron);
   ring(.948,.49,.47,.052,bin?iron:0xa2adb1);
   if(bin)B(.25,.75,.025,.15,.72,.86,0x19292b);else ring(.41,.47,.47,.16,cream);
  }else if(type==='stall'||type==='cart'){
   const stall=type==='stall',t=stall?.37:.74;
   if(!stall)for(const x of [.18,.82]){
    round(x,.03,.2,.13,.13,.94,iron,true);round(x,0,.2,.065,.065,.04,cream,true);
   }
   B(.01,.99,.07,.93,stall?0:.32,t-.065,wood);B(0,1,.03,.97,t-.065,t,accent);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)B(.02+i*.25,.23+i*.25,.06+j*.3,.33+j*.3,t,t+(stall?.065:.19)+.03*((i+j)%2),[0xe45432,gold,0x85a13c,0xf79031][i]);
   if(stall){
    for(const x of [.03,.92])for(const z of [.1,.85])B(x,x+.05,z,z+.05,t,.94,wood);
    for(let i=0;i<10;i++){
     const x=i/10,X=(i+1)/10,c=i%2?cream:accent;
     q(p(x,0,.84*h),p(X,0,.84*h),p(X,1,h),p(x,1,h),c);
     B(x,X,0,.025,.75,.84,c);
    }
   }
  }else if(type==='cone'){
   B(0,1,0,1,0,.09,iron);ring(.09,.43,.26,.42,0xff6121);ring(.51,.26,.18,.2,cream);ring(.71,.18,.06,.29,0xff6121);
  }else if(type==='case'){
   B(0,1,0,1,0,.69,iron);B(0,1,0,1,.69,.91,accent);B(.31,.69,.39,.61,.91,1,iron);
   for(const x of [.12,.78])B(x,x+.1,-.01,.05,.54,.83,gold);
  }else if(type==='reel'){
   ring(0,.5,.5,.1,wood);ring(.1,.39,.39,.78,iron);
   for(let i=0;i<9;i++)ring(.11+i*.085,.405,.405,.046,0x506474);
   ring(.88,.5,.5,.1,wood);ring(.98,.1,.1,.02,iron);
  }else if(type==='pipes'){
   B(0,1,0,1,0,.09,wood);
   for(const [x,y] of [[.17,.36],[.5,.36],[.83,.36],[.335,.81],[.665,.81]]){
    round(x,.015,y,.158,.158,.985,0x79959a,true);
    round(x,0,y,.126,.126,.016,0x233741,true);
   }
  }else if(type==='container'||type==='generator'){
   const gen=type==='generator';
   // Боковины только у торцевых стоек, корпус не дублирует их грани.
   B(.05,.95,.05,.95,0,.95,gen?0xd89831:accent);B(0,1,0,1,.95,1,iron);
   B(0,.05,0,1,0,.95,iron);B(.95,1,0,1,0,.95,iron);
   if(gen){
    B(.12,.56,.02,.05,.19,.83,iron);
    for(let i=0;i<7;i++)B(.13,.55,0,.02,.22+i*.085,.25+i*.085,0x75868a);
    B(.68,.88,0,.05,.44,.78,iron);B(.72,.84,-.005,0,.6,.72,0x7be4c7);
   }else{
    for(let i=1;i<12;i++){
     const x=i/12;
     if(i!==5&&i!==6)B(x,x+.035,.01,.05,.05,.91,accent);
     B(x,x+.035,.95,.99,.05,.91,accent);
    }
    for(const x of [.43,.535])B(x,x+.035,0,.05,.04,.94,0xc4c9bf);
   }
  }else if(type==='panel'){
   box(0,1,0,1,-.03,.19,iron);box(.03,.97,.05,.95,.19,h-.08,0x49868a);
   box(0,1,0,1,h-.08,h,0x9baead);
   for(const x of [.08,.53]){
    box(x,x+.39,.025,.05,.27,1.32,0x6a999a,3);
    for(let i=0;i<5;i++)box(x+.05,x+.34,0,.025,.94+i*.067,.971+i*.067,iron,3);
    box(x+.31,x+.34,0,.025,.55,.76,iron,3);
   }
   box(.19,.34,0,.025,.55,.74,gold);
  }else if(type==='barrier'){
   box(0,1,0,1,-.03,.27,0x858985);box(0,1,.19,.81,.27,h,0xbcbcb0);
   for(const x of [.07,.77]){
    box(x,x+.16,.17,.83,.46,h+.005,iron,3);
    box(x+.025,x+.135,.15,.17,.54,.86,gold);
   }
  }else if(type==='flowers'){
   box(.03,.97,.04,.96,-.03,.48,0xb66546);box(0,1,0,1,.43,.54,0xe9b581);
   box(.04,.96,.07,.93,.54,.55,0x533e32);
   for(let i=0;i<9;i++){
    const x=.09+i*.102,z=i%2?.35:.63,y=h-.07-(i%3)*.035;
    box(x-.083,x+.083,z-.27,z+.27,.55,y,i%2?0x488445:0x386346);
    box(x-.03,x+.03,z-.06,z+.06,y,y+.07,i%3?0xff7992:0xffedcb);
   }
  }else{
   for(let i=0;i<3;i++){
    const x=i/3;
    box(x+.01,x+.323,.03,.97,-.02,.77,0x70452c);
    for(let j=0;j<6;j++)box(x+.004,x+.329,0,1,j*.13,j*.13+.105,j%2?0xd3985c:0xb57b46);
    for(const t of [.018,.285])box(x+t,x+t+.031,-.008,0,0,.77,0xe4b67a);
    for(let m=0;m<4;m++)for(let n=0;n<5;n++){
     const X=x+.055+m*.074,Z=.14+n*.18;
     box(X-.031,X+.031,Z-.078,Z+.078,.77,h-.024*((m+n)%3),[0xf89a30,0x9abe48,0xd84a31][i]);
    }
   }
  }
 }
}
function buildCity(quad,flush){
 buildRoadProps(quad);flush();
 if(!route.dam&&typeof udTrail==='function')udTrail(quad,flush);
 if(route.extreme)return buildExtreme(quad,flush);
 if(route.dam)return buildDam(quad,flush);
 const y=z=>route.at(z).y,p=(x,z,h=0)=>[x,y(z)+h,-z];
 function floor(x,X,z,Z,c,h=0,k=h,f=1,m=0){quad(p(x,z,h),p(X,z,h),p(X,Z,k),p(x,Z,k),c,f,null,m);}
 function panel(x,X,z,h,H,c){floor(x,X,z,z,c,h,H);}
 const cream=0xffedc8,ink=0x203443,gold=0xffba36,sea=0x147c88,red=0xda503e;
 // Запечённая боковая тень. Доли поперечника монотонны даже в узких местах.
 function asphalt(z,shade,view){
  const row=s=>{
   const [l,r]=route.bounds(s),w=r-l,open=view&&view[2]<0;
   const t=open?.04:Math.min(.82,(2.9+.75*Math.sin(s*.21)+.44*Math.cos(s*.43))/w);
   return [l,l+w*.036,l+w*t,l+w*(t+.072),r-w*.065,r].map(x=>p(x,s));
  };
  const A=row(z),B=row(z+1),f=view&&view[2]<0?[.73,.92,.96,1,.96,.57]:[.33,.53,.59,.99,1,view?.92:.56];
  for(let i=0;i<5;i++)quad(A[i],A[i+1],B[i+1],B[i],0x838485,shade,[f[i],f[i+1],f[i+1],f[i]],4);
  if(!view){
   for(const i of [0,5]){const x=i?29:-29;quad(A[i],p(x,z),p(x,z+1),B[i],0x838485,shade*f[i],null,4);}
  }
 }
 // Единая геометрия пола; лестничные ветки не дублируют асфальт.
 let roadBatch=false;
 for(let z=-12;z<route.length+20;z++){
  const {type,g,inside,split}=route.at(z),shade=route.bridges.some(([a,b])=>z>=a&&z<b)?.49:1;
  const view=route.views.find(([a,b])=>a<=z&&z<b);
  const road=!!view||(!inside&&type!=='stairs'&&type!=='stone');
  if(road!==roadBatch){flush(roadBatch);roadBatch=road;}
  if(view)asphalt(z,shade,view);
  else if(type==='stairs'||inside){
   const l=split?0:-29,R=inside?2:29;
   if(split)floor(-29,0,z,z+1,0x878481);
   if(inside)floor(2,29,z,z+1,0x878481);
   for(let j=0;j<3;j++){
    const a=z+j/3,b=a+1/3;
    floor(l,R,a,b,0xb4aea4,0,g/3,shade);floor(l,R,b,b,0x625852,g/3,0);
    floor(l,R,b-.035,b,0xffd379,g*(1/3-.035)+.004,g/3+.004,shade);
   }
  }else if(type==='stone'){
   const light=x=>z>=420&&z<429&&x>0?1:shade;
   floor(-29,0,z,z+1,0x796d66,0,0,shade);floor(0,29,z,z+1,0x796d66,0,0,light(1));
   const tone=z<300?0xccb9a2:z<500?0xd8aa86:z<1000?0xb4a99f:0xcebeaa;
   for(let j=0;j<3;j++)for(let k=-16;k<16;k++){
    const a=z+j/3,x=k*1.25+(j+z&1)*.625;
    floor(x,x+1.23,a,a+.317,tone,.005,.005,light(x)*(.85+.1*Math.sin(k*73+a*19)),5);
   }
  }else{
   asphalt(z,shade,null);
   if(z%13===4){const [l,r]=route.bounds(z),x=l+.48;
    floor(x,x+.34,z,z+.61,0x363e43,.009,.009,shade);
    for(let k=0;k<6;k++)floor(x+.025,x+.315,z+.045+k*.092,z+.083+k*.092,0x687173,.014,.014,shade);
   }
  }
  if(z%32===0)flush(roadBatch);
 }
 flush(roadBatch);
 const palettes=[[0xfed178,0xf7e7c3,0xe07651,0x77bfb6],[0x3883a3,0x88cdd6,0xf3e4ca,0x3474a1],[0xffb552,0xdf6047,0xffdf94,0x48a595],[0xc79373,0xf5d5a1,0xd9815e,0xf7e4bd],[0xbc593e,0x509596,0xe0b166,0xeec9a2],[0xe8976f,0xffdfaa,0x57a9bc,0xf4b55f],[0xfcdbab,0xed995e,0xe7d8c6,0xbe6649],[0xf9ebd2,0x75c5cb,0xffca78,0xf3eee4]];
 route.blocks.forEach((poly,id)=>{
  const side=route.sides[id],z0=Math.min(...poly.map(v=>v[1])),zone=route.zones.reduce((n,[s],i)=>s<=z0?i:n,0);
  if(side&&route.views.some(([a,b,d])=>z0>=a&&z0<b&&side===-d))return;
  const bed=id>=route.beds,market=!route.ridge&&id===route.beds-2,station=id===route.beds-1;
  const color=market?0xe47546:station?0xf3c770:palettes[(zone+(route.ridge?6:0))%palettes.length][id%4];
  const top=y(z0)+(station?8:market?5:zone===7?4:5+id*7%5);
  const area=poly.reduce((s,[x,z],i)=>{const b=poly[(i+1)%poly.length];return s+x*b[1]-z*b[0];},0);
  for(let i=0;i<poly.length;i++){
   if(side&&i>=poly.length-3){
    const end=i===poly.length-3,start=i===poly.length-1;
    if(!route.lanes.some(([a,b,d])=>d===-side&&((end&&poly[i][1]===a)||(start&&poly[0][1]===b))))continue;
   }
   const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length],len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len;
   const out=side||Math.sign(area),shade=.73+.22*Math.abs(dz)+.035*Math.sin(id*12);
   const a=(u,h,o=0)=>[x+dx*u+out*dz*o,h,-z-dz*u+out*dx*o];
   const base=u=>y(z+dz*u);
   function face(u,v,h,H,c,o=0){quad(a(u,h,o),a(v,h,o),a(v,H,o),a(u,H,o),c,shade);}
   function ledge(u,v,h,d,c){quad(a(u,h),a(v,h),a(v,h,d),a(u,h,d),c,shade);}
   if(bed){
    const b=base(0),B=base(len);quad(a(0,b-.1),a(len,B-.1),a(len,B+.6),a(0,b+.6),0xc67c51);
    const mid=(u,h)=>[(a(u,0)[0]+(x<0?-8:8))*.5,h,(-z-dz*u-(x<0?1305:1307))*.5];
    quad(a(0,b+.6),a(len,B+.6),mid(len,B+1.2),mid(0,b+1.2),i%2?0x387556:0x55955d);
    quad(mid(0,b+1.2),mid(len,B+1.2),p(x<0?-8:8,x<0?1305:1307,1.65),p(x<0?-8:8,x<0?1305:1307,1.65),0x74a958);continue;
   }
   const low=Math.min(base(0),base(len))-1;
   quad(a(0,low),a(len,low),a(len,top),a(0,top),color,shade*(side===1?.76:1),[.48,.48,1,1]);
   const shadow=(u,v,h,H)=>quad(a(u,h,.008),a(v,h,.008),a(v,H,.008),a(u,H,.008),color,shade*(side===1?.76:1),[.84,.84,.4,.4]);
   shadow(0,len,top-.78,top-.41);
   ledge(0,len,top-.27,.19,0x674f45);
   face(0,len,top-.42,top-.27,0x796253,.019);
   if(len>3){
    face(.12,.22,base(.17)-.12,top-.27,0x484d50,.104);
    face(.18,.21,base(.17),top-.27,0x98938a,.112);
    for(let t=top-1;t>base(.17);t-=2.2)face(.09,.25,t,t+.055,ink,.12);
   }
   face(0,len,top-.27,top+.05,zone===1?ink:0xa54d36,.035);
   const count=Math.max(1,Math.floor(len/2.25));
   for(let j=0;j<count;j++){
    const u=j*len/count,v=(j+1)*len/count,m=(u+v)/2,b=base(m),door=(j+id)%4===0||market;
    quad(a(u,base(u)-.3,.012),a(v,base(v)-.3,.012),a(v,base(v)+.43,.012),a(u,base(u)+.43,.012),zone===1?ink:0x766258,shade);
    if(len<1.65)continue;
    if(door){
     face(m-.73,m+.73,b-.42,b+2.38,cream,.03);face(m-.62,m+.62,b-.39,b+2.23,market?ink:id%2?sea:0x704332,.045);
     for(const t of [-.49,.055]){
      face(m+t,m+t+.435,b+.18,b+.84,0x384548,.051);
      face(m+t,m+t+.435,b+1.17,b+2.07,0x283944,.051);
      face(m+t,m+t+.435,b+1.93,b+2.07,0x627681,.055);
     }
     face(m+.36,m+.43,b+.92,b+1.1,gold,.057);
     // Светильник с козырьком и табличка у входа.
     if(!market&&zone!==2&&b+2.98<top){
      face(m-.055,m+.055,b+2.44,b+2.9,ink,.048);
      ledge(m-.13,m+.13,b+2.86,.28,ink);
      face(m-.12,m+.12,b+2.8,b+2.88,ink,.28);
      face(m-.085,m+.085,b+2.59,b+2.8,0xffe6ab,.23);
      face(m-.1,m+.1,b+2.56,b+2.6,ink,.24);
     }
     if(v-u>2.28){face(m+.79,m+1.06,b+1.42,b+1.62,cream,.045);face(m+.81,m+1.04,b+1.44,b+1.6,sea,.056);
      for(let n=0;n<2;n++)face(m+.85+n*.09,m+.883+n*.09,b+1.48,b+1.56,cream,.064);
     }
    }
    for(let h=b+(door?3.12:1);h+1.45<top-.22;h+=2.74){
     face(m-.56,m+.56,h,h+1.4,cream,.024);face(m-.46,m+.46,h+.09,h+1.32,ink,.044);
     const glass=(id+j+Math.floor(h-b))%5;
     quad(a(m-.41,h+.18,.056),a(m+.41,h+.18,.056),a(m+.41,h+1.24,.056),a(m-.41,h+1.24,.056),[0x79929a,0x98b0b5,0xbba88c,0x637b88,0x8199a4][glass],shade,[.25,.37,1,.83],1);
     face(m-.43,m+.43,h+.74,h+.79,ink,.066);face(m-.024,m+.024,h+.12,h+1.3,ink,.068);
     const balcony=h>b+2.8&&(j+id)%3===1&&h<b+5;
     if(!balcony)shadow(m-.59,m+.59,h-.26,h-.045);
     ledge(m-.59,m+.59,h+.06,.14,cream);
     face(m-.59,m+.59,h-.05,h+.06,0x604939,.14);
     if(glass===1||glass===3){
      for(const s of [-1,1])quad(a(m+s*.41,h+.18,.06),a(m+s*.29,h+.18,.06),a(m+s*.17,h+1.24,.06),a(m+s*.41,h+1.24,.06),glass===1?0xe1ccb0:0xa4b7ae,shade,[.55,.68,.97,.74]);
     }
     if(glass===2&&v-u>2.05){
      for(const s of [-1,1]){const t=m+s*.79;face(t-.19,t+.19,h,h+1.4,0x385958,.063);
       for(let k=0;k<5;k++)face(t-.15,t+.15,h+.14+.25*k,h+.19+.25*k,0x527570,.075);
      }
     }
     if(balcony){
      shadow(m-.8,m+.8,h-.72,h-.16);
      for(const s of [-1,1]){const t=m+s*.61;quad(a(t,h-.62),a(t,h-.52),a(t,h-.16,.52),a(t,h-.16,.44),ink);}
      ledge(m-.8,m+.8,h-.16,.58,0x634344);face(m-.8,m+.8,h-.2,h-.08,cream,.58);face(m-.8,m+.8,h+.57,h+.63,ink,.58);
      for(let k=-3;k<=3;k++)face(m+k*.25-.022,m+k*.25+.022,h-.09,h+.58,ink,.58);
      if(glass!==0){
       face(m-.65,m+.12,h+.32,h+.55,0xa5553b,.61);
       for(let k=0;k<7;k++){
        const t=m-.61+k*.11,H=h+.67+.19*Math.sin(k*4+id);
        quad(a(t-.08,h+.54,.63),a(t+.09,h+.54,.63),a(t+.15,H,.68),a(t-.04,H+.07,.66),[0x385b45,0x748450,0x547449][k%3]);
       }
      }
     }
    }
    if(market||zone===2&&door){
     for(let k=0;k<6;k++){
      const l=u+(v-u)*k/6,r=l+(v-u)/6,c=k%2?cream:j%2?red:sea;
      quad(a(l,b+3.05),a(r,b+3.05),a(r,b+2.65,.91),a(l,b+2.65,.91),c);face(l,r,b+2.51,b+2.65,c,.91);
     }
    }
    if(zone===3&&!door){ // мозаика на стенах старого города
     for(let k=0;k<4;k++){
      const l=m-.8+.42*k;quad(a(l,b+.68,.06),a(l+.19,b+.51,.06),a(l+.38,b+.68,.06),a(l+.19,b+.85,.06),k%2?cream:sea);
     }
    }
   }
  }
  if(id%6===5)flush();
 });
 flush();buildCoast(quad,flush);
 // Проезды: синяя гостиница, крытый рынок, терракотовая аркада.
 for(const [z,Z,x,X] of route.bridges){
  const c=z===288?0x307fa8:z===420?0xd29644:0xbd5d42;
  for(let s=z;s<Z;s++){floor(x,X,s,s+1,0x453c3c,3.45,3.45);floor(x,X,s,s+1,0xb75f41,7.5,7.5);}
  // Окна и отделка порталов.
  for(const s of [z,Z]){
   panel(x,X,s,3.45,7.5,c);panel(x,X,s-.02,3.46,3.68,cream);
   for(let u=x+.7;u<X-1.1;u+=1.85){panel(u,u+1.12,s-.04,4.36,6.3,cream);panel(u+.09,u+1.03,s-.06,4.5,6.18,ink);}
  }
  for(let s=z+.4;s<Z;s+=2){floor(x,X,s,s+.17,0x633e33,3.36);floor((x+X)/2-.55,(x+X)/2+.55,s,s+.17,0xffe9a5,3.34);}
 }
 if(!route.ridge){
 panel(-3.4,-.6,739.94,4.1,6.9,ink);panel(-3.28,-.72,739.91,4.22,6.78,cream);
 panel(-2.06,-1.94,739.87,5.45,6.51,ink);panel(-2.06,-1.29,739.86,5.44,5.56,ink);
 for(const x of [-2.85,-1.15])floor(x,x+.08,721,740,ink,7,7);
 for(const [z,c] of [[726,red],[735,sea]]){
  for(const t of [z,z+2]){panel(-3.05,-.95,t,4.7,7,c);panel(-2.87,-1.13,t-.02,5.6,6.72,ink);}
  for(const x of [-3.05,-.95]){floor(x,x,z,z+2,c,4.7,4.7);quad(p(x,z,4.7),p(x,z+2,4.7),p(x,z+2,7),p(x,z,7),c);}
  floor(-3.05,-.95,z,z+2,ink,4.7);
 }
 }
 function span(z){let l=-26,r=26;for(const w of route.bins.get(Math.floor(z/8))||[]){if(!w.dz)continue;const t=(z-w.z)/w.dz;if(t<0||t>1)continue;const x=w.x+t*w.dx;if(x<route.spawn[route.gates.indexOf(z)])l=Math.max(l,x);else r=Math.min(r,x);}return [l,r];}
 route.gates.forEach((z,i)=>{
  const [l,r]=span(z),end=z===route.length;
  const cliff=route.views.find(([a,b])=>a<=z&&z<b);
  if(cliff){const x=cliff[2]>0?r:l;panel(x-.055,x+.055,z,0,3.83,ink);}
  if(!(l+.43<route.spawn[i]&&route.spawn[i]<r-.43))throw Error('Проверить ворота '+i);
  if(route.bridges.some(([a,b])=>z>=a&&z<=b)){floor(l,r,z,z+.11,0xffdc66,.019);return;}
  for(let j=0;j<20;j++)for(let k=0;k<(end?2:1);k++){
   const u=l+(r-l)*j/20,v=l+(r-l)*(j+1)/20;
   panel(u,v,z,3.45+k*.35,3.8+k*.35,(j+k)%2?0xffffff:end?ink:red);
   if(end)floor(u,v,z-.7+k*.35,z-.35+k*.35,(j+k)%2?cream:ink,.02);
  }
  floor(l,r,z,z+.11,0xffdc66,.019);
 });
 for(const z of [24,132,219,328,409,462,680,929,1205,1300]){
  const [l,r]=route.bounds(z);
  const h=t=>5-3.6*t*(1-t),pt=(t,d=0)=>p(l+(r-l)*t,z,h(t)-d);
  const n=Math.ceil((r-l)/.67);
  for(let j=0;j<n;j++){
   const u=j/n,v=(j+1)/n,m=(u+v)/2;
   quad(pt(u),pt(v),pt(v,.04),pt(u,.04),ink);
   quad(pt(u+.08/n),pt(v-.08/n),pt(m,.47),pt(m,.47),[red,gold,sea,cream][j%4]);
  }
 }

 // Набережная: море, дальний берег и портовые краны за финишем.
 const water=y(route.length+20)-.1,pt=(x,z,h)=>[x,water+h,-z-800];
 quad(pt(-190,540,0),pt(190,540,0),pt(190,790,0),pt(-190,790,0),0x368fa6,1,null,2);
 for(let i=-8;i<9;i++){
  const x=i*14,h=11+7*Math.sin(i*.89);
  quad(pt(x,635,0),pt(x+14,635,0),pt(x+14,635,11+7*Math.sin((i+1)*.89)),pt(x,635,h),0x658e92);
 }
 for(const x of [-19,-11,14]){
  const post=(u,v,b,t,c)=>quad(pt(x+u,570,b),pt(x+v,570,b),pt(x+v,570,t),pt(x+u,570,t),c);
  post(-.5,.5,0,13,red);post(-4,11,11,11.6,red);post(-1,1,9,11,ink);post(9,9.1,6,11,ink);post(7,11,4.5,6,gold);
 }
 flush();
}

'use strict';
function buildExtreme(q,flush){
 const r=route,m=r.meta,forest=r.extreme==='timber',city=r.extreme==='skyline',sand=!forest&&!city;
 const Y=z=>r.at(z).y,P=(x,z,h=0)=>[x,Y(z)+h,-z],accent=forest?0xffbc51:city?0x54f6fa:0x38afa8,trim=forest?0x4e392c:city?0x23354b:0x9f5334;
 let seed=315;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function face(x,z,X,Z,h,H,c,k=1){q(P(x,z,h),P(X,Z,h),P(X,Z,H),P(x,z,H),c,k);}
 function box(x,z,w,d,h,H,c){const a=x-w/2,b=x+w/2,l=z-d/2,u=z+d/2;face(a,l,b,l,h,H,c);face(b,l,b,u,h,H,c,.76);face(b,u,a,u,h,H,c,.63);face(a,u,a,l,h,H,c,.88);q(P(a,l,H),P(b,l,H),P(b,u,H),P(a,u,H),c,1.1);}
 function ring(x,z,h,H,w,W,c,n=7){const p=(i,y,t)=>[x+t*Math.cos(i*2*Math.PI/n),Y(z)+y,-z+t*Math.sin(i*2*Math.PI/n)];for(let i=0;i<n;i++)q(p(i,h,w),p(i+1,h,w),p(i+1,H,W),p(i,H,W),c,.83+.17*Math.sin(6*i/n));}
 const span=z=>m.spans.some(([a,b])=>z>=a&&z<b);
 const bankRise=(t,d)=>forest?1.4+1.2*Math.sin(t*.09+d):3.6+2*Math.sin(t*.071+d);
 function abutment(t){
  const [l,u]=r.bounds(t);
  face(l,t,u,t,-34,0,trim,.83);
  for(const d of [-1,1]){
   const x=d<0?l:u, profile=city?[[0,.26],[2,.26]]:[[0,.26],[5,.26],[14,bankRise(t,d)],[50,9]];
   for(let i=1;i<profile.length;i++){
    const [o,h]=profile[i-1],[O,H]=profile[i],p=x+d*o,v=x+d*O;
    q(P(p,t,-34),P(v,t,-34),P(v,t,H),P(p,t,h),forest?0x65523d:trim,.86);
   }
  }
 }
 for(let z=-12;z<r.length+20;z++){
 const [a,b]=r.bounds(z),[A,B]=r.bounds(z+1),s=r.at(z),bridge=span(z),shade=forest&&!bridge?.86+.11*Math.sin(z*.62):1;
 const line=(l,u,t)=>l+(u-l)*t;
 const band=(l,u,L,U,h,H,c,k=1)=>q(P(l,z,h),P(u,z,h),P(U,z+1,H),P(L,z+1,H),c,k);
 if(s.split||s.type==='stairs'){
 if(s.split)band(a,0,A,0,0,0,0xdbab76);
 for(let i=0;i<3;i++){
 const t=i/3,u=(i+1)/3,l=s.split?0:line(a,A,t),L=s.split?0:line(a,A,u),v=line(b,B,t),V=line(b,B,u),h=Y(z+t)-Y(z+u);
 q(P(l,z+t),P(v,z+t),P(V,z+u,h),P(L,z+u,h),sand?0xe4b27b:0x97a9b6,.92+i*.035);face(L,z+u,V,z+u,0,h,trim);
 }
 }else if(forest&&bridge){for(let j=0;j<4;j++){const t=j/4,u=t+.25;q(P(line(a,A,t),z+t),P(line(b,B,t),z+t),P(line(b,B,u),z+u),P(line(a,A,u),z+u),0xbb8753,.76+.24*rand());}}
 else band(a,b,A,B,0,0,forest?(s.type==='stone'?0x988572:0xaa8057):city?(bridge?0x597a91:0x596071):bridge?0xd6ad8b:0xdca26a,shade*(s.type==='stone'?.88+.12*rand():1));
 for(const d of [-1,1]){
 const x=d<0?a:b,X=d<0?A:B,side=(t,h,H,c)=>face(x+d*t,z,X+d*t,z+1,h,H,c);
 side(0,-.75,bridge?.09:.26,trim);
 if(bridge||city){side(.025,.78,.88,forest?0x765533:accent);if(z%3===0)box(x+d*.10,z,.17,.16,-.13,.95,trim);}
 if(!bridge){
 if(city){band(x,x+d*2,X,X+d*2,.26,.26,0x3b4859);side(2,-80,.26,0x223047);}
 else{
 const rise=t=>bankRise(t,d);
 band(x,x+d*5,X,X+d*5,.26,.26,forest?0x647443:0xc08050);
 const v=(t,e,l,h)=>P(e+d*l,t,h);
 q(v(z,x,5,.26),v(z,x,14,rise(z)),v(z+1,X,14,rise(z+1)),v(z+1,X,5,.26),forest?0x526335:0xbf744c);
 q(v(z,x,14,rise(z)),v(z,x,50,9),v(z+1,X,50,9),v(z+1,X,14,rise(z+1)),forest?0x385135:0xcd8651);
 side(50,-34,9,forest?0x385135:0x965038);
 }
 }else if(z%9===0)box(x+d*.25,z,.45,.5,-45,-.4,trim);
 if(forest){
 if(!bridge&&z%3===0){const t=x+d*(2.1+rand()*3),h=5+rand()*9;ring(t,z,-.5,h*.8,.23,.14,0x62432a,5);for(let j=0;j<3;j++)ring(t,z,h*(.22+j*.18),h*(.66+j*.18),2.1-j*.38,.06,[0x1c4136,0x285543,0x397052][j],6);}
 if(z%6===0){const t=d*(26+rand()*13),h=10+rand()*17;ring(t,z,-28,h,.4,.17,trim,5);ring(t,z,3,h+4,4,.08,0x22493e);}
 if(z%4===0&&!bridge)ring(x+d*1.1,z,.1,.5+rand(),.65,.13,0x7b8174,5);
 }else if(city){
 if(z%16===0){const t=d*(32+rand()*9),h=6+rand()*42,w=10+rand()*6,col=rand()>.5?0x294258:0x434261;
 box(t,z,w,14,-90,h,col);box(t,z,w+.4,14.4,h,h+.5,trim);box(t,z,4,5,h+.5,h+3,0x788493);
 for(let y=-21;y<h-2;y+=3){face(t-w/2+.4,z-7.05,t+w/2-.4,z-7.05,y,y+1.3,rand()>.76?0xffcc89:0x6595ad);face(t-d*(w/2+.05),z-6,t-d*(w/2+.05),z+6,y,y+1.3,rand()>.77?0xffbacf:0x528297);}
 if(z%48===0){box(t,z,.18,.18,h+3,h+17,trim);box(t,z,.42,.42,h+17,h+17.5,0xff579b);}
 }
 if(!bridge&&z%24===0){box(x+d*1.1,z,.18,.18,.2,5,trim);box(x+d*1.1,z,.38,.38,3,5,d>0?accent:0xff70bb);}
 }else{
 if(z%13===0){const t=d*(32+rand()*10),h=9+rand()*22;ring(t,z,-36,h*.65,10,7,0xa24f36);ring(t,z,h*.65,h*.73,7.2,7.1,0xe6a464);ring(t,z,h*.73,h,7,5,0xbd6843);ring(t,z,h,h+.1,5,.01,0xf4bb7e);}
 if(!bridge&&z%8===0){const t=x+d*1.65,h=2+rand()*6;box(t,z,1.8,1.8,.15,.8,trim);ring(t,z,.65,h,.66,.52,0xe2aa6a,8);box(t,z,1.5,1.5,h-.2,h+.26,0xf4c88b);}
 }
 }
 if(bridge){
  band(a,b,A,B,-.75,-.75,trim,.62);
  band(-155,155,-155,155,-34,-34,forest?0x377e83:city?0x182136:0x965038);
  if(!span(z-1))abutment(z);
  if(!span(z+1))abutment(z+1);
 }
 if(forest&&bridge){const [lo,hi]=m.spans.find(([l,u])=>z>=l&&z<u);for(const j of [0,1]){const cable=t=>1.1+3.4*(2*(t-lo)/(hi-lo)-1)**2,u=r.bounds(z)[j],v=r.bounds(z+1)[j];q(P(u,z,cable(z)),P(v,z+1,cable(z+1)),P(v,z+1,cable(z+1)+.08),P(u,z,cable(z)+.08),trim);if(z%3===0)box(u,z,.055,.055,.88,cable(z),trim);}}
 if(city&&z>=326&&z<400){face(a,z,A,z+1,.26,5,0x35607c);face(b,z,B,z+1,.26,5,0x426984);band(a,b,A,B,5,5,0x19354d);if(z%5===0)face(a,z,b,z,4.76,4.99,accent);}
 if(z%36===0)flush();
 }
 for(const poly of r.blocks){poly.forEach(([x,z],i)=>{const [X,Z]=poly[(i+1)%poly.length];face(x,z,X,Z,-.3,1,trim);face(x,z,X,Z,1,5.6,0xde9d60);face(x,z,X,Z,5.6,6,accent);face(x,z,X,Z,6,7,0xffcf90);});for(let z=poly[0][1]+8;z<poly[3][1]-5;z+=10){const [a,b]=r.bounds(z);box(0,z,b-a+4,1.8,7,8.4,0xc68149);for(const x of [a-1,b+1])box(x,z,1.85,1.8,0,7,0xb4683c);}}
 for(const z of r.gates){const [a,b]=r.bounds(z);for(const [x,d] of [[a,-1],[b,1]]){box(x+.18*d,z,.34,.34,0,5.5,trim);box(x+.18*d,z,.37,.37,3,4.6,accent);}if(!z||z===r.length){box((a+b)/2,z,b-a+.7,.4,5,6,trim);for(let i=0;i<24;i++)for(let j=0;j<2;j++)face(a+(b-a)*i/24,z-.23,a+(b-a)*(i+1)/24,z-.23,5.1+j*.4,5.5+j*.4,(i+j)%2?0xffffff:0x112032);}}
 flush();
}
const extremeMaps={
 timber:{name:'Чёрный лес',title:'По кромке',hint:'На подвесных мостах держи руль прямо. Перед связкой виражей сбрось скорость.',
 zones:[[0,'ЛЕСОПИЛКА'],[148,'ВЕРХОВЬЕ'],[304,'ПРОПАСТЬ'],[456,'КОРНИ'],[628,'ДВОЙНАЯ ПЕТЛЯ'],[808,'ДЛИННЫЙ МОСТ'],[964,'ПОРОГИ']],
 path:[[0,0,5],[32,0,3],[65,12,4],[78,13,3],[115,-8,4],[132,-12,3],[148,-12,3],[183,5,4],[198,7,3],[225,7,1.48],[277,7,1.48],[304,7,4],[340,-14,4],[355,-15,3],[385,2,4],[410,14,4],[424,14,3],[456,0,4],[482,0,1.65],[534,0,1.65],[548,0,4],[577,-14,4],[590,-14,3],[628,4,4],[650,12,3],[660,12,3],[700,-12,4],[712,-12,3],[750,11,4],[760,11,3],[795,-5,4],[808,-5,3],[830,-5,1.32],[911,-5,1.32],[931,-5,4],[964,10,4],[980,10,3],[1016,-11,4],[1030,-11,3],[1058,0,3],[1080,0,1.55],[1100,0,4]],
 profile:[[0,.22],[45,.1],[146,.17,'stone'],[190,.11],[274,.25],[303,.09],[450,.22],[475,-.04],[479,.145],[536,.09],[620,.135,'stone'],[690,.08],[805,.22],[824,.11],[908,.27],[938,.085],[1057,.18],[1080,.08]],lips:[479],spans:[[216,286],[470,542],[819,921]],
 props:[[16,-1,'pipes',1.6,2,1],[69,1,'case',1,.7,.6],[126,-1,'reel',1.25,1.25,1],[176,1,'case',1,.7,.6],[338,-1,'pipes',1.7,2,1],[412,1,'reel',1.4,1.4,1],[581,-1,'case',1,.7,.5],[698,-1,'reel',1.3,1.3,1],[973,1,'pipes',1.6,2,1],[1022,-1,'case',1,.7,.6]]},
 skyline:{name:'Мегаполис',title:'Выше улиц',hint:'Четыре вылета. Выстраивай линию до рампы, тормози после приземления.',
 zones:[[0,'ВЕРТОЛЁТНАЯ ПЛОЩАДКА'],[164,'РЕКЛАМНЫЙ КВАРТАЛ'],[326,'СТЕКЛЯННЫЙ ПЕРЕХОД'],[486,'АНТЕННЫ'],[638,'ОТЕЛЬ'],[800,'ТЕЛЕБАШНЯ'],[970,'ПАРКИНГ']],
 path:[[0,0,7],[30,0,4],[44,0,2],[86,0,2],[96,0,5],[127,-13,4],[139,-13,4],[164,0,5],[188,13,4],[200,13,4],[228,0,5],[245,0,1.55],[293,0,1.55],[305,0,5],[326,0,4],[355,-15,4],[369,-15,3],[403,6,4],[415,6,3],[443,-9,4],[453,-9,4],[486,6,5],[510,6,2],[559,6,2],[578,6,5],[607,-10,4],[620,-10,4],[638,-4,5],[665,9,4],[679,9,3],[705,-6,4],[717,-6,3],[750,12,4],[764,12,4],[790,0,5],[800,0,4],[825,0,1.4],[882,0,1.4],[900,0,5],[926,-13,4],[940,-13,4],[970,1,5],[993,12,4],[1005,12,3],[1033,-5,4],[1044,-5,3],[1068,5,4],[1080,5,3],[1108,-7,4],[1120,-7,3],[1140,0,4],[1160,0,6]],
 profile:[[0,.31],[32,.14],[39,-.06],[43,.16],[86,.09],[220,.26],[238,-.05],[242,.16],[293,.3,'stairs'],[307,.1],[476,.28],[505,-.065],[509,.17],[560,.09],[630,.19],[657,.095],[791,.32],[817,-.055],[821,.16],[882,.24],[899,.09],[965,.12],[1020,.08],[1135,.24,'stairs'],[1150,.06]],lips:[43,242,509,821],spans:[[40,88],[242,294],[506,560],[820,885]],
 props:[[19,1,'generator',2.4,1.6,1.6],[125,-1,'panel',1.6,1,1.6],[191,1,'generator',1.7,1.5,1.4],[318,-1,'case',1,.8,.6],[361,-1,'panel',1.4,.9,1.6],[409,1,'drum',.8,.8,1],[447,-1,'generator',1.7,1,1.3],[609,-1,'panel',1.4,1,1.4],[669,1,'generator',1.7,1.4,1.4],[754,1,'panel',1.5,1,1.6],[932,-1,'generator',1.9,1.4,1.4],[997,1,'case',1,.8,.6],[1072,1,'drum',.8,.8,1]]},
 temple:{name:'Красный каньон',title:'Врата солнца',hint:'Пилоны делят трассу надвое. Выбери сторону заранее и не срезай обратно слишком рано.',
 zones:[[0,'НЕКРОПОЛЬ'],[172,'КОЛОННАДА'],[354,'РАЗЛОМ'],[512,'АКВЕДУК'],[690,'ПЕСЧАНЫЕ ВОРОТА'],[854,'СУХОЕ РУСЛО'],[1036,'ХРАМ СОЛНЦА']],
 path:[[0,0,5],[27,0,3],[62,-16,4],[75,-16,4],[117,9,4],[134,9,3],[157,0,4],[172,0,5],[196,0,6],[254,0,6],[274,0,3],[304,14,4],[318,14,4],[354,-4,4],[383,-14,3],[393,-14,3],[424,5,4],[439,5,3],[470,-10,4],[480,-10,3],[505,0,4],[512,0,5],[538,0,6],[600,0,6],[620,0,3],[655,15,4],[668,15,4],[690,6,4],[716,-9,4],[731,-9,3],[755,0,3],[771,0,1.45],[824,0,1.45],[838,0,3],[854,0,4],[883,-16,4],[895,-16,4],[936,10,4],[950,10,3],[980,-7,4],[995,-7,3],[1025,0,4],[1036,0,5],[1062,0,5.3],[1130,0,5.3],[1148,0,3],[1176,13,4],[1188,13,4],[1220,-5,4],[1232,-5,3],[1255,0,2],[1270,0,5]],
 profile:[[0,.29],[28,.08],[145,.18,'stone'],[189,.32,'split'],[255,.09],[330,.145,'stone'],[381,.08],[494,.18],[536,.28,'split'],[601,.085],[740,.22],[765,-.05],[769,.16],[824,.34,'stairs'],[840,.08],[968,.11,'stone'],[1056,.33,'split'],[1133,.1],[1236,.3,'stairs'],[1255,.06]],lips:[769],spans:[[762,826]],splits:[[198,250,-3.8],[540,596,3.8],[1064,1126,-3.55]],props:[]}
};
function makeExtreme(id){
 const m=extremeMaps[id],length=m.path.at(-1)[0],path=[[-12,0,6],...m.path,[length+20,0,7]],profile=[[-12,.15],...m.profile.map(p=>p.slice())],splits=m.splits||[];
 const blocks=splits.map(([a,b])=>[[0,a],[1.85,a+7],[1.85,b-7],[0,b],[-1.85,b-7],[-1.85,a+7]]);
 const r=makeDamRoute({length,path,profile,blocks});
 const center=z=>{const [a,b]=r.bounds(z);return (a+b)/2;};
 const gates=[...m.zones.map(p=>p[0]),length],spawn=gates.map(center),yaw=gates.map(z=>Math.atan((center(z+8)-center(z))/8));
 const turns=[];for(let i=2;i<path.length-1;i++){
 const [s,x]=path[i],[a,l]=path[i-1],[b,h]=path[i+1],d=(h-x)/(b-s)-(x-l)/(s-a);
 if(Math.abs(d)>.29)turns.push([x,s,Math.sign(d),Math.max(29,Math.round(58-34*Math.abs(d)))]);
 }
 const forks=splits.map(([a])=>[a-30,a,'← ГЛАДКИЙ СПУСК · СТУПЕНИ →']);
 return Object.assign(r,{dam:false,extreme:id,meta:m,seed:id+'018',gates,spawn,yaw,zones:m.zones,lips:m.lips,turns,forks,warnings:turns.map(([,s,degrees,speed])=>({s,end:s+3,degrees,speed}))});
}

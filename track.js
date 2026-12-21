'use strict';
// Ла-Коста 0.8. Ручные поперечники [z, западный фасад, восточный фасад].
const route=(()=>{
 const ridge=new URLSearchParams(location.search).get('track')!=='coast';
 const id=new URLSearchParams(location.search).get('track');
 if(id==='skyline'&&typeof makeMetro==='function')return makeMetro();
 if(typeof extremeMaps!=='undefined'&&Object.prototype.hasOwnProperty.call(extremeMaps,id))return makeExtreme(id);
 if(ridge)return makeDamRoute();
 const replace=(arr,rows)=>arr.splice(0,arr.length,...rows);
 const length=1320;
 const streets=[
 [-12,-9,9],[0,-9,9],[24,-6,7],[40,-3,4],[54,-1.35,2.35],[66,-1.35,2.35],[84,-3,4],[99,-4,6],[116,1,11],[132,6,15],[145,6,16],[152,5,16],[167,1,10],[186,-8,2],[202,-11,-2],
 [219,-8.6,-4.4],[233,-8.6,-4.4],[241,-10,-1],[251,-9,4],[263,-3,13],[275,6,18],[288,11.35,14.65],[301,11.35,14.65],[305,10,16],[328,10,16],[346,7,16],[365,2,10],[382,-3,7],[394,-6,13],
 [409,-7,18],[424,-7,18],[436,-6,18],[444,-5,17],[462,-4,13],[479,-1,7],[493,1.45,4.55],[507,1.45,4.55],[520,-1,7],[532,-2,8],
 [548,-3,9],[558,-9,7],[570,-17,-2],[579,-19,-9],[591,-18,-11],[598,-17,-9],[610,-15,-1],[624,-5,9],[638,1,9],[650,3.3,6.7],[668,3.3,6.7],[680,2,8],[703,-2,6],
 [718,-8,7],[728,-15,7],[740,-19,6],[751,-20,5],[762,-20,5],[775,-16,6],[780,-13,8],[792,-8,8],[806,-4,6],[817,-2,4],[835,-2,4],[845,-3,5],[861,-3,5],[872,-4,6],
 [886,-3,8],[903,2,15],[918,9,20],[929,11,22],[939,4,21],[950,-10,10],[962,-21,-4],[972,-22,-11],[987,-18,-10],[1008,-11,-2],[1023,-7,2],[1042,-5,7],
 [1056,-3,13],[1064,-1.55,16],[1086,-1.55,17],[1100,-1.55,15],[1116,-3,12],[1136,2,13],[1152,8,17],[1165,10.8,15.2],[1178,10.8,15.2],[1205,10.8,15.2],[1225,8,16],[1247,4,13],[1270,-3,8],[1286,-5,5],[1294,-1.8,1.8],[1300,-14,15],[1320,-15,15],[1340,-15,15]];
 const marks=[[0,0,0],[94,.5,0],[202,-6.5,0],[288,13,0],[380,2,0],[479,3,0],[585,-14,0],[648,5,0],[718,1,0],[800,1,0],[888,3,.28],[982,-15,.14],[1023,-2,.13],[1136,7,.32],[1178,13,0],[1286,0,0],[1320,0,0]];
 if(ridge){
  replace(streets,[[-12,-8,8],[0,-8,8],[35,-3,3],[62,-3,3],[92,-5,5],[108,-4,8],[140,8,19],[154,9,19],[171,2,15],[204,-15,-3],[220,-19,-9],[241,-16,-5],[270,-3,5],[286,-1,3],[312,-1,3],[340,-3,5],[360,-8,6],[394,-20,-8],[410,-20,-7],[442,-5,8],[471,8,19],[485,9,17],[510,4,10],[530,-1,6],[550,-4,4],[579,-4,4],[613,-6,6],[636,-11,12],[650,-13,13],[692,-13,13],[712,-9,9],[734,-5,4],[760,-14,-5],[781,-20,-10],[797,-19,-7],[830,-3,12],[856,10,20],[875,10,20],[897,-2,13],[920,-18,-4],[939,-20,-10],[963,-12,-2],[990,-3,3],[1020,-3,3],[1052,-4,4],[1074,-6,6],[1108,6,16],[1125,7,16],[1160,-7,5],[1185,-15,-5],[1200,-15,-5],[1226,-6,5],[1248,-2,2],[1264,-2,2],[1296,-5,5],[1320,-14,14],[1340,-15,15]]);
  replace(marks,[[0,0,0],[92,0,.08],[154,14,-.18],[220,-14,.04],[286,1,0],[340,1,0],[410,-13,.32],[485,13,-.18],[550,0,0],[613,0,0],[712,0,0],[781,-15,0],[856,15,.05],[939,-15,.15],[990,0,0],[1074,0,.23],[1185,-10,0],[1248,0,0],[1320,0,0]]);
 }
 const gates=marks.map(m=>m[0]),spawn=marks.map(m=>m[1]),yaw=marks.map(m=>m[2]);
 const views=[[84,132,-1],[792,872,1],[1205,1286,-1]];
 function bounds(z){let i=1;while(i<streets.length-1&&streets[i][0]<z)i++;const a=streets[i-1],b=streets[i],t=(z-a[0])/(b[0]-a[0]);return [1,2].map(j=>a[j]+t*(b[j]-a[j]));}
 const blocks=[],sides=[],lanes=[[145,152,1],[591,598,-1]];
 if(ridge){replace(views,[[35,108,-1],[530,636,1],[990,1074,-1],[1264,1296,1]]);lanes.length=0;}
 function add(poly,side=0){blocks.push(poly);sides.push(side);}
 for(let i=1;i<streets.length;i++)for(const sign of [1,-1]){
  const j=sign===1?1:2,a=streets[i-1],b=streets[i],x=-26*sign;
  if(lanes.some(([z,,d])=>a[0]===z&&d===-sign))continue;
  add([[a[j],a[0]],[b[j],b[0]],[x,b[0]],[x,a[0]]],sign);
 }
 for(const [z,Z,d] of lanes)add([[26*d,z],[28*d,z],[28*d,Z],[26*d,Z]]);
 const arcade=blocks.length;
 if(ridge){
  add([[0,650],[4,658],[4,682],[0,692],[-4,682],[-4,658]]);
  add([[-8,1310],[-6,1310],[-6,1316],[-8,1316]]);
  add([[6,1310],[8,1310],[8,1316],[6,1316]]);
 }else{
 add([[3,1056],[7,1060],[9,1071],[9,1087],[6,1100],[3,1107],[1.55,1100],[1.55,1064]]);
 add([[5,409],[10,412],[10,421],[12,424],[10,435],[5,444],[0,438],[-2,423],[1,414]]);
 add([[-2,740],[1,745],[1.6,758],[1,772],[-1,780],[-6,770],[-11,762],[-11,753],[-7,746]]);
 add([[-10,1300],[-6,1300],[-5,1304],[-6,1310],[-11,1310]]);
 add([[6,1302],[10,1302],[12,1313],[6,1313],[5,1309]]);
 }
 const beds=blocks.length-2,bridges=ridge?[[286,312,-2,4],[1248,1264,-3,3]]:[[54,63,-2,3],[288,301,10,16],[420,429,-8,1],[493,507,1,5],[1064,1100,-2,2],[1165,1178,10,16]];
 const zones=[[0,'МИРАДОР'],[202,'СИНИЙ ОТЕЛЬ'],[382,'РЫНОК'],[532,'СТАРЫЙ ГОРОД'],[703,'ФУНИКУЛЁР'],[872,'СЕРПАНТИН'],[1042,'АРКАДЫ'],[1225,'НАБЕРЕЖНАЯ']];
 // Уклоны между отметками. Короткие вылеты заканчиваются на ровном по ширине спуске.
 const lips=[66,835,1182];
 const profile=[[-12,.16],[24,.29],[54,.19],[60,.11],[63,-.055],[66,.175],[90,.085],[145,.13],[202,.19],[235,.07,'stone'],[276,.12],[305,.37,'stairs'],[314,.15],[317,.34,'stairs'],[328,.17],[365,.08],[399,.09,'stone'],[445,.18],[479,.31],[507,.21],[525,.065],[555,.08,'stone'],[613,.105],[639,.215],[650,.32,'stairs'],[660,.13],[668,.35,'stairs'],[680,.105],[718,.075],[744,.29,'split'],[756,.12],[760,.31,'split'],[772,.13],[792,.32],[817,.24],[829,.11],[832,-.075],[835,.195],[872,.095],[918,.06],[968,.09,'stone'],[989,.14],[1023,.18],[1064,.26,'inside'],[1100,.15],[1116,.09],[1152,.22],[1165,.34,'stairs'],[1178,.06],[1180,-.04],[1182,.18],[1216,.105],[1247,.22],[1270,.15],[1291,.065],[1310,.04,'stone']];
 if(ridge){
  replace(zones,[[0,'МАЯК'],[108,'ЗМЕЙКА'],[286,'ГАЛЕРЕЯ'],[340,'ЦИТАДЕЛЬ'],[530,'КРАЙ СКАЛЫ'],[613,'БАШНЯ'],[712,'ШПИЛЬКИ'],[990,'ТРАМПЛИН'],[1074,'БАСТИОН'],[1248,'ПИРС']]);
  replace(lips,[62,312,579,1020]);
  replace(profile,[[-12,.16],[12,.31],[45,.17],[59,-.06],[62,.17],[90,.08],[142,.11],[195,.06,'stone'],[225,.14],[270,.25],[286,.32,'stairs'],[302,.12],[309,-.035],[312,.16],[340,.09],[385,.06],[413,.15],[465,.08,'stone'],[488,.22],[510,.33,'stairs'],[526,.13],[540,.27],[568,.13],[576,-.07],[579,.16],[613,.09],[650,.29,'split'],[692,.13],[725,.085],[777,.06,'stone'],[803,.11],[851,.06],[883,.095],[927,.055],[956,.17],[990,.28],[1008,.1],[1017,-.06],[1020,.17],[1052,.09],[1110,.07],[1135,.13],[1180,.085],[1205,.18],[1248,.29,'stairs'],[1264,.15],[1296,.055]]);
 }
 let y=1.92;for(let i=0;i<profile.length;i++){const p=profile[i];p[3]=y;y-=((profile[i+1]?.[0]??1340)-p[0])*p[1];}
 function at(z,x=3){let i=profile.length-1;while(i&&profile[i][0]>z)i--;const [base,g,t,h]=profile[i],type=t==='inside'?(x<2?'stairs':'road'):t==='split'?(x>0?'stairs':'road'):t||'road';return {y:h-(z-base)*g,g,type,split:t==='split',inside:t==='inside',w:6,left:3,right:3};}
 const bins=new Map();
 for(const poly of blocks)for(let i=0;i<poly.length;i++){
  const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length],dx=X-x,dz=Z-z,l2=dx*dx+dz*dz;
  if(!l2)throw Error('Пустая грань '+x+','+z);
  const w={x,z,dx,dz,l2};
  for(let b=Math.floor((Math.min(z,Z)-6)/8);b<=Math.floor((Math.max(z,Z)+6)/8);b++){if(!bins.has(b))bins.set(b,[]);bins.get(b).push(w);}
 }
 const turns=[[.5,92,1,63],[11,137,-1,52],[-6,242,1,39],[12,278,-1,40],[13,331,-1,58],[3,541,-1,39],[-14,581,1,34],[4,633,-1,42],[1,877,1,54],[14,921,-1,29],[-15,963,1,31],[13,1217,-1,61],[2,1268,1,54]];
 if(ridge)replace(turns,[[0,98,1,55],[14,147,-1,42],[-14,215,1,39],[1,274,-1,46],[1,346,-1,48],[-14,400,1,38],[13,475,-1,42],[0,726,-1,48],[-15,787,1,37],[15,863,-1,32],[-15,933,1,36],[0,1069,1,53],[11,1116,-1,41],[-10,1193,1,43],[0,1236,-1,48]]);
 const warnings=turns.map(([,s,degrees,speed])=>({s,end:s+3,degrees,speed}));
 const forks=[[364,409,'← РЫНОК · ПЛОЩАДЬ →'],[690,740,'← УЛИЦА · СТУПЕНИ →'],[1009,1056,'← ТОННЕЛЬ · ОБЪЕЗД →']];
 if(ridge)replace(forks,[[613,650,'← АСФАЛЬТ · ЛЕСТНИЦА →']]);
 return {ridge,length,views,bounds,arcade,forks,seed:ridge?'Скала 016':'Ла-Коста 08',at,blocks,sides,beds,gates,spawn,yaw,warnings,turns,bins,bridges,zones,lanes,lips};
})();
function makeDamRoute(custom){
 const length=custom?.length??1120;
 // Отметка, центр проезда, полуширина. Вне полотна нет городской сетки.
 const path=[[-12,0,6],[0,0,6],[28,0,3],[55,0,3],[83,9,5],[96,11,5],[111,9,4],[152,-12,6],[166,-14,5],[181,-12,5],[208,0,6],[222,0,10],[300,0,10],[316,0,6],[338,0,3],[398,0,3],[417,0,5],[450,-12,6],[468,-14,5],[485,-12,5],[520,8,6],[536,12,4],[580,12,3],[602,10,5],[646,-15,6],[662,-17,6],[680,-15,6],[710,-3,6],[722,0,8],[740,0,13],[824,0,13],[848,0,6],[865,0,4],[894,12,5],[909,14,5],[923,11,6],[958,-8,6],[976,-10,5],[991,-8,4],[1015,0,5],[1030,0,3],[1086,0,3],[1120,0,10],[1140,0,10]];
 const profile=[[-12,.15],[18,.33],[54,.1],[94,.07],[122,.16],[167,.08],[200,.17],[222,.24,'split'],[296,.1],[320,.24],[344,.12],[349,-.065],[353,.16],[400,.085],[428,.13],[456,.06],[486,.11],[525,.17],[540,.36,'stairs'],[555,.12],[562,.32,'stairs'],[577,.17],[599,.075],[640,.06],[672,.12],[710,.08],[740,.17],[818,.1],[852,.19],[880,.07],[928,.12],[955,.065],[986,.14],[1012,.29],[1030,.13],[1036,-.05],[1040,.155],[1085,.065]];
 if(custom){path.splice(0,path.length,...custom.path);profile.splice(0,profile.length,...custom.profile);}
 let height=1.8;profile.forEach((p,i)=>{p[3]=height;height-=((profile[i+1]?.[0]??length+20)-p[0])*p[1];});
 function at(z,x=0){let i=profile.length-1;while(i&&profile[i][0]>z)i--;const [s,g,t,h]=profile[i];return {y:h-(z-s)*g,g,type:t==='split'?(x>0?'stairs':'road'):t||'road',split:t==='split',inside:false,w:6,left:3,right:3};}
 function bounds(z){let i=1;while(i<path.length-1&&path[i][0]<z)i++;const [a,x,w]=path[i-1],[b,X,W]=path[i],t=(z-a)/(b-a),c=x+(X-x)*t,r=w+(W-w)*t;return [c-r,c+r];}
 const blocks=[[[0,232],[4,244],[4,276],[0,288],[-4,276],[-4,244]], [[-5,750],[-2,760],[-2,800],[-5,812],[-8,800],[-8,760]],[[5,750],[8,760],[8,800],[5,812],[2,800],[2,760]]];
 const bins=new Map();function edge([x,z],[X,Z]){const dx=X-x,dz=Z-z,w={x,z,dx,dz,l2:dx*dx+dz*dz};for(let k=Math.floor((Math.min(z,Z)-6)/8);k<=Math.floor((Math.max(z,Z)+6)/8);k++){if(!bins.has(k))bins.set(k,[]);bins.get(k).push(w);}}
 for(let i=1;i<path.length;i++)for(const j of [0,1]){const a=path[i-1][0],b=path[i][0];edge([bounds(a)[j],a],[bounds(b)[j],b]);}
 if(custom)blocks.splice(0,blocks.length,...custom.blocks);
 for(const poly of blocks)poly.forEach((v,i)=>edge(v,poly[(i+1)%poly.length]));
 const gates=[0,55,96,166,208,316,417,468,536,602,662,710,848,909,976,1015,length],spawn=gates.map(z=>{const [a,b]=bounds(z);return (a+b)/2;}),yaw=gates.map((z,i)=>Math.atan(((bounds(z+8)[0]+bounds(z+8)[1])/2-spawn[i])/8));
 const zones=[[0,'ГРЕБЕНЬ'],[55,'ВОДОСБРОС'],[208,'ЗАТВОРЫ'],[316,'ПОДВЕСНОЙ МОСТ'],[417,'КАНЬОН'],[536,'КАСКАД'],[602,'ВОДОВОДЫ'],[710,'МАШИННЫЙ ЗАЛ'],[848,'ОТВОДНОЙ КАНАЛ'],[1015,'НИЖНИЙ БЬЕФ']];
 const turns=[[0,51,1,49],[11,94,-1,38],[-14,164,1,39],[-2,203,-1,42],[0,413,-1,48],[-14,466,1,36],[11,535,-1,42],[11,593,-1,40],[-17,660,1,36],[0,862,1,42],[14,907,-1,35],[-10,975,1,38],[0,1013,-1,49]];
 return {ridge:true,dam:true,length,seed:'dam017',at,bounds,blocks,bins,gates,spawn,yaw,zones,turns,warnings:turns.map(([,s,degrees,speed])=>({s,end:s+3,degrees,speed})),forks:[[195,232,'← ГЛАДКИЙ СПУСК · СТУПЕНИ →'],[701,750,'← ОБХОД · ПРЯМО 4 М · ОБХОД →']],lips:[353,1040],lanes:[],views:[],bridges:[],sides:[],beds:blocks.length,arcade:0};
}
// Метры по трассе, край (-1 слева), тип, ширина, глубина, высота.
if(!route.free)route.props=(route.extreme?route.meta.props:route.dam?[
 [78,-1,'barrier',2.5,.85,.94],[139,1,'panel',1.9,1.1,1.48],
 [260,-1,'barrier',1.65,.8,.94],[443,-1,'panel',2.1,1.1,1.48],
 [508,1,'barrier',2.65,.85,.94],[632,-1,'barrier',2.55,.85,.94],
 [784,1,'panel',1.3,.95,1.48],[945,1,'barrier',2.55,.85,.94],
 [21,1,'cone',.55,.55,.76],[37,-1,'case',.86,.55,.42],
 [107,1,'drum',.76,.76,1.02],[155,-1,'reel',1.45,1.45,1.16],
 [186,1,'pipes',1.86,1.65,1.06],[216,-1,'generator',3.1,1.55,1.86],
 [244,-1,'cone',.58,.58,.8],[283,-1,'drum',.74,.74,.98],
 [304,1,'container',3.85,1.8,2.38],[331,-1,'case',.86,.62,.46],
 [407,1,'cone',.55,.55,.72],[430,-1,'drum',.8,.8,1.02],
 [480,1,'pipes',2.02,1.6,1.15],[522,-1,'case',1.18,.7,.54],
 [589,1,'drum',.7,.7,.94],[616,-1,'reel',1.3,1.3,1.06],
 [674,1,'generator',2.72,1.48,1.69],[698,-1,'cone',.61,.61,.78],
 [729,-1,'container',4.6,2.2,2.53],[759,1,'reel',1.22,1.22,.95],
 [800,-1,'case',1.04,.65,.48],[834,1,'pipes',2.48,2,1.4],
 [872,-1,'drum',.75,.75,1],[920,1,'generator',2.54,1.38,1.65],
 [966,-1,'reel',1.56,1.56,1.25],[996,1,'cone',.56,.56,.76],
 [1093,-1,'case',1.12,.65,.51]
]:[
 [134,-1,'flowers',2.1,1,.8],[351,1,'fruit',2.25,1.1,.91],
 [452,-1,'fruit',2.65,1.1,.91],[531,1,'flowers',2.4,1,.8],
 [695,-1,'fruit',1.95,1,.91],[1130,1,'flowers',2.55,1,.8],
 [1252,1,'fruit',2.3,1,.91],
 [20,-1,'bench',1.98,.69,.98],[34,1,'pot',.74,.74,1.12],
 [111,1,'bin',.77,.76,1.12],[156,1,'stall',2.8,1.5,2.45],
 [178,-1,'pot',.9,.9,1.47],[213,1,'basket',.68,.68,.52],
 [248,-1,'bench',1.86,.65,.96],[268,1,'cart',1.7,1.05,1.26],
 [337,1,'bin',.78,.78,1.08],[371,-1,'basket',.76,.76,.57],
 [396,1,'stall',3.56,1.74,2.66],[406,1,'cart',1.94,1.17,1.35],
 [429,1,'basket',.82,.82,.62],[465,-1,'pot',1,1,1.65],
 [516,-1,'bin',.73,.73,1.04],[551,-1,'stall',2.62,1.37,2.35],
 [575,1,'pot',.83,.83,1.32],[614,1,'cart',1.8,1.1,1.28],
 [632,-1,'basket',.68,.68,.55],[713,1,'bench',1.9,.66,.98],
 [733,-1,'stall',3.22,1.52,2.53],[770,-1,'bin',.8,.8,1.15],
 [791,1,'pot',.94,.94,1.54],[901,-1,'bench',1.87,.66,.95],
 [935,1,'cart',1.8,1.06,1.32],[957,1,'basket',.77,.77,.59],
 [1001,-1,'pot',.9,.9,1.44],[1031,1,'bin',.74,.74,1.06],
 [1079,1,'stall',2.86,1.54,2.48],[1111,-1,'basket',.73,.73,.55],
 [1146,-1,'bench',1.86,.68,.98],[1237,-1,'reel',1.2,1.2,.98],
 [1271,-1,'container',2.62,1.62,2.1]
]).map(([s,side,type,width,depth,h])=>{
 const facing=['stall','cart','fruit','flowers','bench'].includes(type)?side:0;
 if(facing)[width,depth]=[depth,width];
 const a=s-depth/2,b=s+depth/2,j=side<0?0:1;
 const samples=facing?Array.from({length:17},(_,n)=>a+depth*n/16):[a,s,b];
 const edge=side*Math.min(...samples.map(z=>side*route.bounds(z)[j]));
 const x=edge-side*(width/2+.12);
 const radius=['basket','pot','reel','drum','bin'].includes(type)?width/2:0;
 return {x,s,a,b,l:x-width/2,u:x+width/2,h,type,radius,facing};
});
function rideCity(r,dt,speed){
 const vx=Math.sin(r.yaw),vz=Math.cos(r.yaw),old=r.s;
 r.x+=speed*vx*dt;r.s=Math.max(-8,r.s+speed*vz*dt);
 r.wallSide=0;
 // Проекция скорости на касательную, неупругий удар, трение при скольжении.
 let ux=speed*vx,uz=speed*vz,min=6,left=6,right=6,peak=0,touched=false;
 let escape=r.yaw;
 function touch(dx,dz,radius,side,prop=false,depth=0){
  const dist=Math.hypot(dx,dz);
  min=Math.min(min,dist-radius+.425);
  if(dist>radius)return;
  const nx=dist>1e-7?dx/dist:-vx,nz=dist>1e-7?dz/dist:-vz;
  const approach=Math.max(0,-ux*nx-uz*nz);
  const frontal=Math.max(0,-Math.sin(r.yaw+r.slip)*nx-Math.cos(r.yaw+r.slip)*nz);
  const severity=approach*(1+.23*frontal+.14*Math.abs(r.lean)+.16*Math.abs(r.slip)+(r.alt>0?.18:0));
  if(severity>4.5){r.wallSide=side;return;}
  const push=radius-dist+depth+.0005;
  r.x+=nx*push;r.s+=nz*push;
  if(approach<=0)return;
  const tangent=ux*nz-uz*nx;
  const drag=(prop?.28:.16)*approach+(touched?0:dt*(.35+.035*speed));
  const along=Math.sign(tangent)*Math.max(0,Math.abs(tangent)-drag);
  ux=nz*along;uz=-nx*along;
  if(approach>peak){
   peak=approach;
   const dir=Math.abs(tangent)>.08?Math.sign(tangent):Math.sign(r.steer*nz)||Math.sign(nx)||-side;
   escape=Math.atan2(dir*nz+.05*nx,-dir*nx+.05*nz);
  }
  touched=true;
 }
 for(let pass=0;pass<3;pass++){
 for(const o of route.props){
  if(r.s<o.a-.425||r.s>o.b+.425||(route.free?r.height>o.base+o.h||r.height+1.55<o.base:r.alt>o.h))continue;
  const dx=r.x-(o.radius?o.x:Math.max(o.l,Math.min(o.u,r.x)));
  const dz=r.s-(o.radius?o.s:Math.max(o.a,Math.min(o.b,r.s)));
  const side=r.x<o.x?1:-1;
  if(!o.radius&&dx===0&&dz===0){
   // При приземлении внутри прямоугольника выход через ближайшую грань.
   const dep=Math.min(r.x-o.l,o.u-r.x,r.s-o.a,o.b-r.s);
   const ax=dep===r.x-o.l?-1:dep===o.u-r.x?1:0;
   const az=ax?0:dep===r.s-o.a?-1:1;
   touch(ax,az,1.425,side,true,dep);
  }else touch(dx,dz,.425+(o.radius||0),side,true);
  if(r.wallSide)return;
 }
 const nearby=route.bins.get(Math.floor(r.s/8))||[];
 for(const w of nearby){
  const t=Math.max(0,Math.min(1,((r.x-w.x)*w.dx+(r.s-w.z)*w.dz)/w.l2));
  if(route.free){const y=w.y+t*(w.Y-w.y);if(r.height>y+w.h||r.height+1.55<y)continue;}
  const dx=r.x-w.x-t*w.dx,dz=r.s-w.z-t*w.dz,dist=Math.hypot(dx,dz);
  if(dist<min)min=dist;
  if(dz*vx-dx*vz>0)right=Math.min(right,dist);else left=Math.min(left,dist);
  if(dist<=.425)touch(dx,dz,.425,dz*vx-dx*vz>0?1:-1);
  if(r.wallSide)return;
 }
 }
 r.hit=Math.max(0,r.hit-dt*3);
 if(touched){
  if(!r.contact||peak>1.2&&r.hit<.02)r.hits++;
  r.hit=Math.max(r.hit,Math.min(.95,peak*.21));
  r.contact=true;
  const out=Math.hypot(ux,uz),damp=Math.exp(-.42*peak);
  r.v*=Math.min(1,out/Math.max(speed,1e-7));
  r.yaw=out>.015?Math.atan2(ux,uz):escape;
  r.slip*=damp;r.spin*=damp;r.breakaway*=damp;
 }else if(min>.46)r.contact=false;
 r.d=(left-right)*.5;r.street={left:(left+right)*.5,right:(left+right)*.5};
 if(route.free)return;
 r.inLane=route.lanes.some(([a,b,d])=>r.s>=a&&r.s<=b&&d*(r.x-route.bounds(r.s)[d>0?1:0])>.42);
 if(r.inLane||r.s<route.gates[r.cp]-12||r.s<=-7.9)r.off=(r.off||0)+dt;else r.off=0;
 if(r.off>1.65)r.stuck=.3;
 if(old<route.gates[r.cp+1]&&r.s>=route.gates[r.cp+1])r.cp++;
}

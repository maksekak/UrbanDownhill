'use strict';
function makeMetro(){
 const floors=[],faces=[],bins=new Map(),props=[];
 const slate=0x435469,ice=0x71f5eb,steel=0x26374e,amber=0xffb535,glass=0x376884,cement=0xa5acaf;
 const P=(x,z,y)=>[x,y,-z],face=(a,b,c,d,color,k=1)=>faces.push([a,b,c,d,color,k]);
 function box(x,z,y,w,d,h,c,solid=false){
  const l=x-w/2,u=x+w/2,a=z-d/2,b=z+d/2;
  const pts=[[l,a],[u,a],[u,b],[l,b]],p=pts.map(v=>P(...v,y)),q=pts.map(v=>P(...v,y+h));
  for(let i=0;i<4;i++){const j=(i+1)%4;face(p[i],p[j],q[j],q[i],c,[.78,.67,.88,.94][i]);}
  face(...q,c);face(...p,c,.45);if(solid)props.push({x,s:z,l,u,a,b,h,base:y});
 }
 function wall(a,b,h,c,solid=true){const [x,y,Z]=a,[X,Y,W]=b,z=-Z,dz=-W-z,dx=X-x;
  face(a,b,[X,Y+h,W],[x,y+h,Z],c,.88);
  if(solid){const w={x,z,dx,dz,l2:dx*dx+dz*dz,y,Y,h};for(let i=Math.floor((Math.min(z,z+dz)-1)/8);i<=Math.floor((Math.max(z,z+dz)+1)/8);i++){if(!bins.has(i))bins.set(i,[]);bins.get(i).push(w);}}
 }
 function rail(a,b){wall(a,b,.88,slate);wall([a[0],a[1]+.88,a[2]],[b[0],b[1]+.88,b[2]],.09,ice,false);}
 // Опорные треугольники: несколько независимых высот над одной точкой XZ.
 function tri(a,b,c,name,type,stage){const [x,y,Z]=a,dx=b[0]-x,dz=Z-b[2],ex=c[0]-x,ez=Z-c[2],det=dx*ez-dz*ex;
  if(Math.abs(det)<1e-7)throw Error('Нулевая площадь: '+name);
  const gx=((b[1]-y)*ez-(c[1]-y)*dz)/det,gz=((c[1]-y)*dx-(b[1]-y)*ex)/det;
  floors.push({name,type,stage,gx,gz,at(X,S){const u=X-x,v=S+Z,i=(u*ez-v*ex)/det,j=(v*dx-u*dz)/det;return i>=-1e-6&&j>=-1e-6&&i+j<=1.000001?y+gx*u+gz*v:null;}});
 }
 function floor(a,b,c,d,color,name,type,stage){
  tri(a,b,c,name,type,stage);tri(a,c,d,name,type,stage);
  const bottom=([x,y,w])=>[x,y-.42,w];
  face(bottom(d),bottom(c),bottom(b),bottom(a),steel,.65);
  if(name!=='ПАРКИНГ')for(const [p,q] of [[b,c],[d,a]])wall(p,q,-.42,steel,false);
  // Верх и две боковины идут последними: deck заменяет верх ступенями или досками.
  face(a,b,c,d,color);for(const [p,q] of [[a,b],[c,d]])wall(p,q,-.42,steel,false);
 }
 function deck(name,stage,l,u,z,Z,y,Y,col,mode='',sides=false){const H=s=>y+(Y-y)*(s-z)/(Z-z),n=mode==='stairs'?Math.ceil((Z-z)*2.5):mode==='wood'?Math.ceil((Z-z)*1.6):1;
  const pt=(x,s)=>P(x,s,H(s));
  floor(pt(l,z),pt(l,Z),pt(u,Z),pt(u,z),col,name,mode||'road',stage);
  if(n>1){const f=faces.length-3;faces.splice(f,1);for(let i=0;i<n;i++){
   const a=z+i*(Z-z)/n,b=z+(i+1)*(Z-z)/n,t=mode==='stairs'?H(a):H(b);
   face(pt(l,a),P(l,b,t),P(u,b,t),pt(u,a),col,i%2?.87:1);if(mode==='stairs')face(P(l,b,t),pt(l,b),pt(u,b),P(u,b,t),slate);
  }}
  if(typeof udMetroDeck==='function')udMetroDeck(face,name,l,u,z,Z,H,mode);
  if(sides)for(const x of [l,u])rail(pt(x,z),pt(x,Z));return H;
 }
 const roof=deck('КРЫША',0,-26,26,-8,52,1.44,-9.36,0x72869b);
 deck('ВЫЛЕТ',0,-26,26,52,56,-9.36,-9,0xe5bb70);
 for(const x of [-23,23])for(const z of [12,34]){box(x,z,roof(z)-.5,4,5,2.4,slate,true);for(let i=0;i<4;i++)box(x,z,roof(z)+.48+i*.32,4.1,5.1,.09,steel);}
 box(0,24,-54,51,63,44,glass);for(let y=-50;y<-10;y+=3)box(0,24,y,51.3,63.3,.32,steel);
 const office=deck('ОФИСЫ',0,-28,5,64,150,-12,-26,0x9babb2);
 for(const x of [-28,5])wall(P(x,68,office(68)),P(x,145,office(145)),5,glass);
 for(let z=78;z<144;z+=8){const y=office(z);box(-11.5,z,y+4.7,33,8,1.5,steel);box(-11.5,z,y+4.6,21,.28,.08,0xfff3cc);
  for(const x of [-25,-4])box(x,z,y-.2,1.1,1.1,5.2,cement,true);
  const x=z%16===14?-20:-8;box(x,z,y-.22,4,1.4,1.03,0xc58553,true);box(x,z,y+.83,1.2,.16,.68,steel);box(x,z-.1,y+.9,1,.04,.52,ice);
 }
 box(-11.5,107,-55,32,85,28,glass);for(let z=69;z<145;z+=5)for(const x of [-27.85,4.85])box(x,z,office(z)-.1,.4,.45,5.5,steel,true);
 deck('ЛЕСТНИЦА',0,10,22,56,84,-9,-14,cement,'stairs',true);
 const ring=(i,r=18)=>{const a=i*Math.PI/36;return P(34-r*Math.cos(a),84+r*Math.sin(a),-14-7*i/72);};
 for(let i=0;i<72;i++){
  const a=ring(i,24),b=ring(i+1,24),c=ring(i+1,12),d=ring(i,12);
  floor(a,b,c,d,i%6?0x797f89:0x868d99,'ПАРКИНГ','road',0);rail(a,b);rail(c,d);
  if(i%6===0){const [x,y,w]=ring(i,11);box(x,-w,-55,1.2,1.2,56+y,cement);box(x,-w,y+.5,1.3,1.3,.4,amber);}
 }
 box(34,84,-55,12,12,45,steel);for(let i=0;i<6;i++)box(34,84,-12-3*i,12.3,12.3,.45,amber);
 deck('ВЫЕЗД ИЗ ПАРКИНГА',0,10,22,84,150,-21,-26,slate,'',true);
 deck('СТРОЙКА',1,-28,25,150,190,-26,-30,cement);
 box(-1,170,-55,51,39,24,slate);
 for(const x of [-26,23])for(let z=156;z<=184;z+=7)box(x,z,-55,1,1,36,slate,true);
 for(const [l,u,c,n,m] of [[-25,-14,0xb57949,'НАСТИЛ','wood'],[-3,1,amber,'СТРЕЛА КРАНА',''],[9,25,slate,'ОБЪЕЗД','']]){
  const h=deck(n,1,l,u,190,254,-30,-39,c,m,n==='ОБЪЕЗД');
  for(let z=192;z<254;z+=6)for(const x of [l,u]){box(x,z,-56,.32,.32,55.96+h(z),n==='СТРЕЛА КРАНА'?amber:steel);if(m)box(x,z,h(z)-.1,.16,.16,1.2,steel,true);}
  if(n==='ОБЪЕЗД')for(const [x,z] of [[12,208],[22,234]])box(x,z,h(z)-.4,5,4,2.6,0xc55f38,true);
 }
 for(const x of [-4,2]){box(x,226,-56,.75,.75,44,amber);box(x,224,-13,.7,68,1.1,amber);}
 for(let z=192;z<=256;z+=4)box(-1,z,-12,7,.4,.45,amber);
 box(-1,245,-16,6,7,3,glass);
 const street=deck('ПРОСПЕКТ',2,-28,28,254,368,-39,-49,0x515c69,'',true);
 for(const x of [-22,22]){const l=x-6,u=x+6;face(P(l,254,-38.97),P(l,368,-48.97),P(u,368,-48.97),P(u,254,-38.97),cement);}
 for(let z=277;z<360;z+=17)for(const side of [-1,1]){const x=side*(z%2?13:10),y=street(z);box(x,z,y-.22,2.2,4.8,1.1,side>0?0xe19c38:0x537797,true);box(x,z,y+.88,1.9,2.7,.74,steel);for(const d of [-1,1])box(x+d*.75,z-2.42,y+.45,.46,.1,.2,0xffefba);box(side*23,z,y-.3,.25,.25,6.5,steel,true);box(side*21,z,y+6,4.5,.5,.2,0xffedb0);}
 for(let x=-15;x<16;x+=2)face(P(x,326,street(326)+.035),P(x,330,street(330)+.035),P(x+1,330,street(330)+.035),P(x+1,326,street(326)+.035),0xdee3db);
 deck('МЕТРО',3,-23,-5,368,390,-49,-55,cement,'stairs',true);
 deck('МЕТРО',3,-23,-5,390,446,-55,-57,0x526077);
 for(const x of [-23,-5])wall(P(x,390,-55),P(x,446,-57),5,0x366675);
 box(-14,417,-51.6,18,56,.7,steel);for(let z=394;z<444;z+=6){box(-14,z,-51.75,12,.35,.15,ice);box(-14,z,-57,1.1,1.1,5.5,cement,true);}
 deck('ВЫХОД',3,-23,-5,446,468,-57,-55,cement,'',true);
 deck('БУЛЬВАР',3,0,28,368,468,-49,-55,0xcab596,'stone',true);
 for(let z=380;z<467;z+=14)for(const x of [4,24]){const y=-49-.06*(z-368);box(x,z,y-.2,3,3,.92,cement,true);box(x,z,y+.71,.35,.35,3,0x715342,true);box(x,z,y+2.5,3.6,3.6,2.9,0x367363);}
 deck('ПЛОЩАДЬ',4,-34,34,468,545,-55,-55,0xc8b7a3,'stone');
 box(0,494,-55,13,13,.82,cement,true);box(0,494,-54.18,12,12,.11,0x41baca);for(let i=-2;i<=2;i++)box(i*1.7,494,-54,.42,.42,4-.6*Math.abs(i),ice);
 for(const x of [-18,18])box(x,526,-55,1,1,6,steel,true);for(let i=0;i<36;i++)for(let j=0;j<2;j++)box(i-17.5,526,-51+j,1,.5,1,(i+j)%2?steel:0xffffff);
 // Силуэт города и оконные пояса.
 for(let i=0;i<30;i++)for(const side of [-1,1]){const x=side*(side>0&&i<8?83:50)+6*Math.sin(i*13),z=i*20-20,h=22+(i*37+(side+1)*9)%79;
  box(x,z,-76,18,18,h,glass);for(let y=-72;y<h-76;y+=4)box(x,z,y,18.25,18.25,.46,steel);box(x,z,h-76,9,8,3,slate);
 }
 const gates=[0,150,254,368,468,526],zones=[[0,'КРЫША'],[150,'СТРОЙКА'],[254,'ПРОСПЕКТ'],[368,'ПЕРЕХОД'],[468,'ПЛОЩАДЬ']],spawn=[-13,-1,-1,12,12,0];
 function sample(s,x,ceiling){let best=null;for(const f of floors){const y=f.at(x,s);if(y!==null&&y<=ceiling&&(!best||y>best.y))best={y,g:-f.gz,gx:f.gx,type:f.type,name:f.name,stage:f.stage};}return best;}
 function at(s,x=-10){return sample(s,x,Infinity)||{y:-70,g:0,gx:0,type:'road'};}
 function init(r){r.floor=at(r.s,r.x);r.meters=0;r.height=r.floor.y;return r;}
 function move(r,dt,v,air,kick,sport,land,fall){const p=r.floor,old=r.s,prev=r.height,hits=r.hits;
  rideCity(r,dt,v);if(r.wallSide){fall(r,dt,r.wallSide,hits,v);return;}
  r.meters+=v*dt;
  const q=sample(r.s,r.x,prev+.25),grade=p.g*Math.cos(r.yaw)-p.gx*Math.sin(r.yaw);
  const launch=!air&&((kick&&!r.contact)||!q||prev-q.y>.28||old<56&&r.s>=56&&r.x<10);
  if(launch){r.vertical=-grade*v+kick;r.v=v;r.bikePitch=Math.atan(grade);r.pitchRate=0;r.rollRate=r.rollRate||0;r.grace=kick?0:.09;}
  let y=prev;
  if(launch||air){y+=r.vertical*dt-4.905*dt*dt;r.vertical-=9.81*dt;
   if(q&&y<=q.y&&r.vertical<=.5){const g=q.g*Math.cos(r.yaw)-q.gx*Math.sin(r.yaw),shock=Math.max(0,-r.vertical-g*r.v)/Math.hypot(1,g);
    r.floor=q;r.height=q.y;r.alt=0;r.vertical=0;
    if(shock>10||shock>5&&Math.abs(r.lean)>.65){fall(r,dt,Math.sign(r.lean),hits,v,shock);return;}
    if(sport)land(r,g,shock);
   }else{if(!air)r.takeoff=prev;r.height=y;r.floor=q||{y:y-.03,g:0,gx:0,type:'road',name:'ПОЛЁТ'};r.alt=Math.max(.001,y-r.floor.y);
    if(y<r.takeoff-8||y< -62){fall(r,dt,1,hits,v,9);return;}}
  }else{r.floor=q;r.height=q.y;r.alt=0;}
  if(!r.alt&&r.cp<4&&r.floor.stage===r.cp+1)r.cp++;
  if(r.cp===4&&r.s>=526&&Math.abs(r.x)>=17.5)r.stuck=.4;
  if(r.cp===4&&old<526&&r.s>=526&&Math.abs(r.x)<17.5&&r.height>=-55.1)r.cp=5;
 }
 function cue(r){const z=r.s,n=r.floor.name;
  if(n==='ПАРКИНГ')return 'ПРАВЫЙ ВИТОК · 32 КМ/Ч';
  if(n==='ВЫЕЗД ИЗ ПАРКИНГА'&&z<138)return 'ПРЯМО К СТРОЙКЕ';
  if(z<56)return r.x>8?'ПАРКИНГ · ТОРМОЗИ ДО 32 КМ/Ч':'← ВЫЛЕТ ОТ 36 КМ/Ч · ПАРКИНГ →';
  if(z<84&&r.x>=10)return 'ТОРМОЗИ · ПРАВЫЙ ВИТОК';
  if(z>=138&&z<190)return '← НАСТИЛ · КРАН · ОБЪЕЗД →';
  if(z>=320&&z<368)return '← МЕТРО · БУЛЬВАР →';
  if(z>=468)return 'ФИНИШ МЕЖДУ СТОЙКАМИ';return n;
 }
 function build(quad,flush){for(const f of faces)quad(...f);flush();if(typeof udMetro==='function')udMetro(quad,flush,props,ring);}
 const meta={name:'Мегаполис',title:'Вертикальный квартал',hint:'Слева разгоняйся к разрыву, справа заранее тормози перед паркингом. На развилках выбирай любую ветку.',props:[]};
 return {free:true,extreme:'skyline',ridge:true,meta,seed:'metro020',length:526,at,init,move,cue,build,sample,ring,props,bins,gates,spawn,yaw:gates.map(()=>0),zones,lips:[],forks:[],warnings:[],lanes:[]};
}

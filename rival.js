'use strict';
function makeRival(slot=0){
 const tint=[0xf34522,0x268aff,0xb2eb26,0x60eeff][slot],lane=[1.25,-1.25,0,0][slot];
 const T=THREE,root=new T.Group(),bike=new T.Group(),V=T.Vector3,L=route.length;
 root.add(bike);root.visible=false;
 const dark=0x182334,red=tint,white=0xfff5cd,steel=0x86949d,black=0x10141a;
 function mesh(g,c,parent=bike){const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c}));parent.add(m);return m;}
 function oval(p,size,c){const m=mesh(new T.SphereGeometry(1,14,10),c);m.position.set(...p);m.scale.set(...size);return m;}
 function rod(a,b,r,c,parent=bike){const m=mesh(new T.CylinderGeometry(r,r,1,8),c,parent);return (p=a,q=b)=>{const v=new V(...q).sub(new V(...p));m.scale.y=v.length();m.position.set(...p).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());};}
 function bar(...args){rod(...args)();}
 const wheels=[];
 for(const z of [-.61,.61]){
  const hub=new T.Group();bike.add(hub);hub.position.set(0,.36,z);wheels.push(hub);
  for(const [r,t,c] of [[.32,.04,black],[.28,.012,steel]])mesh(new T.TorusGeometry(r,t,8,32),c,hub).rotation.y=Math.PI/2;
  for(let i=0;i<6;i++){const y=.28*Math.sin(i*Math.PI/6),d=.28*Math.cos(i*Math.PI/6);bar([0,y,d],[0,-y,-d],.004,steel,hub);}
  bar([-.09,.36,z],[.09,.36,z],.035,steel);
 }
 const crank=[0,.36,.09],seat=[0,.83,.24],head=[0,.88,-.44];
 bar(crank,seat,.035,red);bar(crank,head,.045,red);bar(seat,head,.03,red);oval(seat,[.09,.047,.16],black);
 bar([-.4,.94,-.46],[.4,.94,-.46],.022,black);
 const legs=[],kit=[0x101923,0x304357,tint,0xfff3d7,0x50c7de,0xdba858];
 function piece(name){
  const group=new T.Group();bike.add(group);
  for(const [c,pos,idx] of udRider05[name])mesh(riderGeometry05(T,pos,idx),kit[c],group);
  return group;
 }
 function limb(name){
  const obj=piece(name),axis=new V(0,1,0),delta=new V();
  return (a,b)=>{obj.position.set(...a);delta.set(...b).sub(obj.position);obj.scale.y=delta.length()/.4;obj.quaternion.setFromUnitVectors(axis,delta.normalize());};
 }
 piece('body');
 for(const d of [-1,1]){
  const rear=[d*.07,.36,.61];bar(rear,seat,.02,dark);bar(rear,crank,.023,red);bar([d*.065,.36,-.61],[d*.065,.94,-.46],.028,steel);
  const hip=[d*.105,.99,.17],upper=limb('upper'),lower=limb('lower'),arm=rod(null,null,.015,steel),shoe=piece('shoe');
  legs.push(phase=>{const foot=[d*.15,.36+d*.145*Math.sin(phase),.09+d*.145*Math.cos(phase)],knee=[d*.18,.69+d*.07*Math.sin(phase),-.1+d*.09*Math.cos(phase)];upper(hip,knee);lower(knee,foot);arm(crank,foot);shoe.position.set(...foot);});
 }
 for(const move of legs)move(0);
 if(slot===3){
  const mat=new T.MeshBasicMaterial({color:tint,transparent:true,opacity:.24,depthWrite:false});
  root.traverse(o=>{if(o.isMesh){o.material.dispose();o.material=mat;}});
  return {root,pose(x,y,s,yaw,pitch,lean,dist){root.position.set(x,y,-s);root.rotation.set(-pitch,-yaw,-lean,'YXZ');for(const w of wheels)w.rotation.x=-dist/.36;for(const f of legs)f(dist*.6);}};
 }
 if(route.free)return metroRival(root,wheels,legs,slot);
 const line=[];
 for(let s=0;s<=L;s++){
  const [a,b]=route.bounds(s);let x=(a+b)/2;
  for(const [start,end,target] of route.extreme?(route.meta.splits||[]):route.dam?[[232,288,-6.8],[750,812,0]]:[[409,444,15],[740,780,3.4],[1056,1107,12]]){
   const u=Math.max(0,Math.min(1,1+Math.min(s-start,end-s)/25));x+=(target-x)*u*u*(3-2*u);
  }
  line.push(x+Math.max(-.95,Math.min(.95,lane))*Math.max(0,Math.min(1,x-a-.65,b-x-.65)));
 }
 const clamp=s=>Math.min(L,Math.max(0,s));
 const smooth=line.map((_,i)=>{let v=0;for(let j=-6;j<=6;j++)v+=(7-Math.abs(j))*line[clamp(i+j)];return v/49;});
 let start=0,offset=0,s=0,v=0,t=0,phase=0,alt=0,vy=0,finish=0,pace=0,lean=0,chase=0,playerS=0;
 // 0.14.1: прямая, лестницы (м/с), темп поворота, усилие на педалях.
 let profile;
 function x(z){z=clamp(z);const i=Math.floor(z);return smooth[i]+(smooth[clamp(i+1)]-smooth[i])*(z-i)+offset*Math.max(0,1-(z-start)/24)**2;}
 const yaw=z=>Math.atan((x(z+1)-x(z-1))/2);
 function reset(cp,factor){
  start=s=playerS=route.gates[cp];offset=v=t=phase=alt=vy=finish=lean=chase=0;pace=factor;
  profile=factor<.9?[22,17,1.02,3.45]:factor<1?[24,20,1.15,3.85]:[26,23,1.28,4.25];
  const [a,b]=route.bounds(s);
  offset=Math.max(a+.5,Math.min(b-.5,route.spawn[cp]+lane))-x(s);
  const skill=[1,.95,1.045][slot]*(factor<.9?.87:factor<1?1:1.04);
  profile=profile.map(n=>n*skill);root.visible=!!pace;
 }
 function advance(time){
  if(!pace)return;
  const [flat,stairs,corner,power]=profile;
  while(t<time&&!finish){
   const dt=Math.min(1/120,time-t),p=route.at(s,x(s)),angle=yaw(s),curve=(yaw(s+3)-yaw(s-3))/6;
   // Плавное преследование по отрыву с предыдущего кадра, без переноса позиции.
   const target=Math.max(0,Math.min(1,(playerS-s-1)/13));
   chase+=(target-chase)*dt*2;
   let limit=Math.min(26,(p.type==='stairs'?stairs:flat)+4*chase);
   for(const w of route.warnings)if(s<=w.end)limit=Math.min(limit,Math.sqrt(((corner+.12*chase)*w.speed/3.6)**2+18*Math.max(0,w.s-s-2)));
   // При большом отрыве соперник сбрасывает темп, последние 90 м едет в полную силу.
   const lead=Math.max(0,Math.min(1,(s-playerS-4)/14))*Math.min(1,(L-s)/90);
   limit=Math.min(limit,Math.max(6,flat-(flat-7)*lead+4*chase));
   const drive=power/(1+.065*v)+11.5*p.g-.12-.002*v*v+1.65*chase;
   if(!alt)v=Math.max(0,Math.min(26,v+dt*Math.max(-11,Math.min(drive,4*(limit-v)))));
   const old=s,ds=v*Math.cos(angle)/Math.hypot(1,p.g);s=Math.min(L,s+ds*dt);t+=dt;
   if(alt){alt=Math.max(0,alt+p.y-route.at(s).y+vy*dt-4.905*dt*dt);vy-=9.81*dt;}
   else if(v>7&&route.lips.some(z=>old<z&&s>=z)){alt=.001;vy=1.05-p.g*ds;}
   if(!alt&&v<limit-.2)phase+=Math.min(10,v*1.5)*dt;
   lean+=(Math.max(-.65,Math.min(.65,curve*v*v/13))-lean)*dt*8;
   if(s>=L)finish=t;
  }
 }
 function paint(r,active){
  if(active)playerS=r.s;
  root.visible=!!pace&&active&&Math.hypot(x(s)-r.x,s-r.s)>.92;
  if(!root.visible)return;
  root.position.set(x(s),route.at(s).y+alt,-s);
  root.rotation.set(Math.atan2(route.at(s+1).y-route.at(s-1).y,Math.hypot(2,x(s+1)-x(s-1))),-yaw(s),-lean,'YXZ');
  for(const hub of wheels)hub.rotation.x=-(s-start)/.36;
  for(const move of legs)move(phase);
 }
 function gap(r){const d=s-r.s;return finish?'Бот на финише':Math.abs(d)<.5?'Бот рядом':(d>0?'Бот впереди · ':'Ты впереди · ')+Math.round(Math.abs(d))+' м';}
 function result(time){return !pace?'':!finish?'Ты выиграл у бота!':Math.abs(time-finish)<.01?'Ничья':'Бот выиграл · '+(time-finish).toFixed(2)+' с';}
 return {root,reset,advance,paint,gap,result,ahead:r=>!!finish||s>r.s,ended:()=>finish};
}

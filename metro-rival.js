'use strict';
function metroRival(root,wheels,legs,slot=0){
 const dx=[0,-2.5,1.3][slot];
 let points=[],i=0,t=0,v=0,s=0,finish=0,pace=0,stage=0,dist=0;
 function reset(cp,factor){
  points=[];i=t=v=s=finish=dist=0;pace=factor*[1,.95,1.045][slot];stage=cp;root.visible=false;
  if(!pace)return;
  function add(x,z,y=route.at(z,x).y,limit=21,k=points.at(-1)?.k??stage){const a=points.at(-1);if(a)a.len=Math.hypot(x-a.x,z-a.z,y-a.y);points.push({x,z,y,limit,k});}
  const bridge=[-1,-19,17][slot],tube=slot===1;
  if(!cp){add(-8.5+dx,0);if(slot===2){add(16,46);add(16,56,-9,12);for(let j=0;j<=72;j++){const [x,y,w]=route.ring(j);add(x,-w,y,9.8);}add(16,124,-21-40*5/66);add(16,150,-26,20,1);}
   else{add(-14,52);add(-14,56,-9);for(let j=1;j<=20;j++){const u=j/20;add(-14,56+22*u,-9-5.28*u+7*u*(1-u));}add(-14,150,-26,20,1);}}
  if(cp===1)add(.4+dx,150);
  if(cp<=1){add(bridge,188);add(bridge,190);if(bridge===17){add(19,208);add(15,234);}add(bridge,254,-39,21,2);}
  if(cp===2)add(.4+dx,254);
  if(cp<=2){add(0,275);add(0,306);add(tube?-10:13,368,-49,20,3);}
  if(cp===3)add(13.4+dx,368);
  if(tube&&cp<3){add(-10,390,-55);add(-10,446,-57);add(-10,468,-55,20,4);}else if(cp<=3)add(13,468,-55,20,4);
  if(cp===4)add(13.4+dx,468);const side=points.at(-1).x<0?-1:1;add(11*side,505,-55,20,4);add(10*side,526,-55,20,5);
  points=points.filter((p,j)=>!j||points[j-1].len>1e-6);
  for(let j=1;j<points.length;j++){const a=points[j-1],b=points[j];a.len=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);}
 }
 function advance(time){if(!pace)return;while(t<time&&!finish){const dt=Math.min(.01,time-t),a=points[i],b=points[i+1];t+=dt;
  const limit=Math.min(a.limit*pace,Math.sqrt((b.limit*pace)**2+10*(a.len-s)));
  v=Math.max(0,v+dt*Math.max(-6,Math.min(3.4*pace+(a.y-b.y)*9/a.len,3*(limit-v))));dist+=v*dt;s+=v*dt;
  if(s>=a.len){s-=a.len;i++;stage=b.k;if(i===points.length-1)finish=t;}
 }}
 function paint(r,active){root.visible=!!pace&&active&&!finish;if(!root.visible)return;const a=points[i],b=points[i+1],u=s/a.len,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,y=a.y+(b.y-a.y)*u;
  root.visible=Math.hypot(x-r.x,z-r.s,y-r.height)>.9;root.position.set(x,y,-z);root.rotation.set(Math.asin((b.y-a.y)/a.len),-Math.atan2(b.x-a.x,b.z-a.z),a.limit<11?-.37:0,'YXZ');for(const w of wheels)w.rotation.x=-dist/.36;for(const f of legs)f(dist*.6);
 }
 function gap(r){return finish?'Бот на финише':stage===r.cp?'Бот в том же секторе':stage>r.cp?'Бот впереди по секторам':'Ты впереди по секторам';}
 function result(time){return !pace?'':!finish?'Ты выиграл у бота!':'Бот финишировал раньше на '+(time-finish).toFixed(2)+' с';}
 return {root,reset,advance,paint,gap,result,ended:()=>finish,ahead:r=>!!finish||stage>r.cp||(stage===r.cp&&-root.position.z>r.s)};
}

'use strict';
let liveRunner;
function livingWorld(world){
 const T=THREE,r=route,id=r.extreme||(r.seed==='dam017'?'dam':'coast');
 const forest=id==='timber',dam=id==='dam',city=id==='skyline',sand=id==='temple';
 const [top,horizon,light,fog,accent,wind]={
  coast:[0x287bb6,0xffe8c7,0xffebc1,.007,0xe95238,1.2],
  timber:[0x597f89,0xbbd2be,0xfff4d8,.014,0xf1a535,.78],
  temple:[0x527697,0xfac397,0xffce99,.010,0x1d9895,1.05],
  dam:[0x40617b,0xc5dbe1,0xd7ecff,.011,0xffb326,1.55],
  skyline:[0x414879,0xf0b5ad,0xffd3bf,.0085,0x45eedf,1.35]
 }[id];
 const u=visualUniforms;u.uSkyTop.value.set(top);u.uSkyHor.value.set(horizon);u.uSunCol.value.set(light);
 world.background.set(horizon);world.fog.color.set(horizon);world.fog.density=fog;
 const rotors=[],metal=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 // Восстанавливаем круг в локальной плоскости YZ без наклона дороги. Обод и болты неподвижны.
 liveRunner=(s,dir,build)=>{
  const parts=[{v:[],c:[]},{v:[],c:[]}],base=r.at(s).y+4.38;
  const local=new Map();
  function point(p){if(!local.has(p))local.set(p,[p[0],p[1]-r.at(-p[2]).y-4.38,p[2]+s]);return local.get(p);}
  build((a,b,c,d,hex,k)=>{
   const face=[a,b,c,d].map(point),moving=face.every(p=>Math.hypot(p[1],p[2])<2.42);
   const part=parts[+moving],col=new T.Color(hex).multiplyScalar(k);
   for(const i of [0,1,2,0,2,3]){part.v.push(...face[i]);part.c.push(col.r,col.g,col.b);}
  });
  parts.forEach(({v,c},i)=>{
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
   const m=new T.Mesh(g,metal);m.position.set(0,base,-s);world.add(m);rotors.push({m,s,rate:i*dir*(1.4+s%7*.09)});
  });
 };
 const {sin,cos}=Math,sites=[],flocks=[];
 let seed=318;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let z=14;z<r.length;z+=Math.floor(7+rand()*10)){
  if(city&&!(z<49||z>155&&z<187||z>258&&z<365||z>470)||dam&&z>738&&z<826)continue;
  const w=z<52?26:z<190?25:z<368?28:34;
  const [a,b]=city?[-w,w]:r.bounds(z),p=r.at(z,(a+b)/2);
  if(p.inside||p.split||b-a<4)continue;
  const side=rand()<.5?-1:1,x=(side<0?a:b)-side*.09;
  const flag=sites.length%4===0;
  sites.push({x,y:p.y,z,side,flag,banner:flag&&sites.length%8===4&&b-a<16,a:a+.09,b:b-.09});
  if(!flocks.length||z-flocks[flocks.length-1].z>105)flocks.push({x:(a+b)*.5,y:p.y+(city?25:forest?18:12),z});
 }
 // Два переиспользуемых буфера: непрозрачные детали и полупрозрачная взвесь.
 function batch(cap,opacity){
  const g=new T.BufferGeometry(),attr=()=>new T.BufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage);
  const pos=attr(),rgb=attr(),color=new T.Color();g.setAttribute('position',pos);g.setAttribute('color',rgb);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1}));mesh.frustumCulled=false;world.add(mesh);
  let n=0;
  function vertex(p){pos.setXYZ(n,...p);rgb.setXYZ(n++,color.r,color.g,color.b);}
  function face(hex,a,b,c,d){if(n+6>cap)return;color.set(hex);vertex(a);vertex(b);vertex(c);if(d){vertex(a);vertex(c);vertex(d);}}
  function end(){mesh.visible=n>0;g.setDrawRange(0,n);if(n)pos.needsUpdate=rgb.needsUpdate=true;n=0;}
  return {face,end};
 }
 const solid=batch(3600,1),mist=batch(480,.29),face=solid.face;
 function cloth(o,t){
  const {x,y,z,side,a,b,banner}=o,h=banner?5.7:4.1;
  function pole(X){face(0x415360,[X-.04,y-.25,-z],[X+.04,y-.25,-z],[X+.04,y+h+.1,-z],[X-.04,y+h+.1,-z]);}
  if(banner){pole(a);pole(b);}else pole(x);
  function pt(f,v){const k=banner?sin(Math.PI*f):f,wave=sin(5*t+z-f*9+v*.4);
   return [banner?a+(b-a)*f:x-side*f*1.52,y+h-v*(banner?.82:.78*(1-.65*f))-k*(.25+.08*wave),-z+.23*k*wave];}
  for(let i=0;i<16;i++){const l=i/16,j=(i+1)/16;face(i%7===1?0xfff6db:banner&&i>3&&i<12?0x203441:accent,pt(l,0),pt(j,0),pt(j,1),pt(l,1));}
 }
 return (state,p,q,cfg,t)=>{
  const {s,x,v}=state;
  for(const {m,s:z,rate} of rotors){m.visible=z-s<100&&z-s>-16;if(m.visible)m.rotation.x=t*rate;}
  for(const o of sites){const {x:X,y,z}=o;if(z<s-5||z>s+55+25*q)continue;
   if(o.flag){cloth(o,t*wind);continue;}
   if(!q||dam||city&&z<254||z>s+38)continue;
   for(let j=0;j<10;j++){
    const h=(forest?.83:.48)*(.7+.3*sin(j*7+z)),dx=.24*sin(j*5),Z=-z+.32*cos(j*5),bend=.15*sin(t*wind*3+z+j*.3);
    face(sand?0xc2a265:j%2?0x588049:0x8ba757,[X-.05,y-.09,Z],[X+.05,y-.09,Z],[X+dx+bend,y+h,Z+dx]);
   }
  }
  for(const f of flocks){if(f.z<s-20||f.z>s+110)continue;
   for(let i=0;i<(q?5:2);i++){
    const a=t*.32+f.z+i*.17,X=f.x+16*sin(a),Y=f.y+i*.53+sin(a*2),Z=-f.z+9*cos(a)+i*1.7;
    const flap=.12+.33*sin(8*t+i*4)*Math.max(0,sin(a*3));
    for(const d of [-1,1])face(0x283744,[X-.17,Y,Z],[X+.24,Y,Z],[X+.04+d*.43*sin(a),Y+.15,Z+d*.43*cos(a)],[X-.16+d*.85*sin(a),Y+flap,Z+d*.85*cos(a)]);
   }
  }
  const wet=dam&&((s>=213&&s<305)||(s>=596&&s<720));
  if(q&&cfg.motes!==0&&!state.fall&&!p.inside){
   if(forest)for(let i=0;i<q*23;i++){
    const z=Math.ceil((s+1-i*13.13)/25)*25+i*13.13;if(z>r.length)continue;
    const [l,b]=r.bounds(z),X=l+(b-l)*(.5+.38*sin(i*27))+.55*sin(t+i),Y=r.at(z).y+4*(1-(i*.619+t*.23)%1),w=.09*cos(t*5+i);
    face(i%2?0xc78737:0xa5ae47,[X-.09,Y,-z],[X,Y+w,-z-.04],[X+.09,Y,-z],[X,Y-w,-z+.04]);
   }
   const count=q*(wet?Math.min(1,v*.08):Math.min(22,v*.8));
   if(v>3&&!(state.alt>.06))for(let i=0;i<count;i++){
    const f=(t*(wet?3:2)+i*.618)%1,d=i%2?1:-1,rock=!wet&&(forest||sand||p.type==='stone')&&i%3===0;
    const X=x+d*(wet?.025+.025*f:.25+f*(.8+.4*sin(i))),Z=wet?-s-.74+.12*f:-s-1.45+.95*f;
    const Y=wet?r.at(-Z).y+.004+.006*4*f*(1-f):p.y+.06-(p.g||0)*(Z+s)+(rock?.54:.8)*4*f*(1-f);
    const w=(wet?.002:rock?.032:.115)*sin(f*Math.PI),h=w;
    (rock?face:mist.face)(wet?0xbceaff:rock?0x685548:sand?0xe9ac76:0xd2b99a,[X-w,Y,Z],[X,Y+h,Z],[X+w,Y,Z],[X,Y-h,Z]);
   }
  }
  solid.end();mist.end();
 };
}

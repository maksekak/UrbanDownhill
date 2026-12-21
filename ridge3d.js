'use strict';
// Ridge: фасеточные модели в существующих пакетах геометрии трассы.
const Ridge3D=(()=>{
 const ink=0x203243,ice=0x52e2cf,sun=0xffb446,bone=0xffefcf,red=0xe85032;
 function kit(q){
  // Профиль: высота, радиус, цвет следующего пояса, сдвиг центра.
  function lathe(x,y,z,rows,n=8,ratio=1,rough=0){
   let prev;
   rows.forEach(([h,r,c,dx=0],j)=>{
    const ring=[];
    for(let i=0;i<n;i++){
     const a=6.2831853*i/n+.31,rad=r*(1+rough*Math.sin(17*i+z+j*.62));
     ring.push([x+dx+Math.cos(a)*rad,y+h,z+Math.sin(a)*rad*ratio]);
    }
    if(prev)for(let i=0;i<n;i++){
     const k=(i+1)%n;q(prev[i],prev[k],ring[k],ring[i],rows[j-1][2],.85+.18*Math.cos(i*6.283/n+1),[.74,.74,1,1]);
    }
    prev=ring;
   });
  }
  function tree(x,y,z,h,pine){
   lathe(x,y,z,[[0,.056*h,0x68412d],[h*.63,.022*h]],6);
   if(pine){for(let j=0;j<4;j++){
    const b=h*(.22+.15*j),w=h*(.245-.038*j);
    lathe(x,y,z,[[b,w*.47,0x173f37],[b+.056*h,w,[0x225846,0x287255,0x42895d,0x74a55d][j]],[b+.33*h,0,0,.035*h]],8,1,.2);
   }}else for(let j=0;j<5;j++){
    const a=j*2.4,t=j===4?0:h*.18,w=h*(.18+.025*(j%2));
    lathe(x+t*Math.cos(a),y+h*(j===4?.65:.43+.035*j),z+t*Math.sin(a),[[0,.02,0x245744],[w*.64,w,[0x388664,0x4c9666,0x3c795f,0x639d5c,0x84ae58][j]],[w*1.45,w*.76,0x88ae5f],[w*1.82,0]],7,1,.16);
   }
  }
  return {lathe,tree};
 }
 function landscape(q,flush){
  const {lathe,tree}=kit(q),r=route;
  if(r.free){
   for(let z=380;z<467;z+=14)for(const x of [4,24]){
    const y=-49-.06*(z-368)+.72;tree(x,y,-z,5.1+.6*Math.sin(z+x),false);
    lathe(x,y,-z,[[0,1.47,ink],[.17,1.47,bone],[.25,1.32,0x48352b],[.25,0]],10);
   }
   for(const x of [-23,23])for(const s of [12,34]){
    const y=r.at(s,x).y+1.9;
    for(const z of [-s-1.05,-s+1.05]){
     lathe(x,y,z,[[0,1,ink],[.17,1,0x95aab5],[.17,.87,ink],[.06,.85,ink],[.06,0]],16);
     for(let i=0;i<8;i++){
      const p=(a,d)=>[x+d*Math.cos(a),y+.11,-z*-1+d*Math.sin(a)];const a=i*Math.PI/4;
      q(p(a,.14),p(a+.4,.14),p(a+.79,.82),p(a+.28,.75),0x768a99,1,null,3);
     }
     lathe(x,y,z,[[.07,.2,ink],[.2,.17,sun],[.2,0]]);
    }
   }
   for(let i=0;i<30;i++)for(const side of [-1,1]){
    const x=side*(side>0&&i<8?83:50)+6*Math.sin(i*13),z=20-i*20,h=-54+(i*37+(side+1)*9)%79;
    for(let j=-3;j<=3;j++){
     const a=x+j*2.4;q([a,-72,z+9.04],[a+.13,-72,z+9.04],[a+.13,h,z+9.04],[a,h,z+9.04],ink);
     for(let y=-71;y<h-3;y+=4)if(Math.sin(j*35+i+y*5)>.64)q([a+.18,y,z+9.03],[a+2.32,y,z+9.03],[a+2.32,y+1.85,z+9.03],[a+.18,y+1.85,z+9.03],i%2?0xffc888:0x85cacf,1,null,1);
    }
    if(i%3===0)lathe(x,h+3,z,[[0,.55,ink],[6,.17,red],[6.4,.18,bone],[6.4,0]],6);
   }
   flush();return;
  }
  if(!r.extreme&&!r.dam){
   for(const [a,b,d] of r.views){
    const y=r.at(b).y-18;
    for(let s=a+14;s<b+32;s+=23){
     const x=d*(23+4*Math.sin(s));lathe(x,y,-s,[[-.15,.44,ink],[.48,.83,red],[.69,.85,bone],[.69,0]],10,2.45);
     lathe(x,y,-s,[[.69,.051,bone],[5.88,.027]],5);
     for(const k of [-1,1]){
      const A=[x,y+1,-s],B=[x,y+1,-s+k*1.76],C=[x,y+(k>0?4.5:5.7),-s],M=[x+d*.56,y+2,-s+k*.61];
      for(const [l,u] of [[A,B],[B,C],[C,A]])q(l,u,M,M,k>0?red:bone,.94);
     }
    }
    flush();
   }
   return;
  }
  const pine=r.extreme==='timber',sand=r.extreme==='temple';
  for(let z=2;z<r.length;z+=4){
   const [l,u]=r.bounds(z),y=r.at(z).y,bridge=r.meta?.spans?.some(([a,b])=>z>=a&&z<b);
   for(const d of [-1,1]){
    const edge=d<0?l:u,v=.5+.5*Math.sin(z*57.13+d*2.7);
    if(r.dam){
     if(z%12===2){const x=d*(36+v*6);lathe(x,y,-z,[[-18,9,0x4b5c60],[-4,6,0x736854],[3+v*8,3,0x99926d],[4+v*8,0]],7,1.5,.27);tree(x,y+3+v*8,-z,4+v*7,true);}
     if(z%16===2&&!(z>=740&&z<824))lathe(edge+d*.27,y,-z,[[-.4,.24,ink],[.36,.19,sun],[.49,.17,ink],[2.15,.09,ink],[2.26,.24,0xffefae],[2.67,.24,ink],[2.78,.28,ink],[2.91,0]],8);
    }else if(!bridge&&(pine||sand)){
     const x=edge+d*(1.23+v*1.1),w=.3+.59*v;
     lathe(x,y,-z,[[.08,w,sand?0xa04c36:0x505b58],[.32+w*.47,w*.89,sand?0xd47e47:0x7d8774],[.35+w,w*.53,sand?0xffbd75:0xa0a087],[.45+w,0]],6,1.23,.23);
     if(pine&&v>.39)tree(edge+d*(3.1+v),y+.18,-z,3+5*v,true);
     if(sand&&z%12===2){const t=edge+d*3.4,H=3+v*3;lathe(t,y,-z,[[.21,1,0x913e2a],[.7,.92,sun],[.88,.8,0xca7344],[H,.51,ink],[H+.38,.53,ice],[H+.52,.55,0xffbe68],[H+1.36,0]],4);}
     for(let j=0;j<6;j++){
      const a=j*2.4,X=x-d*.53,Z=-z+.74,H=.46+v*.47;
      const A=[X-.09,.21+y,Z],B=[X+.09,.21+y,Z],C=[X+.47*Math.cos(a),y+H+j*.035,Z+.46*Math.sin(a)],M=[X+.22*Math.cos(a),y+H*.92,Z+.21*Math.sin(a)];
      q(A,M,C,C,sand?0x497e69:0x527636);q(B,M,C,C,sand?0x76ac84:0x99b24c);
     }
    }
   }
   if(z%60===58)flush();
  }
  flush();
 }
 function cockpit({bike,box,seg,pad,tube,env,rubber,alloy,brass,fabric,glove}){
  const T=THREE,paint=new T.MeshStandardMaterial({color:0x00bdac,metalness:.38,roughness:.34,envMap:env}),linen=new T.MeshStandardMaterial({color:0xffe7ba,roughness:.7});
  fabric.color.setHex(0x164859);glove.color.setHex(0x273445);brass.color.setHex(0xfaa935);
  const plate=(x,y,z,w,h,d,m,a=0)=>{const part=box(bike,x,y,z,w,h,d,0,a);part.material.dispose();part.material=m;return part;};
  // Накладка выноса с рельефной эмблемой хребта и насечками.
  plate(0,0,.029,.039,.04,.006,rubber);
  for(const s of [-1,1]){
   plate(.007*s,.002,.033,.021,.004,.002,paint,-s*.92);
   plate(.005*s,-.007,.033,.014,.003,.002,linen,-s*.92);
   const P=(x,y,z)=>new T.Vector3(s*x,y,z);
   for(let j=0;j<6;j++)tube(s*(.092+.006*j),0,0,.0174,.003,j<2?linen:paint);
   for(let j=0;j<5;j++)tube(s*(.284+.005*j),.028,0,.0227,.002,j===0?paint:rubber);
   for(let j=0;j<4;j++)pad(s*(.302+j*.021),.075,.007,.009,.007,.014,j===0?brass:paint).rotation.x=.48;
   for(let j=0;j<3;j++)seg(P(.311+j*.012,.072,.034),P(.327+j*.012,.067,.053),.0025,j===1?linen:paint);
   const W=P(.343,.04,.078),dir=P(.127,-.26,.257).normalize(),at=t=>W.clone().addScaledVector(dir,t);
   for(const [t,h,m] of [[.042,.017,paint],[.061,.004,linen],[.071,.009,brass],[.096,.004,paint]])seg(at(t),at(t+h),.045+(t-.04)*.1,m,.045+(t+h-.04)*.1);
   seg(P(.064,-.016,.022),P(.103,-.226,-.075),.023,alloy,.018);
   seg(P(.078,-.088,-.011),P(.082,-.113,-.023),.023,paint,.023);
   tube(s*.064,-.021,.022,.026,.018,rubber,Math.PI/2);tube(s*.064,-.009,.022,.017,.012,brass,Math.PI/2);
   for(let i=0;i<6;i++)pad(s*.064+.013*Math.cos(i*Math.PI/3),-.003,.022+.013*Math.sin(i*Math.PI/3),.003,.003,.003,rubber);
   const cable=new T.CubicBezierCurve3(P(.233,.012,-.032),P(.15,.092,-.13),P(-.112,.075,-.16),P(-.057,-.21,-.075));
   bike.add(new T.Mesh(new T.TubeGeometry(cable,22,.0026,6,false),paint));
  }
 }
 return {landscape,cockpit};
})();

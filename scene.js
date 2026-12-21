'use strict';
function makeScene(opponent){ 
 const T=THREE,renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});document.body.prepend(renderer.domElement);
 const world=new T.Scene(),camera=new T.PerspectiveCamera(72,1,.04,360);
 world.background=new T.Color(0xdce2df);world.fog=new T.FogExp2(0xdce2df,.0095);
 // Небо в шейдере следует за камерой, но не за её наклоном.
 const sky=makeSky();world.add(sky);
 if(opponent)world.add(opponent);
 const env=makeEnv(renderer),post=makePost(renderer),dust=makeDust(),shadow=makeShadow();world.add(dust,shadow);
 const sun=new T.DirectionalLight(0xffefd6,2.2);sun.position.copy(SUN_DIR).multiplyScalar(14);world.add(sun,new T.HemisphereLight(0xdff6ff,0xe5aea0,1.35),camera);
 let scale=80;function resize(){renderer.setPixelRatio(scale*.01*Math.min(devicePixelRatio,1.6,Math.sqrt(2200000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight);const v=renderer.getDrawingBufferSize(new T.Vector2());post.resize(v.x,v.y);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
 addEventListener('resize',resize);resize();
 // Одна бесшовная карта зерна для всего города, без внешних файлов.
 const N=512,pixels=new Uint8Array(N*N*4);let seed=913;
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=i*2*Math.PI/N,y=j*2*Math.PI/N,k=4*(j*N+i);
  const t=216+44*(noise()-.5)+10*Math.sin(3*x+2*Math.cos(y))*Math.sin(4*y+x)+7*Math.cos(13*y+5*Math.sin(6*x))-(noise()<.025?62:0);
  pixels[k]=pixels[k+1]=pixels[k+2]=t;pixels[k+3]=255;
 }
 const grain=new T.DataTexture(pixels,N,N);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());grain.needsUpdate=true;
 let coords=[],colors=[],uv=[],indices=[],kinds=[],normals=[];initDetail(renderer);const paint=new T.MeshBasicMaterial({map:grain,vertexColors:true,side:T.DoubleSide});patchCity(paint);
 // Отдельная бесшовная карта асфальта: латки, каменная крошка и тонкие трещины.
 const roadCanvas=document.createElement('canvas');roadCanvas.width=roadCanvas.height=N;
 const ctx=roadCanvas.getContext('2d'),image=ctx.createImageData(N,N);image.data.set(pixels);ctx.putImageData(image,0,0);
 for(let i=0;i<13;i++){
  const x=60+noise()*390,y=60+noise()*390;
  ctx.fillStyle='rgba(40,40,40,.09)';ctx.fillRect(x,y,22+noise()*38,16+noise()*42);
 }
 for(let i=0;i<8;i++){
  let x=90+noise()*290,y=40+noise()*320;ctx.beginPath();ctx.moveTo(x,y);
  for(let j=0;j<16;j++){x+=noise()*16-8;y+=noise()*7;ctx.lineTo(x,y);if(j%6===2){ctx.lineTo(x+10,y+5);ctx.lineTo(x+14,y+14);ctx.moveTo(x,y);}}
  ctx.strokeStyle='rgba(30,30,30,.36)';ctx.lineWidth=1.35;ctx.stroke();
 }
 for(let i=0;i<3800;i++){ctx.fillStyle=i%2?'rgba(255,255,255,.66)':'rgba(22,22,22,.32)';ctx.fillRect(noise()*N,noise()*N,1+noise()*2,1.4);}
 const roadMap=new T.CanvasTexture(roadCanvas);roadMap.wrapS=roadMap.wrapT=T.RepeatWrapping;roadMap.anisotropy=grain.anisotropy;roadMap.repeat.set(.58,.58);
 const roadPaint=paint.clone();roadPaint.map=roadMap;patchCity(roadPaint);
 function quad(a,b,c,d,color,shade=1,light=null,kind=0){
  const col=new T.Color(color),lum=.213*col.r+.715*col.g+.072*col.b;
  const vivid=color===0xffda53||color===0xffca39||color===0xff542e||color===0xffdc66||color===0x86ffe8;
  if(!vivid)col.lerp(new T.Color(lum,lum,lum),.24);
  col.multiplyScalar(shade*1.15);
  const start=coords.length/3,vertical=Math.abs(c[1]-b[1])>Math.hypot(c[0]-b[0],c[2]-b[2]),alongZ=Math.abs(b[2]-a[2])>Math.abs(b[0]-a[0]);
  // Нормаль грани по диагоналям: устойчива и для вырожденных четырёхугольников (c===d).
  const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const nl=Math.hypot(nx,ny,nz);
  if(nl>1e-9){nx/=nl;ny/=nl;nz/=nl;}else{nx=nz=0;ny=1;}
  let i=0;for(const p of [a,b,c,d]){
   const f=light?light[i++]:1,cool=Math.max(0,1-f*shade);
   coords.push(...p);kinds.push(kind);normals.push(nx,ny,nz);colors.push(col.r*f*(1-.17*cool),col.g*f,col.b*f*(1+.26*cool));
   uv.push((vertical&&alongZ?p[2]:p[0])*.29,(vertical?p[1]:p[2])*.29);
  }
  indices.push(start,start+1,start+2,start,start+2,start+3);
 }
 function flush(road=false){if(!coords.length)return;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('kind',new T.Float32BufferAttribute(kinds,1));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setIndex(indices);world.add(new T.Mesh(geo,road?roadPaint:paint));coords=[];colors=[];uv=[];indices=[];kinds=[];normals=[];}
 if(route.free)route.build(quad,flush);else buildCity(quad,flush);
 /* Старая отрисовка 0.4 (отключена)
 const edge=(s,side,inset,h)=>{const p=route.at(s);return pos(s,side*((side>0?p.right:p.left)-inset),h);};
 function wall(s,e,side,h,H,inset,color,light=1){quad(edge(s,side,inset,h),edge(e,side,inset,h),edge(e,side,inset,H),edge(s,side,inset,H),color,light);}
 function strip(s,e,side,u,v,h,color){quad(edge(s,side,u,h),edge(e,side,u,h),edge(e,side,v,h),edge(s,side,v,h),color);}
 function across(s,e,h,H,color,light){quad(edge(s,-1,0,h),edge(e,-1,0,H),edge(e,1,0,H),edge(s,1,0,h),color,light);}
 const palette=[0xffcf8f,0xf8e5bf,0xe58363,0xf8a654,0x8bc6ce,0xf7d5b5,0xf3ead8,0xe59b82];
 let seed=route.seed;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),houses=[{},{}];
 for(let i=0;i<route.length+34;i++){
  const p=route.at(i),shadow=Math.sin(i*.19)+Math.cos(i*.51)>.63,lightRoad=shadow?.56:1,stairs=p.type==='stairs';
  if(stairs){for(let j=0;j<3;j++){const s=i+j/3,e=s+1/3,h=p.g/3;across(s,e,0,h,0xb4aaa0,lightRoad);across(e,e,h,0,0x685c54,lightRoad);across(e-.045,e,h-p.g*.045+.004,h+.004,0xffdf9a,lightRoad);}}
  else if(p.type==='stone'){
   for(let j=0;j<4;j++){const s=i+j*.25;across(s,s+.25,0,0,0x655e58,lightRoad);const count=j%2?7:8;
    for(let m=0;m<count;m++){const tile=(t,u)=>pos(t,u/count*route.at(t).w-route.at(t).left,.006);quad(tile(s,m),tile(s+.234,m),tile(s+.234,m+.96),tile(s,m+.96),0xb3a99b,lightRoad*(.69+rnd()*.3));}}
  }else{across(i,i+1,0,0,0x918e89,lightRoad*(.93+.07*rnd()));if(rnd()<.26)across(i,i+.024,.005,.005,0x6b6864,lightRoad);}
  for(const side of [-1,1]){
   if(p.alley?.side===side){houses[side===1?1:0]={};continue;}
   const house=houses[side===1?1:0];if(!house.end||i===house.end){const len=5+Math.floor(rnd()*8);Object.assign(house,{begin:i,end:i+len,H:4.6+rnd()*6,color:palette[Math.floor(rnd()*8)],balcony:rnd()<.48,door:Math.floor(rnd()*(len-1))});}
   const {begin,end,H,color,door,balcony}=house,t=i-begin,light=(side===1?.74:1)*(shadow?.83:1);
   wall(i,i+1,side,-.25,H,0,color,light);wall(i,i+1,side,0,.43,.016,0x655a55,light);wall(i,i+1,side,H-.28,H+.06,.04,0xa84630,light);
   if(!stairs){strip(i,i+1,side,0,.18,.025,0x545768);strip(i,i+1,side,.18,.22,.026,i%4?0xbeb7ab:0xf1e4cf);}
   if(t===door){wall(i,i+1,side,.02,2.42,.035,0x774c3e);wall(i+.09,i+.91,side,.02,2.3,.05,0x255666);wall(i+.13,i+.18,side,.93,1.15,.065,0xf2b967);}
   if(t%2===1){for(let h=t===door?3.1:1;h+1.4<H;h+=2.5){wall(i,i+1,side,h,h+1.4,.035,0xfaf2de,light);wall(i+.09,i+.91,side,h+.12,h+1.3,.06,0x254256,light);wall(i+.14,i+.86,side,h+.68,h+1.22,.075,0x557e91,light);wall(i,i+1,side,h-.08,h+.04,.12,0x624947);}}
   if(t===0){wall(i,i+.11,side,.2,H,.07,0x626267);wall(i,i+.025,side,.2,H,.08,0x99999b);}
   if(balcony&&t>0&&i<end-1){strip(i,i+1,side,0,.66,2.75,0x654942);wall(i,i+1,side,2.75,2.94,.66,0xffecc6);wall(i,i+1,side,3.62,3.68,.66,0x283645);for(let j=0;j<4;j++)wall(i+j/4,i+j/4+.032,side,2.94,3.62,.66,0x283645);}
   if(Math.abs(p.k)>.039&&side*p.k<0&&i%3===0){wall(i,i+1,side,.52,1.23,.1,0xff5622);const arrow=(x,h)=>edge(i+x,side,.12,h);quad(arrow(.15,.59),arrow(.52,.59),arrow(.87,.88),arrow(.5,.88),0xffffff);quad(arrow(.5,.88),arrow(.87,.88),arrow(.52,1.16),arrow(.15,1.16),0xffffff);}
  }
  if(stairs){for(const side of [-1,1]){wall(i,i+1,side,.87,.94,.16,0xffb728);wall(i,i+.055,side,0,.93,.16,0x292e37);}}
  if(i%43===14){across(i,i,3.55,3.59,0x302d39);for(let j=0;j<8;j++){const u=p.w/8,a=edge(i,-1,j*u,3.55),b=edge(i,-1,(j+1)*u,3.55),c=edge(i,-1,(j+.5)*u,3.21);quad(a,b,c,c,[0xff5533,0xffdf41,0x12a5aa][j%3]);}}
  if(i===route.length){for(let j=0;j<16;j++){const u=p.w/16;for(let r=0;r<3;r++)quad(edge(i,-1,j*u,3+r*u),edge(i,-1,(j+1)*u,3+r*u),edge(i,-1,(j+1)*u,3+(r+1)*u),edge(i,-1,j*u,3+(r+1)*u),(r+j)%2?0xffffff:0x101929);}}
  if(i%32===31)flush();
 }flush();
 // Дворы за проёмами: поперечные стены и ворота в глубине.
 for(const {s,end,side,depth} of route.alleys){
  const pt=(t,u,h)=>edge(t,side,-u,h);
  const face=(t,u,v,h,H,c)=>quad(pt(t,u,h),pt(t,v,h),pt(t,v,H),pt(t,u,H),c);
  for(let i=s;i<end;i++){
   quad(pt(i,0,0),pt(i+1,0,0),pt(i+1,depth,0),pt(i,depth,0),0x847e77);
   wall(i,i+1,side,-.1,6,-depth,0xc38163);
   wall(i,i+1,side,0,2.6,.04-depth,0x3d555b);
   wall(i,i+.07,side,0,2.6,.06-depth,0x172c36);
   strip(i,i+.56,side,.16,.29,.025,0xffdb68);
  }
  for(const t of [s,end]){
   face(t,0,depth,-.1,6,0xf0be87);face(t,0,depth,0,.42,0x66584b);
   for(let u=1;u<depth-1;u+=2)face(t+(t===s?.02:-.02),u,u+1,2.9,4.3,0x345769);
  }
 }
 for(const {s,end} of route.passages){
  across(s,s,3.25,7,0xefbe87);across(end,end,3.25,7,0xbf8965);
  for(let i=s;i<end;i++){across(i,i+1,3.25,3.25,i%3?0x514947:0x342f32);across(i,i+1,7,7,0xa95039);}
  across(s,s,3.23,3.4,0x744438);
 }
 flush();
 */
 const bike=new T.Group();camera.add(bike);
 // Смещение вершин по Z, раздельно для левой и правой руки.
 const movingParts=new Map(),brakeMeshes=[];
 function box(parent,x,y,z,w,h,d,color,rot=0){const obj=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.78}));obj.position.set(x,y,z);obj.rotation.z=rot;parent.add(obj);return obj;}
 const rubber=new T.MeshStandardMaterial({color:0x18232a,roughness:.9}),alloy=new T.MeshStandardMaterial({color:0x9aa7af,metalness:.85,roughness:.3,envMap:env,envMapIntensity:1.1}),fabric=new T.MeshStandardMaterial({color:0x253644,roughness:.94,envMap:env,envMapIntensity:.35});rubber.envMap=env;rubber.envMapIntensity=.4;
 function tube(x,y,z,r,len,mat,angle=0){const part=new T.Mesh(new T.CylinderGeometry(r,r,len,16),mat);part.position.set(x,y,z);part.rotation.z=angle-Math.PI/2;bike.add(part);return part;}
 const round=new T.SphereGeometry(1,14,10);
 function pad(x,y,z,w,h,d,mat){const obj=new T.Mesh(round,mat);obj.position.set(x,y,z);obj.scale.set(w,h,d);bike.add(obj);return obj;}
  // Руки: перчатка с фалангами вокруг грипса, указательный палец на тормозе, рукав со складками.
  const glove=new T.MeshStandardMaterial({color:0x2b3239,roughness:.82,envMap:env,envMapIntensity:.3});
  const gold=new T.MeshStandardMaterial({color:0xc6ac70,metalness:.6,roughness:.4,envMap:env,envMapIntensity:.6});
  const UP=new T.Vector3(0,1,0);
  // Капсула (если r2 не задан) или открытый усечённый конус от a к b.
  function seg(a,b,r,mat,r2){const d=new T.Vector3().subVectors(b,a),len=d.length();
   const g=r2===undefined?new T.CapsuleGeometry(r,len,4,10):new T.CylinderGeometry(r2,r,len,18,1,true);
   const m=new T.Mesh(g,mat);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(UP,d.normalize());bike.add(m);return m;}
  function hand(s){
   const P=(x,y,z)=>new T.Vector3(s*x,y,z);
   // Три пальца обхватывают грипс (центр y=.028, z=0): костяшка, фаланги сверху, спереди и снизу.
   for(const [x,r,k] of [[.323,.0105,1],[.345,.0102,.98],[.366,.0091,.9]]){
    const K=P(x,.066,.011),A=P(x+.001,.052*k+.002,-.022*k),B=P(x+.002,.018,-.031*k),C=P(x+.002,.0,-.014);
    seg(K,A,r,glove);seg(A,B,r*.93,glove);seg(B,C,r*.85,rubber);
   }
   // Указательный палец вытянут к тормозной ручке и лежит на ней.
   const iK=P(.301,.066,.011),i1=P(.296,.053,-.028),i2=P(.293,.03,-.06),i3=P(.295,.008,-.064);
   const firstIndex=bike.children.length;
   seg(iK,i1,.0105,glove);seg(i1,i2,.0097,glove);seg(i2,i3,.009,rubber);
   for(const piece of bike.children.slice(firstIndex))movingParts.set(piece,'finger');
   // Большой палец уходит под грипс.
   const t0=P(.302,.03,.05),t1=P(.29,.006,.03),t2=P(.297,-.004,.002);
   seg(t0,t1,.0125,glove);seg(t1,t2,.011,rubber);
   // Тыльная сторона кисти и ладонь.
   const back=pad(.336*s,.054,.042,.046,.019,.042,glove);back.rotation.x=.46;
   pad(.338*s,.018,.042,.044,.023,.03,glove);
   // Накладка на костяшки и цветная полоса.
   seg(P(.299,.073,.012),P(.37,.071,.013),.0085,rubber);
   seg(P(.308,.081,.014),P(.36,.079,.015),.0032,gold);
   // Запястье, манжета с ремешком, рукав с плавным сужением к запястью.
   const W=P(.343,.04,.078),E=P(.47,-.22,.335),u=new T.Vector3().subVectors(E,W).normalize();
   const at=t=>W.clone().addScaledVector(u,t);
   seg(W,at(.056),.031,glove,.036);
   seg(at(.018),at(.036),.0345,rubber,.0355);
   const tab=pad(s*.358,.035,.098,.012,.005,.011,gold);tab.rotation.x=.75;
   seg(at(.044),at(.058),.0425,fabric,.044);
   const fold=[[.058,.044],[.13,.051],[.2,.048],[.28,.056],[.36,.054],[.44,.061]];
   for(let i=0;i<fold.length-1;i++)seg(at(fold[i][0]),at(fold[i+1][0]),fold[i][1],fabric,fold[i+1][1]);
  }
 tube(0,-.13,.04,.034,.29,rubber,Math.PI/2);tube(0,0,0,.017,.28,rubber);box(bike,0,0,0,.078,.052,.055,0x48545a);
 tube(0,.027,.038,.029,.015,alloy,Math.PI/2);tube(0,.036,.038,.011,.005,rubber,Math.PI/2);
 for(const side of [-1,1]){
  tube(.21*side,.013,0,.016,.18,rubber,side*.17);tube(.34*side,.028,0,.022,.15,rubber);
  tube(.268*side,.023,0,.024,.014,alloy,side*.17);tube(.41*side,.028,0,.023,.009,alloy);
  movingParts.set(tube(.31*side,.013,-.052,.008,.145,alloy,side*.19),'lever');
  box(bike,.25*side,.011,-.026,.025,.03,.062,0x364044);
  hand(side);
  const cable=new T.QuadraticBezierCurve3(new T.Vector3(.26*side,0,0),new T.Vector3(.12*side,.16,-.18),new T.Vector3(0,-.12,-.14));bike.add(new T.Mesh(new T.TubeGeometry(cable,12,.004,5,false),new T.MeshBasicMaterial({color:0x101b23})));
 }
 // Крепёж, метки центровки, накладки на пальцы и отделка манжет.
 const brass=new T.MeshStandardMaterial({color:0xc8a15f,metalness:.85,roughness:.32,envMap:env});
 for(const s of [-1,1]){
  for(const h of [-.016,.016]){
   pad(s*.026,h,.029,.006,.006,.003,alloy);pad(s*.026,h,.032,.0026,.0026,.001,rubber);
  }
  for(let i=0;i<3;i++)tube(s*(.047+i*.007),0,0,.0175,.002,i===0?brass:alloy);
  tube(s*.279,.025,0,.024,.004,brass,s*.17);
  pad(s*.248,.027,-.033,.009,.004,.009,alloy);
  movingParts.set(pad(s*.377,.026,-.052,.012,.011,.01,rubber),'lever');
 }
 // Неподвижные относительно руля детали объединяются по материалу один раз.
 const batches=new Map(),sources=new Set();
 for(const part of [...bike.children]){
  const mat=part.material;if(!batches.has(mat))batches.set(mat,{pos:[],norm:[],idx:[]});
  const {pos,norm,idx}=batches.get(mat),offset=pos.length/3;
  part.updateMatrix();const g=part.geometry.clone().applyMatrix4(part.matrix);
  const motionType=movingParts.get(part),batch=batches.get(mat);
  if(motionType){
   const verts=g.attributes.position;
   if(!batch.moves)batch.moves=[];
   for(let j=0;j<verts.count;j++){
    const x=verts.getX(j),z=verts.getZ(j);
    const dz=motionType==='lever'?.14*Math.max(0,Math.abs(x)-.24):.008*Math.min(1,Math.max(0,(.01-z)/.064));
    batch.moves.push([x>0?1:0,3*(offset+j)+2,dz]);
   }
  }
  for(const n of g.attributes.position.array)pos.push(n);
  for(const n of g.attributes.normal.array)norm.push(n);
  if(g.index){for(const n of g.index.array)idx.push(offset+n);}else for(let i=0;i<g.attributes.position.count;i++)idx.push(offset+i);
  sources.add(part.geometry);bike.remove(part);g.dispose();
 }
 for(const g of sources)g.dispose();
 for(const [mat,{pos,norm,idx,moves}] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setIndex(idx);
  if(moves){
   const targets=[new Float32Array(pos.length),new Float32Array(pos.length)];
   for(const [side,i,dz] of moves)targets[side][i]=dz;
   g.morphTargetsRelative=true;g.morphAttributes.position=targets.map(a=>new T.BufferAttribute(a,3));
  }
  const mesh=new T.Mesh(g,mat);bike.add(mesh);if(moves)brakeMeshes.push(mesh);
 }
 movingParts.clear();batches.clear();sources.clear();
 camera.rotation.order='YXZ';bike.rotation.order='ZXY';
 // Тени от солнца (только «Высоко»): карта глубины 2048 px на область 44 м перед камерой.
 // Центр привязан к сетке текселей, чтобы края теней не дрожали при движении.
 const SH=2048,SPAN=44,shadowRT=new T.WebGLRenderTarget(SH,SH,{depthBuffer:true});
 shadowRT.depthTexture=new T.DepthTexture(SH,SH);shadowRT.depthTexture.type=T.UnsignedIntType;
 const sunCam=new T.OrthographicCamera(-SPAN/2,SPAN/2,SPAN/2,-SPAN/2,1,160);
 const depthMat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false});
 const shadowBias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),ahead=new T.Vector3(),snap=new T.Vector3(),ax=new T.Vector3(),ay=new T.Vector3();
 visualUniforms.uShadowMap.value=shadowRT.depthTexture;
 function renderSunShadow(){
  camera.getWorldDirection(ahead);ahead.y=0;ahead.normalize();
  const c=camera.position.clone().addScaledVector(ahead,SPAN*.32);
  // Оси света постоянны (солнце неподвижно), поэтому округляем проекцию центра на них.
  sunCam.position.copy(SUN_DIR);sunCam.lookAt(0,0,0);sunCam.updateMatrixWorld();
  ax.set(1,0,0).applyQuaternion(sunCam.quaternion);ay.set(0,1,0).applyQuaternion(sunCam.quaternion);
  const tx=SPAN/SH,px=c.dot(ax),py=c.dot(ay);
  c.addScaledVector(ax,Math.round(px/tx)*tx-px).addScaledVector(ay,Math.round(py/tx)*tx-py);
  sunCam.position.copy(c).addScaledVector(SUN_DIR,80);sunCam.lookAt(c);sunCam.updateMatrixWorld();
  const hidden=[sky,dust,shadow,bike].map(o=>[o,o.visible]);for(const [o] of hidden)o.visible=false;
  const fog=world.fog;world.fog=null;world.overrideMaterial=depthMat;
  renderer.setRenderTarget(shadowRT);renderer.clear();renderer.render(world,sunCam);renderer.setRenderTarget(null);
  world.overrideMaterial=null;world.fog=fog;for(const [o,v] of hidden)o.visible=v;
  visualUniforms.uShadowMat.value.copy(shadowBias).multiply(sunCam.projectionMatrix).multiply(sunCam.matrixWorldInverse);
 }
 // Только визуальная инерция: время заезда останавливается в меню.
 let pose;
 return (state,cfg)=>{
  if(scale!==cfg.resolution){scale=cfg.resolution;resize();}
  const {s,d,v,lean,heading,hit,slip,sway}=state,p=state.floor||route.at(s,state.x),speed=Math.min(1,v/18),rough=p.type==='stairs'?.038:p.type==='stone'?.018:.006;
  const look=state.look-(.41-.24*(state.brakeDrift||0))*slip;
  const activeFork=state.forkTravel!=null;
  const roadMotion=activeFork?(state.alt>0?0:.45):1;
  const bob=cfg.shake*(roadMotion*speed*(rough*Math.sin(s*4.8)+.007*Math.sin(s*1.7))+hit*.045*Math.sin(s*14));
  camera.position.set(state.x+sway*Math.cos(state.yaw),p.y+1.43-.085*speed+bob+(state.alt||0)-(state.compression||0),-s+sway*Math.sin(state.yaw));camera.rotation.set(-Math.atan(state.pitch)-.055,-heading-look,-lean*cfg.roll);
  const gain=cfg.motion??0, flying=state.alt>0, t=state.elapsed;
  if(!pose||pose.rider!==state||t<pose.t)pose={rider:state,t,turn:lean,load:0,lift:0,fall:0,land:0,rebound:0,zoom:speed};
  const dt=Math.min(.1,t-pose.t);pose.t=t;
  const follow=(a,b,k)=>a+(b-a)*(-Math.expm1(-k*dt));
  const front=state.pressure||0,rear=state.rearPressure||0;
  for(const mesh of brakeMeshes){mesh.morphTargetInfluences[0]=front;mesh.morphTargetInfluences[1]=Math.max(front,rear);}
  pose.turn=follow(pose.turn,lean,9);
  pose.load=follow(pose.load,flying?0:Math.min(1,v/5)*Math.max(front,.35*rear),10);
  pose.lift=follow(pose.lift,flying?Math.min(1,state.alt*2):0,flying?6:15);
  if(flying)pose.fall=Math.min(1,Math.max(0,(-(state.vertical||0)-p.g*v*Math.cos(state.yaw))/5));
  else if(pose.fall){pose.rebound=Math.max(pose.rebound,pose.fall);pose.fall=0;}
  pose.land=follow(pose.land,pose.rebound,23);pose.rebound*=Math.exp(-12*dt);
  const pace=Math.min(1,v/24);
  pose.zoom=follow(pose.zoom,pace*pace*(3-2*pace)*1.18,6);
  const zoom=speed+gain*(pose.zoom-speed);
  const vf=2*Math.atan(Math.tan((93+cfg.zoom*zoom)*Math.PI/360)/Math.min(1.78,Math.max(1.1,camera.aspect)));
  camera.fov=vf*180/Math.PI;camera.updateProjectionMatrix();
 const depth=.62/Math.min(1,camera.aspect);bike.position.set(-look*.32-sway*.26,-depth*Math.tan(vf/2)*.72-bob*.9,-depth);bike.rotation.set(0,look-state.steer*.13,-lean*(1-cfg.roll)-slip*.23);
 if(activeFork){
   const travel=state.forkTravel, body=state.compression||0;
   // Руль реагирует сразу, корпус догоняет его с задержкой.
   const stroke=Math.max(-.075,Math.min(.115,1.32*travel-.69*body));
   const tilt=state.airTilt||0;
   camera.rotateX(-.56*body-.24*tilt);
   bike.position.y-=stroke+.13*tilt;
   bike.position.z+=.32*body;
   bike.rotation.x-=1.2*travel+.76*tilt;
 }
 const lag=gain*speed*(lean-pose.turn), dive=gain*pose.load, lift=gain*pose.lift, settle=gain*pose.land;
 const offset=-.055*lag;
 camera.position.x+=offset*Math.cos(state.yaw);camera.position.z+=offset*Math.sin(state.yaw);
 camera.position.y+=.045*lift-.028*dive-.055*settle;
 camera.rotateZ(cfg.roll*.42*lag);camera.rotateX(.013*lift-.016*dive-.023*settle);
 bike.position.x-=offset*.8;bike.position.z+=.034*dive-.017*lift;
 bike.position.y+=.016*dive-.022*lift+.034*settle;
 bike.rotation.z-=cfg.roll*.42*lag;
 if(state.fall){
  const {power:k,dir,ground:at,landing,alt}=state.fallFx,t=state.fall;
  const u=Math.min(1,t/at),drop=u*u,age=Math.max(0,t-at);
  const snap=18*t*Math.exp(1-18*t)*k,slide=1-Math.exp(-5*age);
  const bounce=Math.max(0,Math.sin(24*age))*Math.exp(-7*age)*(.08+.14*k);
  const jolt=cfg.shake*k*Math.sin(61*age)*Math.exp(-12*age);
  const motion=.45+.55*cfg.motion;
  camera.position.y+=(alt*(1-drop)-.09*snap)*(1-u);
  camera.position.y+=(p.y+.28-camera.position.y)*drop+bounce+.026*jolt;
  camera.rotateX(-motion*((landing?.13:.32)*snap+.14*u+.07*jolt));
  camera.rotateY(dir*motion*(.11*snap+.19*slide*k));
  camera.rotateZ(-dir*motion*(1.29*u*u*(3-2*u)+.13*slide-bounce+.06*jolt));
  bike.position.x+=dir*(.09*snap+.24*u+.19*slide);
  bike.position.y+=.09*snap-.29*drop-.22*slide+.5*bounce;
  bike.rotation.y-=dir*(.42*snap+.36*u);
  bike.rotation.x+=.45*snap-.55*drop;
  bike.rotation.z+=dir*(.87*u+.33*slide);
 }
 sky.position.copy(camera.position);
 // Качество: 0 — как 0.11, 1 — свет и материалы, 2 — плюс итоговый проход и пыль.
 const q=cfg.quality??2;visualUniforms.uLit.value=q>0?1:0;visualUniforms.uShadowOn.value=q>1?1:0;visualUniforms.uTime.value=performance.now()/1000;
 dust.visible=q>1&&cfg.motes!==0;dust.material.uniforms.origin.value.copy(camera.position);
 const ground=p.y,air=Math.max(0,state.alt||0);
 shadow.visible=q>0&&q<2;shadow.position.set(state.x-.35*SUN_DIR.x*(1+air),ground+.03,-s-.35*SUN_DIR.z*(1+air)-.25);
 shadow.rotation.set(-Math.PI/2-Math.atan(p.g),0,0);shadow.rotation.y=-state.heading;
 shadow.scale.set(.75+.25*air,1.9+.4*air,1);shadow.material.opacity=Math.max(0,1-air*.45);
 if(q>1)renderSunShadow();
 if(q>1)post.render(world,camera);else renderer.render(world,camera);
 };
}

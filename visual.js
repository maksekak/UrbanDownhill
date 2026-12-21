'use strict';
// Визуал 0.12: свет по экранным производным, высотная дымка, стекло, вода, небо, постобработка.
const SUN_DIR=new THREE.Vector3(-.62,.95,.3).normalize();
const visualUniforms={uTime:{value:0},uSun:{value:SUN_DIR},uSkyTop:{value:new THREE.Color(0x4f7ea3)},uSkyHor:{value:new THREE.Color(0xdde4e0)},uSunCol:{value:new THREE.Color(0xfff0d2)},uLit:{value:1},
 tAsphC:{value:null},tAsphN:{value:null},tPaveC:{value:null},tPaveN:{value:null},tPlasC:{value:null},tPlasN:{value:null},tConcC:{value:null},tConcN:{value:null},
 uShadowMap:{value:null},uShadowMat:{value:new THREE.Matrix4()},uShadowOn:{value:0}};
// Фототекстуры CC0 (textures.js). От них берётся только светотень и рельеф, цвет остаётся вершинным.
function initDetail(renderer){
 const an=Math.min(8,renderer.capabilities.getMaxAnisotropy()),load=key=>{
  const t=new THREE.TextureLoader().load(TEX_DATA[key]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=an;t.minFilter=THREE.LinearMipmapLinearFilter;return t;};
 const u=visualUniforms;
 u.tAsphC.value=load('asphalt_c');u.tAsphN.value=load('asphalt_n');u.tPaveC.value=load('paving_c');u.tPaveN.value=load('paving_n');
 u.tPlasC.value=load('plaster_c');u.tPlasN.value=load('plaster_n');u.tConcC.value=load('concrete_c');u.tConcN.value=load('concrete_n');
}
const SHADER_COMMON=`
uniform float uTime;uniform vec3 uSun;uniform vec3 uSkyTop;uniform vec3 uSkyHor;uniform vec3 uSunCol;uniform float uLit;
varying vec3 vWPos;
vec3 skyColor(vec3 d){
 float h=clamp(d.y,0.,1.);vec3 c=mix(uSkyHor,uSkyTop,1.-exp(-3.8*h));
 float s=max(dot(d,uSun),0.);return c+uSunCol*(.5*pow(s,12.)+.25*pow(s,3.)*(1.-h));
}
float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}
`;

// kind: 0 краска (штукатурка или бетон по наклону), 1 стекло, 2 вода, 3 металл, 4 асфальт, 5 брусчатка.
// Нормаль задаётся при постройке в scene.js, экранные производные не используются.
const DETAIL_GLSL=`
uniform sampler2D tAsphC,tAsphN,tPaveC,tPaveN,tPlasC,tPlasN,tConcC,tConcN,uShadowMap;uniform mat4 uShadowMat;uniform float uShadowOn;
varying vec3 vNor;
vec2 projUV(vec3 P,vec3 N){vec3 a=abs(N);return a.y>max(a.x,a.z)?P.xz:(a.x>a.z?P.zy:P.xy);}
vec3 bump(vec3 N,vec3 t){
 vec3 a=abs(N),T=a.y>max(a.x,a.z)?vec3(1,0,0):(a.x>a.z?vec3(0,0,1):vec3(1,0,0));
 T=normalize(T-N*dot(T,N));vec3 B=cross(N,T);return normalize(T*t.x+B*t.y+N*t.z);
}
// Мягкая тень от солнца: 5 выборок карты глубины, плавное угасание к краю области.
float sunShadow(vec3 P,vec3 N){
 if(uShadowOn<.5)return 1.;
 vec4 s=uShadowMat*vec4(P+N*.06,1.);vec2 e=abs(s.xy-.5);
 if(max(e.x,e.y)>.5||s.z>1.)return 1.;
 float d=s.z-.0006,o=1./2048.,r=0.;
 r+=step(d,texture2D(uShadowMap,s.xy).r);
 r+=step(d,texture2D(uShadowMap,s.xy+vec2(1.6,.5)*o).r);
 r+=step(d,texture2D(uShadowMap,s.xy+vec2(-.5,1.6)*o).r);
 r+=step(d,texture2D(uShadowMap,s.xy+vec2(-1.6,-.5)*o).r);
 r+=step(d,texture2D(uShadowMap,s.xy+vec2(.5,-1.6)*o).r);
 return mix(r*.2,1.,smoothstep(.4,.5,max(e.x,e.y)));
}
`;
function patchCity(mat){
 mat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,visualUniforms);
  sh.vertexShader='attribute float kind;varying float vKind;varying vec3 vWPos;varying vec3 vNor;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWPos=(modelMatrix*vec4(transformed,1.)).xyz;vKind=kind;vNor=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader=SHADER_COMMON+DETAIL_GLSL+'varying float vKind;\n'+sh.fragmentShader
   .replace('#include <map_fragment>',`
 #ifdef USE_MAP
 if(uLit<.5)diffuseColor*=texture2D(map,vMapUv);
 #endif`)
   .replace('#include <opaque_fragment>',`
 vec3 V=cameraPosition-vWPos;float dist=length(V);V/=dist;
 vec3 N=normalize(vNor);if(dot(N,V)<0.)N=-N;
 if(uLit>.5){
  float k=floor(vKind+.5);
  vec3 Nd=N;float gloss=0.;
  if(k==0.||k>3.){
   // Фото задаёт только светотень и рельеф; вдали детализация плавно гаснет.
   vec2 uv=projUV(vWPos,N);vec3 c,n,avg;float amt;
   if(k==4.){uv*=.3;c=texture2D(tAsphC,uv).rgb;n=texture2D(tAsphN,uv).rgb;avg=textureLod(tAsphC,vec2(.5),12.).rgb;amt=.85;gloss=.06;}
   else if(k==5.){uv*=.42;c=texture2D(tPaveC,uv).rgb;n=texture2D(tPaveN,uv).rgb;avg=textureLod(tPaveC,vec2(.5),12.).rgb;amt=.8;}
   else if(N.y>.6){uv*=.35;c=texture2D(tConcC,uv).rgb;n=texture2D(tConcN,uv).rgb;avg=textureLod(tConcC,vec2(.5),12.).rgb;amt=.75;}
   else{uv*=.2;c=texture2D(tPlasC,uv).rgb;n=texture2D(tPlasN,uv).rgb;avg=textureLod(tPlasC,vec2(.5),12.).rgb;amt=.38;}
   float fade=amt*(1.-smoothstep(18.,60.,dist));
   float m=dot(c,vec3(.3,.59,.11))/max(dot(avg,vec3(.3,.59,.11)),.04);
   outgoingLight*=mix(1.,clamp(mix(1.,m,.7),.7,1.3),fade);
   vec3 t=n*2.-1.;t.xy*=fade*1.4;Nd=bump(N,normalize(t));
   outgoingLight*=clamp((dot(Nd,uSun)+.45)/(dot(N,uSun)+.45),.72,1.3);
  }
  float lam=max(dot(N,uSun),0.),up=max(N.y,0.),side=1.-up;
  outgoingLight*=mix(vec3(1.),mix(vec3(.92,.96,1.03),vec3(1.05,1.02,.95),lam)*(.93+.16*lam),side);
  outgoingLight+=uSkyTop*.04*up*side;
  float sh=sunShadow(vWPos,N)*smoothstep(0.,.15,dot(N,uSun));
  outgoingLight*=mix(vec3(.6,.67,.8),vec3(1.06,1.03,.98),mix(1.,sh,uShadowOn));
  if(gloss>0.){vec3 R=reflect(-V,Nd);outgoingLight+=uSunCol*pow(max(dot(R,uSun),0.),10.)*gloss*sh;}
  if(k==1.||k==3.){
   vec3 R=reflect(-V,N);float fr=pow(1.-max(dot(N,V),0.),4.)*(1.-smoothstep(40.,120.,dist)*.5);
   float spec=pow(max(dot(R,uSun),0.),k==1.?180.:40.);
   if(k==1.)outgoingLight=mix(outgoingLight,skyColor(R)*.78,.22+.6*fr)+uSunCol*spec*1.3*sh;
   else outgoingLight+=uSunCol*spec*.7+skyColor(R)*.12*fr;
  }else if(k==2.){
   vec2 q=vWPos.xz*.09;float t=uTime*.35;
   float a=vnoise(q+vec2(t,t*.6)),b=vnoise(q*2.3-vec2(t*.8,t)),c=vnoise(q*6.1+vec2(-t*1.6,t*1.2));
   vec2 w=vec2(a+b*.5+c*.25,b-a*.4+c*.3)-.8;
   vec3 Nw=normalize(vec3(w.x*.32,1.,w.y*.32));
   vec3 R=reflect(-V,Nw);R.y=abs(R.y);
   float fr=.03+.97*pow(1.-max(dot(Nw,V),0.),5.);
   vec3 deep=outgoingLight*vec3(.62,.86,.95);
   outgoingLight=mix(deep,skyColor(R),clamp(fr*1.25,0.,.9));
   float sd=max(dot(R,uSun),0.);
   outgoingLight+=uSunCol*(pow(sd,260.)*5.+pow(sd,24.)*.18);
  }
 }
#include <opaque_fragment>`)
   .replace('#include <fog_fragment>',`
 #ifdef FOG_EXP2
 { vec3 D=vWPos-cameraPosition;float L=length(D);D/=L;
   float hf=mix(1.08,.6,smoothstep(cameraPosition.y-30.,cameraPosition.y+12.,vWPos.y));
   float f=1.-exp(-pow(fogDensity*hf*L,2.));
   vec3 fc=uLit>.5?linearToOutputTexel(vec4(skyColor(vec3(D.x,max(D.y,0.)*.6,D.z)),1.)).rgb:fogColor;
   gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,f); }
 #endif`);
 };
 mat.customProgramCacheKey=()=>'city013';
}
// Небо: градиент, солнечный диск, ореол и медленные облака.
function makeSky(){
 const mat=new THREE.ShaderMaterial({uniforms:visualUniforms,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vWPos;void main(){vWPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:SHADER_COMMON+`
void main(){
 vec3 d=normalize(vWPos);vec3 c=skyColor(d);
 float s=max(dot(d,uSun),0.);
 c+=uSunCol*smoothstep(.99955,.99985,s)*2.4;
 if(d.y>.01){
  vec2 p=d.xz/(d.y+.12)*1.6+vec2(uTime*.006,uTime*.002);
  float n=vnoise(p)*.55+vnoise(p*2.1)*.28+vnoise(p*4.7)*.17;
  float cl=smoothstep(.52,.82,n)*smoothstep(.01,.18,d.y)*(1.-smoothstep(.55,.95,d.y));
  vec3 cc=mix(vec3(.93,.92,.9),vec3(1.,.97,.9),pow(s,4.))*(1.+.3*pow(s,8.));
  c=mix(c,cc,cl*.72);
 }
 c=mix(c,uSkyHor*1.03,smoothstep(.06,-.02,d.y)*.6);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(280,48,24),mat);sky.renderOrder=-1;sky.frustumCulled=false;return sky;
}

// Итоговый проход: сглаживание MSAA в буфере, мягкое плечо для пересветов, слабое свечение только самых ярких бликов.
// Средние тона не меняются: без добавочного контраста, насыщенности, размытия и виньетки.
function makePost(renderer){
 const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthBuffer:true});
 const mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tex:{value:rt.texture},px:{value:new THREE.Vector2()}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
uniform sampler2D tex;uniform vec2 px;varying vec2 vUv;
vec3 shoulder(vec3 c){vec3 k=.82+.18*(1.-exp(-(c-.82)/.18));return mix(c,k,step(.82,c));}
void main(){
 vec3 c=texture2D(tex,vUv).rgb,g=vec3(0.);
 for(int i=0;i<6;i++){float an=float(i)*1.0472;vec2 o=vec2(cos(an),sin(an))*px*5.;g+=max(texture2D(tex,vUv+o).rgb-1.,0.)+max(texture2D(tex,vUv+o*2.4).rgb-1.,0.);}
 c=shoulder(c+g*.03*vec3(1.,.94,.84));
 gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);
}`});
 const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);quad.frustumCulled=false;scene.add(quad);
 return {
  resize(w,h){rt.setSize(w,h);mat.uniforms.px.value.set(1/w,1/h);},
  render(world,camera){renderer.setRenderTarget(rt);renderer.render(world,camera);renderer.setRenderTarget(null);renderer.render(scene,cam);}
 };
}

// Карта отражений для руля из того же неба.
function makeEnv(renderer){
 const scene=new THREE.Scene(),sky=makeSky();scene.add(sky);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshBasicMaterial({color:0x6d655c}));ground.rotation.x=-Math.PI/2;ground.position.y=-6;scene.add(ground);
 const pm=new THREE.PMREMGenerator(renderer),tex=pm.fromScene(scene,.02).texture;pm.dispose();return tex;
}
// Мягкое пятно тени гонщика: текстура радиального градиента.
function makeShadow(){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);
 r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(.55,'rgba(0,0,0,.3)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4}));
 m.rotation.order='YXZ';m.renderOrder=2;return m;
}
// Пылинки в солнечном свете вокруг камеры. Положения детерминированы, сдвиг считает шейдер.
function makeDust(){
 const n=150,pos=new Float32Array(n*3);let s=71;const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<n*3;i++)pos[i]=r();
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  uniforms:{origin:{value:new THREE.Vector3()},uTime:visualUniforms.uTime,uSun:visualUniforms.uSun,amount:{value:1}},
  vertexShader:`uniform vec3 origin;uniform float uTime;uniform vec3 uSun;varying float vA;
void main(){
 vec3 box=vec3(9.,5.,9.);
 vec3 p=position*box+vec3(sin(uTime*.3+position.y*20.)*.4,uTime*.05,cos(uTime*.2+position.x*20.)*.4);
 p=origin+mod(p-origin+box*.5,box)-box*.5;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 float d=-mv.z;vA=smoothstep(.5,1.6,d)*(1.-smoothstep(3.,4.5,d));
 vec3 v=normalize(p-cameraPosition);vA*=.35+.65*pow(max(dot(v,uSun),0.),2.);
 gl_PointSize=clamp(42./d,1.,9.);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float amount;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.5,.1,length(q))*vA*amount*.55;gl_FragColor=vec4(vec3(1.,.95,.82)*a,a);}`});
 const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=3;return pts;
}


import bpy, json, math
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
root=Path('D:/AIproj/UrbanDownhill')
scene=bpy.data.scenes.new('UD Landmarks • 04')
V=[];F=[];C=[];data={};mats={}
def face(c,*p):
 i=len(V);V.extend(p);F.append(list(range(i,i+4)));C.append(c)
def box(c,x,y,z,w,d,h,ang=0):
 a=len(V)
 for k in (-1,1):
  for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]:
   V.append((x+(w*i*cos(ang)-h*k*sin(ang))/2,y+j*d/2,z+(w*i*sin(ang)+h*k*cos(ang))/2))
 for f in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:F.append([a+i for i in f]);C.append(c)
def arc(c,x,y,z,r,R,n=16,end=2*pi):
 def pt(i,t):return (x+cos(i*end/n)*t,y,z+sin(i*end/n)*t)
 for i in range(n):face(c,pt(i,r),pt(i,R),pt(i+1,R),pt(i+1,r))
def save(key):
 m=bpy.data.meshes.new(key);m.from_pydata(V,[],F);assert not m.validate();m.update();o=bpy.data.objects.new(key,m);scene.collection.objects.link(o);o.location=(len(data)%5*11,len(data)//5*10,0)
 palette=list(dict.fromkeys(C))
 for c in palette:
  if c not in mats:
   mat=bpy.data.materials.new('UD %06x'%c);mat.diffuse_color=[((c>>i&255)/255)**2.2 for i in (16,8,0)]+[1];mats[c]=mat
  m.materials.append(mats[c])
 for f,c in zip(m.polygons,C):f.material_index=palette.index(c);assert f.area>1e-7
 data[key]=[[[round(v,4) for v in p.co] for p in m.vertices],[[palette[f.material_index],*f.vertices] for f in m.polygons]]
 V.clear();F.clear();C.clear()
ink=0x253747;cream=0xffedbb;gold=0xe7aa43;teal=0x188581;red=0xc54f37;wood=0x77452e;pine=0x284c40;steel=0x647989;blue=0x68e1ee
# Port: station clock, tiled window, hanging festival lights
box(ink,0,0,1.1,.12,1.65,.12);box(gold,0,0,.88,.09,.09,.38)
for d in [-1,1]:
 arc(ink,0,d*.06,0,.001,.79,24);arc(cream,0,d*.07,0,.001,.68,24);arc(gold,0,d*.08,0,.68,.73,24)
for i in range(12):
 t=pi*i/6;box(ink,.56*cos(t),0,.56*sin(t),.14,.17,.043,t)
box(ink,.18,0,.14,.53,.19,.06,.62);box(red,-.14,0,.08,.36,.21,.07,-.55);save('portClock')
box(cream,0,0,0,1.75,.15,2.35);box(ink,0,-.1,0,1.48,.09,2.13)
for d in [-1,1]:
 box(teal,d*1.19,-.1,0,.7,.16,2.12);box(0x79b2bb,d*.34,-.16,.03,.6,.05,1.9)
 for i in range(6):box(0x15585a,d*1.19,-.2,i*.32-.8,.58,.07,.12)
box(cream,0,-.21,0,1.42,.08,.089);box(cream,0,-.17,-1.2,2.1,.45,.19);save('shutters')
for i in range(12):
 x=i/6-1;X=x+1/6;h=lambda t:.87*t*t
 face(ink,(x,0,h(x)),(X,0,h(X)),(X,0,h(X)+.032),(x,0,h(x)+.032))
 face([teal,gold,red,cream][i%4],(x+.02,0,h(x)),(x+.07,0,h(x)-.38),(x+.096,0,h(X)-.38),(X-.02,0,h(X)))
save('fiesta')
for i in range(4):
 y=i*.25+.125;face([teal,cream,0x347395,cream][i],(.01,y,.024),(.14,y-.112,.024),(.27,y,.024),(.14,y+.112,.024))
save('azulejo')
# Sawmill
box(wood,0,0,1.65,3.5,3.6,3.5)
for d in [-1,1]:
 box(pine,d*1.04,0,4,2.61,4.35,.22,-d*.54);box(0xb97c48,d*1.54,-1.86,1.82,.21,.23,3.81)
 for i in range(4):box(0xa66a3c,d*.8,-1.82,3.52+i*.23,1.6-i*.39,.12,.22)
box(ink,0,-1.84,1.41,2.55,.12,2.92)
for i in range(4):box(cream,-.9+i*.6,-1.93,2.48,.51,.1,.49)
box(steel,1,.74,4.3,.46,.51,2.3);box(ink,1,.74,5.47,.63,.65,.17);save('mill')
for i in range(8):
 t=i*pi/8;box(wood,0,0,0,3.68,.23,.12,t)
 for d in [-1,1]:box(0xaa7242,d*1.8*cos(t),0,d*1.8*sin(t),.22,.81,.48,t)
for d in [-1,1]:arc(ink,0,d*.24,0,1.53,1.71);arc(steel,0,d*.26,0,.001,.35)
box(ink,0,0,0,.31,1.28,.31);save('wheel')
for i in range(9):
 t=i*pi*2/9;a=.51+.14*(i%3);b=.37+.21*(i%4)
 face([pine,0x71923d,0x499456][i%3],(0,0,0),(.45*a*cos(t)-.13*sin(t),.45*a*sin(t)+.13*cos(t),b*.79),(a*cos(t),a*sin(t),b),(.45*a*cos(t)+.13*sin(t),.45*a*sin(t)-.13*cos(t),b*.66))
save('fern')
box(ink,0,0,0,.21,.17,.24);box(gold,0,0,0,.23,.09,.14);save('clamp')
# Canyon
sand=0xcf894e;rust=0x994729;stone=0xf0be78
for d in [-1,1]:
 box(sand,d*1.8,0,2,.81,1.14,4.4);box(rust,d*1.8,0,4,.99,1.39,.38);box(stone,d*1.8,0,.43,1.15,1.42,.87)
for i in range(13):
 t=pi*(i+.5)/13;box(stone if i%2 else sand,1.8*cos(t),0,4.14+1.8*sin(t),.86,1.17,.52,t)
box(rust,0,0,6.35,4.61,1.5,.51);box(teal,0,0,6.38,4.65,1.53,.12);save('aqueduct')
for i in range(5):box([rust,sand,stone,sand,rust][i],0,0,[.35,1,3.55,6.1,6.55][i],[2,1.63,1.24,1.63,1.92][i],1.66,[.81,.51,4.6,.41,.52][i])
for i in range(5):box(teal if i%2 else gold,0,-.845,1.85+i*.84,.49,.08,.49,pi/4)
save('obelisk')
for d in [-1,1]:
 for i in range(4):box([gold,teal,stone,rust][i],d*(1.64-.13*i),0,.51-i*.29,2.45-i*.33,.24,.27,d*.12)
arc(rust,0,-.15,0,.001,1,20);arc(gold,0,-.17,0,.001,.82,20);arc(teal,0,-.19,0,.41,.55,20);save('sunWing')
for i in range(3):
 y=i/3;face([rust,teal,stone][i],(0,y,.026),(.33,y+.16,.026),(.33,y+.29,.026),(0,y+.13,.026))
save('frieze')
# Skyline
for i in range(14):
 def pt(j,h,r):return (r*cos(j*pi/7),r*sin(j*pi/7),h)
 for a,b,r,c in [(3,6,1.65,0xad6544),(3.24,3.38,1.7,ink),(5.55,5.69,1.7,ink),(6,7,1.8,steel)]:face(c,pt(i,a,r),pt(i+1,a,r),pt(i+1,b,.02 if a==6 else r),pt(i,b,.02 if a==6 else r))
for d in [-1,1]:
 for j in [-1,1]:box(ink,d,j,1.4,.23,.23,3.5)
 box(steel,0,d,1.48,3.55,.14,.14,d*.96)
box(ink,0,0,3,3.6,3.6,.18);save('tank')
for d in [-1,1]:box(gold,0,0,d*.52,4,.26,.18)
for i in range(4):box(0xc87323,i-1.5,0,0,1.44,.18,.12,(-1)**i*.79)
save('truss')
box(ink,0,0,0,1.25,1.25,1);box(blue,0,0,.31,1.27,1.27,.11);box(0xffad47,0,0,-.31,1.27,1.27,.11)
for i in [-1,1]:box(cream,i*.085,-.65,0,.35,.05,.067,-i*.64)
save('metroBand')
for i in range(4):
 x=i*.97;face(0xc7c8ba,(x,0,.018),(x+.52,0,.018),(x+.52,1,.018),(x,1,.018))
save('crossing')
file=root/'art/Landmarks04.blend';js=root/'landmarks-mesh.js';assert not file.exists() and not js.exists()
bpy.data.libraries.write(str(file),{scene},compress=True)
js.write_text('Object.assign(udFourMeshes,'+json.dumps(data,separators=(',',':'))+');\n',encoding='utf8')
print([(k,len(v[1])) for k,v in data.items()],js.stat().st_size)

/* 연구실에 드는 바깥 날씨: 판이 내려온 천장 구멍으로 햇빛·달빛이 비껴 들고(낮밤), 비가 떨어져 그 아래 바닥이 젖고 웅덩이가 생긴다. 매끈한 바닥엔 방이 비친다.
   world={day 0~1, sun 색, rain 0~1, wet 0~1} 를 매 프레임 읽는다. 없으면 낮·맑음. 빗줄기·물결은 시각의 함수라 상태가 없다(건너뛰기·재입장에 안 꼬인다) */
import * as T from 'three';import {clamp,ease,glow,R} from './glow.js';
const DAY=v=>v; // 가정: day 1 = 한낮, 0 = 한밤. 바깥 담당이 반대로 주면 여기만 1-v 로
const f=v=>v.toFixed(3);
export function makeWorld({ren,scene,world,small,calm,floorT,dim:{HW,D,hx,hz,RX,RY,ZB,ZF,TX,FOOT}}){
 /* 시험 손잡이(개발 모드에서만): 주소에 ?day=0&rain=1&wet=1&sun=ff9040 */
 const dev=import.meta.env.DEV?new URLSearchParams(location.search):null,knob=(k,v)=>dev?.has(k)?clamp(+dev.get(k)||0,0,1):v;
 const now={day:1,rain:0,wet:0,sun:new T.Color(1,.96,.9)},MOON=new T.Color(.5,.64,1),BLUE=new T.Color(.5,.7,1.05),GREY=new T.Color(.55,.6,.66),NIGHT=new T.Color(.012,.02,.05),c1=new T.Color(),c2=new T.Color();
 const read=()=>{const w=world;now.day=knob('day',DAY(clamp(w?.day??1,0,1)));now.rain=knob('rain',clamp(w?.rain??0,0,1));now.wet=Math.max(knob('wet',clamp(w?.wet??0,0,1)),now.rain*.7);if(w?.sun?.isColor)now.sun.copy(w.sun);else now.sun.setRGB(1,.96,.9);if(dev?.has('sun'))now.sun.set('#'+dev.get('sun'))};
 const PX=HW+.5,PZ=D/2+.75,TILT=.217,SLANT=.06; // 받침 반폭, 햇빛이 앞으로 기운 정도, 빗줄기가 기운 정도

 /* 구멍으로 드는 빛: 아주 멀리 둔 좁은 등(거의 나란한 빛). 천장이 네모나게 잘라 주고, 판이 그림자를 드리운다. 그림자는 움직일 때만 새로 그린다 */
 const sun=new T.SpotLight(0xffffff,0,0,.105,.4,0);sun.position.set(0,60,RY*TILT-60*TILT);sun.target.position.set(0,0,RY*TILT);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?512:1024);Object.assign(sun.shadow.camera,{near:34,far:63});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.autoUpdate=false;scene.add(sun,sun.target);
 /* 구멍에서 퍼지는 하늘빛: 판 윗부분과 탑 꼭대기에 낮밤이 묻는다(그림자 없음) */
 const spill=new T.PointLight(0xffffff,0,24,1.3);spill.position.set(0,RY-.6,1.2);scene.add(spill);
 /* 구멍 끝에 보이는 하늘 */
 const sky=new T.Mesh(new T.PlaneGeometry(hx*2,hz*2),new T.MeshBasicMaterial({color:0,fog:false}));sky.rotation.x=Math.PI/2;sky.position.y=RY+15.9;scene.add(sky);
 /* 빛기둥: 공기 중 먼지에 비친 빛. 빛과 같은 기울기로 두 장. 둘 다 판 앞면보다 앞에 둔다(판을 가로지르면 판 위에 가로줄이 생긴다) */
 const bu={k:{value:0},c:{value:new T.Color()}},bg=new T.BufferGeometry(),bw=hx*1.02,bp=[],buv=[];for(const z of[D/2+.12,D/2+.9])bp.push(-bw,RY+9,z-9*TILT,bw,RY+9,z-9*TILT,-bw,0,z+RY*TILT,bw,0,z+RY*TILT),buv.push(0,1,1,1,0,0,1,0); // 위 끝은 통로 속이라 방에선 가장자리가 안 보인다
 bg.setAttribute('position',new T.Float32BufferAttribute(bp,3));bg.setAttribute('uv',new T.Float32BufferAttribute(buv,2));bg.setIndex([0,2,1,1,2,3,4,6,5,5,6,7]);
 const beam=new T.Mesh(bg,glow('varying vec2 v;uniform float k;uniform vec3 c;void main(){gl_FragColor=vec4(c*k*smoothstep(1.,.35,abs(v.x))*(.3+.7*(v.y*.5+.5))*smoothstep(1.,.8,v.y),1.);}',bu));beam.frustumCulled=false;scene.add(beam);

 /* 바닥: 닿는 곳의 그늘, 안전선, 젖은 자리와 웅덩이, 비친 모습(거울 그림 한 장을 거칠기만큼 흐리게) */
 const U={tRefl:{value:null},uRes:{value:new T.Vector2(1,1)},uWet:{value:0},uRain:{value:0},uT:{value:0},uK:{value:0},uDesk:{value:new T.Vector4(0,99,1,1)}};
 const mat=new T.MeshStandardMaterial({color:0xffffff,map:floorT,roughness:1,metalness:0,envMapIntensity:small?.8:.35});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;uniform sampler2D tRefl;uniform vec2 uRes;uniform float uWet,uRain,uT,uK;uniform vec4 uDesk;float wetK,pudK;vec2 ripN;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
vec2 rip(vec2 p,float t){vec2 i=floor(p),f=fract(p)-.5;float h=h1(i),ph=fract(t*(.7+.5*h)+h*9.);vec2 d=f-(vec2(h1(i+3.1),h1(i+7.7))-.5)*.5;float l=length(d)+1e-4;return d/l*sin(42.*(l-ph*.42))*exp(-l*5.)*smoothstep(.42*ph+.05,.42*ph-.03,l)*(1.-ph);}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
{vec2 p=vW.xz;float sd=bx(p,vec2(${f(PX)},${f(PZ)}));
 float ao=(1.-.6*exp(-max(0.,sd)*3.))*(1.-.32*exp(-max(0.,bx(vec2(abs(p.x)-${f(TX+.85)},p.y),vec2(.9)))*2.4))*(1.-.55*exp(-max(0.,bx(p-uDesk.xy,uDesk.zw))*2.4));diffuseColor.rgb*=ao; // 받침·탑·책상이 닿는 곳
 float ln=smoothstep(.075,.05,abs(sd-1.05))*smoothstep(.25,.5,n2(p*6.)+.25*n2(p*31.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.37,.15),ln*.45); // 닳은 안전선
 float nz=n2(p*.8)*.55+n2(p*2.3)*.3+n2(p*7.)*.15;wetK=uWet*smoothstep(1.7,-.5,bx(p-vec2(0.,1.25),vec2(${f(hx+.5)},${f(hz+1.2)}))+(nz-.5)*2.6); // 구멍 아래, 들쭉날쭉한 둘레
 float low=n2(p*.6+3.7)*.62+n2(p*1.9+1.3)*.38;pudK=smoothstep(.035,-.035,low-wetK*.47)*step(.02,wetK); // 바닥의 낮은 곳에 고인다
 diffuseColor.rgb*=mix(1.,.52,wetK)*mix(1.,.55,pudK);ripN=vec2(0.);if(uRain>0.&&pudK>.01)ripN=(rip(p*1.7,uT)+rip(p*3.1+4.3,uT*1.13))*pudK*uRain;}`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(mix(.4+.22*n2(vW.xz*2.6),.14,wetK),.03,pudK);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
normal=normalize(normal+(viewMatrix*vec4(ripN.x,0.,ripN.y,0.)).xyz*.3);`)
   .replace('#include <opaque_fragment>',`if(uK>0.){float fr=.04+.96*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);vec2 uv=gl_FragCoord.xy/uRes;uv.x=1.-uv.x;uv+=ripN*.018;
 vec3 rf=texture2D(tRefl,uv,mix(mix(4.,1.5,wetK),0.,pudK)).rgb;outgoingLight+=rf*uK*fr*mix(mix(.4,.85,wetK),1.,pudK);}
#include <opaque_fragment>`)};
 const fg=new T.PlaneGeometry(RX*2,ZF-ZB);{const a=fg.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*RX*2/7,a.getY(i)*(ZF-ZB)/7)}
 const floor=new T.Mesh(fg,mat);floor.rotation.x=-Math.PI/2;floor.position.z=(ZF+ZB)/2;floor.receiveShadow=true;scene.add(floor);

 /* 거울 그림: 바닥 아래로 뒤집은 카메라로 반 크기에 한 번 더 그린다(three 의 Reflector 와 같은 셈). 휴대폰은 안 한다 */
 const rt=small?null:new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),vc=new T.PerspectiveCamera(),hide=[floor],sz=new T.Vector2(),cp=new T.Vector3(),lk=new T.Vector3(),rot=new T.Matrix4(),pl=new T.Plane(),cl=new T.Vector4(),q=new T.Vector4(),UP=new T.Vector3(0,1,0);let busy=false;
 if(rt){U.tRefl.value=rt.texture;U.uK.value=1;
  floor.onBeforeRender=(r,sc,camera)=>{const tg=r.getRenderTarget();if(busy||tg===rt)return;if(tg)sz.set(tg.width,tg.height);else r.getDrawingBufferSize(sz);U.uRes.value.copy(sz);const w=Math.max(2,sz.x>>1),h=Math.max(2,sz.y>>1);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
   cp.setFromMatrixPosition(camera.matrixWorld);if(cp.y<=.02)return;rot.extractRotation(camera.matrixWorld);lk.set(0,0,-1).applyMatrix4(rot).add(cp);vc.position.set(cp.x,-cp.y,cp.z);vc.up.set(0,1,0).applyMatrix4(rot);vc.up.y*=-1;vc.lookAt(lk.x,-lk.y,lk.z);vc.far=camera.far;vc.updateMatrixWorld();
   const m=vc.projectionMatrix.copy(camera.projectionMatrix).elements;m[8]*=-1;m[12]*=-1;pl.set(UP,0).applyMatrix4(vc.matrixWorldInverse);cl.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);
   q.set((Math.sign(cl.x)+m[8])/m[0],(Math.sign(cl.y)+m[9])/m[5],-1,(1+m[10])/m[14]);cl.multiplyScalar(2/cl.dot(q));m[2]=cl.x;m[6]=cl.y;m[10]=cl.z+1-.003;m[14]=cl.w; // 바닥 아래 것은 안 찍히게 가까운 면을 바닥에 맞춘다
   busy=true;const was=hide.map(o=>o.visible),au=r.shadowMap.autoUpdate;hide.forEach(o=>{o.visible=false});r.shadowMap.autoUpdate=false;r.setRenderTarget(rt);r.state.buffers.depth.setMask(true);if(!r.autoClear)r.clear();r.render(sc,vc);r.setRenderTarget(tg);r.shadowMap.autoUpdate=au;hide.forEach((o,i)=>{o.visible=was[i]});busy=false}}

 /* 비: 구멍 아래로만 떨어진다. 판·받침 위에 닿은 줄기는 거기서 멎는다 */
 const G=`const float HX=${f(hx)},HZ=${f(hz)},HW=${f(HW)},D2=${f(D/2)},PX=${f(PX)},PZ=${f(PZ)},RY=${f(RY)},FT=${f(FOOT)};float stopY(vec3 p,float top){return abs(p.x)<HW&&abs(p.z)<D2?top:abs(p.x)<PX&&abs(p.z)<PZ?(abs(p.x)<HW+.25&&abs(p.z)<D2+.25?FT:.3):0.;}`;
 const ru={t:{value:0},k:{value:0},top:{value:0},c:{value:new T.Color()},uP:{value:700}},NR=small?260:800,rg=new T.BufferGeometry(),rp=new Float32Array(NR*6),re=new Float32Array(NR*2);for(let i=0;i<NR;i++){const a=[R(),R(),R()];rp.set(a,i*6);rp.set(a,i*6+3);re[i*2+1]=1}
 rg.setAttribute('position',new T.BufferAttribute(rp,3));rg.setAttribute('e',new T.BufferAttribute(re,1));
 const rain=new T.LineSegments(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:ru,vertexShader:`attribute float e;uniform float t,top,k;varying float a;${G}
void main(){float sp=15.+6.*position.y,H=30.,q=fract(position.z+t*sp/H),y=H*(1.-q);vec3 p=vec3((position.x*2.-1.)*HX,y,(fract(position.y*7.31)*2.-1.)*HZ);float lo=max(0.,RY-y);p.z+=lo*${f(SLANT)};p.x-=lo*.015;
 a=step(fract(position.z*5.17+position.x*3.3),k)*step(stopY(p,top),y)*smoothstep(H,H-5.,y)*(.5+.5*position.y);p.y+=e*sp*.028;gl_Position=a>0.?projectionMatrix*modelViewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`,fragmentShader:'uniform vec3 c;varying float a;void main(){gl_FragColor=vec4(c*a,1.);}'}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
 const NS=small?40:110,sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array(NS*3).map(()=>R()),3));
 const splash=new T.Points(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:ru,vertexShader:`uniform float t,top,k,uP;varying float a;${G}
void main(){float r=1.7+position.z*1.3,s=t*r+position.z*17.,g=fract(s),n=floor(s);vec2 h=fract(position.xy+n*vec2(.371,.613));vec3 p=vec3((h.x*2.-1.)*HX,0.,(h.y*2.-1.)*HZ+RY*${f(SLANT)});float y0=stopY(p,top);p.y=y0+.03+g*(1.-g)*.45;
 a=step(fract(position.x*9.1+position.y*4.7),k)*(1.-g)*step(y0,FT+.5);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=a>0.?projectionMatrix*m:vec4(2.,2.,2.,1.);gl_PointSize=(.022+.05*g)*uP/-m.z;}`,fragmentShader:'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*a*1.6*smoothstep(1.,.2,d),1.);}'}));splash.frustumCulled=false;splash.visible=false;scene.add(splash);
 hide.push(rain,splash); // 거울 그림엔 빗줄기를 안 넣는다(가늘어서 흐려지면 얼룩만 남는다)

 return{floor,mat,sun,now,
  /* 거울 그림용 셰이더도 어두운 사이에 미리 */
  async prep(cam,slab){read();if(!rt)return;ren.setRenderTarget(rt);const p=[ren.compileAsync(scene,cam),ren.compileAsync(slab,cam,scene)];ren.setRenderTarget(null);await Promise.all(p)},
  /* 다른 판이 들어올 때: 그 판의 '바닥에 비친 모습' 셰이더를 지금부터 뒤에서 만들게 한다. 안 그러면 처음 비치는 2.7초쯤에 250ms 멈춘다 */
  warm(cam,slab){if(!rt)return;ren.setRenderTarget(rt);ren.compile(slab,cam,scene);ren.setRenderTarget(null)},
  /* 책상 자리(그늘) */
  desk(x,z,w,d){U.uDesk.value.set(x,z,w,d)},
  /* 매 프레임: t 시각, top 판 윗면 높이, lamp 전등 0~1, dim 빛기둥 세기, move 그림자를 새로 그릴지, uP 점 크기 */
  step(t,top,lamp,dim,move,uP){read();const d=now.day,r=now.rain,dl=ease((d-.03)/.3);
   c1.copy(MOON).lerp(now.sun,dl).lerp(GREY,r*.7);sun.color.copy(c1);sun.intensity=(.16+3.6*Math.pow(d,1.3))*(1-.82*r);if(move)sun.shadow.needsUpdate=true;
   c2.copy(now.sun).lerp(BLUE,ease(d*1.4)).lerp(GREY,r*.85).multiplyScalar(.04+1.9*d*(1-.55*r)).add(NIGHT);sky.material.color.copy(c2);
   bu.c.value.copy(c1);bu.k.value=(.045*d+dim*(.025+.16*d))*(1-.6*r)+(.012+.03*d)*r;spill.color.copy(c2).lerp(c1,.5);spill.intensity=(3+40*d)*(1-.6*r)/Math.max(.2,Math.max(spill.color.r,spill.color.g,spill.color.b));
   U.uWet.value=now.wet;U.uRain.value=calm?0:r;U.uT.value=t;ru.t.value=t;ru.k.value=r;ru.top.value=top;ru.uP.value=uP;ru.c.value.copy(c1).multiplyScalar(.1+.5*d).addScalar(.05+.1*lamp);rain.visible=splash.visible=r>0&&!calm}}}

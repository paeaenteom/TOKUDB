/* 하늘과 날씨. 방문자 기기의 시계만 본다(위치·바깥 날씨 서비스는 안 쓴다): 해·달 자리, 하늘빛, 별, 구름, 안개, 빛의 색과 세기, 비, 젖음, 웅덩이에 비칠 그림.
   빛 방향은 sun 한 값뿐이라 모래 그림자(sand.js)·물체 그림자(key)·알갱이가 늘 같은 쪽을 본다. 만든이 paeaenteom */
import * as T from 'three';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},D=Math.PI/180,LAT=35*D;
/* 해 방향(길이 1). 화면은 서쪽을 본다: 동쪽 = +z(보는 사람 뒤), 남쪽 = -x(왼쪽). 그래서 아침엔 판 앞이 밝고, 낮엔 왼쪽에서 비추고, 저녁엔 판 너머로 해가 진다. 위도 35도, 철마다 남중 높이가 다르다 */
export function sunAt(d){const h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600+d.getMilliseconds()/36e5,n=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5,
 dc=-23.44*D*Math.cos(2*Math.PI*(n+10)/365),H=(h-12)*15*D,cd=Math.cos(dc),sd=Math.sin(dc);
 return[sd*Math.cos(LAT)-cd*Math.cos(H)*Math.sin(LAT),Math.sin(LAT)*sd+Math.cos(LAT)*cd*Math.cos(H),-cd*Math.sin(H)]}
/* 가짜 날씨: 시각(ms)만으로 정해지는 구름 양 0~1. 몇 시간에 걸쳐 천천히 바뀌고, 많이 끼면 비가 된다 */
const hs=n=>{const s=Math.sin(n*127.1+.7)*43758.5453;return s-Math.floor(s)},vn=t=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return hs(i)*(1-u)+hs(i+1)*u};
export const cloudAt=ms=>{const h=ms/36e5;return clamp(vn(h/4.3)*.6+vn(h/1.3+40)*.3+vn(h*2.1+90)*.1,0,1)},rainOf=c=>ss(.65,.77,c);
/* 젖음과 고인 물: 비가 오면 차고, 그치면 천천히(낮엔 더 빨리) 마른다. 1분이면 다 젖고 20~40분에 마르며, 웅덩이는 한 시간 반 남는다 */
export const soak=(s,r,day,dt)=>{s.wet=clamp(s.wet+(r>.03?r*dt/60:-dt/(2400-1200*day)),0,1);s.pud=clamp(s.pud+(r>.03?r*dt/360:-dt/5400),0,1);return s};
/* 시각 ms 의 날씨: 여섯 시간 전부터 흘려보내 지금의 젖음을 얻는다(언제 들어와도, 오래 떠났다 와도 같은 답) */
export const weatherAt=ms=>{const s={wet:0,pud:0};for(let t=ms-216e5;t<ms;t+=3e4){const d=new Date(t);soak(s,rainOf(cloudAt(t)),ss(-6,8,Math.asin(sunAt(d)[1])/D),30)}s.cloud=cloudAt(ms);s.rain=rainOf(s.cloud);return s};
/* three 의 ACES 톤 매핑과 같은 곡선(안개 색을 하늘과 맞출 때 쓴다) */
const fit1=v=>(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081),aces=(o,c,ex)=>{const k=ex/.6,r=c.r*k,g=c.g*k,b=c.b*k,x=fit1(.59719*r+.35458*g+.04823*b),y=fit1(.076*r+.90834*g+.01566*b),z=fit1(.0284*r+.13383*g+.83777*b);
 return o.setRGB(clamp(1.60475*x-.53108*y-.07367*z,0,1),clamp(-.10208*x+1.10813*y-.00605*z,0,1),clamp(-.00327*x-.07276*y+1.07602*z,0,1))};
const FIX={clear:{cloud:.1,rain:0,wet:0,pud:0},cloud:{cloud:.58,rain:0,wet:0,pud:0},rain:{cloud:.92,rain:1,wet:1,pud:1},after:{cloud:.44,rain:0,wet:.8,pud:.9}}; // 시험용으로 고정할 때의 값(after = 비 갠 뒤)
/* 해 높이(도)마다의 빛깔: 밤 · 어스름 · 지평선 · 황금빛 · 낮 · 한낮. 어스름과 지평선은 [저녁, 새벽] */
const E=[-14,-5,0,7,22,55],C={
 zen:[[.004,.008,.022],[[.022,.034,.1],[.026,.04,.11]],[[.06,.1,.27],[.08,.13,.3]],[.1,.2,.48],[.085,.24,.64],[.07,.23,.7]],
 hor:[[.014,.022,.048],[[.17,.085,.09],[.15,.1,.16]],[[.78,.34,.13],[.7,.4,.4]],[.76,.55,.36],[.7,.68,.64],[.68,.7,.7]],
 key:[[1,.5,.2],[1,.5,.2],[[1,.48,.2],[1,.56,.4]],[1,.78,.55],[1,.92,.8],[1,.96,.9]],
 sky:[[.1,.16,.34],[.2,.22,.36],[.5,.45,.5],[.62,.7,.81],[.62,.72,.85],[.62,.74,.9]],
 gnd:[[.03,.035,.06],[.09,.07,.08],[.3,.2,.14],[.48,.32,.19],[.5,.36,.22],[.5,.36,.22]]},KI=[0,0,1.5,3.9,4.3,4.6];
const SKY=o=>`uniform vec3 uSun,uMoon,uZen,uHor,uGlow,uDisc,uCl,uCd;uniform float uStar,uCloud,uT,uMoonK,uDune;varying vec3 d;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<${o};i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}
void main(){vec3 n=normalize(d);float up=max(n.y,0.),sd=max(dot(n,uSun),0.),md=max(dot(n,uMoon),0.);
 vec3 c=mix(uHor,uZen,1.-exp(-up*6.))+uGlow*(pow(sd,5.)*.45*exp(-up*3.)+pow(sd,40.)*.5);
 if(uStar>.01&&n.y>0.){vec2 g=n.xz/(1.+n.y)*90.,ci=floor(g);float r=h1(ci);vec2 o=(vec2(h1(ci+3.1),h1(ci+7.7))-.5)*.7;   /* 별: 하늘을 칸으로 나눠 열 칸에 하나 */
  c+=mix(vec3(.75,.85,1.),vec3(1.,.9,.75),h1(ci+1.3))*step(.9,r)*(r-.88)*9.*smoothstep(.1,.02,length(fract(g)-.5-o))*(.6+.4*sin(uT*(1.5+r*3.)+r*90.))*uStar*smoothstep(0.,.25,n.y);}
 c+=uDisc*(smoothstep(.99988,.99995,sd)+pow(sd,2500.)*.12);
 c+=vec3(.8,.88,1.)*uMoonK*(smoothstep(.9998,.99987,md)*(1.25-.6*ns((n.xy-uMoon.xy)*170.)*ns((n.zy-uMoon.zy)*90.+3.))+pow(md,900.)*.1+pow(md,60.)*.03);
 float f=fb(n.xz/(up+.18)*1.25+uT*vec2(.006,.002)),lo=mix(.72,.2,uCloud),dn=smoothstep(lo,lo+.3,f)*smoothstep(0.,.1,n.y),th=smoothstep(lo+.1,lo+.5,f); /* 구름: 두꺼운 데는 밑이 어둡고, 해 쪽 가장자리는 물든다 */
 c=mix(c,mix(uCl,uCd,th*.8)+uGlow*pow(sd,6.)*(1.-th)*.9,dn*.94);
 c=mix(c,uHor,exp(-up*9.));   /* 지평선은 안개 색과 똑같이(땅 끝과 이어지게) */
 if(uDune>0.&&n.y<.07){vec2 a=normalize(n.xz);float r1=.016+.024*ns(a*5.)+.008*ns(a*17.+3.),r2=.007+.017*ns(a*8.+9.)+.005*ns(a*26.+1.);   /* 먼 모래 언덕의 능선 두 겹: 마루만 살짝 짙고 밑은 안개에 잠긴다 */
  c=mix(c,uHor*vec3(.9,.87,.83),smoothstep(r1+.003,r1,n.y)*smoothstep(r1-.035,r1,n.y)*.55*uDune);c=mix(c,uHor*vec3(.8,.76,.71),smoothstep(r2+.0025,r2,n.y)*smoothstep(r2-.03,r2,n.y)*.55*uDune);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function makeSky({ren,scene,small,calm,fix,box}){
 const sun=new T.Vector3(0,1,0),tru=new T.Vector3(),L=new T.Vector3(),tint=new T.Color(1,1,1),world={day:1,sun:new T.Color(1,1,1),rain:0,wet:0,cloud:0,puddle:0},v=new T.Vector3(),col=()=>new T.Color(),tmp=col();
 const key=new T.DirectionalLight(0xffffff,1),hemi=new T.HemisphereLight(0xffffff,0xffffff,.95),fog=new T.Fog(0,13,30);
 key.castShadow=true;key.shadow.mapSize.set(small?1024:2048,small?1024:2048);key.shadow.bias=-.0008;key.shadow.normalBias=.03;key.shadow.radius=2;scene.add(key,key.target,hemi);scene.fog=fog;
 const SU={uSun:{value:new T.Vector3(0,1,0)},uMoon:{value:new T.Vector3(0,-1,0)},uZen:{value:col()},uHor:{value:col()},uGlow:{value:col()},uDisc:{value:col()},uCl:{value:col()},uCd:{value:col()},uStar:{value:0},uCloud:{value:0},uT:{value:0},uMoonK:{value:0},uDune:{value:1}};
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:SU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY(small?3:5)}),dome=new T.Mesh(new T.SphereGeometry(70,32,16),mat);dome.frustumCulled=false;scene.add(dome);
 /* 모래·석판 셰이더가 같이 보는 값: 젖음, 물 높이, 비, 시간, 비친 그림 */
 const rt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType}),U={uWet:{value:0},uLvl:{value:0},uRain:{value:0},uTm:{value:0},uRef:{value:rt.texture},uRefM:{value:new T.Matrix4()},uRefK:{value:0},uSkyC:{value:col()},uDry:{value:new T.Vector4(0,0,1,0)},uPit:{value:1}};
 /* 빗줄기: 카메라 앞 상자를 맴도는 가는 띠. 세기만큼만 보인다 */
 const N=small?1800:5200,rs=new Float32Array(N*3).map(Math.random),rg=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));rg.instanceCount=N;rg.setAttribute('s',new T.InstancedBufferAttribute(rs,3));
 const RU={uT:U.uTm,uK:U.uRain,uPx:{value:.001},uCen:{value:new T.Vector3()},uC:{value:col()}},rain=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:RU,
  vertexShader:`attribute vec3 s;uniform float uT,uK,uPx;uniform vec3 uCen;varying vec2 v;varying float a;
  void main(){v=uv;vec3 B=vec3(18.,11.,18.);float sp=10.+s.z*5.;vec3 w=vec3(1.4,-sp,.5),p=s*B+w*uT;p.xz=mod(p.xz-uCen.xz+B.xz*.5,B.xz)-B.xz*.5+uCen.xz;p.y=mod(p.y,B.y)+.8;
   vec3 dr=normalize(w),sd=normalize(cross(dr,cameraPosition-p));float ds=length(cameraPosition-p),wd=max(.0035,ds*uPx*1.15);a=.0035/wd*smoothstep(.8,2.8,ds);
   gl_Position=fract(s.x*7.31+s.z*3.7)>uK?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p+dr*(uv.y-.5)*(.26+.22*s.x)+sd*(uv.x-.5)*wd,1.);}`,
  fragmentShader:`uniform vec3 uC;varying vec2 v;varying float a;void main(){gl_FragColor=vec4(uC,(1.-abs(v.x-.5)*2.)*smoothstep(0.,.35,v.y)*smoothstep(1.,.6,v.y)*a*.5);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));rain.frustumCulled=false;rain.renderOrder=6;
 /* 바닥에 튀는 물방울: 자리는 셰이더가 번갈아 고르고, 높이는 모래 높이 그림에서 읽는다 */
 const M=small?500:1500,sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array(M*3),3));sg.setAttribute('s',new T.BufferAttribute(new Float32Array(M*3).map(Math.random),3));
 const PU={uT:U.uTm,uK:U.uRain,uLvl:U.uLvl,uP:{value:700},uA:{value:null},uBed:{value:new T.Vector3(2,2,1)},uCen:RU.uCen,uC:RU.uC,uFl:{value:.5}},splash=new T.Points(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:PU,
  vertexShader:`attribute vec3 s;uniform float uT,uK,uP,uLvl;uniform sampler2D uA;uniform vec3 uBed,uCen;varying float ph;
  void main(){float t=uT/(.2+.1*s.z)+s.z*17.,cy=floor(t);ph=fract(t);vec2 r=fract(sin(vec2(dot(vec2(cy,s.x*91.7),vec2(12.9898,78.233)),dot(vec2(cy+5.,s.y*37.3),vec2(39.346,11.135))))*43758.5453);
   vec3 p;p.xz=uCen.xz+(r-.5)*24.;vec2 g=(p.xz/uBed.z+(uBed.xy-1.)*.5+.5)/uBed.xy;p.y=max(all(greaterThan(g,vec2(.004)))&&all(lessThan(g,vec2(.996)))?texture2D(uA,g).b:1.07,uLvl)+.012;
   vec4 q=viewMatrix*vec4(p,1.);gl_Position=fract(s.x*5.3+s.y*9.1)>uK?vec4(2.,2.,2.,1.):projectionMatrix*q;gl_PointSize=uP*(.035+.06*ph)/-q.z;}`,
  fragmentShader:`uniform vec3 uC;uniform float uFl;varying float ph;void main(){vec2 d=(gl_PointCoord-.5)*2.;d.y/=uFl;float r=length(d),a=(smoothstep(.25,0.,abs(r-.72))*.55+smoothstep(.4,0.,r)*max(0.,1.-ph*3.))*(1.-ph);if(a<.02)discard;gl_FragColor=vec4(uC*1.3,a*.7);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));splash.frustumCulled=false;splash.renderOrder=6;scene.add(rain,splash);
 /* 시계: 진짜 시각. 시험할 땐 t(시:분)·d(1월 1일부터 며칠)·x(빠르기)·w(날씨)로 고정한다 */
 let t0=performance.now(),base=0,rate=1,fw=null,st={wet:0,pud:0,cloud:0,rain:0},lastMs=NaN,first=true;
 const set=(f,keep)=>{if(keep){first=true;return}fw=FIX[f?.w]||null;rate=+f?.x||1;base=0;t0=performance.now();if(f?.t||f?.d){const d=new Date(),[h,m]=(f.t||'12:00').split(':').map(Number);if(f.d)d.setMonth(0,+f.d);d.setHours(h,m||0,0,0);base=d.getTime()}lastMs=NaN;first=true},
  clock=()=>base||rate!==1?new Date((base||Date.now()-(performance.now()-t0))+(performance.now()-t0)*rate):new Date();set(fix);
 const mixc=(o,A,i,t,am)=>{const a=A[i],b=A[i+1],p=Array.isArray(a[0])?a[am]:a,q=Array.isArray(b[0])?b[am]:b;return o.setRGB(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t)},
  zen=col(),hor=col(),kc=col(),gray=col(),hs0=col(),hg0=col(),raw=SU.uHor.value;
 /* 그림자 상자: 판·돌이 있는 자리(box)와 그 그림자가 드리우는 바닥을 지금 빛 쪽에서 본 크기에 꼭 맞춘다 */
 const fitShadow=()=>{const c=key.shadow.camera;key.target.position.set((box[0]+box[1])/2,(box[2]+box[3])/2,(box[4]+box[5])/2);key.position.copy(key.target.position).addScaledVector(sun,26);key.updateMatrixWorld();key.target.updateMatrixWorld();c.position.copy(key.position);c.lookAt(key.target.position);c.updateMatrixWorld();
  const m=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(let i=0;i<12;i++){v.set(box[i&1],box[2+(i>>1&1)],box[4+(i>>2&1)]);if(i>7){v.y=box[3];v.addScaledVector(sun,-(box[3]-box[2])/sun.y);v.x=clamp(v.x,box[0]-9,box[1]+9);v.z=clamp(v.z,box[4]-7,box[5]+9)}v.applyMatrix4(c.matrixWorldInverse);[v.x,v.y,-v.z].forEach((q,k)=>{m[k*2]=Math.min(m[k*2],q);m[k*2+1]=Math.max(m[k*2+1],q)})} // 뒤 넷 = 윗모서리의 그림자가 떨어지는 자리(보이는 데까지만)
  Object.assign(c,{left:m[0],right:m[1],bottom:m[2],top:m[3],near:Math.max(.5,m[4]-1),far:m[5]+1});c.updateProjectionMatrix()};
 /* 물에 비칠 그림을 찍는 카메라(물 높이에서 뒤집은 자리) */
 const rc=new T.PerspectiveCamera(),cp=new T.Vector3(),tg=new T.Vector3(),pl=new T.Plane(),cl=new T.Vector4(),q4=new T.Vector4(),sz=new T.Vector2(),rk=small?.34:.5;
 return{sun,world,tint,key,hemi,fog,dome,mat,U,rain,splash,set,get wet(){return st.wet},fogK:0,exposure:1.02,lum:1,
  /* 안개 색 맞추기: 화면에 바로 그릴 땐(screen) 톤 매핑을 미리 먹인 색, 그림에 그릴 땐(뒤에서 한꺼번에 톤 매핑) 날것 */
  haze(screen){if(screen)aces(fog.color,raw,this.exposure);else fog.color.copy(raw)},
  ground(tex,bed){PU.uA.value=tex;PU.uBed.value.set(bed.nx,bed.nz,bed.cell)},
  /* 매 프레임. 빛 방향이 눈에 띄게 달라졌으면 true (모래 그림자를 다시 그리라는 뜻) */
  update(cam,h){const d=clock(),ms=d.getTime(),[x,y,z]=sunAt(d),e=Math.asin(y)/D,am=z>0?1:0;tru.set(x,y,z);
   if(fw)st=fw;else{const g=(ms-lastMs)/1000;if(!(g>=0&&g<90))st=weatherAt(ms);else{soak(st,st.rain,world.day,g);st.cloud=cloudAt(ms);st.rain=rainOf(st.cloud)}}lastMs=ms;
   const day=ss(-6,8,e),ov=ss(.36,.82,st.cloud),useSun=e>-4;let i=0;while(i<E.length-2&&e>E[i+1])i++;const t=clamp((e-E[i])/(E[i+1]-E[i]),0,1);
   mixc(zen,C.zen,i,t,am);mixc(hor,C.hor,i,t,am);mixc(kc,C.key,i,t,am);mixc(hs0,C.sky,i,t,am);mixc(hg0,C.gnd,i,t,am);
   const sI=(KI[i]+(KI[i+1]-KI[i])*t)*ss(-3.5,1,e),mI=.8*ss(-4.5,-12,e),lum=.3*hs0.r+.55*hs0.g+.15*hs0.b;gray.setRGB(lum*.95,lum,lum*1.06);
   /* 흐리면 해가 가려지고 온 하늘이 잿빛으로 고르게 밝다 */
   key.color.copy(useSun?kc:kc.setRGB(.62,.75,1)).lerp(gray,ov*.5);key.intensity=useSun?sI*(1-.86*ov):mI*(1-.55*ov);
   hemi.color.copy(hs0).lerp(gray,ov*.7).multiplyScalar(1+.2*ov+.9*ov*(1-day));hemi.groundColor.copy(hg0).multiplyScalar(1-.3*ov);
   gray.multiplyScalar(.3+.7*day); // 밤 구름은 하늘빛을 가려 맑은 밤보다 밝지 않다(판을 비추는 빛은 위에서 이미 정했다)
   zen.lerp(gray,ov*ov*.8).multiplyScalar(1-.45*ov*st.rain);raw.copy(hor).lerp(gray,ov*.85).multiplyScalar(1-.3*ov*st.rain);fog.color.copy(raw);
   SU.uZen.value.copy(zen);SU.uSun.value.copy(tru);SU.uMoon.value.copy(tru).negate();SU.uGlow.value.copy(kc).multiplyScalar(useSun?ss(-6,2,e)*(1.15-.5*day)*(1-.7*ov):0);SU.uDisc.value.copy(kc).multiplyScalar(useSun?(5+22*ss(0,14,e))*(1-ov):0);
   SU.uMoonK.value=(1-day)*(1-.8*ov);SU.uStar.value=(1-ss(-9,-3,e))*(1-ov);SU.uCloud.value=ss(.2,.85,st.cloud);
   SU.uCl.value.copy(hs0).multiplyScalar(1.15).lerp(key.color,.35*day).multiplyScalar((.55+.6*day-.25*ov)*(.3+.7*day));SU.uCd.value.copy(gray).multiplyScalar(.5-.2*ov);
   if(!calm){SU.uT.value=performance.now()/1000;U.uTm.value=SU.uT.value%4096}
   /* 빛 방향: 해가 지면 달(해의 맞은편). 어스름엔 빛이 0 이 된 사이에 바꾼다. 너무 눕거나 곧추서지 않게 */
   L.copy(tru);if(!useSun)L.negate();const hz=Math.hypot(L.x,L.z);if(hz<.05)L.x+=.05;L.y=Math.max(L.y,.2*hz);L.normalize();
   let turned=false;if(first||sun.angleTo(L)>.0015){sun.copy(L);fitShadow();turned=true;first=false}
   /* 밖으로 알리는 값 */
   const li=key.intensity/4.1;tint.copy(key.color).multiplyScalar(li*.8).add(tmp.copy(hemi.color).multiplyScalar(.3));
   world.day=day;world.rain=st.rain;world.wet=st.wet;world.cloud=st.cloud;world.puddle=st.pud;world.sun.copy(tint);const mx=Math.max(tint.r,tint.g,tint.b,1);world.sun.multiplyScalar(1/mx);
   this.lum=li*.7+lum*.5;this.exposure=1.02+(.6+.35*ov)*(1-day)+.16*ov*day;this.fogK=clamp(.75*st.rain+.25*ov,0,1);
   U.uWet.value=st.wet;U.uLvl.value=st.pud>.004?.9+.175*ss(0,1,st.pud):0;U.uRain.value=calm?0:st.rain;U.uSkyC.value.copy(zen).lerp(raw,.5);
   RU.uC.value.copy(hemi.color).multiplyScalar(.9).add(tmp.copy(key.color).multiplyScalar(li*.25)).multiplyScalar(.4+.6*day);rain.visible=splash.visible=U.uRain.value>.01;
   if(rain.visible){v.set(0,0,-1).transformDirection(cam.matrixWorld);RU.uCen.value.copy(cam.position).addScaledVector(v.setY(0).normalize(),6.5);RU.uPx.value=2*Math.tan(cam.fov*D/2)/h;PU.uP.value=h/(2*Math.tan(cam.fov*D/2));PU.uFl.value=clamp(Math.abs(cam.getWorldDirection(v).y)+.12,.16,1)}
   return turned},
  /* 웅덩이에 비칠 그림: 물 높이에서 뒤집은 카메라로 작게 한 번 더 그린다. hide = 안 비칠 것(모래·알갱이·비) */
  mirror(scene,cam,hide){const Lv=U.uLvl.value,rk1=ss(.95,.975,Lv);if(!rk1){U.uRefK.value=0;return false} // 물이 거의 안 보이는 높이(먼 바닥에 점 몇 개)에선 안 찍고 하늘빛만 쓴다. 찍기 시작하면 서서히 섞는다
   ren.getDrawingBufferSize(sz);const w=Math.max(8,sz.x*rk|0),hh=Math.max(8,sz.y*rk|0);if(rt.width!==w||rt.height!==hh)rt.setSize(w,hh);
   cam.updateMatrixWorld();cp.setFromMatrixPosition(cam.matrixWorld);rc.position.set(cp.x,2*Lv-cp.y,cp.z);tg.set(0,0,-1).transformDirection(cam.matrixWorld).add(cp);tg.y=2*Lv-tg.y;rc.up.set(0,1,0).transformDirection(cam.matrixWorld);rc.up.y*=-1;rc.lookAt(tg);rc.updateMatrixWorld();
   rc.projectionMatrix.copy(cam.projectionMatrix);U.uRefM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
   /* 물 아래(묻힌 부분)는 안 비친다: 가까운 면을 물 높이로 기울여 잘라 낸다 */
   pl.set(v.set(0,1,0),-Lv).applyMatrix4(rc.matrixWorldInverse);cl.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const m=rc.projectionMatrix.elements;q4.set((Math.sign(cl.x)+m[8])/m[0],(Math.sign(cl.y)+m[9])/m[5],-1,(1+m[10])/m[14]);cl.multiplyScalar(2/cl.dot(q4));m[2]=cl.x;m[6]=cl.y;m[10]=cl.z+1-.003;m[14]=cl.w;rc.projectionMatrixInverse.copy(rc.projectionMatrix).invert();
   const was=hide.map(o=>o.visible),p0=dome.position.clone();hide.forEach(o=>{o.visible=false});dome.position.copy(rc.position);ren.setRenderTarget(rt);ren.render(scene,rc);ren.setRenderTarget(null);dome.position.copy(p0);hide.forEach((o,i)=>{o.visible=was[i]});U.uRefK.value=rk1;return true}}}

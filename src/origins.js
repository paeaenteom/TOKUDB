/* 시초의 판 여덟: 첫 석판의 빛이 모래에 길을 내며 달려가 깨운다. 그 뒤 고른 판의 시작 장면: 라이더는 여기, 나머지는 shards·plating·worlds·redorb·timely·night.js */
import * as T from 'three';
import {makeSlab} from './slab.js';import {ORIGINS,RIDER} from './specs.js';import {MILL} from './art.js';import {makeShards} from './shards.js';import {makePlating} from './plating.js';import {makeWorlds} from './worlds.js';import {makeRedOrb} from './redorb.js';import {makeTimely} from './timely.js';import {makeNight} from './night.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t<=0?0:t>=1?1:t*t*t*(t*(6*t-15)+10),R=Math.random;
export async function makeOrigins({scene,ren,shared,wide,small,calm,foot0,sky}){
 /* 쇠 판에 비칠 둘레: 하늘과 모래 */
 const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(20,24,12),sky.mat));const eg=new T.Mesh(new T.CircleGeometry(19,24),new T.MeshBasicMaterial({color:0x7a5230}));eg.rotation.x=-Math.PI/2;eg.position.y=-1.5;
 const el=new T.Mesh(new T.PlaneGeometry(9,5),new T.MeshBasicMaterial({color:new T.Color(6,4.4,2.8)}));el.position.set(-9,6,6);el.lookAt(0,0,0);es.add(eg,el);
 /* 지금 하늘·빛으로 굽는다. 하늘이 많이 달라지면 다시 굽고(air), 그 사이엔 밝기만 따라간다 */
 const pm=new T.PMREMGenerator(ren),shot=()=>{eg.material.color.setHex(0x7a5230).multiply(sky.tint);el.material.color.copy(sky.key.color).multiplyScalar(sky.key.intensity*1.45);el.position.copy(sky.sun).multiplyScalar(12.3);el.lookAt(0,0,0);return pm.fromScene(es,.03)};
 let ert=shot(),e0={l:sky.lum,d:sky.world.day,c:sky.world.cloud,s:sky.sun.clone()},ek=1,emats=null;const env=ert.texture;
 const at=wide?[[-8.15,3.4,.62],[-7,2,.46],[-5.6,.9,.3],[-4.05,.15,.16]].flatMap((p,i,a)=>i<3?[p]:[p,...a.slice().reverse().map(q=>[-q[0],q[1],-q[2]])])
  /* 좁은 화면: 앞줄 넷은 큰 판에서 3.2 앞(큰 판의 아랫글씨·바코드를 안 가린다), 나머지 넷은 큰 판 양옆에 둘씩 세로로(앞뒤 3.8 넘게 떨어져 서로 안 가린다) */
  :[[-2.65,3.2,.12],[-.9,3.2,.04],[-3.05,-.6,.1],[-3.05,-4.5,.1],[3.05,-4.5,-.1],[3.05,-.6,-.1],[.9,3.2,-.04],[2.65,3.2,-.12]];
 const list=await Promise.all(ORIGINS.map(async(sp,i)=>{const s=await makeSlab({...sp,W:wide?1.6:1.5,res:small?1000:1300},shared,env),[x,dz,yaw]=at[i],q=new T.Quaternion().setFromEuler(new T.Euler(-.07,yaw,0,'YXZ'));
  s.mesh.quaternion.copy(q);scene.add(s.mesh);const o={...s,sp,i,x,z:foot0.z+dz,yaw,n:new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)),r:new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),up:0,open:0,base:.92,col:new T.Color(sp.light)};
  o.place=()=>{const f=new T.Vector3(0,-o.H/2,0).applyQuaternion(q);o.mesh.position.set(o.x,o.base-o.H*1.1+o.H*1.1*o.up,o.z).sub(f);o.mesh.updateMatrixWorld()};o.place();
  /* 터진 뒤 앞에 남은 모래 높이를 재서, 맨 아랫줄 글자가 모래 위로 나오게 판을 앉힌다 */
  o.clear=bed=>{let m=0;for(const a of[-.4,-.2,0,.2,.4])for(const d of[.22,.4,.6])m+=bed.h(o.x+o.r.x*a*o.W+o.n.x*d,o.z+o.r.z*a*o.W+o.n.z*d)/15;o.base=clamp(m+.07-(sp.CH-868)*o.U,.72,.95);o.place()};return o}));
 /* 라이더 판의 풍차 */
 const ri=list.find(o=>o.sp.key==='rider'),U=ri.U,mill=new T.Group(),rad=MILL.r*U,iron=new T.MeshStandardMaterial({color:0x2b2724,metalness:.1,roughness:.85,envMap:env,alphaHash:true}),hubM=new T.MeshStandardMaterial({color:0x8a4038,metalness:.1,roughness:.8,envMap:env,alphaHash:true}),glass=new T.MeshStandardMaterial({color:0x7a3029,roughness:.85,metalness:0,envMap:env,alphaHash:true});
 for(let i=0;i<8;i++){const w=rad*.06,h=new T.Shape([[-w*.35,rad*.08],[w*.35,rad*.08],[w*1.3,rad*.97],[-w*1.3,rad*.97]].map(v=>new T.Vector2(...v))),m=new T.Mesh(new T.ExtrudeGeometry(h,{depth:.012,bevelEnabled:false}),iron);m.rotation.z=i*Math.PI/4;mill.add(m)} // 타이푼: 붉은 원판에 검은 살 여덟, 바깥으로 갈수록 넓다
 const hub=new T.Mesh(new T.SphereGeometry(rad*.1,16,10),hubM);hub.scale.z=.6;mill.add(hub);mill.position.set(MILL.x*U,(ri.sp.CH/2-MILL.y)*U,.022);
 const disc=new T.Mesh(new T.CircleGeometry(rad,40),glass);disc.position.copy(mill.position);disc.position.z=.014;
 const ring=new T.Mesh(new T.TorusGeometry(rad*1.09,rad*.1,10,48),iron);ring.position.copy(mill.position);
 const FL=new T.Color('#ff3a24'),blur=new T.Mesh(new T.CircleGeometry(rad,48),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0},c:{value:FL}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k;uniform vec3 c;void main(){float r=length(v);gl_FragColor=vec4(c*k*(.35+.65*smoothstep(.2,.95,r))*(.8+.2*sin(r*60.)),1.);}'}));
 blur.position.copy(mill.position);blur.position.z=.05;ri.mesh.add(disc,mill,ring,blur);let spin=0,ang=0;
 const by=k=>list.find(o=>o.sp.key===k),mods={sentai:makeShards(by('sentai'),{scene,small}),metal:makePlating(by('metal'),{ren,small}),red:makeWorlds(by('red'),{scene,small}),ultra:makeRedOrb(by('ultra'),{scene,ren,small}),marvel:makeTimely(by('marvel'),{scene,ren,small}),dc:makeNight(by('dc'),{scene,ren,small})};
 return{list,mill,ri,get spin(){return spin},
  air(s,idle,force){const w=s.world,k=clamp(s.lum/Math.max(e0.l,.02),.2,3);if(!emats||Math.abs(k-ek)>.01){ek=k;emats??=[];if(!emats.length)scene.traverse(m=>{for(const q of[m.material].flat())if(q?.envMap===ert.texture)emats.push(q)});for(const q of emats)q.envMapIntensity=k}
   if(force||idle&&(Math.abs(w.day-e0.d)>.12||Math.abs(w.cloud-e0.c)>.2||s.sun.angleTo(e0.s)>.3)){const n=shot();for(const q of emats){q.envMap=n.texture;q.envMapIntensity=1}ert.dispose();ert=n;ek=1;e0={l:s.lum,d:w.day,c:w.cloud,s:s.sun.clone()}}},
  warm(v){for(const m of Object.values(mods))m.warm(v)}, // 첫 화면 전에 셰이더를 미리 만들 때만 켠다
  /* 시작 장면은 판 key 와 같은 이름: (초, dt, fx) → 끝났으면 true */
  sentai:mods.sentai.play,metal:mods.metal.play,red:mods.red.play,ultra:mods.ultra.play,marvel:mods.marvel.play,dc:mods.dc.play,
  /* 모래 위 빛길 */
  paths(U_,main){list.forEach((o,i)=>{const sx=wide?[-2.96,-2.88,-2.6,-2.5,2.5,2.6,2.88,2.96][i]:[-1.4,-.5,-1.75,-1.95,1.95,1.75,.5,1.4][i];U_.uPa.value[i].set(sx,foot0.z+.12,o.x+o.n.x*.3,o.z+o.n.z*.3);U_.uPc.value[i].copy(o.col);main.zone.value[i].copy(o.col)})},
  /* 솟기: 모래가 부풀고 갈라지며 판 윗부분만 나온다 */
  rise(o,dt,{bed,grains,dust,rocks},to,T0){const p=o.up,v=dt/T0;o.t=(o.t||0)+v;const u=clamp(o.t,0,1);if(u<1)rocks.part(o,dt);o.up=to*(calm?1:ease(u));const mv=(o.up-p)*o.H*1.1;if(mv>0||u<1){o.place();const n=calm?0:(small?6:14);
    for(let k=0;k<n;k++){const a=(R()-.5)*o.W*1.05,d=(R()<.6?1:-1)*(R()*.18+.05)-(R()<.5?o.TH*.5:0),x=o.x+o.r.x*a+o.n.x*d,z=o.z+o.r.z*a+o.n.z*d;bed.add(x,z,mv*.55);
     if(u>.2&&k%2)grains.add(x,Math.max(bed.h(x,z),Math.min(o.up*o.H,o.H)*R()*.7+.9),z,o.n.x*(.2+R()*.5)+(R()-.5)*.3,R()*.7,o.n.z*(.2+R()*.5)+(R()-.5)*.3,0)}
    if(R()<.35)dust.add(o.x+(R()-.5)*o.W,1.1,o.z+o.n.z*.25,(R()-.5)*.6,.4,.4,1.1+R(),.13,1.7)}return u>=1},
  /* 돌아가기: 판이 도로 내려앉고 모래가 제자리로 흘러와 덮는다. k 0→1 */
  sink(o,k,dt,fx,S0){const{bed,grains,dust,flash}=fx;flash.intensity*=Math.exp(-dt*6);const s=o.at??={up:o.up,base:o.base,lit:o.lit.value,film:o.filmK.value,spin},e=ease(k),q=1-Math.exp(-dt*3.2);grains.vortex=null;
   o.up=s.up+(o.up0-s.up)*e;o.base=s.base+(.92-s.base)*e;o.place();o.lit.value=s.lit*(1-e);o.glow.value=1;o.filmK.value=s.film+(1-s.film)*ease(k*1.3-.3);if(o===ri)spin=s.spin*(1-e);mods[o.sp.key]?.sink(k,fx);
   const B=bed.S;if(k>=1)B.set(S0);else for(let i=0;i<B.length;i++)B[i]+=(S0[i]-B[i])*q;bed.dirty=true;fx.rocks.back(k>=1?1:q);
   if(k>.05&&k<.9){for(let i=0;i<(small?6:20);i++){const a=(R()-.5)*o.W*1.1,x=o.x+o.r.x*a+o.n.x*(.1+R()*.3),z=o.z+o.r.z*a+o.n.z*(.1+R()*.3);grains.add(x,bed.h(x,z)+.1+R()*.5,z,-o.n.x*R()*.6,-.3,-o.n.z*R()*.6,0)}if(R()<.3)dust.add(o.x+(R()-.5)*o.W,1.15,o.z+o.n.z*.3,(R()-.5)*.8,.25,.4,1.2+R(),.12,1.6)}
   if(k>=1){mods[o.sp.key]?.reset();o.at=null;o.open=0;o.boom=0;return true}},
  /* 껍질이 떨어지며 드러남(아직 시작 장면이 없는 판) */
  shed(o,dt,{grains}){if(o.open>=1)return;o.open=Math.min(1,o.open+dt/(calm?.01:2.2));o.up=o.up0+(1-o.up0)*ease(o.open);o.base=.92+.13*ease(o.open);o.place();o.filmK.value=1-o.open;o.lit.value=o.open*1.5;for(let k=0;k<(small?8:24);k++){const a=(R()-.5)*o.W,y=.95+R()*o.H*.55;grains.add(o.x+o.r.x*a+o.n.x*.06,y,o.z+o.r.z*a+o.n.z*.06,o.n.x*R()*.5,0,o.n.z*R()*.5,0)}},
  turn(dt){ang-=spin*dt;mill.rotation.z=ang;blur.material.uniforms.k.value=clamp((spin-9)/26,0,1)*.7*(ri.fade??1);glass.emissive.copy(FL).multiplyScalar(clamp(spin/30,0,1)*.9)},
  /* 가면라이더: 바람 → 소용돌이가 판을 파낸다 → 풍차가 최고 속도 → 모래가 날아간다. true = 끝 */
  rider(t,dt,{bed,grains,dust,rocks,flash,shake}){const o=ri,cx=o.x+o.n.x*.25,cz=o.z+o.n.z*.25,k=ease((t-1)/3.6),B=RIDER;
   if(t<B){const s=.4+k*3.1;grains.vortex={x:cx,z:cz,s,h:3.4};spin=ease((t-1.6)/3.4)*36;
    if(t>.8){bed.swirl(cx,cz,1.1+k*.95,clamp(dt*(1+k*7),0,.5),.68);
     for(let i=0,n=Math.round((small?900:3600)*dt*(.3+k));i<n;i++){const a=R()*6.283,r=.7+R()*1.5,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;grains.add(x,bed.h(x,z)+.02,z,-Math.sin(a)*s,.4,Math.cos(a)*s,0,2)}
     if(R()<.75){const a=R()*6.283,r=1+R()*.9;dust.add(cx+Math.cos(a)*r,1+R()*1.4,cz+Math.sin(a)*r,-Math.sin(a)*s*1.1,.5,Math.cos(a)*s*1.1,1+R()*1.2,.08+.06*k,1.2)}
     for(const{b}of rocks.list){const x=b.position.x-cx,z=b.position.z-cz,r=Math.hypot(x,z);if(r<2.1&&r>.3){b.wakeUp();b.velocity.x+=(-z/r*s*.6-b.velocity.x)*dt*3;b.velocity.z+=(x/r*s*.6-b.velocity.z)*dt*3}}}
    o.up=o.up0+(1-o.up0)*ease((t-1.8)/3.2);o.base=.92-.27*ease((t-1.8)/3.2);o.place();o.filmK.value=1-.6*k;o.lit.value=k*.75;shake(.002+k*.012);flash.intensity=0;return false}
   if(!o.boom){o.boom=1;grains.vortex=null;bed.blast(cx,cz,2.3,.55,.7);flash.color.copy(FL);
    for(let i=0,n=small?1200:3600;i<n;i++){const a=R()*6.283,r=R()*1.1,y=.8+R()*o.H*.95,v=2.5+R()*6.5,f=Math.max(.15,Math.abs(Math.cos(a)));grains.add(cx+o.r.x*Math.sin(a)*r+o.n.x*.12,y,cz+o.r.z*Math.sin(a)*r+o.n.z*.12,(o.r.x*Math.sin(a)+o.n.x*f)*v,1+R()*4,(o.r.z*Math.sin(a)+o.n.z*f)*v,0)}
    for(let i=0;i<(small?16:40);i++){const a=R()*6.283,v=2+R()*3.5;dust.add(cx+Math.cos(a)*.7,1+R()*1.8,cz+Math.sin(a)*.7,Math.cos(a)*v,.6,Math.sin(a)*v,1.8+R()*1.6,.16,1.5+R())}
    for(const{b}of rocks.list){const x=b.position.x-cx,z=b.position.z-cz,r=Math.hypot(x,z)||1;if(r<3.6){b.wakeUp();const v=4.5*(1-r/3.8);b.velocity.x+=x/r*v;b.velocity.z+=z/r*v;b.velocity.y+=v*.7}}}
   const u=t-B;o.up=1;o.place();o.filmK.value=.4*clamp(1-u*4,0,1);o.lit.value=.75+Math.min(.85,u*2.5);o.glow.value=1+.9*Math.exp(-u*1.6);flash.position.set(cx+o.n.x*.9,2.2,cz+o.n.z*.9);flash.intensity=34*Math.exp(-u*3.2);shake(.05*Math.exp(-u*3.5));spin=5+31*Math.exp(-u*.55);o.open=1;return u>2.2},
  done(){const o=ri;o.boom=1;o.up=1;o.open=1;o.base=.9;o.place();o.filmK.value=0;o.lit.value=1.6;spin=5}}}

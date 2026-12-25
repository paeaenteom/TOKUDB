/* 돌조각: cannon-es 강체. 서로·석판과는 엔진이 부딪히고, 모래와는 꼭짓점마다 '눌리면 밀어내고 긁히면 잡는' 힘으로 닿는다 */
import * as T from 'three';import * as C from 'cannon-es';import {rng} from './stone.js';
/* 풍화된 돌의 생김새: 덩어리진 몸통에 깨져 나간 평평한 면 몇 개. 방향 d(길이 1) → 반지름 배율 */
const h3=(x,y,z)=>{const t=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return t-Math.floor(t)},n3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=x-i,g=y-j,h=z-k,u=f*f*(3-2*f),v=g*g*(3-2*g),w=h*h*(3-2*h),L=(a,b,t)=>a+(b-a)*t;
 return L(L(L(h3(i,j,k),h3(i+1,j,k),u),L(h3(i,j+1,k),h3(i+1,j+1,k),u),v),L(L(h3(i,j,k+1),h3(i+1,j,k+1),u),L(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)};
/* 돌 재질: 얼룩·결·잔 요철은 돌에 붙은 좌표로, 먼지는 위를 보는 면에, 모래는 바닥 높이 그림(uA)을 읽어 닿는 자리에 */
const rockMat=U=>{const m=new T.MeshStandardMaterial({roughness:.95,vertexColors:true});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vWp,vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  uniform sampler2D uA;uniform vec3 uBed;uniform float uWet;varying vec3 vO,vWp,vWn;float rH;
  float r1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float r3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(r1(i),r1(i+vec3(1,0,0)),f.x),mix(r1(i+vec3(0,1,0)),r1(i+vec3(1,1,0)),f.x),f.y),mix(mix(r1(i+vec3(0,0,1)),r1(i+vec3(1,0,1)),f.x),mix(r1(i+vec3(0,1,1)),r1(i+1.),f.x),f.y),f.z);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
  {float fw=length(fwidth(vO)),a=r3(vO*11.),b=r3(vO*26.+7.),c=r3(vO*120.)*(1.-smoothstep(.002,.009,fw)),st=.5+.5*sin(dot(vO,vec3(.25,1.,.2))*52.+a*6.);
   vec3 k=diffuseColor.rgb*(.7+.55*a)*(.85+.3*b)*(.9+.2*st);k=mix(k,k*vec3(.5,.42,.38),smoothstep(.55,.8,b)*.55)*(.88+.24*c);   /* 어두운 얼룩 */
   vec3 sc=vec3(.6,.4,.22)*(.8+.4*c)*(1.-.5*uWet);k=mix(k,sc,smoothstep(.3,.95,vWn.y)*(.3+.7*a)*.7*(1.-.6*uWet));   /* 윗면에 앉은 모래 먼지 */
   vec2 g=(vWp.xz/uBed.z+(uBed.xy-1.)*.5+.5)/uBed.xy;float up=vWp.y-(all(greaterThan(g,vec2(.004)))&&all(lessThan(g,vec2(.996)))?texture2D(uA,g).b:1.07);
   k=mix(k,sc,(1.-smoothstep(0.,.025+.05*a,up))*.92);k*=.5+.5*smoothstep(-.02,.11,up);   /* 모래에 묻힌 아래쪽 + 닿는 자리의 그늘 */
   diffuseColor.rgb=k;rH=(b+r3(vO*61.)*.45+st*.15)*(1.-smoothstep(.0015,.006,fw));}`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(rH)*R1+dFdy(rH)*R2)*.02);}`)};return m};
export function makeRocks(count,bed,slab,area,U,ok=()=>true){
 const world=new C.World({gravity:new C.Vec3(0,-13,0)});world.allowSleep=true;world.defaultContactMaterial.friction=.55;world.defaultContactMaterial.restitution=.08;
 const r=rng(77),group=new T.Group(),list=[],mat=rockMat({uA:U.uSandH,uWet:U.uWet,uBed:U.uBed}),v=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3();
 for(let i=0;i<count;i++){const s=.05+Math.pow(r(),2.4)*.2,g=new T.IcosahedronGeometry(1,s>.11?6:3),p=g.attributes.position,k=[.7+r()*.6,.5+r()*.35,.7+r()*.6],o=r()*90,
   cut=Array.from({length:2+(r()*3|0)},()=>[v.set(r()-.5,r()*.9-.3,r()-.5).normalize().toArray(),.6+r()*.3]),tint=r()<.35?[.24,.22,.2]:[.38,.31,.25],tj=.8+r()*.4,col=new Float32Array(p.count*3),nor=g.attributes.normal,sum={};
  for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),l=(n3(x*1.4+o,y*1.4,z*1.4)-.5)*.5+(n3(x*3.1,y*3.1+o,z*3.1)-.5)*.2+(n3(x*7,y*7,z*7+o)-.5)*.07;let q=1+l,flat=0;
   for(const[n,c]of cut){const d=x*n[0]+y*n[1]+z*n[2];if(d>1e-3&&c/d<q){q=c/d;flat=1}} // 깨져 나간 면
   p.setXYZ(j,x*q*s*k[0],y*q*s*k[1],z*q*s*k[2]);const a=(flat?.95:.8+l*1.1)*tj;col.set([tint[0]*a,tint[1]*a,tint[2]*a],j*3)}
  /* 매끈한 법선: 같은 자리 꼭짓점끼리 면 법선을 모은다(깨진 면의 모서리는 면이 잘아 그대로 선다) */
  const id=j=>(p.getX(j)*1e3|0)+','+(p.getY(j)*1e3|0)+','+(p.getZ(j)*1e3|0);
  for(let j=0;j<p.count;j+=3){v.fromBufferAttribute(p,j);e1.fromBufferAttribute(p,j+1).sub(v);e2.fromBufferAttribute(p,j+2).sub(v);e1.cross(e2);for(let q=0;q<3;q++){const a=sum[id(j+q)]??=[0,0,0];a[0]+=e1.x;a[1]+=e1.y;a[2]+=e1.z}}
  for(let j=0;j<p.count;j++){const a=sum[id(j)];v.set(a[0],a[1],a[2]).normalize();nor.setXYZ(j,v.x,v.y,v.z)}g.setAttribute('color',new T.BufferAttribute(col,3));g.computeBoundingSphere();
  const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;group.add(m);
  let x,z,t=0;do{x=(r()-.5)*area[0];z=(r()-.5)*area[1]}while(!ok(x,z)&&++t<30);const b=new C.Body({mass:s*s*s*900,shape:new C.Box(new C.Vec3(s*k[0]*.75,s*k[1]*.75,s*k[2]*.75)),position:new C.Vec3(x,bed.h(x,z)+s*k[1]*.5,z),linearDamping:.05,angularDamping:.25,sleepSpeedLimit:.12,sleepTimeLimit:.4});
  b.quaternion.setFromEuler(r()*.6,r()*6,r()*.6);world.addBody(b);
  const c=[];for(const a of[-1,1])for(const d of[-1,1])for(const e of[-1,1])c.push(new C.Vec3(a*s*k[0]*.62,d*s*k[1]*.62,e*s*k[2]*.62));list.push({m,b,c,s})}
 const kin=new C.Body({type:C.Body.KINEMATIC,shape:new C.Box(new C.Vec3(slab.W/2-.04,slab.H/2-.04,slab.TH/2))});world.addBody(kin);
 const q=new C.Vec3(),rel=new C.Vec3(),vel=new C.Vec3(),F=new C.Vec3(),off=new T.Vector3();
 const contact=()=>{for(const{b,c}of list){if(b.sleepState===C.Body.SLEEPING)continue;const kn=b.mass*260,dn=b.mass*9;for(const pt of c){b.quaternion.vmult(pt,rel);b.position.vadd(rel,q);const d=bed.h(q.x,q.z)-q.y;if(d<=0)continue;
   b.angularVelocity.cross(rel,vel);vel.vadd(b.velocity,vel);const N=Math.max(0,Math.min(d,.12)*kn-vel.y*dn),t=Math.hypot(vel.x,vel.z),fr=t>1e-4?Math.min(N*.75,t*b.mass*14)/t:0;F.set(-vel.x*fr,N,-vel.z*fr);b.applyForce(F,rel)}}};
 let acc=0;
 let kept=null;const qa=new C.Quaternion();
 return{group,list,wet(w){mat.color.setScalar(1-.2*w);mat.roughness=.95-.45*w}, // 비에 젖은 돌
  /* 장면 전 자리를 적어 두고(keep), 돌아갈 때 모래와 함께 그 자리로 되돌린다(back, f 0~1 = 이번에 다가갈 몫) */
  keep(){kept=list.map(({b})=>[b.position.clone(),b.quaternion.clone()])},
  back(f){if(!kept)return;list.forEach(({b},i)=>{const[p,q]=kept[i];b.position.vadd(p.vsub(b.position).scale(f),b.position);b.quaternion.slerp(q,f,qa);b.quaternion.copy(qa);b.velocity.setZero();b.angularVelocity.setZero();if(f>=1)b.sleep();else b.wakeUp()})},
  /* 판 o 가 솟을 때 그 앞을 막은 돌은 부푸는 모래에 밀려 옆으로 굴러 나간다 */
  part(o,dt){for(const{b,s}of list){const x=b.position.x-o.x,z=b.position.z-o.z,a=x*o.r.x+z*o.r.z,d=x*o.n.x+z*o.n.z;if(Math.abs(a)<o.W/2+.05+s&&d>-.6&&d<3){b.wakeUp();const g=(a<0?-1:1)*1.5;b.velocity.x+=(o.r.x*g-b.velocity.x)*Math.min(1,dt*5);b.velocity.z+=(o.r.z*g-b.velocity.z)*Math.min(1,dt*5)}}},
  push(x,z,vx,vz,rad){for(const{b,s}of list){const d=Math.hypot(b.position.x-x,b.position.z-z);if(d<rad+s){b.wakeUp();const k=.55*(1-d/(rad+s)*.5);b.velocity.x+=(vx*k-b.velocity.x)*.5;b.velocity.z+=(vz*k-b.velocity.z)*.5;b.velocity.y+=.25*Math.hypot(vx,vz)*.2}}},
  wakeAll(){list.forEach(o=>o.b.wakeUp())},
  step(dt){const m=slab.mesh;m.updateMatrixWorld();off.set(0,0,-slab.TH/2).applyMatrix4(m.matrixWorld);
   const px=kin.position.x,py=kin.position.y,pz=kin.position.z;kin.position.set(off.x,off.y,off.z);kin.quaternion.set(m.quaternion.x,m.quaternion.y,m.quaternion.z,m.quaternion.w);kin.velocity.set((off.x-px)/dt,(off.y-py)/dt,(off.z-pz)/dt);kin.aabbNeedsUpdate=true;
   if(!this.init){kin.velocity.setZero();this.init=1}
   acc=Math.min(acc+dt,.05);while(acc>=1/120){const p=kin.position.clone();contact();world.step(1/120);kin.position.copy(p);acc-=1/120}
   for(const{m:o,b}of list){o.position.copy(b.position);o.quaternion.copy(b.quaternion)}}}}

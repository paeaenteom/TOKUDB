/* 슈퍼전대 시작 장면: 판이 다섯 조각으로 터져 날아갔다가 번호 순서로 꽂히고, 서로 끌려가 하나로 맞물린다 */
import * as T from 'three';import {rng,plainBack} from './stone.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t<=0?0:t>=1?1:t*t*t*(t*(6*t-15)+10),R=Math.random;
/* 가로 금 하나와 세로 금 셋으로 외곽선을 다섯으로 나눈다: 위 = 1번, 아래 네 기둥 = 왼쪽부터 2~5번(저마다 자기 마스크가 들어간다).
   이웃 조각은 같은 금을 나눠 쓴다. → {cells, rays}  cells 순서 = 번호 순서 */
export function splitFive(P,y=524,xs=[148,280,412],seed=5){
 const r=rng(seed),n=P.length,hit=(c,dx,dy)=>{let best=null;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],ex=q[0]-p[0],ey=q[1]-p[1],det=ex*dy-ey*dx;if(Math.abs(det)<1e-9)continue;const wx=p[0]-c[0],wy=p[1]-c[1],t=(ex*wy-ey*wx)/det,u=(dx*wy-dy*wx)/det;if(t>0&&u>=0&&u<1&&(!best||t>best.t))best={t,i,p:[c[0]+dx*t,c[1]+dy*t]}}return best};
 const N=xs.map(x=>[x,y+(r()-.5)*14]),L=hit(N[0],-1,0),E=hit(N[2],1,0),D=N.map(c=>hit(c,0,1));
 const jag=(a,b,m)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),o=[];for(let k=1;k<m;k++){const s=(k+(r()-.5)*.5)/m,w=(r()-.5)*26;o.push([a[0]+(b[0]-a[0])*s-(b[1]-a[1])/l*w,a[1]+(b[1]-a[1])*s+(b[0]-a[0])/l*w])}
  /* 큰 꺾임 사이에 잔 이빨을 둘씩 더 넣는다(깨진 돌의 금은 자로 그은 선이 아니다) */
  const q=[a,...o,b],f=[];for(let i=0;i<q.length-1;i++){const[x0,y0]=q[i],[x1,y1]=q[i+1],d=Math.hypot(x1-x0,y1-y0)||1;if(i)f.push(q[i]);for(const s of[.33,.67]){const w=(r()-.5)*.24*d;f.push([x0+(x1-x0)*s-(y1-y0)/d*w,y0+(y1-y0)*s+(x1-x0)/d*w])}}return f};
 const h=[jag(L.p,N[0],4),jag(N[0],N[1],3),jag(N[1],N[2],3),jag(N[2],E.p,4)],v=N.map((c,k)=>jag(c,D[k].p,8));
 const len=o=>o.reduce((s,p,i)=>i?s+Math.hypot(p[0]-o[i-1][0],p[1]-o[i-1][1]):0,0);
 const walk=(a,b,far)=>{const f=[],g=[];for(let i=(a.i+1)%n;;i=(i+1)%n){f.push(P[i]);if(i===b.i)break}for(let i=a.i;;i=(i-1+n)%n){g.push(P[i]);if(i===(b.i+1)%n)break}if(a.i===b.i)return[];return(len([a.p,...f,b.p])<len([a.p,...g,b.p]))!==!!far?f:g},rev=o=>o.slice().reverse();
 return{cells:[[L.p,...h[0],N[0],...h[1],N[1],...h[2],N[2],...h[3],E.p,...walk(E,L,1)],
   [N[0],...v[0],D[0].p,...walk(D[0],L),L.p,...h[0]],
   [N[0],...h[1],N[1],...v[1],D[1].p,...walk(D[1],D[0]),D[0].p,...rev(v[0])],
   [N[1],...h[2],N[2],...v[2],D[2].p,...walk(D[2],D[1]),D[1].p,...rev(v[1])],
   [N[2],...h[3],E.p,...walk(E,D[2]),D[2].p,...rev(v[2])]],
  rays:[[N[1],...v[1],D[1].p],[N[1],...rev(h[1]),N[0],...rev(h[0]),L.p],[N[0],...v[0],D[0].p],[N[2],...v[2],D[2].p],[N[1],...h[2],N[2],...h[3],E.p]]}}
export const areaOf=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2;

/* 1 아카 · 2 아오 · 3 키 · 4 모모 · 5 미도 */
export const COL=['#e5352b','#1e5fce','#f4c518','#e84b8a','#1fa85a'],G=13,BURST=.95,LAND=[1.9,2.3,2.7,3.1,3.5],PULL=4.15,HIT=5.3;
export function makeShards(o,{scene,small}){
 const {sp,U,TH,W,H}=o,cx=sp.CW/2,{cells,rays}=splitFive(o.P),group=new T.Group(),bev=1.6,loc=p=>[(p[0]-cx)*U,(sp.CH/2-p[1])*U];group.visible=false;scene.add(group);
 const list=cells.map((c,k)=>{const col=new T.Color(COL[k]),q=c.map(loc),m=q.reduce((s,p)=>[s[0]+p[0]/q.length,s[1]+p[1]/q.length],[0,0]),dep=TH-2*bev*U,geo=plainBack(new T.ExtrudeGeometry(new T.Shape(q.map(p=>new T.Vector2(...p))),{depth:dep,steps:4,bevelEnabled:true,bevelThickness:bev*U,bevelSize:bev*U,bevelOffset:-bev*U,bevelSegments:1,curveSegments:1}));
  /* 깨진 옆면: 두께 사이의 고리들을 들쭉날쭉 밀어 평평한 단면이 되지 않게 한다 */
  {const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=a=>{const t=Math.sin(Math.round(x*1e4)*.9173+Math.round(y*1e4)*.6317+Math.round(z*1e4)*.2119+a)*43758.5;return t-Math.floor(t)-.5};if(z>1e-4&&z<dep-1e-4)p.setXY(i,x+h(1)*.03,y+h(2)*.03)}geo.computeVertexNormals()}
  geo.translate(0,0,-TH+bev*U);{const p=geo.attributes.position,u=geo.attributes.uv,n=geo.attributes.normal;for(let i=0;i<p.count;i++)if(n.getZ(i)>.9)u.setXY(i,p.getX(i)/W+.5,p.getY(i)/H+.5);else if(n.getZ(i)<-.9)u.setXY(i,p.getX(i)/2.2,p.getY(i)/2.2);else u.setXY(i,(p.getX(i)+p.getY(i))/2.2,p.getZ(i)/2.2)}
  geo.translate(-m[0],-m[1],TH/2);const mats=[o.front,o.side].map(a=>{const b=a.clone();b.onBeforeCompile=a.onBeforeCompile;return b}),mesh=new T.Mesh(geo,mats);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
  let low=9;const p=geo.attributes.position;for(let i=0;i<p.count;i++)low=Math.min(low,p.getY(i));
  return{mesh,mats,col,home:new T.Vector3(m[0],m[1],-TH/2),low,on:0,p0:new T.Vector3(),q0:new T.Quaternion(),p1:new T.Vector3(),q1:new T.Quaternion(),ax:new T.Vector3(R()-.5,R()-.5,R()-.5).normalize(),w:(R()<.5?-1:1)*(4+R()*3)}});
 /* 금: 판 앞면에 겹친 빛나는 띠 */
 const crack=new T.Group();rays.forEach((r,k)=>{const L=r.map(loc),v=[],s=[],ix=[];L.forEach((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*.07,ny=(b[0]-a[0])/l*.07;v.push(p[0]+nx,p[1]+ny,.03,p[0]-nx,p[1]-ny,.03);s.push(1,i/(L.length-1),-1,i/(L.length-1));if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(s,2));g.setIndex(ix);
  crack.add(new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(COL[k])},k:{value:0},g:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;uniform float k,g;void main(){float a=abs(v.x);gl_FragColor=vec4((c*exp(-a*3.2)*1.6+vec3(1.)*smoothstep(.22,.04,a))*k*smoothstep(g,g-.12,v.y),1.);}'})))});o.mesh.add(crack);
 const seam=(k,g=1.2)=>{crack.visible=k>.01;for(const m of crack.children){m.material.uniforms.k.value=k;m.material.uniforms.g.value=g}};seam(0);
 const v=new T.Vector3(),q=new T.Quaternion(),tint=(s,k)=>{s.mats[0].emissive.copy(s.col).multiplyScalar(k*.07);s.mats[1].emissive.copy(s.col).multiplyScalar(k*.75)};
 const home=(s,p,r)=>{p.copy(s.home).applyMatrix4(o.mesh.matrixWorld);r.copy(o.mesh.quaternion)};
 const show=on=>{group.visible=on;o.mesh.visible=!on};
 let ev=0,back=null;
 return{warm:v=>{group.visible=v},reset(){ev=0;back=null;show(false);seam(0);o.wideF=1;o.far=0;for(const s of list){s.on=s.hit=0;tint(s,0)}},
  /* 도중에 돌아가기: 조각들이 판 자리로 모여든다 */
  sink(k){if(!group.visible)return seam(0);back??=list.map(s=>[s.mesh.position.clone(),s.mesh.quaternion.clone(),s.on]);const e=ease(k*1.5);o.far*=1-e;list.forEach((s,i)=>{home(s,v,q);s.mesh.position.lerpVectors(back[i][0],v,e);s.mesh.quaternion.slerpQuaternions(back[i][1],q,e);tint(s,back[i][2]*(1-e))});if(e>=1)show(false)},
  play(t,dt,{bed,grains,dust,rocks,flash,shake}){const n=o.n,r=o.r,bx=o.x+n.x*.15,bz=o.z+n.z*.15;let jolt=0;if(small)o.far=.5*ease((t-BURST)/.8)*(1-ease((t-PULL)/(HIT-PULL)*3.3-2.3)); // 좁은 화면: 조각이 흩어진 동안만 카메라가 물러나 다섯이 다 보인다
   
   const spray=(x,z,m,up,rad)=>{for(let i=0;i<m;i++){const a=R()*6.283,f=R();grains.add(x+Math.cos(a)*rad*f,bed.h(x,z)+.05,z+Math.sin(a)*rad*f,Math.cos(a)*(1+R()*2)*up*.45,(.5+R())*up,Math.sin(a)*(1+R()*2)*up*.45,0)}for(let i=0;i<m/70;i++){const a=R()*6.283;dust.add(x+Math.cos(a)*rad*.6,bed.h(x,z)+.15,z+Math.sin(a)*rad*.6,Math.cos(a)*up*.4,.5,Math.sin(a)*up*.4,1.1+R(),.13,1.3+R()*.6)}
    for(const{b}of rocks.list){const dx=b.position.x-x,dz=b.position.z-z,d=Math.hypot(dx,dz)||1;if(d<rad*2.4){b.wakeUp();const k=up*.7*(1-d/(rad*2.6));b.velocity.x+=dx/d*k;b.velocity.z+=dz/d*k;b.velocity.y+=k*.8}}};
   if(t<BURST){const k=clamp((t-.05)/(BURST-.05),0,1);o.wideF=1+k*2.4;seam(k*k*(.75+.25*Math.sin(t*70)),k*1.25);if(k>0&&R()<.7){const a=(R()-.5)*W;grains.add(o.x+r.x*a+n.x*.08,.95+R()*H*.55,o.z+r.z*a+n.z*.08,n.x*R(),0,n.z*R(),0)}shake(.018*k*k);o.filmK.value=1-.35*k;return false}
   if(ev===0){ev=1;seam(0);const gap=small?.5:1;list.forEach((s,k)=>{home(s,s.p0,s.q0);const side=(small?[0,-1.55,-1,1,1.55]:[0,-1.95,-1.13,1.13,1.95])[k],dep=[-.2,.1,.6,.6,.1][k]*gap;
      s.p1.set(o.x+r.x*side+n.x*dep,0,o.z+r.z*side+n.z*dep);s.p1.y=bed.h(s.p1.x,s.p1.z)-s.low*.62;q.setFromEuler(new T.Euler(-.16-R()*.14,o.yaw+side*-.12,-side*.1+(R()-.5)*.16,'YXZ'));s.q1.copy(q);s.F=LAND[k]-BURST});
     show(true);o.filmK.value=.25;bed.blast(bx,bz,1.35,.6,.84);spray(bx,bz,small?900:2600,4.6,.7);flash.color.set('#ffd9a0');flash.position.set(bx+n.x*.8,1.8,bz+n.z*.8);jolt=26}
   /* 날아오르고 떨어진다: 처음과 끝만 정하고 사이는 중력 */
   if(t<PULL)list.forEach((s,k)=>{const f=t-BURST;if(f<s.F){v.subVectors(s.p1,s.p0).divideScalar(s.F);s.mesh.position.copy(s.p0).addScaledVector(v,f);s.mesh.position.y+=G/2*f*(s.F-f);const a=ease(f/s.F);s.mesh.quaternion.slerpQuaternions(s.q0,s.q1,a).multiply(q.setFromAxisAngle(s.ax,s.w*(f-s.F)*Math.min(1,f*3)));}
     else{const u=f-s.F;if(!s.hit){s.hit=1;spray(s.p1.x,s.p1.z,small?260:750,3.1,.38);bed.blast(s.p1.x,s.p1.z,.5,.3,.7);flash.color.copy(s.col);flash.position.copy(s.p1).addScaledVector(n,.8);flash.position.y+=.7;jolt=15}
      s.on=clamp(u*7,0,1)*(1+1.6*Math.exp(-u*5));s.mesh.position.copy(s.p1);s.mesh.quaternion.copy(s.q1).multiply(q.setFromAxisAngle(v.set(1,0,0),.07*Math.exp(-u*7)*Math.sin(u*42)))}tint(s,s.on)}); // 꽂히면 파르르 떨린다
   else if(t<HIT){if(ev===1){ev=2;o.up=1;o.base=.88;o.place();list.forEach(s=>{s.p0.copy(s.p1);s.q0.copy(s.q1);home(s,s.p1,s.q1);spray(s.p0.x,s.p0.z,small?90:240,2,.3)})}
     const u=(t-PULL)/(HIT-PULL);list.forEach((s,k)=>{const lift=ease(u/.45),e=Math.pow(clamp((u-.3)/.7,0,1),3.2);s.mesh.position.lerpVectors(s.p0,s.p1,e);s.mesh.position.y+=lift*(1-e)*(.35+(k%2)*.12)+Math.sin(t*46+k)*.012*(1-e);s.mesh.position.addScaledVector(n,lift*(1-e)*.45);s.mesh.quaternion.slerpQuaternions(s.q0,s.q1,ease(u*1.02));s.on=1+u*1.2;tint(s,s.on);
       if(R()<.5)grains.add(s.mesh.position.x+(R()-.5)*.5,s.mesh.position.y+s.low*.7,s.mesh.position.z+(R()-.5)*.5,0,0,0,0)});shake(.004+u*u*.016);o.lit.value=0}
   else{const u=t-HIT;if(ev<3){ev=3;list.forEach(s=>{tint(s,0);s.on=0});show(false);o.up=1;o.open=1;o.filmK.value=0;bed.blast(bx,bz,2.1,.5,.84);o.clear(bed);spray(bx,bz,small?1100:3400,5.2,1);flash.color.set('#fff0cc');flash.position.set(bx+n.x,2.2,bz+n.z);jolt=36;
      for(const s of list){home(s,v,q);for(let i=0;i<(small?40:110);i++){const a=R()*6.283,p=2+R()*4;grains.add(v.x+n.x*.1,v.y,v.z+n.z*.1,(r.x*Math.cos(a)+n.x*.5)*p,Math.sin(a)*p+1.5,(r.z*Math.cos(a)+n.z*.5)*p,0)}}}
     seam(2.2*Math.exp(-u*1.5));o.lit.value=Math.min(1.6,u*2.2);o.glow.value=1+1.1*Math.exp(-u*1.6);o.wideF=1+2.4*(1-ease(u/1.4));shake(.07*Math.exp(-u*4))}
   if(jolt)flash.intensity=jolt;else flash.intensity*=Math.exp(-dt*5);if(t<PULL)shake(jolt?.03:0);
   if(t>HIT+2.4){seam(0);flash.intensity=0;return true}return false}}}

/* 시작 장면들이 같이 쓰는 빛 재질과 작은 도구 */
import * as T from 'three';
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t<=0?0:t>=1?1:t*t*t*(t*(6*t-15)+10),R=Math.random;
export const FLAT='varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
export const glow=(frag,uniforms,vert=FLAT)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms,vertexShader:vert,fragmentShader:frag});
/* 점 크기를 화면 높이에 맞춘다(uP) */
const sz=new T.Vector2();export const sized=(pts,ren,u)=>{pts.frustumCulled=false;pts.onBeforeRender=()=>{u.uP.value=(ren.getRenderTarget()??ren.getDrawingBufferSize(sz)).height};return pts};
/* 판 둘레 자리: 옆 s, 높이 y, 앞 d */
export const spot=o=>(s,y,d,t=new T.Vector3())=>t.set(o.x+o.r.x*s+o.n.x*d,y,o.z+o.r.z*s+o.n.z*d);
/* 도중에 돌아갈 때: 세기들을 지금 값에서 0 으로 */
export const fadeOut=us=>{const a=us.map(u=>u.value);return f=>us.forEach((u,i)=>{u.value=a[i]*f})};
export const burst=(o,{bed,grains,dust,rocks},x,z,n,v,rad,puff)=>{for(let i=0;i<n;i++){const a=R()*6.283,q=v*(.35+R());grains.add(x+Math.cos(a)*rad,bed.h(x,z)+.08,z+Math.sin(a)*rad,Math.cos(a)*q*.7,(.4+R())*v*.8,Math.sin(a)*q*.7,0)}for(let i=0;i<puff;i++){const a=R()*6.283;dust.add(x+Math.cos(a)*rad,1.1,z+Math.sin(a)*rad,Math.cos(a)*v*.55,.6,Math.sin(a)*v*.55,1.4+R(),.13,1.5)}
 for(const{b}of rocks.list){const X=b.position.x-x,Z=b.position.z-z,r=Math.hypot(X,Z)||1,w=rad*2.6+.8;if(r<w){b.wakeUp();const k=v*.8*(1-r/w);b.velocity.x+=X/r*k;b.velocity.z+=Z/r*k;b.velocity.y+=k*.8}}};

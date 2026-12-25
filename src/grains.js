/* 튀는 알갱이와 흙먼지. 알갱이는 하나씩 포물선으로 날아가 떨어진 자리에 자기 몫의 모래를 되돌려 놓는다 */
import * as T from 'three';
const G=13;
export function makeGrains(max,bed,sun,slab,tint=new T.Color(1,1,1)){
 const p=new Float32Array(max*3),v=new Float32Array(max*3),vol=new Float32Array(max),on=new Uint8Array(max),sz=new Float32Array(max),tone=new Float32Array(max);let n=0;
 const g=new T.BufferGeometry(),pa=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage),sa=new T.BufferAttribute(sz,1).setUsage(T.DynamicDrawUsage),ta=new T.BufferAttribute(tone,1).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',pa);g.setAttribute('size',sa);g.setAttribute('tone',ta);
 const uL={value:new T.Vector3()},m=new T.ShaderMaterial({uniforms:{uP:{value:1},uL,uC:{value:tint}},vertexShader:'attribute float size,tone;varying float vT;uniform float uP;void main(){vT=tone;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=max(1.6,size*uP/-q.z);}',
  fragmentShader:'varying float vT;uniform vec3 uL,uC;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d);if(r>.25)discard;float l=.45+.75*max(0.,dot(normalize(vec3(d.x,-d.y,sqrt(.25-r))),uL));gl_FragColor=vec4(mix(vec3(.36,.20,.09),vec3(.62,.41,.22),vT)*l*uC,1.);\n#include <colorspace_fragment>\n}'});
 const pts=new T.Points(g,m);pts.frustumCulled=false;pts.onBeforeRender=(r,s,c)=>{uL.value.copy(sun).transformDirection(c.matrixWorldInverse)};const w=new T.Vector3(),inv=new T.Matrix4(); // 알갱이도 모래와 같은 해를 본다
 let vor=null;const kill=i=>{n--;for(let k=0;k<3;k++){p[i*3+k]=p[n*3+k];v[i*3+k]=v[n*3+k]}vol[i]=vol[n];on[i]=on[n];sz[i]=sz[n];tone[i]=tone[n]};
 return{pts,get n(){return n},set vortex(v){vor=v}, // {x,z,s=도는 세기,h=기둥 높이}
  add(x,y,z,vx,vy,vz,q=0,mode=0){if(n>=max)return false;const i=n++;p.set([x,y,z],i*3);v.set([vx,vy,vz],i*3);vol[i]=q;on[i]=mode;sz[i]=.007+Math.random()*.012;tone[i]=Math.random();return true},
  step(dt){inv.copy(slab.mesh.matrixWorld).invert();const e=slab.mesh.matrixWorld.elements,ny=e[9],nyUp=e[5];
   for(let i=0;i<n;i++){const a=i*3;
    if(on[i]===2){ // 회오리에 실려 도는 중: 접선으로 끌리고, 도는 만큼만 안으로 당겨진다
     if(!vor){on[i]=0;continue}const x=p[a]-vor.x,z=p[a+2]-vor.z,r=Math.hypot(x,z)||.01,R=.7+tone[i]*1.1+Math.max(0,p[a+1]-1)*.28,vt=vor.s*(1.2+tone[i]),tx=-z/r,tz=x/r,k=1-Math.exp(-5*dt),vr=v[a]*x/r+v[a+2]*z/r;
     v[a]+=(tx*vt-v[a])*k-(vt*vt/r+(r-R)*14+vr*3)*x/r*dt;v[a+2]+=(tz*vt-v[a+2])*k-(vt*vt/r+(r-R)*14+vr*3)*z/r*dt;v[a+1]+=((.5+tone[i]*1.5)*vor.s*.4-v[a+1])*k*.5;
     p[a]+=v[a]*dt;p[a+1]+=v[a+1]*dt;p[a+2]+=v[a+2]*dt;const h=bed.h(p[a],p[a+2])+.01;if(p[a+1]<h)p[a+1]=h;if(p[a+1]>1+vor.h*(.5+tone[i]*.6))on[i]=0;continue}
    if(on[i]){ // 석판 위를 미끄러지는 중: 기울기 - 마찰
     w.set(p[a],p[a+1],p[a+2]).applyMatrix4(inv);const s=(v[a+1]*0+v[a]);const acc=G*(nyUp-.55*Math.max(0,ny));
     v[a]=Math.max(0,s+Math.max(0,acc)*dt*(.7+.6*tone[i]));w.y-=v[a]*dt;w.x+=(tone[i]-.5)*v[a]*dt*.12;w.z=.012;
     if(w.y<-slab.H/2||!slab.has(w.x,Math.max(w.y,-slab.H/2+.05))||nyUp>.93){const sp=v[a];w.applyMatrix4(slab.mesh.matrixWorld);p[a]=w.x;p[a+1]=w.y;p[a+2]=w.z;on[i]=0;v[a]=(Math.random()-.5)*.4;v[a+1]=-sp*nyUp*.6;v[a+2]=sp*ny*.6+Math.random()*.7}
     else{w.applyMatrix4(slab.mesh.matrixWorld);p[a]=w.x;p[a+1]=w.y;p[a+2]=w.z}continue}
    v[a+1]-=G*dt;const d=1-.9*dt;v[a]*=d;v[a+2]*=d;p[a]+=v[a]*dt;p[a+1]+=v[a+1]*dt;p[a+2]+=v[a+2]*dt;
    const h=bed.h(p[a],p[a+2]);
    if(p[a+1]<h){if(v[a+1]<-2.2&&Math.random()<.4){p[a+1]=h+.004;v[a+1]*=-.22;v[a]*=.55;v[a+2]*=.55}else{if(vol[i])bed.add(p[a],p[a+2],vol[i]);kill(i);i--}}}
   g.setDrawRange(0,n);for(const t of[pa,sa,ta]){t.clearUpdateRanges();t.addUpdateRange(0,n*t.itemSize);t.needsUpdate=true}}}}
export function makeDust(max,tint=new T.Color(1,1,1)){
 const p=new Float32Array(max*3),a=new Float32Array(max*2),v=[],g=new T.BufferGeometry();let k=0;for(let i=0;i<max;i++)v.push({t:9,l:1,x:0,y:0,z:0,s:1,o:0});
 const pa=new T.BufferAttribute(p,3),aa=new T.BufferAttribute(a,2);g.setAttribute('position',pa);g.setAttribute('a',aa);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uP:{value:1},uC:{value:tint}},vertexShader:'attribute vec2 a;varying float o;varying float s;uniform float uP;void main(){o=a.y;s=position.x*3.+position.z;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(420.,a.x*uP/-q.z);}',
  fragmentShader:'varying float o;varying float s;uniform vec3 uC;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;float w=n(gl_PointCoord*4.+floor(s))*.6+n(gl_PointCoord*9.)*.4;float al=smoothstep(1.,.1,r)*w*o;if(al<.004)discard;gl_FragColor=vec4(vec3(.60,.42,.25)*uC,al);\n#include <colorspace_fragment>\n}'});
 const pts=new T.Points(g,m);pts.frustumCulled=false;pts.renderOrder=5;
 return{pts,wet:0,add(x,y,z,vx,vy,vz,s=1,o=.16,l=1.6){const i=k++%max;o*=1-.85*this.wet;v[i]={t:0,l,x:vx,y:vy,z:vz,s,o}; // 젖은 모래는 먼지가 덜 난다
  p.set([x,y,z],i*3)},
  step(dt){for(let i=0;i<max;i++){const q=v[i];if(q.t>=q.l){a[i*2+1]=0;continue}q.t+=dt;const f=q.t/q.l,d=1-1.6*dt;q.x*=d;q.y*=d;q.z*=d;p[i*3]+=q.x*dt;p[i*3+1]+=q.y*dt;p[i*3+2]+=q.z*dt;a[i*2]=q.s*(.5+f*1.2);a[i*2+1]=q.o*Math.min(1,f*6)*(1-f)}pa.needsUpdate=aa.needsUpdate=true}}}

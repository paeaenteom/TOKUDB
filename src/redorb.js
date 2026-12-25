/* 울트라맨 시작 장면(1966년 1화의 흐름): 푸른 구체를 쫓던 붉은 구체가 떨어져 모래를 유리로 녹이고, 그 안에서 번쩍 하며 판이 앞으로 커져 온다 */
import * as T from 'three';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t<=0?0:t>=1?1:t*t*t*(t*(6*t-15)+10),R=Math.random;
export const FALL=2.15,BEAM=4.2,END=7.9,N=70;
export function makeRedOrb(o,{scene,ren,small}){
 const {W,H,U,sp}=o,V='varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',sz=new T.Vector2();
 const glowMat=(vs,fs,u)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:u,vertexShader:vs,fragmentShader:fs});
 /* 꼬리를 끄는 빛: 지나온 자리 N 개를 점으로 */
 const comet=c=>{const p=new Float32Array(N*3),i=new Float32Array(N).map((_,k)=>k/N),g=new T.BufferGeometry(),pa=new T.BufferAttribute(p,3);g.setAttribute('position',pa);g.setAttribute('i',new T.BufferAttribute(i,1));
  const u={c:{value:new T.Color(c)},k:{value:1},uP:{value:700}},m=new T.Points(g,glowMat('attribute float i;uniform float uP;varying float j;void main(){j=i;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=(i<.001?1.5:.75*(1.-i))*uP*projectionMatrix[1][1]*.5/-m.z;}','varying float j;uniform vec3 c;uniform float k;void main(){float r=length(gl_PointCoord-.5)*2.;float a=j<.001?exp(-r*5.)*2.4+smoothstep(.36,.26,r)*3.:exp(-r*3.5)*.3*(1.-j);gl_FragColor=vec4((c*a+vec3(1.)*(j<.001?smoothstep(.3,.1,r)*2.:0.))*k*step(r,1.),1.);}',u));
  m.frustumCulled=false;m.onBeforeRender=()=>{u.uP.value=(ren.getRenderTarget()??ren.getDrawingBufferSize(sz)).height};scene.add(m);
  return{m,u,start(x,y,z){for(let k=0;k<N;k++)p.set([x,y,z],k*3)},to(x,y,z){p.copyWithin(3,0,(N-1)*3);p.set([x,y,z],0);pa.needsUpdate=true}}};
 const blue=comet('#3f8dff'),red=comet('#ff2a1a');
 const orbU={k:{value:0},t:{value:0}},orb=new T.Mesh(new T.SphereGeometry(1,40,28),glowMat('varying vec3 n,e,q;void main(){q=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}','varying vec3 n,e,q;uniform float k,t;void main(){float f=1.-abs(dot(normalize(n),e)),w=.8+.2*sin(q.y*9.+t*5.+sin(q.x*7.+t*3.)*2.);gl_FragColor=vec4((vec3(1.,.07,.03)*(.22+1.3*pow(f,1.8))*w+vec3(1.,.55,.4)*pow(f,7.)*1.5)*k,1.);}',orbU));scene.add(orb);
 /* 커질 때 뒤에서 도는 붉은 빛살 */
 const rayU={k:{value:0},t:{value:0}},rays=new T.Mesh(new T.PlaneGeometry(13,13),glowMat(V,'varying vec2 v;uniform float k,t;void main(){float r=length(v),a=atan(v.y,v.x)+r*1.6-t*1.4,s=.5+.5*sin(a*9.)*sin(a*5.+1.7+t),w=smoothstep(1.,.1,r);gl_FragColor=vec4((vec3(1.,.06,.03)*(.3+s)+vec3(1.,.7,.45)*exp(-r*7.))*w*k,1.);}',rayU));scene.add(rays);
 const timU={k:{value:0},c:{value:new T.Color('#4fd8ff')}},tim=new T.Mesh(new T.PlaneGeometry(190*U,190*U),glowMat(V,'varying vec2 v;uniform float k;uniform vec3 c;void main(){float r=length(v);gl_FragColor=vec4((c*(exp(-r*5.5)*1.3+smoothstep(.25,.18,r)*.8)+vec3(1.)*exp(-r*16.))*k*smoothstep(1.,.6,r),1.);}',timU));tim.position.set(0,(sp.CH/2-610)*U,.05);o.mesh.add(tim);
 const parts=[blue.m,red.m,orb,rays,tim],show=v=>{for(const m of parts)m.visible=v};show(false);let ev=0,at=null;const c=new T.Vector3(),a=new T.Vector3(),P=(s,y,d,t=a)=>t.set(o.x+o.r.x*s+o.n.x*d,y,o.z+o.r.z*s+o.n.z*d);
 const bez=(A,B,C,t)=>A.map((q,i)=>(1-t)*(1-t)*q+2*t*(1-t)*B[i]+t*t*C[i]),X=small?.5:1;
 return{warm:show,reset(){ev=0;at=null;show(false);o.wideF=1;o.mesh.scale.setScalar(1);o.mesh.visible=true},
  sink(k,{post,sandU}){at??={s:o.mesh.scale.x,d:post.dim.value,r:sandU.uMl.value.z,h:sandU.uMh.value,k:[blue.u,red.u,orbU,rayU,timU].map(u=>u.k.value)};const f=1-ease(k*1.6);o.mesh.visible=true;o.mesh.scale.setScalar(1+(at.s-1)*f);post.dim.value=at.d*f;sandU.uMl.value.z=at.r*(1-ease(k*1.1));sandU.uMh.value=at.h*f;[blue.u,red.u,orbU,rayU,timU].forEach((u,i)=>{u.k.value=at.k[i]*f});if(k>=1)sandU.uMl.value.z=0},
  play(t,dt,fx){if(t<0)return false;const{bed,grains,dust,rocks,flash,shake,post,sandU}=fx,M=sandU.uMl.value;c.set(o.x+o.n.x*.12,1.35,o.z+o.n.z*.12);
   if(ev===0){ev=1;show(true);for(const u of[blue.u,red.u])u.k.value=0;orbU.k.value=rayU.k.value=timU.k.value=0;timU.c.value.set('#4fd8ff');M.set(c.x,c.z,0,0);P(9*X,6.4,-9);blue.start(a.x,a.y,a.z);red.start(a.x,a.y,a.z)}
   if(t<FALL){post.dim.value=ease(t/.7)*.62;o.wideF=1+3*ease(t/.7);
    const u=clamp((t-.25)/1.25,0,1);if(u>0&&u<1){const p=bez([9*X,6.4,-9],[0,5.4,-10],[-11*X,1.2,-15],u);P(...p);blue.to(a.x,a.y,a.z);blue.u.k.value=1}else blue.u.k.value*=Math.exp(-dt*5);
    const w=clamp((t-.75)/(FALL-.75),0,1),q=w*w*(1.6-.6*w);if(w>0){const p=bez([9*X,6.4,-9],[-7.5*X,8,-7],[0,1.35,.12],q);P(...p);red.to(a.x,a.y,a.z);red.u.k.value=1.15;flash.color.set('#ff3a22');flash.position.copy(a);flash.position.y+=.3;flash.intensity=30*w*w}shake(.012*w*w);return false}
   const u=t-FALL;red.u.k.value*=Math.exp(-dt*7);blue.u.k.value*=Math.exp(-dt*5);
   if(ev===1){ev=2;o.mesh.visible=false;bed.blast(c.x,c.z,2.2,.55,.8);for(let i=0,n=small?900:3000;i<n;i++){const b=R()*6.283,v=2+R()*4.5;grains.add(c.x+Math.cos(b)*.6,bed.h(c.x,c.z)+.15,c.z+Math.sin(b)*.6,Math.cos(b)*v,1.5+R()*4.5,Math.sin(b)*v,0)}for(let i=0;i<(small?14:34);i++){const b=R()*6.283;dust.add(c.x+Math.cos(b)*.8,1.1,c.z+Math.sin(b)*.8,Math.cos(b)*2.4,.7,Math.sin(b)*2.4,1.6+R(),.13,1.6)}
    for(const{b}of rocks.list){const x=b.position.x-c.x,z=b.position.z-c.z,r=Math.hypot(x,z)||1;if(r<3.6){b.wakeUp();const v=4.8*(1-r/3.8);b.velocity.x+=x/r*v;b.velocity.z+=z/r*v;b.velocity.y+=v*.7}}}
   const cool=t-FALL;M.z=2.35*(small?.8:1)*(1-Math.exp(-u*2.2));sandU.uMh.value=1.25*Math.exp(-Math.max(0,cool-.5)*.62);orbU.t.value=rayU.t.value=t;
   if(t<BEAM){const e=1-Math.exp(-u*7),s=1.18*e*(1+.025*Math.sin(t*9));orb.position.copy(c);orb.scale.setScalar(Math.max(.01,s));orbU.k.value=1.1+2.2*Math.exp(-u*4)+1.5*Math.pow(clamp((t-BEAM+.7)/.7,0,1),2);flash.position.set(c.x+o.n.x*1.6,2,c.z+o.n.z*1.6);flash.intensity=16+70*Math.exp(-u*5);shake(.07*Math.exp(-u*4)+.012*clamp(t-BEAM+.8,0,1));return false}
   /* 베타 캡슐의 번쩍임 → 판이 멀리서 앞으로 커져 온다 */
   const g=t-BEAM;if(ev===2){ev=3;o.mesh.visible=true;o.up=1;o.open=1;o.filmK.value=0;o.clear(bed);for(let i=0,n=small?300:900;i<n;i++){const b=R()*6.283,v=2+R()*3;grains.add(c.x+Math.cos(b)*.7,1.1,c.z+Math.sin(b)*.7,Math.cos(b)*v,1+R()*3,Math.sin(b)*v,0)}}
   const x=clamp(g/.95,0,1),grow=1-Math.pow(1-x,3.2)*(1+.0*x)+.16*Math.sin(x*Math.PI)*x;o.mesh.scale.setScalar(Math.max(.03,grow));o.place();const m=o.mesh.position,e=ease(x);m.lerp(c,1-e);m.addScaledVector(o.n,.9*Math.sin(x*Math.PI)*x);
   orb.scale.setScalar(1.18+g*3.2);orbU.k.value=2.4*Math.exp(-g*3.4);rays.position.set(c.x-o.n.x*.75,2,c.z-o.n.z*.75);rays.quaternion.copy(o.mesh.quaternion);rayU.k.value=1.7*ease(g/.12)*Math.exp(-Math.max(0,g-.7)*1.5);
   flash.color.set(g<.16?'#ffffff':'#ffb9a0');flash.position.set(c.x+o.n.x*1.5,2.2,c.z+o.n.z*1.5);flash.intensity=90*Math.exp(-g*3.6);shake(.06*Math.exp(-g*3.5));post.dim.value=.62*(1-ease((g-.6)/1.8));o.wideF=4-3*ease((g-.8)/1.5);
   o.lit.value=Math.min(1.6,g*1.5);o.glow.value=1+Math.exp(-g*1.4);const h=g-1.25;timU.k.value=h<0?0:(.55+.9*Math.exp(-h*2.2))*(1-Math.exp(-h*18));
   if(t>END){flash.intensity=0;for(const m of[blue.m,red.m,orb,rays])m.visible=false;rayU.k.value=orbU.k.value=0;post.dim.value=0;o.wideF=1;o.mesh.scale.setScalar(1);o.place();return true}return false}}}

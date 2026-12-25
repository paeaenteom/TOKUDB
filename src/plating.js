/* 메탈히어로 시작 장면: 갸반의 蒸着. 0.05초 만에 끝난 것을 되감아, 입자가 뿜어 붙는 과정을 천천히 다시 보여 준다(원작 내레이션 그대로의 순서) */
import * as T from 'three';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t<=0?0:t>=1?1:t*t*t*(t*(6*t-15)+10),R=Math.random;
export const FLASH=.8,REW=1.95,SLOW=2.9,EYE=6.5,END=8.4;
export function makePlating(o,{ren,small}){
 const {W,H,U,sp}=o,n=small?6000:18000,to=new Float32Array(n*3),sd=new Float32Array(n*3);for(let i=0;i<n;i++){to.set([(R()-.5)*W,(R()-.5)*H,.02],i*3);sd.set([R(),R(),R()],i*3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(to,3));g.setAttribute('s',new T.BufferAttribute(sd,3));
 const P={uT:{value:-1},uH:{value:H},uP:{value:1}},sz=new T.Vector2();
 /* 입자: 하늘 기둥을 타고 내려와 판 앞에서 휘어 붙는다. 붙는 때 = 은빛 선이 그 높이를 지나는 때 */
 const pts=new T.Points(g,new T.ShaderMaterial({uniforms:P,transparent:true,vertexShader:`attribute vec3 s;uniform float uT,uH,uP;varying float k;void main(){float at=.5-position.y/uH+(s.x-.5)*.1,q=1.-(at-uT)/(.22+s.y*.16);k=q;
   float a=s.z*6.283+q*6.,w=.35+s.y*.55;vec3 A=vec3(cos(a)*w,uH*.5+3.2,.6+sin(a)*w),B=vec3(position.x*2.2+cos(a)*.35,position.y+1.3,1.+s.x*.7);float e=clamp(q,0.,1.);
   vec3 p=mix(mix(A,B,e),mix(B,position,e),e);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=q>0.&&q<1.?projectionMatrix*m:vec4(2.,2.,2.,1.);gl_PointSize=max(1.5,(.004+.009*s.y*s.y)*uP*projectionMatrix[1][1]/-m.z);}`,
  fragmentShader:'varying float k;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(mix(vec3(1.3,1.5,1.8),vec3(3.2,3.4,3.8),smoothstep(.6,1.,k)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
 o.mesh.add(pts);pts.frustumCulled=false;pts.onBeforeRender=()=>{P.uP.value=(ren.getRenderTarget()??ren.getDrawingBufferSize(sz)).height??sz.y};
 const add=(geo,frag,u)=>{const m=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k;void main(){'+frag+'}'}));o.mesh.add(m);return m};
 const beam=add(new T.PlaneGeometry(1.5,7),'float x=abs(v.x-.5)*2.;gl_FragColor=vec4(vec3(.7,.85,1.)*k*(exp(-x*5.)*.5+exp(-x*26.)*1.6)*smoothstep(0.,.25,v.y)*(1.-x),1.);',{k:{value:0}});beam.position.set(0,H/2+1.6,.35);
 /* 눈: 검은 눈띠를 따라 번지는 빛 */
 const eye=add(new T.PlaneGeometry(330*U,120*U),'vec2 p=(v-.5)*2.;gl_FragColor=vec4(vec3(1.,.16,.1)*k*exp(-abs(p.x)*2.6)*(exp(-abs(p.y)*22.)*2.6+exp(-abs(p.y)*6.)*.35)*(1.-abs(p.x))*(1.-abs(p.y)),1.);',{k:{value:0}});eye.position.set(0,(sp.CH/2-378)*U,.05);
 const parts=[pts,beam,eye],show=v=>{for(const m of parts)m.visible=v};show(false);let ev=0,S=null,at=null;
 const pose=(e,b=.92-.04*e)=>{o.up=o.up0+(1-o.up0)*e;o.base=b;o.place()};
 const spray=({grains,dust,bed},m,v)=>{for(let i=0;i<m;i++){const a=R()*6.283,x=o.x+Math.cos(a)*.75,z=o.z+Math.sin(a)*.4;grains.add(x,bed.h(x,z)+.05,z,Math.cos(a)*v*(.4+R()),(.4+R())*v,Math.sin(a)*v*(.4+R()),0)}for(let i=0;i<m/90;i++){const a=R()*6.283;dust.add(o.x+Math.cos(a)*.8,1.1,o.z+Math.sin(a)*.5,Math.cos(a)*v*.5,.5,Math.sin(a)*v*.5,1.4+R(),.13,1.5)}};
 return{warm:show,reset(){ev=0;S=at=null;show(false);o.black.value=0;o.sweep.value=-1;P.uT.value=-1;o.wideF=1},
  sink(k,{post}){at??=[o.black.value,beam.material.uniforms.k.value,eye.material.uniforms.k.value];const f=1-ease(k*1.6);o.black.value=at[0]*f;beam.material.uniforms.k.value=at[1]*f;eye.material.uniforms.k.value=at[2]*f;pts.visible=false;post.rew.value=0},
  play(t,dt,fx){const{bed,flash,shake,say,post}=fx,B=beam.material.uniforms.k,E=eye.material.uniforms.k,fp=k=>flash.position.set(o.x+o.n.x*1.1,k,o.z+o.n.z*1.1);
   if(ev===0&&t>=0){ev=1;S=bed.S.slice();show(true);flash.color.set('#dcecff')}
   if(t<FLASH){B.value=ease(t/FLASH)*.8;shake(.012*clamp(t/FLASH,0,1));return false}
   if(ev===1){ev=2;pose(1);o.filmK.value=0;o.black.value=0;bed.blast(o.x+o.n.x*.15,o.z+o.n.z*.15,1.7,.5,.84);spray(fx,small?700:2400,4.4);say('죠챠쿠 (蒸着) — 단 0.05초')}
   if(t<REW){const u=t-FLASH;fp(2);flash.intensity=70*Math.exp(-u*4.5);B.value=2.4*Math.exp(-u*5);o.lit.value=1.6;E.value=1.5*Math.exp(-u*1.2);shake(.06*Math.exp(-u*5));return false}
   if(ev===2){ev=3;flash.intensity=0;say('다시 한 번, 천천히')}
   if(t<SLOW){const u=(t-REW)/(SLOW-REW),e=1-ease(u);post.rew.value=Math.sin(Math.PI*clamp(u,0,1));post.time.value=t;pose(e*.8+.2*(e>.5?1:e*2));o.lit.value=1.6*e;E.value=0;B.value=.9*(1-e);o.coat.value=e*1.2;o.black.value=1;const D=bed.S,q=1-Math.exp(-dt*7);for(let i=0;i<D.length;i++)D[i]+=(S[i]-D[i])*q;bed.dirty=true;shake(.008);return false}
   if(ev===3){ev=4;post.rew.value=0}
   if(t<EYE){const u=(t-SLOW)/(EYE-SLOW),c=clamp((u-.12)/.86,0,1)*1.08;pose(ease(u*1.25));P.uT.value=c;o.coat.value=c;o.lit.value=0;B.value=.2+.05*Math.sin(t*31);fp(1+o.up*o.H*(1-c*.8));flash.intensity=5;shake(.004);
    if(R()<.8){const a=(R()-.5)*o.W,x=o.x+o.r.x*a+o.n.x*.15,z=o.z+o.r.z*a+o.n.z*.15;for(let i=0;i<4;i++)fx.grains.add(x,bed.h(x,z)+.03,z,o.n.x*R(),.5+R(),o.n.z*R(),0)}return false}
   const u=t-EYE;if(ev===4){ev=5;pose(1);o.black.value=0;o.open=1;P.uT.value=-1;pts.visible=false;bed.blast(o.x+o.n.x*.15,o.z+o.n.z*.15,1.5,.4,.84);o.clear(bed);spray(fx,small?400:1300,3.2);say(sp.ko)}
   o.sweep.value=clamp((u-.15)/1,0,1.01)*1.5-.25;o.lit.value=Math.min(1.6,u*1.7);o.glow.value=1+.8*Math.exp(-u*1.5);B.value=.6*Math.exp(-u*3);E.value=2.2*(1-Math.exp(-u*14))*(.16+.84*Math.exp(-u*1.7));fp(1.9);flash.intensity=30*Math.exp(-u*5);shake(.035*Math.exp(-u*5));
   if(t>END){flash.intensity=0;B.value=0;o.sweep.value=-1;return true}return false}}}

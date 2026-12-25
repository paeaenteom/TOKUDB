/* PROJECT R.E.D. 시작 장면: 겹겹이 쌓인 우주(コスモレイヤー)를 건너뛴다. 로고의 궤도가 퍼질 때마다 그 안쪽이 다른 우주로 바뀌고, 평행한 판들이 끝에 하나로 겹친다 */
import * as T from 'three';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t<=0?0:t>=1?1:t*t*t*(t*(6*t-15)+10),R=Math.random;
/* 다른 우주의 갸반이 사는 지구(위키백과): 은 Λ8018 · 금 Ι5109 · 보라 Z2066 · 빨강 Α0073 */
export const EARTH=[['Λ8018','#dfeaf5'],['Ι5109','#ffc23a'],['Z2066','#a45cff']],JUMP=[.9,2.05,3.2],PULL=4.35,HIT=5.45,END=7.7;
const ART=[88,128,165,210],BIG=[.95,1.35,1.8,2.35],PL=[[3,2.356,.9],[1,1.093,-1.5],[2,-1.232,1.15]]; // 행성: [고리, 로고에서의 각, 도는 빠르기]
export function makeWorlds(o,{scene,small}){
 const {U,sp}=o,ghosts=EARTH.map(([,c],i)=>{const mats=[o.front,o.side].map(a=>{const b=a.clone();b.onBeforeCompile=a.onBeforeCompile;b.emissive=new T.Color(c).multiplyScalar(.16);b.opacity=0;return b}),m=new T.Mesh(o.mesh.geometry,mats);m.visible=false;scene.add(m);return{m,mats,off:(small?[[-.5,.12,-.7],[.5,.12,-.7],[0,.5,-1.2]]:[[-1.35,0,-.45],[1.35,0,-.45],[0,.55,-1]])[i]}});
 const orb=new T.Group(),red=new T.MeshBasicMaterial({color:new T.Color('#ff4a3c').multiplyScalar(1.8),transparent:true,depthWrite:false}),white=new T.MeshBasicMaterial({color:new T.Color(1.9,1.7,1.65),transparent:true});
 const rings=ART.map(()=>{const m=new T.Mesh(new T.TorusGeometry(1,.0045,6,120),red);orb.add(m);return m}),balls=PL.map(()=>{const m=new T.Mesh(new T.SphereGeometry(.05,20,14),white);orb.add(m);return m});orb.position.set(0,(sp.CH/2-468)*U,.06);o.mesh.add(orb);
 const show=v=>{orb.visible=v;for(const g of ghosts)g.m.visible=v};show(false);let ev=0,at=null,ang=0;const v=new T.Vector3();
 const kick=({bed,grains,dust},m,p)=>{for(let i=0;i<m;i++){const a=(R()-.5)*o.W*1.15,d=(R()<.75?1:-1)*(.12+R()*.2),x=o.x+o.r.x*a+o.n.x*d,z=o.z+o.r.z*a+o.n.z*d;grains.add(x,bed.h(x,z)+.04,z,(o.r.x*a+o.n.x*d)*p*(.4+R()),(.3+R())*p,(o.r.z*a+o.n.z*d)*p*(.4+R()),0)}for(let i=0;i<m/80;i++)dust.add(o.x+(R()-.5)*o.W,1.1,o.z+o.n.z*.3,(R()-.5)*p,.4,.5*p*R(),1.2+R(),.12,1.5)};
 return{warm:show,reset(){ev=0;at=null;show(false);o.wideF=1;for(const g of ghosts)for(const m of g.mats)m.opacity=0},
  sink(k,{post}){at??={g:post.gk.value,e:post.edge.value,o:ghosts.map(g=>g.mats[0].opacity)};const f=1-ease(k*1.7);post.gk.value=at.g*f;post.edge.value=at.e*f;red.opacity=white.opacity=Math.min(red.opacity,f);ghosts.forEach((g,i)=>{for(const m of g.mats)m.opacity=at.o[i]*f;g.m.visible=f>.02});if(k>=1){post.gk.value=post.edge.value=post.wa.value=post.wb.value=0;post.rad.value=0}},
  play(t,dt,fx){const{bed,flash,shake,say,post}=fx;if(t<0)return false;
   if(ev===0){ev=1;show(true);red.opacity=white.opacity=0;post.wa.value=post.wb.value=0;post.gk.value=1;post.edge.value=0}
   const n=JUMP.filter(x=>t>=x).length,pull=ease((t-PULL)/(HIT-PULL)),done=t>=HIT;o.wideF=1+2.6*clamp(t/.8,0,1)*(1-ease((t-HIT)/1.2));
   /* 로고 궤도: 판 둘레로 커졌다가, 끝에 새겨진 로고 크기로 줄어 포개진다 */
   ang+=dt;const spin=1-pull;rings.forEach((m,i)=>{const r=(ART[i]*U+(BIG[i]-ART[i]*U)*ease((t-i*.12)/.9)*(1-pull))*(small?1-.45*(1-pull)*ease(t/.9):1);m.scale.set(r,r,1);m.r=r;m.rotation.set(0,0,0)});
   orb.rotation.set(Math.sin(ang*.7)*.22*spin,Math.cos(ang*.55)*.3*spin,0);balls.forEach((b,i)=>{const[k,a0,w]=PL[i],a=a0+w*(HIT-Math.min(t,HIT))*1.6;b.position.set(Math.cos(a)*rings[k].r,Math.sin(a)*rings[k].r,0)});
   red.opacity=white.opacity=done?Math.exp(-(t-HIT)*1.6):clamp(t*2,0,1);
   /* 건너뛰기 */
   if(n>=ev&&n<=3&&!done){const k=ev-1;ev++;post.wa.value=post.wb.value;post.wb.value=k+1;post.ec.value.set(EARTH[k][1]);say('다원지구 (多元地球) '+EARTH[k][0]);kick(fx,small?350:1100,3.2);flash.color.set(EARTH[k][1]);flash.position.set(o.x+o.n.x*1.1,2,o.z+o.n.z*1.1);flash.intensity=26;ghosts[k].t=0}
   if(n&&!done){const u=t-JUMP[n-1];post.rad.value=.08+Math.pow(u/.8,1.7)*1.5;post.edge.value=clamp(1.5-u*1.1,0,1);shake(.03*Math.exp(-u*4)+pull*.02);flash.intensity*=Math.exp(-dt*4.5)}else if(!done)shake(.004+t*.006);
   const e=done?1:n?(n-1+ease((t-JUMP[n-1])/.75))/3:0;if(!done){o.up=o.up0+(1-o.up0)*e;o.base=.92-.04*e;o.place();o.filmK.value=1-e;o.lit.value=e*.7}
   ghosts.forEach((g,i)=>{const u=done||n<=i?-1:t-JUMP[i];g.m.visible=u>=0;if(u<0)return;const s=ease(u/.8)*(1-Math.pow(pull,2.2)),[x,y,z]=g.off;g.m.quaternion.copy(o.mesh.quaternion);g.m.position.copy(o.mesh.position).addScaledVector(o.r,x*s).addScaledVector(o.n,z*s-.004*(i+1));g.m.position.y+=y*s+Math.sin(t*2+i*2)*.02*s;for(const m of g.mats)m.opacity=.62*clamp(u*3,0,1)});
   if(!done)return false;
   const u=t-HIT;if(ev<9){ev=9;post.wa.value=3;post.wb.value=0;post.ec.value.set('#ff3a2c');o.up=1;o.open=1;o.filmK.value=0;bed.blast(o.x+o.n.x*.15,o.z+o.n.z*.15,1.9,.5,.84);o.clear(bed);kick(fx,small?900:3000,5);flash.color.set('#ff4a34');flash.position.set(o.x+o.n.x,2.1,o.z+o.n.z);say('다원지구 (多元地球) Α0073')}
   if(ev===9&&u>1.5){ev=10;say(sp.ko)}
   post.rad.value=.06+Math.pow(u/.9,1.6)*1.6;post.edge.value=clamp(1.7-u*1.3,0,1);flash.intensity=48*Math.exp(-u*4);o.lit.value=.7+Math.min(.9,u*2);o.glow.value=1+1.2*Math.exp(-u*1.5);shake(.06*Math.exp(-u*4.5));
   if(t>END){show(false);flash.intensity=0;post.edge.value=post.gk.value=post.wa.value=0;o.wideF=1;return true}return false}}}

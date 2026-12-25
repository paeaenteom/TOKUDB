/* 마블 시작 장면: 1939년의 불과 물이 판을 휘감다 부딪혀 김이 되고, 별 방패가 모래를 튕기며 날아와 판에 꽂힌다 */
import * as T from 'three';import {clamp,ease,R,glow,sized,spot,fadeOut,burst} from './glow.js';
export const MIX=3.05,THROW=3.55,H1=4,H2=4.4,SLAM=4.85,END=7.7;
/* 옛 만화책 한 장: 빛바랜 종이, 칸, 망점(그림은 지어낸 무늬) */
function page(k){const c=document.createElement('canvas');c.width=256;c.height=360;const x=c.getContext('2d');x.fillStyle='#e4d3ab';x.fillRect(0,0,256,360);
 const C=['#c8452f','#e0a53a','#3a7f93','#5d6f9a','#d98a5a'],box=[[[14,14,228,120],[14,144,108,96],[132,144,110,96],[14,250,228,96]],[[14,14,108,160],[132,14,110,74],[132,98,110,76],[14,184,228,162]],[[14,14,228,200],[14,224,70,122],[94,224,148,122]]][k];
 box.forEach(([a,b,w,h],i)=>{x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.fillStyle=C[(i+k*2)%5];x.fillRect(a,b,w,h);x.fillStyle=C[(i+k*2+2)%5];for(let v=0;v<h;v+=7)for(let u=0;u<w;u+=7){const r=3.1*(1-v/h);x.beginPath();x.arc(a+u+(v/7%2)*3.5,b+v,r,0,7);x.fill()}
  x.fillStyle='#1c1613';x.beginPath();for(let q=0;q<22;q++){const g=q*Math.PI/11,r=(q%2?.22:.44)*h;x.lineTo(a+w*(.4+.2*(i%2))+Math.cos(g)*r,b+h*.62+Math.sin(g)*r)}x.fill();x.fillStyle='#efe4c8';x.beginPath();x.ellipse(a+w*.7,b+20,w*.2,13,0,0,7);x.fill();x.fillStyle='#1c1613';for(let q=0;q<2;q++)x.fillRect(a+w*.58,b+14+q*7,w*.24,2);x.restore();x.lineWidth=4;x.strokeStyle='#1c1613';x.strokeRect(a,b,w,h)});
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function shieldTex(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');for(const[r,f]of[[256,'#9c3a38'],[201,'#cfc6b8'],[149,'#9c3a38'],[97,'#3a4d80']]){x.fillStyle=f;x.beginPath();x.arc(256,256,r,0,7);x.fill()}x.fillStyle='#e2dac8';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?36:94;x.lineTo(256+Math.cos(a)*r,256+Math.sin(a)*r)}x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
export function makeTimely(o,{scene,ren,small}){
 const {U,sp,H}=o,at=spot(o),X=small?.55:1,cy=(sp.CH/2-462)*U,rad=158*U;
 /* 불·물 줄기: 머리가 판을 돌아 올라가고, 지나온 자리에서 불은 솟고 물은 떨어진다. 상태 없이 시각만으로 계산 */
 const stream=(fire)=>{const n=small?1400:3600,s=new Float32Array(n*3).map(()=>R()),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(s,3));const u={t:{value:0},k:{value:0},uP:{value:700},x:{value:X}};
  const m=sized(new T.Points(g,glow('varying float a;varying float q;uniform float k;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;'+(fire?'vec3 c=mix(vec3(1.,.42,.06),vec3(1.,.09,.01),smoothstep(0.,.55,a));gl_FragColor=vec4(c*k*(1.-a)*exp(-r*2.6)*.95,1.);':'vec3 c=mix(vec3(.2,.7,1.),vec3(.02,.2,.6),smoothstep(0.,.8,a));gl_FragColor=vec4(c*k*(1.-a*.8)*(smoothstep(1.,.5,r)*.3+smoothstep(.45,.1,length(gl_PointCoord-vec2(.38)))*.6*q),1.);')+'}',u,
   `uniform float t,uP,x;varying float a;varying float q;vec3 path(float s){float g=${fire?'3.4':'.26'}+s*7.2,r=mix(2.3,1.15,s)*x;vec3 p=vec3(cos(g)*r,mix(-.9,1.5,s),sin(g)*r*.8+.25);return mix(p,vec3(${fire?'-':''}.12,.55,.95),smoothstep(.86,1.,s));}
   void main(){float L=1.15;a=fract(position.x+t/L);q=position.z;float b=t-a*L,s=b/2.9;vec3 d=vec3(position.y-.5,fract(position.z*7.3)-.5,fract(position.y*9.7)-.5);
   vec3 p=path(clamp(s,0.,1.))+d*(${fire?'.22+a*.5':'.26+a*.55'});p.y+=${fire?'a*a*.75':'-a*a*.95'};vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=s>0.&&s<1.?projectionMatrix*m:vec4(2.,2.,2.,1.);gl_PointSize=${fire?'(.34*(1.-a)+.05)':'(.05+.09*q)'}*uP*projectionMatrix[1][1]*.5/-m.z;}`)),ren,u);scene.add(m);return{m,u}};
 const fire=stream(1),water=stream(0);
 const PG=small?10:18,pg=new T.PlaneGeometry(.3,.42,5,1);{const p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getX(i)/.3+.5)*3.14)*.05);pg.computeVertexNormals()}
 const pages=[0,1,2].map(k=>{const m=new T.InstancedMesh(pg,new T.MeshStandardMaterial({map:page(k),side:T.DoubleSide,roughness:.9}),PG);m.frustumCulled=false;scene.add(m);return m}),seed=pages.map(()=>Array.from({length:PG},()=>[R(),R(),R(),R()]));
 const sg=new T.SphereGeometry(rad/Math.sin(.5),48,12,0,6.2832,0,.5);sg.rotateX(Math.PI/2);sg.translate(0,0,-Math.cos(.5)*rad/Math.sin(.5));{const p=sg.attributes.position,u=sg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/rad/2+.5,p.getY(i)/rad/2+.5)}
 const shield=new T.Mesh(sg,new T.MeshStandardMaterial({map:shieldTex(),side:T.DoubleSide,roughness:.38,metalness:.25,color:new T.Color(1.5,1.5,1.5)}));shield.castShadow=true;scene.add(shield);
 const wu={k:{value:0},r:{value:0}},web=new T.Mesh(new T.PlaneGeometry(4.6,4.6),glow('varying vec2 v;uniform float k,r;void main(){float d=length(v),a=atan(v.y,v.x)*2.5465+.1,f=abs(fract(a)-.5)*2.,spoke=smoothstep(.05,0.,(1.-f)*d*.4),ring=smoothstep(.1,0.,abs(fract((d+.05*(1.-f*f))*7.)-.5)*1.);float w=max(spoke,ring*step(.24,d))*smoothstep(r,r-.12,d),h=exp(-abs(d-r)*30.);gl_FragColor=vec4((vec3(.8,.88,1.)*w*.55+vec3(1.,.9,.7)*h*1.2)*k*smoothstep(1.,.75,d),1.);}',wu));web.position.set(0,cy,.07);o.mesh.add(web);
 const show=v=>{for(const m of[fire.m,water.m,...pages,shield,web])m.visible=v};show(false);
 let ev=0,back=null,pk=1,last=0;const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s3=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),q2=new T.Quaternion();
 const drawPages=(t,f)=>pages.forEach((m,k)=>{seed[k].forEach(([a,b,c,d],i)=>{const u=t-a*1.5,out=Math.max(0,t-MIX),g=b*6.283+u*(1.5+c)-out*.4,r=(1+1.1*d+out*(1.6+2*c))*X,y=.75+u*(.75+.5*c)-out*out*.5+Math.sin(u*3+i)*.1;at(Math.cos(g)*r,Math.max(y,.6),Math.sin(g)*r*.8+.2,p);q.setFromEuler(e.set(u*(1.3+a*2),g,u*(1+d)));const z=f*clamp(u*3,0,1)*clamp(1.6-out*.75,0,1);m.setMatrixAt(i,M.compose(p,q,s3.setScalar(Math.max(z,1e-4))))});m.instanceMatrix.needsUpdate=true});
 return{warm:show,reset(){ev=0;back=null;show(false);o.wideF=1},
  sink(k,{post}){back??={f:fadeOut([fire.u.k,water.u.k,wu.k,post.sharp]),s:shield.scale.x};const f=1-ease(k*1.8);back.f(f);shield.scale.setScalar(Math.max(.001,back.s*f));if(pages[0].visible)drawPages(last,f);if(f<=0)show(false)},
  play(t,dt,fx){if(t<0)return false;const{bed,dust,flash,shake,say,post}=fx;last=t;post.sharp.value=.8*ease(t/.8)*(1-ease((t-SLAM-.4)/1.2)); // 배경 흐림이 불·물까지 뭉개지 않게
   if(ev===0){ev=1;show(true);shield.visible=web.visible=false;shield.scale.setScalar(1);say('1939 — 불과 물')}
   for(const m of[fire.m,water.m]){at(0,1.55,0,m.position);m.quaternion.setFromAxisAngle(A.set(0,1,0),o.yaw)}
   if(t<SLAM+2.4)drawPages(t,1);else for(const m of pages)m.visible=false;
   if(t<SLAM){const r=ease((t-.9)/2.5);o.up=o.up0+(1-o.up0)*r;o.base=.92-.04*r;o.place();o.filmK.value=1;o.wideF=1+2.6*ease(t/.9)}
   fire.u.t.value=water.u.t.value=t;const live=clamp(t*2,0,1)*clamp(1-(t-MIX)*3,0,1);fire.u.k.value=.05*live;water.u.k.value=.12*live;
   if(t<MIX){const s=t/2.9,g=3.4+s*7.2;at(Math.cos(g)*1.5*X,1+s*1.6,Math.sin(g)*1.3+.5,flash.position);flash.color.set('#ff8436');flash.intensity=9*live*(1+.2*Math.sin(t*37));shake(.005+.012*s*s);return false}
   if(ev===1){ev=2;at(0,2.3,.95,p);for(let i=0;i<(small?22:52);i++){const a=R()*6.283,b=R()*2-1,v=1.5+R()*2.6;dust.add(p.x+Math.cos(a)*.2,p.y+b*.3,p.z+Math.sin(a)*.2,Math.cos(a)*v,b*1.6+.8,Math.sin(a)*v*.7,1.5+R()*1.5,.2,1.4+R()*.9)}flash.color.set('#fff1dc')}
   if(t<THROW){const u=t-MIX;at(0,2.3,1.6,flash.position);flash.intensity=26*Math.exp(-u*6);shake(.05*Math.exp(-u*5));return false}
   /* 방패: 모래를 두 번 튕기고 판으로 */
   if(ev===2){ev=3;shield.visible=true;say('1941 — 별의 방패')}
   if(t<SLAM){const y1=bed.h(...(at(-1.75*X,0,1.1,p),[p.x,p.z]))+.22,K=[[THROW,3.4*X,3.6,5.2],[H1,-1.75*X,y1,1.1],[H2,1.7*X,y1,1.5],[SLAM,0,0,0]];const i=t<H1?0:t<H2?1:2,[t0,...a]=K[i],[t1,...b]=K[i+1],u=(t-t0)/(t1-t0);at(...a,A);if(i<2)at(...b,B);else B.set(0,cy,.07).applyMatrix4(o.mesh.matrixWorld);
    shield.position.lerpVectors(A,B,u);shield.position.y+=Math.sin(u*Math.PI)*[.1,.95,.75][i];q.setFromEuler(e.set(-1.25+[.2,-.25,.1][i],o.yaw+[.3,-.35,0][i],0,'YXZ')).multiply(q2.setFromAxisAngle(p.set(0,0,1),t*26));if(i===2){q2.copy(o.mesh.quaternion).multiply(new T.Quaternion().setFromAxisAngle(p.set(0,0,1),(t-SLAM)*26));q.slerp(q2,ease(u*1.05))}shield.quaternion.copy(q);
    if(i+3>ev){ev=i+3;burst(o,fx,A.x,A.z,small?130:380,3,.2,4);flash.color.set('#ffe2b0');flash.position.copy(A);flash.position.y+=.5;flash.intensity=26;shake(.03)}else{flash.intensity*=Math.exp(-dt*9);shake(0)}return false}
   const u=t-SLAM;if(ev<9){ev=9;o.open=1;o.filmK.value=0;web.visible=true;at(0,0,.2,p);bed.blast(p.x,p.z,1.9,.5,.84);o.clear(fx.bed);burst(o,fx,p.x,p.z,small?600:2000,4.6,.7,small?10:24);for(let i=0;i<(small?300:900);i++){const a=(R()-.5)*o.W,y=.9+R()*H*.9;at(a,y,.08,p);const v=1.5+R()*4;fx.grains.add(p.x,p.y,p.z,(o.r.x*a*1.4+o.n.x)*v,(y-2)*v*.6+1,(o.r.z*a*1.4+o.n.z)*v,0)}flash.color.set('#fff3d8')}
   if(u>.1)shield.visible=false;if(ev===9&&u>1.3){ev=10;say(sp.ko)}
   at(0,2.2,1.1,flash.position);flash.intensity=80*Math.exp(-u*5.5);shake(.075*Math.exp(-u*5));wu.r.value=.12+1*(1-Math.exp(-u*4));wu.k.value=1.5*Math.exp(-u*1.25);o.lit.value=Math.min(1.6,u*1.7);o.glow.value=1+1.1*Math.exp(-u*1.6);o.wideF=1+2.6*(1-ease(u/1.5));
   if(t>END){show(false);flash.intensity=0;o.wideF=1;return true}return false}}}

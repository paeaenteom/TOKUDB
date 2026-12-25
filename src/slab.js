/* 석판: 옛 목업의 외곽선·돌결·새김을 진짜 두께가 있는 3D 로. 앞면 그림 한 장 + 파인 깊이 한 장 */
import * as T from 'three';
import {fnv,rng,carve,outline,inset,inside,tabCode,plainBack} from './stone.js';import {drawGlyph} from './glyph.js';
const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('이미지를 못 불러옴: '+s));i.src=s});
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const imgs=Promise.all(['/img/stone.webp','/img/grain.webp'].map(load));
/* 부조 도구(시초의 판과 캐릭터 석판이 같이 쓴다): 칠하고(c), 가장자리가 둥글게 솟고(b), 빛날 자리만 남긴다(g). 가운데가 x=0 */
export const relief=({c,b,g,K,CW,seed,bg})=>(f,L)=>{const all3=[c,b,g],each=f=>all3.forEach(f);each(x=>{x.save();x.translate(CW/2,0);x.lineJoin=x.lineCap='round'});
   /* 판과 같은 돌을 깎아 올린 뒤 색을 옅게 물들인다: 판 색과 섞고, 밝은 모서리·바깥 그림자·파인 이음매로 모양을 낸다 */
   const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),B0=rgb(bg[0]).map(v=>Math.min(196,v*1.22+14)),dye=h=>{const q=rgb(h),l=q[0]*.3+q[1]*.55+q[2]*.15,dark=l<40;return`rgb(${q.map((v,i)=>Math.round(B0[i]*(dark?.42:.6)+(v*.78+l*.22)*(dark?.2:.42)))})`};
   const q0=rng(seed^91),seam=new Path2D();for(let y=205;y<715;y+=14+q0()*9)for(let x=-275+q0()*40;x<275;x+=30+q0()*70){if(q0()<.45)continue;const w=10+q0()*34,h=7+q0()*9;seam.moveTo(x,y);seam.lineTo(x+w,y);if(q0()<.6)seam.lineTo(x+w,y+h);if(q0()<.25)seam.lineTo(x+w*.5,y+h)} // 짧게 꺾인 홈이 띄엄띄엄
   const groove=(p,w)=>{c.save();c.lineWidth=w;c.strokeStyle='#ffffff2e';c.translate(1.6,1.8);c.stroke(p);c.restore();c.lineWidth=w;c.strokeStyle='#140f0ba8';c.stroke(p);b.lineWidth=w*1.15;b.strokeStyle='#141414';b.stroke(p)};
   const one=(d,{f,up,line,glow,ga=1,stroke,gl})=>{const p=new Path2D(d);if(f){
      if(up>=.4){c.save();c.shadowColor='#000000c0';c.shadowBlur=9*K;c.shadowOffsetX=5*K;c.shadowOffsetY=7*K;c.fillStyle=dye(f);c.fill(p);c.restore()}else{c.fillStyle=dye(f);c.fill(p)}
      g.fillStyle='#000';g.fill(p);
      if(up!==undefined){c.save();c.clip(p);c.lineWidth=3;for(const[s,q]of[['#000000a0',-1],['#fff6e458',1]]){c.strokeStyle=c.shadowColor=s;c.shadowBlur=8*K;c.shadowOffsetX=q*5*K;c.shadowOffsetY=q*6*K;c.stroke(p)}c.restore()}} // 왼쪽 위 모서리는 밝고 오른쪽 아래는 그늘(해가 왼쪽 위)
     if(up!==undefined){const v=70+up*150|0;b.save();b.shadowColor=b.fillStyle=`rgb(${v},${v},${v})`;b.shadowBlur=5*K;b.globalAlpha=.85;b.fill(p);b.restore()}
     if(f&&up>=.55&&!glow){for(const x of[c,b]){x.save();x.clip(p)}c.globalAlpha=.42;b.globalAlpha=.5;groove(seam,1.5);c.restore();b.restore()}
     if(line)groove(p,f?line*.5:line*.75);
     if(glow){g.globalAlpha=stroke||gl?ga:ga*.5;g.fillStyle=g.strokeStyle=glow;if(stroke||gl){g.lineWidth=gl?6:line;g.stroke(gl?new Path2D(gl):p)}else g.fill(p);g.globalAlpha=1}};
   const both=(m,fn)=>{fn();if(m){each(x=>{x.save();x.scale(-1,1)});fn();each(x=>x.restore())}};
   f({s:(d,o)=>both(o.m,()=>one(d,o)),clip:(d,fn,m)=>both(m,()=>{each(x=>{x.save();x.clip(new Path2D(d))});fn();each(x=>x.restore())}),
    at:(x,y,s,fn)=>{each(q=>{q.save();q.translate(x,y);q.scale(s,s)});fn();each(q=>q.restore())},
    txt:(t,x,y,h,col)=>{for(const[q,s]of[[c,col],[b,'#fff']]){q.font=`900 ${h}px "Arial Black",Arial,sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillStyle=q===c?dye(s):s;q.fillText(t,x,y)}}},L);each(x=>x.restore())};
export async function makeSlab(sp,sandGLSL,env=null){
 const {CW,CH,W,TH}=sp,U=W/CW,H=CH*U,K=sp.res/Math.max(CW,CH),id=tabCode(sp.slug),seed=fnv(sp.slug),o=outline(seed,CW,CH,sp.chip),sa=sp.stone??1;
 const [stone,grain]=await imgs;
 const [cc,c]=cv(CW*K,CH*K),[bc,b]=cv(CW*K,CH*K),[gc,g]=cv(CW*K/2,CH*K/2);
 for(const x of[c,b])x.scale(K,K);g.scale(K/2,K/2);
 /* 돌 */
 const gr=c.createLinearGradient(0,0,CW*.5,CH);gr.addColorStop(0,sp.bg?.[0]??'#4a4e55');gr.addColorStop(1,sp.bg?.[1]??'#33363c');c.fillStyle=gr;c.fillRect(0,0,CW,CH);
 b.fillStyle='#a0a0a0';b.fillRect(0,0,CW,CH);g.fillStyle='#000';g.fillRect(0,0,CW,CH);
 for(const x of[c,b])for(let i=0;i<CW;i+=512)for(let j=0;j<CH;j+=512){x.globalAlpha=sa;x.drawImage(stone,i,j,512,512);x.globalAlpha=sa*(x===b?.8:.55);for(let u=0;u<512;u+=256)for(let v=0;v<512;v+=256)x.drawImage(grain,i+u,j+v,256,256);x.globalAlpha=1}
 const poly=(x,P)=>{x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.closePath()};
 o.F.forEach(f=>{const up=f.q===0||f.q===3;poly(c,f.pts);c.fillStyle=up?'#ffffff1c':'#0005';c.fill();poly(b,f.pts);b.fillStyle='#0006';b.fill()});
 /* 그리기 도구. c = 색(어둡게), b = 깊이(검을수록 깊다), g = 모래가 끼고 빛이 차오를 자리(그 빛의 색으로) */
 const all=(w,col,f)=>{for(const[x,s]of[[c,'#0b0c0ef0'],[b,'#000'],[g,col]]){x.save();x.strokeStyle=x.fillStyle=s;x.lineWidth=w;x.lineJoin='round';x.beginPath();f(x);x.restore()}};
 const cut=(ch,x,y,h,col)=>{drawGlyph(c,ch,x+h*.012,y+h*.014,h,'#ffffff30');drawGlyph(c,ch,x,y,h,'#0b0c0ef0');b.save();b.shadowColor='#000';b.shadowBlur=h*.03*K;drawGlyph(b,ch,x,y,h,'#000');b.restore();drawGlyph(g,ch,x,y,h,col)};
 sp.draw({cut,mid:(t,y,h,s,col)=>{const x=CW/2-((t.length-1)*s+h*2/3)/2;[...t].forEach((ch,i)=>cut(ch,x+i*s,y,h,col))},
  path:(P,w,col)=>all(w,col,x=>{P.forEach((q,i)=>x[i?'lineTo':'moveTo'](...q));x.stroke()}),
  ring:(X,Y,R,w,col)=>all(w,col,x=>{x.arc(X,Y,R,0,7);x.stroke()}),dot:(X,Y,R,col)=>all(1,col,x=>{x.arc(X,Y,R,0,7);x.fill()}),
  pit:(X,Y,R)=>{for(const x of[c,b]){x.fillStyle='#08090a';x.beginPath();x.arc(X,Y,R,0,7);x.fill()}},
  fill:(P,col,a)=>{c.save();c.globalCompositeOperation='overlay';c.globalAlpha=a;poly(c,P);c.fillStyle=col;c.fill();c.globalCompositeOperation='source-over';c.globalAlpha=a*.35;c.fill();c.restore()},
  art:relief({c,b,g,K,CW,seed,bg:sp.bg}),
  /* 배경에 얕게 새긴 작은 글줄과 계단 무늬(그림이 그 위를 덮는다) */
  back:t=>{const q=rng(seed^13),G=[...t];for(const x of[c,b])x.save();c.globalAlpha=.34;b.globalAlpha=.6;for(let y=236;y<704;y+=21)for(let x=26;x<CW-34;x+=17){if(q()<.2){x+=20;continue}const ch=G[q()*G.length|0];drawGlyph(c,ch,x+1,y+1.2,14,'#ffffff80');drawGlyph(c,ch,x,y,14,'#0b0806');drawGlyph(b,ch,x,y,14,'#000')}
   for(const s of[-1,1])for(let i=0;i<6;i++){const w=78-i*12,x=s<0?20:CW-20-w,y=690-i*11;c.globalAlpha=.8;c.fillStyle=sp.bg[1];c.fillRect(x,y-4,w,12);c.globalAlpha=.55;c.fillStyle='#0b0806';c.fillRect(x,y+4,w,3.5);c.fillStyle='#ffffff50';c.fillRect(x,y+7.5,w,1.5);b.globalAlpha=1;b.fillStyle='#a0a0a0';b.fillRect(x,y-4,w,12);b.fillStyle='#000';b.fillRect(x,y+4,w,4)}for(const x of[c,b])x.restore()},
  /* 오래된 칠: 돌결이 비치고 군데군데 벗겨진다 */
  wear:()=>{const q=rng(seed^31);c.save();for(const[x,m,a,t,z]of[[c,'multiply',.55,stone,512],[c,'overlay',1,grain,256],[c,'overlay',.85,grain,430],[c,'soft-light',.8,stone,300],[b,'overlay',.85,grain,430]]){x.save();x.globalCompositeOperation=m;x.globalAlpha=a;for(let i=0;i<CW;i+=z)for(let j=0;j<CH;j+=z)x.drawImage(t,i,j,z,z);x.restore()}c.globalCompositeOperation='source-over';c.fillStyle=sp.bg[1];
   for(let i=0;i<260;i++){const x=q()*CW,y=225+q()*480,r=1+q()*q()*q()*13;c.globalAlpha=.25+q()*.35;c.beginPath();for(let k=0;k<7;k++)c.lineTo(x+Math.cos(k*.9)*r*(.5+q()),y+Math.sin(k*.9)*r*(.5+q()));c.fill()}c.restore()},
  rust:()=>{const q=rng(seed^77);c.save();c.globalCompositeOperation='overlay';for(let i=0;i<70;i++){const x=q()*CW,y=q()*CH,R=14+q()*70,h=c.createRadialGradient(x,y,0,x,y,R);h.addColorStop(0,'#a8582c5c');h.addColorStop(1,'#b4561e00');c.fillStyle=h;c.fillRect(x-R,y-R,2*R,2*R)}c.restore()}});
 /* 바코드: 석판 코드 글자를 진짜 Code 128 로 */
 const [bw,bh,by]=sp.bar,bx=(CW-bw)/2,[k]=cv(1,1);carve(k,id,seed);
 c.fillStyle='#9a9da2';c.globalAlpha=sp.crust?.85:.44;c.fillRect(bx,by,bw,bh);c.globalAlpha=1; // 막대가 보이게 갈아 낸 바탕
 if(sp.mat?.metalness)for(const x of[c]){x.fillStyle='#b9bcc2';x.fillRect(bx,by,bw,bh)}
 for(const t of[c,b])t.drawImage(k,bx,by,bw,bh);if(sp.crust)c.drawImage(k,bx,by,bw,bh);
 const tex=(x,srgb)=>{const t=new T.CanvasTexture(x);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 const map=tex(cc,1),bump=tex(bc),groove=tex(gc,1);
 const rk=tex((()=>{const[z,x]=cv(512,512);x.fillStyle='#43474d';x.fillRect(0,0,512,512);x.drawImage(stone,0,0);x.globalAlpha=.6;x.drawImage(grain,0,0);return z})(),1);rk.wrapS=rk.wrapT=T.RepeatWrapping;
 /* 몸체 */
 const bev=4.5,P=inset(o.P,bev),sh=new T.Shape(P.map(p=>new T.Vector2((p[0]-CW/2)*U,(CH/2-p[1])*U)));
 const geo=plainBack(new T.ExtrudeGeometry(sh,{depth:TH-2*bev*U,bevelEnabled:true,bevelThickness:bev*U,bevelSize:bev*U,bevelSegments:2,curveSegments:1}));
 geo.translate(0,0,-TH+bev*U);
 {const p=geo.attributes.position,u=geo.attributes.uv,n=geo.attributes.normal;for(let i=0;i<p.count;i++)if(n.getZ(i)>.9)u.setXY(i,p.getX(i)/W+.5,p.getY(i)/H+.5);else u.setXY(i,(p.getX(i)+p.getY(i))/2.2,n.getZ(i)<-.9?p.getY(i)/2.2:p.getZ(i)/2.2+p.getX(i)*.05)}
 const front=new T.MeshStandardMaterial({map,color:new T.Color(...(sp.tint??[1.7,1.7,1.75])),bumpMap:bump,bumpScale:sp.crust?8:5,roughness:.8,envMap:env,...sp.mat}),side=new T.MeshStandardMaterial({map:rk,color:new T.Color(1.5,1.5,1.55),bumpMap:rk,bumpScale:4,roughness:.92,envMap:env});
 /* 일어설 때 아직 붙어 있는 모래막(film): 알갱이 단위로 흘러 사라진다 */
 const film={value:new T.DataTexture(new Uint8Array(4),1,1)},filmK={value:0},lit={value:0},glow={value:1},coat={value:0},black={value:0},sweep={value:-1},zone={value:(sp.zones??Array(8).fill(0).map(()=>[2,2,2,2])).map(z=>new T.Vector4(...z))},zoneC={value:Array.from({length:8},()=>new T.Color(0))},zoneK={value:Array(8).fill(0)},gU=sandGLSL.uniforms;film.value.needsUpdate=true;
 if(sp.crust){ // 굳은 모래 껍질: 바코드 둘레만 닦여 있다. 옅은 데부터 떨어진다
  const[z,x]=cv(140,232),q=rng(seed^5);x.scale(.25,.25);x.fillStyle='#fff';x.fillRect(0,0,CW,CH);for(let i=0;i<90;i++){const X=q()*CW,Y=q()*CH,R=20+q()*70,h=x.createRadialGradient(X,Y,0,X,Y,R);h.addColorStop(0,'#000b');h.addColorStop(1,'#0000');x.fillStyle=h;x.fillRect(X-R,Y-R,2*R,2*R)}
  x.filter='blur(3px)';x.fillStyle='#000';x.fillRect(bx-34,by-30,bw+68,bh+58);for(let i=0;i<9;i++)x.fillRect(60+q()*300,150+q()*110,80+q()*120,8+q()*14);film.value=new T.CanvasTexture(z);filmK.value=1}
 /* 사막에 서 있을 때만(uOut 1, 연구실에선 0): 옆면은 판의 돌빛을 띠고 두께를 따라 켜가 지며 윗면엔 먼지가 앉는다. 모래에 닿는 자리엔 모래가 묻고 그늘이 진다(바닥 높이 그림 uSandH). 누운 면(위를 보는 면)은 건드리지 않는다 */
 const lin=h=>new T.Color(h),tintS=sp.bg?lin(sp.bg[0]).lerp(lin(sp.bg[1]),.6).multiply(new T.Color(1/.057,1/.064,1/.075)).multiplyScalar(.9):new T.Color(1,1,1);gU.uOut??={value:0};gU.uSandH??={value:null};gU.uBed??={value:new T.Vector3(2,2,1)};
 const wetK=(s,edge)=>{Object.assign(s.uniforms,{uWet:gU.uWet,uOut:gU.uOut,uSandH:gU.uSandH,uBed:gU.uBed,uGrainS:gU.uGrain,uTintS:{value:tintS}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vOp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOp=position;vWp=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWet,uOut;uniform sampler2D uSandH,uGrainS;uniform vec3 uBed,uTintS;varying vec3 vWp,vOp;').replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor*=1.-.4*uWet;diffuseColor.rgb*=1.-.3*uWet;
   if(uOut>0.){vec3 wn=normalize((vec4(vNormal,0.)*viewMatrix).xyz);vec2 g=(vWp.xz/uBed.z+(uBed.xy-1.)*.5+.5)/uBed.xy;vec3 sc=vec3(.6,.41,.235)*(1.-.4*uWet);
    float up=vWp.y-(all(greaterThan(g,vec2(.004)))&&all(lessThan(g,vec2(.996)))?texture2D(uSandH,g).b:1.07),n=texture2D(uGrainS,vWp.xy*1.9+vWp.z*1.3).b,st=uOut*(1.-smoothstep(.55,.85,wn.y));
    ${edge?'float sr=1.-.42*smoothstep(.2,.95,sin(vOp.z*84.+texture2D(uGrainS,vOp.xy*.21+vOp.z*.7).a*9.+vOp.x*3.));diffuseColor.rgb*=mix(vec3(1.),uTintS*(.84+.32*n)*sr,uOut);totalEmissiveRadiance*=mix(1.,(.3+1.3*n*n)*sr,uOut);diffuseColor.rgb=mix(diffuseColor.rgb,sc*(.75+.5*n),uOut*smoothstep(.5,.92,wn.y)*smoothstep(.2,.85,n)*.55);':''}
    diffuseColor.rgb=mix(diffuseColor.rgb,sc*(.7+.5*n),(1.-smoothstep(0.,.03+.07*n,up))*.92*st);diffuseColor.rgb*=1.-.5*st*(1.-smoothstep(-.02,.2,up));}`)
  .replace('#include <lights_physical_fragment>','{vec3 d=max(abs(dFdx(normal)),abs(dFdy(normal)));roughnessFactor=min(1.,roughnessFactor+.7*max(d.x,max(d.y,d.z)));}\n#include <lights_physical_fragment>')};side.onBeforeCompile=s=>wetK(s,1); // 비에 젖은 돌: 어둡고 매끈하게. 화소보다 잔 요철은 거칠기로 바꿔 반짝이 잡티(빛을 등지고 볼 때 쇠 판이 자글거림)를 누른다
 front.onBeforeCompile=s=>{Object.assign(s.uniforms,{uFilm:film,uFilmK:filmK,uGrain:gU.uGrain,uLit:lit,uGlow:glow,uCoat:coat,uBlack:black,uSweep:sweep,uGroove:{value:groove},uZ:zone,uZC:zoneC,uZK:zoneK});
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uFilm,uGrain;uniform float uFilmK,uLit,uGlow,uCoat,uBlack,uSweep;uniform sampler2D uGroove;uniform vec4 uZ[8];uniform vec3 uZC[8];uniform float uZK[8];')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float r=length((vMapUv-.5)*vec2(${(W/H).toFixed(3)},1.));float on=smoothstep(uLit,uLit-.35,r)*min(1.,uLit*3.);vec3 e=texture2D(uGroove,vMapUv).rgb*uGlow;float m=max(e.r,max(e.g,e.b));
    for(int i=0;i<8;i++){vec4 z=uZ[i];if(vMapUv.x>z.x&&vMapUv.x<z.z&&vMapUv.y>z.y&&vMapUv.y<z.w)e=mix(e,uZC[i]*min(1.,m*3.)*1.5,uZK[i]);}
    totalEmissiveRadiance+=e*on*1.15;
    {float d=1.-vMapUv.y+(texture2D(uGrain,vMapUv*3.).b-.5)*.09-uCoat;totalEmissiveRadiance+=vec3(.8,.95,1.2)*uBlack*exp(-abs(d)*38.)*1.6;}
    if(uSweep>-.9)totalEmissiveRadiance+=diffuseColor.rgb*exp(-abs(vMapUv.x*.35+1.-vMapUv.y-uSweep)*16.)*1.1;}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
   {vec4 gr=texture2D(uGrain,vMapUv*vec2(${(W/1.3).toFixed(3)},${(H/1.3).toFixed(3)}));float f=texture2D(uFilm,vMapUv).r*.05*uFilmK;
    if(uFilmK>0.&&f>.002+.02*gr.b)diffuseColor.rgb=vec3(.60,.41,.235)*(.7+.5*gr.b)*gr.a*(1.-.25*uWet);
    diffuseColor.rgb*=1.-.93*uBlack*step(uCoat,1.-vMapUv.y+(texture2D(uGrain,vMapUv*3.).b-.5)*.09);}`);wetK(s)};
 front.alphaHash=side.alphaHash=true; // 고른 판 말고는 알갱이처럼 흩어져 투명해진다(흐림이 고르게 펴 준다)
 const mesh=new T.Mesh(geo,[front,side]);mesh.castShadow=mesh.receiveShadow=true;
 const bar={x:(bx+bw/2-CW/2)*U,y:(CH/2-by-bh/2)*U,w:bw*U,h:bh*U};
 return{mesh,front,side,P,W,H,TH,U,groove,film,filmK,lit,glow,coat,black,sweep,bar,id,zone:zoneC,zoneK,
  has:(x,y)=>inside(o.P,x/U+CW/2,CH/2-y/U)}}

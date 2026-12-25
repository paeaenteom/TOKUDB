/* 카드 크기 석판. 생김새는 옛 사이트(home-v10)의 작품 석판 그대로: 검은 돌, 왼쪽 위 시리즈·해, 바랜 페인트 그림, 왼쪽 아래 이름, 맨 아래 코드와 바코드.
   처음엔 빈 돌. 작품을 고르면 아래에서 위로 새김이 차오른다(살아 있는 캔버스에 새 그림을 줄마다 옮겨 그림) */
import * as T from 'three';import {fnv,rng,outline,inset,inside,carve,tabCode,plainBack,row128} from './stone.js';import {drawGlyph} from './glyph.js';
const CW=480,CH=640,M=33;
export const CARD_H=.54,CARD_W=CARD_H*CW/CH;
/* 새길 두 줄: 이름을 띄어쓰기 가운데서 나눈다. 고대 문자는 한글만 되니 나머지 글자는 뺀다 */
export const lines=read=>{const w=read.split(' ').map(s=>s.replace(/[^가-힣]/g,'')).filter(Boolean),n=Math.ceil(w.length/2);return w.length<2?[w[0]]:[w.slice(0,n).join(''),w.slice(n).join('')]};
/* 돌 하나: 깨진 테두리는 씨앗마다 다르다. 글씨·바코드 자리를 파먹거나 테두리가 꼬인 모양은 버리고 다음 씨앗으로 */
const BEV=8,area=P=>P.reduce((a,p,i)=>{const q=P[(i+1)%P.length];return a+p[0]*q[1]-q[0]*p[1]},0)/2;
const KEEP=[];for(let y=30;y<=CH-14;y+=8)KEEP.push([M-3,y],[CW-M+3,y]);for(let x=M;x<=CW-M;x+=8)KEEP.push([x,30],[x,CH-14]);
export function shape(seed){for(;;seed=seed+1>>>0){const o=outline(seed,CW,CH,1.7),P=inset(o.P,BEV);if(!KEEP.every(p=>inside(P,p[0],p[1])))continue;
  const v=P.map(p=>new T.Vector2(...p)),t=T.ShapeUtils.triangulateShape(v,[]).reduce((a,q)=>a+Math.abs(area(q.map(i=>P[i]))),0);if(Math.abs(t/Math.abs(area(P))-1)<.002)return{seed,o,P}}}
/* 돌 무늬 네 가지: 금·지층·패임·광맥. c 색, b 깊이 */
export const KINDS=4;
export function pattern(c,b,kind,r){
 const R=(a,z)=>a+r()*(z-a),line=(P,w,dark,hi,deep)=>{for(const[x,st,lw,d]of[[c,hi,w,1.6],[c,dark,w,0],[b,deep,w*1.3,0]]){x.strokeStyle=st;x.lineWidth=lw;x.lineJoin=x.lineCap='round';x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0]+d,p[1]+d));x.stroke()}},
  walk=(x,y,a,n,st)=>{const P=[[x,y]];for(let i=0;i<n;i++){a+=R(-.55,.55);x+=Math.cos(a)*st*R(.6,1.4);y+=Math.sin(a)*st*R(.6,1.4);P.push([x,y])}return P};
 if(kind===0)for(let i=0,n=3+r()*3|0;i<n;i++){const e=r()*4|0,x=e%2?(e>1?0:CW):R(0,CW),y=e%2?R(0,CH):(e?CH:0),P=walk(x,y,Math.atan2(CH/2-y+R(-160,160),CW/2-x+R(-120,120)),11+r()*12|0,21);
   line(P,R(2.2,3.6),'#000','#ffffff30','#000');for(let j=3;j<P.length;j+=2+r()*4|0)line(walk(...P[j],R(0,6.28),3+r()*4|0,13),1.3,'#000c','#ffffff22','#222')}
 else if(kind===1){const k=R(-.42,.42),am=R(5,17),f=R(.008,.02),ph=R(0,6);for(let y=-140;y<CH+140;y+=R(13,46)){const P=[];for(let x=-10;x<=CW+10;x+=12)P.push([x,y+(x-CW/2)*k+am*Math.sin(x*f+ph)+R(-1.3,1.3)]);const h=R(5,20);
   c.fillStyle=r()<.5?'#ffffff0e':'#0000003a';c.beginPath();P.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));for(const p of[...P].reverse())c.lineTo(p[0],p[1]+h);c.fill();line(P,R(1,2.4),'#000a','#ffffff20','#333')}}
 else if(kind===2)for(let i=0,n=46+r()*50|0;i<n;i++){const x=R(0,CW),y=R(0,CH),q=2.5+17*r()**3,e=R(.6,1),a=R(0,3.14);for(const[z,st,d]of[[c,'#ffffff2e',1.8],[c,'#050607d0',0],[b,'#1c1c1c',0]]){z.fillStyle=st;z.beginPath();z.ellipse(x+d,y+d,q,q*e,a,0,7);z.fill()}}
 else for(let i=0,n=3+r()*3|0;i<n;i++){const a=R(-1.1,1.1),P=walk(-12,R(-60,CH+60),a,40,20);line(P,R(2,6),'#8d97a266','#0008','#c4c4c4');for(let j=4;j<P.length;j+=5+r()*6|0)line(walk(...P[j],a+R(-1.2,1.2),5+r()*6|0,13),1.3,'#8d97a255','#0006','#b0b0b0')}}
const U=CARD_H/CH;
export const solid=P=>{const geo=plainBack(new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2((p[0]-CW/2)*U,(CH/2-p[1])*U))),{depth:.04,bevelEnabled:true,bevelThickness:BEV*U,bevelSize:BEV*U,bevelSegments:2,curveSegments:1}));geo.translate(0,0,-.04-BEV*U);
  const p=geo.attributes.position,u=geo.attributes.uv,n=geo.attributes.normal;for(let i=0;i<p.count;i++)if(n.getZ(i)>.9)u.setXY(i,p.getX(i)/CARD_W+.5,p.getY(i)/CARD_H+.5);else u.setXY(i,(p.getX(i)+p.getZ(i))*3,p.getY(i)*3);return geo};
export function makeCard({stone,grain}){
 const K=1.5,W=CW*K|0,H=CH*K|0,cv=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});return x};let sh,kind=-1,ox,oy;
 /* 색(c)·깊이(b)·빛(g) 세 장을 그린다. w 없으면 빈 판 */
 const paint=(w,pic,light)=>{const c=cv(),b=cv(),g=cv();for(const x of[c,b,g])x.scale(K,K);
  const gr=c.createLinearGradient(CW*.42,0,CW*.58,CH);gr.addColorStop(0,'#25282d');gr.addColorStop(1,'#111317');c.fillStyle=gr;c.fillRect(0,0,CW,CH);b.fillStyle='#8c8c8c';b.fillRect(0,0,CW,CH);g.fillStyle='#000';g.fillRect(0,0,CW,CH);
  const tile=(x,t,z,a)=>{x.save();x.globalAlpha=a;for(let i=-ox%z;i<CW;i+=z)for(let j=-oy%z;j<CH;j+=z)x.drawImage(t,i,j,z,z);x.restore()};
  tile(c,stone,512,1);tile(b,stone,512,1);
  pattern(c,b,kind,rng(sh.seed^0x77));
  for(const f of sh.o.F){c.beginPath();f.pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.fillStyle=f.q===0||f.q===3?'#ffffff24':'#0007';c.fill()}
  if(w){
   /* 그림: 돌 위에 칠한 오래된 페인트(그림 파일이 이미 벗겨져 있다). 살짝 솟고 아래로 그림자 */
   const put=(im,x,y,W,H)=>{const k=Math.min(W/im.width,H/im.height),iw=im.width*k,ih=im.height*k;x+=(W-iw)/2;y+=(H-ih)/2;c.save();c.globalAlpha=.9;c.shadowColor='#000';c.shadowBlur=4*K;c.shadowOffsetY=3.6*K;c.drawImage(im,x,y,iw,ih);c.restore();
     const q=cv();q.scale(K,K);q.drawImage(im,x,y,iw,ih);q.globalCompositeOperation='source-in';q.fillStyle='#d8d8d8';q.fillRect(0,0,CW,CH);b.save();b.shadowColor='#000';b.shadowBlur=3*K;b.drawImage(q.canvas,0,0,CW,CH);b.restore()};
   if(pic.fig){if(pic.logo)put(pic.logo,CW*.16,58,CW*.68,130);put(pic.fig,18,pic.logo?146:66,CW-36,pic.logo?262:340)}else if(pic.logo)put(pic.logo,34,92,CW-68,300);
   const mono=(t,x,y,col,al)=>{c.font='20px "Share Tech Mono",monospace';c.letterSpacing='2px';c.textAlign=al??'left';c.fillStyle=col;c.fillText(t,x,y);const n=c.measureText(t).width;c.textAlign='left';return n};
   const n=mono(w.tag+' · ',M,50,'#98a4b0');mono(String(w.year),M+n,50,light);
   /* 이름: 고대 문자 한두 줄 */
   const L=lines(w.read),h=L.length>1?56:74;L.forEach((t,r)=>{const st=Math.min(h*.86,(CW-2*M-h*.67)/Math.max(1,t.length-1));[...t].forEach((ch,i)=>{const x=M+i*st,y=(L.length>1?424:440)+r*62;drawGlyph(c,ch,x+1.4,y+1.8,h,'#000');drawGlyph(c,ch,x,y,h,'#e3e7ea');drawGlyph(b,ch,x,y,h,'#000');drawGlyph(g,ch,x,y,h,light)})});
   /* 맨 아래: 코드·번호, 그 밑에 새긴 바코드 */
   const id=tabCode(w.slug),y=CH-54;mono(id,M,y-12,'#7d8893');mono('No.'+(fnv(w.slug)%9000+1000),CW-M,y-12,'#7d8893','right');}
  tile(c,grain,340,1);tile(b,grain,256,.3);
  if(w){const k=document.createElement('canvas'),y=CH-54;carve(k,tabCode(w.slug),0x51ab);c.fillStyle='#363b41';c.fillRect(M,y,CW-2*M,38);b.fillStyle='#8c8c8c';b.fillRect(M,y,CW-2*M,38);for(const x of[c,b])x.drawImage(k,M,y,CW-2*M,38)} // 무늬·알갱이 뒤에, 갈아 낸 면 위에: 비치면 바코드가 안 읽힌다
  return[c,b,g]};
 const live=[cv(),cv(),cv()],tex=live.map((x,i)=>{const t=new T.CanvasTexture(x.canvas);if(i!==1)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}),show=L=>live.forEach((x,i)=>{x.setTransform(1,0,0,1,0,0);x.drawImage(L[i].canvas,0,0);tex[i].needsUpdate=true});
 /* 새 돌로 갈아 끼우기. 무늬 종류는 바로 앞 돌과 늘 다르다 */
 const roll=()=>{sh=shape(Math.random()*2**32>>>0);const r=rng(sh.seed^0x1234);kind=kind<0?r()*KINDS|0:(kind+1+(r()*(KINDS-1)|0))%KINDS;ox=r()*512|0;oy=r()*512|0;mesh.geometry.dispose();mesh.geometry=solid(sh.P);show(paint(null))};
 const st=new T.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#34383e';x.fillRect(0,0,256,256);x.drawImage(stone,0,0,256,256);x.globalAlpha=.42;x.drawImage(grain,0,0,256,256);return c})());st.colorSpace=T.SRGBColorSpace;st.wrapS=st.wrapT=T.RepeatWrapping;
 const front=new T.MeshStandardMaterial({map:tex[0],color:new T.Color(1.3,1.3,1.33),bumpMap:tex[1],bumpScale:3,emissiveMap:tex[2],emissive:0xffffff,emissiveIntensity:1,roughness:.82}),side=new T.MeshStandardMaterial({map:st,color:new T.Color(2.3,2.3,2.4),roughness:.9}),mesh=new T.Mesh(new T.BufferGeometry(),[front,side]);mesh.castShadow=mesh.receiveShadow=true;roll();
 /* 차오르기: 세로 칸마다 높이가 조금씩 다르다 */
 const N=46,r=rng(77),off=Array.from({length:N},(_,i)=>.5+.3*Math.sin(i*.55)+.2*r());let to=null,at=null,hot='#fff';
 return{mesh,front,side,canvas:live[0].canvas,
  /* 새겨진 바코드를 그림 화소에서 읽는다(무엇을 새겼는지는 모른 채). 못 읽으면 '' */
  read(){const y=H*(1-26/640)|0,d=live[0].getImageData(0,y,W,8).data,v=new Float32Array(W);for(let x=0;x<W;x++)for(let j=0;j<8;j++)v[x]+=d[(j*W+x)*4]/8;return row128(v.map(q=>Math.min(255,q*3)),W).t||''},look:()=>kind+':'+sh.seed,
  /* 높이 y(가운데가 0)에서 돌 옆면이 가운데로부터 얼마나 나와 있나. s = -1 왼쪽, 1 오른쪽: 단자가 깨진 테두리에 딱 닿게 */
  edge(s,y){const py=CH/2-y/U;let x=CW/2;while(x>0&&x<CW&&inside(sh.P,x,py))x+=s*2;return(Math.abs(x-CW/2)+BEV)*U},
  blank(){to=null;roll();front.emissiveIntensity=1},
  aim(w,pic,light){roll();to=paint(w,pic,light);at=new Float32Array(N).fill(H);hot=light},
  /* k 0~1. 1 이면 통째로 그려 이음매를 없앤다 */
  fill(k){if(!to)return;if(k>=1){show(to);to=null;return}
   for(let i=0;i<N;i++){const x=Math.floor(i*W/N),w=Math.floor((i+1)*W/N)-x,y=Math.max(0,Math.round(H*(1-k*1.12+off[i]*.12))),h=Math.min(H,Math.ceil(at[i])+34)-y;if(y>=at[i]||h<=0)continue;
    live.forEach((q,j)=>q.drawImage(to[j].canvas,x,y,w,h,x,y,w,h));const g=live[2];g.globalCompositeOperation='lighter';g.fillStyle=hot;for(const[a,d]of[[.9,4],[.45,12],[.2,30]]){g.globalAlpha=a;g.fillRect(x,y,w,d*K*.7)}g.globalAlpha=1;g.globalCompositeOperation='source-over';at[i]=y}
   for(const t of tex)t.needsUpdate=true}}}

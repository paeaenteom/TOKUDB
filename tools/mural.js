/* 벽화 만들기(브라우저 안에서, 미리 한 번만): 검은 돌 → 흙 물감 → 새긴 윤곽 → 천 년치 벗겨짐·금 → 왼쪽 위 빛.
   render(그림, {name, stone, seed}) → [색(가장자리로 갈수록 투명해져 판의 검은 돌과 이어진다), 깊이]. 실행은 tools/murals.mjs */
import {C,ell} from './mural-art.js';import {ART} from './art-all.js';import {drawGlyph} from '../src/glyph.js';import {rng} from '../src/stone.js';
export const W=480,H=410;const S=3,OUT=1.5,Z=.86,OX=240,OY=45,w=W*S,h=H*S,INK='#120a08',DUST='#a89c84';
const cv=(a=w,b=h)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c.getContext('2d',{willReadFrequently:true})},rgb=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),sm=(a,b,v)=>(v=Math.min(1,Math.max(0,(v-a)/(b-a))),v*v*(3-2*v));
/* 부드러운 잡음 한 장(칸 크기 z, 겹 n) */
const noise=(seed,z,n)=>{const out=new Float32Array(w*h);let amp=1,sum=0;for(let o=0;o<n;o++,z/=2.1,amp*=.55){const r=rng(seed+o*97),gw=Math.ceil(w/z)+2,gh=Math.ceil(h/z)+2,g=Float32Array.from({length:gw*gh},r);sum+=amp;for(let y=0;y<h;y++){const v=y/z,j=v|0,b=v-j,t=b*b*(3-2*b);for(let x=0;x<w;x++){const u=x/z,i=u|0,a=u-i,s=a*a*(3-2*a),k=j*gw+i;out[y*w+x]+=amp*((g[k]*(1-s)+g[k+1]*s)*(1-t)+(g[k+gw]*(1-s)+g[k+gw+1]*s)*t)}}}return out.map(v=>v/sum)};
export function render(key,{name,stone,seed,art=ART[key]}){
 const G=cv(),F=cv(),D=cv(),K=cv(),q=rng(seed);D.fillStyle='#808080';D.fillRect(0,0,w,h);
 for(const x of[G,F,D]){x.setTransform(S*Z,0,0,S*Z,OX*S,OY*S);x.lineJoin=x.lineCap='round'}
 let P=G,soft=.5; // 지금 칠하는 겹과 새김의 세기: 배경은 얕게, 몸은 깊게
 const mirror=(m,fn)=>{fn();if(m){for(const x of[P,D]){x.save();x.scale(-1,1)}fn();for(const x of[P,D])x.restore()}},dark=(f,k)=>'#'+rgb(f).map(v=>Math.round(v*k).toString(16).padStart(2,'0')).join('');
 const fill=(d,{f,l=2.2,up=.7,o=1})=>{const p=new Path2D(d);
   if(f==='bg'){P.save();P.globalCompositeOperation='destination-out';P.fill(p);P.restore();D.fillStyle='#747474';D.fill(p)}
   else if(f){P.globalAlpha=o;P.fillStyle=f;P.fill(p);
    /* 붓자국: 가장자리는 물감이 고여 진하고 안쪽은 엷다 */
    P.save();P.clip(p);P.lineWidth=7;P.strokeStyle=dark(f,.74);P.globalAlpha=.6*o;P.filter=`blur(${1.2*S}px)`;P.stroke(p);P.restore();P.globalAlpha=1;
    const v=Math.round(128+(up-.3)*110*soft),a=`rgb(${v},${v},${v})`,e=Math.round(v-46*soft);D.fillStyle=a;D.fill(p);D.save();D.clip(p);D.lineWidth=11;D.strokeStyle=`rgb(${e},${e},${e})`;D.filter=`blur(${2.6*S}px)`;D.stroke(p);D.restore()}
   if(l){P.lineWidth=l*(f?1:1);P.strokeStyle=P===G?DUST:INK;P.globalAlpha=(f?.92:.6)*Math.min(1,o+.1);P.stroke(p);P.globalAlpha=1;D.lineWidth=l*1.25;const g=Math.round(120-96*Math.min(1,soft+.1));D.strokeStyle=`rgb(${g},${g},${g})`;D.stroke(p)}};
 const a={s:(d,o={})=>mirror(o.m,()=>fill(d,o)),l:(d,{w:lw=1.8,f=INK,m}={})=>mirror(m,()=>{const p=new Path2D(d);P.lineWidth=lw;P.strokeStyle=P===G&&(f===INK||f===C.K)?DUST:f;P.globalAlpha=soft<1?.62:.9;P.stroke(p);P.globalAlpha=1;D.lineWidth=lw*1.1;D.strokeStyle=soft<1?'#565656':'#2c2c2c';D.stroke(p)}),
  /* 옮기고·키우고·돌려서 그리기 */
  at:(x,y,k,t,fn)=>{for(const q of[P,D]){q.save();q.translate(x,y);q.rotate(t);q.scale(k,k)}fn();for(const q of[P,D])q.restore()},
  /* 같은 그림을 좌우로 뒤집어 */
  flip:fn=>{for(const q of[P,D]){q.save();q.scale(-1,1)}fn();for(const q of[P,D])q.restore()},
  clip:(d,fn)=>{const p=new Path2D(d);for(const x of[P,D]){x.save();x.clip(p)}fn();for(const x of[P,D])x.restore()},
  eye1:(x,y,rx,ry,px,py,pr,ph=pr)=>{fill(ell(x,y,rx,ry),{f:C.W,up:1.1,l:2.8});fill(ell(px,py,pr,ph),{f:C.K,up:.6,l:0});fill(ell(px+pr*.3,py-ph*.4,pr*.32),{f:'#f4ecd6',up:1,l:0})},eye:(...z)=>mirror(1,()=>a.eye1(...z))};
 art.bg(a);
 /* 발밑 띠: 이름을 되풀이해 새긴 줄 */
 a.s('M-214 376L214 376L214 400L-214 400Z',{f:C.D,l:2.4,up:.5});const gl=[...name];for(let i=0,x=-206;x<194;i++,x+=21){if(i%(gl.length+1)===gl.length){a.s(`M${x+8} 382L${x+14} 388L${x+8} 394L${x+2} 388Z`,{f:C.Y,l:1,up:.7});continue}const c=gl[i%(gl.length+1)];drawGlyph(P,c,x,378,20,C.Y);drawGlyph(D,c,x,378,20,'#202020')}
 P=F;soft=1;art.fg(a);
 /* 금: 벽을 타고 내려온 갈라짐 */
 for(let i=0;i<4;i++){let x=q()*w,y=q()<.6?0:h*q(),t=Math.PI/2+(q()-.5)*1.5;K.strokeStyle='#fff';K.beginPath();K.moveTo(x,y);for(let j=0,n=20+q()*34;j<n;j++){t+=(q()-.5)*.9;x+=Math.cos(t)*13;y+=Math.sin(t)*13;K.lineTo(x,y)}K.lineWidth=1.6+q()*2.4;K.stroke()}
 /* 손으로 그린 떨림: 겹들을 같은 잡음으로 조금 민다 */
 const n0=noise(seed+1,64,2),n1=noise(seed+2,64,2),big=noise(seed+3,150,5),mid=noise(seed+4,46,5),fine=noise(seed+5,9,3),px=x=>x.getImageData(0,0,w,h).data,g=px(G),f=px(F),d=px(D),k=px(K),st=cv();
 for(let x=0;x<w;x+=700)for(let y=0;y<h;y+=700)st.drawImage(stone,x,y,700,700);const s=px(st),N=w*h,at=new Int32Array(N),Y=new Float32Array(N),mask=new Float32Array(N);let sl=0;for(let i=0;i<N;i+=37)sl+=s[i*4+1];sl/=N/37;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const X=Math.min(w-1,Math.max(0,x+(n0[i]-.5)*15|0)),V=Math.min(h-1,Math.max(0,y+(n1[i]-.5)*15|0));at[i]=V*w+X;
  const e=Math.min(x,w-x,y,h-y)/S,m=sm(4,34,e+(big[i]-.5)*20+(fine[i]-.5)*5);mask[i]=m;Y[i]=m*(d[at[i]*4]/255+.16)+(fine[i]-.5)*.05-(k[i*4+3]/255)*.4}
 /* 넓은 흐림(그늘)과 좁은 흐림(잡티 누르기) */
 const blur=(A,r)=>{let a=A;for(let p=0;p<2;p++){const t=new Float32Array(N);for(let y=0;y<h;y++){let v=0;const o=y*w;for(let x=-r;x<=r;x++)v+=a[o+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[o+x]=v/(2*r+1);v+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}}const u=new Float32Array(N);for(let x=0;x<w;x++){let v=0;for(let y=-r;y<=r;y++)v+=t[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){u[y*w+x]=v/(2*r+1);v+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}a=u}return a},L=blur(Y,1),A=blur(Y,11);
 const O=cv(),B=cv(),oi=O.createImageData(w,h),bi=B.createImageData(w,h),base=[33,35,40],rim=blur(Float32Array.from({length:N},(_,i)=>f[at[i]*4+3]/255),3),near=blur(Float32Array.from({length:N},(_,i)=>Math.max(f[at[i]*4+3],g[at[i]*4+3])/255),14);
 for(let i=0;i<N;i++){const x=i%w,j=at[i]*4,l=i-(x?2:0),u=Math.max(x,i-2*w),dx=L[Math.min(N-1,i+2)]-L[Math.max(0,l)],dy=L[Math.min(N-1,i+2*w)]-L[u],lum=(s[i*4+1]-sl)/255;
  const shade=Math.min(1.42,Math.max(.42,1+(dx*.75+dy)*2.3+(L[i]-A[i])*1.25+lum*.8+(fine[i]-.5)*.16)),fade=.7*sm(.42,.7,big[i]),peel=sm(.315,.35,mid[i]*.72+fine[i]*.28),peelB=sm(.36,.42,mid[i]*.6+fine[i]*.4);
  const ga=g[j+3]/255*peelB*(.66-.3*fade),fa=f[j+3]/255*peel*(.95-.42*fade)*(.86+.28*(mid[i]-.5));
  const show=mask[i]*Math.max(Math.min(1,near[i]*5),k[i*4+3]/255),edge=.95*Math.min(1,rim[i]*3.4)*(1-f[j+3]/255)*peelB; // 몸 둘레의 밝은 돌가루 선: 검은 캐릭터도 검은 돌에서 떠 보인다
  for(let c=0;c<3;c++){let v=base[c]+(big[i]-.5)*14;v=v*(1-ga)+g[j+c]*ga;v+=([196,180,148][c]-v)*edge;v=v*(1-fa)+f[j+c]*fa;oi.data[i*4+c]=v*1.16*shade*(1-.55*k[i*4+3]/255)}oi.data[i*4+3]=show*255;
  const b=Math.min(255,Math.max(0,(L[i]*.86+.02)*255));bi.data[i*4]=bi.data[i*4+1]=bi.data[i*4+2]=b;bi.data[i*4+3]=oi.data[i*4+3]}
 O.putImageData(oi,0,0);B.putImageData(bi,0,0);return[O,B].map((x,j)=>{const k=j?1:OUT,t=cv(W*k,H*k);t.imageSmoothingQuality='high';t.drawImage(x.canvas,0,0,W*k,H*k);return t.canvas})}

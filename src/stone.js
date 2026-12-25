/* 석판 외곽선과 Code 128 — 옛 목업 home-v10 에서 그대로 가져온 부분(paeaenteom). 같은 열쇠면 같은 모양·같은 코드가 나와야 하니 고치지 말 것 */
function fnv(s){let h=0x811c9dc5;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,0x01000193)>>>0}return h>>>0}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const B32='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function code(seed){const r=rng(seed);let s='';for(let i=0;i<8;i++)s+=B32[Math.floor(r()*32)];return s}
/* ── Code 128 (B 세트) ── 석판의 코드 글자를 진짜 바코드로 새긴다. 폭 표: 값 0~105 = 막대·빈칸 6개(합 11칸, 폭 1~4칸), 끝 무늬 = 7개(합 13칸) */
const C128='212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232'.match(/.{6}/g).map(s=>[...s].map(Number)),STOP=[2,3,3,1,1,1,2],QZ=4,MX=4,UY=3; // QZ = 양쪽 빈 칸, 그림 한 칸 = 가로 4px · 높이 20단위 × 3px
function enc128(t){const v=[104];for(const ch of t){const c=ch.charCodeAt(0)-32;if(c<0||c>94)throw new Error('Code 128 B 로 못 쓰는 글자: '+ch);v.push(c)}
 v.push(v.reduce((a,c,i)=>a+c*(i||1),0)%103);return v} // 시작 B(104) · 글자들 · 검사값(자리 가중 합 mod 103)
/* 석판에 새긴 모양(캔버스): 밝은 턱 + 검은 홈, 맨 위에 레일. 폰은 이 화소를 읽는다 */
function carve(cv,tx,seed){const v=enc128(tx),r=rng(seed^0x9e3779b9),n=v.length*11+13+2*QZ,x=(cv.width=n*MX,cv.height=20*UY,cv.getContext('2d')),
  R=(c,o,X,Y,W,H)=>{x.globalAlpha=o;x.fillStyle=c;x.fillRect(X*MX,Y*UY,W*MX,H*UY)};let p=QZ;
 [...v.map(c=>C128[c]),STOP].forEach((ws,k,a)=>{const h=k&&k<a.length-1?14:16; // 시작·끝 무늬만 조금 길게
  ws.forEach((w,i)=>{if(i%2===0){const y=20-h;R('#fff',.16,p+.3,y+.8,w,h-.8);R('#000',.8+r()*.18,p,y,w,h);R('#000',.6,p,y,w,1.4)}p+=w})});
 R('#fff',.16,.3,.7,n,1.6);R('#000',.9,0,0,n,1.6)}
/* 화소 → 글자. 어디에 무엇이 있는지는 받지 않는다: 밝기 → 어둡고 밝은 구간의 폭 → 무늬(무늬마다 11칸으로 맞춤) → 시작 B · 끝 무늬 · 검사값.
   row128(c,w): c = 밝기 한 줄(0~255, 길이 w). 돌려주는 값: 읽었으면 {t:글자, a:시작 x, b:끝 x}, 못 읽었으면 {n:명암이 바뀐 횟수}.
   dec128(d,w,y,h): d = RGBA 화소(가로 w)의 y 줄부터 h 줄을 세로로 평균해 row128 에 넘긴다 */
const E128=C128.map(p=>[p[0]+p[1],p[1]+p[2],p[2]+p[3],p[3]+p[4],p[0]+p[2]+p[4]]); // 이웃한 막대+빈칸의 합(홈이 조금 굵게·가늘게 보여도 그대로) + 막대 폭의 합
function dec128(d,w,y,h){const c=new Float32Array(w);for(let j=0,i=y*w*4;j<h;j++)for(let x=0;x<w;x++,i+=4)c[x]+=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/h;return row128(c,w)}
function row128(c,w){
 const p=new Float32Array(w);for(let x=0;x<w;x++)p[x]=(c[x&&x-1]+c[x]+c[x<w-1?x+1:x])/3; // 가로 3px 평균(돌결의 잡티를 누름)
 /* 문턱: 밝기 분포를 둘로 가장 잘 가르는 값(오츠) */
 const hs=new Uint16Array(256);let sum=0;for(let x=0;x<w;x++){const v=p[x]+.5|0;hs[v]++;sum+=v}
 let T=0,bv=-1,n0=0,s0=0;for(let t=0;t<255;t++){n0+=hs[t];s0+=t*hs[t];if(!n0||n0===w)continue;const m0=s0/n0,m1=(sum-s0)/(w-n0),q=n0*(w-n0)*(m1-m0)*(m1-m0);if(q>bv){bv=q;T=t+.5}}
 const run=[],at=[],dk0=p[0]<T;let dk=dk0,n=0;
 for(let x=0;x<w;x++){const k=p[x]<T;if(k!==dk){run.push(n);at.push(x-n);dk=k;n=0}n++}run.push(n);at.push(w-n);
 const N=run.length,span=(i,c)=>{let s=0;for(let j=0;j<c;j++)s+=run[i+j];return s},
  sym=i=>{const m=span(i,6)/11,e=[0,1,2,3].map(j=>(run[i+j]+run[i+j+1])/m),bs=(run[i]+run[i+2]+run[i+4])/m;let best=-1,bd=9,sd=9;
   for(let v=0;v<106;v++){const q=E128[v],dd=Math.abs(e[0]-q[0])+Math.abs(e[1]-q[1])+Math.abs(e[2]-q[2])+Math.abs(e[3]-q[3])+Math.abs(bs-q[4])*.5;if(dd<bd){sd=bd;bd=dd;best=v}else if(dd<sd)sd=dd}
   return bd<1.3&&sd-bd>.35?best:-1},
  end=i=>{const m=span(i,7)/13;return STOP.every((s,j)=>Math.abs(run[i+j]/m-s)<.6)};
 for(let i=dk0?2:1;i+13<N;i+=2){ // i = 어두운 구간. 앞에 밝은 빈 자리(2칸 넘게)가 있고 시작 B 무늬여야 한다
  if(run[i-1]<span(i,6)/11*2||sym(i)!==104)continue;
  const v=[104];let j=i+6,ok=0;
  for(;j+7<N&&v.length<40;j+=6){if(end(j)){ok=run[j+7]>=span(j,7)/13*2;break}const s=sym(j);if(s<0||s>102)break;v.push(s)} // 끝 무늬 뒤에도 밝은 빈 자리가 있어야(틀 안에 다 들어와야) 한다
  if(!ok||v.length<3)continue;
  const chk=v.pop();if(v.reduce((a,c,k)=>a+c*(k||1),0)%103!==chk||v.some((c,k)=>k&&c>94))continue; // 검사값이 맞고, 글자 자리에 기능 부호가 없어야
  return{t:v.slice(1).map(c=>String.fromCharCode(c+32)).join(''),a:at[i],b:at[j+6]+run[j+6]}}
 return{n:N}}
/*ROUGH-BEGIN*/
/* 거친 외곽선: W×H 사각형 안쪽에 시계 방향 다각형. u = 깨짐 크기 배율(큰 석판은 크게). 아랫변은 바코드 자리라 3px 넘게 안 깎음 */
const r1=p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10];
function outline(seed,CW,CH,u=1){
 const r=rng(seed^0x2f6e2b1),R=(a,b)=>a+r()*(b-a),len=[CW,CH,CW,CH],apex=[[0,0],[CW,0],[CW,CH],[0,CH]];
 const at=(q,s,d)=>q===0?[s,d]:q===1?[CW-d,s]:q===2?[CW-s,CH-d]:[d,CH-s];
 const brk=r()<.5?0:1;
 const cut=[0,1,2,3].map(i=>i===brk?[R(17,27)*u,R(16,25)*u]:i<2?[R(7,14)*u,R(7,14)*u]:[R(6,12.5),R(6,12.5)]);
 const side=[],F=[];
 for(let q=0;q<4;q++){
  const hz=q%2,s0=cut[q][hz],s1=len[q]-cut[(q+1)%4][hz],maxD=q===2?3:7.8*u,inD=q===2?5.2:11*u,dn=len[q]/((hz?321:230)*u); // dn = 변 길이에 맞춘 개수 배율
  let st=[],s=s0,d=R(0,1.2);
  while(s<s1-12*u){st.push({s,d});s+=R(18,42)*u;d=Math.min(q===2?2.2:2.2*u,Math.max(0,d+R(-1.05,1.05)*(q===2?1:u)))}
  st.push({s:s1,d:R(0,1.2)});
  const n=Math.floor(R(hz?1.7:.7,hz?4.8:3.3)*dn);
  for(let c=0;c<n;c++){
   const w=R(10,24)*u,a=R(s0+6*u,s1-6*u-w),b=a+w;
   if(a<s0+6*u||st.some(v=>v.chip&&v.s>a-10*u&&v.s<b+10*u))continue;
   const dep=q===2?R(2.4,maxD):R(3.1*u,maxD),V=[{s:a,d:R(0,.7)},{s:a+w*R(.22,.45),d:dep}];
   if(r()<.5)V.push({s:a+w*R(.58,.8),d:dep*R(.45,.95)});
   V.push({s:b,d:R(0,.7)});V.forEach(v=>v.chip=1);
   st=st.filter(v=>v.chip||v.s<a-4*u||v.s>b+4*u).concat(V);
   const di=Math.min(inD,dep+R(1.6,4.2)*(q===2?1:u));
   F.push({q,pts:V.map(v=>at(q,v.s,v.d)).concat([at(q,b-w*R(.05,.2),di*R(.45,.7)),at(q,a+w*R(.45,.7),di),at(q,a+w*R(.05,.18),di*R(.4,.7))])});
  }
  st.sort((x,y)=>x.s-y.s);
  for(let c=0,m=Math.floor(R(.6,2.6)*Math.max(1,dn));c<m;c++){
   const i=Math.floor(R(0,st.length-1)),a=st[i],b=st[i+1];if(a.chip||b.chip||a.fl)continue;a.fl=1;
   const di=Math.min(inD,R(2.2,5)*(q===2?1:u)),l=b.s-a.s;
   F.push({q,pts:[at(q,a.s,a.d),at(q,b.s,b.d),at(q,b.s-l*R(.1,.3),di*R(.5,.9)),at(q,a.s+l*R(.3,.6),di),at(q,a.s+l*R(.05,.2),di*R(.4,.8))]});
  }
  side.push(st.map(v=>at(q,v.s,v.d)));
 }
 const P=[];
 for(let q=0;q<4;q++){
  const A=side[(q+3)%4].at(-1),B=side[q][0],X=apex[q],n=q===brk?2+(r()<.5):1+(r()<.6);
  for(let j=1;j<=n;j++){const t=j/(n+1)+R(-.07,.07),cx=A[0]+(B[0]-A[0])*t,cy=A[1]+(B[1]-A[1])*t,f=q===brk?R(0,.17):R(.14,.5);P.push([cx+(X[0]-cx)*f,cy+(X[1]-cy)*f])}
  P.push(...side[q]);
 }
 for(let i=0;i<P.length;){const n=P.length,a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1; // 거의 일직선(0.4px 미만)인 점은 뺌
  Math.abs((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/l<.4?P.splice(i,1):i++}
 return{P:P.map(r1),F,cut}}
const normals=P=>P.map((p,i)=>{const q=P[(i+1)%P.length],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l,l]});
function inset(P,w){const n=P.length,N=normals(P);
 return P.map((p,i)=>{const a=N[(i+n-1)%n],b=N[i];let mx=a[0]+b[0],my=a[1]+b[1];const ml=Math.hypot(mx,my)||1;mx/=ml;my/=ml;const k=w*Math.min(2.5,1/Math.max(.2,mx*a[0]+my*a[1]));return[p[0]-mx*k,p[1]-my*k]})}
const inside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const tabCode=slug=>{const s=code(fnv(slug));return slug.slice(0,2).toUpperCase()+'-'+s.slice(0,4)+'-'+s.slice(4)};
export{C128,fnv,rng,enc128,carve,row128,outline,inset,inside,tabCode};
/* ExtrudeGeometry 는 앞뒤 뚜껑을 한 재질(0)로 묶는다(뒤가 먼저). 뒤 뚜껑은 옆면 재질(1)로 돌려 앞 그림이 뒤에 비치지 않게 한다 */
export function plainBack(geo){const[lid,side]=geo.groups,h=lid.count/2;geo.clearGroups();geo.addGroup(lid.start,h,1);geo.addGroup(lid.start+h,h,0);geo.addGroup(side.start,side.count,1);return geo}

/* 컴퓨터 화면의 작품 고르기: 카드 석판과 같은 돌로 만든 석판들이 방영 순서로 서 있고, 아래 바코드(막대 하나 = 작품 하나)를 끌어 넘긴다 */
import {shape,pattern,lines} from './card.js';import {inset,rng} from './stone.js';import {drawGlyph} from './glyph.js';
const W=360,H=480,N=6,$=i=>document.getElementById(i),mk=(n,c,t)=>{const q=document.createElement(n);if(c)q.className=c;if(t!==undefined)q.textContent=t;return q};
const im=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
/* 고대 문자 줄들을 그린 캔버스. h = 한 자 높이(px) */
export function words(L,h,color){const c=mk('canvas'),k=Math.min(2,devicePixelRatio||1)*1.25,st=h*.86,w=Math.max(...L.map(t=>t.length))*st,x=c.getContext('2d');c.width=w*k;c.height=L.length*h*1.12*k;c.style.aspectRatio=c.width+'/'+c.height;c.setAttribute('aria-hidden','true');x.scale(k,k);
 L.forEach((t,r)=>{const o=(w-t.length*st)/2;[...t].forEach((g,i)=>{drawGlyph(x,g,o+i*st+h*.1,r*h*1.12+h*.05,h*.94,color)})});return c}
/* 빈 돌 여섯 장(깨진 테두리·무늬가 저마다 다르다). 한 번만 만든다 */
let blanks=null;export const stones=()=>blanks??=(async()=>{const[stone,grain]=await Promise.all([im('/img/stone.webp'),im('/img/grain.webp')]);return Promise.all(Array.from({length:N},(_,i)=>new Promise(ok=>{const c=mk('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),b=mk('canvas').getContext('2d'),sh=shape(9001+i*97),k=W/480,path=P=>{x.beginPath();P.forEach((p,j)=>x[j?'lineTo':'moveTo'](...p));x.closePath()};
  x.scale(k,k);path(sh.o.P);x.save();x.clip();const g=x.createLinearGradient(150,0,330,640);g.addColorStop(0,'#8a9094');g.addColorStop(1,'#5c6165');x.fillStyle=g;x.fillRect(0,0,480,640);x.globalAlpha=.55;x.globalCompositeOperation='multiply';x.drawImage(stone,-i*30,-i*22,760,760);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.globalAlpha=.6;pattern(x,b,i%4,rng(sh.seed));x.globalAlpha=1;
  /* 글씨 자리는 갈아 낸 면: 금·패임이 글씨를 가리지 않는다 */
  const q=x.createLinearGradient(0,385,0,640);q.addColorStop(0,'#83898d00');q.addColorStop(.22,'#83898dcc');q.addColorStop(1,'#83898dcc');x.fillStyle=q;x.fillRect(0,385,480,255);
  for(const f of sh.o.F){x.beginPath();f.pts.forEach((p,j)=>x[j?'lineTo':'moveTo'](...p));x.fillStyle=f.q===0||f.q===3?'#ffffff3a':'#0007';x.fill()}x.globalAlpha=.5;x.drawImage(grain,0,0,480,640);x.globalAlpha=1;
  /* 깎인 모서리: 위·왼쪽은 밝고 아래·오른쪽은 어둡다 */
  x.lineWidth=12;x.lineJoin='round';path(sh.o.P);x.save();x.translate(-3,-4);x.strokeStyle='#0009';x.stroke();x.restore();x.save();x.translate(4,5);x.lineWidth=5;x.strokeStyle='#ffffff40';x.stroke();x.restore();x.restore();
  c.toBlob(q=>ok(URL.createObjectURL(q)),'image/webp',.9)})))})();
export function makeStele({calm,pick,tick}){
 const box=$('works'),bar=$('reel'),bars=$('bars');let T=[],W_=[],cur=-1,want=0,acc=0,raf=0;
 const mid=()=>box.scrollLeft+box.clientWidth/2,cx=i=>T[i].offsetLeft+T[i].offsetWidth/2;
 const paint=()=>{raf=0;if(!T.length||!box.clientWidth)return;const m=mid(),w=T[0].offsetWidth;let best=0,bd=1e9;T.forEach((li,i)=>{const d=Math.abs(cx(i)-m);if(d<bd){bd=d;best=i}if(d<box.clientWidth)li.style.setProperty('--k',Math.max(0,1-d/(w*1.15)).toFixed(3))});
  if(best!==cur){if(cur>=0){T[cur].classList.remove('now');bars.children[cur].classList.remove('now');tick()}cur=best;T[cur].classList.add('now');bars.children[cur].classList.add('now');bar.value=cur;bar.setAttribute('aria-valuetext',`${W_[cur].ko}, ${W_[cur].year}년`)}};
 const later=()=>{raf||=requestAnimationFrame(paint)},go=(i,fast)=>{if(!T.length)return;want=Math.min(T.length-1,Math.max(0,i));box.scrollTo({left:cx(want)-box.clientWidth/2,behavior:fast||calm?'instant':'smooth'})};
 box.addEventListener('scroll',later,{passive:true});box.addEventListener('scrollend',()=>{want=cur});let bw=0;new ResizeObserver(()=>{const w=box.clientWidth;if(w&&w!==bw){bw=w;if(cur>=0)go(want,true);later()}}).observe(box);
 box.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();acc+=e.deltaMode?e.deltaY*40:e.deltaY;const n=Math.trunc(acc/90);if(n){acc-=n*90;go(want+n)}},{passive:false});
 bar.addEventListener('input',()=>go(+bar.value,true));
 $('list').addEventListener('keydown',e=>{if(e.target===bar||e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();go(want+(e.key==='ArrowLeft'?-1:1));T[want]?.firstChild.focus({preventScroll:true})});
 return{now:()=>cur,go,async fill(sp,W){W_=W;cur=-1;want=0;$('name').replaceChildren(words([sp.ko.replace(/[^가-힣]/g,'')],46,sp.light),mk('span','',sp.ko));
   $('count').textContent=W.length?`${W.length}작품, ${W[0].year}–${W.at(-1).year}`:'아직 자료가 없어요. 지금은 슈퍼전대·가면라이더·메탈히어로·프로젝트 레드·울트라맨만 있어요.';$('list').classList.toggle('none',!W.length);
   T=W.map((w,i)=>{const li=mk('li'),b=mk('button'),p=new Image(),j=mk('span','jp',w.jp),L=lines(w.read);li.style.setProperty('--i',Math.min(i,6));b.type='button';p.loading='lazy';p.alt='';p.src=w.paint;p.onerror=()=>{p.onerror=null;p.src=w.img};j.lang='ja';const g=words(L,34,'#0b0d0f');g.className='old';
    b.append(mk('span','yr',w.soon?w.year+' 방영 예정':w.year),p,g,mk('strong','',w.ko),j);b.addEventListener('click',()=>{go(i);pick(w,b)});li.append(b);return li});box.replaceChildren(...T);
   /* 바코드 자: 십 년이 바뀌는 곳에 그 막대의 해를 적는다(너무 붙으면 건너뛴다) */let last=-99;
   bars.replaceChildren(...W.map((w,i)=>{const s=mk('i');s.style.setProperty('--w',[1,2,1,3,2,1][(i*7+w.year)%6]);if((!i||Math.floor(w.year/10)!==Math.floor(W[i-1].year/10))&&(i-last)/W.length>.11){s.dataset.y=w.year;last=i}return s}));bar.max=Math.max(0,W.length-1);bar.value=0;box.scrollLeft=0;
   const S=await stones();T.forEach((li,i)=>li.style.setProperty('--stone',`url(${S[(i*5+(i/6|0))%N]})`))},
  /* 화면이 켜졌을 때: 자리를 재고 석판들이 차례로 솟는다 */
  show(rise){requestAnimationFrame(()=>{go(Math.max(0,cur),true);paint();if(rise&&!calm){box.classList.remove('up');void box.offsetWidth;box.classList.add('up')}})}}}

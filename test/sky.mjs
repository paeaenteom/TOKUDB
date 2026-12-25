/* 시각·날씨마다 바코드가 읽히는지: node test/sky.mjs 폭x높이 [배율] [날씨들=clear,rain,after] [시각들=07:15,12:30,16:45,22:30]
   조합마다 새로 열어 ① 첫 석판을 실제 흐름으로 읽고(건너뛰기 → read) ② 판 8개를 화면 화소 해독(readAim)으로 읽고 ③ REAL=판키 면 그 판을 마우스로 비춰 series 까지 간다.
   D=1월 1일부터 며칠(기본 358 = 12월 24일) · SHOT=1 캡처(test/out/sky폭_날씨_시각-*.png) · FREE=1 주사율에 안 묶고 재기 · SWEEP=분 하루 훑기 · FLOW=1 하루 동안 빛이 끊김 없이 이어지는지 · LOSE=1 그래픽 연결 끊김 되살리기 · 한 번에 2분 안쪽이 되게 날씨를 나눠 돌린다 */
import {chromium} from '@playwright/test';import fs from 'node:fs';
const [w,h]=process.argv[2].split('x').map(Number),E=process.env,W=(process.argv[4]||'clear,rain,after').split(','),TM=(process.argv[5]||'07:15,12:30,16:45,22:30').split(','),out='test/out';fs.mkdirSync(out,{recursive:true});
const CODE={dex:'DE-C0SH-6WDJ',sentai:'SE-TSCT-JTFZ',metal:'ME-9C6M-1H00',rider:'RI-5VAR-RDTQ',red:'RE-1XHZ-BPM9',ultra:'UL-8X0C-9AZX',marvel:'MA-1T5E-8GYB',dc:'DC-CBG0-4DFJ',etc:'ET-DKDR-EY5R'},KEYS=Object.keys(CODE).slice(1);
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist',...(E.FREE?['--disable-frame-rate-limit','--disable-gpu-vsync']:[])]});let bad=0;
/* SWEEP=분: 한 번만 열어 하루를 그 간격으로 훑으며(날씨마다) 판 8개가 읽히는지 본다 */
if(E.SWEEP){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+process.argv[3]||1});await p.goto(`http://localhost:5199/?t=12:00&w=clear&d=${E.D||358}`);await p.waitForFunction(()=>document.body.dataset.state==='sand',null,{timeout:40000});await p.click('#skip');await p.waitForFunction(()=>document.body.dataset.state==='pick',null,{timeout:30000});await p.waitForTimeout(3600);
 for(const wx of W){const miss=[];let n=0;for(let m=0;m<1440;m+=+E.SWEEP){const t=`${m/60|0}:${String(m%60).padStart(2,'0')}`;await p.evaluate(a=>__dbg.sky(...a),[t,wx,E.D||358]);await p.waitForTimeout(220);const r=await p.evaluate(K=>K.map(k=>__dbg.read(k)),KEYS),x=KEYS.filter((k,i)=>r[i]!==CODE[k]);n++;if(x.length){miss.push(t+' '+x.join());bad++}}console.log(`${w}x${h} ${wx} 하루 훑기 ${n}번: ${miss.length?'못 읽음 '+miss.join(' · '):'모두 읽힘'}`)}
 await b.close();process.exit(bad?1:0)}
/* FLOW=1: 하루를 1분씩 넘기며 빛 값(세기·색·노출·안개·방향)이 한 번에 크게 뛰는 데가 없는지. 값마다 1분 사이 가장 큰 변화를 찍는다 */
if(E.FLOW){const p=await b.newPage({viewport:{width:w,height:h}});await p.goto(`http://localhost:5199/?t=0:00&w=clear&d=${E.D||358}`);await p.waitForFunction(()=>document.body.dataset.state==='sand',null,{timeout:40000});
 const N=['해·달 세기','해·달 빛(세기×색)','하늘빛 세기','하늘빛 색','땅빛 색','노출','안개 색','그림자 방향(×세기)','빛 자리'],AT=[0,1,4,5,8,11,12,15,18,21],LIM=[.25,.25,.08,.08,.08,.05,.08,.03,1e9];
 for(const wx of W){const r=await p.evaluate(async([wx,d])=>{const o=[];for(let m=0;m<=1440;m++){__dbg.sky(`${m/60|0}:${String(m%60).padStart(2,'0')}`,wx,d);await new Promise(requestAnimationFrame);o.push(__dbg.lit())}return o},[wx,+(E.D||358)]);
  const mx=N.map(()=>[0,0]);for(let m=1;m<r.length;m++)N.forEach((_,k)=>{let d=0;for(let i=AT[k];i<AT[k+1];i++)d=Math.max(d,k===1?Math.abs(r[m][i]*r[m][0]-r[m-1][i]*r[m-1][0]):k>6?Math.abs(r[m][i]-r[m-1][i])*Math.min(1,r[m][0],r[m-1][0]):Math.abs(r[m][i]-r[m-1][i]));if(d>mx[k][0])mx[k]=[d,m]});
  const over=N.filter((_,k)=>mx[k][0]>LIM[k]);if(over.length)bad++;console.log(`${over.length?'실패':'통과'} ${wx} 1분 사이 가장 큰 변화: `+N.slice(0,8).map((n,k)=>`${n} ${mx[k][0].toFixed(3)}@${mx[k][1]/60|0}:${String(mx[k][1]%60).padStart(2,'0')}`).join(' · ')+(over.length?' → 넘음 '+over.join():''))}
 await b.close();process.exit(bad?1:0)}
/* LOSE=1: 그래픽 연결을 일부러 끊었다 되살린 뒤(WEBGL_lose_context) 화면이 그대로 돌아오고 판 8개가 다시 읽히는지 */
if(E.LOSE){for(const wx of W){const t=TM[0],p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+process.argv[3]||1}),er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
  await p.goto(`http://localhost:5199/?t=${t}&w=${wx}&d=${E.D||358}`);await p.waitForFunction(()=>document.body.dataset.state==='sand',null,{timeout:40000});await p.click('#skip');await p.waitForFunction(()=>document.body.dataset.state==='pick',null,{timeout:30000});await p.waitForTimeout(3600);
  const shot=async n=>{const f=`${out}/lose${w}_${wx}-${n}.png`;return(await p.screenshot({path:f})).toString('base64')},A=await shot(0);
  await p.evaluate(()=>{window.__x=__dbg.gl().getExtension('WEBGL_lose_context');__x.loseContext()});await p.waitForTimeout(600);const lost=await p.evaluate(()=>__dbg.gl().isContextLost());await p.evaluate(()=>__x.restoreContext());await p.waitForTimeout(3000);const B=await shot(1);
  /* 두 캡처를 작게 줄여 견준다(비·물결은 움직이니 화소가 아니라 흐린 그림끼리) */
  const[m0,df]=await p.evaluate(async([A,B])=>{const px=async s=>{const i=new Image;i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=64;c.height=36;const g=c.getContext('2d');g.drawImage(i,0,0,64,36);return g.getImageData(0,0,64,36).data},a=await px(A),b=await px(B);let m=0,d=0;for(let i=0;i<a.length;i++)if(i%4<3){m+=a[i];d+=Math.abs(a[i]-b[i])}return[m/(a.length*.75),d/(a.length*.75)]},[A,B]);
  const r=await p.evaluate(K=>K.map(k=>__dbg.read(k)),KEYS),miss=KEYS.filter((k,i)=>r[i]!==CODE[k]),ok=lost&&!miss.length&&!er.length&&m0>8&&df<4;if(!ok)bad++;
  console.log(`${ok?'통과':'실패'} ${w}x${h} ${wx} ${t} 끊김 ${lost} · 평균 밝기 ${m0.toFixed(1)} · 전후 차 ${df.toFixed(2)}(255 중) · 판 ${8-miss.length}/8${miss.length?' 못 읽음 '+miss.join():''}${er.length?' 오류 '+JSON.stringify([...new Set(er)]):''}`);await p.close()}
 await b.close();process.exit(bad?1:0)}
for(const wx of W)for(const t of TM){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+process.argv[3]||1}),er=[],tag=`${out}/sky${w}_${wx}_${t.replace(':','')}`;
 p.on('pageerror',e=>er.push(e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error')er.push(m.text().slice(0,300))});
 await p.addInitScript(()=>{window.__s={};window.__g=[];window.__first='';let l=0;const f=n=>{const s=document.body?.dataset.state;if(s){__s[s]??=Math.round(n);if(s==='read'||s==='rise')__first=document.getElementById('code').textContent||__first;if(s==='pick')__g.push(n-l)}l=n;requestAnimationFrame(f)};requestAnimationFrame(f)});
 const to=(s,ms)=>p.waitForFunction(s=>document.body.dataset.state===s,s,{timeout:ms}).then(()=>1,()=>0);
 await p.goto(`http://localhost:5199/?t=${t}&w=${wx}&d=${E.D||358}`);await to('sand',40000);if(E.SHOT){await p.waitForTimeout(1500);await p.screenshot({path:tag+'-0.png'})}
 await p.click('#skip');const pick=await to('pick',30000);await p.waitForTimeout(3600);if(E.SHOT)await p.screenshot({path:tag+'-1.png'});
 const r=pick?await p.evaluate(K=>({first:__first,read:K.map(k=>__dbg.read(k)),world:{...__dbg.world,sun:'#'+__dbg.world.sun.getHexString()},dpr:__dbg.dpr()}),KEYS):{first:await p.evaluate(()=>__first),read:[]};
 const miss=KEYS.filter((k,i)=>r.read[i]!==CODE[k]),ok=r.first===CODE.dex&&!miss.length&&!er.length;if(!ok)bad++;
 let real='';if(E.REAL&&pick)for(const k of E.REAL.split(',')){const[x,y]=await p.evaluate(k=>__dbg.aim(k),k);await p.mouse.move(x+(w<800?14:6),y+(w<800?16:8),{steps:6});const s=await to('series',6000);real+=` 실제흐름 ${k}:${s?await p.textContent('#code'):'못 읽음'}`;if(!s)bad++;if(E.SHOT){await p.waitForTimeout(2600);await p.screenshot({path:`${tag}-2${k}.png`})}await p.click('#back');await to('pick',9000);await p.waitForTimeout(400)}
 await p.waitForTimeout(600);const g=(await p.evaluate(()=>__g)).sort((a,b)=>a-b),q=x=>g.length?+g[g.length*x|0].toFixed(1):0;
 console.log(`${ok?'통과':'실패'} ${w}x${h} ${wx} ${t} 첫 석판 ${r.first||'못 읽음'} · 판 ${KEYS.length-miss.length}/8${miss.length?' 못 읽음 '+miss.join():''}${real} · pick 프레임 중앙/95/99 ${q(.5)} ${q(.95)} ${q(.99)} · 배율 ${r.dpr?.toFixed(2)} · ${JSON.stringify(r.world,(k,v)=>typeof v==='number'?+v.toFixed(2):v)}${er.length?' · 오류 '+[...new Set(er)].join(' | '):''}`);await p.close()}
console.log(bad?`실패 ${bad}건`:'모두 통과');await b.close();process.exit(bad?1:0);

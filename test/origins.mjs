/* 연결 장면 + 고르기 + 라이더 시작 장면: node test/origins.mjs 폭x높이 [배율]. URL=주소(하늘 고정: http://localhost:5199/?t=12:00&w=clear) */
import {chromium} from '@playwright/test';import fs from 'node:fs';
const [w,h]=process.argv[2].split('x').map(Number),out='test/out',tag=`o${w}_${(process.argv[4]||'rider').split(',')[0]}`;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+process.argv[3]||1}),er=[];
p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error')er.push(m.text().slice(0,1500))});p.on('crash',()=>er.push('crash'));
await p.addInitScript(()=>{window.__g=[];let l=0;const f=n=>{if(document.body?.dataset.state!=='load')__g.push([n-l,document.body?.dataset.state]);l=n;requestAnimationFrame(f)};requestAnimationFrame(f)});
const st=()=>p.evaluate(()=>document.body.dataset.state),to=(s,t=20000)=>p.waitForFunction(s=>document.body.dataset.state===s,s,{timeout:t}).then(()=>1,()=>{er.push('안 옴: '+s);return 0});let n=0;const snap=()=>process.env.NOSHOT?0:p.screenshot({path:`${out}/${tag}-${n++}.png`});
const back=(process.env.BACK||'').split(',').filter(Boolean).map(Number);if(process.env.CPU)await(await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate',{rate:+process.env.CPU});const t0=Date.now();await p.goto(process.env.URL||'http://localhost:5199/');await to('sand');console.log('첫 화면',Date.now()-t0);await p.click('#skip');await to('wake');await p.waitForTimeout(900);await snap();await p.waitForTimeout(700);await snap();
if(await to('pick')===1){await p.waitForTimeout(3600);await snap();
 const pos=i=>p.evaluate(i=>__dbg.aim(i),i);
 {const[x,y]=await pos('rider');await p.mouse.move(x,y+90);await p.mouse.click(x,y+90);await p.waitForTimeout(700);console.log('판 몸통 클릭 후',await st(),'(pick 이어야 함)')}
 for(const i of (process.argv[4]||'rider').split(',')){const[x,y]=await pos(i);await p.mouse.move(x+(w<800?14:6),y+(w<800?16:8),{steps:6});if(await to('series',5000)!==1){console.log('못 읽음',i);await snap();continue}console.log('읽음',await p.textContent('#code'),await p.textContent('#hint'));
  if(back.length){await p.waitForTimeout(back.shift());await snap()} // BACK=1700,3800 : 장면 도중에 돌아가기
  else if(process.env.AT){let q=0;for(const t of process.env.AT.split(',').map(Number)){await p.waitForTimeout(t-q);q=t+120;await snap()}} // AT=1900,2600 : 읽은 뒤 이 때마다 캡처
  else if(i==='sentai')for(const t of[1500,600,500,550,850,700,650,350,300,2600]){await p.waitForTimeout(t);await snap()}
  else if(i!=='rider'){await p.waitForTimeout(i==='etc'?3600:10600);await snap()}
  else for(const t of[2300,2800,1300,2600]){await p.waitForTimeout(t);await snap()}
  await p.click('#back');await p.waitForTimeout(700);await snap();await to('pick');await p.waitForTimeout(300);if(process.env.BACK)await snap();if(process.env.MEM)console.log('  ',((Date.now()-t0)/1000).toFixed(0)+'초',await p.evaluate(()=>Math.round(performance.memory.usedJSHeapSize/1e6)+'MB'),await p.evaluate(()=>JSON.stringify(__dbg.info())))}}
const g=await p.evaluate(()=>__g);for(const s of['wake','pick','series']){const a=g.filter(x=>x[1]===s).map(x=>x[0]).sort((a,b)=>a-b);if(a.length)console.log(s,'프레임 중앙/95/99/최대',...[.5,.95,.99].map(q=>a[a.length*q|0].toFixed(1)),a.at(-1).toFixed(1))}
{let t=0;const L=g.flatMap(x=>{t+=x[0];return x[0]>100?[x[1]+' '+(t/1000).toFixed(1)+'초째 '+x[0].toFixed(0)+'ms']:[]});if(L.length)console.log('긴 멈춤',L.join(' · '))}
console.log('오류',[...new Set(er)]);await b.close();

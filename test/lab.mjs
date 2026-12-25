/* 연구실: node test/lab.mjs 폭x높이 배율 판키들. AT=ms들(누른 뒤 캡처), CALM=1(동작 줄이기), SKIP=1(건너뛰기), QUIT=ms(도중 돌아가기), CPU=배율, Q=주소 뒤에 붙일 말(예: Q='day=0&rain=1&wet=1' 밤비) */
import {chromium} from '@playwright/test';import fs from 'node:fs';
const [w,h]=process.argv[2].split('x').map(Number),out='test/out',E=process.env;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+process.argv[3]||1,reducedMotion:E.CALM?'reduce':'no-preference'}),er=[];
p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'||/THREE/.test(m.text()))er.push(m.text().slice(0,900))});
await p.addInitScript(()=>{window.__g=[];let l=0;const f=n=>{__g.push([n-l,(document.body?.dataset.state||'')+(document.body?.classList.contains('dark')?'(어두움)':'')]);l=n;requestAnimationFrame(f)};requestAnimationFrame(f)});
const to=(s,t=20000)=>p.waitForFunction(s=>document.body.dataset.state===s,s,{timeout:t}).then(()=>1,()=>{er.push('안 옴: '+s);return 0}),hint=()=>p.textContent('#hint'),mid=k=>p.evaluate(k=>{const[x,y]=__dbg.aim(k);return[x,y+90]},k);
if(E.CPU)await(await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate',{rate:+E.CPU});
await p.goto('http://localhost:5199/'+(E.Q?'?'+E.Q:''));if(!E.CALM){await to('sand');await p.click('#skip')}await to('pick');await p.waitForTimeout(3600);
for(const k of(process.argv[4]||'ultra').split(',')){const[x,y]=await p.evaluate(k=>__dbg.aim(k),k);await p.mouse.move(x+(w<800?14:6),y+(w<800?16:8),{steps:6});if(!await to('series',6000))continue;
 await p.waitForTimeout(600);if(!E.CALM){const[a,c]=await mid(k);await p.mouse.click(a,c);if(await p.evaluate(()=>document.body.dataset.state)!=='series')er.push('장면 도중에 눌렸는데 넘어감')}
 await p.waitForFunction(()=>/한 번 더/.test(document.getElementById('hint').textContent),null,{timeout:16000});{const[a,c]=await mid(k);await p.mouse.click(a,c)}if(!await to('carry',1500))continue;
 let n=0,q=0;const t0=Date.now(),snap=()=>p.screenshot({path:`${out}/lab${w}_${k}-${n++}.png`});if(E.SKIP)await p.click('#skip');
 if(E.QUIT){await to('lab');await p.waitForTimeout(+E.QUIT)}else{for(const t of(E.AT||'').split(',').filter(Boolean).map(Number)){await p.waitForTimeout(Math.max(0,t-(Date.now()-t0)));await snap()}await to('desk',22000);await p.waitForTimeout(500);await snap()}
 console.log(k,await p.evaluate(()=>document.body.dataset.state),'|',await hint(),'| 메모리',JSON.stringify(await p.evaluate(()=>__dbg.info())));await p.click('#back');await p.waitForTimeout(1300);await snap();await to('pick');await p.waitForTimeout(500);await snap()}
const g=await p.evaluate(()=>__g);for(const s of['pick','series','carry','lab','desk']){const a=g.filter(x=>x[1]===s).map(x=>x[0]).sort((a,b)=>a-b);if(a.length)console.log(s,'중앙/95/99/최대',...[.5,.95,.99].map(q=>a[a.length*q|0].toFixed(1)),a.at(-1).toFixed(1))}
{let s=0;console.log('긴 멈춤',g.flatMap(x=>{s+=x[0];return x[0]>60&&x[1]!=='load'&&x[1]!=='sand'?[x[1]+' '+(s/1000).toFixed(1)+'초째 '+x[0].toFixed(0)+'ms']:[]}).join(' · ')||'없음')}
console.log('연구실 들어갈 때 어두운 시간 합 ms',Math.round(g.filter(x=>/^(carry|lab)\(어두움\)/.test(x[1])).reduce((a,x)=>a+x[0],0)));console.log('해상도 배율(줄었으면 느렸다는 뜻)',await p.evaluate(()=>(document.getElementById('c').width/innerWidth).toFixed(2)));console.log('오류',[...new Set(er)]);await b.close();

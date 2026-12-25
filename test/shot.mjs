/* 화면 찍기: node test/shot.mjs 폭x높이 [drag] — 혼자 두거나(바람) 끌어서 쓸며 단계별로 찍고, 프레임 간격을 잰다 */
import {chromium} from '@playwright/test';import fs from 'node:fs';
const [w,h]=(process.argv[2]||'1872x993').split('x').map(Number),mode=process.argv[3]||'wind',tag=`${w}-${mode}`,out='test/out';fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'msedge',headless:!process.env.HEAD,args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:w<500?2:1});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.text().slice(0,900))});
const st=()=>p.evaluate(()=>document.body.dataset.state),t0=Date.now();
await p.goto(process.env.URL||'http://localhost:5199/');await p.waitForFunction(()=>document.body.dataset.state!=='load',null,{timeout:20000});console.log('첫 화면',Date.now()-t0,'ms');
await p.evaluate(()=>{window.__g=[];let l=performance.now();const f=n=>{__g.push(n-l);l=n;requestAnimationFrame(f)};requestAnimationFrame(f)});
await p.waitForTimeout(1100);await p.screenshot({path:`${out}/${tag}-0.png`});
let shots=1;const snap=async()=>p.screenshot({path:`${out}/${tag}-${shots++}.png`});
if(mode==='drag'){for(let k=0;k<6&&await st()==='sand';k++){for(let i=0;i<7&&await st()==='sand';i++){const y=h*(.3+.4*i/6);await p.mouse.move(w*.14,y);await p.mouse.down();await p.mouse.move(w*.86,y+8,{steps:14});await p.mouse.up();if(k===0&&i===3)await snap()}if(k===0)await snap()}}
else{for(let i=0;i<3;i++){await snap();await p.waitForTimeout(650)}}
await p.waitForFunction(()=>document.body.dataset.state!=='sand',null,{timeout:12000}).catch(()=>{errs.push('바코드를 못 읽음')});console.log('읽음',await st(),Date.now()-t0);await p.waitForTimeout(500);await snap();
await p.waitForTimeout(1900);await snap();await p.waitForTimeout(1200);await snap();
await p.waitForFunction(()=>document.body.dataset.state==='pick',null,{timeout:15000}).catch(()=>errs.push('안으로 못 들어감'));await p.waitForTimeout(700);await snap();
const g=(await p.evaluate(()=>__g)).slice(3).sort((a,b)=>a-b),q=x=>g[Math.floor(g.length*x)]?.toFixed(1);
console.log(tag,'끝',await st(),'코드',await p.textContent('#code'),'프레임 중앙/95%/99%/최대',q(.5),q(.95),q(.99),g.at(-1)?.toFixed(1),'오류',errs.length,errs.slice(0,4));await b.close();

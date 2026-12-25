/* 빨리 끝나는 기능 확인: 건너뛰기 · 동작 줄이기 · WebGL 없음 */
import {chromium} from '@playwright/test';
const U=process.env.URL||'http://localhost:5199/',A=['--use-angle=d3d11','--ignore-gpu-blocklist'],b=await chromium.launch({channel:'msedge',args:A}),b2=await chromium.launch({channel:'msedge',args:['--disable-gpu','--disable-3d-apis']});
const open=async(br,o)=>{const p=await br.newPage({viewport:{width:1000,height:600},...o});await p.goto(U);await p.waitForFunction(()=>document.body.dataset.state!=='load',null,{timeout:25000});return p},st=p=>p.evaluate(()=>document.body.dataset.state),wait=p=>p.waitForFunction(()=>document.body.dataset.state==='pick',null,{timeout:25000}).then(()=>true,()=>false);
await Promise.all([
 (async()=>{const p=await open(b,{}),t=Date.now();await p.click('#skip');console.log('건너뛰기',await wait(p),Date.now()-t,'ms',await p.textContent('#code'))})(),
 (async()=>{const p=await open(b,{reducedMotion:'reduce'}),t=Date.now();console.log('동작 줄이기',await wait(p),Date.now()-t,'ms')})(),
 (async()=>{const p=await b2.newPage();await p.goto(U);await p.waitForSelector('#nogl:not([hidden])',{timeout:15000});console.log('WebGL 없음 → 대체 화면 보임')})().catch(e=>console.log('WebGL 없음 실패',e.message.slice(0,100)))]);
await b.close();await b2.close();

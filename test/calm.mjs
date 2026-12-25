/* 동작 줄이기 설정에서 판 고르기: node test/calm.mjs */
import {chromium} from '@playwright/test';
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1335,height:768},reducedMotion:'reduce'}),er=[];p.on('pageerror',e=>er.push(e.message));
const to=s=>p.waitForFunction(s=>document.body.dataset.state===s,s,{timeout:15000}).then(()=>1,()=>{er.push('안 옴: '+s)});
await p.goto('http://localhost:5199/');await to('pick');await p.waitForTimeout(800);
for(const k of['sentai','rider']){const[x,y]=await p.evaluate(k=>__dbg.aim(k),k);await p.mouse.move(x+6,y+8,{steps:5});await to('series');await p.waitForTimeout(3000);await p.screenshot({path:`test/out/calm-${k}.png`});console.log(k,await p.textContent('#code'),await p.textContent('#hint'));await p.click('#back');await to('pick');await p.waitForTimeout(300)}
console.log('오류',er);await b.close();

/* 슈퍼전대 조각이 날아가는 구간만 촘촘히: node test/fly.mjs 폭x높이 → test/out/fly폭-N.png */
import {chromium} from '@playwright/test';
const [w,h]=process.argv[2].split('x').map(Number),b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:w,height:h}}),er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error')er.push(m.text().slice(0,300))});
const to=s=>p.waitForFunction(s=>document.body.dataset.state===s,s,{timeout:20000});let n=0;
await p.goto('http://localhost:5199/');await to('sand');await p.click('#skip');await to('pick');await p.waitForTimeout(3600);
for(let r=0;r<2;r++){const[x,y]=await p.evaluate(()=>__dbg.aim('sentai'));await p.mouse.move(x+(w<800?14:6),y+(w<800?16:8),{steps:6});await to('series');await p.waitForTimeout(2050);for(let i=0;i<6;i++){await p.screenshot({path:`test/out/fly${w}-${n++}.png`});await p.waitForTimeout(90)}await p.click('#back');await to('pick');await p.waitForTimeout(400)}
console.log(w,'오류',er);await b.close();

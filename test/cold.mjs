/* 처음 온 사람처럼: 그래픽 드라이버가 처음 보는 셰이더로 바꿔서 로딩을 잰다. node test/cold.mjs [바꿀 파일들] */
import {chromium} from '@playwright/test';
const F={'focus.js':['*.02*c.y',n=>`*.02${n}*c.y`],'sand.js':['(1.5+2.5*hd)',n=>`(1.5${n}+2.5*hd)`],'slab.js':['on*1.15;',n=>`on*1.15${n};`]},W=(process.argv[2]||Object.keys(F).join()).split(',');
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1872,height:993}});
for(const f of W)await p.route('**/src/'+f+'*',async r=>{const a=await r.fetch(),t=await a.text(),n=String(Date.now()%1e6).padStart(6,'0');if(!t.includes(F[f][0]))console.log('못 바꿈',f);await r.fulfill({response:a,body:t.replaceAll(F[f][0],F[f][1](n))})});
await p.goto('http://localhost:5199/');await p.waitForFunction(()=>document.body.dataset.state==='sand',null,{timeout:55000});await p.waitForTimeout(400);console.log(W.join(),JSON.stringify(await p.evaluate(()=>__dbg.MK)));await b.close();

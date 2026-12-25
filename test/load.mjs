/* 로딩 단계별 시간(누적 ms): node test/load.mjs [횟수] */
import {chromium} from '@playwright/test';
for(let i=0;i<(+process.argv[2]||2);i++){const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1872,height:993}});await p.goto('http://localhost:5199/');await p.waitForFunction(()=>document.body.dataset.state==='sand',null,{timeout:40000});await p.waitForTimeout(400);console.log(JSON.stringify(await p.evaluate(()=>__dbg.MK)));await b.close()}

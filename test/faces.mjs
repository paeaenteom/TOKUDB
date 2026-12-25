/* 판 앞면 그림만 모아 보기: node test/faces.mjs → test/out/faces.png */
import {chromium} from '@playwright/test';
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1700,height:1400}});p.on('pageerror',e=>console.log(e.message));await p.goto('http://localhost:5199/');await p.waitForFunction(()=>document.body.dataset.state==='sand',null,{timeout:30000});
await p.evaluate(()=>{const d=document.createElement('div');d.id='F';d.style.cssText='position:fixed;inset:0;z-index:99;background:#222;display:grid;grid-template-columns:repeat(4,1fr);gap:4px';for(const m of __dbg.faces()){m.style.cssText='width:100%;height:698px;object-fit:contain';d.append(m)}document.body.append(d)});
await p.screenshot({path:'test/out/faces.png'});await b.close();

/* 바코드 자리만 싹 치우고, 읽는 카메라가 본 밝기 줄을 그림으로 저장 */
import {chromium} from '@playwright/test';import fs from 'node:fs';
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1440,height:800}});
await p.goto('http://localhost:5199/');await p.waitForFunction(()=>document.body.dataset.state==='sand');
const r=await p.evaluate(async()=>{const d=__dbg;const covered=d.readBar();for(const k of d.barCells)d.bed.S[k]=0;d.bed.dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const t=d.readBar();
 const c=document.createElement('canvas');c.width=1200;c.height=300;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1200,300);x.beginPath();d.row.forEach((v,i)=>x.lineTo(i,260-v));x.stroke();return{covered,t,url:c.toDataURL()}});
fs.mkdirSync('test/out',{recursive:true});fs.writeFileSync('test/out/row.png',Buffer.from(r.url.split(',')[1],'base64'));console.log('덮였을 때:',JSON.stringify(r.covered),'치웠을 때:',JSON.stringify(r.t));await b.close();

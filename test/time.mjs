/* 화면을 찍지 않고 실제 걸리는 시간·프레임만 잰다: node test/time.mjs 폭x높이 [배율] */
import {chromium} from '@playwright/test';
const [w,h]=process.argv[2].split('x').map(Number),b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist',...(process.env.FREE?['--disable-frame-rate-limit','--disable-gpu-vsync']:[])]}),p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+process.argv[3]||1}); // FREE=1: 화면 주사율에 안 묶고 실제 그리는 시간을 잰다
const er=[];p.on('pageerror',e=>er.push(e.message));p.on('crash',()=>er.push('crash'));
await p.addInitScript(()=>{window.__s={};window.__g=[];window.__c=[];let l=0,q='';const f=n=>{const s=document.body?.dataset.state;if(s&&s!==q){__s[s]=Math.round(n);q=s}if(q&&q!=='load')__g.push([n-l,Math.round(n)]);l=n;if(window.__dbg&&q==='sand'&&__g.length%60===0)__c.push(+__dbg.cover().toFixed(3));requestAnimationFrame(f)};requestAnimationFrame(f)});
await p.goto(process.env.URL||'http://localhost:5199/');await p.waitForFunction(()=>document.body.dataset.state==='pick',null,{timeout:30000}).catch(()=>er.push('시간 초과'));
const r=await p.evaluate(()=>({s:__s,g:__g,c:__c})),g=r.g.map(x=>x[0]).sort((a,b)=>a-b),q=x=>+g[g.length*x|0].toFixed(1);
console.log(w+'x'+h,'단계(ms)',JSON.stringify(r.s),'프레임 중앙/95/99/최대',q(.5),q(.95),q(.99),+g.at(-1).toFixed(1),'33ms 넘음',r.g.filter(x=>x[0]>33).map(x=>x.map(Math.round).join('@')).join(' '),'오류',er);console.log('바코드 위 모래',r.c.join(' '));await b.close();

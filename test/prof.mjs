/* 연구실을 불러오는 동안 무엇이 오래 붙잡나: node test/prof.mjs */
import {chromium} from '@playwright/test';
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1335,height:768}}),c=await p.context().newCDPSession(p);
await p.goto('http://localhost:5199/');await p.waitForFunction(()=>document.body.dataset.state==='sand');await p.click('#skip');await p.waitForFunction(()=>document.body.dataset.state==='wake',null,{timeout:20000});
await c.send('Profiler.enable');await c.send('Profiler.start');await p.waitForTimeout(6500);const{profile:P}=await c.send('Profiler.stop');
const by=new Map(P.nodes.map(n=>[n.id,n])),par=new Map();for(const n of P.nodes)for(const k of n.children||[])par.set(k,n.id);
const T={};P.samples.forEach((id,i)=>{const d=P.timeDeltas[i]/1000,n=by.get(id),f=n.callFrame.functionName;if(f==='(idle)'||f==='(program)')return;const seen=new Set();for(let k=id;k;k=par.get(k)){const q=by.get(k).callFrame,w=q.functionName+' '+q.url.split('/').pop().slice(0,24)+':'+q.lineNumber;if(!seen.has(w)){seen.add(w);(T[w]??=[0,0])[0]+=d}if(k===id)T[w][1]+=d}});
for(const[k,[a,s]]of Object.entries(T).sort((x,y)=>y[1][1]-x[1][1]).slice(0,14))console.log(s.toFixed(0).padStart(6)+'ms 자기 '+a.toFixed(0).padStart(6)+'ms 전체',k);await b.close();

/* 카드 돌을 여러 번 뽑아 바코드가 읽히는지 보고, 앞의 12장을 test/out/stones.png 로. node test/stones.mjs 횟수 */
import {chromium} from '@playwright/test';import fs from 'node:fs';fs.mkdirSync('test/out',{recursive:true});
const b=await chromium.launch({channel:'msedge'}),p=await b.newPage({viewport:{width:1480,height:1010}});await p.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel=stylesheet href=/src/style.css>'}));await p.goto('http://localhost:5199/blank'); // 첫 화면 3D 가 같이 돌면 몇 배 느리다

console.log(await p.evaluate(async N=>{const{makeCard}=await import('/src/card.js'),{row128,tabCode}=await import('/src/stone.js'),{WORKS}=await import('/src/works.js');
 const img=async u=>{if(!u)return null;const i=new Image();i.src=u;await i.decode();return i},[stone,grain]=await Promise.all(['/img/stone.webp','/img/grain.webp'].map(img)),all=Object.values(WORKS).flat(),card=makeCard({stone,grain}),bad=[],kinds={},T=[];let last='',same=0;
 await document.fonts.load('20px "Share Tech Mono"');document.body.innerHTML='';document.body.style.cssText='margin:0;background:#556;display:flex;flex-wrap:wrap;gap:6px';
 for(let i=0;i<N;i++){const w=i<12?all[[0,48,60,70,85,95,103,107,115,9,20,130][i]]:all[i*7%all.length],pic={logo:await img(w.paint),fig:await img(w.fig)},t=performance.now();card.aim(w,pic,'#ffd75e');card.fill(1);T.push(performance.now()-t);
  const k=card.look().split(':')[0];kinds[k]=(kinds[k]||0)+1;if(k===last)same++;last=k;const c=card.canvas,W=c.width,d=c.getContext('2d').getImageData(0,(c.height*(1-26/640))|0,W,8).data,r=new Float32Array(W);for(let x=0;x<W;x++)for(let j=0;j<8;j++)r[x]+=d[(j*W+x)*4]/8;
  if(row128(r.map(v=>Math.min(255,v*3)),W).t!==tabCode(w.slug))bad.push(w.id+' '+card.look());
  if(i<12){const q=document.createElement('canvas');q.width=360;q.height=480;q.style.width='240px';q.getContext('2d').drawImage(c,0,0,360,480);document.body.append(q)}}
 T.sort((a,b)=>a-b);return{뽑음:N,무늬:kinds,연속같음:same,안읽힘:bad,시간ms:[T[N>>1]|0,T.at(-1)|0]}},+process.argv[2]||60));
await p.screenshot({path:'test/out/stones.png'});await b.close();

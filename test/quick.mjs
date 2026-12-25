/* 연구실만 바로 띄워 찍기(사막 30초를 건너뜀): node test/quick.mjs 폭x높이 배율 판키 장면들…
   장면 = 쉼표로 이은 키=값. t=초(그 시각까지 1/60초씩 돌림) day rain wet(바깥 날씨) cam=x/y/z/tx/ty/tz(카메라 고정) view=1|2(가까이) inj=작품번호(카드 새김, 뒤에 more=초) out=초(카드를 꺼낸 뒤) pick=석판번호(뒤에 after=초 또는 pt=집은 뒤 초) name=파일이름 bench=장수(그리기 시간 평균) prof=초(시간을 흘리며 0.5초 묶음 평균/최대) resize=폭x높이(그 장면에서 창 크기를 바꿔 본다)
   예: node test/quick.mjs 1337x768 1.5 rider t=12,name=day t=12,day=0,rain=1,wet=1,name=night_rain "t=6,cam=7/4/3/4/3.1/0,name=plug"
   렌더러 설정은 main.js 와 같다. 최종 수치는 진짜 흐름(lab.mjs·data.mjs)으로 잴 것 */
import {chromium} from '@playwright/test';import fs from 'node:fs';
const [w,h]=process.argv[2].split('x').map(Number),key=process.argv[4]||'rider',shots=process.argv.slice(5).map(s=>Object.fromEntries(s.split(',').map(q=>q.split('=')))),out='test/out';fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+process.argv[3]||1,reducedMotion:process.env.CALM?'reduce':'no-preference'}),er=[];
p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'||/THREE/.test(m.text()))er.push(m.text().slice(0,900))});
await p.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=IBM+Plex+Sans+KR:wght@400;600&family=Share+Tech+Mono&display=swap" rel="stylesheet"><style>html,body{margin:0;height:100%;overflow:hidden;background:#000}canvas{position:fixed;inset:0;width:100%;height:100%}</style><canvas id=c></canvas>'}));
await p.goto('http://localhost:5199/blank'+(process.env.Q?'?'+process.env.Q:''));
const t0=Date.now(),made=await p.evaluate(async key=>(await import('/test/quick-page.js')).setup(key),key);
console.log(made,'불러오기까지',Date.now()-t0,'ms');let n=0;
for(const s of shots){const name=s.name||'q'+n;n++;const r=await p.evaluate(async s=>(await import('/test/quick-page.js')).shot(s),s);if(s.resize){const[a,c]=s.resize.split('x').map(Number);await p.setViewportSize({width:a,height:c});r.resized=await p.evaluate(async()=>(await import('/test/quick-page.js')).refit())}await p.screenshot({path:`${out}/quick${w}_${name}.png`});console.log(name,JSON.stringify(r))}
if(process.env.JS){console.log(JSON.stringify(await p.evaluate(fs.readFileSync(process.env.JS,'utf8'))));await p.screenshot({path:`${out}/quick${w}_js.png`})} // JS=파일: 장면 뒤에 그 파일의 식을 화면 안에서 돌려 본다(원인 찾기용)
console.log('오류',[...new Set(er)]);await b.close();

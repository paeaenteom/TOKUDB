/* 연구실 그림을 못 받을 때: 사막의 판으로 되돌아오고, 다시 누르면 들어가지는지: node test/lost.mjs */
import {chromium} from '@playwright/test';
const b=await chromium.launch({channel:'msedge',args:['--use-angle=d3d11','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1335,height:768}}),st=()=>p.evaluate(()=>document.body.dataset.state),to=(s,t=20000)=>p.waitForFunction(s=>document.body.dataset.state===s,s,{timeout:t});
await p.goto('http://localhost:5199/');await to('sand');await p.click('#skip');await to('pick');await p.waitForTimeout(3600);const[x,y]=await p.evaluate(()=>__dbg.aim('etc'));await p.mouse.move(x+6,y+8,{steps:5});await to('series');
const press=async()=>{const[a,c]=await p.evaluate(()=>__dbg.aim('etc'));await p.mouse.click(a,c+90)};
await p.waitForFunction(()=>/한 번 더/.test(document.getElementById('hint').textContent));await p.evaluate(()=>{const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');window.__src=d;Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){d.set.call(this,'/없는그림.webp')}})});
await press();await to('carry');await p.waitForTimeout(400);await to('series');console.log('실패 뒤',await st(),'|',await p.textContent('#hint'));await p.waitForTimeout(700);await p.screenshot({path:'test/out/lost.png'});
await p.evaluate(()=>Object.defineProperty(HTMLImageElement.prototype,'src',window.__src));await press();await to('desk',25000);console.log('다시 누름',await st());await b.close();

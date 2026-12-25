import test from 'node:test';import assert from 'node:assert/strict';
import {Bed} from '../src/bed.js';import {glyph} from '../src/glyph.js';import {C128,enc128,row128,tabCode} from '../src/stone.js';
test('쓸고 무너져도 모래 양은 그대로, 두께는 음수가 안 된다',()=>{
 const b=new Bed(6,6,.05);b.S.fill(.5);const t0=b.total();
 for(let k=0;k<20;k++){b.stroke(-2,-1+k*.1,2,-1+k*.1);b.relax()}
 assert.ok(Math.abs(b.total()-t0)/t0<1e-4);assert.ok(b.S.every(v=>v>=-1e-6))});
test('가파른 모래 기둥은 안식각(약 33도)까지 무너진다',()=>{
 const b=new Bed(5,5,.05);for(let z=-.5;z<.5;z+=.05)for(let x=-.5;x<.5;x+=.05)b.S[b.at(x,z)]=1;
 for(let k=0;k<600&&b.awake.some(Boolean);k++)b.relax();
 let mx=0;for(let j=1;j<b.nz-1;j++)for(let i=1;i<b.nx-1;i++){const p=j*b.nx+i;mx=Math.max(mx,Math.abs(b.S[p]-b.S[p+1])/b.cell)}
 const deg=Math.atan(mx)*180/Math.PI;assert.ok(deg>28&&deg<40,'최대 기울기 '+deg)});
test('석판 코드는 옛 등록부와 같고 바코드로 되읽히며, 막대가 가려지면 안 읽힌다',()=>{
 assert.equal(tabCode('dex'),'DE-C0SH-6WDJ');
 const px=[],put=(d,n)=>{for(let i=0;i<n*5;i++)px.push(d?20:200)};put(0,4);
 for(const c of enc128('DE-C0SH-6WDJ'))C128[c].forEach((w,i)=>put(i%2===0,w));
 [2,3,3,1,1,1,2].forEach((w,i)=>put(i%2===0,w));put(0,4);const r=Float32Array.from(px);
 assert.equal(row128(r,r.length).t,'DE-C0SH-6WDJ');r.fill(200,300,420);assert.equal(row128(r,r.length).t,undefined)});
test('고대 문자: 한글 11172자가 모두 새겨지고 서로 다른 모양이다',()=>{
 const seen=new Map();for(let i=0;i<11172;i++){const ch=String.fromCharCode(0xac00+i),g=glyph(ch),k=JSON.stringify(g);assert.ok(g.length);assert.ok(!seen.has(k),ch+' = '+seen.get(k));seen.set(k,ch)}});
test('소용돌이·폭발도 모래 양을 지키고 가운데가 파인다',()=>{
 const b=new Bed(8,8,.05);b.S.fill(1);const t0=b.total();for(let k=0;k<40;k++){b.swirl(0,0,1.5,.1,.2);b.relax()}const mid=b.h(0,0);assert.ok(mid<.8,'가운데 '+mid);
 b.blast(0,0,2,.8,.2);b.relax();assert.ok(Math.abs(b.total()-t0)/t0<1e-4);assert.ok(b.S.every(v=>v>=-1e-6))});
test('판을 다섯으로 나눠도 넓이가 그대로고 빈 조각이 없다',async()=>{const{splitFive,areaOf}=await import('../src/shards.js'),{outline,inset,inside,fnv}=await import('../src/stone.js'),P=inset(outline(fnv('sentai'),560,930,1.15).P,4.5),{cells}=splitFive(P),a=cells.map(areaOf),S=a.reduce((x,y)=>x+y);
 assert.equal(cells.length,5);assert.ok(Math.abs(S-areaOf(P))/areaOf(P)<.01,`${S} / ${areaOf(P)}`);assert.ok(a.every(v=>v>areaOf(P)*.06)&&[[280,372],[82,616],[214,616],[346,616],[478,616]].every((m,k)=>cells.every((c,i)=>inside(c,...m)===(i===k))),a.join())});
test('판 뒷면에는 앞 그림이 안 입혀진다',async()=>{const T=await import('three'),{plainBack}=await import('../src/stone.js');
 for(const bevelSegments of[1,2]){const g=plainBack(new T.ExtrudeGeometry(new T.Shape([[0,0],[2,0],[2,1],[1,2],[0,1]].map(p=>new T.Vector2(...p))),{depth:1,bevelEnabled:true,bevelThickness:.1,bevelSize:.1,bevelSegments,curveSegments:1})),n=g.attributes.normal;let f=0,b=0;
  for(const{start,count,materialIndex:m}of g.groups)for(let i=start;i<start+count;i++){if(n.getZ(i)>.99){f++;assert.equal(m,0)}else{if(n.getZ(i)<-.99)b++;assert.equal(m,1)}}assert.ok(f&&f===b)}});
test('시초의 판 여덟의 코드는 main.js 등록부와 같은 순서다',async()=>{const{ORIGINS}=await import('../src/specs.js'),fs=await import('node:fs'),m=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.equal(ORIGINS.length,8);ORIGINS.forEach((o,i)=>assert.match(m,new RegExp(`'${tabCode(o.slug)}':\\{ko:'[^']+',o:${i}\\}`)))});
test('작품 목록: 개수·방영 순서·로고 파일·코드가 맞고, 모든 이름이 고대 문자로 새겨진다',async()=>{const{WORKS}=await import('../src/works.js'),{lines}=await import('../src/card.js'),{ORIGINS}=await import('../src/specs.js'),fs=await import('node:fs');
 assert.deepEqual(Object.fromEntries(Object.entries(WORKS).map(([k,L])=>[k,L.length])),{sentai:49,rider:37,metal:17,red:3,ultra:30});const ids=new Set(['dex',...ORIGINS.map(o=>o.slug)].map(tabCode)),n0=ids.size;let n=0;
 for(const[k,L]of Object.entries(WORKS)){assert.ok(ORIGINS.some(o=>o.key===k));L.forEach((w,i)=>{n++;ids.add(tabCode(w.slug));assert.ok(!i||L[i-1].year<=w.year,w.ko);assert.ok(fs.existsSync(new URL('../public'+w.img,import.meta.url)),w.img);for(const f of[w.paint,w.fig])assert.ok(!f||fs.existsSync(new URL('../public'+f,import.meta.url)),f);assert.ok(!/[^가-힣 ]/.test(w.read.replace(/VS|[-!]/g,'')),w.read);const a=lines(w.read);assert.ok(a.length<3&&a.every(t=>t&&t.length<11&&[...t].every(c=>glyph(c).length)),w.read)})}
 assert.equal(ids.size,n0+n)});
test('캐릭터 자료: 작품이 있고, 코드로만 찾히며, 번호가 이어지고, 그림이 있고, 이름이 새겨진다',async()=>{const{CAST,castOf}=await import('../src/cast.js'),{SEATS}=await import('../src/times.js'),{ART}=await import('../tools/art-all.js'),fs=await import('node:fs'),{WORKS}=await import('../src/works.js'),S=new Set(Object.values(WORKS).flat().map(w=>w.slug));
 for(const[k,c]of Object.entries(CAST)){assert.ok(S.has(k),k);assert.equal(castOf(tabCode(k)),c);assert.ok(c.list.length<=SEATS,'책상 자리');c.list.forEach((o,i)=>{assert.ok(o.no?o.no===i+1:o.tag,o.ko);assert.equal(typeof ART[o.art]?.fg,'function',o.art);for(const q of['','-b'])assert.ok(fs.existsSync(new URL(`../public${o.pic}${q}.webp`,import.meta.url)),o.pic+q);assert.ok(o.jp);assert.match(o.ko,/^[가-힣]+( [가-힣]+)*$/)});assert.equal(new Set(c.list.map(o=>o.art)).size,c.list.length)}
 const C=Object.values(CAST).flatMap(c=>c.list.map(o=>o.code));assert.ok(C.every(c=>/^[A-Z]{2}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(c)));assert.equal(new Set([...C,...[...S].map(tabCode)]).size,C.length+S.size,'코드가 겹치면 안 된다');
 {const A=Object.values(CAST).flatMap(c=>c.list.map(o=>o.art));assert.equal(new Set(A).size,A.length,'그림 이름이 겹치면 안 된다')}assert.equal(CAST['metal-16'].list.length,14);assert.equal(CAST['metal-16'].list[0].code,'ME-KXE2-3M02','이미 알려 준 코드는 안 바뀐다');assert.equal(castOf(tabCode('metal-1')),null);assert.equal(castOf(''),null)});
test('폼·무기: 카부타크는 모든 캐릭터에 있고, 책상에 다 놓이고, 코드가 안 겹치고, 그림이 있고, 석판 코드로만 찾힌다',async()=>{const{CAST,KINDS,heroOf}=await import('../src/cast.js'),{SEATS}=await import('../src/times.js'),{ART}=await import('../tools/art-all.js'),{WORKS}=await import('../src/works.js'),fs=await import('node:fs'),H=Object.values(CAST).flatMap(c=>c.list),Q=[...new Map(H.flatMap(o=>o.kit).map(o=>[o.pic,o])).values()].filter(q=>{const h=H.find(o=>o.pic===q.pic);if(h)assert.equal(q.code,h.code,'이미 석판인 것은 같은 코드');return !h});
 for(const o of H){assert.equal(heroOf(o.code),o);assert.equal(new Set(o.kit.map(q=>q.art)).size,o.kit.length,o.ko);assert.deepEqual(o.kit.map(q=>KINDS.indexOf(q.kind)),o.kit.map(q=>KINDS.indexOf(q.kind)).sort(),o.ko+' 종류 순서');assert.ok(o.kit.length<SEATS,o.ko)}assert.ok(CAST['metal-16'].list.every(o=>o.kit.length));
 for(const q of Q){assert.ok(KINDS.includes(q.kind)&&q.jp,q.ko);assert.match(q.ko,/^[가-힣 ]+$/);assert.equal(typeof ART[q.art]?.fg,'function',q.art);for(const e of['','-b'])assert.ok(fs.existsSync(new URL(`../public${q.pic}${e}.webp`,import.meta.url)),q.pic+e);assert.equal(heroOf(q.code),null)}
 const all=[...H.map(o=>o.code),...Q.map(o=>o.code),...Object.values(WORKS).flat().map(w=>tabCode(w.slug))];assert.equal(new Set(all).size,all.length,'코드가 겹치면 안 된다');assert.equal(new Set(Q.map(o=>o.art)).size,Q.length);assert.equal(heroOf(''),null)});
test('카드 꽂기 시간표: 앞뒤 순서가 맞고 소리도 그 안에서 난다',async()=>{const S=await import('../src/times.js'),{castCues}=await import('../src/sound.js'),{default:M}=await import('../src/snd-list.js'),{TK}=S,v=['LID','LIFT','HOLD','SPIN','OVER','IN','READ','SHOW'].map(k=>TK[k]);
 assert.deepEqual(v,[...v].sort((a,b)=>a-b));assert.ok(TK.SPIN+TK.TURN<=TK.IN,'다 돌아선 뒤 꽂는다');assert.ok(TK.READ+S.ROW0+S.SEATS*S.ROW<TK.SHOW,'다 읽고 나서 새긴다');{const p=S.PK,w=['LIFT','HOLD','SPIN','OVER','IN','READ'].map(k=>p[k]);assert.deepEqual(w,[...w].sort((a,b)=>a-b));assert.ok(p.SPIN+p.TURN<=p.IN);assert.ok(S.kitShow(13)>p.READ+S.ROW0+13*S.ROW)}for(const[t,n]of [...Object.values(castCues(S)),...Object.values(castCues(S,[10]))].flat()){assert.ok(M[n],n);assert.ok(t>=0&&t<16,n+t)}});
test('카드 돌은 씨앗마다 모양이 다르고, 깨진 자리가 글씨·바코드를 안 파먹는다',async()=>{const{shape}=await import('../src/card.js'),{inside}=await import('../src/stone.js'),S=new Set();
 for(let i=0;i<300;i++){const{P}=shape(i*2654435761>>>0);S.add(JSON.stringify(P));for(const p of[[33,30],[447,30],[33,586],[447,586],[33,624],[447,624],[240,624]])assert.ok(inside(P,...p),`${i} ${p}`)}
 assert.equal(S.size,300)});
test('하늘: 해 방향은 길이 1 이고 낮엔 위·밤엔 아래, 날씨는 시각만으로 정해져 끊김 없이 이어진다',async()=>{const{sunAt,cloudAt,rainOf,soak,weatherAt}=await import('../src/sky.js');
 for(let m=0;m<1440;m+=7)for(const mo of[0,5,11]){const v=sunAt(new Date(2026,mo,21,m/60|0,m%60));assert.ok(Math.abs(Math.hypot(...v)-1)<1e-9)}
 for(const mo of[0,2,5,8,11]){const n=sunAt(new Date(2026,mo,21,12)),k=sunAt(new Date(2026,mo,21,0)),a=sunAt(new Date(2026,mo,21,9)),p=sunAt(new Date(2026,mo,21,15));assert.ok(n[1]>.5&&k[1]<-.5);assert.ok(n[0]<0,'낮의 해는 왼쪽(남쪽)');assert.ok(a[2]>0&&p[2]<0,'아침 해는 보는 사람 뒤(동쪽), 저녁 해는 판 너머(서쪽)')}
 const t0=Date.UTC(2026,5,1);let rain=0,clear=0,n=0;for(let t=t0;t<t0+60*864e5;t+=6e4){const c=cloudAt(t),d=Math.abs(cloudAt(t+1000)-c);assert.ok(c>=0&&c<=1&&d<2e-4,'1초에 '+d);n++;if(rainOf(c)>.03)rain++;if(c<.4)clear++}
 assert.ok(rain/n>.05&&rain/n<.35&&clear/n>.15,`비 ${rain/n} 맑음 ${clear/n}`);
 const s={wet:0,pud:0};soak(s,1,1,60);assert.equal(s.wet,1);assert.ok(s.pud>0&&s.pud<1);soak(s,0,0,600);assert.ok(s.wet<1&&s.wet>.5,'10분에 다 마르지 않는다');soak(s,0,1,1e5);assert.equal(s.wet,0);assert.equal(s.pud,0);
 assert.deepEqual(weatherAt(t0+123456),weatherAt(t0+123456));const w=weatherAt(t0);assert.ok(w.wet>=0&&w.wet<=1&&w.pud>=0&&w.pud<=1)});
test('소리 표의 이름은 모두 파일이 있고, 때는 장면 길이 안이며, 남는 파일이 없다',async()=>{
 const fs=await import('node:fs'),{CUES,labCues}=await import('../src/sound.js'),{default:M}=await import('../src/snd-list.js'),src=fs.readFileSync(new URL('../src/sound.js',import.meta.url),'utf8')+fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const all={...CUES,lab:labCues({LAND:3,PLUG:4.4,RUN:5.6,BOOT:7.2})};for(const[k,l]of Object.entries(all))for(const[t,n,g]of l){assert.ok(M[n],k+' '+n);assert.ok(Number.isFinite(t)&&t>=-1.1&&t<11,k+' '+n+' '+t);assert.ok(g>0&&g<=1.2)}
 const files=fs.readdirSync(new URL('../public/snd',import.meta.url)).map(f=>f.replace('.mp3','')).sort();assert.deepEqual(files,Object.keys(M).sort());
 for(const n of files)assert.ok(src.includes(`'${n}'`),'안 쓰는 소리 '+n)});

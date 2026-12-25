/* 사이트 소리 만들기: 아래 재료표를 earshot(공개 녹음을 바탕으로 새로 계산하는 도구)으로 굽고, 크기를 맞춰 public/snd/*.mp3 와 src/snd-list.js 로 낸다.
   node tools/sounds.mjs [이름들]   이름을 적으면 그것만 다시. 사이트 실행엔 필요 없다(결과 파일만 쓴다). 만든이 paeaenteom */
import {spawn,spawnSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const s=(sound,o={})=>({sound,...o}),low=(dur,hz,o={})=>({source:'noise',color:'brown',dur,lowpass:hz,...o}),air=(dur,o={})=>({source:'noise',color:'pink',dur,...o}),many=(count,gap,o={})=>({count,gap,...o});
/* 이름: [층들, 공간, 옵션]. loop = 이음매 없이 도는 소리(초) */
const S={
 /* 계속 나는 소리 */
 wind:[[s('wind/open',{dur:14,pitch:-2}),s('wind/mountain',{dur:14,pitch:-5,gain:-9})],'dry',{loop:12}],
 night:[[s('night/crickets',{dur:14,pitch:-14,lowpass:3000})],'dry',{loop:12}],
 rain:[[s('rain/leaves',{dur:12}),s('rain/street',{dur:12,gain:-6,lowpass:5000})],'dry',{loop:10}],
 roof:[[s('rain/roof',{dur:12,lowpass:1800,pitch:-3}),s('water/drop',{pitch:-4,gain:-6,scatter:{rate:1.3,dur:11,pitch:4,gain:9}})],'hall',{loop:10}],
 lab:[[s('space_hum/ship',{dur:12,pitch:-2}),s('room_tone/quiet',{dur:12,gain:-8}),low(12,90,{gain:-12})],'dry',{loop:10}],
 sand:[[s('broom/sweep',{pitch:-5,scatter:{rate:9,dur:6,pitch:2,gain:4,grain:.4}}),s('step/pebbles',{pitch:4,gain:-8,highpass:1500,scatter:{rate:22,dur:6,pitch:5,gain:8,grain:.12}}),air(6,{highpass:900,lowpass:6000,gain:-14})],'dry',{loop:5}],
 mill:[[s('whoosh/rope',{pitch:-4,scatter:{rate:7,dur:6,pitch:.6,gain:2}}),s('vacuum/cleaner',{pitch:-14,cut:[4,10.5],lowpass:700,gain:-9})],'dry',{loop:5}],
 /* 첫 석판 */
 scan:[[s('drill/electric',{dur:1.3,pitch:9,lowpass:3500,cut:[.6,1.9],fade_in:.08,fade_out:.15}),s('fly/buzz',{pitch:-5,cut:[.4,1.7],gain:-8,fade_out:.15})],'dry'],
 accept:[[s('switch/power_strip',{pitch:3}),s('lock/latch',{pitch:4,at:.09,gain:-3})],'room'],
 blip:[[s('tick/glass',{pitch:3}),s('toggle/rocker_on',{gain:-5})],'dry'],
 deny:[[s('buzzer/deny',{pitch:-4,lowpass:2500})],'room'],
 crack:[[s('break/rock',{pitch:-5}),s('ice/crack',{pitch:-9,gain:-3}),low(.6,110,{gain:-8,decay:.3})],'hall'],
 grind:[[s('drawer/wood',{pitch:-14,stretch:1.8}),s('break/rock',{pitch:-12,gain:-6,events:many(5,.6,{loose:.5})}),s('step/gravel',{pitch:-3,gain:-9,scatter:{rate:26,dur:3.3,pitch:4,gain:8}}),s('rumble/quake',{dur:3.5,pitch:-3,gain:-7,fade_in:.3,fade_out:.4})],'hall',{dur:3.8}],
 thud:[[s('heavy_drop/floor',{pitch:-9}),s('explosion/far',{pitch:-4,gain:-6,cut:[0,1.6],decay:.7}),s('step/gravel',{at:.05,pitch:-2,gain:-10,scatter:{rate:60,rate_to:5,dur:.9,pitch:4,gain:8}})],'hall',{dur:2.4}],
 pebble:[[s('step/stone',{pitch:3}),s('dice/throw',{pitch:-3,cut:[0,.3],gain:-6})],'dry',{dur:.4}],
 glyph:[[s('shine/blade',{pitch:-5}),s('fire/whoosh',{pitch:6,cut:[0,.6],decay:.25,gain:-9})],'hall',{dur:.9}],
 run:[[s('broom/sweep',{pitch:-2,cut:[0,1]}),s('water/sizzle',{pitch:-4,gain:-9,lowpass:5000}),s('whoosh/soft',{pitch:-4,gain:-4})],'dry',{dur:1.2}],
 emerge:[[s('drawer/wood',{pitch:-16,stretch:1.4}),s('step/gravel',{pitch:-2,gain:-5,scatter:{rate:40,rate_to:8,dur:1.9,pitch:4,gain:8}}),s('rumble/quake',{dur:2,pitch:-2,gain:-6,fade_in:.2,fade_out:.6})],'dry',{dur:2.2}],
 fly:[[s('whoosh/deep',{pitch:-4,stretch:1.6}),s('wind/gale',{dur:1.8,gain:-10,fade_in:.6,fade_out:.8})],'dry',{dur:2}],
 shed:[[s('step/pebbles',{pitch:3,scatter:{rate:60,rate_to:10,dur:2.2,pitch:5,gain:9,grain:.15}}),s('waves/sand',{dur:2.3,gain:-8,highpass:700,fade_out:.8})],'dry',{dur:2.5}],
 /* 가면라이더: 바람과 풍차 */
 vortex:[[s('wind/gale',{dur:5.3,level:[[0,-22],[3.6,-3],[5.1,0]],bend:[[0,-7],[5.1,3]]}),s('rumble/quake',{dur:5.3,gain:-5,level:[[0,-20],[5,0]]}),s('waves/sand',{dur:5.3,gain:-9,highpass:900,level:[[0,-18],[5,0]],spin:{rate:[1.2,6],depth:.6,shape:'smooth'}})],'dry',{dur:5.25}],
 burst:[[s('explosion/near',{pitch:-5}),s('whoosh_big/gust',{gain:-8}),s('step/gravel',{pitch:-1,at:.15,gain:-8,scatter:{rate:90,rate_to:6,dur:1.8,pitch:5,gain:9}}),low(1.2,90,{gain:-6,decay:.6})],'hall',{dur:3}],
 /* 슈퍼전대: 다섯으로 갈라졌다 하나로 */
 split:[[s('ice/crack',{pitch:-8,events:many(4,.19,{faster:1.4})}),s('break/rock',{pitch:-6,gain:-5,at:.35}),s('rumble/quake',{dur:1,gain:-6,level:[[0,-20],[.95,0]]})],'dry',{dur:1}],
 stab:[[s('knife/chop',{pitch:-6}),s('heavy_drop/floor',{pitch:-4,gain:-3}),s('step/gravel',{at:.03,gain:-8,scatter:{rate:70,rate_to:8,dur:.6,pitch:4,gain:8}})],'room',{dur:1.1}],
 gather:[[s('drawer/wood',{pitch:-10,gain:-3}),s('chain/rattle',{pitch:-12,gain:-10}),s('rumble/quake',{dur:1.15,level:[[0,-18],[1.1,0]]}),s('swell/air',{pitch:2,cut:[0,1.1],gain:-4})],'dry',{dur:1.15}],
 lockup:[[s('gate/metal',{pitch:-7,gain:-4}),s('heavy_drop/floor',{pitch:-9}),s('explosion/near',{pitch:-6,gain:-3}),s('break/rock',{pitch:-6,gain:-7,at:.04})],'hall',{dur:2.8}],
 /* 메탈히어로: 입자가 붙어 은빛 갑옷 */
 charge:[[s('drill/electric',{dur:.85,pitch:3,glide:9,gain:-3,lowpass:5000}),s('swell/air',{pitch:5,cut:[0,.85]}),s('fly/buzz',{pitch:-9,cut:[0,.85],gain:-7})],'dry',{dur:.82}],
 flash:[[s('switch/industrial',{pitch:-3,cut:[0,1.6]}),s('explosion/near',{pitch:-2,gain:-3}),s('sword/draw',{pitch:-3,at:.03,gain:-6}),s('water/sizzle',{highpass:2000,gain:-9})],'hall',{dur:2.2}],
 rewind:[[s('sword/draw',{reverse:true,pitch:-2,cut:[0,1]}),s('explosion/near',{reverse:true,pitch:-3,cut:[0,1],gain:-4}),s('record/scratch',{pitch:-4,gain:-8,events:many(2,.4)})],'dry',{dur:.95}],
 plate:[[s('coin/drop',{pitch:7,gain:-6,highpass:2500,scatter:{rate:20,rate_to:70,dur:3.5,pitch:5,gain:10,grain:.1}}),s('cabasa/hit',{pitch:3,scatter:{rate:30,rate_to:80,dur:3.5,pitch:4,gain:8}}),s('water/sizzle',{pitch:-2,gain:-9,stretch:2,highpass:1500}),s('swell/air',{pitch:-3,gain:-5,stretch:1.2})],'room',{dur:3.6}],
 steel:[[s('anvil/strike',{pitch:-8}),s('gate/metal',{pitch:-5,gain:-12}),s('sword/draw',{at:.15,pitch:-1,gain:-11}),low(.7,100,{gain:-8,decay:.35})],'hall',{dur:2.6}],
 /* PROJECT R.E.D.: 우주를 건너뜀 */
 orbit:[[s('whoosh/rope',{pitch:-9,events:many(6,.75)}),s('space_hum/ship',{dur:5,pitch:-5,gain:-5,fade_in:.4,fade_out:.4})],'hall',{dur:5}],
 warp:[[s('swell/air',{pitch:4,reverse:true,cut:[0,1.1],gain:-5}),s('whoosh/long',{pitch:-6}),s('explosion/far',{pitch:-2,gain:-6,cut:[0,1.2],decay:.5}),s('glass/tap',{pitch:-7,gain:-10})],'cathedral',{dur:1.6}],
 fold:[[s('swell/air',{pitch:-1,cut:[0,1.1]}),s('wind/gale',{dur:1.1,gain:-4,level:[[0,-20],[1.05,0]],bend:[[0,-5],[1.1,7]]})],'dry',{dur:1.1}],
 one:[[s('explosion/near',{pitch:-7}),s('whoosh_big/thump',{pitch:-3,gain:-3}),s('gong/hit',{pitch:-7,gain:-9,cut:[0,3],fade_out:1.2})],'cathedral',{dur:3.2}],
 /* 울트라맨: 붉은 구체 */
 blue:[[s('pass/jet',{pitch:5,cut:[1.9,3.6],fade_in:.3,fade_out:.5}),s('whoosh/long',{pitch:2,gain:-5})],'dry',{dur:1.6}],
 meteor:[[s('fire/whoosh',{pitch:-5,cut:[0,1.45],gain:-4,level:[[0,-14],[1.4,0]]}),s('rocket/launch',{cut:[1,2.5],gain:-3,level:[[0,-18],[1.4,0]]}),s('wind/gale',{dur:1.45,gain:-6,level:[[0,-15],[1.4,0]],bend:[[0,6],[1.45,-5]]})],'dry',{dur:1.45}],
 crash:[[s('explosion/near',{pitch:-8}),s('thunder/crack',{pitch:-4,gain:-6,cut:[0,2.5],fade_out:1.2}),s('break/rock',{pitch:-7,gain:-6}),s('step/gravel',{at:.2,gain:-10,scatter:{rate:70,rate_to:5,dur:1.8,pitch:4,gain:9}})],'hall',{dur:3}],
 melt:[[s('water/sizzle',{stretch:2,pitch:-4}),s('pan/sizzle',{pitch:-5,cut:[0,2.6],gain:-6,fade_out:1}),s('glass/tap',{pitch:-2,gain:-10,scatter:{rate:3,dur:2.4,pitch:6,gain:8}})],'room',{dur:2.8}],
 swell:[[s('space_hum/ship',{dur:2,pitch:2,level:[[0,-16],[1.95,0]],bend:[[0,-4],[2,5]]}),s('cymbal/reverse',{pitch:-3,gain:-6,at:.4})],'dry',{dur:2}],
 grow:[[s('camera/shutter',{pitch:-6,gain:-4}),s('fire/whoosh',{pitch:-2}),s('whoosh_big/swell',{pitch:-3,gain:-2}),s('thunder/roll',{pitch:-2,cut:[0,2.2],gain:-6,fade_out:1})],'hall',{dur:2.8}],
 lamp:[[s('glass/tap',{pitch:-5}),s('fly/buzz',{pitch:-7,cut:[0,1.2],fade_in:.1,fade_out:.8,gain:-12})],'hall',{dur:1.4}],
 /* 마블: 불과 물, 종이, 방패, 거미줄 */
 flame:[[s('fire/large',{dur:3.2,pitch:-1}),s('fire/whoosh',{pitch:-3,gain:-2}),s('whoosh/deep',{pitch:-2,gain:-6,events:many(4,.75)})],'dry',{dur:3.15}],
 stream:[[s('stream/river',{dur:3.2}),s('water/pour',{gain:-6,events:many(2,1.3)}),s('splash/small',{gain:-7,events:many(4,.7,{loose:.5})})],'dry',{dur:3.15}],
 pages:[[s('page/turn',{pitch:1,scatter:{rate:6,dur:3.6,pitch:3,gain:9}}),s('cloth/flag',{pitch:4,gain:-10,events:many(3,1.1,{loose:.4})})],'dry',{dur:4}],
 steam:[[s('water/sizzle',{pitch:-3}),s('steam_engine/chuff',{cut:[0,.9],pitch:-3,gain:-4}),s('explosion/small',{pitch:-6,gain:-6})],'hall',{dur:1.5}],
 toss:[[s('whoosh/pipe',{pitch:-3}),s('sword/swing',{pitch:-5,gain:-4})],'dry',{dur:.6}],
 bounce:[[s('pot_lid/set',{pitch:-4}),s('land/dirt',{pitch:-3,gain:-3}),s('whoosh/pipe',{pitch:0,at:.06,gain:-8})],'room',{dur:.9}],
 shield:[[s('pot/clang',{pitch:-9}),s('gong/hit',{pitch:-2,cut:[0,2.4],fade_out:1.4,gain:-12}),s('explosion/near',{pitch:-6,gain:-3}),s('break/rock',{pitch:-5,gain:-8})],'hall',{dur:3}],
 web:[[s('whip/swish',{pitch:5}),s('zip_tie/pull',{pitch:4,gain:-8}),s('shine/blade',{pitch:3,at:.12,gain:-6})],'hall',{dur:1.2}],
 /* 디시: 박쥐, 올가미, 눈빛 */
 signal:[[s('switch/industrial',{pitch:-1,cut:[0,1.8],fade_out:.5}),s('fly/buzz',{pitch:-13,cut:[0,1.6],fade_out:.6,gain:-12})],'hall',{dur:2}],
 flick:[[s('switch/heater',{pitch:-2}),s('water/sizzle',{highpass:2500,cut:[0,.2],gain:-10})],'hall',{dur:.6}],
 bats:[[s('wings/flap',{pitch:4,scatter:{rate:9,dur:3.1,pitch:4,gain:9}}),s('mouse/squeak',{pitch:4,gain:-14,scatter:{rate:5,dur:2.8,pitch:4,gain:8}}),s('whoosh_big/cape',{pitch:-1,gain:-6,events:many(3,.8)})],'hall',{dur:3.5}],
 lasso:[[s('whoosh/rope',{pitch:1}),s('whip/swish',{at:.5,gain:-4}),s('zip_tie/pull',{pitch:-5,at:.55,gain:-5})],'dry',{dur:1}],
 tug:[[s('swing/creak',{pitch:-5,cut:[0,.5],gain:-4}),s('drawer/wood',{pitch:-13}),s('step/gravel',{gain:-8,scatter:{rate:50,rate_to:10,dur:.45,pitch:4,gain:8}})],'dry',{dur:.6}],
 heat:[[s('laser/beam',{dur:1.8,pitch:-9,gain:-4,lowpass:3500}),s('pan/sizzle',{cut:[.2,2],pitch:-2}),s('break/rock',{pitch:4,gain:-10,scatter:{rate:12,dur:1.7,pitch:5,gain:8,grain:.1}}),s('fire/large',{dur:1.8,gain:-6})],'room',{dur:1.8}],
 soar:[[s('explosion/near',{pitch:-6}),s('pass/jet',{pitch:2,cut:[2.6,5.4],gain:-2,fade_out:1.8}),s('whoosh_big/gust',{pitch:-3,gain:-4})],'hall',{dur:3.2}],
 /* 크레인 */
 crane:[[s('drill/electric',{pitch:-7,cut:[0,1.2],lowpass:2500,fade_in:.1,fade_out:.12}),s('garage_door/open',{cut:[1,2.2],pitch:2,gain:-7,fade_out:.1})],'dry',{dur:1.2}],
 clamp:[[s('car_door/slam',{pitch:-5}),s('gate/metal',{pitch:-2,cut:[0,1.4],fade_out:.6,gain:-8}),s('lock/latch',{pitch:-8,gain:-2}),s('blow/puff',{pitch:3,at:.05,gain:-9,highpass:1200})],'room',{dur:1.4}],
 hoist:[[s('garage_door/open',{cut:[1,3.6],pitch:-3,gain:-3,fade_in:.1,fade_out:.7}),s('chain/rattle',{pitch:-6,gain:-8}),s('drawer/wood',{pitch:-14,gain:-5}),s('waves/sand',{dur:2.5,highpass:900,gain:-9,fade_out:1.2})],'dry',{dur:2.6}],
 /* 연구실 */
 lower:[[s('garage_door/open',{cut:[1,4],pitch:-6,lowpass:2600,fade_in:.3,fade_out:.25}),s('drill/electric',{pitch:-12,cut:[0,3],gain:-5,fade_in:.3,fade_out:.3})],'hall',{dur:3}],
 slab:[[s('heavy_drop/floor',{pitch:-12}),s('explosion/far',{pitch:-6,gain:-3,cut:[0,2],fade_out:.8}),s('gate/metal',{pitch:-9,gain:-8})],'cathedral',{dur:3.4}],
 light:[[s('switch/industrial',{pitch:-4,cut:[0,1.4],fade_out:.6})],'hall',{dur:1.6}],
 plug:[[s('drill/electric',{pitch:5,cut:[.2,.6],lowpass:4500,gain:-8,fade_out:.05}),s('car_door/slam',{pitch:-3,at:.36}),s('ratchet/wrench',{pitch:3,cut:[0,.25],at:.52,gain:-6}),s('lock/latch',{pitch:-5,at:.74,gain:-1})],'hall',{dur:1.4}],
 surge:[[s('vacuum/cleaner',{pitch:-14,glide:9,cut:[0,1.7],lowpass:3000,fade_in:.1,fade_out:.4}),s('fly/buzz',{pitch:-12,cut:[0,1.7],gain:-5,fade_out:.4}),s('swell/air',{cut:[0,1.7],gain:-6})],'hall',{dur:1.8}],
 boot:[[s('toggle/rocker_on',{pitch:-4}),s('drill/electric',{pitch:10,cut:[0,.6],gain:-12,lowpass:5000,fade_out:.3}),s('swell/air',{pitch:7,cut:[.2,1],gain:-10,fade_out:.4})],'room',{dur:1.1}],
 read:[[s('tick/switch',{pitch:-7,lowpass:2500,scatter:{rate:17,dur:2.1,pitch:2,gain:5}}),s('drill/electric',{pitch:12,cut:[0,2.1],gain:-16,lowpass:6000,fade_in:.1,fade_out:.2})],'dry',{dur:2.2}],
 linked:[[s('lock/latch',{pitch:2}),s('camera/shutter',{pitch:-3,at:.1,gain:-3}),s('glass/tap',{pitch:-3,at:.14,gain:-5})],'hall',{dur:1}],
 zoom:[[s('whoosh/soft',{pitch:-3})],'dry',{dur:.8}],
 open:[[s('toggle/rocker_on',{}),s('slide/paper',{pitch:-3,at:.03,gain:-5})],'dry',{dur:.45}],
 tap:[[s('keyboard/mechanical',{cut:[0,.25]})],'dry',{dur:.3}],
 back:[[s('toggle/rocker_off',{pitch:-2}),s('slide/paper',{pitch:-6,gain:-6})],'dry',{dur:.45}],
 leave:[[s('door/slide',{pitch:-5}),s('spray_can/spray',{pitch:-5,cut:[0,.7],gain:-9,fade_out:.4})],'hall',{dur:1.3}],
 /* 카드 석판 */
 release:[[s('lock/latch',{pitch:-1}),s('drill/electric',{pitch:7,cut:[0,.45],gain:-8,lowpass:4500,fade_out:.08}),s('drawer/wood',{pitch:-3,cut:[0,.45],gain:-5})],'room',{dur:.7}],
 seat:[[s('drawer/wood',{pitch:-4,cut:[0,.4],gain:-5}),s('step/stone',{pitch:-5,at:.33})],'room',{dur:.7}],
 bite:[[s('lock/latch',{pitch:-2,events:many(2,.05)}),s('blow/puff',{pitch:5,gain:-10,highpass:1500})],'room',{dur:.6}],
 engrave:[[s('grinder/angle',{pitch:4,cut:[1.5,3.6],gain:-7,lowpass:5000,fade_in:.15,fade_out:.15}),s('pencil/write',{pitch:-5,cut:[0,2.1]}),s('water/sizzle',{stretch:2,gain:-9,highpass:2000}),s('break/rock',{pitch:6,gain:-12,scatter:{rate:14,dur:2,pitch:5,gain:8,grain:.08}})],'room',{dur:2.15}],
 done:[[s('step/stone',{pitch:-7}),s('camera/shutter',{pitch:-4,gain:-5,at:.02}),s('sword/draw',{pitch:3,gain:-9,at:.05})],'hall',{dur:1.5}]
};
S.sink=[S.emerge[0].concat(s('waves/sand',{dur:2,highpass:600,gain:-6,fade_out:.9})),'dry',{dur:2.2}];
if(process.argv[2]==='dump'){console.log(JSON.stringify(S));process.exit()}
/* 부드럽게(paeaenteom: "소리가 너무 거칠어"): 자글거리는 재료는 작고 어둡게, 전체는 높은 소리를 덜고 첫머리를 둥글린다 */
const GRIT=/gravel|pebbles|sizzle|cabasa|broom|waves\/sand|drill|buzz|grinder|record|coin|saw|vacuum|spray|chain|ratchet|garage|glass\/tap|squeak|pencil|steam|rock/;
for(const[l]of Object.values(S))for(const q of l)if(GRIT.test(q.sound??'')){q.gain=(q.gain??0)-5;const c=Math.min(q.lowpass??3200,3200);if(!(q.highpass>=c*.6))q.lowpass=c;else{q.highpass=900;q.lowpass=c}}
/* 2.5kHz 위가 전체의 8%(-11dB) 아래로 내려갈 때까지 조금씩 더 어둡게 */
const SOFT=[7000,5000,3600,2700,2000,1500].map(f=>`highshelf=f=2200:g=-7,lowpass=f=${f}`),power=b=>{const x=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));let e=0;for(const v of x)e+=v*v;return e/x.length};
const only=process.argv.slice(2),names=Object.keys(S).filter(n=>!only.length||only.includes(n)),T=fs.mkdtempSync(path.join(os.tmpdir(),'snd-')),SR=44100;
/* 굽기: 여덟 묶음을 나란히 */
const J=8,run=(list,i)=>new Promise(ok=>{const f=path.join(T,i+'.json'),d=path.join(T,'o'+i);fs.writeFileSync(f,JSON.stringify({sounds:list.map(n=>{const[layers,space,o={}]=S[n],r={name:n,says:n,space,layers};if(o.loop)r.kind='ambience';return{name:n,recipe:r}})}));
 const p=spawn('earshot',['make','--spec',f,'-o',d],{env:{...process.env,EARSHOT_THREADS:'1',PYTHONIOENCODING:'utf-8'}});let t='';p.stdout.on('data',x=>t+=x);p.stderr.on('data',x=>t+=x);p.on('close',c=>{console.log(t.split('\n').filter(l=>/error|makes no|same design|not followed|\.wav/.test(l)&&!/, clean\)/.test(l)).join('\n')||'묶음 '+i+' 깨끗함');ok(c)})});
const parts=Array.from({length:J},(_,i)=>names.filter((_,k)=>k%J===i)).filter(p=>p.length),codes=await Promise.all(parts.map(run));if(codes.some(Boolean)){console.error('굽기 실패',codes);process.exit(1)}
/* 다듬기: 앞 빈 곳 자르기, 가장 큰 50ms 를 같은 크기로, 도는 소리는 끝을 앞에 겹쳐 이음매를 없애고 앞뒤에 여분을 붙인다(mp3 는 앞뒤에 빈틈이 생겨서) */
const PAD=.1,ff=(a,i)=>{const r=spawnSync('ffmpeg',['-v','error','-y',...a],{input:i,maxBuffer:1<<28});if(r.status)throw Error(r.stderr);return r.stdout},out='public/snd',META=fs.existsSync('src/snd-list.js')&&only.length?(await import('file://'+path.resolve('src/snd-list.js'))).default:{};
for(const n of names){const i=parts.findIndex(p=>p.includes(n)),o=S[n][2]||{},ch=o.loop?2:1,take=af=>ff(['-i',path.join(T,'o'+i,n+'.wav'),'-af',af,'-f','f32le','-ac',ch,'-ar',SR,'-']);let raw;for(const af of SOFT){raw=take(af);if(power(take(af+',highpass=f=2500,highpass=f=2500'))<power(raw)*.08)break}let x=new Float32Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)),N=x.length/ch;
 const rms=()=>{const w=SR*.05|0;let best=0,at=0;for(let a=0;a<N;a+=w>>2){let e=0;for(let k=a*ch;k<Math.min(N,a+w)*ch;k++)e+=x[k]*x[k];e/=w*ch;if(e>best){best=e;at=a+w/2}}return[Math.sqrt(best),at/SR]};
 let m;if(o.loop){const X=SR,L=Math.min(o.loop*SR,N-X),P=PAD*SR|0,y=new Float32Array(L*ch),z=new Float32Array((L+2*P)*ch);for(let a=0;a<L;a++)for(let c=0;c<ch;c++){const k=a/X;y[a*ch+c]=a<X?x[a*ch+c]*Math.sqrt(k)+x[(L+a)*ch+c]*Math.sqrt(1-k):x[a*ch+c]}
   for(let a=0;a<L+2*P;a++)for(let c=0;c<ch;c++)z[a*ch+c]=y[((a-P+L)%L)*ch+c];let e=0;for(const v of y)e+=v*v;const g=.1/Math.sqrt(e/y.length);x=z.map(v=>Math.max(-.98,Math.min(.98,v*g)));m=[+(L/SR).toFixed(4)]}
 else{const pk=x.reduce((a,v)=>Math.max(a,Math.abs(v)),0);let a=0;while(a<N&&Math.abs(x[a])<pk*.01)a++;x=x.slice(a,Math.min(N,a+(o.dur??9)*SR|0));N=x.length;const f=Math.min(N,SR*.06|0);for(let k=0;k<f;k++)x[N-1-k]*=k/f;const[r,at]=rms(),p2=x.reduce((a,v)=>Math.max(a,Math.abs(v)),0),g=Math.min(.2/r,.7/p2),h=SR*.006|0;for(let k=0;k<h;k++)x[k]*=k/h;x=x.map(v=>v*g);m=[+(N/SR).toFixed(3),+at.toFixed(3)]}
 ff(['-f','f32le','-ar',SR,'-ac',ch,'-i','-','-c:a','libmp3lame','-b:a',o.loop?'128k':'112k',path.join(out,n+'.mp3')],Buffer.from(x.buffer));META[n]=m}
fs.writeFileSync('src/snd-list.js',`/* tools/sounds.mjs 가 만든다. 도는 소리 [길이], 한 번 나는 소리 [길이, 가장 큰 때](초) */\nexport const PAD=${PAD};\nexport default ${JSON.stringify(META)};\n`);
fs.rmSync(T,{recursive:true,force:true});console.log(names.length+'개',(fs.readdirSync(out).reduce((a,f)=>a+fs.statSync(path.join(out,f)).size,0)/1024|0)+'KB');

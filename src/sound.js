/* 소리: 화면 상태와 장면 시각을 매 장 받아 그 순간의 소리를 낸다(장면 코드는 소리를 모른다). 순간 소리는 CUES 표, 이어지는 소리(바람·비·모래·풍차)는 크기만 따라 움직인다.
   브라우저는 사람이 한 번 누르기 전엔 소리를 막는다 → 첫 누름에 저절로 켜지고, 단추로도 켜고 끈다. 재료와 만드는 법은 tools/sounds.mjs */
import META,{PAD} from './snd-list.js';import {RIDER} from './specs.js';import * as SE from './shards.js';import * as ME from './plating.js';import * as RE from './worlds.js';import * as UL from './redorb.js';import * as MA from './timely.js';import * as DC from './night.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),pan8=i=>(i-3.5)/3.5*.75;
/* [때(초), 이름, 크기, 빠르기, 좌우]. at = 그때 시작, hit = 때리는 첫머리가 그때 오게, end = 그때 끝나게 */
const at=(t,n,g=1,r=1,p=0)=>[t,n,g,r,p],hit=(t,n,g=1,r=1,p=0)=>[t-Math.min(.06,META[n][1])/r,n,g,r,p],end=(t,n,g=1,r=1,p=0)=>[t-META[n][0]/r,n,g,r,p];
export const RISE=3.6;
export const CUES={
 rise:[at(0,'crack',.9),at(.2,'grind',.75),hit(RISE,'thud',1)],
 wake:Array.from({length:8},(_,i)=>[at(.5+i*.2,'glyph',.32,.84+i*.06,pan8(i)*.4),at(.75+i*.2,'run',.3,.9+(i%3)*.08,pan8(i)*.7),at(1.7+i*.2,'emerge',.4,.88+(i%4)*.07,pan8(i))]).flat(),
 rider:[end(RIDER,'vortex',.95),hit(RIDER,'burst',1.1)],
 sentai:[end(SE.BURST,'split',.8),hit(SE.BURST,'burst',.95,1.15),...SE.LAND.map((t,k)=>hit(t,'stab',.8,.84+k*.08,[0,-.6,-.35,.35,.6][k])),end(SE.HIT,'gather',.7),hit(SE.HIT,'lockup',1.15)],
 metal:[end(ME.FLASH,'charge',.65),hit(ME.FLASH,'flash',1.05),end(ME.SLOW,'rewind',.7),at(ME.SLOW,'plate',.75),hit(ME.EYE,'steel',1.05)],
 red:[at(-.2,'orbit',.4),...RE.JUMP.map((t,k)=>hit(t,'warp',.8,.86+k*.14,[-.45,.45,0][k])),end(RE.HIT,'fold',.75),hit(RE.HIT,'one',1.1)],
 ultra:[at(.1,'blue',.5,1.1,.3),end(UL.FALL,'meteor',.85),hit(UL.FALL,'crash',1.15),at(UL.FALL+.15,'melt',.5),end(UL.BEAM,'swell',.65),hit(UL.BEAM,'grow',1),at(UL.BEAM+1.25,'lamp',.45)],
 marvel:[at(0,'flame',.65,1,-.35),at(0,'stream',.55,1,.35),at(.3,'pages',.4),hit(MA.MIX,'steam',.8),at(MA.THROW,'toss',.6,1,.6),hit(MA.H1,'bounce',.75,1,-.5),hit(MA.H2,'bounce',.7,1.12,.5),hit(MA.SLAM,'shield',1.15),at(MA.SLAM+.08,'web',.5)],
 dc:[at(.55,'signal',.75,1,-.3),at(.62,'flick',.4,1,-.3),at(.72,'flick',.45,.9,-.3),at(DC.BATS,'bats',.7),at(DC.ROPE,'lasso',.6,1,.3),...[0,1,2].map(k=>at(DC.PULL+k*(DC.FREE-DC.PULL)/3,'tug',.75,.94+k*.07)),at(DC.BURN,'heat',.6),hit(DC.DONE,'soar',1.05)],
 etc:[at(-.2,'shed',.6)], // 시작 장면이 없는 판: 겉모래만 떨어진다(ts .9 부터 = t -.2)
 carry:[at(.02,'crane',.5),hit(1.2,'clamp',.8),at(1.35,'hoist',.75)],
 lab:null,
 card:[at(.05,'release',.6),at(.5,'seat',.55),at(.7,'surge',.35,1.5),hit(1,'bite',.6),at(1.7,'engrave',.6),hit(3.82,'done',.75)]
};
export const labCues=m=>[at(0,'lower',.6),hit(m.LAND,'slab',1.15),...[.12,.42,.72].map((d,i)=>at(m.LAND+d,'light',.4,.94+i*.06,[-.4,0,.4][i])),
 ...[0,1,2,3].map(k=>{const i=k%2,s=k<2?-1:1;return at(m.PLUG-.12+i*.16+(s<0?.08:0)+.28,'plug',.5,.96+k*.03,s*.6)}),at(m.RUN,'surge',.7),at(m.BOOT,'boot',.55),at(m.BOOT+1.2,'read',.35)];
/* 카드를 꺼내 태블릿에 꽂고 책상 위 석판들에 새기기까지. 한 시계로 이어지고, 앞은 turn, 뒤는 shelf 상태에서 난다 */
export const castCues=({TK,PK,EACH,CUT,ROW,ROW0,SEATS},cells=Array.from({length:SEATS},(_,i)=>i))=>({slip:[at(PK.LIFT+.02,'release',.5),hit(PK.IN+.38,'plug',.5,1.05),at(PK.READ+.1,'read',.35),at(PK.READ+.45,'surge',.25,1.3)],turn:[at(.05,'release',.5),at(TK.LIFT,'seat',.4,1.1),hit(TK.IN+.4,'plug',.5,1.1),at(TK.READ+.1,'read',.35),...cells.map((_,i)=>at(TK.READ+ROW0+i*ROW,'glyph',.16,.9+i*.03)),at(TK.SHOW-.12,'surge',.3,1.5)],
 shelf:[...cells.map((c,i)=>at(TK.SHOW+.7+c*EACH,'glyph',.3,.84+i*.03,(i%5-2)*.25)),hit(TK.SHOW+.7+Math.max(...cells)*EACH+CUT,'done',.7)]});
/* 상태가 바뀌는 순간 */
const EDGE={read:['scan',.45],series:['accept',.7],desk:['linked',.6],screen:['open',.55],list:['open',.55],card:['tap',.6],slip:['tap',.5],sink:['back',.45],leave:['leave',.5]},DEEP=['series','carry','lab','desk','screen','list','card','turn','shelf','slip','kit'],LAB=new Set(['lab','desk','screen','list','card','turn','shelf','slip','kit']);

export function makeSound(btn){
 const AC=window.AudioContext??window.webkitAudioContext;if(!AC){btn.hidden=true;return{frame(){},rub(){},play(){},load(){},ready(){},cast(){},knock(){}}}
 let ctx=null,on=true,armed=false,buf={},loading=null,fx,bed,send,scene;const log=import.meta.env.DEV?[]:null,beds={},tr={};try{on=localStorage.getItem('snd')!=='0'}catch{}
 const live=()=>on&&ctx?.state==='running',shown=()=>on&&(armed||live()),label=()=>{btn.textContent=shown()?'소리 끄기':'소리 켜기'};label();
 const init=()=>{if(ctx)return;ctx=new AC();const out=ctx.createDynamicsCompressor();out.threshold.value=-10;out.ratio.value=3;out.attack.value=.012;out.release.value=.35;const vol=ctx.createGain();vol.gain.value=.6;out.connect(vol).connect(ctx.destination);
  fx=ctx.createGain();bed=ctx.createGain();fx.connect(out);bed.connect(out);send=ctx.createGain();send.gain.value=0;
  /* 연구실의 울림: 넓고 어두운 방 */
  const n=ctx.sampleRate*2.2|0,ir=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const u=i/n;l+=(Math.random()*2-1-l)*(.75-.6*u);d[i]=l*Math.pow(1-u,3.5)}}const cv=ctx.createConvolver();cv.buffer=ir;fx.connect(send).connect(cv).connect(out);
  scene=ctx.createGain();scene.connect(fx);ctx.onstatechange=label};
 /* 소리 파일은 첫 그림이 나온 뒤에 받는다. 하나가 안 와도 그 소리만 빠진다 */
 const load=()=>{if(!on)return;init();return loading??=Promise.all(Object.keys(META).map(async n=>{try{const r=await fetch(`${import.meta.env.BASE_URL}snd/${n}.mp3`);if(!r.ok)throw r.status;buf[n]=await ctx.decodeAudioData(await r.arrayBuffer())}catch(e){console.warn('소리 못 불러옴',n,e)}}))};
 const wake=()=>{if(!on)return;armed=true;load();label();if(!document.hidden)ctx.resume().catch(()=>{})}; // 끄자마자 켜면 아직 running 으로 보이므로 늘 resume 을 부른다
 for(const e of['pointerdown','pointerup','keydown'])addEventListener(e,q=>{if(!live()&&!btn.contains(q.target))wake()},true); // 단추는 제 할 일이 따로 있다(두 번 뒤집히지 않게)
 btn.addEventListener('click',()=>{if(shown()){on=false;ctx?.suspend()}else{on=true;wake()}try{localStorage.setItem('snd',on?'1':'0')}catch{}label()});
 document.addEventListener('visibilitychange',()=>{if(!ctx||!on)return;if(document.hidden)ctx.suspend();else ctx.resume().catch(()=>{})});
 const play=(n,g=1,r=1,p=0,to=scene)=>{log?.push([n,document.body.dataset.state,+(performance.now()/1000).toFixed(2)]);if(!live()||!buf[n])return;const s=ctx.createBufferSource(),v=ctx.createGain(),q=ctx.createStereoPanner?.();s.buffer=buf[n];s.playbackRate.value=r;v.gain.value=g;s.connect(v);if(q){q.pan.value=p;v.connect(q).connect(to)}else v.connect(to);s.start()},
  near=(n,g,r=1,p=0)=>play(n,g*(.9+Math.random()*.2),r*(.95+Math.random()*.1),p), // 되풀이되는 소리는 매번 조금씩 다르게
  hush=(d=.3)=>{if(!ctx)return;const o=scene;o.gain.setTargetAtTime(0,ctx.currentTime,d/3);setTimeout(()=>o.disconnect(),d*2500);scene=ctx.createGain();scene.connect(fx)};
 /* 도는 소리: 들릴 때만 돌리고, 조용해지면 멈춘다 */
 const loop=(n,g,r=1,cut=0,slow=.35)=>{let b=beds[n];if(!live())return;if(!b){if(g<.004||!buf[n])return;const s=ctx.createBufferSource(),v=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=buf[n];s.loop=true;s.loopStart=PAD/2;s.loopEnd=PAD/2+META[n][0];v.gain.value=0;f.type='lowpass';f.frequency.value=cut||18000;s.connect(f).connect(v).connect(bed);s.start(0,PAD/2+Math.random()*META[n][0]);b=beds[n]={s,v,f,q:0}}
  const t=ctx.currentTime;b.v.gain.setTargetAtTime(g,t,slow);b.s.playbackRate.setTargetAtTime(r,t,.12);if(cut)b.f.frequency.setTargetAtTime(cut,t,.08);if(g<.004){b.q||=t;if(t-b.q>slow*6){b.s.stop();b.v.disconnect();delete beds[n]}}else b.q=0};
 /* 표 따라가기. 건너뛰기로 시각이 훌쩍 넘어가면 그 사이 소리는 한꺼번에 쏟지 않고 버린다 */
 const track=(k,t)=>{const l=tr.k===k&&t>=tr.t?tr.t:t-.05;tr.k=k;tr.t=t;if(t-l>.3)return;for(const[q,...a]of CUES[k]??[])if(q>l&&q<=t)play(...a)};
 let times=null,was='',rub=0,rubX=0,tap=0;
 return{play,load,log,beds,get live(){return live()},
  ready(m){CUES.lab??=labCues(m);if(!CUES.turn){times=m;Object.assign(CUES,castCues(m))}},
  /* 이 작품의 석판이 놓인 자리(차례)대로만 소리 낸다 */
  cast(cells){if(times)Object.assign(CUES,castCues(times,cells))},
  /* 모래를 쓰는 빠르기(판 크기 단위/초)와 자리 */
  rub(v){rub=Math.max(rub,v)},
  /* 돌끼리·돌과 판이 부딪힘 */
  knock(v,x){const n=performance.now();if(v<1.6||n-tap<140)return;tap=n;near('pebble',Math.min(.25,v*.045),1.25-Math.min(.5,v*.06),clamp(x/6,-.8,.8))},
  /* s: 지금 상태, t: 그 상태의 시각(없으면 -9), key: 판, world: 날씨, spin: 풍차 */
  frame(s,t,key,world,spin,dt){
   if(s!==was){const p=was;was=s;
    if(p==='rise'&&s==='wake'&&tr.k==='rise'&&tr.t<RISE-.4){hush();play('thud',.9)}
    if(s==='sink'||s==='leave'||p==='carry'||p==='card'||p==='lab')hush(s==='desk'?.8:.3);
    if(s==='sink')play('sink',.7);if(s==='series'&&p==='pick')play('fly',.4);
    if(DEEP.indexOf(s)<DEEP.indexOf(p)&&s!=='sink'&&s!=='leave')play(s==='series'?'deny':'back',.5);else if(EDGE[s])play(...EDGE[s]);if(s==='screen'&&p==='desk')play('zoom',.4);
    if(ctx)send.gain.setTargetAtTime(LAB.has(s)?.3:.03,ctx.currentTime,.2)}
   const k=s==='series'?(CUES[key]?key:'etc'):s;if(CUES[k]&&t>-9)track(k,t);
   const lab=LAB.has(s)||s==='leave',w=world,night=clamp(1-w.day*1.6,0,1);
   loop('wind',lab?0:(.24+.14*w.cloud)*(s==='series'?.55:1),1,lab?600:0,.8);loop('night',lab?0:.07*night*(1-w.rain),1,0,.8);loop('rain',lab?0:.34*w.rain,1,0,.8);loop('lab',lab?.24:0,1,0,.35);loop('roof',lab?.22*w.rain:0,1,0,.35);
   const v=clamp(rub/9,0,1);rubX+=(v-rubX)*(1-Math.exp(-dt*(v>rubX?30:9)));rub=0;loop('sand',lab?0:.5*Math.pow(rubX,.8),.75+.25*rubX,700+2300*rubX,.06);
   loop('mill',!lab&&spin>.2&&(s==='series'||s==='sink')?clamp(spin/36,.05,1)*.45:0,.45+clamp(spin/36,0,1)*1.1,0,.12)}}}

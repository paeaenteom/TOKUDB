/* 첫 화면 하나: 모래를 쓸어 석판을 꺼내면, 드러난 바코드를 화면 화소에서 읽고, 읽은 코드가 등록부에 있을 때만 석판이 일어서며 안으로 들어간다. 만든이 paeaenteom */
import * as T from 'three';
import {kinds} from './cast.js';import {Bed} from './bed.js';import {makeSlab} from './slab.js';import {sandShared,makeSand} from './sand.js';import {makeGrains,makeDust} from './grains.js';import {makeRocks} from './rocks.js';import {row128} from './stone.js';import {mainSpec} from './specs.js';import {makeOrigins} from './origins.js';import {makeFocus} from './focus.js';import {makeSky} from './sky.js';import {makeSound} from './sound.js';
const REG={'DE-C0SH-6WDJ':{ko:'도감 전체'},'SE-TSCT-JTFZ':{ko:'슈퍼전대',o:0},'ME-9C6M-1H00':{ko:'메탈히어로',o:1},'RI-5VAR-RDTQ':{ko:'가면라이더',o:2},'RE-1XHZ-BPM9':{ko:'프로젝트 레드',o:3},'UL-8X0C-9AZX':{ko:'울트라맨',o:4},'MA-1T5E-8GYB':{ko:'마블',o:5},'DC-CBG0-4DFJ':{ko:'디시',o:6},'ET-DKDR-EY5R':{ko:'그 밖의 영웅',o:7}}; // 코드 → 들어갈 곳. 이동은 오직 여기서만 정해진다
const $=i=>document.getElementById(i),body=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 글씨 바꾸기: 내용은 곧바로 바뀌고(읽어 주기·시험은 그대로), 눈에는 옛 글이 스러진 뒤 새 글이 떠오른다. 이어 붙는 글(코드가 한 자씩 찍힐 때)은 그대로 둔다 */
const put=(el,t)=>{const o=el.textContent;if(o===t)return;el.textContent=t;if(calm||o&&t.startsWith(o))return;el.dataset.was=o;el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap')},show=t=>put($('code'),t);
for(const i of['hint','code'])$(i).addEventListener('animationend',e=>e.currentTarget.classList.remove('swap'));
new ResizeObserver(()=>body.style.setProperty('--hint',$('hint').offsetHeight+'px')).observe($('hint')); // 안내 글이 두 줄로 접히면 코드 글씨가 그만큼 올라간다(style.css)
const say=t=>put($('hint'),t),state=s=>{body.dataset.state=s};
const ease=t=>t<0?0:t>1?1:t*t*t*(t*(6*t-15)+10),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=t=>(t=clamp(t,0,1))*t*(3-2*t);
let ren;try{ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});if(!ren.extensions.has('EXT_color_buffer_float')&&!ren.extensions.has('EXT_color_buffer_half_float'))throw 0}catch{$('nogl').hidden=false;state('nogl');throw new Error('WebGL2 없음')}
start().catch(e=>{console.error(e);$('nogl').hidden=false;state('nogl')});

const snd=makeSound($('snd'));
const T0=performance.now(),MK={},mark=n=>{MK[n]=Math.round(performance.now()-T0)}; // 로딩이 어디서 걸리는지
async function start(){
 const wide=innerWidth/innerHeight>.9,small=Math.min(innerWidth,innerHeight)<600;
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,220);
 /* 하늘·해·날씨: 방문자 시계로. 시험할 때만 주소로 고정한다(?t=21:30&w=rain · w=clear·cloud·rain·after · d=1월 1일부터 며칠 · x=빠르기) */
 const sky=makeSky({ren,scene,small,calm,fix:import.meta.env.DEV?Object.fromEntries(new URLSearchParams(location.search)):null,box:wide?[-9.6,9.6,.6,4.4,-4,6.2]:[-5,5,.6,6.2,-4.5,7.2]}),sun=sky.sun;sky.update(cam,innerHeight);
 const shared=sandShared(ren);Object.assign(shared.uniforms,sky.U,{uOut:{value:1},uSandH:{value:null},uBed:{value:new T.Vector3()}}); /* uOut = 사막(1)·연구실(0), uSandH·uBed = 모래 높이 그림(판과 돌이 닿는 자리를 여기서 읽는다) */const slab=await makeSlab(mainSpec(wide),shared);scene.add(slab.mesh);

 /* 누운 석판: 살짝 비뚤게 묻혀 있다. 아랫변(바코드 쪽)이 카메라 쪽 */
 const lieQ=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2+.05,.035,.07,'XYZ')),c0=new T.Vector3(0,.92,0);
 const standQ=new T.Quaternion().setFromEuler(new T.Euler(-.2,0,0)),foot=new T.Vector3(0,-slab.H/2,0);
 slab.mesh.position.copy(c0);slab.mesh.quaternion.copy(lieQ);slab.mesh.updateMatrixWorld();
 const foot0=foot.clone().applyQuaternion(lieQ).add(c0);

 /* 모래바닥 */
 const bed=wide?new Bed(20.5,14,.036):new Bed(10,15,.036),mask=[],barCells=[];
 const hs=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return(hs(i,j)*(1-f)+hs(i+1,j)*f)*(1-g)+(hs(i,j+1)*(1-f)+hs(i+1,j+1)*f)*g};
 {const inv=slab.mesh.matrixWorld.clone().invert(),n=new T.Vector3(0,0,1).applyQuaternion(lieQ),v=new T.Vector3();
  for(let j=0;j<bed.nz;j++)for(let i=0;i<bed.nx;i++){const x=i*bed.cell-bed.w/2,z=j*bed.cell-bed.d/2,k=j*bed.nx+i;
   const y=c0.y-(n.x*(x-c0.x)+n.z*(z-c0.z))/n.y;v.set(x,y,z).applyMatrix4(inv);
   const edge=ease(Math.min(bed.w/2-Math.abs(x),bed.d/2-Math.abs(z))/2.2);
   /* 바람이 만든 물결: 휘고 끊기는 골, 바람 맞은 쪽은 완만 */
   const wv=(x*.93+z*.36)/.42+ns(x*.55,z*.55)*3.2+ns(x*1.7,z*1.7)*.7,ph=wv-Math.floor(wv),rip=(ph<.68?ph/.68:(1-ph)/.32)*.034*(.35+ns(x*.4+7,z*.4)*.9);
   let h=1.1+((ns(x*.32+3,z*.32)-.5)*.34+(ns(x*.9,z*.9+5)-.5)*.1+rip)*edge;
   const out=Math.hypot(Math.max(0,Math.abs(v.x)-slab.W/2),Math.max(0,Math.abs(v.y)-slab.H/2));h=Math.max(h,y+.07+.04*ns(x*2,z*2)+rip-out*.35); // 판 위는 얕게라도 꼭 덮고, 둘레로 완만하게 이어 자국을 숨긴다
   if(slab.has(v.x,v.y)){mask.push(k);bed.B[k]=y;const b=slab.bar;if(Math.abs(v.x-b.x)<b.w/2&&Math.abs(v.y-b.y)<b.h/2)barCells.push(k);bed.S[k]=Math.max(0,h-y)}
   else bed.S[k]=h}
  const deg=bed.awake;deg.fill(4);for(let i=0;i<12;i++)bed.relax(3);bed.open()}
 const sand=makeSand(ren,bed,shared,sun,slab);scene.add(sand.group);shared.uniforms.uSandH.value=sand.U.uA.value;shared.uniforms.uBed.value.set(bed.nx,bed.nz,bed.cell);sand.far.position.y=0;sky.ground(sand.U.uA.value,bed);
 sand.U.uInv.value.copy(slab.mesh.matrixWorld).invert();
 /* 먼 바닥은 가운데 바닥보다 아주 조금 낮게(높이 1.1 은 셰이더가 준다) */
 sand.far.position.y=-.03;
 const grains=makeGrains(small?5000:12000,bed,sun,slab,sky.tint),dust=makeDust(small?60:130,sky.tint);scene.add(grains.pts,dust.pts);
 const laser=new T.Mesh(new T.PlaneGeometry(.03,slab.bar.h*1.7),new T.MeshBasicMaterial({color:0xff3a22,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));laser.visible=false;slab.mesh.add(laser);
 const glow=new T.PointLight(0xff3a22,0,2.2);slab.mesh.add(glow);
mark('석판');const flash=new T.PointLight(0xffffff,0,9);scene.add(flash);
 const org=await makeOrigins({scene,ren,shared,wide,small,calm,foot0,sky});org.paths(sand.U,slab);mark('시초의 판');
 /* 돌: 판이 솟을 자리와 그 앞은 비워 두고 놓는다 */
 const rocks=makeRocks(small?22:38,bed,slab,wide?[11,7]:[5,8],shared.uniforms,(x,z)=>org.list.every(o=>{const a=(x-o.x)*o.r.x+(z-o.z)*o.r.z,d=(x-o.x)*o.n.x+(z-o.z)*o.n.z;return Math.abs(a)>o.W/2+.3||d<-.7||d>3.2}));scene.add(rocks.group);for(const{b}of rocks.list)b.addEventListener('collide',e=>snd.knock(Math.abs(e.contact.getImpactVelocityAlongNormal()),b.position.x));

 /* 카메라: 처음엔 내려다보고, 석판이 서면 낮게 내려와 마주 본다 */
 const A={p:new T.Vector3(),t:new T.Vector3()},Z={p:new T.Vector3(),t:new T.Vector3()};let rise=0,age=0,hurry=false;const dir=new T.Vector3();
 const fit=()=>{const w=innerWidth,h=innerHeight;cam.aspect=w/h;const tv=Math.tan(cam.fov*Math.PI/360),th=tv*cam.aspect,d=Math.max(slab.W*.62/th,slab.H*.78/tv),e=Math.max(slab.W*.66/th,slab.H*.74/tv);
  A.t.set(0,.95,.12);A.p.set(0,.95+d*Math.sin(1.02),.12+d*Math.cos(1.02));
  const y=foot0.y+slab.H*.47;Z.t.set(0,y,foot0.z);Z.p.set(0,y+e*.17,foot0.z+e*.985);
  cam.updateProjectionMatrix();ren.setSize(w,h,false);const u=ren.getDrawingBufferSize(new T.Vector2()).y/(2*tv);grains.pts.material.uniforms.uP.value=u;dust.pts.material.uniforms.uP.value=u;look()};
 /* 석판이 선 뒤의 자리들: 여덟이 다 보이는 자리, 판 하나 앞 */
 let fly=null,fogD=4;const pose=(p,t)=>({p:new T.Vector3(...p),t:new T.Vector3(...t)}),tanV=()=>Math.tan(cam.fov*Math.PI/360),
  WIDE=()=>{const d=Math.max((wide?11.6:4.3)/(tanV()*cam.aspect),3/tanV());return{...pose([0,1.6+d*(wide?.2:.36),foot0.z+1+d*(wide?.97:.92)],[0,wide?2.75:2.5,foot0.z+.6]),fog:wide?4:12}},
  /* 판 앞: 낮은 창(눕힌 휴대폰)에선 위 단추(58px)와 아래 글씨(104px) 사이에 판의 보이는 높이(모래 위 1~3.4)가 다 들어오게 물러나고 겨눈 높이를 낮춘다 */
  FRONT=o=>()=>{const h=innerHeight,tv=2*tanV(),d=Math.max(o.W*(wide?1.35:.85)/(tanV()*cam.aspect),o.H*.72/tanV(),2.47/(tv*(1-162/h)))*(1+(o.far??0)),y=clamp(2.2,3.4-tv*d*(.5-58/h),Math.min(1,o.base+.12)+tv*d*(.5-104/h));return pose([o.x+o.n.x*d,y+.15+d*.12,o.z+o.n.z*d],[o.x,y,o.z])};
 const mist=n=>{const k=sky.fogK;scene.fog.near=n*(1-.2*k);scene.fog.far=scene.fog.near+34*(1-.6*k)}; // 비·구름이면 안개가 가까워진다(판은 늘 안개 앞)
 const vel={p:new T.Vector3(),t:new T.Vector3(),lp:null,lt:new T.Vector3()},H5=u=>u-u*u*u*(6-8*u+3*u*u), // 처음 속도만 1 이고 끝에서 속도·가속도가 0 인 곡선
  track=(t,dt)=>{if(vel.lp&&dt>1e-4){vel.p.subVectors(cam.position,vel.lp).divideScalar(dt);vel.t.subVectors(t,vel.lt).divideScalar(dt)}(vel.lp??=new T.Vector3()).copy(cam.position);vel.lt.copy(t)};
 const flyTo=(to,d)=>{fly={from:{p:(vel.lp??cam.position).clone(),t:(fly?fly.now:Z.t).clone(),vp:vel.p.clone(),vt:vel.t.clone(),fog:fogD},to,d:calm||hurry?.01:d,s:0,now:new T.Vector3()}}; // 움직이던 속도를 이어받는다(도중에 다른 데로 가도 덜컥 서지 않게)
 const look=(dt=0)=>{if(import.meta.env.DEV&&window.__dbg?.eye){const e=__dbg.eye;cam.position.set(e[0],e[1],e[2]);cam.lookAt(e[3],e[4],e[5]);sky.dome.position.copy(cam.position);return} /* 시험용: 카메라를 아무 데나 세워 모델을 가까이 본다 */
  if(fly){fly.s+=dt;const u=clamp(fly.s/fly.d,0,1),k=ease(u),h=fly.d*H5(u),g=fly.to();cam.position.lerpVectors(fly.from.p,g.p,k).addScaledVector(fly.from.vp,h);cam.lookAt(fly.now.lerpVectors(fly.from.t,g.t,k).addScaledVector(fly.from.vt,h));track(fly.now,dt);sky.dome.position.copy(cam.position);fogD=fly.from.fog+((g.fog??4)-fly.from.fog)*k;mist(Math.max(13,cam.position.distanceTo(g.t)+fogD));return} /* 좁은 화면의 고르는 자리는 판 둘이 뒤에 있어 안개를 더 물린다(비 오는 낮에 그 둘의 바코드가 묻혔다) */
  const k=ease(rise);cam.position.lerpVectors(A.p,Z.p,k);cam.position.addScaledVector(dir.subVectors(A.p,A.t),(1-k)*.16*Math.exp(-age*.35));sky.dome.position.copy(cam.position);cam.lookAt(dir.lerpVectors(A.t,Z.t,k));track(dir,dt);mist(13+cam.position.distanceTo(A.t)*.35)};
 let dpr=Math.min(devicePixelRatio,small?1.6:1.5);ren.setPixelRatio(dpr);fit();addEventListener('resize',fit);

 /* 쓸기 */
 const sweep=(x0,z0,x1,z1,o,wind=0)=>{const dt=o.dt||.016,vx=(x1-x0)/dt,vz=(z1-z0)/dt,sp=Math.hypot(vx,vz),room=wind?.07:.12;if(sp<.01)return;snd.rub(sp);
  bed.stroke(x0,z0,x1,z1,o,(x,z,h,k,m)=>{if(m<.0008||Math.random()>room*Math.min(1,sp/7))return;const q=Math.min(bed.S[k],m*.8),c=.25+Math.random()*.5;
   if(grains.add(x,h+.01,z,vx*c*.42+(Math.random()-.5)*.8,.5+Math.random()*Math.min(3,sp*.32),vz*c*.42+(Math.random()-.5)*.8,q))bed.S[k]-=q});
  rocks.push(x1,z1,vx,vz,o.r*(wind?.5:.8));
  if(sp>2&&Math.random()<.5)dust.add(x1,bed.h(x1,z1)+.12,z1,vx*.12,.35,vz*.12,.9+Math.random()*.9,Math.min(.09,sp*.01),1.3+Math.random())};
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-1.02),hit=new T.Vector3(),P={down:0,x:0,z:0,qx:[],t:0};let idle=0,touched=false;
 const at=e=>{ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);return ray.ray.intersectPlane(plane,hit)&&hit.distanceTo(cam.position)<30};
 $('c').addEventListener('pointerdown',e=>{tap=press(e)?{x:e.clientX,y:e.clientY}:null;if(tap||LABS.has(body.dataset.state)||!at(e))return;$('c').setPointerCapture(e.pointerId);P.down=1;P.x=hit.x;P.z=hit.z;P.qx=[];touched=true});
 const point=e=>{if(Math.hypot(e.clientX-aim.ox,e.clientY-aim.oy)>8){aim.ox=e.clientX;aim.oy=e.clientY;aim.q=0}aim.x=e.clientX;aim.y=e.clientY;aim.on=true}; /* 자리를 옮기면 둘레 훑기를 한가운데부터 다시(전에 훑던 먼 자리부터 보면 옆 판의 바코드가 먼저 읽힌다) */$('c').addEventListener('pointerdown',point);$('c').addEventListener('pointermove',e=>{point(e);$('c').style.cursor=press(e)?'pointer':'';if(!P.down)return;idle=0;for(const q of e.getCoalescedEvents?.()??[e])if(at(q))P.qx.push([hit.x,hit.z])});
 for(const n of['pointerup','pointercancel'])$('c').addEventListener(n,()=>{P.down=0});
 /* 스캔이 끝난 판을 한 번 더 누르면 연구실로 */
 const LABS=new Set(['carry','lab','desk','screen','list','card','turn','shelf','slip','kit','leave']);let tap=null;
 const onSlab=e=>{if(body.dataset.state!=='series'||!cur?.end)return false;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);return ray.intersectObject(cur.mesh,false).length>0};
 /* 지금 누르면 할 일: 스캔한 판 → 연구실, 연결된 화면 → 가까이 */
 const press=e=>{if(onSlab(e))return carry;const s=body.dataset.state,q=[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2];if(s==='desk')return lab.hit(...q)?zoom:null;if(s!=='shelf')return null;const i=lab.slabAt(...q);if(e.pointerType==='mouse')lab.point(i);return i<0?null:()=>slip(i)};
 $('c').addEventListener('pointerup',e=>{if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<12)press(e)?.();tap=null});
 const b0=slab.bar;$('skip').addEventListener('click',()=>{hurry=true;idle=99});
 const back=()=>{const s=body.dataset.state;if(s==='lab'||s==='desk'){leave();return}if(s==='slip'||s==='kit'){unslip();return}if(s==='card'||s==='turn'||s==='shelf'){toList();return}if(s==='list'){zoom();return}if(s==='screen'){toDesk();return}if(body.dataset.state!=='series')return;aim.on=false;aim.last='';tk=0;state('sink');say('');show('');flyTo(WIDE,2)};$('back').addEventListener('click',back);
 addEventListener('keydown',e=>{if(e.key==='Escape')back();if(e.key==='Enter'&&e.target===body&&body.dataset.state==='series'&&cur?.end)carry();else if(e.key==='Enter'&&e.target===body&&body.dataset.state==='desk'){e.preventDefault();zoom()}if(body.dataset.state==='shelf')shelfKey(e);if(body.dataset.state==='pick'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){aim.k=((aim.k??(e.key==='ArrowLeft'?8:-1))+(e.key==='ArrowLeft'?7:1)+8)%8;const o=org.list[aim.k],v=new T.Vector3(o.bar.x,o.bar.y,0).applyMatrix4(o.mesh.matrixWorld).project(cam);aim.x=(v.x+1)/2*innerWidth;aim.y=(1-v.y)/2*innerHeight;aim.q=0;aim.on=true}}); // 키보드: 좌우로 빛을 다음 바코드에 댄다(읽는 건 똑같이 화소로)
 const pick=()=>{getLab();hurry=false;state('pick');show('');say('붉은 빛을 판의 바코드에 대고 잠깐 멈추세요')};

 /* 영화처럼 가운데만 슥, 슥: 보이지 않는 손이 정해진 길을 쓸고 간다. [시작 x, 끝 x, 석판 위 높이(위 + / 아래 -), 휨, 걸리는 시간, 쉬는 시간] */
 const X=slab.W*(wide?.36:.5),bz=-(b0.y)/slab.H,ROAD=wide?[[-1,1,.06,.08,.6,.26],[1,-1,-.14,-.06,.55,.2],[-1,1,.22,.05,.5,.16],[1,-1,-.3,.04,.46,.12],[-1,1,.1,.04,.44,.1],[1,-1,-.06,-.03,.42,.08],[-1,1,-.22,.02,.4,.08],[1,-1,-bz,-.02,.42,.08]]
  :[[-1,1,.27,.04,.5,.2],[1,-1,.13,-.03,.46,.16],[-1,1,0,.03,.44,.12],[1,-1,-.13,-.02,.42,.1],[-1,1,-.26,.02,.4,.1],[1,-1,-bz,.01,.38,.08],[-1,1,.2,.02,.38,.08],[1,-1,-.06,-.02,.38,.08],[-1,1,-bz,.01,.38,.08]],
  AGAIN=[[1,-1,-.2,.03,.42,.08],[-1,1,-bz,.02,.42,.08],[1,-1,-bz-.02,-.02,.42,.08]];
 let road=[...ROAD],go=null;
 const hand=dt=>{if(!go){if(!road.length)road=[...AGAIN];go={s:road.shift(),t:0}}
  const[x0,x1,y,bow,T0,rest]=go.s,spd=hurry?2.5:1;go.t+=dt*spd;const u=clamp(go.t/T0,0,1),e=u*u*(3-2*u),x=X*(x0+(x1-x0)*e),z=-slab.H*y+bow*slab.H*Math.sin(e*Math.PI)*-1+.05;
  if(go.x!==undefined&&u<=1&&go.u<1)sweep(go.x,go.z,x,z,{r:wide?.88:.78,force:.78,depth:.06,carry:1.25,dt:dt*spd},1);
  go.x=x;go.z=z;go.u=u;if(go.t>T0+rest)go=null};

 /* 바코드 읽기: 석판 정면에서 바코드 자리를 실제로 그려(모래에 가려지면 가려진 채로) 그 화소만 보고 해독 */
 const RW=1200,RH0=20,AH=60,rt0=new T.WebGLRenderTarget(RW,RH0,{type:T.HalfFloatType}),b=slab.bar,oc=new T.OrthographicCamera(-b.w*.54,b.w*.54,b.h*.3,-b.h*.3,.05,3),rtA=new T.WebGLRenderTarget(RW,AH,{type:T.HalfFloatType}),pxA=new Uint16Array(RW*AH*4),px0=new Uint16Array(RW*RH0*4),row=new Float32Array(RW),row2=new Float32Array(RW);
 oc.position.set(b.x,b.y-b.h*.08,1.5);slab.mesh.add(oc);
 const shoot=(camera,rt=rt0,px=px0,RH=RH0)=>{const tm=ren.toneMapping,hide=[grains.pts,dust.pts,laser,beam,sky.rain,sky.splash],was=hide.map(o=>o.visible),li=glow.intensity;hide.forEach(o=>{o.visible=false});glow.intensity=0;ren.toneMapping=T.NoToneMapping;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(rt);ren.render(scene,camera);ren.readRenderTargetPixels(rt,0,0,RW,RH,px);ren.setRenderTarget(null);ren.toneMapping=tm;glow.intensity=li;hide.forEach((o,i)=>{o.visible=was[i]});ren.shadowMap.autoUpdate=true};
 const f16=T.DataUtils.fromHalfFloat;
 /* 한 줄 해독: 가운데 높이 y, 기울기 k(줄/화소), 두께 h 줄을 평균 낸다 */
 let lineN=0;const line=(px,H,x0,n,y,k,h,deep=true)=>{const w=row.subarray(0,n);for(let x=0;x<n;x++){let v=0,m=0;const c=Math.round(y+(x-n/2)*k-h/2);for(let j=Math.max(0,c);j<Math.min(H,c+h);j++){const i=(j*RW+x0+x)*4;v+=Math.sqrt(Math.max(0,f16(px[i])*.3+f16(px[i+1])*.59+f16(px[i+2])*.11));m++}w[x]=m?v/m:0}
  /* 기준 밝기: 줄의 밝은 쪽(97%)이되, 판 옆으로 비치는 하늘·안개가 판보다 훨씬 밝으면(밤·비) 그쪽이 문턱을 끌어올려 가는 틈을 놓친다 → 막대 바탕 밝기(75%) 바로 위에서 자른다. 그래도 안 되면 조금 느슨하게 한 번 더 */
  const q=Float32Array.from(w).sort(),u=row2.subarray(0,n);for(const m of[1.06,1.2]){const hi=Math.min(q[n*.97|0],q[n*.75|0]*m)||1;for(let x=0;x<n;x++)u[x]=Math.min(255,w[x]/hi*235);const r=row128(u,n);if(r.t){w.set(u);return r.t}if(!deep){lineN=r.n||0;w.set(u);return''}} // deep 이 아니면 한 번만 보고 명암이 바뀐 횟수(lineN)를 남긴다
  /* 그래도 안 되면: 그림자 가장자리가 바코드를 가로지를 때(낮은 해·달). 자리마다 둘레(막대 열 칸쯤)의 가장 밝은 값으로 나눠 밝기 기울기를 편다 */
  {const r=Math.max(12,n/36|0);for(let x=0;x<n;x++){let m=1e-6;for(let j=Math.max(0,x-r),e=Math.min(n,x+r+1);j<e;j++)if(w[j]>m)m=w[j];u[x]=Math.min(255,w[x]/m*235)}}
  const t=row128(u,n).t;w.set(u);return t||''};
 const readBar=()=>{oc.updateMatrixWorld();shoot(oc);for(const[y,h]of[[10,20],[3,5],[8,5],[13,5],[18,5]]){const t=line(px0,RH0,0,RW,y,0,h);if(t)return t}return''};
 /* 붉은 빛을 댄 자리 읽기: 화면의 그 자리만 크게 찍어 해독한다. 어느 판인지는 모른 채 화소만 본다 */
 const beam=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float a=(1.-smoothstep(.0,.16,abs(v.y)))*smoothstep(1.,.7,abs(v.x));gl_FragColor=vec4(vec3(1.,.12,.06)*a*(.6+1.6*(1.-smoothstep(0.,.05,abs(v.y)))),1.);}'}));beam.visible=false;beam.renderOrder=9;scene.add(beam);
 const eye=new T.PerspectiveCamera(),aim={x:-1,y:-1,ox:-99,oy:-99,on:false,n:0,last:'',q:0};
 const readAim=()=>{const w=innerWidth,h=innerHeight,o=org.list[0],d=cam.position.distanceTo(WIDE().t),pxw=o.bar.w*h/(2*tanV()*d),odd=small&&aim.q%18>8,vw=pxw*(odd?2.2:1.75),vh=vw*AH/RW*1.44;eye.copy(cam);{const q=aim.q%9,g=small?13:8,low=small;eye.setViewOffset(w,h,aim.x-vw/2+(low?0:[0,0,0,-1,1,-1,1,-1,1][q]*g*1.4),aim.y-vh/2+(low?((q%2?-1:1)*(q+1>>1)+(odd?.5:0))*vh*.6:[0,-1,1,0,0,-1,-1,1,1][q]*g),vw,vh)} /* 휴대폰(low)은 바코드가 열 화소도 안 되게 낮아, 빈틈 없게 위아래로만 촘촘히 훑는다. 못 읽으면 다음 바퀴는 더 넓게, 반 칸 어긋나게(늘 같은 데를 놓치지 않게) */;eye.updateMatrixWorld();shoot(eye,rtA,pxA,AH);
  const n=RW*.76|0,C=[];for(const k of[0,.035,-.035,.07,-.07])for(const y of[30,16,44])for(const f of[.5,.15,.85]){const x0=(RW-n)*f|0,t=line(pxA,AH,x0,n,y,k,5,false);if(t)return t;if(lineN>60&&lineN<140)C.push([Math.abs(lineN-96),x0,y,k])}
  /* 안 읽혔어도 바코드처럼 보이는 줄(명암이 91번 = 글자 12개짜리 코드. 그림자·잡티로 조금 늘거나 준다)만 몇 골라 더 깊게 본다. 바코드가 없는 데를 비출 때 헛일을 안 하려고 */
  C.sort((a,b)=>a[0]-b[0]);for(const hh of[5,17])for(const[,x0,y,k]of C.slice(0,10)){const t=line(pxA,AH,x0,n,y,k,hh);if(t)return t}return''}; // 두껍게(17줄)도: 밤비에 젖은 돌의 반짝이 잡티는 여러 줄을 평균 내야 가라앉는다
 const cover=()=>{let s=0;for(const k of barCells)s+=bed.S[k];return s/barCells.length};

 if(import.meta.env.DEV)window.__dbg={MK,snd,world:sky.world,U:sky.U,lit:()=>[sky.key.intensity,...sky.key.color,sky.hemi.intensity,...sky.hemi.color,...sky.hemi.groundColor,sky.exposure,...sky.fog.color,...sky.sun,...sky.key.position],peek:k=>{const[x,y]=__dbg.aim(k),a={...aim};aim.x=x;aim.y=y;aim.q=0;const t=readAim();Object.assign(aim,a);const c=document.createElement('canvas');c.width=RW;c.height=AH;const g=c.getContext('2d'),d=g.createImageData(RW,AH);let hi=1e-6;for(let i=0;i<RW*AH*4;i++)if(i%4<3)hi=Math.max(hi,f16(pxA[i]));for(let i=0;i<RW*AH;i++){for(let j=0;j<3;j++)d.data[i*4+j]=255*Math.sqrt(f16(pxA[i*4+j])/hi);d.data[i*4+3]=255}g.putImageData(d,0,0);return[t,c.toDataURL()]},gl:()=>ren.getContext(),dpr:()=>dpr,cam:()=>[...cam.position,...cam.quaternion],line:(...a)=>[line(pxA,AH,...a),Array.from(row.subarray(0,a[1])),lineN],RW,sky:(t,w,d)=>sky.set({t,w,d}),read:k=>{const[x,y]=__dbg.aim(k),a={...aim};let t='';for(let q=0;q<9&&!t;q++){aim.x=x;aim.y=y;aim.q=q;t=readAim()}Object.assign(aim,a);return t},scan:(x,y)=>{const a={...aim},r=[];for(let q=0;q<18;q++){aim.x=x;aim.y=y;aim.q=q;r.push(readAim()?1:0)}Object.assign(aim,a);return r.join('')},scanT:(x,y)=>{const a={...aim},r=[];for(let q=0;q<18;q++){aim.x=x;aim.y=y;aim.q=q;r.push(readAim().slice(0,2))}Object.assign(aim,a);return r.join(' ')},barpx:()=>{const o=org.list[0],k=innerHeight/(2*tanV()*cam.position.distanceTo(WIDE().t));return[o.bar.w*k,o.bar.h*k].map(v=>+v.toFixed(1))},org,rocks,aimS:aim,card:()=>lab.card.read(),lab:()=>lab,faces:()=>org.list.map(o=>o.front.map.image),info:()=>({...ren.info.memory,셰이더:ren.info.programs.length}),readBar,row,cover,bed,barCells,aim:i=>{const o=org.list.find(q=>q.sp.key===i),v=new T.Vector3(o.bar.x,o.bar.y,0).applyMatrix4(o.mesh.matrixWorld).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}}; // 시험용(빌드엔 안 들어감)
 /* 일어서기 */
 let code='',tRead=0,tRise=0,shake=0;const pitD=slab.TH*.72;
 const lift=()=>{ // 석판 위 모래는 석판에 붙은 막 + 미끄러지는 알갱이로, 석판이 빠진 자리는 구덩이로
  const inv=slab.mesh.matrixWorld.clone().invert(),N=[128,Math.round(128*slab.H/slab.W)],fd=new Uint8Array(N[0]*N[1]),v=new T.Vector3();
  for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++){v.set((i/N[0]-.5)*slab.W,(j/N[1]-.5)*slab.H,0).applyMatrix4(slab.mesh.matrixWorld);const k=bed.at(v.x,v.z);fd[j*N[0]+i]=k<0?0:Math.min(1,bed.S[k]/.05)*255}
  const t=new T.DataTexture(fd,N[0],N[1],T.RedFormat);t.unpackAlignment=1;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;slab.film.value=t;slab.filmK.value=1;
  const cap=small?2200:6500,sum=mask.reduce((a,k)=>a+bed.S[k],0),per=sum/cap;let carry=0;M0.copy(slab.mesh.matrixWorld);
  /* 판 둘레 바로 바깥의 모래 높이(변마다 한 줄): 판이 빠진 자리는 이 높이에서 이어진다 */
  const NE=48,W2=slab.W/2,H2=slab.H/2,rimH=[0,1,2,3].map(q=>{const a=[];for(let i=0;i<=NE;i++){const t=i/NE-.5;v.set(q<2?(q?1:-1)*(W2+.15):t*slab.W,q<2?t*slab.H:(q===2?1:-1)*(H2+.15),0).applyMatrix4(M0);a.push(bed.h(v.x,v.z))}return a.map((_,i)=>(a[Math.max(0,i-1)]+a[i]+a[Math.min(NE,i+1)])/3)}),
   rim=(x,y)=>{const d=[x+W2,W2-x,H2-y,y+H2],t=[y/slab.H+.5,y/slab.H+.5,x/slab.W+.5,x/slab.W+.5];let s=0,w=0;for(let i=0;i<4;i++){const q=1/(Math.max(d[i],0)+.06)**2,f=clamp(t[i],0,1)*NE,j=Math.min(NE-1,f|0);s+=q*(rimH[i][j]+(rimH[i][j+1]-rimH[i][j])*(f-j));w+=q}return s/w};
  for(const k of mask){carry+=bed.S[k];const x=(k%bed.nx)*bed.cell-bed.w/2,z=(k/bed.nx|0)*bed.cell-bed.d/2;while(carry>per){carry-=per;grains.add(x+(Math.random()-.5)*.03,bed.B[k]+.01,z+(Math.random()-.5)*.03,0,0,0,per,1)}
   /* 판이 빠진 자리: 둘레 모래가 흘러들어 얕고 울퉁불퉁한 우묵한 자리가 된다. 가장자리에선 바깥 모래 높이 그대로라 판 모양(네모) 턱이 안 남는다 */
   v.set(x,c0.y,z).applyMatrix4(inv);const di=Math.min(slab.W/2-Math.abs(v.x),slab.H/2-Math.abs(v.y))-.08-ns(x*.7+3,z*.7)*.95-ns(x*2.4,z*2.4+9)*.3; // 잡음은 안쪽으로만 민다
   bed.S[k]=Math.max(.05,rim(v.x,v.y)-ease(di/1.1)*(pitD+.12*ns(x*1.3+5,z*1.3)));bed.B[k]=0}
  bed.awake.fill(4);bed.dirty=true;sand.U.uLie.value=0;rocks.wakeAll()};
 /* 판이 뜨는 동안 둘레(발치 빼고 세 변) 모래가 군데군데 안으로 무너져 든다: 판 가장자리를 따라 곧게 남은 비탈이 들쭉날쭉해진다 */
 const M0=new T.Matrix4(),sv=new T.Vector3();let slN=0;const slump=()=>{const q=Math.random()*3|0,t=Math.random()-.5,r=.3+Math.random()*.45,L=r*(.7+Math.random()*.8),g=.015+Math.random()*.03;sv.set(q<2?(q?1:-1)*(slab.W/2+.1):t*slab.W,q<2?t*slab.H:slab.H/2+.1,0).applyMatrix4(M0);
  const dx=c0.x-sv.x,dz=c0.z-sv.z,l=Math.hypot(dx,dz)||1,cx=sv.x,cz=sv.z;bed.disc(cx,cz,r,(p,k,rx,rz)=>bed.move(p,Math.min(bed.S[p]-.05,g*(1-k)),cx+rx+dx/l*L,cz+rz+dz/l*L))};
 const riseStep=dt=>{const L=calm?.01:hurry?.5:3.4,t0=tRise;tRise+=dt;
  if(!t0)lift();
  const jerk=.045*sm(tRise/.35),u=clamp((tRise-.25)/L,0,1),e=clamp(jerk*(1-u)+(u<1?u*u*u*(u*(6*u-15)+10):1),0,1); // 먼저 '쩍' 떨어지고, 무겁게 일어선다
  slab.mesh.quaternion.slerpQuaternions(lieQ,standQ,e);
  const f=foot.clone().applyQuaternion(slab.mesh.quaternion);slab.mesh.position.set(foot0.x*(1-e),foot0.y+.22*e,foot0.z).sub(f);slab.mesh.updateMatrixWorld();
  slab.filmK.value=clamp(1-(e-.25)*2.2,0,1);
  for(;slN<u*90;slN++)slump();shake=u<1?.012*(1-u)*Math.min(1,tRise*4):0;slab.lit.value=1.3;slab.glow.value=1-.55*rise;rise=clamp((tRise-.6)/(calm?.01:hurry?.3:L+.5),0,1);
  if(u<1&&u>.1&&Math.random()<.8){const x=(Math.random()-.5)*slab.W;dust.add(x,foot0.y+.1,foot0.z+.15,(Math.random()-.5)*.6,.3+Math.random()*.4,.6+Math.random()*.5,1.3+Math.random()*1.4,.15,1.8)}
  if(t0<L+.2&&tRise>=L+.2){ // 다 서는 순간의 '쿵'
   for(let i=0;i<14;i++)dust.add((Math.random()-.5)*slab.W*1.1,foot0.y+.1,foot0.z+.1,(Math.random()-.5)*2,.25,1+Math.random(),1.8,.16,1.9);
   for(const{b:q}of rocks.list)if(Math.hypot(q.position.x,q.position.z-foot0.z)<4){q.wakeUp();q.velocity.y+=.5}}
  if(rise>=1&&body.dataset.state==='rise'){state('wake');show('');flyTo(WIDE,3.4)}};

 /* 깨우기: 첫 석판의 줄이 하나씩 시리즈 색으로 켜지고, 빛이 모래에 홈을 내며 달려가 판을 솟게 한다 */
 let tw=0;const LIFT=.6,head=Array(8).fill(0);const fx={bed,grains,dust,rocks,flash,shake:v=>{shake=v},say};
 const wake=dt=>{const sp=calm?50:hurry?4:1;dt*=sp;tw+=dt;sand.U.uPk.value=1;let done=0;
  org.list.forEach((o,i)=>{const t0=.5+i*.2,z=clamp((tw-t0)/.4,0,1),u=clamp((tw-t0-.25)/1.15,0,1),g=u*u*(3-2*u),a=sand.U.uPa.value[i],p=head[i];slab.zoneK.value[i]=z;sand.U.uPt.value[i]=g;
   if(g>p&&g<1&&!calm){const X=t=>a.x+(a.z-a.x)*t,Y=t=>a.y+(a.w-a.y)*t;bed.stroke(X(p),Y(p),X(g),Y(g),{r:.15,force:.5,depth:.07,carry:.5});if(Math.random()<.6)grains.add(X(g),bed.h(X(g),Y(g))+.03,Y(g),(Math.random()-.5)*1.2,.8+Math.random()*1.2,(Math.random()-.5)*1.2,0)}head[i]=g;
   if(u>=.9&&org.rise(o,dt,fx,LIFT,2.1))done++});
  if(done===org.list.length)pick()};
 let ts=0,tk=0,cur=null,S0=null,foc=0;const focus=makeFocus(ren);fx.post=focus.U;fx.sandU=sand.U;const choose=c=>{const o=org.list[REG[c].o];cur=o;ts=0;state('series');say(REG[c].ko);show(c);beam.visible=false;o.up0=o.up;o.end=0;S0=bed.S.slice();rocks.keep();sky.U.uDry.value.set(o.x,o.z,2.7,sky.U.uDry.value.w);flyTo(FRONT(o),1.9)};

 /* 연구실: 판을 고르는 동안 뒤에서 불러온다(첫 화면은 그대로 가볍게). */
 let labP=null,lab=null,building=0,rigs=null,tl=0,swap=0;const dark=v=>body.classList.toggle('dark',v),q1=new T.Quaternion();
 const getLab=()=>labP??=import('./lab.js').then(m=>{rigs=m.makeRig(org.list[0]);snd.ready(m);return m}).catch(e=>{console.error(e);labP=null;return null});
 const LOST='연구실을 못 불러왔어요. 다시 눌러 주세요';
 /* 방 짓기와 셰이더: 화면을 잠깐 붙잡는 일이라 어두워진 사이에 한 번만 */
 const buildLab=async()=>{try{const m=await labP,L=await m.makeLab({ren,wide,small,list:org.list,world:sky.world});L.fit(innerWidth/innerHeight);await L.prep();await m.stones();L.END=m.END;L.STEP=[[0,'케이스에서 석판을 꺼내는 중'],[m.TK.SPIN,'뒤쪽 태블릿으로 옮기는 중'],[m.TK.IN,'석판을 꽂는 중'],[m.TK.READ,'태블릿이 해독하는 중'],[m.TK.SHOW,'책상 위 석판들에 새기는 중'],[L.castEnd]];L.MARK=[[0,'연구실로 옮기는 중'],[m.PLUG-.3,'케이블을 꽂는 중'],[m.BOOT,'컴퓨터가 새김을 읽는 중']];lab=L}
  catch(e){console.error(e);const o=cur;o.mesh.remove(rigs.g);o.up=o.at0.up;o.mesh.quaternion.copy(o.at0.q);o.place();tl=swap=0;hurry=false;shake=0;state('series');say(LOST);dark(false)}building=0};
 const carry=async()=>{if(body.dataset.state!=='series')return;const o=cur;state('carry');P.down=0;$('c').style.cursor='';say('판을 들어 올리는 중');tl=0;swap=0;if(!await getLab()){if(cur===o&&body.dataset.state==='carry'){state('series');say(LOST)}return}
  o.at0={up:o.up,q:o.mesh.quaternion.clone()};rigs.set(1);o.mesh.add(rigs.g);tl=.0001;const g=FRONT(o);flyTo(()=>{const v=g(),k=Math.max(0,o.up-o.at0.up);v.t.y+=k*2.1;v.p.y+=k*.5;return v},.6)};
 /* 사막: 집게가 내려와 물고, 덜컥 걸린 뒤 들어 올린다 */
 const carryStep=dt=>{if(!tl)return;const o=cur;tl+=dt;if(calm||hurry)tl=9;rigs.set(1-ease(tl/1.1));const u=Math.max(0,tl-1.35),k=.0216*sm(u/.18)+Math.max(0,u-.18)**2*.42;o.up=o.at0.up+Math.min(k,2);o.place();q1.identity().setFromAxisAngle(new T.Vector3(0,1,0),o.yaw);o.mesh.quaternion.copy(o.at0.q).slerp(q1,ease(u/.7));
  shake=u>0&&u<.25?.02*Math.sin(u/.25*Math.PI):0;if(u>0&&tl<9){const y=foot0.y+(o.up-1)*o.H*1.1;for(let i=0;i<(small?8:26);i++){const a=(Math.random()-.5)*o.W,d=-Math.random()*o.TH;grains.add(o.x+o.r.x*a+o.n.x*d,Math.max(bed.h(o.x,o.z)+.05,y+Math.random()*.3),o.z+o.r.z*a+o.n.z*d,(Math.random()-.5)*.4,-.2,(Math.random()-.5)*.4,0)}if(Math.random()<.5)dust.add(o.x+(Math.random()-.5)*o.W,1.2,o.z+o.n.z*.2,(Math.random()-.5)*.7,.3,.4,1.3+Math.random(),.13,1.6)}
  if(tl>3&&!swap){swap=1;dark(true)}if(swap&&(swap+=dt)>1.5&&!lab&&!building){building=1;buildLab()}if(swap>1.5&&lab){swap=0;tl=0;hurry=false;shake=0;lab.enter(o,rigs);rigs.set(0);state('lab');mark1=-1;hush=8;fillList()}};
 let mark1=-1,hush=0;const labStep=dt=>{const st=body.dataset.state;if(hush){dt=0;if(!--hush&&st!=='leave')dark(false)}tl+=dt; // hush: 첫 몇 장은 어두운 채로 그려 버벅임을 감춘다
  if((calm||hurry)&&st==='lab'){tl=Math.max(tl,lab.END);hurry=false}
  lab.fit(innerWidth/innerHeight);const n=lab.MARK.findLastIndex(m=>tl>=m[0]);if(st==='lab'&&n!==mark1){mark1=n;say(lab.MARK[n][1])}
  const end=lab.step(tl,dt,aim.on&&!calm?aim.x/innerWidth*2-1:0,aim.on&&!calm?1-aim.y/innerHeight*2:0);if(end&&st==='lab'){state('desk');say(DESK)}
  if(st==='screen'||st==='list'){const r=lab.rect(),q=r.map(Math.round).join();if(q!==scr.at){scr.at=q;['left','top','width','height'].forEach((k,i)=>{$('scr').style[k]=Math.round(r[i])+'px'})}const on=lab.near();$('scr').classList.toggle('on',on);if(on&&scr.want){scr.want.focus({preventScroll:scr.want!==scr.tile});scr.want=null}}else $('scr').classList.remove('on');
  if(st==='turn'||st==='shelf')castStep(st);if(st==='slip'||st==='kit')kitStep(st);
  if(st==='leave'&&(swap+=dt)>.55){lab.leave();cur.up=cur.at0.up;cur.place();dark(false);state('series');back()}};
 /* 컴퓨터: 화면 가까이(screen) → 작품 줄(list) → 케이스의 카드 석판에 새기기(card) */
 const scr={at:'',made:'',tile:null,want:null},DESK='연결됐어요 — 화면을 누르면 가까이 봐요';
 const toDesk=()=>{state('desk');say(DESK);lab.look(0,calm)};
 const zoom=()=>{const from=body.dataset.state;state('screen');say('');$('list').hidden=true;$('open').hidden=false;$('c').style.cursor='';if(from==='desk'){lab.look(1,calm);lab.btn.forEach((v,i)=>{$('open').style[['left','top','width','height'][i]]=v*100+'%'});$('scr').style.setProperty('--hot',cur.sp.light)}scr.want=$('open')};
 let stele=null;
 /* 작품 석판은 연구실로 옮기는 어둠 속에서 미리 세워 둔다: 데이터 보기를 누를 때 멈칫하지 않게 */
 const fillList=async()=>{const m=await labP,key=cur?.sp.key;if(!key||scr.made===key)return;stele??=m.makeStele({calm,pick:choose1,tick:()=>{if(body.dataset.state==='list')snd.play('pebble',.12)}});scr.made=key;scr.tile=null;stele.fill(cur.sp,m.WORKS[key]??[])};
 const toList=async()=>{const from=body.dataset.state;await fillList();if(body.dataset.state!==from)return;
  state('list');say('');$('open').hidden=true;$('list').hidden=false;if(from==='card')lab.look(1,calm);else if(from!=='screen')lab.putBack(calm);scr.want=scr.tile??$('list');stele.show(from==='screen')};
 $('open').addEventListener('click',toList);
 const choose1=async(w,b)=>{if(body.dataset.state!=='list')return;scr.tile=b;state('card');lab.look(2,calm);say(w.ko+' 새기는 중');const get=async u=>{if(!u)return null;const i=new Image();i.src=u;try{await i.decode();return i}catch(e){console.warn('로고 없이 새김',u,e);return null}},[logo,fig]=await Promise.all([get(w.paint),get(w.fig)]);if(body.dataset.state!=='card'||scr.tile!==b)return;
  lab.inject(w,{logo,fig},()=>{if(body.dataset.state!=='card')return;say(w.ko+' 석판이 완성됐어요');const go=()=>{if(body.dataset.state!=='card'||scr.tile!==b)return;if(lab.castReady)takeCard(w);else setTimeout(go,120)};if(lab.cast())setTimeout(go,calm?600:1400)},calm)};
 /* 새긴 카드를 케이스에서 꺼내 뒤쪽 태블릿에 꽂고, 해독된 캐릭터를 바닥 책상의 석판에 새긴다 */
 let mark2=-1;const takeCard=w=>{if(!lab.take(w.ko,calm))return;lab.STEP.at(-1)[0]=lab.castEnd;snd.cast(lab.cells);mark2=-1;at4=-1;hurry=false;state('turn')},
  castStep=st=>{if(lab.pinned){mark2=-1;return}if((hurry||calm)&&st==='turn'){hurry=false;lab.rush()}const t=lab.taking,c=lab.cast(),n=lab.STEP.findLastIndex(m=>t>=m[0]);if(t>=lab.STEP[4][0]&&st==='turn')state('shelf');if(n!==mark2){mark2=n;say(lab.STEP[n][1]??`${c.ko} ${c.list.length}${c.of}${c.list.length>1?' 모두':'이'} 나타났어요${c.list.some(o=>o.kit.length)?' — 석판을 누르면 딸린 카드가 나와요':''}`)}};
 /* 캐릭터 석판을 집어 리더의 캐릭터 칸에 꽂으면 그 캐릭터의 폼·무기가 책상에 새겨진다 */
 let mark3='',at4=-1;const slip=i=>{if(!lab.pick(i,calm))return;at4=i;mark3='';hurry=false;$('c').style.cursor='';state('slip')},
  unslip=()=>{lab.unpick(calm);say('석판을 제자리에 놓는 중');mark2=-1;state('shelf')},
  kitStep=st=>{if(hurry&&st==='slip'){hurry=false;lab.pinRush()}const p=lab.pinned,h=p?.hero;if(!p)return;if(p.shown&&st==='slip')state('kit');const L=p.shown?p.t-p.show-.7:-1,sum=()=>kinds(h.kit).map(a=>a.join('\u00a0')).join(', '),
    done=h&&L>=lab.kitEnd,m=p.read&&!h?'석판의 코드를 못 읽었어요. 돌아가서 다시 꽂아 주세요':done?`${h.ko}의 ${sum()} — 모두 나타났어요`:p.shown?`${h.ko}의 카드를 새기는 중`:p.read?'태블릿이 해독하는 중':p.t>=lab.PK.IN?'캐릭터 칸에 꽂는 중':'석판을 리더로 옮기는 중';if(m!==mark3){mark3=m;say(m);if(done)snd.play('done',.6)}
    const n=L<0?-1:Math.min(Math.floor(L/lab.EACH),h.kit.length-1);if(n>(p.rang??-1)){p.rang=n;snd.play('glyph',.3,.84+n*.03)}},
  /* 자판: 화살표로 석판을 고르고 Enter 로 꽂는다 */
  shelfKey=e=>{if(e.target!==body)return;const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-lab.COLS,ArrowDown:lab.COLS}[e.key],L=lab.cast()?.list;if(!L)return;if(d){e.preventDefault();const i=at4<0?0:at4+d;if(i<0||i>=L.length||!lab.can(i))return;at4=i;lab.point(i);mark3='';say(`${L[i].ko} — Enter를 누르면 꽂아요`)}else if(e.key==='Enter'&&at4>=0){e.preventDefault();slip(at4)}};
 const leave=()=>{swap=0;hurry=false;state('leave');say('');dark(true)};

 /* 프레임 */
 const pk=(v,dt)=>{sand.U.uPk.value+=(v-sand.U.uPk.value)*(1-Math.exp(-dt*5))}; // 빛길 밝기는 늘 이어서 바뀐다
 let wiped=0,last=0,tick=0,slow=0;const unseen=[sand.group,grains.pts,dust.pts,sky.rain,sky.splash,beam];
 const frame=now=>{const raw=(now-last)/1000||.016;last=now;const dt=Math.min(raw,1/30),st=body.dataset.state;tick++;
  if(st==='load')return void(state('sand'),snd.load());
  snd.frame(st,st==='rise'?tRise:st==='wake'?tw:st==='series'?ts-1.1:st==='carry'?(tl||-9):st==='lab'?tl:st==='card'?lab.engraving:st==='turn'||st==='shelf'?lab.taking:st==='slip'?lab.kitting:-9,calm?'etc':cur?.sp.key,sky.world,org.spin,dt);
  if(sky.update(cam,ren.domElement.height))bed.dirty=true;sky.haze(false); // 해가 움직였으면 모래 그림자도 다시
  if(Math.abs(sky.wet-dust.wet)>.004){dust.wet=sky.wet;rocks.wet(sky.wet)}
  {const u=sky.U,on=st==='series'||st==='carry'||st==='sink';if(!sand.U.uLie.value)u.uPit.value=Math.max(0,u.uPit.value-dt/8);u.uDry.value.w=clamp(u.uDry.value.w+(on?dt/1.2:-dt/6),0,1)} // 판이 빠진 구덩이엔 물이 천천히 차고, 시작 장면이 벌어지는 자리의 물은 흩어졌다 돌아온다
  if(tick>40&&raw<.2){slow+=(raw>.021?1:-.6);slow=Math.max(0,slow);if(slow>25&&dpr>.8){dpr=Math.max(.8,dpr*.85);ren.setPixelRatio(dpr);fit();slow=0}} // 느리면 해상도를 낮춘다
  sky.mat.uniforms.uDune.value=shared.uniforms.uOut.value=1;if(LABS.has(st)&&st!=='carry'){org.turn(dt);labStep(dt);if(LABS.has(body.dataset.state)){ren.toneMappingExposure=1.02;sky.mat.uniforms.uDune.value=shared.uniforms.uOut.value=0;ren.render(lab.scene,lab.cam);return}}
  ren.toneMappingExposure=sky.exposure;org.air(sky,st==='pick'||st==='sand');
  idle+=dt;
  if(P.qx.length){let n=P.qx.length;const d=raw/n;for(const[x,z]of P.qx){sweep(P.x,P.z,x,z,{r:small?.5:.6,force:.42,depth:.13,carry:.85,dt:Math.max(d,.004)});P.x=x;P.z=z}P.qx=[]}
  if(st==='sand'){if((hurry||calm)&&!wiped){wiped=1;for(const k of mask)bed.S[k]=0;bed.dirty=true} // 건너뛰기·동작 줄이기: 판 위를 바로 치운다. 그래도 들어가는 건 바코드를 읽어서만
   age+=dt;if(!P.down&&age>1&&(idle>1.2||!touched||hurry))hand(dt);
   if(tick%12===0&&cover()<.03){const t=readBar();if(t&&t===code){if(REG[t]){tRead=0;state('read')}else say('등록되지 않은 코드')}else code=t}}
  else if(st==='read'){tRead+=dt;const L=calm||hurry?.25:1.25,u=tRead/L,x=b.x+b.w*(.5-Math.abs((u*1.5)%2-1))*1.04;laser.visible=u<1;laser.position.set(x,b.y,.02);glow.position.set(x,b.y,.25);glow.intensity=u<1?1.6:0;slab.lit.value=clamp(u*1.3,0,1.3);show(code.slice(0,Math.ceil(clamp(u*1.15,0,1)*code.length)));
   if(u>=1.1){state('rise');say('')}}
  if(st==='rise')riseStep(dt);else shake=0;
  if(st==='wake')wake(dt);
  if(st==='pick'){pk(.55+.1*Math.sin(now/900),dt);if(aim.on){ray.setFromCamera({x:aim.x/innerWidth*2-1,y:1-aim.y/innerHeight*2},cam);const h=ray.intersectObjects(org.list.map(o=>o.mesh).concat(slab.mesh),false)[0];
    beam.visible=true;if(h)hit.copy(h.point);else if(!ray.ray.intersectPlane(plane,hit)||hit.distanceTo(cam.position)>30)beam.visible=false;beam.position.copy(hit).addScaledVector(ray.ray.direction,-.05);beam.quaternion.copy(cam.quaternion);const w=org.list[0].bar.w;beam.scale.set(w*1.15,w*.3,1);if(glow.parent!==scene)scene.add(glow);glow.position.copy(hit).addScaledVector(ray.ray.direction,-.4);glow.intensity=beam.visible?1.1:0;
    if(now-(aim.t||0)>110&&fly.s>=fly.d){aim.t=now;const t=readAim();aim.n=t&&t===aim.last?aim.n+1:0;aim.last=t;if(!t)aim.q++; // 못 읽으면 바로 둘레를 훑는다(손가락은 정확히 못 댄다)
     if(t&&t!==$('code').textContent)snd.play('blip',.4);if(t)show(t); // 스쳐 지나가면 안 읽힌다: 같은 코드가 세 번 이어져야
     if(aim.n>=2){aim.n=0;if(REG[t]?.o!==undefined)choose(t);else{if(aim.no!==t)snd.play('deny',.4);aim.no=t;say(REG[t]?'첫 석판입니다. 둘레의 판을 읽어 보세요':'등록되지 않은 코드')}}}}}
  else if(st==='series'){glow.intensity=0;sand.U.uPk.value*=Math.exp(-dt*1.5);ts+=dt;
   const scene1=org[cur.sp.key];if(scene1&&!(calm&&cur.sp.key!=='rider')){if(!cur.end){if(calm){org.done();cur.end=1}else if(scene1(ts-1.1,dt,fx))cur.end=1}}
   else if(ts>.9){org.shed(cur,dt,fx);if(cur.open>=1&&!cur.end){cur.end=1;if(!scene1)say(cur.sp.ko)}}
   if(cur.open>=1)rocks.part(cur,dt); /* 드러난 판 앞으로 굴러든 돌은 옆으로 밀려난다(글자를 가리지 않게) */
   if(cur.end===1){cur.end=2;say(cur.sp.ko+' — 판을 한 번 더 누르면 연구실로 옮겨요')}}
  else if(st==='carry')carryStep(dt);
  else if(st==='sink'){tk+=dt/(calm?.01:1.9);pk(.5*clamp(tk,0,1),dt);if(org.sink(cur,Math.min(1,tk),dt,fx,S0)){rocks.wakeAll();pick()}}
  if(cur){const on=st==='series'||st==='carry';foc=calm?+on:clamp(foc+(on?dt/1.3:-dt/1.1),0,1);const f=1-ease(foc); // 고른 판 말고는 전부 투명하게(밤에 글자 빛이 얼룩으로 남지 않게)
   for(const o of[...org.list,slab]){const v=o===cur?1:f;if(o.fade===v)continue;o.fade=v;o.mesh.visible=v>.01;o.mesh.castShadow=v>.5;o.mesh.traverse(m=>{if(m.isMesh)for(const q of[m.material].flat())q.opacity=v})}}
  org.turn(dt);
  bed.relax(3);rocks.step(dt);grains.step(dt);dust.step(dt);sand.sync();
  look(dt);if(shake)cam.position.add(new T.Vector3((Math.random()-.5)*shake,(Math.random()-.5)*shake,0));
  if(sky.mirror(scene,cam,unseen))ren.shadowMap.autoUpdate=false; // 웅덩이에 비칠 그림을 먼저(그림자는 이때 한 번만 그린다)
  if(foc>0){cam.updateMatrixWorld();focus.render(scene,cam,import.meta.env.DEV&&window.__dbg?.eye?0:ease(foc),cur)}else{sky.haze(true);ren.render(scene,cam)}ren.shadowMap.autoUpdate=true};
 beam.visible=sky.rain.visible=sky.splash.visible=true;org.warm(true);sand.sync();const c1=ren.compileAsync(scene,cam),tm0=ren.toneMapping;ren.toneMapping=T.NoToneMapping;ren.setRenderTarget(rt0);const c2=ren.compileAsync(scene,cam);ren.setRenderTarget(null);ren.toneMapping=tm0;await Promise.all([c1,c2,focus.ready()]);mark('셰이더'); // 화면용과 바코드 읽기·흐림용 셰이더를 같이 만든다
 ren.render(scene,cam);mark('그림1');for(const o of org.list)o.mesh.traverse(m=>{m.frustumCulled=false});readBar();mark('읽기');org.warm(false);focus.render(scene,cam,1,org.list[0]);mark('흐림');ren.render(scene,cam);for(const o of org.list)o.mesh.traverse(m=>{m.frustumCulled=true});mark('첫 그림');beam.visible=false; // 네 판의 셰이더도 미리: 처음 읽을 때 안 멈추게

 /* 그래픽 장치를 잃었다 되찾으면(절전·드라이버 재시작): 한 번만 그려 둔 그림을 다시 그린다. 연구실 안이었으면 새로 연다 */
 $('c').addEventListener('webglcontextrestored',()=>{if(LABS.has(body.dataset.state)&&body.dataset.state!=='carry')return location.reload();lab=null;shared.redo();bed.dirty=true;sky.set(null,true);org.air(sky,true,true)});
 ren.setAnimationLoop(frame)}

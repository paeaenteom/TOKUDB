/* 연구실: 스캔이 끝난 판을 크레인으로 옮겨 와(사람보다 훨씬 큰 석판) 받침에 앉히고, 케이블을 꽂아 컴퓨터에 잇는다. 화면에서 작품을 고르면 옆 케이스의 카드 석판에 새겨진다.
   기계는 전부 최신식·미래식(paeaenteom 지정). 옛것은 석판뿐.
   움직임은 거의 다 시각 t 의 함수라서 건너뛰기는 t 를 끝으로 옮기면 된다. 부품 도구는 lab-parts.js, 낮밤·비·젖은 바닥·비침은 lab-world.js */
import * as T from 'three';
import {clamp,ease,R,glow} from './glow.js';import {makeDust} from './grains.js';import {drawGlyph} from './glyph.js';import {makeCard,CARD_H,CARD_W} from './card.js';import {makeKit,route,V3,HP} from './lab-parts.js';import {makeWorld} from './lab-world.js';import {makeStation} from './station.js';import {TK,PK,kitShow,EACH,CUT} from './times.js';import {castOf,heroOf,CAST} from './cast.js';
export {WORKS} from './works.js';export {makeStele,stones} from './stele.js';export {TK,PK,EACH,CUT,ROW,ROW0,SEATS} from './times.js';
export const LAND=3,PLUG=4.4,RUN=5.6,BOOT=7.2,END=11.6;
const FOOT=.62,FRONT=.15,cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},sm=v=>(v=clamp(v,0,1))*v*(3-2*v);
const img=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('이미지를 못 불러옴: '+s));i.src=s});
let rigG=null;

/* 크레인 집게: 판의 자식으로 붙어서 사막에서도 연구실에서도 같은 것이 판을 문다. k 0 = 물었음, 1 = 저 위.
   k 가 0 에서 조금 오르는 동안은 턱만 벌어지고(놓기), 그다음에 올라간다. 내려올 땐 거꾸로: 벌린 채 내려와 멈춘 뒤 문다 */
export function makeRig({W,H,TH,front}){
 const g=new T.Group(),same={envMap:front.envMap,alphaHash:true},st=new T.MeshStandardMaterial({color:0xb9c0c6,roughness:.34,metalness:.6,...same}),dk=new T.MeshStandardMaterial({color:0x26282b,roughness:.45,metalness:.7,...same}) /* same: 라이더 풍차와 같은 셰이더를 쓰게 해서 새로 안 만든다. 재질은 이 둘뿐 */,{put,box,rod,bolt,ring,flush}=makeKit(),t=H/2,X=W*.42,zc=-TH/2;
 /* 가로대(I 빔): 가운데 판, 위아래 날개, 보강판, 끝판 */
 box(st,W*1.02,.1,.05,0,t+.2,zc);for(const y of[.145,.255])box(st,W*1.04,.018,.2,0,t+y,zc);for(let i=-3;i<=3;i++)box(st,.012,.092,.18,i*W*.15,t+.2,zc);for(const s of[-1,1])box(dk,.016,.14,.21,s*W*.525,t+.2,zc);
 for(const s of[-1,1]){const x=s*X,l=Math.hypot(X,.75);
  box(dk,.15,.05,TH+.16,x,t+.12,zc);rod(st,.02,TH+.12,x,t+.165,zc,'z',10);rod(dk,.032,TH*.5,x,t+.165,zc,'z',12); // 집게 몸통과, 턱을 여닫는 유압 실린더
  for(const z of[.06,-TH-.06])bolt(st,x,t+.15,z,'y',.022,.014); // 턱 굴대
  put(dk,new T.CylinderGeometry(.011,.011,l,6),s*X/2,t+.26+.375,zc,0,0,s*Math.atan2(X,.75));box(st,.03,.06,.06,x*.985,t+.285,zc);ring(dk,.02,.006,x*.97,t+.31,zc,'z',10)} // 매다는 줄, 귀, 고리
 box(st,.17,.22,.05,0,t+1.08,zc+.045);box(st,.17,.22,.05,0,t+1.08,zc-.045);rod(dk,.085,.04,0,t+1.08,zc,'z',20);rod(st,.02,.16,0,t+1.08,zc,'z',8);box(dk,.05,.06,.05,0,t+.98,zc); // 도르래 뭉치
 for(const s of[-1,1])rod(dk,.012,16,s*.045,t+9.1,zc,'y',6);
 for(const q of flush(g,false))q.frustumCulled=false;
 /* 턱: 앞뒤 판이 벌어진다. 안쪽엔 톱니 받침 */
 const jaw=[1,-1].map(d=>{const q=new T.Group(),z0=d>0?.035:-TH-.035;for(const s of[-1,1]){box(dk,.13,.3,.045,s*X,t-.02,0);box(st,.11,.24,.008,s*X,t-.03,-d*.0265);for(const y of[.07,-.11])bolt(st,s*X,t+y,d*.027,'z',.02,.012)}flush(q,false);q.position.z=z0;g.add(q);return{q,z0,d}});
 rigG=g; // 지금 집게가 물고 있는 판을 prep 이 알아보게
 return{g,set(k){const o=sm(k/.16),u=Math.max(0,(k-.08)/.92);for(const j of jaw)j.q.position.z=j.z0+j.d*.07*o;g.position.y=7*(u<.25?2*u*u:u-.125)/.875;g.visible=k<1}}}

export async function makeLab({ren,wide,small,list,world}){
 const [stone,grain]=await Promise.all(['/img/stone.webp','/img/grain.webp'].map(img)),O=list[0],S=9.3/O.H,HW=O.W*S/2,HH=O.H*S,D=O.TH*S,gap=wide?2.05:1.1,TX=HW+gap,TR=wide?1.15:.3,Lr=gap-.2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches; // TX = 옆 탑의 자리, TR = 커넥터가 오가는 거리, Lr = 피스톤 길이
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,120);scene.background=new T.Color(0x07090a);scene.fog=new T.Fog(0x0a0d0e,26,62);
 /* 쇠와 유리에 비칠 방 */
 const es=new T.Scene();es.background=new T.Color(.035,.045,.05);for(const[x,y,z,w,h,c]of[[-6,9,5,5,1.4,[9,8,6.4]],[6,9,5,5,1.4,[5,6,7]],[0,2,12,14,2,[.5,.6,.6]]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(...c),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)}
 let env=null;
 /* 콘크리트: 거푸집 이음매와 구멍, 흘러내린 물자국 */
 const conc=(base,seam)=>{const[c,x]=cv(1024,1024);x.fillStyle=base;x.fillRect(0,0,1024,1024);x.globalCompositeOperation='overlay';x.globalAlpha=.5;for(let i=0;i<4;i++)x.drawImage(stone,i%2*512,(i>>1)*512,512,512);x.globalAlpha=.7;for(let i=0;i<16;i++)x.drawImage(grain,i%4*256,(i>>2)*256,256,256);x.globalCompositeOperation='source-over';
  for(let i=0;i<26;i++){const X=R()*1024,Y=seam?R()*500:R()*1024,h=x.createRadialGradient(X,Y,0,X,Y,60+R()*150);x.globalAlpha=.16;h.addColorStop(0,'#0c0f0e');h.addColorStop(1,'#0c0f0e00');x.fillStyle=h;x.save();if(seam){x.translate(X,Y);x.scale(.16,2.4);x.translate(-X,-Y)}x.fillRect(X-220,Y-220,440,440);x.restore()}
  x.globalAlpha=1;for(let i=0;i<2;i++){x.fillStyle='#0007';x.fillRect(i*512,0,4,1024);x.fillRect(0,i*512,1024,4);x.fillStyle='#ffffff14';x.fillRect(i*512+4,0,2,1024);x.fillRect(0,i*512+4,1024,2)}
  if(seam)for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle='#0009';x.beginPath();x.arc(128+i*256,128+j*256,7,0,7);x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
 const wallT=conc('#596059',1);const floorT=conc('#4d5250',0);
 const std=(color,roughness,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o}),M={wall:std(0xffffff,.92,0,{map:wallT}),shaft:std(0xffffff,.92,0,{map:wallT}),steel:std(0x4a5254,.5,.65),dark:std(0x1b1e20,.55,.5),yel:std(0xaab2b8,.36,.55),shell:std(0xc3c9ce,.3,.6),black:std(0x0b0d0f,.22,.4),rub:std(0x101112,.6),brass:std(0xd3d9de,.22,.9)},strip=new T.MeshBasicMaterial({color:0});
 const {put,box,rbox,rod,bolt,ring,vent,flush}=makeKit(),
  slabWall=(m,w,h,x,y,z,ry,rx=0,u=6)=>{const g=new T.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*w/u,a.getY(i)*h/u);put(m,g,x,y,z,rx,ry)};
 /* 방: 천장에 판이 내려올 구멍 */
 const RX=14,RY=14,ZB=-8,ZF=54,hx=HW+1.2,hz=1.9,PX=HW+.5,PZ=D/2+.75;
 const Wd=makeWorld({ren,scene,world,small,calm,floorT,dim:{HW,D,hx,hz,RX,RY,ZB,ZF,TX,FOOT}}); // 바닥·바깥 빛·비
 slabWall(M.wall,RX*2,RY,0,RY/2,ZB,0);slabWall(M.wall,ZF-ZB,RY,-RX,RY/2,(ZF+ZB)/2,Math.PI/2);slabWall(M.wall,ZF-ZB,RY,RX,RY/2,(ZF+ZB)/2,-Math.PI/2);
 for(const s of[-1,1])box(M.wall,RX-hx,.6,ZF-ZB,s*(RX+hx)/2,RY+.3,(ZF+ZB)/2);box(M.wall,hx*2,.6,-hz-ZB,0,RY+.3,(ZB-hz)/2);box(M.wall,hx*2,.6,ZF-hz,0,RY+.3,(ZF+hz)/2);
 slabWall(M.shaft,hx*2,16,0,RY+8,-hz,0);for(const s of[-1,1])slabWall(M.shaft,hz*2,16,s*hx,RY+8,0,-s*Math.PI/2); // 구멍 위 통로 벽(바깥 빛을 가리면 안 되니 그림자는 안 드리운다)
 for(const s of[-1,1]){box(M.yel,.16,.3,hz*2+.6,s*hx,RY-.1,0);box(M.yel,hx*2,.3,.16,0,RY-.1,s*hz)}
 /* 구멍 덮개: 판이 내려오려고 양옆으로 밀려 열려 있다. 레일과 미는 실린더 */
 for(const s of[-1,1]){box(M.steel,hx-.1,.09,hz*2+.3,s*(hx*1.5+.2),RY-.32,0);for(let i=0;i<4;i++)box(M.dark,.06,.05,hz*2+.2,s*(hx+.5+i*(hx-.9)/3),RY-.39,0);box(M.dark,hx*4+.9,.07,.1,0,RY-.24,s*(hz+.42));rod(M.shell,.035,hx-.4,s*(hx*2.5-.1),RY-.32,s*.6,'x',8);box(M.dark,.3,.16,.3,s*(hx*3-.25),RY-.32,s*.6)}
 for(let x=-12;x<=12;x+=6)box(M.wall,.9,RY,.8,x,RY/2,ZB+.4);for(const s of[-1,1])for(let z=-4;z<30;z+=6)box(M.wall,.8,RY,.9,s*(RX-.4),RY/2,z);
 for(const y of[9.6,10.1]){rod(M.steel,.13,RX*2,0,y,ZB+1.05,'x');for(let x=-9;x<=9;x+=6){box(M.dark,.08,.36,.3,x,y,ZB+.95);ring(M.dark,.145,.02,x+.45,y,ZB+1.05,'x',12)}}rod(M.yel,.09,RX*2,0,9.2,ZB+1,'x'); // 벽 배관: 받침쇠와 이음 고리
 for(const z of[-3.2,3.2])box(M.steel,RX*2,.7,.35,0,RY-.9,z);
 /* 받침: 판 아래 두꺼운 쇠 틀. 틀과 바닥판 사이 홈, 닻 나사, 판 발치를 앞뒤로 잡는 고무 댄 턱 */
 box(M.dark,PX*2,.3,PZ*2,0,.15,0);box(M.black,HW*2+.4,.05,D+.4,0,.32,0);box(M.steel,HW*2+.5,FOOT-.34,D+.5,0,.34+(FOOT-.34)/2,0);
 for(const s of[-1,1])for(const z of[-1,1]){for(let x=.3;x<PX;x+=1.05)bolt(M.brass,s*(PX-x),.305,z*(PZ-.2),'y',.05,.03);
  const x=s*HW*.72,zc=z*(D/2+.13);rbox(M.yel,.5,.8,.18,x,FOOT+.4,zc,.025);box(M.rub,.44,.72,.04,x,FOOT+.4,z*(D/2+.02));for(const a of[-1,1])for(const b of[-1,1])bolt(M.brass,x+a*.17,FOOT+.4+b*.28,z*(D/2+.225),'z',.03,.02)}
 /* 배수로: 구멍으로 들이친 빗물이 받침 앞뒤로 빠진다 */
 for(const z of[-1,1]){box(M.black,PX*2+1.2,.012,.22,0,.006,z*(PZ+.5));for(let x=-PX-.5;x<=PX+.5;x+=.11)box(M.steel,.035,.02,.22,x,.012,z*(PZ+.5))}
 /* 옆 탑: 사람 키를 알 수 있는 난간과 사다리, 커넥터 구동기. 다리엔 바닥판과 닻 나사, 뒤엔 가새 */
 const PY=[3.1,6.5],XS=Math.max(TX+.35+TR,TX+.925),lane=u=>TX+2+u*.3,laneZ=u=>u?-.28:.28; // XS = 구동기 꼬리(케이블이 나오는 곳), lane = 케이블이 내려가는 줄
 for(const s of[-1,1]){const X=s*(TX+.55);
  for(const x of[TX,TX+1.7])for(const z of[-.85,.85]){box(M.steel,.14,8.4,.14,s*x,4.2,z);box(M.dark,.34,.03,.34,s*x,.015,z);for(const a of[-1,1])for(const b of[-1,1])bolt(M.brass,s*x+a*.12,.04,z+b*.12,'y',.022,.02)}
  for(const y of[1.9,4.9,8.3]){for(const z of[-.85,.85])box(M.steel,1.8,.12,.12,s*(TX+.85),y,z);for(const x of[TX,TX+1.7])box(M.steel,.12,.12,1.7,s*x,y,0)}
  for(const[a,b]of[[1.9,4.9],[4.9,8.3]])put(M.steel,new T.CylinderGeometry(.025,.025,Math.hypot(1.7,b-a),6),s*(TX+.85),(a+b)/2,-.85,0,0,Math.atan2(1.7,b-a)*(a<4?1:-1));
  for(const y of[1.95,4.95]){box(M.dark,1.9,.05,1.9,s*(TX+.85),y,0);for(const z of[-.9,.9])box(M.steel,1.9,.1,.02,s*(TX+.85),y+.07,z*1.045);for(const h of[.55,1.1])rod(M.yel,.025,1.8,s*(TX+.85),y+h,.9,'x',6);for(const x of[TX-.05,TX+.6])rod(M.yel,.025,1.1,s*x,y+.55,.9,'y',6)}
  for(let y=.3;y<8.3;y+=.3)rod(M.yel,.02,.45,s*(TX+1.25),y,1,'x',5);for(const x of[1.02,1.48]){rod(M.yel,.025,8.3,s*(TX+x),4.15,1,'y',6);for(const y of[1.95,4.95,8.3])box(M.steel,.04,.04,.12,s*(TX+x),y,.94)}
  for(const[i,y]of PY.entries()){rbox(M.dark,.95,.62,.75,X-s*.1,y,0,.03);rbox(M.yel,.1,.72,.85,s*(TX-.02),y,0,.02);for(const a of[-1,1])for(const b of[-1,1])bolt(M.brass,s*(TX-.075),y+a*.29,b*.35,'x',.03,.02);
   rod(M.steel,.13,XS-TX+.09,s*(TX-.09+XS)/2,y,0,'x',18);ring(M.rub,.118,.03,s*(TX-.1),y,0,'x');for(const z of[-.378,.378])vent(M.black,X-s*.1,y+.04,z,.55,.3,5,'z');box(strip,.012,.05,.2,s*(TX-.076),y-.27,0); // 피스톤이 드나드는 통과 먼지막이, 환기구, 상태등
   rod(M.dark,.135,.1,s*(XS+.01),y,0,'x',14);ring(M.brass,.11,.025,s*(XS+.06),y,0,'x'); // 케이블 물림쇠
   const xv=s*lane(i),zc=laneZ(i);for(const b of i?[1.9,4.9]:[1.9]){box(M.steel,lane(i)-TX-1.76,.04,.08,s*(TX+1.76+lane(i))/2,b,zc);ring(M.dark,.118,.022,xv,b,zc,'y')} // 내려가는 케이블을 탑 가로대에 묶는다
   for(const z of[1.9,3.8]){ring(M.steel,.118,.02,xv,.1,z,'z',10,Math.PI);for(const a of[-1,1])bolt(M.brass,xv+a*.15,.012,z,'y',.03,.024)}}}
 for(const s of[-1,1]){box(strip,HW*2+1.02,.045,.02,0,.2,s*(D/2+.755));box(strip,.02,.045,D+1.52,s*(HW+.51),.2,0)}for(let x=-12;x<=12;x+=6)box(strip,.05,RY-3,.02,x,RY/2,ZB+.81);for(const s of[-1,1])for(let z=-4;z<30;z+=6)box(strip,.02,RY-3,.05,s*(RX-.81),RY/2,z);
 /* 전등 걸이 */
 const LX=i=>(i-1)*(wide?8:4.4),LZ=6.5;for(let i=0;i<3;i++){box(M.dark,2.8,.25,.7,LX(i),RY-1.25,LZ);for(const a of[-1,1]){rod(M.steel,.02,1.13,LX(i)+a*1.1,RY-.56,LZ,'y',6);box(M.steel,.16,.03,.16,LX(i)+a*1.1,RY-.015,LZ)}}
 for(const q of flush(scene))if(q.material===M.shaft)q.castShadow=false;
 if(wide){const[c,x]=cv(256,768);x.globalAlpha=.85;[...'연구실'].forEach((ch,i)=>drawGlyph(x,ch,40,24+i*245,215,'#c9c2a6'));x.globalCompositeOperation='destination-out';for(let i=0;i<700;i++){x.globalAlpha=R()*.8;x.beginPath();x.arc(R()*256,R()*768,R()*R()*7,0,7);x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;for(const s of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(1.75,5.25),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.9}));m.position.set(s*10.45,5,ZB+.03);scene.add(m)}} // 벽에 칠한 '연구실'(고대 문자)
 /* 전등: 판이 앉으면 하나씩 부드럽게 켜진다(LED) */
 const lampU=[0,1,2].map(()=>({k:{value:0}})),lampM=lampU.map((u,i)=>{const m=new T.MeshBasicMaterial({color:0}),b=new T.Mesh(new T.BoxGeometry(2.6,.08,.5),m);b.position.set(LX(i),RY-1.4,LZ);
  const c=new T.Mesh(new T.PlaneGeometry(9,11),glow('varying vec2 v;uniform float k;void main(){float y=.5-v.y*.5,w=mix(.3,1.,y),x=abs(v.x)/w;gl_FragColor=vec4(vec3(.85,.95,.9)*k*.075*smoothstep(1.,.1,x)*(1.-y)*(1.-y),1.);}',u));c.position.set(LX(i),RY-6.9,LZ);scene.add(b,c);return m});
 const hemi=new T.HemisphereLight(0x9fb4b8,0x2c2a22,.2),key=new T.SpotLight(0xfff0d8,0,0,.5,.6,0),rim=new T.SpotLight(0x9cc4ff,0,0,.6,.8,0),aura=new T.PointLight(0xffffff,0,13,1.6),desk=new T.PointLight(0xffffff,0,5,1.6);
 key.position.set(-8.5,13,15);key.target.position.set(0,4.4,0);key.castShadow=true;key.shadow.mapSize.setScalar(small?1024:2048);Object.assign(key.shadow.camera,{near:6,far:40});key.shadow.bias=-.0005;key.shadow.normalBias=.04;key.shadow.autoUpdate=false;rim.position.set(9,12.5,-5);rim.target.position.set(0,5,0);scene.add(hemi,key,key.target,rim,rim.target,aura,desk); // 그림자는 무언가 움직일 때만 새로 그린다(떨림도 없고 가볍다)
 /* 커넥터 넷: 탑의 구동기에서 피스톤이 나와 판 옆면에 무른 받침을 눌러 붙이고(접점 넷), 고리가 돌아 잠근다. 주름관은 비와 먼지를 막는다. 모양 하나를 넷이 같이 쓴다 */
 const head=new T.Group(),lockG=new T.Group();
 put(M.rub,new T.CylinderGeometry(.2,.215,.05,24),.025,0,0,0,0,HP);put(M.brass,new T.CylinderGeometry(.05,.05,.07,14),.03,0,0,0,0,HP);for(let k=0;k<3;k++)put(M.brass,new T.CylinderGeometry(.028,.028,.07,10),.03,Math.cos(k*2.094)*.11,Math.sin(k*2.094)*.11,0,0,HP);
 put(M.steel,new T.CylinderGeometry(.17,.17,.32,24),.21,0,0,0,0,HP);for(let k=0;k<5;k++)ring(M.rub,.118,.036,.4+k*.052,0,0,'x',16);put(M.shell,new T.CylinderGeometry(.085,.085,Lr,16),.62+Lr/2,0,0,0,0,HP);for(const x of[.68,.74])ring(M.dark,.086,.008,x,0,0,'x',16);flush(head);
 put(M.dark,new T.CylinderGeometry(.245,.245,.2,24),.21,0,0,0,0,HP);for(let k=0;k<6;k++)put(M.steel,new T.BoxGeometry(.21,.05,.09),.21,Math.cos(k*1.0472)*.255,Math.sin(k*1.0472)*.255,-k*1.0472);put(M.brass,new T.BoxGeometry(.05,.03,.03),.11,.25,0);flush(lockG);
 const ports=[-1,1].flatMap(s=>PY.map((y,i)=>{const g=new T.Group(),lock=lockG.clone(),ring=new T.Mesh(new T.TorusGeometry(.228,.022,8,32),new T.MeshBasicMaterial({color:0}));ring.rotation.y=HP;ring.position.x=.078;g.add(head.clone(),lock,ring);g.rotation.y=s<0?Math.PI:0;g.position.y=y;scene.add(g);return{s,y,i,g,lock,ring,e:HW-.06,t0:PLUG-.12+i*.16+(s<0?.08:0)}}));

 /* 컴퓨터 책상: 얇은 화면, 빛줄 하나, 유리 자판. 옆엔 카드 석판이 든 연결 케이스. 뒤 단자판으로 바닥 케이블 넷이 들어온다 */
 const con=new T.Group();scene.add(con);const CX=wide?1.35:.3,SW=wide?1.9:.76,SH=wide?1.14:1.02,SY=wide?.8:.68,PW=wide?1280:800,PH=Math.round(PW*SH/SW),KX=wide?-1.75:-.47,NW=wide?.34:.2,portX=k=>CX+(k-1.5)*.26,KZ=.3; // KZ = 자판 자리(화면이 돌아앉아 있어서 더 앞에 두면 오른쪽 모서리가 책상 밖으로 나간다)
 const lite=new T.MeshBasicMaterial({color:0});
 rbox(M.black,wide?6.4:2.6,.07,1.3,0,-.035,-.1,.02);if(wide)box(lite,6.3,.012,.012,0,-.035,.555);box(M.dark,wide?5.6:2.2,4,.8,0,-2.1,-.2);
 box(M.steel,1.24,.36,.03,CX,-.5,-.612);for(let k=0;k<4;k++){rod(M.dark,.135,.09,portX(k),-.5,-.66,'z',14);ring(M.brass,.11,.022,portX(k),-.5,-.71,'z');bolt(M.brass,portX(k)-.13,-.36,-.63,'z',.018,.012)}
 const mon=new T.Group();mon.position.set(CX,0,0);mon.rotation.y=wide?-.2:0;con.add(mon);flush(con);
 rbox(M.shell,SW+.05,SH+.05,.03,0,SY,-.022,.014);rbox(M.black,SW+.036,SH+.036,.02,0,SY,-.004,.009);rbox(M.shell,NW,SY,.03,0,SY/2,-.1,.014);rbox(M.shell,wide?.62:.4,.018,.34,0,.009,-.1,.008);box(lite,SW*.3,.006,.006,0,SY-SH/2-.03,.004);
 rbox(M.shell,SW*.46,SH*.42,.05,0,SY,-.06,.02);vent(M.black,0,SY+SH*.1,-.086,SW*.3,.09,5,'z',.004);rod(M.dark,.028,NW+.03,0,SY-.04,-.086,'x',12);box(M.black,.03,SY*.7,.004,0,SY*.4,-.084);rod(M.dark,.03,.05,-NW/2-.02,.07,-.1,'x',12); // 뒤 전자부와 환기구, 경첩, 목의 선 홈, 케이스로 가는 단자
 if(wide){rbox(M.black,.98,.014,.3,0,.012,KZ,.006);rbox(M.shell,1,.008,.32,0,.004,KZ,.004)}flush(mon);
 const SK=wide?1.5:1.25,px=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})},sx=px(Math.round(PW*SK),Math.round(PH*SK)),scT=new T.CanvasTexture(sx.canvas);scT.colorSpace=T.SRGBColorSpace;scT.anisotropy=8;scT.flipY=false;scT.premultiplyAlpha=true;scT.repeat.y=-1;scT.offset.y=1; // 뒤집기·알파 풀기를 브라우저가 점마다 하지 않게(올리는 시간 줄이기). 화면은 불투명이라 보이는 건 같다. SK: 가까이 가도 글씨가 또렷하게 그림만 촘촘히(자리 숫자는 PW·PH 그대로)
 const face=new T.Mesh(new T.PlaneGeometry(SW,SH),new T.MeshBasicMaterial({map:scT,toneMapped:false,fog:false}));face.position.set(0,SY,.0075);mon.add(face);
 if(wide){const x=px(512,152),t=new T.CanvasTexture((x.strokeStyle='#fff',x.lineWidth=2,x.canvas));for(let j=0;j<4;j++)for(let i=0;i<13;i++){x.beginPath();x.roundRect(12+i*37.6,8+j*35,32,29,6);x.stroke()}const k=new T.Mesh(new T.PlaneGeometry(.96,.285),new T.MeshBasicMaterial({map:t,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0}));k.rotation.x=-Math.PI/2;k.position.set(0,.0205,KZ);mon.add(k);mon.keys=k.material}
 /* 책상에 닿는 곳의 그늘(이 자리는 그림자 등이 안 닿는다) */
 const blobT=new T.CanvasTexture((()=>{const[c,x]=cv(64,64),g=x.createRadialGradient(32,32,6,32,32,32);g.addColorStop(0,'#000c');g.addColorStop(.55,'#0007');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64);return c})()),blobM=new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  blob=(to,w,d,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),blobM);m.rotation.x=-HP;m.position.set(x,.0015,z);m.renderOrder=1;to.add(m)};
 blob(mon,wide?.95:.62,.6,0,-.1);if(wide)blob(mon,1.3,.5,0,KZ);
 /* 연결 케이스: 유리 속에 카드 석판이 서 있고, 양옆 단자가 물면 새김이 들어간다. 새 돌은 받침의 틈으로 올라온다 */
 const cs=new T.Group();cs.position.set(KX,0,wide?.08:.12);cs.rotation.y=wide?.24:.1;cs.scale.setScalar(wide?1:.6);con.add(cs);
 rbox(M.shell,.66,.07,.44,0,.035,0,.02);box(lite,.6,.008,.008,0,.036,.221);rbox(M.black,.47,.03,.16,0,.083,0,.01);box(M.rub,.43,.004,.056,0,.099,.018);for(const s of[-1,1])box(M.brass,.43,.005,.005,0,.1,.018+s*.031); // 받침대의 틈과 접점 레일
 for(const s of[-1,1]){box(M.shell,.014,.65,.014,s*.296,.4,-.176);for(const z of[-1,1])bolt(M.brass,s*.3,.071,z*.19,'y',.008,.004);
  for(const y of[.27,.5]){rbox(M.shell,.1,.05,.05,s*.32,y,0,.012);rod(M.black,.005,y-.09,s*.316,(y+.05)/2,.022,'y',6)}} // 유리 옆벽을 지나는 단자 통과 받침으로 내려가는 가는 선
 vent(M.black,0,.036,-.221,.3,.04,3,'z',.004);rod(M.dark,.03,.05,.345,.04,-.02,'x',12);flush(cs);
 const lid=new T.Group();lid.position.set(0,.735,-.186);cs.add(lid);rbox(M.shell,.62,.022,.38,0,0,.186,.01);box(M.black,.56,.004,.32,0,-.011,.186);for(const s of[-1,1]){box(M.rub,.574,.006,.01,0,-.013,.186+s*.167);box(M.rub,.01,.006,.324,s*.282,-.013,.186);rod(M.shell,.015,.05,s*.2,0,-.004,'x',12)}box(lite,.4,.004,.02,0,-.0145,.246);rod(M.dark,.012,.5,0,0,-.004,'x',10);flush(lid); // 뚜껑: 뒤 경첩으로 젖혀진다. 젖혀지면 안쪽(검은 안감·고무 테·빛줄)이 보인다
blob(cs,.95,.7,0,0);
 /* 유리: 비스듬히 볼수록 방이 더 비치고 덜 투명하다. 모서리엔 유리 두께가 보인다 */
 const glassM=new T.MeshStandardMaterial({color:0xbfd8e2,transparent:true,opacity:.1,roughness:.04,metalness:.1,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 glassM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);diffuseColor.a=mix(.035,.5,fr);outgoingLight=totalDiffuse*diffuseColor.a+reflectedLight.indirectSpecular*(.55+1.6*fr)+vec3(.5,.9,.85)*.012;}\n#include <opaque_fragment>')};
 const gg=new T.BoxGeometry(.6,.655,.36);gg.setIndex([...gg.index.array].filter((_,i)=>i<12||i>=18));gg.clearGroups();const glass=new T.Mesh(gg,glassM);glass.position.y=.398;glass.renderOrder=2;cs.add(glass);
 {const e=new T.MeshBasicMaterial({color:new T.Color(.3,.62,.56),transparent:true,opacity:.55,depthWrite:false});for(const s of[-1,1])box(e,.004,.655,.004,s*.298,.398,.178);box(e,.6,.004,.004,0,.7235,.178);for(const q of flush(cs,false)){q.castShadow=false;q.renderOrder=3}}
 const card=makeCard({stone,grain}),CY=.1+CARD_H/2,rest=new T.Group();rest.position.set(0,CY,.018);rest.rotation.x=-.05;card.mesh.position.copy(rest.position);card.mesh.rotation.copy(rest.rotation);cs.add(rest,card.mesh); // rest: 카드가 내려가 있어도 카메라는 제자리를 본다
 const arms=[-1,1].flatMap(s=>[.27,.5].map(y=>{const g=new T.Group();rod(M.shell,.011,.09,.06,0,0,'x',12);rod(M.black,.022,.035,.022,0,0,'x',16);rod(M.brass,.012,.006,.002,0,0,'x',10);flush(g,false);const q=new T.Mesh(new T.TorusGeometry(.023,.0035,8,24),new T.MeshBasicMaterial({color:0}));q.rotation.y=HP;q.position.x=.012;g.add(q);g.rotation.y=s<0?Math.PI:0;g.position.y=y;cs.add(g);return{s,y,g,q,e:CARD_W/2}}));
 const cardLight=new T.PointLight(0xffffff,0,1.6,1.6);cardLight.position.set(0,.45,.5);cs.add(cardLight);
 /* 케이블: 구동기 꼬리 → 탑 바깥을 따라 아래로 → 바닥 → 책상 뒤 단자. 꺾이는 곳마다 둥글게, 서로 안 겹치게 줄을 나눴다. 빛은 겉에 덧씌운 관이 나른다 */
 const cabM=(u,r)=>glow('varying vec2 u;uniform float h;uniform vec3 c;void main(){float d=h-u.x;gl_FragColor=vec4(c*(step(0.,d)*(exp(-d*14.)*3.+.22*smoothstep(0.,.1,d)*(.7+.3*sin(u.x*90.-h*60.)))),1.);}',u,`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*${r},1.);}`);
 const cabU=[...ports,0].map(()=>({h:{value:-1},c:{value:new T.Color()}})),cabs=cabU.map((p,i)=>{const a=new T.Mesh(new T.BufferGeometry(),M.rub),b=new T.Mesh(a.geometry,cabM(cabU[i],i<4?.012:.003));a.castShadow=true;a.receiveShadow=true;a.frustumCulled=b.frustumCulled=false;(i<4?scene:con).add(a,b);return{a,b}});
 {mon.updateMatrix();cs.updateMatrix();const r=wide?.018:.011,k=cs.scale.x,m=(x,y,z)=>V3(x,y,z).applyMatrix4(mon.matrix),c=(x,y,z)=>V3(x,y,z).applyMatrix4(cs.matrix),A0=m(-NW/2-.04,.07,-.1),B0=c(.37,.04,-.02),gp=Math.max(.04,A0.x-B0.x)*.3,la=Math.min(.26,gp)/mon.scale.x,lb=Math.min(.22,gp),a=m(-NW/2-.04-la,r,0),b=c(.345+lb/k,r/k,-.02),mid=a.clone().lerp(b,.5);mid.z+=wide?.16:.1; // 휴대폰에선 둘 사이가 좁다: 바닥에 눕는 길이를 틈에 맞춰 줄여야 선이 되접혀 고리가 안 생긴다
  const g=new T.TubeGeometry(new T.CatmullRomCurve3([A0,m(-NW/2-.04-la*.35,.066,-.1),a,mid,b,c(.345+lb*.32/k,.04,-.02),B0],false,'centripetal'),90,r,10);cabs[4].a.geometry=cabs[4].b.geometry=g}
 /* 뒤쪽 책상: 돌아서면 보인다. 벽도 책상을 따라 자리 잡는다 */
 const back=new T.Group(),st=makeStation({wide,small,M,stone,grain,blob,cabM,k:cs.scale.x,calm});scene.add(back,st.g);st.g.rotation.y=Math.PI;{const g=new T.PlaneGeometry(RX*2,RY),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*RX/3,a.getY(i)*RY/6);const w=new T.Mesh(g,M.wall);w.rotation.y=Math.PI;back.add(w);for(let x=-9;x<=9;x+=3.6){box(M.steel,.5,RY,.24,x,RY/2,-.12);box(strip,.03,RY-3,.02,x,RY/2,-.25)}for(const y of[1.1,5.6])rod(M.dark,.07,RX*2,0,y,-.3,'x',8);for(const q of flush(back))q.castShadow=false}
 const wire=()=>{const sc=con.scale.x,zd=con.position.z-.6*sc,zr=zd-.24,py=con.position.y-.5*sc;ports.forEach((p,i)=>{const s=p.s,u=p.i,xv=s*lane(u),zc=laneZ(u),e=portX(s<0?1-u:2+u)*sc,zt=zr-(u?.5:.95), // 안쪽 줄이 먼저 꺾여 먼 단자로 간다(서로 안 넘는다)
   g=new T.TubeGeometry(route([V3(s*(XS+.06),p.y,0),V3(s*(XS+.22),p.y,0),V3(xv,p.y,zc),V3(xv,.1,zc),V3(xv,.1,zt),V3(e,.1,zt),V3(e,.1,zr),V3(e,py,zr),V3(e,py,zd+.12)],.3),240,.1,8);cabs[i].a.geometry.dispose();cabs[i].a.geometry=cabs[i].b.geometry=g})};
 /* 판에서 떨어지는 모래(상태 없이 시각으로 계산)와 먼지 */
 const NS=small?500:1400,sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array(NS*3).map(()=>R()),3));const su={t:{value:0},k:{value:0},y:{value:0},uP:{value:700}},sand=new T.Points(sg,new T.ShaderMaterial({uniforms:su,vertexShader:`uniform float t,k,y,uP;varying float s;void main(){float a=fract(position.x*7.+t*.7),q=floor(position.x*7.+t*.7);s=.6+.4*position.z;vec3 p=vec3((fract(position.y+q*.37)*2.-1.)*${HW.toFixed(2)},y-a*a*9.8,(position.z-.5)*${(D*1.1).toFixed(2)}+a*.2);p.x+=(position.z-.5)*a*.6;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=position.y<k&&p.y>0.?projectionMatrix*m:vec4(2.,2.,2.,1.);gl_PointSize=.035*uP/-m.z;}`,fragmentShader:'varying float s;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(vec3(.42,.29,.16)*s,1.);\n#include <colorspace_fragment>\n}'}));sand.frustumCulled=false;scene.add(sand);
 const dust=makeDust(small?40:80);scene.add(dust.pts);

 /* 카메라 */
 const tv=Math.tan(16*Math.PI/180),F={p:V3(0,3.9,20),t:V3(0,4.6,0)},buf=new T.Vector2();let asp=0,dirty=3;
 const fit=a=>{if(a===asp)return;asp=a;cam.aspect=a;const d=Math.max((TX+.9)/(tv*a),HH*.63/tv);F.p.set(0,wide?3.9:3.4,d);F.t.set(0,wide?4.65:3.5,0);cam.updateProjectionMatrix();const q=5.7,yc=F.p.y+(F.t.y-F.p.y)*q/d;con.position.set(0,yc-q*tv+(wide?.17:.36),d-q);con.scale.setScalar(Math.min(1,q*tv*a*2/(wide?5.2:1.5)));wire();st.g.position.set(0,con.position.y,d+q);st.g.scale.copy(con.scale);back.position.z=d+q+1.7;
  const sc=con.scale.x;Wd.desk(0,con.position.z-.2*sc,(wide?2.8:1.1)*sc,.4*sc);dirty=3};
 const seg=(t,a,b)=>ease((t-a)/(b-a)),A={p:V3(),t:V3()},C0=wide?V3(5.4,1.5,17):V3(2.2,1.5,25),C1=wide?V3(8.2,5.3,11.5):V3(6.6,5.2,19),T1=V3(wide?2.4:2.3,4.9,0);
 let o=null,keep=null,rig=null,thud=0,col=new T.Color(),shot=-1,mx=0,my=0;
 /* 화면 그림: 왼쪽 석판이 훑어지고, 오른쪽에 이름·연결 상태·들어가는 단추. 단추 자리 BTN 은 가까이 갔을 때 진짜 단추가 덮는다. 글씨는 아래에서 살짝 올라오며 또렷해진다 */
 const BTN=wide?[72,596,400,104]:[48,PH-170,PW-96,124],BG='#0a0d0f',FT='"Gowun Batang",serif';
 /* 석판 스캔 그림: 판의 부조를 시리즈 빛깔 한 가지로 읽어 낸 모습(글 쪽으로는 스러진다). 판마다 한 번만 만들어 '점 값으로' 옮겨 둔다. 석판 그림(그래픽 카드 쪽 캔버스)을 화면 캔버스에 바로 그리면
    그 뒤로 화면 텍스처 올리기가 장마다 25ms 넘게 걸린다(실측: 1920x1152 에서 25.7ms → 옮겨 둔 그림은 7.3ms) */
 const IMG=wide?[500,0,780,PH]:[0,0,800,600],tc=px(8,8),tc2=px(8,8);let tFor=null;
 const thumb=()=>{if(tFor!==o){tFor=o;const W=Math.round(IMG[2]*SK),H=Math.round(IMG[3]*SK),f=o.front.map.image,sh=f.width*H/W;tc.canvas.width=tc2.canvas.width=W;tc.canvas.height=tc2.canvas.height=H;tc.imageSmoothingQuality='high';tc.drawImage(f,0,f.height*(wide?.2:.23),f.width,sh,0,0,W,H);
   const d=tc.getImageData(0,0,W,H),a=d.data,c=new T.Color(o.sp.light).convertLinearToSRGB(),C=[c.r,c.g,c.b],b=[10,13,15];for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){const v=Math.min(1,(a[i]*.35+a[i+1]*.5+a[i+2]*.15)/190)**1.25,u=wide?sm(x/W/.55):sm((1-y/H)/.45),e=wide?sm((1-x/W)/.06)*sm(y/H/.06)*sm((1-y/H)/.06):1,k=v*u*e*(y%(3*SK|0)?1:.72);for(let j=0;j<3;j++)a[i+j]=b[j]+(255*(C[j]*.82+.18*v)-b[j])*k*.9}
   tc2.putImageData(d,0,0)}return tc2.canvas};
 /* 바뀐 텍스처를 지금 올려 둔다(준비 때, 들어올 때 = 어두운 동안): 안 그러면 카메라가 책상으로 도는 도중(6.5초쯤) 화면·카드 그림이 처음 보이면서 55~60ms 멈춘다 */
 const warm=()=>scene.traverse(m=>{for(const q of[].concat(m.material||[]))for(const v of[...Object.values(q),...Object.values(q.uniforms||{}).map(u=>u.value)])if(v&&v.isTexture&&v.image&&!v.isRenderTargetTexture)ren.initTexture(v)});
 const screen=u=>{const L=o.sp.light,x=sx;x.setTransform(SK,0,0,SK,0,0);x.globalAlpha=1;x.fillStyle=BG;x.fillRect(0,0,PW,PH);scT.needsUpdate=true;if(u<0)return;
  const p=(a,d=.4)=>ease((u-a)/d),up=(a,d=.5)=>calm?0:(1-ease((u-a)/d))*14,rd=clamp((u-1.2)/2.2,0,1),X0=wide?72:48,[X,Y,w,h]=IMG,im=thumb();
  /* 스캔: 빛줄이 지나간 데까지 또렷해진다 */
  x.globalAlpha=.14*p(.6);x.drawImage(im,X,Y,w,h);x.globalAlpha=1;if(rd>0){x.drawImage(im,0,0,im.width,im.height*rd,X,Y,w,h*rd);if(rd<1){const g=x.createLinearGradient(X,0,X+w,0);g.addColorStop(0,L+'00');g.addColorStop(.4,L);g.addColorStop(1,L);x.fillStyle=g;x.fillRect(X,Y+h*rd,w,3)}}
  /* 이름: 고대 문자가 읽히는 대로 한 자씩 켜지고, 그 아래 한글로 풀린다 */
  const N=[...o.sp.ko.replace(/[^가-힣]/g,'')],y0=wide?92:520,W=wide?560:PW-96,gh=Math.min(wide?132:128,W/N.length/.86),lit=i=>ease((rd*(N.length+1)-i)/.8);x.textBaseline='alphabetic';
  N.forEach((c,i)=>{const X=X0+i*gh*.86-gh*.06;x.globalAlpha=.28*p(.1+i*.06);drawGlyph(x,c,X,y0,gh,'#cfd8da');x.globalAlpha=lit(i);if(lit(i)>0)drawGlyph(x,c,X,y0,gh,L)});
  const y1=y0+gh+(wide?96:92);x.globalAlpha=p(.3);x.fillStyle='#f1ece2';x.font=`700 ${wide?66:68}px ${FT}`;x.fillText(o.sp.ko,X0-3,y1+up(.3));
  x.globalAlpha=p(.45);x.fillStyle='#b9b4a8';x.font='28px "Share Tech Mono",monospace';x.fillText(o.id,X0,y1+48+up(.45));
  const y2=y1+(wide?128:112),ok=p(3.45,.35);x.font=`${wide?32:34}px ${FT}`;x.fillStyle='#ded8cb';if(ok<1){x.globalAlpha=p(1)*(1-ok);x.fillText(`새김 읽는 중 ${Math.round(rd*100)}%`,X0,y2)}if(ok>0){x.globalAlpha=ok;x.fillText('석판과 연결됨',X0,y2)}
  x.globalAlpha=p(3.5);x.fillStyle=L;x.beginPath();x.roundRect(BTN[0],BTN[1]+up(3.5),BTN[2],BTN[3],4);x.fill();x.fillStyle=BG;x.font=`700 40px ${FT}`;x.textAlign='center';x.fillText('데이터 보기',BTN[0]+BTN[2]/2,BTN[1]+BTN[3]/2+14+up(3.5));x.textAlign='left';x.globalAlpha=1};

 /* 가까이 보기: 0 책상 전체 · 1 화면 · 2 케이스. 도중에 방향을 바꿔도 그때의 속도를 이어받아 끊기지 않는다 */
 const B={p:V3(),t:V3()},G={p:V3(),t:V3()},v1=V3(),n1=V3(),last={p:V3(),t:V3()},vel={p:V3(),t:V3()},V0={p:V3(),t:V3()};let view=0,vt=9,vd=1.2,spin=0,inj=null,bite=0,fresh=true;
 const goal=()=>{if(!view)return A;const e=st.eyes[view],m=e??(view===1?face:rest);m.updateWorldMatrix(true,false);n1.setFromMatrixColumn(m.matrixWorld,2);const s=n1.length();n1.normalize();G.t.setFromMatrixPosition(m.matrixWorld);
  if(e){const{hw,hh,up}=e.userData,d=Math.max(hh*s/(tv*.8),hw*s/(tv*asp*.95));G.p.copy(G.t).addScaledVector(n1,d);G.p.y+=d*up;return G}
  const d=view===1?Math.max(SH*s/2/(tv*(1-136/innerHeight)),SW*s/2/(tv*asp*(wide?.97:.94))):Math.max(CARD_H*s/2/(tv*.56),CARD_W*s/2/(tv*asp*.52));G.p.copy(G.t).addScaledVector(n1,d);if(view===2){G.p.y+=d*.16;G.p.x+=d*(wide?.12:.05);if(out){const u=.36*s*ease((out.t-TK.LIFT+.1)/.8);G.p.y+=u;G.t.y+=u}}return G};
 /* 뒤돌기: 보는 점을 곧게 옮기면 카메라를 뚫고 지나가 화면이 뒤집힌다. 보는 방향(좌우각·위아래각)을 돌린다. 갈 때는 오른쪽으로, 올 때는 왼쪽으로 */
 const a0=V3(),a1=V3(),turnTo=(g,w)=>{a0.subVectors(B.t,B.p);a1.subVectors(g.t,g.p);const l0=a0.length(),l1=a1.length(),y0=Math.atan2(a0.x,a0.z);let d=Math.atan2(a1.x,a1.z)-y0;if(spin<0)while(d>0)d-=2*Math.PI;else while(d<0)d+=2*Math.PI;const y=y0+d*w,p=Math.asin(a0.y/l0)*(1-w)+Math.asin(a1.y/l1)*w,l=l0+(l1-l0)*w;at.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)).multiplyScalar(l).add(cam.position)};
 /* 카드 들고 가기: 시각 out.t 하나로 뚜껑·카드·태블릿·석판들이 다 정해진다. 도로 넣기는 그 시각을 거꾸로 돌린다 */
 let out=null,pin=null;const p0=V3(),p1=V3(),q0=new T.Quaternion(),q1=new T.Quaternion(),s0=V3(),hold=V3(wide?.34:.02,wide?-.3:-.2,wide?-2.05:-1.5),holdQ=new T.Quaternion().setFromEuler(new T.Euler(-.12,wide?-.16:0,.03)),slotQ=new T.Quaternion().setFromEuler(new T.Euler(-.02,0,0)),
  /* 석판 집어 꽂기: 시각 pin.t 하나로. 캐릭터를 읽기 전에 돌아가면 그대로 되감고, 읽은 뒤면 책상을 캐릭터로 되돌린다 */
  hold2=V3(wide?.3:0,wide?-.24:-.16,wide?-1.9:-1.75),r0=V3(),r1=V3(),r2=V3(),q1v=V3(),rq=new T.Quaternion(),
  /* 들고 가는 돌이 윗책상 판에 잠기지 않게: 책상 위에서는 아랫변을 판 위로 든다(책상 밖으로 나갈수록 풀린다). p = 세계 좌표, h = 돌 높이의 반(책상 단위) */
  over=(p,h)=>{const[x0,x1,z1]=st.desk;st.g.worldToLocal(v1.copy(p));const y=h+.02-3*Math.max(x0-v1.x,v1.x-x1,v1.z-z1,0);if(v1.y<y)p.y+=(y-v1.y)*st.g.scale.y},
  unpin=()=>{if(!pin)return;const m=st.slabs[pin.i].m;m.position.copy(pin.p);m.quaternion.copy(pin.q);pin=null},
  home=()=>{unpin();out=null;cs.add(card.mesh);card.mesh.position.copy(rest.position);card.mesh.rotation.copy(rest.rotation);card.mesh.scale.setScalar(1);lid.rotation.x=0;st.clear();cardLight.position.set(0,.45,.5)};
 /* 돌 옆면이 실제로 어디까지 나와 있나(깨진 테두리라 높이마다 다르다): 커넥터와 카드 단자가 거기까지만 간다 */
 const edges=()=>{for(const p of ports){let e=0;if(o.has)for(const dy of[-.045,0,.045]){const y=(p.y-FOOT-HH/2)/S+dy;let x=o.W/2+.02;while(x>o.W/2-.2&&!o.has(p.s*x,y))x-=.002;e=Math.max(e,x*S)}p.e=e||HW-.06}};
 const armEdge=()=>{for(const a of arms)a.e=card.edge?card.edge(a.s,a.y-CY):CARD_W/2};

 return{scene,cam,fit,
  /* 그래픽 준비(둘레 비침·셰이더): 화면을 잠깐 붙잡으니 어두워진 사이에 한 번만 부른다 */
  async prep(){const pm=new T.PMREMGenerator(ren);env=pm.fromScene(es,.04).texture;pm.dispose();for(const m of[...Object.values(M),Wd.mat,glassM,card.front,card.side,...st.mats])m.envMap=env;await Promise.all(['400','700'].map(w=>document.fonts?.load(w+' 40px "Gowun Batang"','데이터보기새김읽는중석판과연결됨카드을기다리는'+Object.values(CAST).map(c=>c.ko+c.of+c.list.flatMap(o=>[o,...o.kit]).map(o=>o.ko+o.jp+(o.tag??'')).join('')).join('')+list.map(o=>o.sp.ko).join('')))).catch(()=>{});
   /* 석판 셰이더는 이 방의 반사 그림(env)을 단 모습으로 미리 만들어 둔다: 안 그러면 들어온 첫 장과, 바닥에 처음 비치는 순간(2.7초쯤)에 새로 만드느라 멈춘다 */
   const P=list.find(q=>rigG&&rigG.parent===q.mesh)||O,e0=[P.front.envMap,P.side.envMap];P.front.envMap=P.side.envMap=env;try{await Promise.all([ren.compileAsync(scene,cam),ren.compileAsync(P.mesh,cam,scene),Wd.prep(cam,P.mesh)])}finally{[P.front.envMap,P.side.envMap]=e0}
   warm()},
  /* 판을 이 방으로 데려온다 / 돌려보낸다 */
  enter(q,r){o=q;rig=r;col.set(o.sp.light);const m=o.mesh;keep={par:m.parent,q:m.quaternion.clone(),env:o.front.envMap,lit:o.lit.value,glow:o.glow.value,film:o.filmK.value};m.quaternion.identity();m.scale.setScalar(S);o.front.envMap=o.side.envMap=env;scene.add(m);o.filmK.value=0;aura.color.copy(col);desk.color.copy(col).lerp(WHITE,.6);cardLight.color.copy(col).lerp(WHITE,.85);cabU.forEach(u=>u.c.value.copy(col));thud=0;shot=-2;mx=my=0;view=0;vt=9;inj=null;bite=0;fresh=true;dirty=3;home();st.theme(o.sp);st.step(-1,-1,0);card.blank();edges();armEdge();thumb();screen(9);screen(-1);warm();Wd.warm(cam,m)},
  leave(){const m=o.mesh;m.scale.setScalar(1);m.quaternion.copy(keep.q);m.rotation.order='XYZ';m.remove(rig.g);o.front.envMap=o.side.envMap=keep.env;o.lit.value=keep.lit;o.glow.value=keep.glow;o.filmK.value=keep.film;keep.par.add(m);o.place();dust.step(9)},
  /* 화면을 눌렀나 */
  hit(x,y){ray.setFromCamera({x,y},cam);return ray.intersectObject(face,false).length>0},
  look(v,fast,d=1.25){spin=(v>2)!==(view>2)&&!fast?(v>2?-1:1):0;B.p.copy(cam.position);B.t.copy(at);V0.p.copy(vel.p);V0.t.copy(vel.t);view=v;vt=0;vd=fast?.01:d},
  near:()=>vt>=vd,
  /* 화면이 창에서 차지하는 네모(px)와 그 안의 단추 자리(비율) */
  rect(){const q=[-1,1].map(k=>v1.set(k*SW/2,-k*SH/2,0).applyMatrix4(face.matrixWorld).project(cam).clone()),X=v=>(v.x+1)/2*innerWidth,Y=v=>(1-v.y)/2*innerHeight;return[X(q[0]),Y(q[0]),X(q[1])-X(q[0]),Y(q[1])-Y(q[0])]},
  btn:[BTN[0]/PW,BTN[1]/PH,BTN[2]/PW,BTN[3]/PH],
  /* 고른 작품을 카드 석판에 넣기 시작. 끝나면 done(). 지금 서 있는 돌은 받침 속으로 내려가고, 안 보이는 사이에 새 돌로 바뀌어 올라온다 */
  get engraving(){return inj?inj.t:-9},
  card,inject(w,pic,done,fast){if(out)home();st.ready(CAST[w.slug]??null,q=>ren.initTexture(q));inj={t:fast?9:0,done,w,pic,sw:0};if(fast)bite=1},
  /* 새긴 카드를 뒤쪽 태블릿으로. 무엇을 보여 줄지는 카드의 바코드를 읽어서만 정한다. 자료가 없으면 false */
  cast(){return castOf(card.read())},
  take(name,fast){const c=card.read();if(!castOf(c))return false;out={t:0,dir:1,name,code:c};scene.attach(card.mesh);if(fast)this.rush();return true},
  rush(){if(out){out.t=99;out.spun=out.shown=1;this.look(4,true)}},
  /* 카드를 도로 케이스에. 카메라는 모니터로 돌아선다 */
  /* 책상의 몇 번째 석판을 눌렀나(다 새겨진 것만). 번호는 어느 돌을 집을지에만 쓰고, 무엇이 나올지는 꽂은 뒤 그 돌의 바코드에서 읽는다 */
  slabAt(x,y){if(!out||out.dir<0||pin||view!==4)return-1;ray.setFromCamera({x,y},cam);const h=ray.intersectObjects(st.slabs.map(s=>s.m),false)[0],i=h?st.slabs.findIndex(s=>s.m===h.object):-1;return i>=0&&st.can(i)?i:-1},
  slabXY(i){const v=v1.setFromMatrixPosition(st.slabs[i].m.matrixWorld).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},lit:()=>st.slabs.map(s=>s.uK.value>=1),codeAt:i=>st.scan(i), // 시험용
  point(i){st.mark=i},can:i=>!pin&&st.can(i),
  pick(i,fast){if(pin||!out||!st.can(i))return false;const m=st.slabs[i].m;st.mark=-1;pin={i,t:0,dir:1,fast,p:m.position.clone(),q:m.quaternion.clone(),show:1e9};if(fast){pin.t=PK.READ;pin.spun=1;this.look(3,true)}return true},
  pinRush(){if(pin&&pin.dir>0&&pin.t<PK.READ){pin.t=PK.READ;if(!pin.spun)pin.spun=1;this.look(3,true)}},
  unpick(fast){if(!pin||pin.dir<0)return;if(pin.hero){st.unkit(q=>ren.initTexture(q));out.t=TK.SHOW;out.hold=1}if(fast){unpin();this.look(4,true);return}
   const far=pin.shown;pin.t=Math.min(pin.t,PK.READ);pin.dir=-1.35;pin.wait=far?1.15:0;pin.spun=2;if(far)this.look(3,false,1.3);else if(pin.t<PK.OVER)this.look(4,false,1.1),pin.spun=3},
  PK,EACH,COLS:st.COLS,get kitEnd(){return pin?.hero?st.last()*EACH+CUT:0},get pinned(){return pin},get kitting(){return pin&&pin.dir>0?pin.t:-9},
  putBack(fast){if(!out)return this.look(1,fast);if(fast){home();this.look(1,true);return}out.hold=0;if(pin){pin.dir=-4;pin.wait=0;pin.spun=3}out.t=Math.min(out.t,TK.READ);out.dir=-Math.max(1,out.t/2.1);this.look(1,false,out.spun?2.4:1.25)},
  get castReady(){return !!st.cast},get taking(){return out&&out.dir>0?out.t:-9},get castEnd(){return st.END},get cells(){return st.cells},
  step(t,dt,px,py){const m=o.mesh,time=performance.now()/1000;
   /* 내려앉기: 매달려 흔들리다 천천히 닿고, 받침이 살짝 눌렸다 돌아온다 */
   const u=clamp(t/LAND,0,1),e=1-Math.pow(1-u,2.4),td=t-LAND,y=FOOT+12.2*(1-e)-(td>0?.014*Math.exp(-td*7)*Math.sin(td*15):0),sw=(1-ease(u))*.022;m.position.set(Math.sin(t*1.7)*sw*12,y+HH/2,D/2);m.rotation.set(0,Math.sin(t*1.1)*sw*1.6,Math.sin(t*1.7+.4)*sw);
   rig.set(ease((t-3.7)/1.9));su.t.value=t;su.y.value=y;su.k.value=.9*(1-ease((t-1.6)/2.6));
   if(t>=LAND&&!thud){thud=1;if(t<LAND+.5)for(let i=0;i<(small?26:60);i++){const a=R()*6.283,c=Math.cos(a),s=Math.sin(a);dust.add(c*HW,.35,s*D+.3,c*(1.4+R()*2.4),.25+R()*.4,s*(1+R()*1.8)+.3,1.6+R()*1.6,.2,1.8+R())}}
   /* 전등 */
   const on=[.12,.42,.72].map(d=>ease((td-d)/.45)),n=(on[0]+on[1]+on[2])/3;lampU.forEach((q,i)=>{q.k.value=on[i];lampM[i].color.setRGB(3.2*on[i],3.4*on[i],3*on[i])});
   hemi.intensity=.2+.5*n+.22*Wd.now.day*(1-.5*Wd.now.rain);key.intensity=.8+1.5*n;strip.color.copy(col).lerp(WHITE,.55).multiplyScalar(.08+1.1*n);rim.intensity=1.1+1.1*n;
   /* 커넥터: 다가감 → 자리를 맞춤 → 눌러 앉힘 → 고리가 돌아 잠김 → 빛 */
   ports.forEach((p,i)=>{const q=t-p.t0,a=ease(q/.52),b=ease((q-.6)/.18),lock=ease((q-.78)/.24),al=(1-ease((q-.38)/.26))*.014;p.g.position.set(p.s*(p.e-.012*b+.07*(1-b)+(TR-.07)*(1-a)),p.y+al*(i%2?1:-1),al*p.s);p.lock.rotation.x=lock*Math.PI/3*p.s;
    const f=q>1?.55+2.6*Math.exp(-(q-1)*4):0;p.ring.material.color.copy(col).multiplyScalar(f);
    if(b>=1&&!p.hit&&t<END-1){p.hit=1;for(let j=0;j<4;j++)dust.add(p.s*p.e,p.y,D*.2,p.s*(.5+R()),.1-R()*.3,.5+R(),.5+R()*.5,.13,.9)}if(q<0)p.hit=0;
    cabU[i].h.value=t<RUN?-1:t<BOOT+.3?((t-RUN-i*.07)/(BOOT-RUN))*1.05:1.05});
   const got=ease((t-RUN+.3)/.8);o.lit.value=Math.max(keep.lit,1.6);o.glow.value=keep.glow*(.55+.45*got)+got*(.35+.2*Math.sin(time*1.7))+1.6*Math.exp(-Math.pow((t-RUN)*2.2,2));
   aura.position.set(0,4.6,D/2+2.6);aura.intensity=got*(4+1*Math.sin(time*1.7))+20*Math.exp(-Math.pow((t-RUN)*2.2,2));
   /* 컴퓨터 */
   const b=t-BOOT,p=ease(b/.5);face.material.color.setScalar(p);lite.color.copy(col).multiplyScalar(.1+1.5*p);if(mon.keys)mon.keys.color.copy(col).multiplyScalar(.55*p);desk.position.set(CX*.75*con.scale.x,con.position.y+.7,con.position.z+1);desk.intensity=1.1*p;const f=b<0?-2:Math.floor(Math.min(b,END-BOOT)*30);if(f!==shot){shot=f;screen(b<0?-1:f/30)}
   /* 케이스: 단자가 놓고 → 돌이 받침 속으로 내려가 새 돌로 바뀌어 올라오고 → 빛이 케이블로 건너가고 → 단자가 물고 → 새김이 차오른다 */
   if(inj){inj.t+=dt;if(!inj.sw&&inj.t>=.5){inj.sw=1;card.aim(inj.w,inj.pic,o.sp.light);armEdge()}}
   const j=inj?inj.t:-1,k=clamp((j-1.7)/2.1,0,1),x=j-3.8;bite=clamp(bite+clamp((inj&&j>=.95&&!(out&&out.t>.03)?1:0)-bite,-dt/.12,dt/.3),0,1);cabU[4].h.value=j<.7?-1:Math.min(1.05,(j-.7)/.8);
   if(out?.hold&&!pin&&st.cast){out.hold=0;out.fast=1}if(out){out.t+=out.hold?0:dt*out.dir*(out.fast&&out.dir>0?1.7:1);if(out.dir<0&&out.t<=0)home();else if(out.dir>0){if(out.t>=TK.SPIN&&!out.spun){out.spun=1;this.look(3,false,TK.TURN)}if(out.t>=TK.READ&&!out.read){out.read=1;st.read(out.code,out.name)}if(out.t>=TK.SHOW&&!out.shown){out.shown=1;this.look(4,false,1.7)}}}
   if(!out)card.mesh.position.y=CY-(j<0?0:j<.5?ease((j-.1)/.4):1-ease((j-.5)/.4))*.62;
   const run=inj?ease((j-1.7)/.25)*(inj.end?Math.exp(-x*5):1):0,fl=inj?.end?(1-Math.exp(-x*30))*Math.exp(-x*2.4):0,eb=ease(bite);
   arms.forEach(a=>{a.g.position.x=a.s*(a.e+.002+.05*(1-eb));a.q.material.color.copy(col).multiplyScalar(.12+eb*(1.4+2*run*(calm?.5:.5+.5*Math.sin(time*18))))});
   if(j>1.7&&!inj.end){card.fill(k);if(k>=1){inj.end=1;inj.done()}}
   card.front.emissiveIntensity=inj?.end?.16+1.04*Math.exp(-Math.max(0,x)*2.2)+.9*fl+.05*Math.sin(time*1.7):1.2;cardLight.intensity=.5*p+.7*run+1.4*fl+(out?.35*ease(out.t-.5):0);
   dust.step(dt);
   /* 카메라: 올려다보며 따라 내려오고 → 꽂히는 옆을 보고 → 책상 앞으로. 구간이 겹쳐서 멈춰 서는 순간이 없다 */
   const k1=seg(t,3.2,5.6),k2=seg(t,5.2,BOOT+.6),dr=sm(t/3.6),ty=y+HH*.45;A.p.copy(C0);A.p.x-=.5*dr;A.p.y+=.3*dr;A.p.z-=1.1*dr;A.p.lerp(C1,k1).lerp(F.p,k2);A.t.set(0,ty<10?ty:10+2*(1-Math.exp(-(ty-10)/2)),0).lerp(T1,k1).lerp(F.t,k2);
   const free=seg(t,BOOT,BOOT+1);mx+=(px*free-mx)*Math.min(1,dt*3);my+=(py*free-my)*Math.min(1,dt*3);cam.position.copy(A.p);cam.position.x+=mx*(wide?.9:.35);cam.position.y+=my*.25;
   if(td>0&&td<1.2&&!calm){const q=.05*Math.exp(-td*6);cam.position.x+=Math.sin(td*47)*q*.6;cam.position.y+=Math.sin(td*61+1)*q} // 쿵: 잦아드는 떨림
   vt+=dt;if(view||vt<vd){A.p.copy(cam.position);const g=goal(),z=Math.min(1,vt/vd),w=ease(z),h=vd*z*(1-z)*(1-z);cam.position.lerpVectors(B.p,g.p,w).addScaledVector(V0.p,h);if(spin&&z<1)turnTo(g,w);else at.lerpVectors(B.t,g.t,w).addScaledVector(V0.t,h)}else at.copy(A.t);cam.lookAt(at);cam.updateMatrixWorld();
   if(fresh||dt<=0){fresh=false;vel.p.set(0,0,0);vel.t.set(0,0,0)}else{vel.p.subVectors(cam.position,last.p).divideScalar(dt);vel.t.subVectors(at,last.t).divideScalar(dt)}last.p.copy(cam.position);last.t.copy(at);
   /* 카드: 케이스 위로 뽑혀 나와 → 눈앞에 들고 돌아서서 → 리더 앞에서 옆으로 맞추고 → 목 위로 밀어 넣어(e3: 옆 자리가 거의 맞은 뒤에야 뒤로 간다. 기둥과 먼저 꽂힌 돌을 앞으로 비켜 간다) → 눌러 꽂는다. 손에 든 자리는 카메라 기준이라 카메라를 다 옮긴 뒤에 셈한다 */
   if(out){const q=out.t,ins=ease((q-TK.IN)/.45);lid.rotation.x=-1.85*ease((q-TK.LID)/.5)*(1-ease((q-TK.HOLD-.75)/.6));cs.updateWorldMatrix(true,false);cs.matrixWorld.decompose(p1,q1,s0);
     p0.copy(rest.position);p0.y+=.66*ease((q-TK.LIFT)/.75);p0.applyMatrix4(cs.matrixWorld);q0.setFromEuler(rest.rotation).premultiply(q1);const e1=ease((q-TK.HOLD)/.8),e2=ease((q-TK.OVER)/.95),e3=ease((e2-.88)/.12),bob=calm?0:e1*(1-e2)*.012;
     p0.lerp(p1.copy(hold).setY(hold.y+Math.sin(q*4.6)*bob).applyMatrix4(cam.matrixWorld),e1);q0.slerp(q1.copy(cam.quaternion).multiply(holdQ),e1);st.slot.updateWorldMatrix(true,false);p1.setFromMatrixPosition(st.slot.matrixWorld).addScaledVector(n1.setFromMatrixColumn(st.slot.matrixWorld,2),FRONT*(1-e3));p1.y+=.3*s0.x*(1-ins);p0.lerp(p1,e2);q0.slerp(st.slot.getWorldQuaternion(q1).multiply(slotQ),e2);
     over(p0,CARD_H/2*cs.scale.x);card.mesh.position.copy(p0);card.mesh.quaternion.copy(q0);card.mesh.scale.copy(s0);cardLight.position.set(0,.08,.48).multiply(s0).applyQuaternion(q0).add(p0);cs.worldToLocal(cardLight.position);
     const gone=out.dir<0&&(!spin||vt/vd>.55);if(gone&&!out.gone){out.gone=1;st.clear()}if(out.dir>0)st.step(q-TK.READ,out.hold?-1:q-TK.SHOW,time,pin?pin.t:-1,pin?.shown&&pin.dir>0?pin.t-pin.show:-1);else if(gone)st.step(-1,-1,time)}
   else st.step(-1,-1,time);
   /* 집은 석판: 거치대에서 들려 → 손에 들고 돌아서 → 캐릭터 칸 위에 맞춰 → 눌러 꽂는다. 그 순간 바코드를 읽는다 */
   if(pin){if(pin.wait>0)pin.wait-=dt;else pin.t+=dt*pin.dir;const q=pin.t,m=st.slabs[pin.i].m;
    if(pin.dir>0){if(q>=PK.SPIN&&!pin.spun){pin.spun=1;this.look(3,false,PK.TURN)}if(q>=PK.READ&&!pin.read){pin.read=1;pin.code=st.scan(pin.i);pin.hero=heroOf(pin.code);if(pin.hero){st.kit(pin.i,pin.hero,x=>ren.initTexture(x));pin.show=kitShow(pin.hero.kit.length)}else console.warn('석판 코드를 못 읽음',pin.code)}
     if(pin.show<1e9&&!st.kitReady)pin.t=Math.min(pin.t,pin.show-.01);else if(pin.fast&&pin.hero&&!pin.shown)pin.t=pin.show+30;if(pin.t>=pin.show&&!pin.shown){pin.shown=1;this.look(4,pin.fast,1.6)}}
    else if(q<PK.OVER&&pin.spun===2){pin.spun=3;this.look(4,false,1.3)}
    if(q<=0&&pin.dir<0)unpin();else{const e1=ease((q-PK.HOLD)/.75),e2=ease((q-PK.OVER)/.85),e3=ease((e2-.88)/.12),ins=ease((q-PK.IN)/.42),up=ease((q-PK.LIFT)/.6),bob=calm?0:e1*(1-e2)*.01;
     r0.copy(pin.p);r0.y+=.2*up;r0.z+=.06*up;rq.copy(pin.q);st.g.updateWorldMatrix(true,false);st.g.localToWorld(r0);rq.premultiply(st.g.quaternion);
     r0.lerp(r1.copy(hold2).setY(hold2.y+Math.sin(q*4.6)*bob).applyMatrix4(cam.matrixWorld),e1);rq.slerp(q1.copy(cam.quaternion).multiply(holdQ),e1);st.dock.updateWorldMatrix(true,false);r1.setFromMatrixPosition(st.dock.matrixWorld).addScaledVector(n1.setFromMatrixColumn(st.dock.matrixWorld,2),FRONT*(1-e3));r1.y+=.31*st.SC*(1-ins);r0.lerp(r1,e2);rq.slerp(st.dock.getWorldQuaternion(q1).multiply(slotQ),e2);
     cs.localToWorld(r1.copy(cardLight.position));r1.lerp(q1v.copy(r0).add(card.mesh.position).multiplyScalar(.5).add(r2.set(0,.12,-.75)),e2);cardLight.position.copy(cs.worldToLocal(r1));cardLight.intensity+=.5*e2;
     over(r0,CARD_H/2*st.SC);st.g.worldToLocal(r0);m.position.copy(r0);m.quaternion.copy(st.g.quaternion).invert().multiply(rq)}}
   /* 바깥 빛·비, 그림자 */
   const uP=ren.getDrawingBufferSize(buf).y/(2*tv),move=t<RUN+.7||dirty>0;dirty=0;su.uP.value=uP;dust.pts.material.uniforms.uP.value=uP;if(move)key.shadow.needsUpdate=true;Wd.step(t,y+HH,n,1-.8*ease(td/2),move,uP);
   return t>=END}}}
const WHITE=new T.Color(0xffffff),ray=new T.Raycaster(),at=new T.Vector3();

/* 뒤쪽 책상: 카드와 석판을 꽂는 리더(기계 하나에 목이 둘) → 태블릿(해독) → 선 → 바닥 책상에 순서대로 펼쳐 놓은 석판들(하나하나 거치 기계 위에 누워 있고, 데이터는 그 기계로 들어온다). 책상 앞면이 +z 이고, lab.js 가 카메라 뒤에 돌려세운다.
   리더의 목은 둘이다: 작품 카드, 캐릭터 석판. 책상의 석판을 집어 둘째 목에 꽂으면 나머지 돌이 지워지고 그 캐릭터의 폼·무기가 새겨진다.
   그림은 시각의 함수: u = 꽂힌 뒤 지난 초(태블릿), v = 석판으로 신호가 간 뒤 지난 초. 지우기만 흐른 시간으로 */
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {kinds} from './cast.js';import {clamp,ease,glow} from './glow.js';import {makeKit,V3,HP} from './lab-parts.js';import {drawGlyph} from './glyph.js';import {rng,fnv,C128,enc128,row128} from './stone.js';import {CARD_W,CARD_H,shape,solid} from './card.js';import {TK,EACH,CUT,ROW,ROW0,SEATS,PK} from './times.js';
const CW=480,CH=640,FT='"Gowun Batang",serif',MONO='"Share Tech Mono",monospace',BG='#0a0d0f',WHITE=new T.Color(0xffffff);
export function makeStation({wide,small,M,stone,grain,blob,cabM,k,calm}){
 const g=new T.Group(),{put,box,rbox,rod,bolt,ring,vent,flush}=makeKit(),lite=new T.MeshBasicMaterial({color:0}),liq=new T.MeshBasicMaterial({color:0}),core=new T.MeshBasicMaterial({color:0}),led=new T.MeshBasicMaterial({color:0}),far=a=>a.forEach(q=>{q.castShadow=false}); // 그림자 등은 저 앞 판만 비춘다
 const N=SEATS,CO=wide?8:4,RO=Math.ceil(N/CO),SC=wide?1:.9,PX=wide?.56:.46,PZ=wide?.86:.79,SX=wide?1.9:1.98,ZC=wide?.2:.5,FL=-.34,LEANS=.26,SL=CARD_H*SC,LH=wide?.1:.09, // 바닥 책상: 높이 FL, 석판은 LEANS 만큼만 앞이 들려 누워 있다
  X0=wide?-.64:.72,X1=SX+(CO-1)/2*PX+.36,Z0=ZC-RO*PZ/2-.12,Z1=ZC+RO*PZ/2+.16,
  cell=i=>{const r=i/CO|0;return[SX+(i%CO-(CO-1)/2)*PX,ZC+(r-(RO-1)/2)*PZ+.24]}; // [가운데 x, 석판 아랫변 z]. 뒤에서 앞으로, 왼쪽에서 오른쪽으로
 const TW=wide?.84:.56,TH=wide?.58:.78,TX=wide?-1.35:0,LEAN=wide?-.26:-.2,TY=(wide?.05:.58)+TH/2*Math.cos(LEAN),RW=(CARD_W+.12)*k,SW=(CARD_W+.12)*SC,RX=wide?-2.12:-SW/2,QX=wide?RX-(RW+SW)/2:RW/2,RZ=wide?.08:.25,PW=wide?1000:700,PH=Math.round(PW*TH/TW);
 /* 책상 */
 const DW=wide?2.3:1.3,DX=wide?-1.87:0;{const w=DW,x=DX;rbox(M.black,w,.07,1.3,x,-.035,-.1,.02);box(core,w-.1,.005,.006,x,-.035,.5525);box(M.dark,w-.3,4,.8,x,-2.1,-.2)}
 /* 리더: 기계 하나. 긴 레일 한 줄에 목이 둘(작품 카드 = 비율 k, 캐릭터 석판 = 비율 SC) 나 있고, 두 칸 사이 기둥의 눈이 둘을 같이 읽는다. 카드는 아랫단(코드·바코드)만 잠긴다(DIP: 이름 글자는 안 가린다).
    글씨 대신 빛: 칸마다 발치 줄과 양옆 기둥 줄(lite 작품, liq 캐릭터)이 그 칸을 두르고, 앞 비탈의 줄과 눈(core)은 어느 쪽이든 읽으면 밝아진다.
    돌은 slot·dock 에서 뒤로 두께(.0535×비율)만큼 차지한다: 목은 거기에 맞춰 뒤로 치우쳐 있다(앞벽 zi 는 같이 쓰고 뒷벽만 칸마다 다르다) */
 const U=Math.max(k,SC),B=.022*U,RH=.105*U,FW=.034*U,DIP=.076,zg=RZ-.02675*U,zi=RZ+.009*U,zj=RZ-.0625*U,zo=zg+.1*U,zk=zg-.1*U,TILT=Math.atan2(.066,.123),
  bay=[[RX,k,lite],[QX,SC,liq]].map(([x,s,lit])=>({x,s,lit,hl:(CARD_W+.05)*s/2,fl:RH-DIP*s})),[bl,br]=[...bay].sort((a,b)=>a.x-b.x),XA=bl.x-bl.hl-FW,XB=br.x+br.hl+FW,XM=(XA+XB)/2,cw=br.x-br.hl-bl.x-bl.hl,XC=bl.x+bl.hl+cw/2,
  bar=(m,P,x0,x1)=>put(m,new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(-p[0],p[1]))),{depth:x1-x0,bevelEnabled:false}),x0,0,0,0,HP), // 옆모습(z,y)을 x0→x1 로 민 긴 몸
  /* 기둥: 앞은 낮고 뒤로 갈수록 높아지는 날(앞에서 그림을 안 가리고, 뒤에서 돌 옆을 받친다). zf = 앞면, hb = 뒤 높이. on(t,n) = 비탈 위 t(0~1) 자리에서 n 만큼 뜬 점 [y,z] */
  fin=(m,x0,x1,zf,zr,hb)=>{const y0=.157*U,z0=zf-.012*U,l=(hb-y0)/Math.cos(TILT);bar(m,[[zr,B],[zf,B],[zf,.145*U],[z0,y0],[z0-(hb-y0)*.066/.123,hb],[zr,hb]],x0,x1);return{l,on:(t,n=0)=>[y0+Math.cos(TILT)*l*t+Math.sin(TILT)*n,z0-Math.sin(TILT)*l*t+Math.cos(TILT)*n]}};
 {const W=XB-XA,e=.004*U;rbox(M.shell,W+.03*U,B,.3*U,XM,B/2,zg,.008*U);for(const s of[-1,1])bolt(M.dark,XM+s*(W/2-.03*U),B,zg+.132*U,'y',.007*U,.003*U);
  bar(M.steel,[[zi,B],[zo,B],[zo,B+.034*U],[zo-.024*U,RH],[zi,RH]],XA+e,XB-e);bar(M.steel,[[zj,B],[zj,RH],[zk+.014*U,RH],[zk,RH-.022*U],[zk,B]],XA+e,XB-e);
  box(M.black,W-2*FW,.002*U,.026*U,XM,RH,zi+.021*U);put(M.black,new T.BoxGeometry(W-.1*U,.022*U,.002*U),XM,B+.0585*U,zo-.012*U,-Math.atan2(.024,.049));put(core,new T.BoxGeometry(W-.3*U,.003*U,.003*U),XM,B+.0585*U,zo-.012*U,-Math.atan2(.024,.049));box(M.brass,W-2*e,.002*U,.002*U,XM,B+.034*U,zo); // 앞 갑판과 비탈의 검은 유리 띠, 비탈의 빛줄, 턱의 쇠줄
  for(const{x,s,lit,hl,fl}of bay){const zr=RZ-.0625*s;box(M.black,2*hl,fl-B,zi-zj,x,(B+fl)/2,(zi+zj)/2);if(zr-zj>1e-4)box(M.steel,2*hl,RH-B,zr-zj,x,(B+RH)/2,(zr+zj)/2);
   box(M.brass,hl*1.88,.012*s,.002*s,x,RH-.03*s,zr+.001*s);box(lit,hl*1.8,.005*s,.002*s,x,RH-.013*s,zr+.001*s); // 목 뒷벽의 접점 줄과 빛줄(비어 있을 때 들여다보인다)
   for(const[z,d]of[[zi,1],[zr,-1]])box(M.rub,2*hl,.004*U,.005*U,x,RH+.0005*U,z+d*.0005*U);box(lit,hl*1.84,.002*U,.004*U,x,RH+.0012*U,zi+.021*U); // 고무 입술, 발치 빛줄
   for(let i=-4;i<=4;i++)box(M.black,.014*s,.002*U,.026*U,x+i*hl*.2,RH,(zj+zk+.014*U)/2-.004*U);vent(M.black,x,B+.036*U,zk-.0005,hl*1.1,.036*U,3,'z',.003)}
  for(const[b,d]of[[bl,-1],[br,1]]){const x=b.x+d*(b.hl+FW/2),zf=zg+.052*U,f=fin(M.shell,x-FW/2,x+FW/2,zf,zg-.052*U,.28*U),[y,z]=f.on(.5);
   box(b.lit,.004*U,.026*U,.002*U,x,RH+.021*U,zf);put(b.lit,new T.BoxGeometry(.004*U,f.l*.8,.002*U),x,y,z,-TILT);box(M.rub,.004*U,.1*U,.04*U,x-d*FW/2,RH+.06*U,zg-.02*U);
   box(M.black,.002*U,.07*U,.05*U,x+d*FW/2,B+.075*U,zg);for(const q of[-1,1])bolt(M.brass,x+d*FW/2,B+.075*U+q*.05*U,zg,'x',.006*U,.004*U)} // 앞면·비탈의 빛줄, 안쪽 고무 받침, 바깥 뚜껑과 나사
  /* 가운데 기둥: 비탈의 검은 유리 속 눈, 그 양옆에 두 칸의 빛줄. 뒤로 선 하나가 나간다 */
  const zf=zg+.07*U,f=fin(M.shell,XC-cw/2,XC+cw/2,zf,zg-.055*U,.3*U),G=cw-.02*U,r=G/2-.009*U,at=(t,n)=>f.on(t,n*U);put(M.black,new T.BoxGeometry(G,f.l*.86,.003*U),XC,...at(.5,0),-TILT);box(M.black,G,.03*U,.003*U,XC,RH+.022*U,zf);
  put(M.brass,new T.TorusGeometry(r,.0028*U,6,24),XC,...at(.56,.002),-TILT);put(core,new T.CylinderGeometry(r*.8,r*.8,.002*U,24),XC,...at(.56,.0012),HP-TILT);put(M.black,new T.CylinderGeometry(r*.36,r*.36,.003*U,16),XC,...at(.56,.0016),HP-TILT);
  for(const[b,d]of[[bl,-1],[br,1]]){put(b.lit,new T.BoxGeometry(.003*U,f.l*.74,.002*U),XC+d*(G/2-.003*U),...at(.5,.0012),-TILT);box(b.lit,.003*U,.022*U,.002*U,XC+d*(G/2-.003*U),RH+.022*U,zf+.0012*U)}
  rod(M.dark,.022*U,.03*U,XC,B+.04*U,zk-.012*U,'z',16);ring(M.brass,.02*U,.004*U,XC,B+.04*U,zk-.027*U,'z',16)}
 /* 태블릿: 얇은 판 하나가 접이 받침에 기대 선다 */
 const tab=new T.Group();tab.position.set(TX,TY,wide?-.04:-.16);tab.rotation.x=LEAN;g.add(tab);
 {const zc=wide?-.04:-.16,z0=zc+TH/2*Math.sin(-LEAN),y0=TY-TH/2*Math.cos(LEAN); // 아랫변이 앞받침 홈에 얹히고, 뒤에서 다리 하나가 받친다
  if(wide){rbox(M.shell,.46,.05,.1,TX,.025,z0+.005,.012);rbox(M.rub,.44,.026,.012,TX,.056,z0+.022,.004);rbox(M.shell,.3,.012,.36,TX,.007,z0-.17,.005)}
  else{for(const s of[-1,1])rbox(M.shell,.03,y0+.02,.05,TX+s*.2,(y0+.02)/2,z0-.02,.008);rbox(M.shell,.46,.04,.08,TX,y0-.012,z0,.012);rbox(M.shell,.46,.014,.3,TX,.008,z0-.05,.006)}
  const a=[TY+TH*.18*Math.cos(LEAN),zc+TH*.18*Math.sin(LEAN)-.03],b=[.02,z0-.32],l=Math.hypot(a[0]-b[0],a[1]-b[1]);put(M.shell,new T.BoxGeometry(.1,l,.012),TX,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],a[0]-b[0]));if(!wide)rbox(M.shell,.14,.014,.3,TX,.008,z0-.24,.006)}far(flush(g));
 const sheet=(w,h,d,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:8})};
 put(M.shell,sheet(TW+.056,TH+.056,.012,.045),0,0,-.016);put(M.black,sheet(TW+.044,TH+.044,.002,.04),0,0,-.002);rod(M.dark,.004,.002,0,TH/2+.013,.0035,'z',14);box(M.shell,.05,.004,.006,TW/2-.1,TH/2+.031,-.01);far(flush(tab));
 const px=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')},txt=x=>{const t=new T.CanvasTexture(x.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t},plane=(w,h,t)=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false,fog:false}));
 const sx=px(PW,PH),sT=txt(sx),face=plane(TW,TH,sT);face.position.z=.0036;tab.add(face);
 /* 바닥 책상: 낮고 넓은 판 하나 */
 {const w=X1-X0,d=Z1-Z0,x=(X0+X1)/2,z=(Z0+Z1)/2;rbox(M.black,w,.07,d,x,FL-.035,z,.02);for(const s of[-1,1])box(led,w-.12,.008,.008,x,FL-.045,z+s*(d/2+.001));rbox(M.shell,w-.1,.03,d-.1,x,FL-.085,z,.012);box(M.dark,w-.5,4,d-.5,x,FL-2.1,z)}
 const low=new T.Group();low.position.y=FL;g.add(low);
 /* 거치 기계: 석판을 받친 기운 판 → 아랫변을 무는 접점 → 이름이 뜨는 앞머리 → 선이 꽂히는 단자 */
 const RX0=LEANS-HP,sn=Math.sin(LEANS),cs=Math.cos(LEANS),EY0=FL+.085,lay=(m,w,h,d,x,z,s,n)=>put(m,new T.BoxGeometry(w,h,d),x,EY0+s*sn+n*cs,z-s*cs+n*sn,RX0),TAP=.12*SC,at=[];
 for(let i=0;i<N;i++){const[X,z]=cell(i),w=CARD_W*SC;at.push([X,z]);
  rbox(M.black,w*.94,.03,SL*.96,X,FL+.015,z-SL*.5,.008);rbox(M.dark,w*.86,.06,SL*.5,X,FL+.034,z-SL*.72,.01);rbox(M.shell,w*.7,.1,.07,X,FL+.06,z-SL*.88,.012);for(const s of[-1,1])vent(M.black,X+s*w*.431,FL+.04,z-SL*.68,SL*.3,.04,3,'x',.003);
  lay(M.shell,w+.05,SL+.03,.014,X,z,SL/2,-.062);lay(M.rub,w*.9,SL*.92,.006,X,z,SL/2,-.053);for(const s of[-1,1]){lay(M.shell,.012,SL*.9,.034,X+s*(w/2+.018),z,SL/2,-.046);lay(M.brass,.004,SL*.8,.004,X+s*(w/2+.018),z,SL/2,-.028)}
  lay(M.shell,w*.98,.024,.06,X,z,-.02,-.03);lay(M.brass,w*.9,.006,.05,X,z,-.006,-.026);lay(M.shell,w*.24,.016,.062,X,z,SL+.014,-.03);
  rbox(M.shell,w+.05,.06,.13,X,FL+.03,z+.09,.012);put(M.black,new T.BoxGeometry(w+.02,LH+.012,.014),X,FL+.082,z+.092,-.9);box(led,w*.8,.004,.004,X,FL+.046,z+.1562);
  rod(M.dark,.02,.018,X+TAP,FL+.028,z+.16,'z',16);ring(M.brass,.018,.003,X+TAP,FL+.028,z+.17,'z',16);
  blob(low,w*1.35,SL*1.5,X,z-SL*.4)}
 /* 전송 장치: 태블릿에서 온 선을 받아 줄마다 나눠 보낸다 */
 const HX=X0+.17,HD=(RO-1)*PZ+.34;rbox(M.shell,.22,.15,HD,HX,FL+.075,ZC+.3,.02);rbox(M.black,.17,.012,HD-.08,HX,FL+.152,ZC+.3,.005);box(led,.012,.006,HD-.16,HX-.05,FL+.159,ZC+.3);for(const s of[-1,1])vent(M.rub,HX-.111,FL+.08,ZC+.3+s*HD*.27,HD*.3,.08,5,'x',.004);rod(M.dark,.026,.03,HX-.12,FL+.055,ZC+.3,'x',16);ring(M.brass,.022,.004,HX-.135,FL+.055,ZC+.3,'x',16);blob(low,.4,HD*1.25,HX,ZC+.3);
 const TZ=r=>ZC+(r-(RO-1)/2)*PZ+.24+.235;for(let r=0;r<RO;r++){rod(M.dark,.03,.03,HX+.115,FL+.05,TZ(r),'x',16);ring(M.brass,.026,.004,HX+.13,FL+.05,TZ(r),'x',16);const xe=Math.max(...at.slice(r*CO,r*CO+CO).map(p=>p[0]));rbox(M.shell,xe+.1-HX-.2,.006,.07,(xe+.1+HX+.2)/2,FL+.003,TZ(r),.002)}
 for(const[i,[X,z]]of at.entries()){rbox(M.rub,.05,.04,.056,X-.16*SC,FL+.022,z+.235,.008);if(i%CO<CO-1&&i<N-1)box(M.shell,.02,.032,.05,X+PX/2-.02,FL+.018,z+.235)}
 far(flush(g));for(const[x,w,z,d]of[[TX,wide?.8:.6,wide?-.06:-.16,.55],[XM,XB-XA+.3*U,zg,.5*U]])blob(g,w,d,x,z);
 /* 선: 리더 → 태블릿 → 바닥 책상 */
 const wires=[],shine=geo=>{const u={h:{value:-1},c:{value:new T.Color()}};g.add(new T.Mesh(geo,cabM(u,.003)));wires.push(u)},line=(P,r)=>{const geo=new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>V3(...p)),false,'centripetal'),70,r,8);g.add(new T.Mesh(geo,M.rub));shine(geo);return geo},wr=.011,zb=wide?-.16:-.3;
 const feed=line(wide?[[XC,B+.04*U,zk-.03],[XC+.02,.03,zk-.1],[XC+.18,wr,zk-.19],[TX-.34,wr,-.27],[TX-.2,wr,-.22],[TX-.05,.022,zb]]:[[XC,B+.04*U,zk-.03],[XC-.02,.025,zk-.08],[-.26,wr,.03],[-.31,wr,-.18],[-.08,.022,zb]],wr);
{const e=wide?-.72:.65,z=ZC+.3;line([[TX+.05,.022,zb],[TX+.16,wr,zb-.03],[e-.12,wr,wide?0:-.1],[e+.02,-.012,wide?.06:0],[e+.05,FL/2,z*.5],[X0+.012,FL+.05,z-.06],[HX-.13,FL+.055,z],[HX-.1,FL+.055,z]],wr)}
 shine(feed); // 리더에서 나가는 선은 하나: 작품 카드를 읽을 때(wires[0])와 캐릭터 석판을 읽을 때(wires[2]) 빛이 따로 달린다
 /* 줄기 선과 가지 선: u = 신호가 닿는 때(초)라서, 시각 v 하나로 어느 선까지 갔는지가 정해진다. 가지에 닿은 바로 뒤에 그 석판이 새겨진다 */
 const due=i=>.42+i*EACH,sig={h:{value:-1},c:{value:new T.Color()}},tube=(P,n,r,f)=>{const q=new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>V3(...p)),false,'centripetal'),n,r,8),a=q.attributes;for(let i=0;i<a.uv.count;i++)a.uv.setX(i,f(a.position.getX(i),a.uv.getX(i)));return q},cords=[];
 for(let r=0;r<RO;r++){const z=TZ(r),row=at.slice(r*CO,r*CO+CO),x0=row[0][0]-.16*SC;cords.push(tube([[HX+.11,FL+.05,z],[HX+.16,FL+.046,z],[HX+.24,FL+.024,z],...row.map(p=>[p[0]-.16*SC,FL+.024,z]),[row.at(-1)[0]-.1*SC,FL+.024,z]],140,.015,x=>due(r*CO)+(x-x0)/PX*EACH))}
 at.forEach(([X,z],i)=>cords.push(tube([[X-.16*SC,FL+.03,z+.225],[X-.13*SC,FL+.024,z+.196],[X,FL+.014,z+.188],[X+TAP-.03,FL+.018,z+.2],[X+TAP,FL+.028,z+.182],[X+TAP,FL+.028,z+.16]],26,.0095,(x,u)=>due(i)+.26*u)));
 {const q=mergeGeometries(cords);for(const c of cords)c.dispose();g.add(new T.Mesh(q,M.rub),new T.Mesh(q,cabM(sig,.003)))}
 /* 석판: 처음엔 빈 돌. 신호가 오면 아래에서 위로 새겨진다(두 그림을 셰이더에서 갈아탄다: 캔버스를 다시 안 그려 가볍다) */
 const K=small?1:1.25,cv=()=>{const x=px(CW*K|0,CH*K|0);return x},blankX=cv(),blankT=txt(blankX);blankT.wrapS=blankT.wrapT=T.RepeatWrapping;const side=new T.MeshStandardMaterial({map:blankT,roughness:.9}),uC={value:new T.Color()},uB={value:blankT};
 const slabs=Array.from({length:N},(_,i)=>{const L=[cv(),cv(),cv()],t=L.map((x,j)=>{const q=new T.CanvasTexture(x.canvas);if(j!==1)q.colorSpace=T.SRGBColorSpace;q.anisotropy=8;return q}),uK={value:0},sh=shape(fnv('cast'+i)),f=new T.MeshStandardMaterial({map:t[0],bumpMap:t[1],bumpScale:3,emissiveMap:t[2],emissive:0xffffff,emissiveIntensity:.6,roughness:.8});
  f.onBeforeCompile=s=>{Object.assign(s.uniforms,{uK,uC,uB});s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uK;uniform vec3 uC;uniform sampler2D uB;float rev,hot;')
   .replace('#include <map_fragment>','#include <map_fragment>\n{float x=vMapUv.x,e=uK*1.16-.07-vMapUv.y+.026*sin(x*37.)+.018*sin(x*91.+2.);rev=smoothstep(0.,.012,e);hot=exp(-abs(e)*(e>0.?16.:60.))*step(.001,uK)*(1.-smoothstep(.9,1.,uK));diffuseColor.rgb=mix(texture2D(uB,vMapUv).rgb,diffuseColor.rgb,rev);}')
   .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('dHdxy_fwd()','dHdxy_fwd()*rev'))
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=totalEmissiveRadiance*rev+uC*hot*2.2;')};
  const m=new T.Mesh(solid(sh.P),[f,side]),[x,z]=cell(i);m.scale.setScalar(SC);m.rotation.x=RX0;m.position.set(x,EY0+SL/2*sn,z-SL/2*cs);g.add(m);return{L,t,uK,sh,f,m}});
 /* 이름표: 한 장에 두 줄로 */
 const LW=CARD_W*SC,NC=Math.ceil(N/2),CWL=wide?340:300,CHL=Math.round(CWL*LH/LW),lx=px(CWL*NC,CHL*2),lT=txt(lx),tags=[];for(let i=0;i<N;i++){const p=plane(LW,LH,lT),u=p.geometry.attributes.uv,c=i%NC,r=i/NC|0,[x,z]=cell(i);for(let j=0;j<4;j++)u.setXY(j,(c+u.getX(j))/NC,1-(r+1-u.getY(j))/2);p.rotation.x=-.9;p.position.set(x,FL+.082+.0076*Math.sin(.9),z+.092+.0076*Math.cos(.9));g.add(p);tags.push(p)}
 const light=new T.PointLight(0xffffff,0,5,1.4);light.position.set(SX-(wide?1.1:.7),1.75,ZC+.5);g.add(light);
 /* 카메라가 볼 자리: 3 리더와 태블릿, 4 바닥 책상 전체(위에서 비스듬히) */
 const eye=(x,y,z,hw,hh,up,e=0)=>{const o=new T.Object3D();o.position.set(x,y,z);o.rotation.x=-e;o.userData={hw,hh,up};g.add(o);return o},eyes={3:wide?eye(-1.93,small?.25:.33,0,1.04,small?.52:.44,.2):eye(0,.72,0,.44,.78,.1),4:wide?eye((X0+X1)/2,FL+.1,ZC+.05,(X1-X0)/2+.07,small?.98:.86,0,.98):eye((X0+X1)/2,FL+.1,ZC+.05,(X1-X0)/2,1.6,0,1.12)};
 /* 석판이 한 줄도 안 되게 적으면 가운데 줄 한복판에 모아 놓고 카메라가 다가간다. seatOf[i] = i 번 석판이 놓인 자리(새겨지는 차례이기도 하다) */
 const wideEye={p:eyes[4].position.clone(),u:eyes[4].userData};let seatOf=at.map((_,i)=>i);
 const frame=n=>{const e=eyes[4];if(n>=CO||!n){e.position.copy(wideEye.p);e.userData=wideEye.u;return}const a=at[seatOf[0]],b=at[seatOf[n-1]];e.position.set((a[0]+b[0])/2,FL+.1,a[1]-SL*.4);e.userData={...wideEye.u,hw:Math.min(wideEye.u.hw,(n/2+.6)*PX),hh:wideEye.u.hh*(wide?.62:.34)}},
  seat14=n=>{const s=n<CO?(RO>>1)*CO+(CO-n>>1):0,top=Array.from({length:n},(_,i)=>s+i);seatOf=[...top,...at.map((_,i)=>i).filter(i=>!top.includes(i))];slabs.forEach(({m},i)=>{const[x,z]=at[seatOf[i]];m.rotation.set(RX0,0,0);m.position.set(x,EY0+SL/2*sn,z-SL/2*cs);tags[i].position.x=x;tags[i].position.z=z+.092+.0076*Math.cos(.9)});frame(n)};
 const slot=new T.Object3D();slot.position.set(RX,bay[0].fl+CARD_H/2*k,RZ);g.add(slot);const dock=new T.Object3D();dock.position.set(QX,bay[1].fl+CARD_H/2*SC,RZ);g.add(dock);

 const tile=(x,t,z,a,op='source-over')=>{x.save();x.globalCompositeOperation=op;x.globalAlpha=a;for(let i=0;i<CW;i+=z)for(let j=0;j<CH;j+=z)x.drawImage(t,i,j,z,z);x.restore()},
  bg=['#24262b','#131418'],rock=(c,b)=>{const q=c.createLinearGradient(CW*.4,0,CW*.6,CH);q.addColorStop(0,bg[0]);q.addColorStop(1,bg[1]);c.fillStyle=q;c.fillRect(0,0,CW,CH);tile(c,stone,512,.6);if(b){b.fillStyle='#8c8c8c';b.fillRect(0,0,CW,CH);tile(b,stone,512,.8)}};
 /* 파인 홈: draw 가 그린 모양대로 겉을 깎는다. 바닥 = 드러난 속돌, 왼쪽 위 = 턱이 드리운 그늘, 오른쪽 아래 = 빛 받는 모서리. dx·dy = 턱의 깊이 */
 const A=cv(),F=cv(),cut=(c,b,draw,dx,dy)=>{const on=(x,f)=>{x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,x.canvas.width,x.canvas.height);x.setTransform(K,0,0,K,0,0);f()},put=(x,o,X=0,Y=0)=>{x.globalAlpha=o;x.drawImage(F.canvas,X,Y,CW,CH);x.globalAlpha=1},tint=q=>on(F,()=>{F.drawImage(A.canvas,0,0,CW,CH);F.globalCompositeOperation='source-in';F.fillStyle=q;F.fillRect(0,0,CW,CH)});
  on(A,()=>draw(A));tint('#000');put(c,.6,-dx*.7,-dy*.5);tint('#c3cad6');put(c,.5,dx*.7,dy*.6);tint('#000');put(b,.95);
  tint('#98928a');F.globalCompositeOperation='source-atop';F.globalAlpha=.75;for(let x=0;x<CW;x+=300)for(let y=0;y<CH;y+=300)F.drawImage(stone,x,y,300,300);F.globalAlpha=1;put(c,1);
  for(const[m,o]of[[1,.8],[2,.45],[3.4,.35]]){tint('#050506');F.globalCompositeOperation='destination-out';F.drawImage(A.canvas,dx*Math.min(m,2),dy*m,CW,CH);put(c,o)}};
 const paint=(o,i,im)=>{const{L:[c,b,gl],sh,t}=slabs[i],sd=fnv(o.art);for(const x of[c,b,gl]){x.setTransform(K,0,0,K,0,0);x.globalAlpha=1}rock(c,b);gl.fillStyle='#000';gl.fillRect(0,0,CW,CH);
  for(const f of sh.o.F){c.beginPath();f.pts.forEach((p,j)=>c[j?'lineTo':'moveTo'](...p));c.fillStyle=f.q===0||f.q===3?'#ffffff24':'#0006';c.fill()}
  if(im){c.drawImage(im[0],0,50,CW,410);b.drawImage(im[1],0,50,CW,410)}
  tile(c,grain,256,.45,'overlay');tile(b,grain,256,.3,'overlay');
  const n=o.no?String(o.no).padStart(2,'0'):o.tag,ch=[...o.ko.replace(/[^가-힣]/g,'')],h=Math.min(76,(CW-90)/((ch.length-1)*.8+.67)),st=Math.min(h*.88,(CW-90-h*.67)/Math.max(1,ch.length-1)),x0=(CW-(ch.length-1)*st-h*.67)/2,
   say=(x,s)=>{x.fillStyle=s;x.font=o.no?`30px ${MONO}`:`700 24px ${FT}`;x.textAlign='left';x.fillText(n,34,o.no?50:49);x.font=`30px ${MONO}`;x.letterSpacing='4px';x.textAlign='center';x.fillText(o.code,CW/2+2,576);x.letterSpacing='0px';ch.forEach((q,j)=>drawGlyph(x,q,x0+j*st,464+(76-h)/2,h,s))};
  say(gl,hue);cut(c,b,x=>say(x,'#fff'),.9,1.2);
  /* 맨 아래: 자기 코드의 진짜 바코드. 밝은 칸을 끌로 파내 속돌이 드러나고, 안 파낸 검은 겉이 막대로 남는다. 한 칸 = 딱 2화소(폰 K=1 에서도 안 뭉갠다), 양 끝 홈은 첫 막대가 겉과 안 붙게 하는 여백 */
  const E=[4,...enc128(o.code).flatMap(q=>C128[q]),2,3,3,1,1,1,2,4],r=rng(sd^77);let u=CW/2-E.reduce((a,b)=>a+b);
  cut(c,b,x=>{x.fillStyle='#fff';E.forEach((w,j)=>{if(j%2===0){const y=588+r()*2.6,e=622+r()*3,g=(r()-.5)*1.6;x.beginPath();x.moveTo(u,y+g);x.lineTo(u+w*2,y-g);x.lineTo(u+w*2,e+g);x.lineTo(u,e-g);x.fill()}u+=w*2})},.3,2.6);
  for(const q of t)q.needsUpdate=true};
 const names=on=>{lx.fillStyle=BG;lx.fillRect(0,0,lx.canvas.width,lx.canvas.height);lx.textBaseline='middle';want.forEach((o,i)=>{if(!o||!on[i])return;const x=(i%NC+.5)*CWL,y=((i/NC|0)+.5)*CHL;lx.textAlign='center';lx.fillStyle='#f1ece2';lx.font=`700 ${CHL*.44|0}px ${FT}`;lx.fillText(o.ko,x,y-CHL*.2,CWL*.95);lx.fillStyle=hue;lx.font=`${CHL*.29|0}px ${FT}`;lx.fillText(o.jp,x,y+CHL*.26,CWL*.95)});lT.needsUpdate=true};
 /* 태블릿 화면 */
 const bars=(code,x,y,w,h,k)=>{const E=[...enc128(code).flatMap(c=>C128[c]),2,3,3,1,1,1,2],n=E.reduce((a,b)=>a+b),u=w/n;let q=0;E.forEach((m,i)=>{if(i%2===0&&q*u<w*k)sx.fillRect(x+q*u,y,Math.min(m*u,w*k-q*u),h);q+=m})};
 const screen=(u,S)=>{const x=sx,p=(a,d=.35)=>ease((u-a)/d),X=wide?56:44;x.globalAlpha=1;x.fillStyle=BG;x.fillRect(0,0,PW,PH);x.textAlign='left';x.textBaseline='alphabetic';sT.needsUpdate=true;
  if(u<0||!S){x.fillStyle='#b9b4a8';x.font=`34px ${FT}`;x.textAlign='center';x.fillText('카드 석판을 기다리는 중',PW/2,PH/2+60);x.strokeStyle='#5d666b';x.lineWidth=3;x.strokeRect(PW/2-30,PH/2-78,60,80);x.beginPath();x.moveTo(PW/2-54,PH/2+12);x.lineTo(PW/2+54,PH/2+12);x.stroke();return}
  /* 글씨를 폭에 맞춰 줄인다(찌그러뜨리지 않고) */
  const fit=(t,w,n,f)=>{x.font=f(n);const m=x.measureText(t).width;if(m>w)x.font=f(Math.floor(n*w/m))};
  const{code,title,list,head}=S,kit=!!list[0]?.kind,q=clamp((u-.1)/.75,0,1);x.fillStyle=hue;bars(code,X,46,PW-2*X,54,q);if(q<1){x.fillStyle='#fff';x.fillRect(X+(PW-2*X)*q,38,3,70)}x.fillStyle='#b9b4a8';x.font=`28px ${MONO}`;x.fillText(code.slice(0,Math.ceil(q*code.length)),X,140);
  /* 이름: 고대 문자가 한 자씩 켜지고 한글로 풀린다 */
  const t=[...title.replace(/[^가-힣]/g,'')],a=p(1.05,.4);t.forEach((c,i)=>{const v=p(.8+i*.05)*(1-a);if(v>0){x.globalAlpha=v;drawGlyph(x,c,X+i*62,166,76,hue)}});x.globalAlpha=a;x.fillStyle='#f1ece2';x.font=`700 ${wide?54:48}px ${FT}`;x.fillText(title,X-2,222);x.globalAlpha=p(ROW0+list.length*ROW+.2);x.fillStyle=hue;const hd=wide?head:head.replaceAll(' · ','  ').replace(/(\D) (\d)/g,'$1$2');fit(hd,wide?1e4:PW-2*X-190,30,n=>`${n}px ${FT}`);x.textAlign='right';x.fillText(hd,PW-X,wide?220:140);x.textAlign='left';
  const cols=wide?2:1,per=Math.ceil(list.length/cols),y0=wide?270:286,dy=Math.min(86,(PH-y0-16)/per),cw=(PW-2*X)/cols,num=list.some(o=>o.no),ix=kit?74:num?52:0,tight=wide&&dy<60,room=cw-ix-(wide?24:150);list.forEach((o,i)=>{const s=ROW0+i*ROW,x0=X+(i/per|0)*cw,y=y0+i%per*dy,h=Math.min(50,dy*.84),d=p(s+.26,.3);x.globalAlpha=p(s,.2);x.fillStyle=kit?hue:'#8f989c';x.font=kit?`26px ${FT}`:`26px ${MONO}`;if(kit||num)x.fillText(kit?o.kind:o.no?String(o.no).padStart(2,'0'):'—',x0,y+h*.58);
    [...o.ko.replace(/[^가-힣]/g,'')].forEach((c,j,a)=>{x.globalAlpha=p(s+j*.02,.16)*(1-d);const g=Math.min(h,room/a.length/.8);if(x.globalAlpha>0)drawGlyph(x,c,x0+ix+j*g*.8,y,g,hue)});x.globalAlpha=d;x.fillStyle='#f1ece2';fit(o.ko,room,tight?27:wide?31:30,n=>`700 ${n}px ${FT}`);x.fillText(o.ko,x0+ix,y+h*(tight?.5:.56));const w=x.measureText(o.ko).width;x.fillStyle='#b9b4a8';x.font=`20px ${FT}`;const left=(wide?room:kit||num?room-14:cw-ix)-w-12;if(x.measureText(o.jp).width*.75<left)x.fillText(o.jp,x0+ix+w+12,y+h*(tight?.48:.54),left);x.fillStyle=hue;x.font=`${tight?18:21}px ${MONO}`;if(wide)x.fillText(o.code,x0+ix,y+h*1.02);else{x.textAlign='right';x.fillText(o.code,PW-X,y+h*.56);x.textAlign='left'}});x.globalAlpha=1};

 /* want = 자리마다 있어야 할 그림, done = 지금 돌에 칠해진 그림. 다르면 돌을 먼저 지우고(uK=0) 안 보이는 사이에 한 장씩 다시 칠한다 */
 let cast=null,want=Array(N).fill(null),title='',code='',hue='#ffffff',shot=null,named='',job=0,hero=null,seat=-1,keep=-1,was=0;const col=new T.Color(),done=Array(N).fill(null),nap=ms=>new Promise(r=>setTimeout(r,ms)),wait=PK.READ+.25, // wait: 캐릭터를 읽은 뒤에야 나머지 돌을 지운다
  pic=o=>Promise.all(['','-b'].map(async q=>{const m=new Image();m.src=o.pic+q+'.webp';await m.decode();return m})).catch(e=>(console.warn('벽화 없이 새김',o.pic,e),null)),full=()=>want.every((o,i)=>!o||done[i]===o),
  dress=async(to,up)=>{const j=++job;want=Array.from({length:N},(_,i)=>to[i]??null);const P=want.map((o,i)=>o&&done[i]!==o?pic(o):null);for(let i=0;i<N;i++){if(!P[i])continue;const im=await P[i];do await nap(45);while(j===job&&slabs[i].uK.value>0);if(j!==job)return;done[i]=null;paint(want[i],i,im);for(const q of slabs[i].t){await nap(25);if(j!==job)return;up?.(q)}done[i]=want[i]}},
  kitAt=i=>i<seat?i:i-1, // 꽂은 석판의 자리만 비우고 앞에서부터
  ramp=(v,i)=>clamp((v-.7-seatOf[i]*EACH)/CUT,0,1);
 return{g,eyes,slot,dock,face,light,slabs,SC,COLS:CO,desk:[DX-DW/2,DX+DW/2,.55], // desk = 윗책상 판의 왼쪽·오른쪽·앞 끝
  mats:[side,...slabs.map(s=>s.f)],
  /* 이 판의 빛깔로(돌은 어느 작품이든 검은 돌)(어두운 사이에). 빈 돌 그림 한 장을 새로 칠한다 */
  theme(sp){hue=sp.light;col.set(hue);uC.value.copy(col);wires.forEach(w=>w.c.value.copy(col));sig.c.value.copy(col);blankX.setTransform(K,0,0,K,0,0);rock(blankX);tile(blankX,grain,256,.7,'overlay');blankT.needsUpdate=true;done.fill(null);this.ready(null)},
  /* 캐릭터 그림을 미리 그려 둔다. 한 장씩 나눠서(카드가 새겨지는 동안) 화면이 안 멈추게. 이미 칠해진 돌은 건너뛴다 */
  ready(c,up){this.clear();cast=c;seat14(c?.list.length??N);return dress(c?.list??[],up)},
  get cast(){return cast&&!hero&&full()?cast:null},
  /* 꽂힌 카드에서 읽은 것 */
  read(c,t){code=c;title=t},
  /* i 번 석판이 다 새겨져 집을 수 있나(폼·무기 자료가 없는 석판은 안 집힌다) / 그 석판의 바코드 읽기(화소에서. 폰은 막대 한 칸이 2화소뿐이라 row128 의 3화소 평균에 뭉개진다: 줄을 두 배로 늘려 읽는다) */
  can(i){return !hero&&!!want[i]?.kit?.length&&done[i]===want[i]&&slabs[i].uK.value>=1},
  scan(i){const c=slabs[i].L[0].canvas,W=c.width,d=c.getContext('2d').getImageData(0,(c.height*605/CH|0)-4,W,8).data,r=new Float32Array(W*2);for(let x=0;x<W*2;x++)for(let j=0;j<8;j++)r[x]+=d[(j*W+(x>>1))*4]/8;return row128(r,W*2).t??''},
  /* i 번 석판이 둘째 칸에 꽂혀 h 로 읽혔다: 나머지를 지우고 h.kit 을 칠한다. unkit = 캐릭터로 되돌린다 */
  kit(i,h,up){hero=h;seat=keep=i;frame(N);const o=want[i];return dress(Array.from({length:N},(_,j)=>j===i?o:h.kit[kitAt(j)]??null),up)},
  unkit(up){hero=null;frame(cast.list.length);return dress(cast.list,up)},
  get kitReady(){return !!hero&&full()},
  last:()=>Math.max(...want.map((o,j)=>o&&j!==seat?seatOf[j]:0)), // kit 이 놓이는 마지막 자리
  mark:-1, // 가리키는 석판(마우스·자판)
  clear(){job++;for(const s of slabs)s.uK.value=0;names([]);named='';shot=null;hero=null;seat=keep=-1;this.mark=-1},
  /* w = 석판을 집은 뒤 지난 초(안 집었으면 -1), z = 폼·무기 신호가 간 뒤 지난 초 */
  step(u,v,time,w=-1,z=-1){const dt=clamp(time-was,0,.05);was=time;const q0=hero?w-PK.READ:u,S=hero?{code:hero.code,title:hero.ko,list:hero.kit,head:kinds(hero.kit).map(a=>a.join(' ')).join(' · ')}:cast&&{code,title,list:cast.list,head:`${cast.ko} ${cast.list.length}${cast.of}`},f=q0<0?-1:Math.floor(Math.min(q0,ROW0+N*ROW+1.2)*30),fk=(hero?.code??'')+f;if(fk!==shot){shot=fk;screen(f<0?-1:f/30,S)}
   const V=hero?z:v;let on='',busy=0;slabs.forEach((s,i)=>{const ok=want[i]&&done[i]===want[i],q=!ok||V<0&&i!==keep?0:i===keep?1:ramp(V,i),k=s.uK.value,n=q>=k?q:calm?q:Math.max(q,k-dt/.45);s.uK.value=n;on+=n>.55?1:0;if(n>0&&n<1)busy=1;s.f.emissiveIntensity=.03+(i===keep?(w>=PK.READ?.3:0):1.5*Math.exp(-Math.max(0,V-.7-seatOf[i]*EACH-CUT)*2.4))+(i===this.mark&&!hero?.5:0)});if(!hero&&keep>=0&&ramp(v,keep)>=1)keep=-1;
   const nm=on+(hero?'k':'')+want.map(o=>o?.art).join();if(nm!==named){named=nm;names([...on].map(Number))}
   wires[0].h.value=u<-.05?-1:Math.min(1.05,(u+.05)/.5);wires[1].h.value=V<0?-1:Math.min(1.05,V/.42);wires[2].h.value=w<PK.READ-.05?-1:Math.min(1.05,(w-PK.READ+.05)/.5);sig.h.value=V<0?-1:Math.min(V,due(N-1)+.6);
   /* 리더의 빛: 기다리는 칸은 은은하게 숨쉬고(캐릭터 칸은 석판이 나온 뒤부터), 읽으면 밝아진다 */
   const lamp=(m,a,on)=>{const e=a<0?0:ease(a/.4),s=(on?.35+(calm||a>=0?0:.16*Math.sin(time*2.6)):.05)*(1-e)+1.55*e+(calm||a<0?0:.5*e*(a<ROW0+N*ROW?.5+.5*Math.sin(time*16):0));m.color.copy(col).multiplyScalar(s);return s};core.color.copy(col).multiplyScalar(Math.max(lamp(lite,u,1),lamp(liq,w<0?-1:w-PK.READ,v>=0)));
   const sh=V<0?0:ease((V-.4)/1.2);led.color.copy(col).lerp(WHITE,.75).multiplyScalar(.45+1.7*sh);light.color.copy(col).lerp(WHITE,.85);light.intensity=2+2*sh+busy*.4},
  get cells(){return cast?.list.map((_,i)=>seatOf[i])??[]},get END(){return TK.SHOW+.7+Math.max(0,...this.cells)*EACH+CUT+.3}}}

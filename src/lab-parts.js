/* 연구실 부품 상자: 같은 재질끼리 한 덩어리로 합쳐 그리는 도구(그리는 횟수를 줄인다)와 나사·환기구·고리 같은 작은 부품, 모서리를 둥글린 케이블 길 */
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const V3=(x,y,z)=>new T.Vector3(x,y,z),HP=Math.PI/2;
export function makeKit(){
 const heap=new Map(),put=(mat,geo,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{geo=geo.index?geo.toNonIndexed():geo;geo.applyMatrix4(new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V3(1,1,1)));(heap.get(mat)??heap.set(mat,[]).get(mat)).push(geo)},
  ax=a=>a==='z'?[HP,0,0]:a==='x'?[0,0,HP]:[0,0,0], // 원통의 축(y)을 a 쪽으로
  box=(m,w,h,d,x,y,z)=>put(m,new T.BoxGeometry(w,h,d),x,y,z),rbox=(m,w,h,d,x,y,z,r=.05,n=2)=>put(m,new RoundedBoxGeometry(w,h,d,n,r),x,y,z),
  rod=(m,r,l,x,y,z,a='y',n=10)=>put(m,new T.CylinderGeometry(r,r,l,n),x,y,z,...ax(a)),
  /* 육각 나사 머리 */
  bolt=(m,x,y,z,a='y',r=.03,h=.02)=>put(m,new T.CylinderGeometry(r,r,h,6),x,y,z,...ax(a)),
  /* 고리(축 a) */
  ring=(m,R,r,x,y,z,a='y',n=20,arc=Math.PI*2)=>put(m,new T.TorusGeometry(R,r,6,n,arc),x,y,z,a==='y'?HP:0,a==='x'?HP:0,0),
  /* 환기구: 축 a 를 보는 면에 가로 살 n 개 */
  vent=(m,x,y,z,w,h,n,a='z',t=.012)=>{for(let i=0;i<n;i++){const q=y-h/2+(i+.5)*h/n;a==='z'?box(m,w,h/n*.45,t,x,q,z):box(m,t,h/n*.45,w,x,q,z)}},
  /* 쌓아 둔 것을 재질마다 한 덩어리로 내놓는다 */
  flush=(to,recv=true)=>{const out=[];for(const[m,G]of heap){const q=new T.Mesh(mergeGeometries(G),m);for(const g of G)g.dispose();q.castShadow=true;q.receiveShadow=recv;to.add(q);out.push(q)}heap.clear();return out};
 return{put,box,rbox,rod,bolt,ring,vent,flush}}
/* 꺾이는 곳을 반지름 r 로 둥글린 길(케이블이 바닥과 기둥을 따라 곧게 간다) */
export function route(P,r){const c=new T.CurvePath();let a=P[0].clone();
 for(let i=1;i<P.length-1;i++){const p=P[i],d0=p.clone().sub(P[i-1]),d1=P[i+1].clone().sub(p),k=Math.min(r,d0.length()*.48,d1.length()*.48),b=p.clone().addScaledVector(d0.normalize(),-k),e=p.clone().addScaledVector(d1.normalize(),k);c.add(new T.LineCurve3(a,b));c.add(new T.QuadraticBezierCurve3(b,p.clone(),e));a=e}
 c.add(new T.LineCurve3(a,P.at(-1).clone()));return c}

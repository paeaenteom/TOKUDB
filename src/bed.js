/* 모래바닥(높이 격자). B = 모래가 못 내려가는 바닥(석판 윗면 등), S = 그 위 모래 두께, 겉면 높이 = B + S.
   쓸기·무너짐 모두 모래를 옮기기만 한다(양 보존). 화면·three 를 모르는 순수 계산이라 node 로 시험한다. */
const TALUS=Math.tan(33*Math.PI/180); // 마른 모래의 안식각
const TS=16;                          // 깨어 있는 조각만 계산하는 단위(칸)
export class Bed{
 constructor(w,d,cell){
  this.cell=cell;this.nx=Math.round(w/cell)+1;this.nz=Math.round(d/cell)+1;this.w=(this.nx-1)*cell;this.d=(this.nz-1)*cell;
  const n=this.nx*this.nz;this.B=new Float32Array(n);this.S=new Float32Array(n);this.dirty=true;
  this.tx=Math.ceil(this.nx/TS);this.tz=Math.ceil(this.nz/TS);this.awake=new Uint8Array(this.tx*this.tz).fill(4);
  this.rough=new Float32Array(n).map(()=>TALUS*(.93+Math.random()*.14))}
 at(x,z){const i=Math.round((x+this.w/2)/this.cell),j=Math.round((z+this.d/2)/this.cell);return i<0||j<0||i>=this.nx||j>=this.nz?-1:j*this.nx+i}
 h(x,z){const k=this.at(x,z);return k<0?1.1:this.B[k]+this.S[k]}
 wake(i,j){this.awake[(j/TS|0)*this.tx+(i/TS|0)]=4;this.dirty=true}
 add(x,z,v){const k=this.at(x,z),i=k%this.nx,j=k/this.nx|0;if(k<0)return;if(i<2||j<2||i>this.nx-3||j>this.nz-3)this.S[k]+=v;else for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)this.S[k+b*this.nx+a]+=v/25;this.wake(i,j)} // 25칸에 나눠 놓는다(가시처럼 솟지 않게)
 total(){let s=0;for(const v of this.S)s+=v;return s}
 /* 가장자리를 열어 둔다: 맨 바깥 한 줄은 지금 높이를 지킨다(밖은 끝없는 모래밭). 안 그러면 날아온 모래가 가장자리에 턱으로 쌓인다 */
 open(){const{nx,nz,S}=this,r=[];for(let i=0;i<nx;i++)r.push(i,(nz-1)*nx+i);for(let j=1;j<nz-1;j++)r.push(j*nx,j*nx+nx-1);this.rim=Int32Array.from(r);this.rimS=Float32Array.from(r,k=>S[k])}
 /* 손으로 한 번 쓸기: 손 밑 모래를 depth 까지(석판 위에선 판 바닥까지) 깎아 앞과 옆으로 민다. each(x,z,h,k,m) = 옮긴 칸 알림(튀는 알갱이용) */
 stroke(x0,z0,x1,z1,{r=.55,force=.5,depth=.22,carry=.7}={},each){
  const {nx,nz,cell,B,S}=this,dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);if(len<1e-4)return;
  const ux=dx/len,uz=dz/len,steps=Math.max(1,Math.ceil(len/(r*.3))),R=Math.ceil(r/cell);
  const f=1-Math.pow(1-force,Math.min(1,len/steps/(r*.3))); // 천천히 끌면 한 걸음에 덜 깎인다
  for(let k=1;k<=steps;k++){
   const cx=x0+dx*k/steps,cz=z0+dz*k/steps,ci=Math.round((cx+this.w/2)/cell),cj=Math.round((cz+this.d/2)/cell),plane=this.h(cx,cz)-depth;
   for(let j=Math.max(1,cj-R);j<=Math.min(nz-2,cj+R);j++)for(let i=Math.max(1,ci-R);i<=Math.min(nx-2,ci+R);i++){
    const x=i*cell-this.w/2,z=j*cell-this.d/2,rx=x-cx,rz=z-cz,q=(rx*rx+rz*rz)/(r*r);if(q>=1)continue;
    const p=j*nx+i,free=B[p]>0?S[p]:Math.min(S[p],B[p]+S[p]-plane);if(free<=1e-5)continue;
    const lat=-rx*uz+rz*ux,m=free*(1-q)*(1-q)*(.8+.2*Math.sin(lat/r*13))*f; // sin = 손가락 골
    const a=r*carry*(.6+.8*Math.random()),b=lat*.5+(Math.random()-.5)*r*.25,t=this.at(x+ux*a-uz*b,z+uz*a+ux*b);
    if(t<0)continue;
    S[p]-=m;S[t]+=m;this.wake(t%nx,t/nx|0);this.wake(i,j);
    if(each)each(x,z,B[p]+S[p],p,m)}}}
 /* 소용돌이: 가운데를 파내 돌리면서 바깥으로 민다. floor 아래로는 안 판다 */
 swirl(cx,cz,R,k,floor){this.disc(cx,cz,R,(p,q,rx,rz)=>{const free=this.S[p]-Math.max(0,floor-this.B[p]);if(free<=0)return;const l=Math.hypot(rx,rz)||1,o=this.cell*(3+Math.random()*4),g=this.cell*(5+Math.random()*6);
  this.move(p,Math.min(free,free*k*(1-q)),cx+rx+rx/l*o-rz/l*g,cz+rz+rz/l*o+rx/l*g)})}
 /* 한 번에 바깥으로 날려 보낸다 */
 blast(cx,cz,R,k,floor){this.disc(cx,cz,R,(p,q,rx,rz)=>{const free=this.S[p]-Math.max(0,floor-this.B[p]);if(free<=0)return;const l=Math.hypot(rx,rz)||1,o=R*(.35+Math.random()*.75);this.move(p,free*k*(1-q),cx+rx+rx/l*o+(Math.random()-.5)*.3,cz+rz+rz/l*o+(Math.random()-.5)*.3)})}
 disc(cx,cz,R,f){const{nx,nz,cell}=this,ci=Math.round((cx+this.w/2)/cell),cj=Math.round((cz+this.d/2)/cell),n=Math.ceil(R/cell);
  for(let j=Math.max(1,cj-n);j<=Math.min(nz-2,cj+n);j++)for(let i=Math.max(1,ci-n);i<=Math.min(nx-2,ci+n);i++){const rx=i*cell-this.w/2-cx,rz=j*cell-this.d/2-cz,q=(rx*rx+rz*rz)/(R*R);if(q<1)f(j*nx+i,q,rx,rz)}}
 move(p,m,x,z){const t=this.at(x,z);if(t<0||m<=0)return;this.S[p]-=m;this.S[t]+=m;this.wake(p%this.nx,p/this.nx|0);this.wake(t%this.nx,t/this.nx|0)}
 /* 안식각보다 가파른 곳은 흘러내린다 */
 relax(iter=3){
  const {nx,nz,B,S,rough,tx,tz,awake,cell}=this,O=[1,nx,nx+1,nx-1],L=[cell,cell,cell*Math.SQRT2,cell*Math.SQRT2],K=[.42,.42,.2,.2];
  for(let it=0;it<iter;it++)for(let a=0;a<awake.length;a++){
   if(!awake[a])continue;const ti=a%tx,tj=a/tx|0;let mx=0;
   const i0=Math.max(1,ti*TS),i1=Math.min(nx-1,ti*TS+TS),j0=tj*TS,j1=Math.min(nz-1,j0+TS);
   for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const p=j*nx+i;
    for(let n=0;n<4;n++){const q=p+O[n],dh=B[p]+S[p]-B[q]-S[q],e=(dh<0?-dh:dh)-rough[p]*L[n];if(e<=0)continue;
     const from=dh>0?p:q,m=Math.min(S[from],e*K[n]);if(m<=0)continue;S[from]-=m;S[dh>0?q:p]+=m;if(m>mx)mx=m}}
   if(mx>3e-4){this.dirty=true;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const x=ti+u,y=tj+v;if(x>=0&&y>=0&&x<tx&&y<tz&&awake[y*tx+x]<3)awake[y*tx+x]=3}}
   else if(it===iter-1)awake[a]--}
  if(this.rim)for(let i=0;i<this.rim.length;i++)S[this.rim[i]]=this.rimS[i]}
}

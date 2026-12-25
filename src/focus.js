/* 아웃포커싱: 고른 판의 거리에서 벗어날수록, 화면에서 그 판 옆으로 멀어질수록 흐리게 */
import * as T from 'three';
export function makeFocus(ren){
 const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(4,4)}),sz=new T.Vector2(),v=new T.Vector3();
 const U={tC:{value:rt.texture},tD:{value:rt.depthTexture},nf:{value:new T.Vector2()},foc:{value:10},amt:{value:0},box:{value:new T.Vector2(.5,.2)},asp:{value:1},
  dim:{value:0}, // 어두워지는 하늘(울트라맨)
  sharp:{value:0}, // 멀리 있는 것도 또렷하게(DC 박쥐 신호)
  rew:{value:0},time:{value:0}, // 되감기(메탈히어로)
  wa:{value:0},wb:{value:0},rad:{value:0},edge:{value:0},gk:{value:0},cy:{value:.5},ec:{value:new T.Color()}}; // 고리 바깥 우주·안쪽 우주·반지름(PROJECT R.E.D.)
 const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
  varying vec2 u;uniform sampler2D tC,tD;uniform vec2 nf,box;uniform float foc,amt,asp,dim,rew,time,wa,wb,rad,edge,gk,cy;uniform vec3 ec;
  float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
  float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.27+ns(p*4.3+7.)*.15+ns(p*9.1)*.08;}
  vec2 dc(vec2 p){float z=nf.x*nf.y/(nf.y-(nf.y-nf.x)*texture2D(tD,p).r);float a=clamp((abs(z-foc)-.7)/3.,0.,1.),l=smoothstep(box.y,box.y*1.6,abs(p.x-box.x));return vec2(z,amt*max(a,l));}
  /* 다른 우주: 빛깔이 다르고, 하늘에 똑같이 생긴 다른 지구가 떠 있다 */
  vec3 world(float id,vec3 s,vec2 p,float z){if(id<.5)return s;float l=dot(s,vec3(.3,.55,.15));vec3 lo,mi,hi;vec3 at;
   if(id<1.5){lo=vec3(.01,.02,.035);mi=vec3(.3,.38,.47);hi=vec3(1.1,1.2,1.35);at=vec3(.74,.93,.3);}else if(id<2.5){lo=vec3(.05,.02,0.);mi=vec3(.72,.42,.07);hi=vec3(1.7,1.35,.75);at=vec3(.24,.86,.2);}else{lo=vec3(.025,.005,.06);mi=vec3(.36,.13,.62);hi=vec3(1.35,.95,1.6);at=vec3(.6,1.02,.42);}
   vec3 g=l<.4?mix(lo,mi,l/.4):mix(mi,hi,min(1.6,(l-.4)/.8));g=mix(g,s,.18);
   float sky=smoothstep(16.,30.,z);if(sky>0.){vec3 k=g*.45+hi*step(.9975,h1(floor(p*vec2(asp,1.)*420.)))*.9;vec2 q=(p-at.xy)*vec2(asp,1.)/at.z;float r=length(q);
    k+=vec3(.25,.55,1.)*.5*exp(-max(0.,r-1.)*9.);
    if(r<1.){float n=sqrt(1.-r*r);vec2 m=q/(.55+.45*n)*1.7+4.;float land=smoothstep(.5,.56,fb(m)),cl=smoothstep(.5,.75,fb(m*vec2(1.3,2.6)+9.)),li=clamp(dot(vec3(q,n),normalize(vec3(-.55,.6,.55))),0.,1.);
     vec3 e=mix(vec3(.03,.13,.36),vec3(.16,.26,.09),land);e=mix(e,vec3(.85),cl*.75);k=mix(k,e*(.06+1.25*li)+vec3(.2,.5,1.)*pow(1.-n,2.5)*.7*(.25+li),smoothstep(1.,.985,r));}
    g=mix(g,k,sky);}
   return mix(s,g,gk);}
  void main(){vec2 uv0=u,cc=vec2(box.x,cy),dv=(u-cc)*vec2(asp,1.);float dd=length(dv),eg=edge*exp(-abs(dd-rad)*20.);
   vec2 u=uv0-dv/max(dd,1e-3)/vec2(asp,1.)*eg*.045;if(rew>0.){float row=floor(uv0.y*110.);u.x+=(h1(vec2(row,floor(time*40.)))-.5)*.035*rew*step(.55,h1(vec2(floor(uv0.y*9.+time*14.),3.)));}
   vec2 c=dc(u);vec3 s=min(texture2D(tC,u).rgb,vec3(6.));float w=1.,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*.6;
   if(c.y>.02)for(int i=0;i<30;i++){float r=sqrt((float(i)+.5)/30.),a=float(i)*2.39996+j;vec2 p=u+vec2(cos(a)/asp,sin(a))*r*.02*c.y;vec2 d=dc(p);float k=smoothstep(.0,.5,d.y/c.y);s+=min(texture2D(tC,p).rgb,vec3(6.))*k;w+=k;}
   s/=w;
   if(eg>.02){s.r=mix(s.r,texture2D(tC,u+dv*.03*eg).r,eg);s.b=mix(s.b,texture2D(tC,u-dv*.03*eg).b,eg);}
   if(gk>0.){s=world(dd<rad?wb:wa,s,u,c.x);s+=ec*edge*(exp(-abs(dd-rad)*110.)*2.2+exp(-abs(dd-rad)*14.)*.22);}
   if(rew>0.){float l=dot(s,vec3(.3,.55,.15));s=mix(s,vec3(l)*vec3(.92,1.,1.12),rew*.75)*(1.-.22*rew*step(.5,fract(uv0.y*160.)));}
   s*=mix(vec3(1.),vec3(.2,.24,.38),dim);
   gl_FragColor=vec4(s,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})),sc=new T.Scene(),oc=new T.Camera();q.frustumCulled=false;sc.add(q);
 return{U,ready:()=>ren.compileAsync(sc,oc),render(scene,cam,k,o){ren.getDrawingBufferSize(sz);if(rt.width!==sz.x||rt.height!==sz.y)rt.setSize(sz.x,sz.y);
  v.setFromMatrixPosition(o.mesh.matrixWorld);const d=-v.clone().applyMatrix4(cam.matrixWorldInverse).z;v.project(cam);U.foc.value=d;U.nf.value.set(cam.near,cam.far);U.amt.value=k*(1-U.sharp.value);U.asp.value=cam.aspect;U.cy.value=v.y/2+.5;U.box.value.set(v.x/2+.5,(o.wideF??1)*o.W/2/(d*Math.tan(cam.fov*Math.PI/360)*cam.aspect)/2);
  ren.setRenderTarget(rt);ren.render(scene,cam);ren.setRenderTarget(null);ren.render(sc,oc)}}}

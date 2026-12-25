/* 모래 겉면 그리기: 높이 격자 → (빛 계산 한 번: 법선·그림자·그늘) → 알갱이 하나하나가 보이는 표면 */
import * as T from 'three';
const QUAD='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
/* 알갱이 무늬(이어 붙는 한 장): RG 법선, B 알갱이 번호, A 틈 그늘 */
const GRAIN=`varying vec2 vUv;const float N=150.;
vec3 h3(vec2 p){p=mod(p,N);vec3 q=vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9)));return fract(sin(q)*43758.5453);}
void main(){vec2 p=vUv*N,i=floor(p);float best=-9.;vec2 bn=vec2(0.);float id=0.;
 for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 c=i+vec2(x,y);vec3 r=h3(c);vec2 d=p-c-r.xy;float a=r.z*6.283,s=.62+.42*fract(r.z*17.3);
  vec2 e=vec2(cos(a)*d.x+sin(a)*d.y,(-sin(a)*d.x+cos(a)*d.y)*1.28)/s;float q=1.-dot(e,e);if(q<0.)continue;float z=sqrt(q)*s*.6+fract(r.z*91.7)*.75;
  if(z>best){best=z;bn=vec2(cos(a)*e.x-sin(a)*e.y,sin(a)*e.x+cos(a)*e.y);id=fract(r.z*57.3+r.x);}}
 gl_FragColor=vec4(bn*.5+.5,id,clamp(.45+best*.55,.3,1.));}`;
/* 높이 → 법선·그림자·그늘. 그림자는 해 쪽으로 높이를 더듬어 간다 */
const LIGHT=`precision highp float;layout(location=0)out vec4 oA;layout(location=1)out vec4 oB;in vec2 vUv;uniform sampler2D uH;uniform vec2 uN;uniform float uC;uniform vec3 uSun;
float H(vec2 p){vec2 f=fract(p),b=floor(p);ivec2 m=ivec2(uN)-1;ivec2 i=clamp(ivec2(b),ivec2(0),m),j=clamp(ivec2(b)+1,ivec2(0),m);
 return mix(mix(texelFetch(uH,i,0).r,texelFetch(uH,ivec2(j.x,i.y),0).r,f.x),mix(texelFetch(uH,ivec2(i.x,j.y),0).r,texelFetch(uH,j,0).r,f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy-.5;float h=H(p);
 vec2 g=vec2(H(p+vec2(1,0))-H(p-vec2(1,0)),H(p+vec2(0,1))-H(p-vec2(0,1)))*.75+vec2(H(p+vec2(1,1))-H(p-vec2(1,1))+H(p+vec2(1,-1))-H(p-vec2(1,-1)),H(p+vec2(1,1))-H(p-vec2(1,1))-H(p+vec2(1,-1))+H(p-vec2(1,-1)))*.125;
 vec2 s=normalize(uSun.xz);float el=uSun.y/length(uSun.xz),sh=1.;
 for(int k=1;k<=36;k++){float t=float(k)*(1.+float(k)*.05);sh=min(sh,1.+((h+t*uC*el)-H(p+s*t))/(t*uC*.09+.012));}
 float ao=0.;for(int k=0;k<8;k++){float a=float(k)*.7854+.3;vec2 d=vec2(cos(a),sin(a));ao+=clamp(max((H(p+d*3.)-h)/(3.*uC),(H(p+d*9.)-h)/(9.*uC)),0.,1.2);}
 oA=vec4(-g/uC,h,texelFetch(uH,ivec2(p),0).g);oB=vec4(clamp(sh,0.,1.),1.-ao/8.*.85,0.,1.);}`;
export function sandShared(ren){
 const rt=new T.WebGLRenderTarget(1024,1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,depthBuffer:false});rt.texture.anisotropy=8;
 const m=new T.ShaderMaterial({vertexShader:QUAD,fragmentShader:GRAIN}),redo=()=>pass(ren,m,rt);redo();return{redo,uniforms:{uGrain:{value:rt.texture}}}}
const cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
function pass(ren,mat,rt){const s=new T.Scene();s.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));ren.setRenderTarget(rt);ren.render(s,cam);ren.setRenderTarget(null)}
export function makeSand(ren,bed,shared,sun,slab){
 const {nx,nz}=bed,data=new Float32Array(nx*nz*2),src=new T.DataTexture(data,nx,nz,T.RGFormat,T.FloatType);
 const rt=new T.WebGLRenderTarget(nx,nz,{count:2,type:T.HalfFloatType,depthBuffer:false});rt.textures.forEach(t=>{t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4}); // 작은 판까지 만들어 둔다: 멀리 누운 물결이 자글거리지 않게
 const lm=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:QUAD.replace('varying','out'),fragmentShader:LIGHT,uniforms:{uH:{value:src},uN:{value:new T.Vector2(nx,nz)},uC:{value:bed.cell},uSun:{value:sun}}});
 const ls=new T.Scene();ls.add(new T.Mesh(new T.PlaneGeometry(2,2),lm));
 const U={uA:{value:rt.textures[0]},uB:{value:rt.textures[1]},uGrain:shared.uniforms.uGrain,uGroove:{value:slab.groove},uInv:{value:new T.Matrix4()},uSz:{value:new T.Vector2(slab.W,slab.H)},uLie:{value:1},uPa:{value:Array.from({length:8},()=>new T.Vector4())},uPc:{value:Array.from({length:8},()=>new T.Color(0))},uPt:{value:Array(8).fill(0)},uPk:{value:0},uMl:{value:new T.Vector4()},uMh:{value:0},uBd:{value:new T.Vector2(bed.w/2,bed.d/2)},...shared.uniforms}; // uMl = 유리로 녹은 자리(x,z,반지름), uMh = 남은 열
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.94});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform sampler2D uA;varying vec3 vW;varying vec2 vG;').replace('#include <begin_vertex>','vec3 transformed=position;vG=uv;transformed.y=texture2D(uA,uv).b;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
  let light=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );directLight.color*=sB.r;{float nl=saturate(dot(geometryNormal,directLight.direction)),ul=max(dot((viewMatrix*vec4(0.,1.,0.,0.)).xyz,directLight.direction),0.);directLight.color*=clamp(mix(1.,ul/max(nl,.05),.35),.6,2.2);}'); // 모래끼리 되비치는 빛: 해를 등진 물결 면이 새까맣게 줄지지 않게 밝기 차이만 줄인다(평평한 데는 그대로)
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   uniform sampler2D uA,uB,uGrain,uGroove,uRef;uniform mat4 uInv,uRefM;uniform vec2 uSz,uBd;uniform float uLie,uPk,uMh,uWet,uLvl,uRain,uTm,uRefK,uPit;uniform vec3 uSkyC;uniform vec4 uDry;uniform vec4 uMl;uniform vec4 uPa[8];uniform vec3 uPc[8];uniform float uPt[8];varying vec3 vW;varying vec2 vG;
   float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1,0),vec2(12.9,78.2)),dot(i+vec2(0,1),vec2(12.9,78.2)),dot(i+1.,vec2(12.9,78.2))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
   /* 먼 바닥의 바람 물결(main.js 가 가운데 바닥에 만드는 것과 같은 꼴) */
   float hf(vec2 p){float wv=(p.x*.93+p.y*.36)/.42+n2(p*.55)*3.2+n2(p*1.7)*.7,ph=fract(wv);return(ph<.68?ph/.68:(1.-ph)/.32)*.034*(.35+n2(p*.4+7.)*.9);}
   /* 빗방울이 떨어진 자리에서 퍼지는 물결(기울기) */
   vec2 ring(vec2 p,float t){vec2 c=floor(p),f=fract(p)-.5;vec3 h=fract(sin(vec3(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(419.2,371.9))))*43758.5453);float ph=fract(t*(.9+h.z*.6)+h.x*9.);vec2 d=f-(h.xy-.5)*.5;float r=length(d),q=r-ph*.46;return d/max(r,1e-3)*sin(q*42.)*smoothstep(.07,0.,abs(q))*(1.-ph)*(1.-ph);}`)
  .replace('#include <map_fragment>',`vec4 sA=texture2D(uA,vG),sB=texture2D(uB,vG),g1=texture2D(uGrain,vW.xz/1.3),g2=texture2D(uGrain,mat2(.8,.6,-.6,.8)*vW.xz/2.3+.37);
   vec3 L=(uInv*vec4(vW,1.)).xyz;vec2 q=L.xy/uSz+.5;float hh=sA.b;
   if(vG.x<.004){float k=smoothstep(0.,2.5,length(max(abs(vW.xz)-uBd,0.)))*(1.-smoothstep(12.,26.,length(vW-cameraPosition))),h0=hf(vW.xz);   /* 높이 그림 밖: 물결을 계산으로 잇는다(멀어지면 스러진다) */
    sA.rg=-vec2(hf(vW.xz+vec2(.03,0.))-h0,hf(vW.xz+vec2(0.,.03))-h0)/.03*k;hh=1.1+(h0-.02)*k+(n2(vW.xz*.45+11.)*.65+n2(vW.xz*1.4+5.)*.35-.5)*.24*smoothstep(0.,2.5,length(max(abs(vW.xz)-uBd,0.)));}
   if(uLie>.5&&abs(q.x-.5)<.5&&abs(q.y-.5)<.5&&sA.a<.06){vec3 g3=texture2D(uGroove,q).rgb;float gv=max(g3.r,max(g3.g,g3.b));if(sA.a*(1.+gv*3.)<.0025+.02*g1.b)discard;}
   float id=g1.b,mac=n2(vW.xz*.9)*.6+n2(vW.xz*3.1)*.4;
   vec3 col=mix(vec3(.66,.44,.245),vec3(.52,.325,.17),mac);col*=.72+.5*id;col=mix(col,vec3(.86,.74,.58),step(.94,id)*.8);col=mix(col,vec3(.17,.11,.08),step(id,.045)*.75);
   col*=mix(1.,g1.a*1.12,.75)*mix(1.,g2.a*1.15,.35);float mr=length(vW.xz-uMl.xy)+(n2(vW.xz*2.6)-.5)*.75+(n2(vW.xz*9.)-.5)*.16,mg=uMl.z>0.?smoothstep(uMl.z,uMl.z*.82,mr):0.;
   col=mix(col,mix(vec3(.05,.075,.06),vec3(.16,.13,.075),n2(vW.xz*4.)),mg*.93);
   /* 비: 얼룩덜룩 젖어 들며 어두워지고, 낮은 데는 물이 고인다 */
   float wp=n2(vW.xz*1.3)*.55+n2(vW.xz*4.7+3.)*.45,fo=(1.-smoothstep(.1,.9,length(max(abs(L.xy)-uSz*.5,0.))))*uPit,wat=0.,shore=0.,wd=-1.;
   /* 넓은 화면에선 판 앞이 둔덕이라, 판이 선 뒤 그 앞에도 물이 고이게 해 판이 비친다 */
   if(uLvl>0.){wd=uLvl-hh+(wp-.5)*.014-fo*2.+step(6.,uBd.x)*(1.-uPit)*.2*smoothstep(1.,.45,length((vW.xz-vec2(-.4,5.7))/vec2(4.6,2.6))+(n2(vW.xz*.8+2.)-.5)*.9)-uDry.w*smoothstep(uDry.z,uDry.z*.45,length(vW.xz-uDry.xy));wat=smoothstep(0.,.016,wd);shore=smoothstep(-.075,0.,wd);}
   vec2 wr=vec2(0.);if(wat>0.){wr=(vec2(n2(vW.xz*7.+uTm*.7),n2(vW.xz*7.+3.-uTm*.6))-.5)*.05;if(uRain>0.)wr+=(ring(vW.xz*3.1,uTm)+ring(vW.xz*5.3+7.,uTm*1.13))*.5*uRain;} // 잔물결 + 빗방울 물결
   float damp=max(clamp(uWet*1.8-wp*.8,0.,1.),shore)*(1.-mg);col*=mix(vec3(1.),vec3(.5,.45,.39),damp);col=mix(col,mix(col,vec3(.2,.15,.1),.6)*vec3(.6,.66,.7),wat);
   if(wat>0.){vec3 ld=directionalLights[0].direction;float fl=max(dot((viewMatrix*vec4(0.,1.,0.,0.)).xyz,ld),.1),bl=max(dot(normalize((viewMatrix*vec4(sA.r,1.,sA.g,0.)).xyz),ld),0.);col*=mix(1.,clamp(bl/fl,.4,1.6),wat*exp(-max(wd,0.)*22.));} // 얕은 물 밑으로 모래 물결의 밝고 어두움이 비쳐 보인다(물이 깊을수록 흐려진다)
   diffuseColor.rgb=col;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(mix(roughnessFactor,.5,damp),.06,wat),.13,mg);')
  .replace('#include <emissivemap_fragment>',`if(uPk>0.)for(int i=0;i<8;i++){vec2 a=uPa[i].xy,d=uPa[i].zw-a,n=vec2(-d.y,d.x)/length(d);float t=clamp(dot(vW.xz-a,d)/dot(d,d),0.,1.);
    float w=sin(t*3.1416)*(.16*sin(t*13.+float(i)*2.)+.07*sin(t*31.+float(i)));float r=length(vW.xz-a-d*t-n*w),on=smoothstep(uPt[i],uPt[i]-.05,t)*step(.001,uPt[i]),hd=exp(-abs(t-uPt[i])*18.)*step(uPt[i],.999);
    totalEmissiveRadiance+=uPc[i]*(smoothstep(.075,.02,r)*(1.5+2.5*hd)+exp(-r*6.)*(.16+.5*hd))*on*uPk;}
   if(mg>0.){float cr=min(abs(n2(vW.xz*3.7)-.5),abs(n2(vW.xz*6.1+9.)-.5)),ht=uMh*mg*(1.-.55*mr/uMl.z);totalEmissiveRadiance+=vec3(2.6,.42,.05)*ht*(.25+1.6*exp(-cr*26.)*(.4+ht))+vec3(1.6,1.,.5)*pow(ht,4.)*.5;
    vec3 vd=normalize(cameraPosition-vW);vec3 gn3=normalize(vec3(sA.r*.3+(n2(vW.xz*3.)-.5)*.22,1.,sA.g*.3+(n2(vW.xz*3.+4.)-.5)*.22));vec3 rf=reflect(-vd,gn3);totalEmissiveRadiance+=mg*min(1.,dot(uSkyC,vec3(.7))+.04)*mix(vec3(.30,.19,.11),vec3(.15,.135,.15),clamp(rf.y*1.6,0.,1.))*(.1+.9*pow(1.-max(dot(vd,gn3),0.),3.))*(1.-.6*exp(-cr*60.));}
   if(wat>0.){vec3 vd=normalize(cameraPosition-vW);
    vec3 P=cameraPosition-vd*((cameraPosition.y-uLvl)/max(vd.y,.02));vec4 rc=uRefM*vec4(P.x,uLvl,P.z,1.);vec2 ru=rc.xy/rc.w+wr*.09;   /* 물 위 그 자리에 비칠 그림 */
    float fr=.06+.94*pow(1.-max(dot(vd,normalize(vec3(wr.x,1.,wr.y))),0.),4.);totalEmissiveRadiance+=mix(uSkyC,texture2D(uRef,clamp(ru,.002,.998)).rgb,uRefK)*fr*wat*(.2+.68*smoothstep(0.,.07,wd));}`)
  .replace('#include <normal_fragment_maps>',`vec2 gn=(g1.rg-.5)*1.5+(g2.rg-.5)*.6;gn*=(1.-.9*mg)*(1.-.45*damp);vec3 wn=normalize(mix(vec3(sA.r*(1.-.6*mg)+gn.x,1.,sA.g*(1.-.6*mg)+gn.y),vec3(wr.x,1.,wr.y),wat));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
  .replace('#include <lights_fragment_begin>',light)
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=1.-.65*wat*uRefK;') // 물에는 찍은 그림이 비치니, 뭉뚱그린 환경 반사는 줄인다(다 겹치면 뿌옇다)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   reflectedLight.indirectDiffuse*=sB.g*mix(.75,1.,g1.a);
   {vec3 fl=normalize(vec3(fract(id*71.)-.5,.55,fract(id*137.)-.5));vec3 hv=normalize(normalize(vViewPosition)+directionalLights[0].direction);float sp=pow(max(dot(normalize((viewMatrix*vec4(fl,0.)).xyz),hv),0.),220.)*step(.72,id);reflectedLight.directSpecular+=directionalLights[0].color*(.54*sp*sB.r*(1.-.8*damp));}`)};
 /* 가운데는 촘촘하게, 가장자리 밖은 평평한 바닥이 안개까지 이어진다 */
 const step=2,gx=Math.floor((nx-1)/step),gz=Math.floor((nz-1)/step),geo=new T.PlaneGeometry(bed.w,bed.d,gx,gz);geo.rotateX(-Math.PI/2);
 {const p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)/bed.cell+(nx-1)/2+.5)/nx,(p.getZ(i)/bed.cell+(nz-1)/2+.5)/nz)}
 const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;mesh.frustumCulled=false;
 const fs=new T.Shape([[-80,-80],[80,-80],[80,80],[-80,80]].map(v=>new T.Vector2(...v))),hw=bed.w/2-.12,hd=bed.d/2-.12;fs.holes.push(new T.Path([[-hw,-hd],[-hw,hd],[hw,hd],[hw,-hd]].map(v=>new T.Vector2(...v)))); // 가운데는 뚫어 둔다(안 그러면 파낸 자리와 석판을 덮는다)
 const far=new T.ShapeGeometry(fs);far.rotateX(-Math.PI/2);{const u=far.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.002,.002)}
 const fm=new T.Mesh(far,mat);fm.position.y=0;fm.receiveShadow=true;fm.renderOrder=1;
 const group=new T.Group();group.add(mesh,fm);
 return{group,U,far:fm,sync(){if(!bed.dirty)return;bed.dirty=false;const{B,S}=bed;for(let i=0,j=0;i<B.length;i++){data[j++]=B[i]+S[i];data[j++]=S[i]}src.needsUpdate=true;ren.setRenderTarget(rt);ren.render(ls,cam);ren.setRenderTarget(null)}}}

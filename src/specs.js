/* 석판 도안. 새길 말은 한글로 적으면 고대 문자로 새겨진다. p = slab.js 가 주는 그리기 도구 */
import {ART} from './art.js';
const AMBER='#ff7c30';
export function mainSpec(wide){
 const [CW,CH,W]=wide?[1124,520,6.4]:[620,860,3.7],px=wide?[55,107,960,1017].flatMap((x,i)=>[[x,0,[107,165,1017,1075][i],228],[x,228,[107,165,1017,1075][i],420]]):[[60,100,310,170],[310,100,560,170],[100,190,310,400],[310,190,520,400],[100,405,310,625],[310,405,520,625],[60,636,310,706],[310,636,560,706]];
 return{slug:'dex',CW,CH,W,TH:.46,res:2048,chip:1.5,bar:[wide?440:470,46,CH-46-(wide?26:50)],
  zones:px.map(z=>[z[0]/CW,1-z[3]/CH,z[2]/CW,1-z[1]/CH]), // 시리즈 색으로 켜질 자리: 넓은 화면은 옆 네 줄을 반씩, 좁은 화면은 큰 글자 넷과 위아래 줄 반씩
  draw(p){const title='특촬도감',top='모래아래잠든영웅의기록',low='읽는자에게문이열린다';
   if(wide){p.mid(title,150,182,150,AMBER);p.mid(top,72,46,43,AMBER);p.mid(low,360,46,43,AMBER);
    ['빛은돌에남고','이름은모래에','잊힌싸움을','다시깨우라'].forEach((t,i)=>[...t].forEach((ch,j)=>p.cut(ch,i<2?62+i*58:CW-62-32-(3-i)*58,54+j*59,48,AMBER)))}
   else{p.mid(title.slice(0,2),190,200,170,AMBER);p.mid(title.slice(2),414,200,170,AMBER);p.mid(top,110,48,40,AMBER);p.mid(low,646,48,40,AMBER)}}}}
/* 시초의 판 여덟. 바코드·이름이 위쪽: 아래가 모래에 묻힌 채로 서 있어도 읽힌다. 순서 = 왼쪽부터(왼쪽 넷 토에이) */
const base={CW:560,CH:930,TH:.36,chip:1.15,bar:[440,44,62],crust:1};
const P=(key,ko,name,low,light,bg,tint,mat,stone=1)=>({...base,key,slug:key,ko,light,bg,tint,mat,stone,
 draw(p){const s=Math.min(90,470/name.length);p.mid(name,130,Math.min(86,s*1.12),s,light);p.back(low);p.art(ART[key],light);if(key==='rider')p.rust();p.wear();
  const n=Math.ceil(low.length/2);p.mid(low.slice(0,n),728,60,72,light);p.mid(low.slice(n),804,60,72,light)}});
export const ORIGINS=[
 P('sentai','슈퍼전대','슈퍼전대','다섯이모여하나가된다','#ffc94a',['#5b5650','#3d3935'],[1.6,1.58,1.52],{roughness:.72}),
 P('metal','메탈히어로','메탈히어로','별의갑옷을두른다','#eaf2ff',['#aab1bb','#7d8590'],[1.7,1.86,2.12],{roughness:.34,metalness:.62},.15),
 P('rider','가면라이더','가면라이더','바람을삼킨자가달린다','#58ff8c',['#4b4541','#2a2523'],[1.55,1.48,1.42],{roughness:.6,metalness:.4}),
 P('red','프로젝트 레드','프로젝트레드','차원을넘는붉은기록','#ff4a3c',['#3d2527','#211315'],[1.55,1.45,1.45],{roughness:.42,metalness:.5},.5),
 P('ultra','울트라맨','울트라맨','빛은하늘에서내려왔다','#63e0ff',['#747b86','#4d535d'],[1.35,1.38,1.45],{roughness:.42,metalness:.45},.35),
 P('marvel','마블','마블','불과물에서태어났다','#ff8a35',['#4d3836','#2e2323'],[1.6,1.55,1.5],{roughness:.7}),
 P('dc','디시','디시','강철의사나이가열었다','#5a9bff',['#3c465c','#232a3a'],[1.55,1.58,1.65],{roughness:.6,metalness:.2}),
 P('etc','그 밖의 영웅','또다른영웅','아직이름없는영웅들','#c79bff',['#57514a','#35312c'],[1.6,1.55,1.5],{roughness:.9})];
export const RIDER=5.2; // 라이더 회오리가 터지는 때(소리도 이걸 본다)

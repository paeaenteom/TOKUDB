/* 작품마다 나오는 캐릭터. 키 = 작품 slug, 찾을 때는 카드 바코드에서 읽은 코드로(castOf). 벽화 그림은 tools/mural-art.js → public/cast/<slug>-<art>.webp
   이름·번호·모티프 = ja.wikipedia + en.wikipedia 일치. 번호가 없는 로봇은 원작에도 번호가 없다(tag 로 부른다). 순서 = 번호, 그 뒤는 처음 나온 화.
   뺀 것: AP717(생김새 사진을 못 찾음), 사람, 별 조각이 붙은 물건들 */
import {tabCode} from './stone.js';
export const CAST={'metal-16':{ko:'로봇',of:'대',list:[
 {no:1,ko:'카부타크',jp:'カブタック',motif:'장수풍뎅이',art:'kabu'},
 {no:2,ko:'쿠와지로',jp:'クワジーロ',motif:'미야마사슴벌레',art:'kuwa'},
 {no:3,ko:'토비마스카이',jp:'トビマスカイ',motif:null,art:'tobi'}, // 모티프는 두 위키 모두 '불명'
 {no:4,ko:'가니란',jp:'ガニラン',motif:'투구게',art:'gani'},
 {no:5,ko:'스파이돈',jp:'スパイドン',motif:'무당거미',art:'spy'},
 {no:6,ko:'단고론',jp:'ダンゴロン',motif:'공벌레',art:'dan'},
 {no:7,ko:'게로탄',jp:'ゲロタン',motif:'개구리',art:'gero'},
 {no:8,ko:'코브란더',jp:'コブランダー',motif:'코브라',art:'cob'},
 {no:9,ko:'샤크라',jp:'シャークラー',motif:'상어',art:'shark'},
 {no:10,ko:'텐토리나',jp:'テントリーナ',motif:'무당벌레',art:'ten'},
 {tag:'지원 메카',ko:'덴덴롤러',jp:'デンデンローラー',motif:'달팽이',art:'denden'},
 {tag:'심판 로봇',ko:'캡틴톤보그',jp:'キャプテントンボーグ',motif:'잠자리',art:'tonbo'},
 {tag:'거대 로봇',ko:'톤데모죠즈',jp:'トンデモジョーズ',motif:null,art:'jaws'},
 {tag:'거대 로봇',ko:'도데카부타크',jp:'ドデカブタック',motif:null,art:'dode'}]}};
/* 캐릭터 석판을 꽂으면 나오는 폼·무기·장비(한 캐릭터에 SEATS-1 장까지). 이름 = ja.wikipedia(대부분 '超全集' 인용), 생김새 = 완구·본편 사진(자세한 출처와 확실한 정도는 기억 파일).
   기본 모습은 꽂은 석판 자신이라 넣지 않는다. 필살기도 안 넣는다. 뺀 것: 토비마스카이 제트 모드(슈퍼 모드와 다른 모습인지 자료가 갈림), 캡틴 룰렛(사진 못 찾음) */
const KIT={'metal-16':{
 kabu:[['폼','슈퍼 모드','スーパーモード','kabu-s'],['폼','붓토비 카부타크','ブットビカブタック','kabu-fly'],['폼','붓토비 슈퍼 모드','ブットビカブタック（スーパーモード）','kabu-fly-s'],['폼','드릴룻토 카부타크','ドリルットカブタック','kabu-dri'],['폼','드릴룻토 슈퍼 모드','ドリルットカブタック（スーパーモード）','kabu-dri-s'],['폼','자붓토 카부타크','ザブットカブタック','kabu-zab'],['폼','자붓토 슈퍼 모드','ザブットカブタック（スーパーモード）','kabu-zab-s'],['무기','비릿토 스틱','ビリットスティック','w-stick'],['무기','카부 드릴','カブドリル','w-drill'],['무기','비릿토 미사일','ビリットミサイル','w-missile']],
 kuwa:[['폼','슈퍼 모드','スーパーモード','kuwa-s'],['무기','하사믹 커터','ハサミックカッター','w-cutter']],
 tobi:[['폼','슈퍼 모드','スーパーモード','tobi-s']],
 gani:[['폼','슈퍼 모드','スーパーモード','gani-s'],['무기','가니 부메랑','ガニブーメラン','w-boomerang']],
 spy:[['폼','슈퍼 모드','スーパーモード','spy-s'],['무기','클로 앵커','クローアンカー','w-anchor']],
 dan:[['폼','슈퍼 모드','スーパーモード','dan-s'],['폼','휠 모드','ホイールモード','dan-w'],['무기','단고 소서','ダンゴソーサー','w-saucer']],
 gero:[['폼','슈퍼 모드','スーパーモード','gero-s'],['장비','쟈쿠시','ジャクシー','w-jacksy']],
 cob:[['폼','슈퍼 모드','スーパーモード','cob-s'],['무기','코브라 뷰트','コブラビュート','w-whip'],['무기','하리센','ハリセン','w-harisen']],
 shark:[['폼','슈퍼 모드','スーパーモード','shark-s'],['무기','후카히레이저','フカヒレイザー','w-razor'],['장비','코분자메','コブンザメ','w-kobun'],['장비','사메가네','サメガネ','w-goggle'],['장비','샤브러시','シャーブラシ','w-brush']],
 ten:[['무기','리나 스텟키','リーナステッキ','w-lina']],
 denden:[['장비','덴덴 래디얼','デンデンラジアル','w-tire']],
 tonbo:[['폼','홍백 버전','紅白バージョン','tonbo-r'],['장비','캡틴 스틱','キャプテンスティック','w-mic'],['장비','캡틴 보드','キャプテンボード','w-board'],['장비','토센보','トーセンボ','w-post']],
 jaws:[['폼','슈퍼 모드','スーパーモード','jaws-s'],['무기','핀 블레이드','フィンブレード','w-fin'],['무기','죠즈 실드','ジョーズシールド','w-jshield'],['무기','기자 헤드','ギザーヘッド','w-gizar']],
 dode:[['폼','슈퍼 모드','スーパーモード','dode-s'],['무기','비릿토 스콥','ビリットスコップ','w-scoop'],['무기','도데카 실드','ドデカシールド','w-dshield']]}};
for(const[k,c]of Object.entries(CAST))for(const o of c.list)o.pic=`/cast/${k}-${o.art}`,o.code=tabCode(`${k}-${o.no?String(o.no).padStart(2,'0'):o.art}`); // 캐릭터마다 자기 코드. 작품 slug, 번호(없으면 art 이름)를 바꾸면 코드도 바뀐다
export const castOf=code=>{const k=Object.keys(CAST).find(k=>tabCode(k)===code);return k?CAST[k]:null};
for(const[k,c]of Object.entries(CAST))for(const o of c.list)o.kit=(KIT[k]?.[o.art]??[]).map(([kind,ko,jp,art])=>({kind,tag:kind==='폼'?'폼 체인지':kind,ko,jp,art,pic:`/cast/${k}-${art}`,code:tabCode(`${k}-${art}`)}));
/* 캐릭터 석판의 바코드에서 읽은 코드 → 그 캐릭터(와 kit) */
export const heroOf=code=>Object.values(CAST).flatMap(c=>c.list).find(o=>o.code===code)??null;

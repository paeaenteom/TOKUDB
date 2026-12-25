/* 작품마다 나오는 캐릭터. 키 = 작품 slug, 찾을 때는 카드 바코드에서 읽은 코드로(castOf). 벽화 그림은 tools/mural-art.js → public/cast/<slug>-<art>.webp
   이름·번호·모티프 = ja.wikipedia + en.wikipedia 일치. 번호가 없는 로봇은 원작에도 번호가 없다(tag 로 부른다). 순서 = 번호, 그 뒤는 처음 나온 화.
   뺀 것: AP717(생김새 사진을 못 찾음), 사람, 별 조각이 붙은 물건들 */
import {KITS} from './kits.js';import {tabCode} from './stone.js';
export const CAST={
'metal-01':{ko:'아군',of:'명',list:[
 {tag:'우주형사',ko:'갸반',jp:'ギャバン',motif:null,art:'m01-gavan'},
 {tag:'전자성수',ko:'돌',jp:'ドル',motif:'용',art:'m01-dol'}]},
'metal-02':{ko:'전사',of:'명',list:[
 {tag:'우주형사',ko:'샤리반',jp:'シャリバン',motif:null,art:'m02-sharivan'}]},
'metal-03':{ko:'전사',of:'명',list:[
 {tag:'우주형사',ko:'샤이다',jp:'シャイダー',motif:null,art:'m03-shaider'}]},
'metal-04':{ko:'전사',of:'명',list:[
 {tag:'거수특수',ko:'쟈스피온',jp:'ジャスピオン',motif:null,art:'m04-jaspion'},
 {tag:'안드로이드',ko:'안리',jp:'アンリ',motif:null,art:'m04-anri'}]},
'metal-05':{ko:'전사',of:'명',list:[
 {tag:'시공전사',ko:'스필반',jp:'スピルバン',motif:null,art:'m05-spielban'},
 {tag:'시공전사',ko:'다이애나 레이디',jp:'ダイアナレディ',motif:null,art:'m05-diana'},
 {tag:'시공전사',ko:'헬렌 레이디',jp:'ヘレンレディ',motif:null,art:'m05-helen'}]},
'metal-06':{ko:'전사',of:'명',list:[
 {tag:'초인기',ko:'메탈더',jp:'メタルダー',motif:null,art:'m06-metalder'},
 {tag:'지원 로봇',ko:'스프링거',jp:'スプリンガー',motif:null,art:'m06-springer'},
 {tag:'갑옷 군단',ko:'벤 케이',jp:'ベンK',motif:null,art:'m06-benk'},
 {tag:'전투 로봇',ko:'톱 건더',jp:'トップガンダー',motif:null,art:'m06-topgunder'},
 {tag:'음악 로봇',ko:'랩소디',jp:'ラプソディ',motif:null,art:'m06-rhapsody'},
 {tag:'몬스터',ko:'헤도그로스 주니어',jp:'ヘドグロスジュニア',motif:null,art:'m06-hedogrossjr'}]},
'metal-07':{ko:'닌자',of:'명',list:[
 {tag:'토가쿠레류',ko:'지라이야',jp:'磁雷矢',motif:null,art:'m07-jiraiya'},
 {tag:'조닌',ko:'후쿠로 단샤쿠',jp:'フクロウ男爵',motif:null,art:'m07-owl'},
 {tag:'로닌',ko:'하브람',jp:'ハブラム',motif:null,art:'m07-habram'},
 {tag:'히메닌',ko:'에미하',jp:'恵美破',motif:null,art:'m07-emiha'},
 {tag:'이교닌',ko:'베니토카게',jp:'紅トカゲ',motif:null,art:'m07-benitokage'},
 {tag:'키닌',ko:'레이하',jp:'麗破',motif:null,art:'m07-reiha'},
 {tag:'야리닌',ko:'톳파',jp:'突破',motif:null,art:'m07-toppa'},
 {tag:'카미닌',ko:'오루하',jp:'折破',motif:null,art:'m07-oruha'},
 {tag:'바쿠닌',ko:'로켓맨',jp:'ロケットマン',motif:null,art:'m07-rocketman'},
 {tag:'카제닌',ko:'마후바',jp:'馬風破',motif:null,art:'m07-mafuba'},
 {tag:'하나닌',ko:'유메하',jp:'夢破',motif:null,art:'m07-yumeha'},
 {tag:'라이닌',ko:'와일드',jp:'ワイルド',motif:null,art:'m07-wild'},
 {tag:'세이닌',ko:'아라무사',jp:'アラムーサ',motif:null,art:'m07-aramusa'},
 {tag:'부진칸',ko:'야마지 마나부',jp:'山地学',motif:null,art:'m07-manabu'},
 {tag:'호닌',ko:'잔느',jp:'ジャンヌ',motif:null,art:'m07-jeanne'}]},
'metal-08':{ko:'대원',of:'명',list:[
 {tag:'기동형사',ko:'지반',jp:'ジバン',motif:null,art:'m08-jiban'},
 {tag:'지원 로봇',ko:'해리',jp:'ハリー',motif:null,art:'m08-harry'}]},
'metal-09':{ko:'대원',of:'명',list:[
 {tag:'특경 대장',ko:'파이어',jp:'ファイヤー',motif:null,art:'m09-fire'},
 {tag:'지원 로봇',ko:'바이클',jp:'バイクル',motif:null,art:'m09-bikel'},
 {tag:'지원 로봇',ko:'월터',jp:'ウォルター',motif:null,art:'m09-walter'},
 {tag:'정찰 로봇',ko:'데미타스',jp:'デミタス',motif:null,art:'m09-demitas'}]},
'metal-10':{ko:'대원',of:'명',list:[
 {tag:'특구 대장',ko:'솔브레이버',jp:'ソルブレイバー',motif:null,art:'m10-braver'},
 {tag:'구호 대원',ko:'솔잔느',jp:'ソルジャンヌ',motif:null,art:'m10-jeanne'},
 {tag:'구조 로봇',ko:'솔도저',jp:'ソルドーザー',motif:null,art:'m10-dozer'},
 {tag:'인터폴 대원',ko:'나이트 파이어',jp:'ナイトファイヤー',motif:null,art:'m10-knight'}]},
'metal-11':{ko:'대원',of:'명',list:[
 {tag:'특수 대장',ko:'드래프트 레더',jp:'ドラフトレッダー',motif:null,art:'m11-redder'},
 {tag:'특수 대원',ko:'드래프트 블루스',jp:'ドラフトブルース',motif:null,art:'m11-blues'},
 {tag:'특수 대원',ko:'드래프트 키스',jp:'ドラフトキース',motif:null,art:'m11-keace'}]},
'metal-12':{ko:'로봇',of:'대',list:[
 {tag:'특수 로보',ko:'쟌퍼슨',jp:'ジャンパーソン',motif:null,art:'m12-janperson'},
 {tag:'고독한 총잡이',ko:'건 깁슨',jp:'ガンギブソン',motif:null,art:'m12-gibson'},
 {tag:'지원 로봇',ko:'알 지코',jp:'アールジーコ',motif:null,art:'m12-rjiko'}]},
'metal-13':{ko:'전사',of:'명',list:[
 {tag:'청색 대원',ko:'쇼',jp:'ショウ',motif:null,art:'m13-sho'},
 {tag:'보라 대원',ko:'사라',jp:'サラ',motif:null,art:'m13-sara'},
 {tag:'외계 대원',ko:'시그',jp:'シグ',motif:null,art:'m13-sig'},
 {tag:'초시공 전사',ko:'골드 플래티넘',jp:'ゴールドプラチナム',motif:null,art:'m13-platinum'}]},
'metal-14':{ko:'전사',of:'명',list:[
 {tag:'갑충 전사',ko:'블루 비트',jp:'ブルービート',motif:'장수풍뎅이',art:'m14-bluebeet'},
 {tag:'갑충 전사',ko:'지 스태그',jp:'ジースタッグ',motif:'사슴벌레',art:'m14-gstag'},
 {tag:'갑충 전사',ko:'레들',jp:'レッドル',motif:'장수풍뎅이',art:'m14-reddle'},
 {tag:'검은 전사',ko:'블랙 비트',jp:'ブラックビート',motif:'하늘소',art:'m14-blackbeet'}]},
'metal-15':{ko:'전사',of:'명',list:[
 {tag:'황금 기사',ko:'비 파이터 카부토',jp:'BFカブト',motif:'장수풍뎅이',art:'m15-kabuto'},
 {tag:'갑충 전사',ko:'비 파이터 쿠와가',jp:'BFクワガー',motif:'사슴벌레',art:'m15-kuwagar'},
 {tag:'갑충 전사',ko:'비 파이터 텐토',jp:'BFテントウ',motif:'무당벌레',art:'m15-tentou'},
 {tag:'바람의 전사',ko:'비 파이터 얀마',jp:'BF・ヤンマ',motif:'잠자리',art:'m15-yanma'},
 {tag:'빛의 전사',ko:'비 파이터 겐지',jp:'BF・ゲンジ',motif:'반딧불이',art:'m15-genji'},
 {tag:'소리의 전사',ko:'비 파이터 민',jp:'BF・ミン',motif:'매미',art:'m15-min'},
 {tag:'꽃의 전사',ko:'비 파이터 아게하',jp:'BF・アゲハ',motif:'호랑나비',art:'m15-ageha'}]},
'metal-17':{ko:'로봇',of:'대',list:[
 {tag:'개 탐정',ko:'로보타크',jp:'ロボタック',motif:'개',art:'m17-robotack'},
 {tag:'거북 탐정',ko:'카메록',jp:'カメロック',motif:'거북',art:'m17-kamerock'},
 {tag:'까마귀',ko:'다크로',jp:'ダークロー',motif:'까마귀',art:'m17-darkrow'},
 {tag:'하마',ko:'카바도스',jp:'カバドス',motif:'하마',art:'m17-kabados'},
 {tag:'토끼 정비',ko:'미미나',jp:'ミミーナ',motif:'토끼',art:'m17-mimeena'},
 {tag:'두더지 형사',ko:'모그럭키',jp:'モグラッキー',motif:'두더지',art:'m17-mogulucky'},
 {tag:'호랑이 사장',ko:'트라볼트',jp:'トラボルト',motif:'호랑이',art:'m17-torabolt'},
 {tag:'매 선생',ko:'탓카드',jp:'タッカード',motif:'매',art:'m17-takkard'},
 {tag:'원숭이',ko:'마이트번',jp:'マイトバーン',motif:'원숭이',art:'m17-mightburn'},
 {tag:'개 박사',ko:'스피담',jp:'スピーダム',motif:'개',art:'m17-speedam'}]},
'metal-16':{ko:'로봇',of:'대',list:[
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
export const KINDS=['폼','무기','장비','비클','메카'],kinds=kit=>KINDS.map(k=>[k,kit.filter(o=>o.kind===k).length]).filter(a=>a[1]);
const KIT={...KITS,'metal-16':{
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
for(const[k,c]of Object.entries(CAST))for(const o of c.list)o.kit=[...(KIT[k]?.[o.art]??[]),...(k==='metal-16'&&KITS[k]?.[o.art]||[])].map(([kind,ko,jp,art,tag])=>({kind,tag:tag??(kind==='폼'?'폼 체인지':kind),ko,jp,art,pic:`/cast/${k}-${art}`,code:tabCode(`${k}-${art}`)}));
/* 캐릭터 석판의 바코드에서 읽은 코드 → 그 캐릭터(와 kit) */
export const heroOf=code=>Object.values(CAST).flatMap(c=>c.list).find(o=>o.code===code)??null;

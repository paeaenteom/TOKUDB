// vite build 뒤에 돈다: dist/work.html(틀)로 작품마다 dist/DB/<시리즈키>/<slug>/index.html 을 찍고,
// dist/DB/index.html 과 dist/dex-editor.html 에 DATA 를 다시 넣고, dist/index.html 의 숫자 자리를 채운다.
// 사용: node scripts/build-pages.mjs   (npm run build 가 부른다)
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { runnerImport } from 'vite';
import { ROOT, loadDex, injectData, replaceData, listWorks } from './lib/dex.mjs';

const { buildMeta, inject } = createRequire(import.meta.url)('../api/_lib/meta-core.js');
// model.ts 는 vite 로 읽는다 → node 버전(타입 지우기 지원 여부)에 안 묶인다
const { buildWorkView } = (await runnerImport('/src/lib/model.ts', { configFile: false, root: ROOT, logLevel: 'error' })).module;

const HOST = 'paeaenteom.com';
const VIEW = '<script type="application/json" id="view">', VIEW_EMPTY = VIEW + 'null</script>';
const CARD_FONTS = 'family=Zen+Old+Mincho:wght@900&family=Shippori+Mincho+B1:wght@800&display=swap';   // work.html 의 카드 글꼴 링크
const dist = (...p) => path.join(ROOT, 'dist', ...p);
const read = (p) => readFileSync(p, 'utf8');

// mark 를 text 로 바꾼다. slice 로 붙임: String.replace 는 데이터 안의 $& 같은 패턴을 바꿔 버린다
function put(html, mark, text) {
  const at = html.indexOf(mark);
  if (at === -1) throw new Error(`build-pages: 틀에서 못 찾음: ${mark}`);
  return html.slice(0, at) + text + html.slice(at + mark.length);
}

const dex = loadDex(), corps = JSON.parse(read(path.join(ROOT, 'data', 'corps.json')));
const works = listWorks(dex);

// 1) 작품별 페이지
if (!existsSync(dist('work.html'))) throw new Error('build-pages: dist/work.html 없음 — vite build 를 먼저 돌린다');
const tpl = read(dist('work.html'));
for (const x of works) {
  const view = buildWorkView(x, corps, { hasFile: (p) => existsSync(path.join(ROOT, 'public', 'DB', p)) });
  const meta = buildMeta(dex, `${x.skey}/${x.slug}`, HOST);
  if (!meta) throw new Error(`build-pages: 메타를 못 만듦: ${x.skey}/${x.slug}`);
  // 카드에 새기는 글자(전부 일본어 글꼴): 큰 글씨·작은 글씨·세로 작품 이름 + 그림 없는 카드의 "?"
  const chars = [...new Set([...view.heroes, ...view.villains].flatMap((c) => [c.kana, c.small]).concat(view.seriesJp, '?').join(''))].sort().join('');
  let html = inject(tpl, meta);
  html = put(html, CARD_FONTS, CARD_FONTS + '&text=' + encodeURIComponent(chars));
  html = put(html, VIEW_EMPTY, VIEW + JSON.stringify(view).replace(/</g, '\\u003c') + '</script>');   // 글 안의 </script> 가 태그를 닫지 못하게
  const dir = dist('DB', x.skey, x.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'index.html'), html);
}
rmSync(dist('work.html'));   // 틀은 공개 페이지가 아니다

// 2) 도감(기존 화면)과 편집기의 DATA — 데이터는 data/dex.json 한 곳
writeFileSync(dist('DB', 'index.html'), injectData(read(dist('DB', 'index.html')), dex));
writeFileSync(dist('dex-editor.html'), replaceData(read(dist('dex-editor.html')), dex));
// Vercel(VERCEL=1) 배포엔 편집기를 싣지 않는다 — 지금 사이트처럼 /dex-editor 는 404. 로컬 빌드는 테스트용으로 남김
if (process.env.VERCEL) rmSync(dist('dex-editor.html'));

// 3) 홈 숫자
const years = works.map((x) => +String(x.work.year || '').slice(0, 4)).filter(Boolean);
const stats = {
  works: works.length,
  series: new Set(works.map((x) => x.series)).size,
  studios: Object.values(dex).filter((g) => works.some((x) => Object.values((g && g.series) || {}).includes(x.series))).length,
  years: years.length ? Math.max(...years) - Math.min(...years) + 1 : 0,
};
const home = read(dist('index.html')).replace(/<!--@@STAT:(\w+)@@-->/g, (m, k) => {
  if (!(k in stats)) throw new Error(`build-pages: 모르는 숫자 자리: ${m}`);
  return stats[k];
});
if (home.includes('@@STAT')) throw new Error('build-pages: dist/index.html 에 숫자 자리표시가 남음');
writeFileSync(dist('index.html'), home);

console.log(`build-pages: 작품 ${works.length}편 · 홈 숫자 ${JSON.stringify(stats)}`);

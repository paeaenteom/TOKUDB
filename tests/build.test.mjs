import { test, expect, beforeAll } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadDex, findDataBlock } from '../scripts/lib/dex.mjs';

const dist = (...p) => path.join(ROOT, 'dist', ...p);
const read = (...p) => readFileSync(dist(...p), 'utf8');
const golden = (p) => readFileSync(path.join(ROOT, 'tests', 'fixtures', 'meta-golden', p + '.html'), 'utf8');
const PAGES = ['sentai/gorenger', 'ultra/tiga'];
const page = (p) => read('DB', ...p.split('/'), 'index.html');
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const head = (html) => ({
  title: all(html, /<title>([\s\S]*?)<\/title>/g),
  ogTitle: all(html, /<meta property="og:title" content="([^"]*)">/g),
  canonical: all(html, /<link rel="canonical" href="([^"]*)">/g),
});
const view = (html) => JSON.parse(html.match(/<script type="application\/json" id="view">([\s\S]*?)<\/script>/)[1]);
const fontLinks = (html) => all(html, /<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com\/[^"]+)">/g);
// 대소문자까지 같은 실제 파일인지(배포 서버는 대소문자를 가린다. NTFS 의 existsSync 는 안 가림)
const exact = (rel) => rel.split('/').reduce((dir, s) => (dir && readdirSync(dir).includes(s) ? path.join(dir, s) : null), dist());

// dist/ 는 저장소에 없다 → 여기서 직접 빌드한다. vitest 의 NODE_ENV=test 가 넘어가면 vite 가 개발용으로 빌드하므로 뺀다
beforeAll(() => {
  const env = { ...process.env };
  delete env.NODE_ENV;
  execSync('npm run build', { cwd: ROOT, env, stdio: 'pipe' });
}, 180_000);

test('작품마다 페이지가 찍히고 틀(work.html)은 남지 않는다', () => {
  for (const p of PAGES) expect(existsSync(dist('DB', ...p.split('/'), 'index.html')), p).toBe(true);
  expect(existsSync(dist('work.html'))).toBe(false);
});

test.each(PAGES)('메타 태그 = Task 2 골든: %s', (p) => {
  const h = head(page(p)), g = head(golden(p));
  expect(h).toEqual(g);
  expect([h.title.length, h.ogTitle.length, h.canonical.length]).toEqual([1, 1, 1]);   // 틀의 <title> 이 겹쳐 남지 않음
});

test('#view = 화면 데이터', () => {
  const g = view(page('sentai/gorenger')), t = view(page('ultra/tiga'));
  expect([g.skey, g.slug, g.heroes.length, g.villains.length, g.groups.length]).toEqual(['sentai', 'gorenger', 6, 87, 6]);
  expect([t.skey, t.slug, t.heroes.length, t.villains.length, t.groups]).toEqual(['ultra', 'tiga', 5, 90, null]);
  expect(g.logo).toBe('img/gorenger/etc/gorenger_logo_stone.webp');
  expect(t.logo).toBe(null);                                           // 없는 로고 파일은 빌드 때 걸러진다
});

test('Review Focus 3: 일본어 파일 이름의 그림이 dist/ 에 그 이름 그대로 있다', () => {
  const g = view(page('sentai/gorenger'));
  const gold = g.villains.find((c) => c.art && c.art.includes('黄金仮面'));
  expect(gold.art).toBe('img/gorenger/relief/kaiju/黄金仮面.webp');
  // 페이지가 실제로 부르는 주소(퍼센트 인코딩)와 불러와지는지는 e2e(빌런 팝업)가 본다
  for (const p of PAGES) {
    const v = view(page(p));
    for (const f of [...v.heroes, ...v.villains].map((c) => c.art).concat(v.keyVisual, v.logo).filter(Boolean)) {
      expect(exact('DB/' + f), f).not.toBe(null);
    }
  }
});

test('dist/DB/index.html 의 DATA = data/dex.json', () => {
  const html = read('DB', 'index.html');
  expect(JSON.parse(findDataBlock(html).json)).toEqual(loadDex());
  expect(html.includes('@@DEX@@')).toBe(false);
});

test('dist/dex-editor.html 의 내장 DATA = data/dex.json', () => {
  expect(JSON.parse(findDataBlock(read('dex-editor.html')).json)).toEqual(loadDex());
});

test('홈 숫자: 자리표시가 남지 않고 실제 값', () => {
  const html = read('index.html');
  expect(html.includes('@@STAT')).toBe(false);                         // 통째 diff 가 찍히지 않게 boolean 으로 본다
  expect(all(html, /作品 <b>([^<]*)<\/b>/g)).toEqual(['2']);
  const boxes = Object.fromEntries([...html.matchAll(/data-to="([^"]*)">0<\/div><div class="lb">(\w+)</g)].map((m) => [m[2], m[1]]));
  expect(boxes).toEqual({ Works: '2', Series: '2', Studios: '2', Years: '22' });   // 1975~1996
});

test('폰트: 카드 일본어 글꼴만 쓰는 글자로 줄이고, 나머지는 그대로', () => {
  for (const [p, has] of [['sentai/gorenger', ['ア', '鋼', '?']], ['ultra/tiga', ['ウ', '?']]]) {
    const links = fontLinks(page(p));
    expect(links.length, p).toBe(2);
    const card = new URL(links.find((l) => l.includes('Mincho'))), rest = new URL(links.find((l) => !l.includes('Mincho')));
    expect(card.searchParams.getAll('family')).toEqual(['Zen Old Mincho:wght@900', 'Shippori Mincho B1:wght@800']);
    const text = card.searchParams.get('text');
    for (const ch of has) expect(text, p + ' ' + ch).toContain(ch);
    expect(text).toBe([...new Set(text)].sort().join(''));             // 정렬·중복 제거
    const v = view(page(p));
    const used = new Set([...v.heroes, ...v.villains].flatMap((c) => [c.kana, c.small]).concat(v.seriesJp).join(''));
    for (const ch of used) expect(text, p + ' ' + ch).toContain(ch);   // 카드에 찍히는 글자가 빠지면 그 글자만 다른 글꼴로 보인다
    expect(rest.searchParams.getAll('family')).toEqual(['Share Tech Mono', 'Noto Sans KR:wght@400;500;700;900']);
    expect(rest.searchParams.has('text')).toBe(false);
  }
});

test('R15: 배포 번들에 ?dev 조각과 데이터 원본이 없다', () => {
  const files = readdirSync(dist('assets'));
  expect(files.filter((f) => f.startsWith('dev-'))).toEqual([]);
  for (const f of files.filter((f) => f.endsWith('.js'))) {
    const js = read('assets', f);
    expect(js, f).not.toContain('黄金仮面');
    expect(js, f).not.toContain('아카레인저');
  }
});

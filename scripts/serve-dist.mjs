// dist/ 를 Vercel 처럼 내주는 로컬 서버(테스트용): 실제 파일 먼저(cleanUrls 포함) → vercel.json 리라이트 일부.
// 사용: node scripts/serve-dist.mjs [--port 4173]
import http from 'node:http';
import { readdirSync, statSync, createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const at = process.argv.indexOf('--port');
const PORT = at > -1 ? +process.argv[at + 1] : 4173;
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json',
  webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', ico: 'image/x-icon',
  txt: 'text/plain; charset=utf-8', xml: 'application/xml', webmanifest: 'application/manifest+json', woff2: 'font/woff2' };

// 대소문자까지 같은 실제 항목만 따라간다: NTFS 는 /IMG 로 public/img 를 열어 버려서 existsSync 를 못 쓴다.
// readdir 에는 '.'·'..' 이 없으니 경로 탈출도 여기서 걸러진다.
function real(segs) {
  let p = DIST;
  for (const s of segs) {
    let names;
    try { names = readdirSync(p); } catch { return null; }
    if (!names.includes(s)) return null;
    p = path.join(p, s);
  }
  return p;
}
const isFile = (p) => !!p && statSync(p).isFile();

function resolve(pathname) {
  let segs;
  try { segs = decodeURIComponent(pathname).split('/').filter(Boolean); } catch { return null; }
  const p = real(segs);
  if (isFile(p)) return p;
  if (p) { const i = real([...segs, 'index.html']); if (isFile(i)) return i; }          // 폴더 → 그 안의 index.html
  if (segs.length) {                                                                    // cleanUrls: /x → /x.html
    const h = real([...segs.slice(0, -1), segs.at(-1) + '.html']);
    if (isFile(h)) return h;
  }
  return null;
}

// vercel.json rewrites 중 정적 파일로 가는 것만(순서도 같게). /i·/summ·/sitemap.xml 은 API 라 여기 없음
const REWRITES = [[/^\/IMG(\/.*)?$/, '/DB/search/index.html'], [/^\/DB\/.+/, '/DB/index.html']];

http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  let file = resolve(pathname);
  if (!file) { const rw = REWRITES.find(([re]) => re.test(pathname)); if (rw) file = resolve(rw[1]); }
  if (!file) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('404'); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(file).slice(1).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
  if (req.method === 'HEAD') res.end(); else createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`serve-dist http://localhost:${PORT}`));

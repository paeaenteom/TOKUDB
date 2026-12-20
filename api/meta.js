/* /api/meta — 도감 딥링크(/DB/시리즈/작품)에 검색·링크 미리보기용 메타를 심어서 돌려준다.

   왜 필요했나: /DB/(.*) 가 통째로 정적 /DB 로 리라이트돼서, 작품이 몇 편이든
   <title>은 언제나 "特撮DEX — …" 하나였다. 검색엔진에는 페이지가 1개짜리 사이트로
   보이고, 카톡·디스코드·트위터에 링크를 붙이면 미리보기가 빈칸으로 떴다.

   동작: 배포된 /DB/ 의 HTML을 그대로 가져와(본문 무손실 → SPA 라우팅·모달 전부 그대로)
   <head> 의 title 만 갈아끼우고 description·og·twitter·canonical·JSON-LD 를 끼워 넣는다.
   DATA 파싱은 api/img.js 와 같은 findDataBlock + JSON.parse, 모듈 캐시 5분.

   ⚠️ 리라이트 소스는 반드시 /DB/(.+) 여야 한다 — (.*) 로 두면 /DB/ 자신도 이 함수로
   들어와서 아래 fetch가 자기 자신을 부르는 무한 루프가 된다.

   어떤 이유로든 실패하면 원본 HTML을 그대로 돌려준다. 메타가 없을 뿐 도감은 정상 동작. */

let CACHE = null, CACHE_AT = 0;
const TTL = 5 * 60 * 1000;
const { buildMeta, inject, findDataBlock } = require('./_lib/meta-core.js');

function proto(host) { return /^localhost|^127\./.test(host) ? 'http' : 'https'; }

async function getPage(host) {
  const now = Date.now();
  if (CACHE && now - CACHE_AT < TTL) return CACHE;
  const r = await fetch(`${proto(host)}://${host}/DB/`, { headers: { 'user-agent': 'toku-meta' } });
  if (!r.ok) throw new Error('DB page ' + r.status);
  const html = await r.text();
  const block = findDataBlock(html);
  CACHE = { html, DATA: block ? JSON.parse(block) : null };
  CACHE_AT = now;
  return CACHE;
}

module.exports = async (req, res) => {
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'paeaenteom.com';
  let p = '';
  try {
    const u = new URL(req.url, 'http://x');
    p = u.searchParams.get('p') || '';
  } catch (e) { /* p 없음 = 시리즈/작품 미지정 */ }

  /* 확장자가 붙은 경로(존재하지 않는 이미지·파일 등)는 HTML을 돌려주지 않는다 */
  if (/\.[a-zA-Z0-9]{2,5}$/.test(p)) {
    res.statusCode = 404;
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    res.end('Not found');
    return;
  }

  try {
    const page = await getPage(host);
    let html = page.html;
    let matched = false;
    try {
      const m = buildMeta(page.DATA, p, host);
      if (m) { html = inject(html, m); matched = true; }
    } catch (e) { /* 메타 생성 실패 — 원본 그대로 */ }
    res.statusCode = 200;
    res.setHeader('content-type', 'text/html; charset=utf-8');
    /* 매칭된 페이지만 오래 캐시 — 없는 주소는 짧게 */
    res.setHeader('cache-control', matched
      ? 'public, s-maxage=300, stale-while-revalidate=86400'
      : 'public, s-maxage=60');
    res.end(html);
  } catch (e) {
    /* 원본조차 못 가져오면 정적 도감으로 넘긴다 — 최소한 사이트는 열린다 */
    res.statusCode = 302;
    res.setHeader('location', '/DB');
    res.end('');
  }
};

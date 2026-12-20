/* 메타 태그 만들기 — /api/meta(api/meta.js)와 빌드 스크립트가 같이 쓴다.
   api/_lib: _ 로 시작하는 경로는 Vercel 함수로 안 만들어진다 [추정 — Task 9에서 확인]. */

const SITE = '特撮DEX';

/* DB/index.html에서 const DATA = {...} 블록을 중괄호 깊이로 추출 (img.js와 동일 로직) */
function findDataBlock(fullText) {
  const marker = 'const DATA = ';
  const mi = fullText.indexOf(marker);
  if (mi === -1) return null;
  const os = mi + marker.length;
  if (fullText[os] !== '{') return null;
  let depth = 0, i = os, inStr = false, sc = '', ef = false;
  for (; i < fullText.length; i++) {
    const ch = fullText[i];
    if (inStr) {
      if (ef) { ef = false; }
      else if (ch === '\\') { ef = true; }
      else if (ch === sc) { inStr = false; }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = true; sc = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) { i++; break; } }
  }
  return fullText.slice(os, i);
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
/* 설명문은 한 줄로 눌러 담고 자연스러운 지점에서 자른다 */
function clip(s, n) {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  const p = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('· '), cut.lastIndexOf(' '));
  return (p > n * 0.6 ? cut.slice(0, p) : cut).trim() + '…';
}
/* 공개 주소의 기준 도메인 — 프리뷰(*.vercel.app)에서도 canonical·og:url은 본 도메인을
   가리켜야 같은 문서가 두 주소로 색인되지 않는다. 로컬은 그대로 둔다. */
function pubBase(host) {
  if (/^localhost|^127\./.test(host)) return 'http://' + host;
  if (/\.vercel\.app$/i.test(host)) return 'https://paeaenteom.com';
  return 'https://' + host;
}
/* DATA의 이미지 경로(img/...)를 절대 URL로 — og:image는 상대경로를 못 읽는다 */
function absImg(p, host) {
  if (!p) return '';
  if (/^https?:\/\//.test(p)) return p;
  const rel = String(p).replace(/^\/+/, '');
  const path = (rel.startsWith('DB/') ? '/' + rel : '/DB/' + rel);
  return pubBase(host) + path.split('/').map(encodeURIComponent).join('/').replace(/%2F/g, '/');
}

function getSeries(DATA, key) {
  for (const g of Object.values(DATA || {})) if (g && g.series && g.series[key]) return g.series[key];
  return null;
}
/* 앱(DB/index.html)의 workSlug와 같은 규칙 — slug가 없으면 위치 기반 폴백 */
function workSlug(w, eIdx, wi) { return w.slug || `w${eIdx}-${wi}`; }
function findWork(s, slug) {
  for (let e = 0; e < (s.eras || []).length; e++) {
    const works = s.eras[e].works || [];
    for (let i = 0; i < works.length; i++) if (workSlug(works[i], e, i) === slug) return works[i];
  }
  return null;
}

/* 경로 → {title, desc, image, url, jsonld} */
function buildMeta(DATA, p, host) {
  const base = pubBase(host);
  const parts = String(p || '').split('/').filter(Boolean).map(x => {
    try { return decodeURIComponent(x); } catch (e) { return x; }
  });
  const skey = parts[0], wslug = parts[1];
  if (!skey || !DATA) return null;
  const s = getSeries(DATA, skey);
  if (!s) return null;

  if (wslug) {
    const w = findWork(s, wslug);
    if (!w) return null;
    const bits = [w.year, w.format, w.motif].filter(Boolean).join(' · ');
    const title = `${w.ko || w.jp || wslug} — ${SITE}`;
    const desc = clip(w.summary || bits || `${s.ko} 수록 작품`, 160);
    const url = `${base}/DB/${encodeURIComponent(skey)}/${encodeURIComponent(wslug)}`;
    const ld = {
      '@context': 'https://schema.org', '@type': 'TVSeries',
      name: w.ko || wslug, alternateName: w.jp || undefined,
      description: desc, url,
      image: absImg(w.imgBanner || w.img, host) || undefined,
      inLanguage: 'ja', countryOfOrigin: { '@type': 'Country', name: 'Japan' },
      partOfSeries: { '@type': 'CreativeWorkSeries', name: s.ko || s.en, url: `${base}/DB/${encodeURIComponent(skey)}` },
    };
    return { title, desc, image: absImg(w.imgBanner || w.img, host), url, jsonld: ld };
  }

  const cnt = (s.eras || []).reduce((a, e) => a + (e.works || []).filter(w => !w._todo).length, 0);
  const title = `${s.ko || s.en || skey} — ${SITE}`;
  const desc = clip(s.desc || `${s.ko} 아카이브`, 150) + (cnt ? ` (수록 ${cnt}편)` : '');
  const url = `${base}/DB/${encodeURIComponent(skey)}`;
  return {
    title, desc, image: absImg(s.img, host), url,
    jsonld: {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: s.ko || s.en, description: desc, url,
      image: absImg(s.img, host) || undefined,
    },
  };
}

function metaTags(m) {
  const t = [
    `<meta name="description" content="${esc(m.desc)}">`,
    `<link rel="canonical" href="${esc(m.url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="PAEAENTEOM ${SITE}">`,
    `<meta property="og:locale" content="ko_KR">`,
    `<meta property="og:title" content="${esc(m.title)}">`,
    `<meta property="og:description" content="${esc(m.desc)}">`,
    `<meta property="og:url" content="${esc(m.url)}">`,
    `<meta name="twitter:title" content="${esc(m.title)}">`,
    `<meta name="twitter:description" content="${esc(m.desc)}">`,
  ];
  if (m.image) {
    t.push(`<meta property="og:image" content="${esc(m.image)}">`);
    t.push(`<meta name="twitter:image" content="${esc(m.image)}">`);
    t.push(`<meta name="twitter:card" content="summary_large_image">`);
  } else {
    t.push(`<meta name="twitter:card" content="summary">`);
  }
  if (m.jsonld) t.push(`<script type="application/ld+json">${JSON.stringify(m.jsonld).replace(/</g, '\\u003c')}</script>`);
  return t.join('\n');
}

/* 원본 HTML의 <head>만 손본다 — title 교체 + 기존 메타 제거 후 새 메타 삽입.
   ⚠️ 기존 것을 지우지 않으면 정적 og:title 과 여기서 넣는 og:title 이 한 문서에
   둘 다 남는다. 파서마다 먼저/나중 중 무엇을 채택하는지가 달라서 미리보기가
   작품이 아니라 사이트 기본값으로 뜰 수 있다. 본문(<body>)은 건드리지 않는다. */
function stripMeta(head) {
  return head
    .replace(/[ \t]*<meta\s+name=["']description["'][^>]*>\s*\n?/gi, '')
    .replace(/[ \t]*<link\s+rel=["']canonical["'][^>]*>\s*\n?/gi, '')
    .replace(/[ \t]*<meta\s+property=["']og:[^"']*["'][^>]*>\s*\n?/gi, '')
    .replace(/[ \t]*<meta\s+name=["']twitter:[^"']*["'][^>]*>\s*\n?/gi, '')
    .replace(/[ \t]*<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>\s*\n?/gi, '');
}
function inject(html, m) {
  const hi = html.search(/<\/head>/i);
  const tag = `<title>${esc(m.title)}</title>`;
  if (hi === -1) {
    /* </head>가 없는 문서 — title만 갈아끼우고 끝낸다 */
    return /<title>[\s\S]*?<\/title>/i.test(html)
      ? html.replace(/<title>[\s\S]*?<\/title>/i, () => tag + '\n' + metaTags(m))   /* 함수로 넘김: 제목 안의 $& 같은 패턴이 바뀌지 않게 */
      : html;
  }
  let head = html.slice(0, hi);
  const rest = html.slice(hi);
  head = stripMeta(head);
  head = /<title>[\s\S]*?<\/title>/i.test(head)
    ? head.replace(/<title>[\s\S]*?<\/title>/i, () => tag)
    : head.replace(/<head([^>]*)>/i, (s) => s + '\n' + tag);
  return head + metaTags(m) + '\n' + rest;
}

module.exports = { buildMeta, inject, findDataBlock };

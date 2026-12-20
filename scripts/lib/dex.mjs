import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DEX_PATH = path.join(ROOT, 'data', 'dex.json');
export const PLACEHOLDER = '/*@@DEX@@*/null';

export function loadDex() {
  return JSON.parse(readFileSync(DEX_PATH, 'utf8'));
}

/* api/meta.js 의 findDataBlock 과 같은 스캔 규칙 (중괄호 깊이 + 문자열 건너뛰기) */
export function findDataBlock(text) {
  const marker = 'const DATA = ';
  const mi = text.indexOf(marker);
  if (mi === -1) return null;
  const start = mi + marker.length;
  if (text[start] !== '{') return null;
  let depth = 0, i = start, inStr = false, sc = '', ef = false;
  for (; i < text.length; i++) {
    const ch = text[i];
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
  return { start, end: i, json: text.slice(start, i) };
}

export function injectData(html, dex) {
  const at = html.indexOf(PLACEHOLDER);
  if (at === -1) throw new Error(`placeholder ${PLACEHOLDER} not found`);
  // slice로 붙임: String.replace는 데이터 안의 $& 같은 패턴을 바꿔 버린다
  return html.slice(0, at) + JSON.stringify(dex) + html.slice(at + PLACEHOLDER.length);
}

/* slug 폴백은 api/meta.js 의 workSlug 와 같은 규칙 */
export function listWorks(dex) {
  const out = [];
  for (const group of Object.values(dex)) {
    for (const [skey, series] of Object.entries((group && group.series) || {})) {
      (series.eras || []).forEach((era, e) => (era.works || []).forEach((work, i) => {
        if (!work._todo) out.push({ skey, slug: work.slug || `w${e}-${i}`, series, work });
      }));
    }
  }
  return out;
}

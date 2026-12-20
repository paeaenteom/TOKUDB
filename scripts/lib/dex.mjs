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
  // 편집기의 HTML 내보내기(DATA 가 박힌 옛 화면 사본)로 덮어쓰면 여기서 멈춘다
  if (at === -1) throw new Error(`public/DB/index.html 에 자리표시 "const DATA = ${PLACEHOLDER};" 가 없음 — 이 파일은 되돌리고, 데이터는 data/dex.json 을 바꾼다(편집기의 dex.json 내보내기)`);
  // slice로 붙임: String.replace는 데이터 안의 $& 같은 패턴을 바꿔 버린다
  return html.slice(0, at) + JSON.stringify(dex) + html.slice(at + PLACEHOLDER.length);
}

/* DATA 가 통째로 박힌 문서(편집기 public/dex-editor.html)의 DATA 블록을 dex 로 바꾼다 — 편집기의 "내장 데이터"가 data/dex.json 과 어긋나지 않게 */
export function replaceData(html, dex) {
  const b = findDataBlock(html);
  if (!b) throw new Error('dex-editor.html 에서 "const DATA = {…}" 블록을 못 찾음 — 편집기의 내장 데이터를 data/dex.json 으로 맞출 수 없다');
  return html.slice(0, b.start) + JSON.stringify(dex) + html.slice(b.end);   // slice 로 붙임(injectData 와 같은 이유)
}

export { listWorks } from './works.mjs';

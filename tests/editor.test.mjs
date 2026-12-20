import { test, expect } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, injectData } from '../scripts/lib/dex.mjs';

// 원본 파일만 읽는다(dist/ 는 build.test 가 같은 때에 다시 만든다)
const read = (...p) => readFileSync(path.join(ROOT, ...p), 'utf8');
const editor = read('public', 'dex-editor.html');

test('편집기에 든 vercel.json = 루트 vercel.json (배포 ZIP 이 루트 것을 덮어쓴다)', () => {
  const m = editor.match(/const ED_VERCEL_JSON = `([^`]*)`;/);
  assert.ok(m, 'ED_VERCEL_JSON 리터럴을 못 찾음');
  assert.deepStrictEqual(JSON.parse(m[1]), JSON.parse(read('vercel.json')));
});

// R19: 편집기의 HTML 내보내기는 편집기 자신의 사본(DATA 가 박힌 화면)이다. 그걸로 public/DB/index.html 을 덮어쓰면 빌드가 멈춰야 한다
test('자리표시 없는 DB/index.html 은 무엇을 고칠지 알려 주며 멈춘다', () => {
  expect(editor).toContain('const DATA = {');
  expect(() => injectData(editor, {})).toThrow(/public\/DB\/index\.html.*@@DEX@@.*data\/dex\.json/s);
});

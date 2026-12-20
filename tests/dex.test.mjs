import { test, expect } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDex, findDataBlock, injectData, replaceData, listWorks } from '../scripts/lib/dex.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p) => readFileSync(path.join(root, ...p), 'utf8');

test('extracted dex equals original DATA', () => {
  // 원본(읽기 전용) 폴더가 저장소 옆에 있어야 한다
  const block = findDataBlock(read('..', 'site_deploy_final', 'DB', 'index.html'));
  assert.deepStrictEqual(loadDex(), JSON.parse(block.json));
});

test('injectData round-trip', () => {
  const out = injectData(read('public', 'DB', 'index.html'), loadDex());
  assert.deepStrictEqual(JSON.parse(findDataBlock(out).json), loadDex());
  expect(out).toContain('const DATA = {');
  expect(out).toContain('};');
  expect(out).not.toContain('@@DEX@@');
});

test('injectData keeps $ sequences and throws without placeholder', () => {
  expect(injectData('const DATA = /*@@DEX@@*/null;', { a: "$& $' $1 $$" }))
    .toBe('const DATA = {"a":"$& $\' $1 $$"};');
  expect(() => injectData('const DATA = {};', {})).toThrow();
});

test('replaceData: 편집기의 내장 DATA 를 통째로 바꾸고 나머지는 그대로', () => {
  const src = read('public', 'dex-editor.html'), b = findDataBlock(src);
  const dex = { ...loadDex(), _t: "고친 값 $& $' $1 {\"}" };                              // 편집기에 든 것과 다른 데이터
  const out = replaceData(src, dex), nb = findDataBlock(out);
  assert.deepStrictEqual(JSON.parse(nb.json), dex);
  expect(out.slice(0, nb.start) === src.slice(0, b.start)).toBe(true);                  // 통째 diff 가 찍히지 않게 boolean 으로 본다
  expect(out.slice(nb.end) === src.slice(b.end)).toBe(true);
  expect(() => replaceData('const DATA = /*@@DEX@@*/null;', {})).toThrow(/dex-editor\.html.*못 찾음/);
});

test('findDataBlock', () => {
  const t = 'x; const DATA = {"a":"}\\"{","b":{}}; y';
  const b = findDataBlock(t);
  expect(b.json).toBe('{"a":"}\\"{","b":{}}');
  expect(t.slice(b.start, b.end)).toBe(b.json);
  expect(findDataBlock('const DATA = /*@@DEX@@*/null;')).toBeNull();
  expect(findDataBlock('nothing')).toBeNull();
});

test('listWorks', () => {
  expect(listWorks(loadDex()).map((w) => [w.skey, w.slug]))
    .toEqual([['sentai', 'gorenger'], ['ultra', 'tiga']]);
  const dex = { g: { series: { s: { eras: [{ works: [{ ko: 'a' }, { slug: 'b', _todo: true }] }] } } }, _site: {} };
  const ws = listWorks(dex);
  expect(ws.map((w) => [w.skey, w.slug])).toEqual([['s', 'w0-0']]);
  expect(ws[0].series).toBe(dex.g.series.s);
  expect(ws[0].work).toBe(dex.g.series.s.eras[0].works[0]);
});

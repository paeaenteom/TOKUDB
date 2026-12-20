import { test, expect, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { PATHS, HOST, INPUT, OUT } from '../scripts/capture-meta-golden.mjs';

// api/*.js 는 CommonJS — vitest 변환을 거치지 않게 node require 로 읽는다
const require = createRequire(import.meta.url);
const html = readFileSync(INPUT, 'utf8');
// 바이트 비교: 통째 diff 가 찍히지 않게 boolean 으로 본다
const sameAsGolden = (p, out) => Buffer.from(out, 'utf8').equals(readFileSync(path.join(OUT, p + '.html')));

afterEach(() => vi.unstubAllGlobals());

test.each(PATHS)('meta-core output equals golden: %s', (p) => {
  const core = require('../api/_lib/meta-core.js');
  const m = core.buildMeta(JSON.parse(core.findDataBlock(html)), p, HOST);
  expect(m).not.toBeNull();
  expect(sameAsGolden(p, core.inject(html, m))).toBe(true);
});

test('meta-core exports only the shared interface', () => {
  expect(Object.keys(require('../api/_lib/meta-core.js')).sort()).toEqual(['buildMeta', 'findDataBlock', 'inject']);
});

// 핸들러는 오류를 전부 삼킨다(302·원본 HTML) — 배선이 끊겨도 위 테스트는 통과하므로 핸들러째로 확인한다
async function call(url) {
  vi.stubGlobal('fetch', async () => ({ ok: true, text: async () => html }));
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = b; } };
  await require('../api/meta.js')({ headers: { host: HOST }, url }, res);
  return res;
}

test.each(PATHS)('api/meta handler response equals golden: %s', async (p) => {
  const res = await call('/api/meta?p=' + p);
  expect(res.statusCode).toBe(200);
  expect(res.headers).toEqual({
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'public, s-maxage=300, stale-while-revalidate=86400',
  });
  expect(sameAsGolden(p, res.body)).toBe(true);
});

test('api/meta handler: unknown path → original html, file-like path → 404', async () => {
  const miss = await call('/api/meta?p=sentai/nope');
  expect([miss.statusCode, miss.headers['cache-control'], miss.body === html]).toEqual([200, 'public, s-maxage=60', true]);
  const file = await call('/api/meta?p=sentai/x.png');
  expect([file.statusCode, file.body]).toEqual([404, 'Not found']);
});

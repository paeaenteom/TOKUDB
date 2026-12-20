/* 골든 만들기: 옮기기 전(6f3ae2d) api/meta.js 의 buildMeta+inject 결과를 저장한다.
   지금 파일이 아니라 git 의 옛 버전을 읽는다 — 옮긴 뒤 코드로 골든을 다시 만들면 비교가 무의미해진다.
   실행: node scripts/capture-meta-golden.mjs */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './lib/dex.mjs';

export const PRE_REFACTOR = '6f3ae2d';
export const HOST = 'paeaenteom.com';
export const PATHS = ['sentai/gorenger', 'ultra/tiga', 'sentai', 'ultra'];
export const INPUT = path.join(ROOT, '..', 'site_deploy_final', 'DB', 'index.html'); // 읽기 전용 원본
export const OUT = path.join(ROOT, 'tests', 'fixtures', 'meta-golden');

// 테스트가 위 상수만 import 할 때는 골든을 다시 쓰지 않는다
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const src = execFileSync('git', ['show', `${PRE_REFACTOR}:api/meta.js`], { cwd: ROOT, encoding: 'utf8' });
  const old = new Function('module', src + '\n;return { buildMeta, inject, findDataBlock };')({});

  const html = readFileSync(INPUT, 'utf8');
  const DATA = JSON.parse(old.findDataBlock(html));
  for (const p of PATHS) {
    const m = old.buildMeta(DATA, p, HOST);
    if (!m) throw new Error(`buildMeta returned null for ${p}`);
    const out = old.inject(html, m);
    if (out === html) throw new Error(`inject changed nothing for ${p}`);
    const file = path.join(OUT, p + '.html');
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, out);
    console.log(p, '→', m.title, '|', m.url, '|', Buffer.byteLength(out), 'bytes');
  }
}

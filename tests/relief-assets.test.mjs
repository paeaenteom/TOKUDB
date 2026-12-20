import { describe, it, expect } from 'vitest';
import { existsSync, openSync, readSync, closeSync, readFileSync } from 'node:fs';
import { reliefPath } from '../src/lib/model.ts';

const dex = JSON.parse(readFileSync('data/dex.json', 'utf8'));
const work = dex.toei.series.sentai.eras[0].works[0];
const uniq = (a) => [...new Set(a.filter(Boolean))];
const heroes = uniq(work.members.map((m) => m.imgAlt));
const kaiju = uniq(work.kaiju.map((k) => k.img));

// WebP 머리: RIFF....WEBPVP8X + 플래그 바이트(20)의 알파 비트 0x10. 캔버스 크기는 24~29(각 3바이트, 값-1)
function webp(file) {
  const b = Buffer.alloc(30), fd = openSync(file, 'r');
  readSync(fd, b, 0, 30, 0); closeSync(fd);
  return {
    sig: b.toString('latin1', 0, 4) + b.toString('latin1', 8, 16),
    alpha: (b[20] & 0x10) !== 0,
    w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1,
  };
}
function expectAlphaWebp(file) {
  expect(existsSync(file), file + ' 없음').toBe(true);
  const h = webp(file);
  expect(h.sig, file).toBe('RIFFWEBPVP8X');
  expect(h.alpha, file + ' 알파 없음').toBe(true);
  return h;
}

describe('reliefPath', () => {
  it('img/<slug>/<dir>/<file> → img/<slug>/relief/<dir>/<file>.webp', () => {
    expect(reliefPath('img/gorenger/hero/AkaRanger.webp')).toBe('img/gorenger/relief/hero/AkaRanger.webp');
    expect(reliefPath('img/gorenger/kaiju/黄金仮面.webp')).toBe('img/gorenger/relief/kaiju/黄金仮面.webp');
    expect(reliefPath('img/tiga/kaiju/a.b.png')).toBe('img/tiga/relief/kaiju/a.b.webp');
  });
});

describe('gorenger 부조 이미지', () => {
  it('히어로 5종·빌런 82장', () => {
    expect(heroes.length).toBe(5);
    expect(kaiju.length).toBe(82);
  });
  it.each([...heroes, ...kaiju])('%s 부조가 알파 있는 webp로 있다', (img) => {
    expect(reliefPath(img)).not.toBe(img);
    expectAlphaWebp('public/DB/' + reliefPath(img));
  });
  it('돌 로고·돌 질감 타일', () => {
    expectAlphaWebp('public/DB/img/gorenger/etc/gorenger_logo_stone.webp');
    const s = expectAlphaWebp('public/img/stone.webp');
    expect([s.w, s.h]).toEqual([512, 512]);
    const g = expectAlphaWebp('public/img/grain.webp');   // 반점 층만(그림 위·옆면)
    expect([g.w, g.h]).toEqual([512, 512]);
  });
});

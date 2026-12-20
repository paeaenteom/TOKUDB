import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { loadDex, listWorks } from '../scripts/lib/dex.mjs';
import { kanaOf, reliefPath, buildWorkView, findCard } from '../src/lib/model.ts';

const corps = JSON.parse(readFileSync('data/corps.json', 'utf8'));
const works = listWorks(loadDex());
const pick = (slug: string) => works.find((x: any) => x.slug === slug);
const hasFile = (p: string) => existsSync('public/DB/' + p);

describe('kanaOf · reliefPath', () => {
  it('괄호 안 일본어, 괄호 없으면 그대로', () => {
    expect(kanaOf('아카레인저 (アカレンジャー)')).toBe('アカレンジャー');
    expect(kanaOf('X')).toBe('X');
    expect(reliefPath('img/gorenger/kaiju/黄金仮面.webp')).toBe('img/gorenger/relief/kaiju/黄金仮面.webp');
  });
});

describe('buildWorkView — gorenger', () => {
  const x = pick('gorenger');
  const v = buildWorkView(x, corps, { hasFile });

  it('머리 값', () => {
    expect(v.skey).toBe('sentai');
    expect(v.slug).toBe('gorenger');
    expect(v.titleKo).toBe('비밀전대 고레인저');
    expect(v.titleJp).toBe('秘密戦隊ゴレンジャー');
    expect(v.seriesJp).toBe('秘密戦隊ゴレンジャー');
    expect(v.kicker).toBe('SPOTLIGHT // SUPER SENTAI 01 // 1975');
    expect(v.chips).toEqual(['전 84화', '주연 6', '괴인 87']);
    expect(v.summary).toBe(x.work.summary);
    expect(v.keyVisual).toBe('img/gorenger/etc/gorenger_main.webp');
    expect(v.logo).toBe('img/gorenger/etc/gorenger_logo_stone.webp');
  });

  it('히어로 6장', () => {
    expect(v.heroes.length).toBe(6);
    expect(v.heroImgPct).toBe(100);
    expect(v.heroGaugeLabel).toBe('MEMBERS');
    expect(v.heroes[0]).toEqual({
      no: '01', name: '아카레인저', kana: 'アカレンジャー', small: '海城剛',
      art: 'img/gorenger/relief/hero/AkaRanger.webp', color: '#E5352B',
      label1: '이름', value1: '카이조 츠요시 (海城剛)', desc: x.work.members[0].desc,
      label3: '메카', chips: ['고레인저 머신(레드머신)', '바리브룬', '바리도린'],
    });
    expect(v.heroes[3].kana).toBe('2代目キレンジャー');
    expect(v.heroes[5].no).toBe('06');
  });

  it('빌런 군단 6묶음', () => {
    const g = v.groups!;
    expect(g.map((q) => q.id)).toEqual(['b1', 'b2', 'b3', 'b4', 'b5', 'b6']);
    expect(g.map((q) => q.cards.length)).toEqual([16, 5, 22, 12, 30, 2]);
    expect(g.map((q) => q.imgPct)).toEqual([88, 100, 95, 92, 97, 100]);
    expect(g.map((q) => q.gaugeLabel)).toEqual(['INDEP.', 'NICHIRIN', 'STEEL', 'ERUPT.', 'AFRICA', 'EXTRA']);
    expect(g[1].lead).toBe('대간부 · 일륜가면 (日輪仮面) — 부하 없이 단독 지휘');
    expect(g[2]).toMatchObject({ ko: '강철군단', jp: '鋼鉄軍団' });
    expect(g[2].cards.every((c) => c.small === '鋼鉄軍団')).toBe(true);
    expect(g[0].cards.every((c) => c.small === '黒十字軍')).toBe(true);
    expect(g.map((q) => q.cards[0].no)).toEqual(['01', '01', '01', '01', '01', '01']);
    expect(g[4].cards[29].no).toBe('30');
    expect(g[0].cards[0]).toEqual({
      no: '01', name: '황금가면', kana: '黄金仮面', small: '黒十字軍',
      art: 'img/gorenger/relief/kaiju/黄金仮面.webp', color: '#B0413E',
      label1: null, value1: null, desc: x.work.kaiju[0].desc,
      label3: '분류', chips: ['독립 괴인', '흑십자군'],
    });
  });

  it('빌런 합계 87 — 군단에 안 잡힌 괴인 없음', () => {
    expect(v.villains.length).toBe(87);
    expect(v.villains.length).toBe(x.work.kaiju.length);
    expect(v.villains.every((c) => c.label1 === null)).toBe(true);
    expect(v.villainImgPct).toBe(94);
  });
});

describe('buildWorkView — tiga (빈 데이터)', () => {
  const x = pick('tiga');
  const v = buildWorkView(x, corps, { hasFile });

  it('군단 없음 · 색/이미지 빈칸', () => {
    expect(v.groups).toBe(null);
    expect(v.villains.length).toBe(90);
    expect(v.villainImgPct).toBe(0);
    expect(v.villainGaugeLabel).toBe('VILLAINS');
    expect(v.villains.every((c) => c.small === '' && c.art === null && c.label1 === null)).toBe(true);
    expect(v.villains[89].no).toBe('90');
    expect(v.heroes.length).toBe(5);
    expect(v.heroes.every((h) => h.color === null && h.art === null)).toBe(true);
    expect(v.heroImgPct).toBe(0);
    expect(v.keyVisual).toBe(null);
    expect(v.logo).toBe(null);
    expect(v.kicker).toBe('SPOTLIGHT // ULTRAMAN 01 // 1996');
    expect(v.chips).toEqual(['전 52화', '주연 6', '괴인 90']);
  });

  it('빈 칩은 버린다', () => {
    expect(v.heroes.every((h) => h.chips.length === 0)).toBe(true);
    expect(v.villains.every((c) => !c.chips.includes(''))).toBe(true);
    expect(v.villains[0].chips).toEqual(['초고대괴수']);
  });
});

describe('findCard — 주소 뒤 #이름', () => {
  const g = buildWorkView(pick('gorenger'), corps, { hasFile }), t = buildWorkView(pick('tiga'), corps, { hasFile });

  it('기존 도감이 붙이던 이름: 히어로 = 사람 이름 jp, 빌런 = jp(군단 안의 그 카드)', () => {
    expect(findCard(g, '海城剛')).toEqual({ sec: 0, grp: 0, card: g.heroes[0] });
    const steel = findCard(g, '砲丸仮面')!;
    expect([steel.sec, steel.grp, steel.card.name]).toEqual([1, 2, '포환가면']);
    expect(steel.card).toBe(g.groups![2].cards[0]);
  });
  it('jp 가 겹치면 기존 도감처럼: 먼저 나온 히어로가 jp, 빌런은 한국어 이름', () => {
    expect(findCard(t, 'カミーラ')!.card).toBe(t.heroes[2]);
    expect(findCard(t, '카밀라')).toEqual({ sec: 1, grp: 0, card: t.villains[86] });
    expect(t.villains[86].kana).toBe('カミーラ');
  });
  it('폼 주소(#アカレンジャー)·한국어 전사 이름은 그 히어로로', () => {
    expect(findCard(g, 'アカレンジャー')!.card).toBe(g.heroes[0]);
    expect(findCard(g, '아카레인저')!.card).toBe(g.heroes[0]);
  });
  it('모르는 이름·빈 값·카드가 없는 것(폼·군단 이름)은 null', () => {
    for (const h of ['', '없는 이름', '黒十字軍', '鋼鉄軍団']) expect(findCard(g, h), h).toBe(null);
    expect(findCard(t, 'マルチタイプ')).toBe(null);
  });
});

describe('buildWorkView — 경계', () => {
  it('hasFile 없으면 로고 후보 경로 그대로', () => {
    expect(buildWorkView(pick('tiga'), corps).logo).toBe('img/tiga/etc/tiga_logo_stone.webp');
  });
  it('모든 작품이 예외 없이 만들어진다', () => {
    for (const x of works) expect(() => buildWorkView(x, corps, { hasFile })).not.toThrow();
  });
  it('배열·format·no 가 비어도 버틴다', () => {
    const v = buildWorkView({ skey: 's', slug: 'z', series: { en: 'EN' }, work: { ko: 'k', jp: 'j', no: '', year: '', format: 'TV' } }, {});
    expect(v.heroes).toEqual([]);
    expect(v.villains).toEqual([]);
    expect(v.heroImgPct).toBe(0);
    expect(v.villainImgPct).toBe(0);
    expect(v.chips).toEqual(['주연 0', '괴인 0']);
    expect(v.kicker).toBe('SPOTLIGHT // EN');
  });
});

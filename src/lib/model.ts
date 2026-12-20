// 부조 이미지 경로: img/<slug>/<dir>/<file> → img/<slug>/relief/<dir>/<file>.webp (tools/relief 가 이 이름으로 놓는다)
export function reliefPath(img: string): string {
  return img.replace(/^(img\/[^/]+)\//, '$1/relief/').replace(/\.[^./]+$/, '.webp');
}

export type Card = { no: string; name: string; kana: string; small: string; art: string|null; color: string|null;
                     label1: string|null; value1: string|null; desc: string; label3: string; chips: string[] };
export type Group = { id: string; ko: string; jp: string|null; gaugeLabel: string; lead: string; cards: Card[]; imgPct: number };
export type WorkView = { skey: string; slug: string; titleKo: string; titleJp: string; kicker: string; summary: string;
                         chips: string[]; keyVisual: string|null; logo: string|null; seriesJp: string;
                         heroes: Card[]; heroImgPct: number; villains: Card[]; villainImgPct: number; groups: Group[]|null;
                         heroGaugeLabel: string; villainGaugeLabel: string };

const VILLAIN_COLOR = '#B0413E';
const no2 = (i: number) => String(i + 1).padStart(2, '0');
const imgPct = (cards: Card[]) => cards.length ? Math.round(100 * cards.filter((c) => c.art).length / cards.length) : 0;

// '아카레인저 (アカレンジャー)' → 'アカレンジャー', 괄호 없으면 sub
export function kanaOf(sub: string): string {
  return sub.match(/ \((.+)\)$/)?.[1] ?? sub;
}

function heroCard(m: any, i: number): Card {
  const sub: string = m.sub || '';
  return {
    no: no2(i), name: sub.split(' (')[0], kana: kanaOf(sub), small: m.jp || '',
    art: m.imgAlt ? reliefPath(m.imgAlt) : null, color: m.color || null,
    label1: '이름', value1: `${m.name} (${m.jp})`, desc: m.desc || '',
    label3: '메카', chips: (m.mecha || '').split(' · ').filter(Boolean),
  };
}

function villainCard(k: any, i: number, small: string): Card {
  return {
    no: no2(i), name: k.name, kana: k.jp || '', small,
    art: k.img ? reliefPath(k.img) : null, color: VILLAIN_COLOR,
    label1: null, value1: null, desc: k.desc || '',
    label3: '분류', chips: [k.cat, k.badge].filter(Boolean),
  };
}

// corps = data/corps.json 전체(slug 로 찾는다). hasFile 은 public/DB 기준 경로를 받는다 — 모델은 브라우저에서도 돌아 파일을 직접 못 본다
export function buildWorkView(
  x: { skey: string; slug?: string; series: any; work: any },
  corps: any,
  opts?: { hasFile?: (publicPath: string) => boolean },
): WorkView {
  const { series, work } = x;
  const slug: string = x.slug || work.slug;
  const members: any[] = work.members || [], kaiju: any[] = work.kaiju || [], cast: any[] = work.cast || [];
  const conf = corps?.[slug];

  const heroes = members.map(heroCard);
  const groups: Group[] | null = conf ? conf.groups.map((g: any): Group => {
    const cards = kaiju.filter((k) => g.cats.includes(k.cat)).map((k, i) => villainCard(k, i, g.jp ?? conf.fallbackJp));
    return { id: g.id, ko: g.ko, jp: g.jp, gaugeLabel: g.gauge, lead: g.lead, cards, imgPct: imgPct(cards) };
  }) : null;
  // 군단 설정이 있는 작품은 cats 에 없는 괴인이 빠진다 — tests/model.test.ts 가 합계를 지킨다
  const villains = groups ? groups.flatMap((g) => g.cards) : kaiju.map((k, i) => villainCard(k, i, ''));

  const num = String(work.no || '').match(/\d+/g)?.pop();
  const year = String(work.year || '').slice(0, 4);
  const eps = String(work.format || '').match(/전 \d+화/)?.[0];
  const logo = `img/${slug}/etc/${slug}_logo_stone.webp`;

  return {
    skey: x.skey, slug, titleKo: work.ko, titleJp: work.jp, seriesJp: work.jp, summary: work.summary || '',
    kicker: ['SPOTLIGHT', [series.en, num?.padStart(2, '0')].filter(Boolean).join(' '), year].filter(Boolean).join(' // '),
    chips: [eps, '주연 ' + cast.length, '괴인 ' + kaiju.length].filter((c): c is string => !!c),
    keyVisual: work.img || null,
    logo: !opts?.hasFile || opts.hasFile(logo) ? logo : null,
    heroes, heroImgPct: imgPct(heroes), heroGaugeLabel: 'MEMBERS',
    villains, villainImgPct: imgPct(villains), villainGaugeLabel: 'VILLAINS', groups,
  };
}

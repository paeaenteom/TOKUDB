// ?dev=<slug> 전용(vite dev 에서만): data/dex.json 을 통째로 싣기 때문에 main.ts 가 개발 때만 dynamic import 로 부른다
import dex from '../../data/dex.json';
import corps from '../../data/corps.json';
import { listWorks } from '../../scripts/lib/works.mjs';
import { buildWorkView, type WorkView } from '../lib/model';

export function devView(slug: string): WorkView {
  const x = listWorks(dex).find((w: { slug: string }) => w.slug === slug);
  if (!x) throw new Error(`작품 없음: ${slug}`);
  document.title = x.work.ko;
  return buildWorkView(x, corps);   // 브라우저라 hasFile 을 못 준다 → 로고 경로가 항상 채워짐(없는 파일은 StoneCard 가 onerror 로 뺀다)
}

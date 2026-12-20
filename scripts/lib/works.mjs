/* 작품 목록: node 모듈을 안 쓰는 순수 함수라 브라우저(src/work/dev.ts)에서도 불러 쓴다. slug 폴백은 api/meta.js 의 workSlug 와 같은 규칙 */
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

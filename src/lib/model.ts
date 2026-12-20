// 부조 이미지 경로: img/<slug>/<dir>/<file> → img/<slug>/relief/<dir>/<file>.webp (tools/relief 가 이 이름으로 놓는다)
export function reliefPath(img: string): string {
  return img.replace(/^(img\/[^/]+)\//, '$1/relief/').replace(/\.[^./]+$/, '.webp');
}

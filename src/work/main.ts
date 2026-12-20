import { mount } from 'svelte';
import './work.css';
import WorkPage from './WorkPage.svelte';
import type { WorkView } from '../lib/model';

// 화면 데이터: 빌드 때 찍어 둔 #view JSON. 개발 서버(vite dev)에서만 ?dev=<slug> 로 데이터 원본에서 바로 만든다
// — import.meta.env.DEV 가 빌드 때 false 로 굳어 그 코드(dex.json 통째)는 배포 번들에서 빠진다
async function load(): Promise<WorkView | null> {
  if (import.meta.env.DEV) {
    const dev = new URLSearchParams(location.search).get('dev');
    if (dev) return (await import('./dev')).devView(dev);
  }
  return JSON.parse(document.getElementById('view')?.textContent || 'null');
}

load().then((view) => {
  if (view) mount(WorkPage, { target: document.getElementById('app')!, props: { view } });
  else console.warn('작품 데이터(#view)가 없어 화면을 그리지 않음');
}).catch((e) => console.error('작품 페이지를 열지 못함', e));

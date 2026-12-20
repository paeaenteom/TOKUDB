import { mount } from 'svelte';
import './work.css';
import WorkPage from './WorkPage.svelte';
import type { WorkView } from '../lib/model';

// 화면 데이터: 빌드 때 찍어 둔 #view JSON. ?dev=<slug> 면 데이터 원본에서 바로 만든다(그 코드는 따로 떨어진 조각이라 평소엔 안 받는다)
async function load(): Promise<WorkView> {
  const dev = new URLSearchParams(location.search).get('dev');
  if (dev) return (await import('./dev')).devView(dev);
  return JSON.parse(document.getElementById('view')!.textContent!);
}

load().then((view) => mount(WorkPage, { target: document.getElementById('app')!, props: { view } }));

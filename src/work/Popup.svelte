<script lang="ts">
  /* 캐릭터 상세: 카드가 슬리브에서 빠져나와 가운데로 오고(.big, 3D 석판) 옆에 데이터 창(.data)이 펼쳐진다.
     v24 목업의 openDp/closeDp/layout/build/pose 를 그대로 옮긴 것 — 값(시간·곡선·각도)은 목업과 같다.
     .dim/.dp 의 class(on·show·vert)와 슬롯의 act 는 여기서 직접 붙였다 뗀다(마크업의 class 는 고정). */
  import { tick } from 'svelte';
  import StoneCard from './StoneCard.svelte';
  import type { Card } from '../lib/model';

  // onchange: 열린 카드가 바뀔 때(열림 = 그 카드, 닫힘 = null)
  let { seriesJp, logo, onchange }: { seriesJp: string; logo: string | null; onchange: (c: Card | null) => void } = $props();
  let dp: HTMLElement, mv: HTMLElement, big: HTMLElement, data: HTMLElement, dim: HTMLElement, x: HTMLElement;
  let card = $state<Card | null>(null);   // 팝업에 그려진 카드(닫아도 남겨 둠: .dp 가 안 보이는 상태)

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur: HTMLElement | null = null, busy = false, A: Animation[] = [], L: { cw: number; cx: number; vert?: boolean };
  /* 시간표(ms): 뽑기 0→T1, 가운데로 T1→T2, 한 박자 쉬고 T3→T4 펼침, 글 순서대로 → END */
  const T1 = 600, T2 = 1220, T3 = 1290, T4 = 1810, END = 2000;
  const DW = 230, rad = (d: number) => d * Math.PI / 180;
  const bx = () => dp.parentElement as HTMLElement;
  const rectIn = (el: Element) => { const a = el.getBoundingClientRect(), b = bx().getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
  const done = () => Promise.all(A.map((a) => a.finished));
  const hue = (slot: HTMLElement) => getComputedStyle(slot).getPropertyValue('--h').trim();

  /** 여는 중이거나 열려 있음 → 탭 전환·다른 카드·hover 색 바꾸기를 막는다(v24 의 busy||cur) */
  export const locked = () => busy || !!cur;

  let c3: HTMLElement | null = null, eds: HTMLElement[] = [], drag: { x: number; rx: number; ry: number } | null = null, ready = false, hold = 0;
  /* 자세: 기울기·회전 + 빛 위치. 옆면 밝기(--b)는 왼쪽 위 앞에서 오는 빛 기준으로 회전각에 맞춰 계산 */
  function pose(rx: number, ry: number) {
    const a = rad(ry), s = c3!.style;
    s.setProperty('--rx', rx.toFixed(1) + 'deg'); s.setProperty('--ry', ry.toFixed(1) + 'deg');
    const k = (v: number) => Math.min(130, Math.max(-30, v)); s.setProperty('--gx', k(38 - 170 * Math.sin(a)).toFixed(0) + '%'); s.setProperty('--gy', k(26 + 2.4 * rx).toFixed(0) + '%');
    eds.forEach((e) => { const p = rad(+e.dataset.p!), c = Math.cos(p); e.style.setProperty('--b', (.12 + .88 * Math.max(0, -.35 * c * Math.cos(a) - .5 * Math.sin(p) - .8 * c * Math.sin(a))).toFixed(2)); });
    big.style.setProperty('--sx', Math.max(.1, Math.abs(Math.cos(a))).toFixed(3));
  }
  function release() {
    if (!c3) return;
    if (drag) {
      drag = null; hold = performance.now() + 600;   /* 돌아오는 동안은 기울기 입력을 잠깐 무시 */
      const ry = parseFloat(c3.style.getPropertyValue('--ry')) || 0;
      c3.style.setProperty('--ry', (ry - 360 * Math.round(ry / 360)) + 'deg'); c3.getBoundingClientRect();   /* 여러 바퀴 돌렸어도 가장 가까운 정면으로 돌아옴 */
    }
    c3.classList.remove('drag', 'live'); pose(0, 0);
  }
  function down(e: PointerEvent) {
    if (!ready || e.button) return;
    drag = { x: e.clientX, rx: parseFloat(c3!.style.getPropertyValue('--rx')) || 0, ry: parseFloat(c3!.style.getPropertyValue('--ry')) || 0 };
    c3!.classList.add('drag', 'live'); try { big.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e: PointerEvent) {
    if (!ready) return;
    if (drag) { pose(drag.rx, drag.ry + (e.clientX - drag.x) * .9); return; }
    if (performance.now() < hold) return;
    const r = big.getBoundingClientRect(), cl = (v: number) => Math.min(1, Math.max(0, v)), px = cl((e.clientX - r.left) / r.width), py = cl((e.clientY - r.top) / r.height);
    c3!.classList.add('live'); pose((.5 - py) * 26, (px - .5) * 28);   /* 기울기 ±13°/±14° */
  }

  function layout() {
    /* 목업은 .bx 높이 한가운데에 놓았다(미리보기 틀이 화면에 다 들어왔음). 실제 페이지는 화면보다 길어서
       화면에 보이는 .bx 구간(vt 부터 H 만큼) 한가운데에 놓는다 — 페이지가 화면에 다 들어오면 목업과 같은 값 */
    const b = bx(), W = b.clientWidth, bt = b.getBoundingClientRect().top, vt = Math.max(0, -bt), H = Math.min(b.clientHeight, innerHeight - bt) - vt;
    const cw = Math.round(Math.min(420, H - 72) * 136 / 190), ch = cw * 190 / 136, pw = Math.max(240, Math.min(400, W - cw - 40)), tw = cw + pw - 16;
    if (W < 620) {                                   /* 세로: 카드는 위 가운데, 데이터는 카드 아래로 펼쳐짐 */
      const vh = Math.min(b.clientHeight, innerHeight), vc = Math.round(Math.min(W * .5, vh * .42 * 136 / 190)), vch = vc * 190 / 136, vp = W - 24;
      L = { cw: vc, cx: 0, vert: true }; dp.classList.add('vert');
      Object.assign(dp.style, { left: Math.round((W - vc) / 2) + 'px', top: Math.max(14, Math.round(14 - bt)) + 'px', width: vc + 'px', height: vch + 'px' });
      dp.style.setProperty('--pw', vp + 'px'); dp.style.setProperty('--dl', Math.round((vc - vp) / 2) + 'px'); dp.style.setProperty('--dh', Math.max(220, Math.round(vh - vch - 40)) + 'px');
      big.style.fontSize = vc / 10 + 'px'; big.style.setProperty('--k', String(vc / DW)); return;
    }
    dp.classList.remove('vert');
    L = { cw, cx: (tw - cw) / 2 };
    Object.assign(dp.style, { left: Math.round((W - tw) / 2) + 'px', top: Math.round(vt + (H - ch) / 2) + 'px', width: cw + 'px', height: ch + 'px' });
    dp.style.setProperty('--pw', pw + 'px'); big.style.fontSize = cw / 10 + 'px'; big.style.setProperty('--k', String(cw / DW));
  }
  /* 여는 동작 전체를 한 시간표의 애니메이션 묶음으로 만든다(전부 끝 시각=END) → 닫기는 같은 묶음을 거꾸로 재생 */
  function build(slot: HTMLElement) {
    const ins = slot.querySelector<HTMLElement>('.ins')!, slv = slot.querySelector<HTMLElement>('.slv')!;
    const a = (el: Element, kf: Keyframe[] | PropertyIndexedKeyframes, t0: number, t1: number, easing?: string) =>
      A.push(el.animate(kf, { delay: t0, duration: t1 - t0, endDelay: END - t1, easing: easing || 'linear', fill: 'both' }));
    const sw = (el: Element, v: number[], t: number) => a(el, { opacity: v }, t, t + 1, 'steps(1,end)');
    const from = getComputedStyle(ins).transform, up = ins.offsetHeight + 20;      /* 카드 아랫변이 슬리브 입구를 완전히 벗어나는 높이 */
    const r = rectIn(ins), m = new DOMMatrix(from), s = r.w / L.cw, dx = r.x - dp.offsetLeft, dy = r.y - m.f - up - dp.offsetTop;
    /* 1) 슬리브에서 뽑기: 처음엔 비닐 마찰로 느리게 → 쓱 미끄러져 나오며 입구에서 힘이 빠짐. 필름은 입구가 들뜨며 빛이 맺혔다 가라앉음 */
    a(ins, { transform: [from, `translateY(${-up}px)`] }, 0, T1, 'cubic-bezier(.66,0,.3,1)');
    a(slv, { '--pull': [0, 1, 0], offset: [0, .58, 1] }, 0, T1 + 120, 'ease-in-out');
    a(slv, { '--edge': [0, 1] }, 0, T1, 'cubic-bezier(.66,0,.3,1)');
    /* 2) 입구를 벗어난 순간 무대 위 카드로 교대(같은 디자인·같은 자리) → 살짝 기울며 가운데로, 빛이 한 번 스침 */
    sw(ins, [1, 0], T1); sw(dp, [0, 1], T1);
    a(dim, { opacity: [0, 1] }, T1, T1 + 380, 'ease-out');
    a(mv, [{ translate: dx + 'px 0', offset: 0, easing: 'cubic-bezier(.5,0,.16,1)' }, { translate: L.cx + 'px 0', offset: (T2 - T1) / (T4 - T1) }, { translate: L.cx + 'px 0', offset: (T3 - T1) / (T4 - T1), easing: 'cubic-bezier(.35,0,.15,1)' }, { translate: '0px 0', offset: 1 }], T1, T4);
    a(mv, { transform: [`translateY(${dy}px) scale(${s})`, 'translateY(0px) scale(1)'] }, T1, T2, 'cubic-bezier(.3,.4,.16,1)');
    a(big, [{ transform: 'perspective(2100px) rotateY(0deg) rotate(0deg)' }, { transform: 'perspective(2100px) rotateY(-16deg) rotate(-4.5deg)', offset: .36 }, { transform: 'perspective(2100px) rotateY(0deg) rotate(0deg)' }], T1, T2, 'ease-in-out');
    a(big, { '--gl': [-.5, 1.5] }, T1, T2 - 40, 'cubic-bezier(.4,0,.6,1)');
    a(big.querySelector('.nm small')!, { opacity: [0, 1] }, T1 + 80, T2, 'ease-out');
    /* 3) 가운데 도착 → 카드는 왼쪽으로 비키고, 카드 뒤에 접혀 있던 페이지가 오른쪽으로 펼쳐짐 → 글이 차례로 */
    sw(data, [0, 1], T3);
    a(data, { transform: L.vert ? ['perspective(1100px) rotateX(-90deg)', 'perspective(1100px) rotateX(0deg)'] : ['perspective(1100px) rotateY(90deg)', 'perspective(1100px) rotateY(0deg)'], filter: ['brightness(.5)', 'brightness(1)'] }, T3, T4, 'cubic-bezier(.3,.55,.2,1)');
    [...data.children].forEach((el, i) => a(el, el.matches('.x') ? { opacity: [0, 1] } : { opacity: [0, 1], transform: ['translateY(7px)', 'none'] }, T3 + 220 + i * 38, T3 + 470 + i * 38, 'cubic-bezier(.2,.7,.2,1)'));
  }
  /* 뒤 화면(.bx 안에서 팝업 말고 전부)은 열린 동안 못 누르고 초점도 못 간다 */
  const behind = (on: boolean) => { for (const el of bx().children) if (el !== dp && el !== dim) el.toggleAttribute('inert', on); };
  function reset(slot: HTMLElement) {
    behind(false);                            /* 초점을 슬롯으로 돌려주기 전에 풀어야 한다(inert 면 focus 가 안 먹음) */
    A.forEach((a) => a.cancel()); A = [];
    slot.classList.remove('act'); dp.classList.remove('show'); dim.classList.remove('on');
    c3 = null; eds = []; drag = null;
    if (!slot.matches(':hover')) bx().style.removeProperty('--c');
    const f = document.activeElement;         /* 초점이 팝업 안이거나 아무 데도 없으면(Tab 으로 페이지 밖에 나갔다 옴) 연 슬롯으로 돌려준다 */
    if (!f || f === document.body || dp.contains(f)) slot.focus({ preventScroll: true });
    cur = null; onchange(null);
  }
  export async function open(slot: HTMLElement, c: Card) {
    if (busy || cur) return; busy = true; cur = slot;
    try {
      behind(true);
      bx().style.setProperty('--c', hue(slot));
      card = c; onchange(c); await tick();               /* Svelte 가 큰 카드와 글을 그린 뒤에 잰다 */
      c3 = big.querySelector<HTMLElement>('.c3')!; eds = [...c3.querySelectorAll<HTMLElement>('.ed')]; pose(0, 0);
      dp.style.setProperty('--h', hue(slot));
      dp.classList.add('show'); layout(); build(slot);
      slot.classList.add('act'); dim.classList.add('on');
      if (RM) A.forEach((a) => a.finish());   /* 움직임 줄이기: 이동 없이 바로 열린 상태 */
      await done();
      ready = !RM;                            /* 다 열린 뒤에만 기울기·돌리기 받음(움직임 줄이기면 안 받음) */
      x.focus({ preventScroll: true });
    } catch (e) {
      cur = null; reset(slot);                /* 여는 중 오류: 잠금·inert·표시를 전부 풀어 다음 카드가 열리게 */
      console.error('카드 상세를 열지 못함', e);
    } finally { busy = false; }
  }
  export async function close() {
    if (busy || !cur) return; busy = true;
    try {
      ready = false; release();               /* 돌리던 중이어도 놓고 정면으로 돌아오면서 닫힘 */
      if (!RM) { A.forEach((a) => { a.playbackRate = -1.12; a.play(); }); await done(); }   /* 접힘 → 슬롯 위로 돌아감 → 슬리브 안으로 */
      reset(cur);
    } finally { busy = false; }
  }
</script>

<svelte:document onkeydown={(e) => { if (e.key === 'Escape') close(); }} />
<svelte:window onresize={() => { if (cur && !busy) layout(); }} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="dim" bind:this={dim} onclick={close}></div>
<div class="dp" bind:this={dp} role="dialog" aria-modal="true" aria-label="캐릭터 상세">
  <div class="mv" bind:this={mv}>
    <div class="data" bind:this={data} data-no={card?.no}>
      <div class="k mono">CHARACTER DATA // <span class="num">{card?.no}</span></div>
      <h3>{card?.name}</h3><div class="jp">{card?.kana}</div><div class="bar"></div>
      <dl>
        {#if card}
          {#if card.label1 !== null}<div><dt>{card.label1}</dt><dd class="who">{card.value1}</dd></div>{/if}
          <div><dt>소개</dt><dd class="ds">{card.desc}</dd></div>
          {#if card.chips.length}<div class="mrow"><dt>{card.label3}</dt><dd class="mc">{#each card.chips as t}<span>{t}</span>{/each}</dd></div>{/if}
        {/if}
      </dl>
      <button class="x" bind:this={x} aria-label="닫기" onclick={close}>✕</button>
    </div>
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="big kd" bind:this={big} onpointerdown={down} onpointermove={move} onpointerup={release} onpointercancel={release} onpointerleave={() => { if (!drag) release(); }}>
      {#if card}<i class="shd"></i><StoneCard {card} {seriesJp} {logo} big />{/if}
    </div>
  </div>
</div>

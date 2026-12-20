<script lang="ts">
  /* 작품 페이지(v24 목업): 머리(게이지·작품 이름) → 설계도 띠 탭(HERO/VILLAIN, 군단) → 카드 슬롯 → 카드 상세(Popup).
     .bx 의 --c(강조색)·--bw(폭)는 여기와 Popup 이 직접 넣는다(마크업의 style 은 비워 둠). */
  import { onMount, tick } from 'svelte';
  import { findCard, type Card, type WorkView } from '../lib/model';
  import Backdrop from './Backdrop.svelte';
  import Gauge from './Gauge.svelte';
  import Band from './Band.svelte';
  import CardSlot from './CardSlot.svelte';
  import Popup from './Popup.svelte';

  let { view }: { view: WorkView } = $props();
  let bx: HTMLElement, popup: Popup;
  let sec = $state(0), grp = $state(0);   // sec: 0 = HERO, 1 = VILLAIN. grp = 고른 군단(HERO 에 갔다 와도 남는다)
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const group = $derived(view.groups?.[grp] ?? null);
  const cards = $derived(sec === 0 ? view.heroes : group ? group.cards : view.villains);
  const gauge = $derived(
    sec === 0 ? { label: view.heroGaugeLabel, n: view.heroes.length, p: view.heroImgPct }
    : group ? { label: group.gaugeLabel, n: group.cards.length, p: group.imgPct }
    : { label: view.villainGaugeLabel, n: view.villains.length, p: view.villainImgPct });
  // 도면 번호: 꾸밈 글자. 목업의 "GR-1975" 같은 약자는 데이터에 없어서 slug-첫 방영 연도로 쓴다
  const dwg = $derived(`DWG. ${[view.slug.toUpperCase(), view.kicker.match(/\d{4}$/)?.[0]].filter(Boolean).join('-')} // SEC.`);

  // 탭을 바꾸면 카드가 차례로 떠오른다
  async function rise() {
    if (RM) return;
    await tick();
    bx.querySelectorAll('.slot').forEach((el, i) => el.animate({ opacity: [0, 1], transform: ['translateY(10px)', 'none'] },
      { duration: 380, delay: Math.min(i, 14) * 35, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  }
  function pickSec(i: number) { if (popup.locked() || i === sec) return; sec = i; rise(); }
  function pickGrp(i: number) { if (popup.locked() || i === grp) return; grp = i; rise(); }
  // 카드에 올리면 모든 강조색이 그 캐릭터 색으로
  function hover(slot: HTMLElement | null) {
    if (popup.locked()) return;
    if (slot) bx.style.setProperty('--c', getComputedStyle(slot).getPropertyValue('--h').trim()); else bx.style.removeProperty('--c');
  }
  /* 주소 뒤 #이름(기존 도감이 팝업마다 붙이던 것 — 공유된 옛 링크): 그 카드의 탭으로 가서 상세를 연다. 모르는 이름이면 그대로 둔다 */
  onMount(async () => {
    let h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch {}
    const hit = findCard(view, h);
    if (!hit) return;
    sec = hit.sec; if (hit.sec) grp = hit.grp;       // rise() 없이: 카드가 떠오르는 중이면 팝업이 자리를 잘못 잰다
    bx.style.setProperty('--bw', String(bx.clientWidth));   // 아래 ResizeObserver 의 첫 알림보다 먼저 연다 → 모바일 카드 폭을 지금 정해 둔다
    await tick();
    const el = bx.querySelectorAll<HTMLElement>('.slot')[cards.indexOf(hit.card)];
    el.scrollIntoView({ block: 'nearest' });
    popup.open(el, hit.card);
  });
  /* 연 카드의 이름을 주소 뒤에 붙이고 닫으면 뗀다(기록은 안 쌓음). 다시 열면 바로 그 카드로 돌아오는 이름만 쓴다(같은 이름이 둘이면 안 붙임) */
  function setHash(c: Card | null) {
    const k = c && [c.small, c.kana, c.name].find((k) => findCard(view, k)?.card === c);
    history.replaceState(history.state, '', k ? '#' + encodeURIComponent(k) : location.pathname + location.search);
  }
  // 모바일 카드 폭 계산용(work.css .slots --cw)
  $effect(() => {
    const ro = new ResizeObserver(() => bx.style.setProperty('--bw', String(bx.clientWidth)));
    ro.observe(bx);
    return () => ro.disconnect();
  });
</script>

{#snippet slots(list: Card[])}
  {#each list as card}<CardSlot {card} seriesJp={view.seriesJp} onopen={(el, c) => popup.open(el, c)} onhover={hover} />{/each}
{/snippet}

<!-- 카드 글씨를 끌로 깎은 것처럼 만드는 필터(글자에만 건다). 돌 질감 필터(#rough·#grain)는 /img/stone.webp 로 대체 -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="chisel" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="2" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="6" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -7 0 0 0 4.6" result="m"/>
    <feComposite in="d" in2="m" operator="in"/>
  </filter>
  <filter id="chisel2" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="2" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale=".9" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</defs></svg>

<div class="bx" bind:this={bx}>
  <Backdrop keyVisual={view.keyVisual} />
  <div class="top">
    <div class="nav mono"><a href="/">SPOTLIGHT</a><a href="/DB/{view.skey}">ARCHIVE</a><a href="/#news">NEWS</a><a href="/#broadcast">UPDATE</a></div>
    <div class="sws">
      {#if view.keyVisual}<label class="sw mono" title="키비주얼">⚙<span class="swt"> 키비주얼</span> <input type="checkbox" id="kvsw"></label>{/if}
    </div>
  </div>
  <div class="body">
    <Gauge {...gauge} />
    <div class="info">
      <div class="mono stat">{view.kicker}</div>
      <h4>{view.titleKo}</h4>
      <p title="{view.titleJp} · {view.summary}">{view.titleJp} · {view.summary}</p>
      <div class="chips">{#each view.chips as c}<span class="chip">{c}</span>{/each}</div>
    </div>
  </div>
  <Popup bind:this={popup} seriesJp={view.seriesJp} logo={view.logo} onchange={setHash} />
  <Band label="구분" left={dwg} right="SCALE 1:1" active={sec} onpick={pickSec}
    tabs={[{ mark: 'A', text: 'HERO', count: view.heroes.length }, { mark: 'B', text: 'VILLAIN', count: view.villains.length }]} />
  <!-- 고른 묶음만 그린다 → 숨은 탭의 그림은 보일 때 불러온다 -->
  {#if sec === 0}
    <div class="slots pane" role="tabpanel" aria-label="히어로">{@render slots(cards)}</div>
  {:else}
    <div class="pane" role="tabpanel" aria-label="빌런">
      {#if view.groups}
        <Band sub label="군단" left="SEC. B /" active={grp} onpick={pickGrp}
          tabs={view.groups.map((g, i) => ({ mark: String(i + 1), text: g.ko, count: g.cards.length }))} />
      {/if}
      {#key grp}
        <div class="slots">
          {#if group}<p class="lead mono">{group.lead}</p>{/if}
          {@render slots(cards)}
        </div>
      {/key}
    </div>
  {/if}
</div>

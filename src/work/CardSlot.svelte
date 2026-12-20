<script lang="ts">
  import StoneCard from './StoneCard.svelte';
  import type { Card } from '../lib/model';
  // 홈이 파인 슬롯 + 투명 슬리브 안의 카드. 색 없는 캐릭터는 --h 를 안 줘서 기본 회색(work.css .slot)
  let { card, seriesJp, onopen, onhover }:
    { card: Card; seriesJp: string; onopen: (slot: HTMLElement, card: Card) => void; onhover: (slot: HTMLElement | null) => void } = $props();
  let el: HTMLElement;
</script>

<!-- class 는 고정: 팝업(Popup)이 여닫는 동안 act 를 직접 붙였다 뗀다 -->
<div class="slot" bind:this={el} tabindex="0" role="button" aria-label="{card.name} 상세 보기" style:--h={card.color}
  onmouseenter={() => onhover(el)} onmouseleave={() => onhover(null)} onclick={() => onopen(el, card)}
  onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onopen(el, card); } }}>
  <div class="ins kd"><StoneCard {card} {seriesJp} /></div><div class="slv"></div>
</div>

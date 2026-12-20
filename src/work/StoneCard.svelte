<script module lang="ts">
  /* 석판 옆면: 둘레를 따라 곧은 변 4개 + 둥근 모서리마다 3조각. [x, y, 바깥 방향 각도, 길이]
     카드 기준 크기·모서리 반지름은 work.css 와 같은 값(두께 --t=9px 의 절반 4.5 는 아래 옆면 위치에 씀) */
  const DW = 230, DH = 321.3, DR = 12, rad = (d: number) => d * Math.PI / 180;
  const ED: [number, number, number, number][] = [];
  for (let q = 0; q < 4; q++) {
    const f = q * 90 - 90, cx = Math.sign(Math.cos(rad(f + 45))) * (DW / 2 - DR), cy = Math.sign(Math.sin(rad(f + 45))) * (DH / 2 - DR);
    ED.push([Math.cos(rad(f)) * DW / 2, Math.sin(rad(f)) * DH / 2, f, (q % 2 ? DH : DW) - 2 * DR + .6]);
    for (let j = 0; j < 3; j++) { const p = f + 15 + j * 30; ED.push([cx + DR * .966 * Math.cos(rad(p)), cy + DR * .966 * Math.sin(rad(p)), p, DR * .518 + .8]); }
  }
</script>

<script lang="ts">
  import type { Card } from '../lib/model';
  // big = 팝업의 큰 카드: 뒷면과 옆면까지 그린다. 슬롯 카드는 앞면만(뒷면이 보일 일이 없음)
  let { card, seriesJp, logo = null, big = false }: { card: Card; seriesJp: string; logo?: string | null; big?: boolean } = $props();
  const src = (p: string) => encodeURI('/DB/' + p);   // 일본어 파일 이름
</script>

<!-- 글자는 일본어만: 큰 글씨 kana, 작은 글씨 small, 오른쪽 세로 = 작품 이름 -->
<div class="c3">
  <div class="face front">
    {#if card.art}<img class="fig" src={src(card.art)} alt="" loading="lazy">{:else}<i class="qm">?</i>{/if}
    <i class="paint"></i><div class="nm"><b>{card.kana}</b><small>{card.small}</small></div><span class="vt">{seriesJp}</span>
    <i class="groove"></i><i class="bevel"></i><i class="glare"></i><i class="spec"></i><i class="rim"></i><i class="sheen"></i>
  </div>
  {#if big}
    <div class="face back">
      <i class="paint"></i>
      {#if logo}<img class="lg" src={src(logo)} alt={seriesJp} onerror={(e) => (e.currentTarget as HTMLElement).remove()}>{/if}
      <i class="groove"></i><i class="bevel"></i><i class="glare"></i><i class="spec"></i><i class="rim"></i>
    </div>
    {#each ED as [x, y, p, len]}
      <i class="ed" data-p={p} style="width:{len}px;margin-left:{-len / 2}px;transform:translate3d({x}px,{y}px,-4.5px) rotateZ({p + 90}deg) rotateX(90deg)"></i>
    {/each}
  {/if}
</div>

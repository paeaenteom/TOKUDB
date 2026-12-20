<script lang="ts">
  // 설계도 띠 탭. sub = VILLAIN 아래 한 단 들여 쓴 군단 띠
  type Tab = { mark: string; text: string; count: number };
  let { tabs, active, onpick, label, left, right = null, sub = false }:
    { tabs: Tab[]; active: number; onpick: (i: number) => void; label: string; left: string; right?: string | null; sub?: boolean } = $props();
  let band: HTMLElement;

  function key(e: KeyboardEvent) {
    const k = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!k) return;
    e.stopPropagation();
    const ts = [...band.querySelectorAll<HTMLElement>(':scope > .tab')], n = ts[(ts.indexOf(document.activeElement as HTMLElement) + k + ts.length) % ts.length];
    n.focus(); n.click();
  }
  // 좁은 화면: 고른 군단 탭을 띠 가운데로
  $effect(() => {
    const t = band.querySelectorAll<HTMLElement>(':scope > .tab')[active];
    if (sub && t) band.scrollLeft = t.offsetLeft - (band.clientWidth - t.offsetWidth) / 2;
  });
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div class={["band mono", { sub }]} role="tablist" aria-label={label} bind:this={band} onkeydown={key}>
  <span class="bl">{left}</span>
  {#each tabs as t, i}
    <button class={["tab", { on: i === active }]} role="tab" aria-selected={i === active} onclick={() => onpick(i)}><i>{t.mark}</i>{t.text}<b>{String(t.count).padStart(2, '0')}</b></button>
  {/each}
  {#if right}<span class="br">{right}</span>{/if}
</div>

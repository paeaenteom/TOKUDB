<script lang="ts">
  import grid from './grid.svg?raw';   // 설계도 격자(목업 grid2.svg.txt 그대로)
  let { keyVisual }: { keyVisual: string | null } = $props();
</script>

<div class="kv" style:background-image={keyVisual ? `url("${encodeURI('/DB/' + keyVisual)}")` : null}></div>{@html grid}

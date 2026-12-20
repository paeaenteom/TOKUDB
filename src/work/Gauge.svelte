<script lang="ts">
  // 원형 게이지: n = 인원 수, p = 그림 있는 비율(%)
  let { label, n, p }: { label: string; n: number; p: number } = $props();
</script>

<div class="core" style:--p="{p}%"><span class="mono"><em class="cl">{label}</em><b class="cn">{n}</b>IMG <em class="cp">{p}</em>%</span></div>

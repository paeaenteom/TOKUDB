import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  // 작품 페이지 틀 하나만 번들한다. public/ 은 그대로 dist/ 로 복사되고, 작품별 HTML 은 빌드 스크립트가 dist/work.html 로 찍는다
  build: { rollupOptions: { input: 'work.html' } },
  test: { include: ['tests/**/*.test.mjs', 'tests/**/*.test.ts'] },
});

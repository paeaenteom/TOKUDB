import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: { baseURL: 'http://localhost:4173', channel: 'msedge' },   // 설치된 Edge 사용(브라우저 내려받기 없음)
  webServer: {
    command: 'npm run build && node scripts/serve-dist.mjs --port 4173',
    url: 'http://localhost:4173/DB/sentai/gorenger/',
    timeout: 180_000,
    reuseExistingServer: false,
  },
});

import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// 편집기(public/dex-editor.html): 배포 기준 파일 data/dex.json 을 내려받는다
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', (e) => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

test('dex.json 내보내기 = 지금 편집 중인 DATA', async ({ page }) => {
  test.slow();                                                                         // 580KB 문서: 다른 테스트와 같이 처음 돌 때 30초에 바짝 붙는다
  await page.goto('/dex-editor');
  await page.click('#edGateSelf');                                                     // 내장 데이터로 시작(edUseSelf) → 편집 모드
  await expect(page.locator('#edGate')).toBeHidden();
  await page.evaluate('DATA._site = Object.assign({}, DATA._site, { _e2e: "고친 값 $& </script>" })');   // 고친 뒤의 값이 나가야 한다
  await expect(page.locator('#edExpJsonHint')).toBeVisible();
  await expect(page.locator('#edExpJsonHint')).toContainText('data/dex.json');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#edExpJson')]);
  expect(dl.suggestedFilename()).toBe('dex.json');
  const text = readFileSync(await dl.path(), 'utf8');
  expect(text === await page.evaluate('JSON.stringify(DATA, null, 2)')).toBe(true);    // 통째 diff 가 찍히지 않게 boolean 으로 본다
  const got = JSON.parse(text);
  expect(got._site._e2e).toBe('고친 값 $& </script>');
  expect(Object.keys(got)).toEqual(await page.evaluate('Object.keys(DATA)'));
});

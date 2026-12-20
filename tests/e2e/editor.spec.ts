import { test, expect, type Download, type Page } from '@playwright/test';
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

// ZIP 안의 파일 이름 → 글. 페이지에 든 JSZip 으로 푼다(폴더 항목은 뺌)
const unzip = async (page: Page, dl: Download): Promise<Record<string, string>> => page.evaluate(async (b64) => {
  const zip = await (window as any).JSZip.loadAsync(b64, { base64: true }), out: Record<string, string> = {};
  for (const [name, f] of Object.entries<any>(zip.files)) if (!f.dir) out[name] = await f.async('string');
  return out;
}, readFileSync((await dl.path())!).toString('base64'));

test('배포 ZIP·IMG ZIP = 저장소 루트에 그대로 풀리는 구조(data/dex.json · public/DB/…)', async ({ page }) => {
  test.slow();
  await page.goto('/dex-editor');
  await expect(page.locator('#edGate .gate-sub')).toContainText('data/dex.json + 새 이미지 public/DB/');
  await page.click('#edGateSelf');
  await expect(page.locator('#edGate')).toBeHidden();
  await expect(page.locator('#edExpAll')).toHaveAttribute('title', /data\/dex\.json \+ 신규 이미지\(public\/DB\/\)/);
  const IMG = 'img/gorenger/hero/새 그림.webp';
  await page.evaluate(`DATA._site = Object.assign({}, DATA._site, { _e2e: "고친 값 $& </script>" });
    ED.pendingImages.set(${JSON.stringify(IMG)}, { blob: new Blob(['webp']), url: '' }); edUpdatePending();`);

  const [all] = await Promise.all([page.waitForEvent('download'), page.click('#edExpAll')]);
  expect(all.suggestedFilename()).toBe('dex-deploy.zip');
  const files = await unzip(page, all);
  expect(Object.keys(files).sort()).toEqual(['data/dex.json', 'public/DB/' + IMG, 'vercel.json']);   // 옛 DB/index.html 은 없다
  expect(files['data/dex.json'] === await page.evaluate('JSON.stringify(DATA, null, 2)')).toBe(true);   // 통째 diff 가 찍히지 않게 boolean 으로 본다
  expect(JSON.parse(files['data/dex.json'])._site._e2e).toBe('고친 값 $& </script>');
  expect(JSON.parse(files['vercel.json'])).toEqual(JSON.parse(readFileSync('vercel.json', 'utf8')));
  expect(files['public/DB/' + IMG]).toBe('webp');
  await expect(page.locator('#edToast')).toContainText('vercel.json + data/dex.json + 이미지 1장 → public/DB/');

  const [imgs] = await Promise.all([page.waitForEvent('download'), page.click('#edExpImgs')]);
  expect(imgs.suggestedFilename()).toBe('dex-images.zip');
  expect(await unzip(page, imgs)).toEqual({ ['public/DB/' + IMG]: 'webp' });
});

import { test, expect, type Page } from '@playwright/test';

// 기존 도감(SPA)은 시리즈·목록만 맡고, 작품은 새로 만든 페이지(/DB/<시리즈>/<slug>)로 넘긴다
const WORK = '/DB/sentai/gorenger';
const card = (page: Page) => page.locator('#view-series .wcard', { hasText: '비밀전대 고레인저' });
const atWork = (page: Page) => expect(page).toHaveURL(/\/DB\/sentai\/gorenger\/?(#.*)?$/);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', (e) => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

test('시리즈 주소는 기존 화면, 작품 카드를 누르면 새 페이지로 넘어간다', async ({ page }) => {
  await page.goto('/DB/sentai');
  await expect(page.locator('#view-series')).toBeVisible();
  await expect(page.locator('.band')).toHaveCount(0);
  await card(page).click();
  await atWork(page);
  await expect(page.locator('.band').first()).toBeVisible();                           // 새 페이지의 탭 띠
  await expect(page.locator('#view-series')).toHaveCount(0);                           // 기존 화면이 아니다(문서가 통째로 바뀜)
  await page.goBack();                                                                 // 뒤로 한 번이면 시리즈 화면(기록에 작품 주소가 덤으로 안 쌓임)
  await expect(page).toHaveURL(/\/DB\/sentai\/?$/);
  await expect(page.locator('#view-series')).toBeVisible();
  await card(page).click();                                                            // 금방 돌아와 다시 눌러도 새 페이지(되풀이 막이에 안 걸림)
  await atWork(page);
  await expect(page.locator('.band').first()).toBeVisible();
});

test('Review Focus 4: 작품 주소를 바로 열면 새 페이지', async ({ page }) => {
  await page.goto(WORK);
  await expect(page.locator('.band').first()).toBeVisible();
  await expect(page.locator('#view-work')).toHaveCount(0);
});

// 아래 둘: 그 주소에 새 페이지가 없는 경우(서버가 기존 도감을 내줌)를 흉내 — 한 번만 넘기고 옛 작품 화면으로 떨어져야 한다
const legacyAt = async (page: Page, delay = 0) => {
  let hits = 0;
  await page.route((u) => decodeURIComponent(u.pathname).replace(/\/$/, '') === WORK, async (route) => {
    hits++;
    const res = await route.fetch({ url: new URL('/DB/', route.request().url()).href });
    if (delay) await new Promise((r) => setTimeout(r, delay));
    await route.fulfill({ response: res });
  });
  return () => hits;
};

test('새 페이지가 없으면: 카드 → 한 번 넘어갔다가 옛 작품 화면(느리게 열려도 되풀이 없음)', async ({ page }) => {
  const hits = await legacyAt(page, 1500);                                             // 1초 넘게 걸려 열림
  await page.goto('/DB/sentai');
  await card(page).click();
  await expect(page.locator('#view-work')).toBeVisible();
  await atWork(page);
  await page.waitForTimeout(1000);
  expect(hits()).toBe(1);
  // 그 문서 안에서 시리즈로 갔다가 같은 카드를 다시 눌러도 옛 화면(다시 안 넘김)
  await page.locator('#crumb a', { hasText: 'SENTAI' }).click();
  await card(page).click();
  await expect(page.locator('#view-work')).toBeVisible();
  expect(hits()).toBe(1);
});

test('새 페이지가 없으면: 바로 열기 → 한 번만 다시 받고 옛 화면, #이름 팝업도 그대로', async ({ page }) => {
  const hits = await legacyAt(page);
  await page.goto(WORK + '#' + encodeURIComponent('アカレンジャー'));
  await expect(page.locator('#view-work')).toBeVisible();
  await expect(page.locator('#modal-bd.open')).toBeVisible();
  await page.waitForTimeout(1000);
  expect(hits()).toBe(2);                                                              // 처음 + 다시 받기 1번, 그 뒤로는 안 되풀이
  expect(decodeURIComponent(new URL(page.url()).hash)).toBe('#アカレンジャー');
});

test('새 페이지가 없으면: 퍼센트 인코딩된 주소도 같은 작품으로 읽는다(그 주소 그대로 한 번만 다시 받음)', async ({ page }) => {
  const hits = await legacyAt(page);
  await page.goto('/DB/sentai/%67orenger');                                            // %67 = g
  await expect(page.locator('#view-work')).toBeVisible();
  await page.waitForTimeout(1000);
  expect(hits()).toBe(2);
  expect(new URL(page.url()).pathname).toBe('/DB/sentai/%67orenger');                  // 풀어서 견주므로 같은 주소로 알아본다(다른 주소로 안 옮김)
});

test('기존 화면 세 곳이 공용 토큰(css/tokens.css)을 쓴다', async ({ page }) => {
  for (const url of ['/', '/DB/', '/DB/search']) {
    await page.goto(url);
    const v = await page.evaluate(() => { const s = getComputedStyle(document.documentElement); return ['--bg', '--line', '--c'].map((k) => s.getPropertyValue(k).trim()); });
    expect(v, url).toEqual(['#0b0f14', '#1d2731', '#8a96a3']);
    expect(await page.evaluate(() => getComputedStyle(document.body).color), url).toBe('rgb(230, 235, 241)');   // --ink (홈은 --txt 로 이어 줌)
  }
});

test('모든 화면에서 사진 끌기·우클릭 저장을 막는다(guard.js)', async ({ page }) => {
  for (const url of ['/', '/DB/', '/DB/search', WORK + '/', '/vwwww/']) {
    await page.goto(url);
    const r = await page.evaluate(() => {
      const img = document.body.appendChild(document.createElement('img'));        // 화면마다 사진이 늦게 뜰 수 있어 시험용 사진을 직접 붙인다
      const fire = (t: string) => !img.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true }));
      const drag = !img.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true }));
      const out = { drag, menu: fire('contextmenu'), userDrag: getComputedStyle(img).getPropertyValue('-webkit-user-drag') };
      img.remove();
      const p = document.body.appendChild(document.createElement('p'));
      const textMenu = !p.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
      p.remove();
      return { ...out, textMenu };
    });
    expect(r, url).toEqual({ drag: true, menu: true, userDrag: 'none', textMenu: false });   // 글자 위 우클릭은 그대로
  }
});

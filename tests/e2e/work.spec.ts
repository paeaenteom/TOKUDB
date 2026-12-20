import { test, expect, type Page } from '@playwright/test';

// 빌드가 작품마다 찍어 둔 실제 주소로 연다(R11)
const URLS: Record<string, string> = { gorenger: '/DB/sentai/gorenger/', tiga: '/DB/ultra/tiga/' };
const go = async (page: Page, slug: string) => {
  await page.goto(URLS[slug]);
  await expect(page.locator('.slot').first()).toBeVisible();
};
const mainTab = (page: Page, name: string) => page.locator('.band:not(.sub) .tab', { hasText: name });
const subTab = (page: Page, name: string) => page.locator('.band.sub .tab', { hasText: name });
const slot = (page: Page, name: string) => page.locator(`.slot[aria-label="${name} 상세 보기"]`);
const gauge = async (page: Page) => (await page.locator('.core span').innerText()).replace(/\s+/g, ' ').trim();
const opened = (page: Page) => expect(page.locator('.dp .x')).toBeFocused();          // 여는 동작이 끝나면 닫기 단추에 초점이 간다
const closed = (page: Page) => expect(page.locator('.dp.show')).toHaveCount(0);

// 어느 테스트든 페이지에서 스크립트 오류가 나면 실패
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', (e) => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

test.describe('고레인저 · 데스크톱', () => {
  test.beforeEach(({ page }) => go(page, 'gorenger'));

  test('HERO 탭: 슬롯 6개, 게이지', async ({ page }) => {
    await expect(page.locator('.slot')).toHaveCount(6);
    expect(await gauge(page)).toBe('MEMBERS 6 IMG 100%');
    await expect(mainTab(page, 'HERO')).toHaveClass(/on/);
    await expect(page.locator('.info h4')).toHaveText('비밀전대 고레인저');
    await expect(page.locator('.chip')).toHaveText(['전 84화', '주연 6', '괴인 87']);
  });

  test('머리 요약은 3줄까지만 보이고 글은 전부 남아 있다', async ({ page }) => {
    const p = page.locator('.info p');
    expect((await p.boundingBox())!.height).toBeLessThanOrEqual(14 * 1.6 * 3 + 1);
    await expect(p).toContainText('시리즈 최장·최고 시청률(최고 약 22%) 기록.');                 // work.summary 의 끝 문장
    expect(await p.getAttribute('title')).toBe(await p.textContent());
  });

  test('카드의 반점 층은 grain.webp', async ({ page, request }) => {
    expect((await request.get('/img/grain.webp')).headers()['content-type']).toBe('image/webp');
    await expect(page.locator('.slot .paint').first()).toHaveCSS('background-image', /\/img\/grain\.webp/);
    await expect(page.locator('.slot .paint').first()).toHaveCSS('opacity', '0.35');
    await expect(page.locator('.slot .face').first()).toHaveCSS('background-image', /\/img\/stone\.webp/);
    const after = await page.locator('.slot .face').first().evaluate((el) => { const c = getComputedStyle(el, '::after'); return [c.backgroundImage, c.opacity]; });
    expect(after[0]).toMatch(/\/img\/grain\.webp/);                                    // 면의 미세 반점
    expect(after[1]).toBe('0.16');
  });

  test('VILLAIN 탭: 군단 띠 6칸, 첫 묶음 16장, 강철군단 22장', async ({ page }) => {
    await mainTab(page, 'VILLAIN').click();
    await expect(page.locator('.band.sub .tab')).toHaveCount(6);
    await expect(page.locator('.slot')).toHaveCount(16);
    expect(await gauge(page)).toBe('INDEP. 16 IMG 88%');
    await subTab(page, '강철군단').click();
    await expect(page.locator('.slot')).toHaveCount(22);
    expect(await gauge(page)).toBe('STEEL 22 IMG 95%');
    await expect(page.locator('.lead')).toHaveText('통솔 · 철인가면 테무진 장군 (鉄人仮面テムジン将軍)');
    // HERO 로 갔다 와도 고른 군단이 남는다(v24 sec)
    await mainTab(page, 'HERO').click();
    expect(await gauge(page)).toBe('MEMBERS 6 IMG 100%');
    await mainTab(page, 'VILLAIN').click();
    await expect(page.locator('.slot')).toHaveCount(22);
  });

  test('←/→ 키로 탭 이동', async ({ page }) => {
    await mainTab(page, 'HERO').focus();
    await page.keyboard.press('ArrowRight');
    await expect(mainTab(page, 'VILLAIN')).toHaveClass(/on/);
    await subTab(page, '독립 괴인').focus();
    await page.keyboard.press('ArrowRight');
    await expect(subTab(page, '일륜가면기')).toHaveClass(/on/);
    await expect(page.locator('.slot')).toHaveCount(5);
    await page.keyboard.press('ArrowLeft');
    await expect(subTab(page, '독립 괴인')).toHaveClass(/on/);
  });

  test('빌런 팝업: 이름, 줄 = 소개·분류(등장 없음), Esc 로 닫힘', async ({ page }) => {
    await mainTab(page, 'VILLAIN').click();
    const img = slot(page, '황금가면').locator('img.fig');
    expect(await img.getAttribute('src')).toBe(`/DB/img/gorenger/relief/kaiju/${encodeURIComponent('黄金仮面')}.webp`);   // Review Focus 3: 퍼센트 인코딩된 주소로 부르고
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);   // 일본어 파일 이름이 실제로 불러와짐
    await slot(page, '황금가면').click();
    await opened(page);
    await expect(page.locator('.dp h3')).toHaveText('황금가면');
    await expect(page.locator('.dp .jp')).toHaveText('黄金仮面');
    await expect(page.locator('.dp dt')).toHaveText(['소개', '분류']);
    await expect(page.locator('.dp .mc span')).toHaveText(['독립 괴인', '흑십자군']);
    await page.keyboard.press('Escape');
    await closed(page);
    await expect(page.locator('.slot.act')).toHaveCount(0);
    await expect(slot(page, '황금가면')).toBeFocused();
  });

  test('히어로 팝업: 줄 = 이름·소개·메카, Enter 로 열림', async ({ page }) => {
    await slot(page, '아카레인저').focus();
    await page.keyboard.press('Enter');
    await opened(page);
    await expect(page.locator('.dp h3')).toHaveText('아카레인저');
    await expect(page.locator('.dp dt')).toHaveText(['이름', '소개', '메카']);
    await expect(page.locator('.dp .who')).toHaveText('카이조 츠요시 (海城剛)');
    await expect(page.locator('.dp .big .nm b')).toHaveText('アカレンジャー');
    await expect.poll(() => page.locator('.dp img.lg').evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    await page.locator('.dp .x').click();
    await closed(page);
  });

  test('Review Focus 5: 여는 중·열린 뒤 탭 전환과 연타는 무시', async ({ page }) => {
    await slot(page, '아오레인저').evaluate((el: HTMLElement) => { el.click(); el.click(); el.click(); });
    await page.waitForTimeout(50);
    // .dim 이 띠를 덮고 있어 실제 클릭은 탭에 닿지 않는다 → 탭의 click 을 직접 불러 sec() 의 막기를 확인
    await mainTab(page, 'VILLAIN').evaluate((el: HTMLElement) => el.click());
    await page.locator('.dim').evaluate((el: HTMLElement) => el.click());                // 여는 중 닫기도 무시
    await expect(mainTab(page, 'HERO')).toHaveClass(/on/);
    await expect(page.locator('.dp.show')).toHaveCount(1);
    await expect(page.locator('.slot.act')).toHaveCount(1);
    await opened(page);
    await expect(page.locator('.dp h3')).toHaveText('아오레인저');
    await mainTab(page, 'VILLAIN').evaluate((el: HTMLElement) => el.click());            // 열린 상태에서도 안 바뀜
    await slot(page, '아카레인저').evaluate((el: HTMLElement) => el.click());            // 다른 카드도 안 열림
    await expect(mainTab(page, 'HERO')).toHaveClass(/on/);
    await expect(page.locator('.slot')).toHaveCount(6);
    await expect(page.locator('.dp h3')).toHaveText('아오레인저');
    await page.keyboard.press('Escape');
    await closed(page);
    await mainTab(page, 'VILLAIN').click();                                              // 닫힌 뒤엔 다시 바뀜
    await expect(mainTab(page, 'VILLAIN')).toHaveClass(/on/);
  });

  test('R15: 열린 동안 뒤 화면은 inert, 팝업은 aria-modal', async ({ page }) => {
    await slot(page, '아카레인저').click();
    await opened(page);
    await expect(page.locator('.dp')).toHaveAttribute('aria-modal', 'true');
    // .bx 안에서 팝업(.dim·.dp)만 빼고 전부 inert
    expect(await page.locator('.bx > *').evaluateAll((els) => els.map((e) => e.matches('.dim, .dp') !== e.hasAttribute('inert')))).not.toContain(false);
    await page.keyboard.press('Tab');                                                    // 초점이 뒤 화면으로 못 나감
    expect(await page.evaluate(() => !!document.activeElement!.closest('[inert]'))).toBe(false);
    await page.keyboard.press('Escape');
    await closed(page);
    await expect(page.locator('[inert]')).toHaveCount(0);
    await expect(slot(page, '아카레인저')).toBeFocused();
    await mainTab(page, 'VILLAIN').click();                                              // 실제 클릭이 다시 닿음
    await expect(mainTab(page, 'VILLAIN')).toHaveClass(/on/);
  });

  test('R15: 여는 중 오류가 나도 잠기지 않는다', async ({ page }) => {
    const logged: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') logged.push(m.text()); });
    await page.evaluate(() => {                                                          // 다음 animate() 한 번만 실패
      const orig = Element.prototype.animate;
      Element.prototype.animate = function () { Element.prototype.animate = orig; throw new Error('boom'); };
    });
    await slot(page, '아카레인저').click();
    await expect.poll(() => logged.join()).toContain('boom');                            // 삼키지 않고 콘솔에 남김
    await expect(page.locator('.dp.show, .slot.act, .dim.on, [inert]')).toHaveCount(0);
    await slot(page, '아오레인저').click();                                              // 다른 카드가 정상으로 열림
    await opened(page);
    await expect(page.locator('.dp h3')).toHaveText('아오레인저');
    await mainTab(page, 'VILLAIN').evaluate((el: HTMLElement) => el.click());            // 열린 동안의 잠금은 그대로
    await expect(mainTab(page, 'HERO')).toHaveClass(/on/);
  });

  test('Review Focus 2: 그림 없는 괴인은 새긴 "?"', async ({ page }) => {
    await mainTab(page, 'VILLAIN').click();
    await subTab(page, '강철군단').click();
    await expect(slot(page, '사이보그Q').locator('.qm')).toBeVisible();
    await expect(slot(page, '사이보그Q').locator('img.fig')).toHaveCount(0);
    await expect(page.locator('img.fig[src=""], img.fig:not([src])')).toHaveCount(0);
  });

  test('카드에 올리면 강조색이 그 캐릭터 색으로', async ({ page }) => {
    const accent = () => page.locator('.bx').evaluate((el: HTMLElement) => el.style.getPropertyValue('--c'));
    await slot(page, '아카레인저').hover();
    expect(await accent()).toBe('#E5352B');
    await page.mouse.move(2, 2);
    expect(await accent()).toBe('');
  });

  test('팝업 카드 3D: 올리면 기울고, 끌면 돌고, 놓으면 정면으로', async ({ page }) => {
    await slot(page, '아카레인저').click();
    await opened(page);
    const c3 = page.locator('.dp .big .c3'), ry = () => c3.evaluate((el: HTMLElement) => parseFloat(el.style.getPropertyValue('--ry')));
    const b = (await page.locator('.dp .big').boundingBox())!;
    await page.mouse.move(b.x + b.width * .75, b.y + b.height * .5);
    expect(await ry()).toBeCloseTo(7, 0);                                                // (0.75 - 0.5) × 28°
    await page.mouse.down();
    await page.mouse.move(b.x + b.width * .75 + 200, b.y + b.height * .5);
    expect(await ry()).toBeCloseTo(7 + 180, 0);                                          // 끈 거리 × 0.9° → 뒷면
    await expect(c3).toHaveClass(/drag/);
    await page.mouse.up();
    expect(await ry()).toBe(0);
    await expect(c3).not.toHaveClass(/drag|live/);
  });

  test('⚙ 키비주얼 스위치', async ({ page }) => {
    await expect(page.locator('.kv')).toHaveCSS('opacity', '0');
    await page.locator('#kvsw').check();
    await expect(page.locator('.kv')).toHaveCSS('opacity', '1');
    await expect(page.locator('.kv')).toHaveCSS('background-image', /gorenger_main\.webp/);
  });
});

test.describe('모바일 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('한 줄 3장, 팝업은 세로(데이터 창이 카드 아래)', async ({ page }) => {
    await go(page, 'gorenger');
    const tops = await page.locator('.slot').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(tops.slice(0, 3)).size).toBe(1);
    expect(tops[3]).toBeGreaterThan(tops[0]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);   // 가로로 안 넘침
    expect((await page.locator('.info p').boundingBox())!.height).toBeLessThanOrEqual(14 * 1.6 * 3 + 1);   // 요약 3줄
    await slot(page, '아카레인저').click();
    await opened(page);
    await expect(page.locator('.dp')).toHaveClass(/vert/);
    const big = (await page.locator('.dp .big').boundingBox())!, data = (await page.locator('.dp .data').boundingBox())!;
    expect(data.y).toBeGreaterThanOrEqual(big.y + big.height - 16);
    expect(data.x).toBeGreaterThanOrEqual(0);
    expect(data.x + data.width).toBeLessThanOrEqual(390);
  });

  test('군단 띠: 고른 칸이 띠 가운데로 밀려 온다', async ({ page }) => {
    await go(page, 'gorenger');
    await mainTab(page, 'VILLAIN').click();
    const band = page.locator('.band.sub');
    expect(await band.evaluate((el) => el.scrollLeft)).toBe(0);
    await subTab(page, '강철군단').evaluate((el: HTMLElement) => el.click());           // 띠 끝에 걸친 칸이라 click 을 직접 부름
    await expect(page.locator('.slot')).toHaveCount(22);
    const off = await band.evaluate((el) => { const t = el.querySelector<HTMLElement>('.tab.on')!.getBoundingClientRect(), b = el.getBoundingClientRect(); return (t.left + t.width / 2) - (b.left + b.width / 2); });
    expect(await band.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(Math.abs(off)).toBeLessThan(2);
  });
});

test.describe('화면 배율 2', () => {
  test.use({ deviceScaleFactor: 2 });

  test('반점 타일은 화면 픽셀 1:1 (512px ÷ 배율)', async ({ page }) => {
    await go(page, 'gorenger');
    await expect(page.locator('.slot .paint').first()).toHaveCSS('background-size', '256px auto');
    expect(await page.locator('.slot .face').first().evaluate((el) => getComputedStyle(el, '::after').backgroundSize)).toBe('256px auto');
  });
});

test.describe('움직임 줄이기', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('팝업 열림이 400ms 안에 끝남', async ({ page }) => {
    await go(page, 'gorenger');
    await slot(page, '아카레인저').click();
    await expect(page.locator('.dp .x')).toBeFocused({ timeout: 400 });
    await expect(page.locator('.dp .data')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.dp.show')).toHaveCount(0, { timeout: 400 });
  });
});

test.describe('티가 (군단 설정·색·그림 없음)', () => {
  test.beforeEach(({ page }) => go(page, 'tiga'));

  test('하위 띠 없음, 빌런 90장, 게이지 VILLAINS', async ({ page }) => {
    await expect(page.locator('.slot')).toHaveCount(5);
    await expect(page.locator('.slot .qm')).toHaveCount(5);
    expect((await page.locator('.info p').boundingBox())!.height).toBeLessThanOrEqual(14 * 1.6 * 3 + 1);   // 559자 요약도 3줄
    expect((await page.locator('.info p').textContent())!.length).toBeGreaterThan(550);
    await expect(page.locator('#kvsw')).toHaveCount(0);                                  // 키비주얼이 없으면 스위치도 없음
    await mainTab(page, 'VILLAIN').click();
    await expect(page.locator('.band.sub')).toHaveCount(0);
    await expect(page.locator('.lead')).toHaveCount(0);
    await expect(page.locator('.slot')).toHaveCount(90);
    expect(await gauge(page)).toMatch(/^VILLAINS 90 IMG \d+%$/);
  });

  test('색 없는 히어로 = 기본 회색, 로고 없는 뒷면 = 돌만', async ({ page }) => {
    await page.locator('.slot').first().click();
    await opened(page);
    expect(await page.locator('.dp').evaluate((el) => getComputedStyle(el).getPropertyValue('--h').trim())).toBe('#8a96a3');
    await expect(page.locator('.dp img.lg')).toHaveCount(0);
    await expect(page.locator('.dp .big .qm')).toBeVisible();
  });

  test('긴 페이지 맨 아래 카드를 눌러도 팝업이 화면 안에 뜬다', async ({ page }) => {
    await mainTab(page, 'VILLAIN').click();
    const last = page.locator('.slot').last();
    await last.scrollIntoViewIfNeeded();
    await last.click();
    await opened(page);
    const b = (await page.locator('.dp .big').boundingBox())!, vh = page.viewportSize()!.height;
    expect(b.y).toBeGreaterThanOrEqual(0);
    expect(b.y + b.height).toBeLessThanOrEqual(vh);
  });
});

test.describe('머리 메뉴', () => {
  for (const [slug, skey] of [['gorenger', 'sentai'], ['tiga', 'ultra']]) test(`링크 4개: ${slug}`, async ({ page }) => {
    await go(page, slug);
    const links = page.locator('.top .nav a');
    await expect(links).toHaveText(['SPOTLIGHT', 'ARCHIVE', 'NEWS', 'UPDATE']);
    expect(await links.evaluateAll((els) => els.map((e) => e.getAttribute('href')))).toEqual(['/', '/DB/' + skey, '/#news', '/#broadcast']);
    await expect(links.first()).toHaveCSS('text-decoration-line', 'none');             // 글자만이던 때와 같은 모양
    expect(await links.first().evaluate((el) => getComputedStyle(el).color === getComputedStyle(el.parentElement!).color)).toBe(true);
  });

  test('NEWS·UPDATE 가 가리키는 자리가 홈에 있다', async ({ request }) => {
    const home = await (await request.get('/')).text();
    for (const id of ['news', 'broadcast']) expect(home.includes(`<section id="${id}">`), id).toBe(true);
  });
});

// 기존 도감은 팝업을 열 때 주소 뒤에 #이름을 붙였다(공유된 옛 링크) → 새 페이지도 그 카드의 상세를 연다
test.describe('주소 뒤 #이름', () => {
  const hash = (page: Page) => decodeURIComponent(new URL(page.url()).hash);
  const inView = async (page: Page) => {
    const b = (await page.locator('.dp .big').boundingBox())!, vh = page.viewportSize()!.height;
    expect(b.y).toBeGreaterThanOrEqual(0);
    expect(b.y + b.height).toBeLessThanOrEqual(vh);
  };

  // 海城剛 = 기존 도감의 영웅 팝업 주소, アカレンジャー = 폼 팝업 주소(새 페이지엔 폼이 없어 그 히어로로)
  for (const h of ['海城剛', 'アカレンジャー']) test(`히어로 #${h} → 아카레인저 상세, 닫으면 주소에서 떼어 낸다`, async ({ page }) => {
    await page.goto(URLS.gorenger + '#' + encodeURIComponent(h));
    await opened(page);
    await expect(page.locator('.dp h3')).toHaveText('아카레인저');
    await expect(page.locator('.slot.act')).toHaveAttribute('aria-label', '아카레인저 상세 보기');
    expect(hash(page)).toBe('#海城剛');                                                 // 기존 도감이 쓰던 이름으로 맞춘다
    await page.keyboard.press('Escape');
    await closed(page);
    expect(page.url().endsWith(URLS.gorenger)).toBe(true);
  });

  test('빌런 #이름: 그 군단 탭으로 가서 연다', async ({ page }) => {
    await page.goto(URLS.gorenger + '#' + encodeURIComponent('砲丸仮面'));
    await opened(page);
    await expect(mainTab(page, 'VILLAIN')).toHaveClass(/on/);
    await expect(subTab(page, '강철군단')).toHaveClass(/on/);
    await expect(page.locator('.slot')).toHaveCount(22);
    await expect(page.locator('.dp h3')).toHaveText('포환가면');
    await inView(page);
  });

  test('티가: jp 가 같은 히어로·빌런은 기존 도감처럼 갈린다, 긴 목록 아래쪽 카드도 화면 안에', async ({ page }) => {
    await page.goto(URLS.tiga + '#' + encodeURIComponent('カミーラ'));
    await opened(page);
    await expect(page.locator('.dp .who')).toHaveText('카밀라 (カミーラ)');              // 히어로 칸의 카밀라
    await expect(page.locator('.slot').nth(2)).toHaveClass(/act/);                       // 이름이 같은 '어둠의 거인' 셋 중 그 카드
    await page.goto('about:blank');                                                      // #만 다른 주소는 다시 안 받는다 → 한 번 나갔다 온다
    await page.goto(URLS.tiga + '#' + encodeURIComponent('카밀라'));
    await opened(page);
    await expect(mainTab(page, 'VILLAIN')).toHaveClass(/on/);
    await expect(page.locator('.dp h3')).toHaveText('카밀라');
    await expect(page.locator('.dp dt')).toHaveText(['소개', '분류']);
    await expect(page.locator('.slot').nth(86)).toHaveClass(/act/);
    await inView(page);
    expect(hash(page)).toBe('#카밀라');
  });

  for (const h of [encodeURIComponent('없는 이름'), encodeURIComponent('マルチタイプ'), '%E0%A4%A', '']) test(`모르는 이름·깨진 주소(#${h})는 아무것도 안 연다`, async ({ page }) => {
    await page.goto(URLS.gorenger + '#' + h);
    await expect(page.locator('.slot')).toHaveCount(6);
    await page.waitForTimeout(300);
    await expect(page.locator('.dp.show, .slot.act, .dim.on, [inert]')).toHaveCount(0);
    await expect(mainTab(page, 'HERO')).toHaveClass(/on/);
    expect(new URL(page.url()).hash).toBe(h ? '#' + h : '');                             // 주소도 그대로
  });                                                                                    // 스크립트 오류는 afterEach 가 본다

  test('카드를 눌러 열면 주소에 #이름, 닫으면 떼고, 기록은 안 쌓인다', async ({ page }) => {
    await go(page, 'gorenger');
    const len = await page.evaluate(() => history.length);
    await mainTab(page, 'VILLAIN').click();
    await slot(page, '황금가면').click();
    await opened(page);
    expect(hash(page)).toBe('#黄金仮面');
    await page.keyboard.press('Escape');
    await closed(page);
    expect(page.url().endsWith(URLS.gorenger)).toBe(true);
    expect(await page.evaluate(() => history.length)).toBe(len);
    await page.reload();                                                                 // 닫은 뒤 새로고침: 다시 안 열린다
    await expect(page.locator('.slot').first()).toBeVisible();
    await page.waitForTimeout(300);
    await closed(page);
  });

  test.describe('모바일', () => {
    test.use({ viewport: { width: 390, height: 844 } });
    test('#이름으로 열어도 카드 폭이 맞고 팝업은 세로', async ({ page }) => {
      await page.goto(URLS.gorenger + '#' + encodeURIComponent('海城剛'));
      await opened(page);
      await expect(page.locator('.dp')).toHaveClass(/vert/);
      const tops = await page.locator('.slot').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
      expect(new Set(tops.slice(0, 3)).size).toBe(1);                                    // 한 줄 3장
      expect(tops[3]).toBeGreaterThan(tops[0]);
    });
  });
});

test.describe('serve-dist 주소 규칙 (R3) · 번들 (R11)', () => {
  test('실제 파일 먼저, 그다음 리라이트. 대소문자 구분', async ({ request }) => {
    const stone = await request.get('/img/stone.webp');
    expect(stone.headers()['content-type']).toBe('image/webp');
    const search = await (await request.get('/DB/search/')).text();
    for (const p of ['/IMG', '/IMG/stone.webp', '/IMG/a/b']) expect(await (await request.get(p)).text(), p).toBe(search);
    const db = await (await request.get('/DB/')).text();
    expect(db).toContain('const DATA = ');
    expect(await (await request.get('/DB/sentai')).text()).toBe(db);
    expect((await request.get('/dex-editor')).ok()).toBe(true);                          // cleanUrls
    expect((await request.get('/nope')).status()).toBe(404);
    expect((await request.get('/../package.json')).status()).toBe(404);
  });

  test('작품 주소는 찍어 둔 페이지(끝 / 있든 없든), 틀은 공개되지 않는다', async ({ request }) => {
    const html = await (await request.get('/DB/sentai/gorenger/')).text();
    expect(html).toContain('<title>비밀전대 고레인저 — 特撮DEX</title>');
    expect(html.includes('const DATA = ')).toBe(false);                                  // 기존 도감 화면이 아님
    expect(await (await request.get('/DB/sentai/gorenger')).text()).toBe(html);
    expect((await request.get('/work.html')).status()).toBe(404);
    expect((await request.get('/work')).status()).toBe(404);
  });

  test('R15: 배포 번들에 데이터 원본이 없고 ?dev 는 무시된다', async ({ page, request }) => {
    const html = await (await request.get('/DB/sentai/gorenger/')).text();
    const src = html.match(/<script type="module"[^>]* src="([^"]+)"/)![1];
    const js = await (await request.get(src)).text();
    expect(js).not.toContain('黄金仮面');
    expect(js).not.toContain('아카레인저');
    await page.goto('/DB/sentai/gorenger/?dev=tiga');
    await expect(page.locator('.info h4')).toHaveText('비밀전대 고레인저');
    await expect(page).toHaveTitle('비밀전대 고레인저 — 特撮DEX');
  });
});

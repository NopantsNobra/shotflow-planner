import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(2200);
    const click = (s) => page.getByText(s, { exact: true }).first().click();
    const snap = async (n) => {
      await page.waitForTimeout(320);
      await page.screenshot({ path: `artifacts/${n}${width}.png` });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    await page.goto(pathToFileURL(path.resolve('Stillmark.html')).href);
    await page.waitForTimeout(800);
    assert(await page.locator('#idea').isVisible(), '首页应直接记灵感');
    await snap('home');
    await page.fill('#idea', '玻璃外的雨');
    await page.press('#idea', 'Enter');
    await page.waitForTimeout(500);
    await page.reload();
    await page.getByText('玻璃外的雨', { exact: true }).first().waitFor();
    await click('项目管理');
    await page.locator('#boardSearch').waitFor();
    await click('创作首页');
    await page.locator('#studioFiles').setInputFiles('icon-512.png');
    await page.locator('.pick img').first().waitFor();
    await click('玻璃外的雨');
    await page.locator('.pick').first().click();
    await snap('picked');
    await click('组成随拍');
    await page.fill('#seriesName', '雨夜');
    await click('创建随拍');
    await page.locator('#frame').waitFor();
    assert((await page.locator('#frame').boundingBox()).y < 500);
    await page.fill('#frame', '窗边的影子');
    await page.press('#frame', 'Enter');
    await page.getByText('窗边的影子', { exact: true }).waitFor();
    await snap('series');
    assert(
      await page.evaluate(
        () =>
          cur().shots.length === 3 && !cur().shootDate && !cur().schedule.length && cur().shots.every((s) => !s.date)
      )
    );
    await click('开始拍摄');
    await page.locator('.fieldview').waitFor();
    await snap('field');
    await click('已拍，下一镜');
    await click('稍后补拍');
    await click('跳过');
    await click('只拍待补');
    await click('已拍，下一镜');
    await click('返回分镜');
    await page.reload();
    await click('雨夜');
    assert(await page.evaluate(() => cur().shots.filter((s) => s.done).length === 2 && cur().schedule.length === 0));
    await click('安排拍摄日');
    await page.fill('#planDate', '2027-05-01');
    await click('确认排程');
    await page.locator('#s_name').waitFor();
    assert(
      await page.evaluate(
        () =>
          cur().shootDate === '2027-05-01' &&
          cur().shots.every((s) => s.date === cur().shootDate) &&
          cur().schedule.length >= 2
      )
    );
    await page.reload();
    await click('项目管理');
    await click('新建策划案');
    await page.fill('#nameInput', '街拍');
    await page.selectOption('#newWorkspace', 'casual');
    await click('创建');
    await page.locator('#frame').waitFor();
    await page.fill('#frame', '路口');
    await page.press('#frame', 'Enter');
    await click('路口');
    await page.fill('dialog input[maxlength]', '路口等灯');
    await click('保存');
    await click('开始拍摄');
    await click('跳过');
    await click('撤销');
    await click('已拍，下一镜');
    await click('返回分镜');
    await click('‹ 创作首页');
    await click('项目管理');
    await page.locator('.pcard').filter({ hasText: '街拍' }).first().click();
    await page.locator('#frame').waitFor();
    assert(await page.evaluate(() => cur().shots[0].done && cur().shots[0].name === '路口等灯' && !cur().shootDate));
    if (width === 390) {
      const temp = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
      await temp.goto(pathToFileURL(path.resolve('Stillmark.html')).href);
      temp.setDefaultTimeout(3500);
      await temp.getByText('试拍这组').tap();
      await temp.getByText('开始拍摄').tap();
      await temp.locator('.fieldview img[src]').evaluate((i) => i.decode());
      await temp.screenshot({ path: 'artifacts/night.png' });
      await temp.getByText('已拍，下一镜').tap();
      await temp.reload();
      await temp.getByText('夜色', { exact: true }).tap();
      await temp.getByText('开始拍摄').tap();
      await temp.getByText('等一个人走进光里', { exact: true }).last().waitFor();
      assert(await temp.evaluate(() => cur().shots[0].done && !cur().shots[1].done));
      await temp.close();
    }
    assert.deepEqual(errors, []);
    console.log(width, 'OK');
    await page.close();
  }
} finally {
  await browser.close();
}

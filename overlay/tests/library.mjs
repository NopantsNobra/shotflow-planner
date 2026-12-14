import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  for (const width of [390, 1366]) {
    const errors = [];
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    page.setDefaultTimeout(3200);
    page.on('pageerror', (e) => errors.push(e.message));
    const click = (s) => page.getByText(s, { exact: true }).first().click();
    const file = (s) => pathToFileURL(path.resolve(s)).href;
    const shot = async (n) => {
      await page.waitForTimeout(250);
      await page.screenshot({ path: `artifacts/${n}${width}.png` });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    const save = async () => {
      const download = page.waitForEvent('download');
      await click('导出备份');
      const backup = await download;
      await backup.saveAs('artifacts/data.json');
    };
    if (process.env.V1) {
      await page.goto(file(process.env.V1));
      await page.fill('#idea', '旧版画面');
      await page.press('#idea', 'Enter');
      await page.getByText('旧版画面').waitFor();
      await page.evaluate(() => flushPersist());
      const backup = page.waitForEvent('download');
      await page.evaluate(() => exportJSON());
      await (await backup).saveAs('artifacts/v1.json');
    }
    await page.goto(file('shotflow.html'));
    await page.locator('#idea').waitFor();
    const restore = async (name) => {
      await page.setInputFiles('#libraryRestore', name);
      await page.locator('#confirmOk').click();
      await page.locator('#toast').filter({ hasText: '已恢复备份' }).waitFor();
      await page.waitForFunction(() => !persistClearing);
      await page.locator('#idea').waitFor();
    };
    if (process.env.V1) {
      await restore('artifacts/v1.json');
      await page.getByText('旧版画面').waitFor();
    }
    await page.fill('#idea', '逆光剪影');
    await page.press('#idea', 'Enter');
    await page.locator('#stored').filter({ hasText: '已保存' }).waitFor();
    await page.getByText('逆光剪影', { exact: true }).waitFor();
    await save();
    await restore('artifacts/data.json');
    await page.getByText('逆光剪影', { exact: true }).waitFor();
    await page.fill('#idea', '路灯 #夜景 #街头');
    await page.setInputFiles('#studioFiles', 'icon-512.png');
    await page.getByText('路灯', { exact: true }).waitFor();
    await page.getByText('路灯', { exact: true }).click();
    await click('逆光剪影');
    await click('打标签');
    await page.fill('#batchTags', '光影，街头');
    await click('应用标签');
    await save();
    await restore('artifacts/data.json');
    await page.selectOption('#category', { label: '光影' });
    assert.equal(await page.locator('.pick:visible').count(), 2);
    await page.fill('#findIdea', '夜景');
    assert.equal(await page.locator('.pick:visible').count(), 1);
    await page.locator('.pick:visible img[src]').evaluate((i) => i.decode());
    await page.fill('#findIdea', '');
    await page.selectOption('#category', '');
    await shot('library');
    await click('＋ 新建随拍');
    await page.fill('#seriesName', '夜游');
    await click('创建随拍');
    await click('从灵感簿选');
    await click('路灯');
    await click('加入项目');
    await page.locator('#pickProject').waitFor();
    await click('确认加入');
    await page.locator('#frame').waitFor();
    assert(await page.evaluate(() => cur().shots.length === 1 && !cur().shootDate && !cur().schedule.length));
    await click('安排拍摄日');
    await page.fill('#planDate', '2027-08-17');
    await click('确认排程');
    await page.locator('#s_name').waitFor();
    await click('从灵感簿选');
    await click('路灯');
    await click('加入项目');
    await page.selectOption('#sendMode', 'mood');
    await click('确认加入');
    await page.waitForFunction(() => view.mode === 'project' && view.tab === 'mood');
    assert(
      await page.evaluate(
        () => cur().mood.length === 1 && cur().mood[0].tags.includes('夜景') && cur().shots.length === 1
      )
    );
    await click('从灵感簿选');
    await click('逆光剪影');
    await click('加入项目');
    await page.selectOption('#sendMode', 'shots');
    await shot('send');
    await click('确认加入');
    await page.locator('#s_name').waitFor();
    assert(
      await page.evaluate(
        () => cur().shots.length === 2 && cur().shots[1].date === '2027-08-17' && studioBox().shots.length >= 2
      )
    );
    await page.reload();
    await click('夜游');
    await page.locator('#s_name').waitFor();
    assert(await page.evaluate(() => cur().shots.length === 2 && cur().mood.length === 1));
    assert.deepEqual(errors, []);
    console.log(width, 'PASS');
    await page.close();
  }
} finally {
  await browser.close();
}

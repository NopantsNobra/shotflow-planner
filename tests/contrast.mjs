import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  for (const width of [390, 1366]) {
    const q = await b.newPage({ viewport: { width, height: 844 } });
    q.setDefaultTimeout(3300);
    const errors = [];
    q.on('pageerror', (e) => errors.push(e.message));
    await q.goto(pathToFileURL(path.resolve('Stillmark.html')).href);
    const click = (s) => q.getByText(s, { exact: true }).filter({ visible: true }).last().click();
    await click('试拍这组');
    await click('成片对照');
    await q.setInputFiles('#takePhoto', 'icon-512.png');
    await q.fill('#takeNote', '倒影保留多一点');
    await click('保存对照');
    await q.locator('dialog[open]').waitFor({ state: 'hidden' });
    await click('‹ 创作首页');
    const down = q.waitForEvent('download');
    await click('导出备份');
    await (await down).saveAs('artifacts/check.json');
    await q.setInputFiles('#libraryRestore', 'artifacts/check.json');
    await q.click('#confirmOk');
    await q.locator('#toast').filter({ hasText: '已恢复备份' }).waitFor();
    await q.reload();
    await click('夜色');
    await click('成片对照');
    await q
      .locator('.compare img[src]')
      .nth(1)
      .evaluate((i) => i.decode());
    assert.equal(await q.inputValue('#takeNote'), '倒影保留多一点');
    await click('关闭');
    await click('安排拍摄日');
    await q.fill('#planDate', '2027-03-10');
    await click('确认排程');
    await q.locator('#s_name').waitFor();
    await click('成片对照');
    await q
      .locator('.compare img[src]')
      .nth(1)
      .evaluate((i) => i.decode());
    assert(
      await q.evaluate(() => cur().shots[0].refIds.length === 1 && !cur().shots[0].done && cur().refs.length === 1)
    );
    assert.deepEqual(errors, []);
    console.log(width, 'ok');
    await q.close();
  }
} finally {
  await b.close();
}

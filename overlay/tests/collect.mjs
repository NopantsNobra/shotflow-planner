import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  for (const width of [390, 1366]) {
    const p = await b.newPage({ viewport: { width, height: 844 } }),
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(3800);
    const click = (s) => p.getByText(s, { exact: true }).filter({ visible: true }).last().click();
    const snap = async (name) => {
      await p.waitForTimeout(240);
      await p.screenshot({ path: `artifacts/${name}${width}.png` });
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    await p.goto(pathToFileURL(path.resolve('shotflow.html')).href);
    await p.fill('#idea', '原想法 #雨天');
    await p.press('#idea', 'Enter');
    await p.getByText('原想法', { exact: true }).waitFor();
    const preview = async (files) => {
      await click('导入');
      await p.setInputFiles('#gatherFiles', files);
      await p.locator('#gatherResult').waitFor();
    };
    const commit = async () => {
      await click('追加到灵感簿');
      await p.locator('dialog[open]').waitFor({ state: 'hidden' });
    };
    const count = () => p.evaluate(() => studioBox().shots.length);
    const fixtures = [
      'examples/agent-shot-with-image-v1.stillmark.zip',
      'examples/agent-project-v1.stillmark.zip',
      'tests/fixtures/legacy-agent-shot-v5.json',
      'tests/fixtures/legacy-agent-project-v5.json'
    ];
    await preview(fixtures);
    console.log(await p.locator('#gatherResult').innerText());
    assert.equal(await p.locator('[role=alert]').count(), 0);
    await snap('review');
    await click('取消');
    assert.equal(await count(), 1);
    await preview(fixtures);
    await commit();
    await p.reload();
    await p.getByText('原想法', { exact: true }).waitFor();
    const n = await count();
    assert(n >= 4);
    await p
      .locator('.pick img[src]')
      .first()
      .evaluate((i) => i.decode());
    await preview(fixtures);
    assert(await p.locator('#gatherCommit').isDisabled());
    await click('取消');
    assert.equal(await count(), n);
    const files = [
      { name: '备忘录.md', mimeType: 'text/markdown', buffer: Buffer.from('- 玻璃倒影 #雨天\n- 伞下的光 #雨天') },
      { name: '错误.json', mimeType: 'application/json', buffer: Buffer.from('{') }
    ];
    await preview(files);
    assert((await p.locator('#gatherResult').innerText()).includes('错误.json'));
    await commit();
    assert.equal(await count(), n + 2);
    await click('翻翻灵感');
    await snap('rediscover');
    await click('用这组随拍');
    await click('创建随拍');
    await p.locator('#frame').waitFor();
    assert(await p.evaluate(() => cur().shots.length > 0 && !cur().shootDate));
    assert.deepEqual(errors, []);
    console.log(width, 'PASS', n);
  }
} finally {
  await b.close();
}

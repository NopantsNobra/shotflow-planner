import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const b = await chromium.launch({ channel: 'msedge' });
try {
  for (const width of [390, 1366]) {
    const p = await b.newPage({ viewport: { width, height: 844 } });
    p.setDefaultTimeout(3200);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve('Stillmark.html')).href);
    const click = (s) => p.getByText(s, { exact: true }).filter({ visible: true }).last().click();
    const load = async (f) => {
      await click('导入');
      await p.setInputFiles('#exchangeFile', f);
      await p.locator('#exchangePreview').waitFor();
    };
    await load('kit/project.json');
    await click('追加项目');
    await p.locator('#s_name').waitFor();
    assert(
      await p.evaluate(
        () =>
          cur().shots.length === 2 &&
          cur().shots[0].sceneId === cur().scenes[0].id &&
          cur().shots[0].duration === 15 &&
          !cur().shootDate &&
          cur().items.length === 1
      )
    );
    await p.reload();
    await load('kit/ideas.json');
    await click('追加灵感');
    await p.locator('.pick').first().waitFor();
    await p.reload();
    await p.locator('.pick').first().waitFor();
    assert(await p.evaluate(() => studioBox().shots.length === 2 && loadP().some((x) => x.name === '黄昏渡口')));
    console.log(width, 'ok');
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await b.close();
}

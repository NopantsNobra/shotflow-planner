import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const b = await chromium.launch({ channel: 'msedge' });
try {
  const p = await b.newPage();
  p.setDefaultTimeout(4500);
  const go = (s) => p.goto(pathToFileURL(path.resolve(s)).href);
  const click = (s) => p.getByText(s, { exact: true }).filter({ visible: true }).last().click();
  await go('artifacts/original.html');
  await p.locator('#boardSearch').waitFor();
  await p.evaluate(() => {
    openFavorites();
    toggleAllAssets();
  });
  const down = p.waitForEvent('download');
  await p.evaluate(() => exportSelectedAssets());
  await (await down).saveAs('artifacts/favorites.json');
  await go('shotflow.html');
  await p.locator('#idea').waitFor();
  await click('导入');
  await p.setInputFiles('#gatherFiles', ['artifacts/favorites.json', 'artifacts/two.json']);
  await p.locator('#gatherResult').waitFor();
  console.log((await p.locator('#gatherResult').innerText()).slice(0, 360));
  assert.equal(await p.locator('dialog [role=alert]').count(), 0);
  await click('追加到灵感簿');
  await p.locator('.pick').first().waitFor();
  await p.reload();
  await p.locator('.pick').first().waitFor();
  await p
    .locator('.pick img[src]')
    .first()
    .evaluate((i) => i.decode());
  assert(
    await p.evaluate(
      () =>
        studioBox().shots.some((s) => s.name === '路灯') &&
        studioBox().shots.some((s) => s.name !== '路灯' && s.name !== '逆光剪影' && s.name !== '旧版画面')
    )
  );
  console.log('old + Studio 02 ok');
} finally {
  await b.close();
}

import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const b = await chromium.launch({ channel: 'msedge' });
try {
  const p = await b.newPage();
  p.setDefaultTimeout(4000);
  p.on('pageerror', (e) => console.log(e.message));
  const go = (s) => p.goto(pathToFileURL(path.resolve(s)).href);
  await go('kit/Pack.html');
  await p.setInputFiles('#src', 'kit/pack.json');
  await p.click('#check');
  await p.waitForFunction(() => !document.querySelector('#check').disabled);
  assert.match(await p.innerText('#statusText'), /找不到图片/);
  await p.setInputFiles('#photos', 'kit/pier.jpg');
  await p.click('#check');
  await p.waitForFunction(() => !document.querySelector('#check').disabled);
  console.log(await p.innerText('#statusText'));
  const down = p.waitForEvent('download');
  await p.click('#save');
  await (await down).saveAs('artifacts/example.zip');
  await go('Stillmark.html');
  await p.click('#openGather');
  await p.setInputFiles('#exchangeFile', 'artifacts/example.zip');
  await p.click('#exchangePreview button');
  await p.waitForSelector('#s_name');
  await p.reload();
  await p.locator('.stproject img[src]').evaluate((i) => i.decode());
  await p.click('#openGather');
  for (const invalid of [
    { format: 'stillmark/1', project: { name: 'p', shots: [{ name: 's', scene: 'none' }] } },
    { format: 'stillmark/1', ideas: [{ title: 'x' }] },
    { format: 'stillmark/1', project: { name: 'p', shots: [{ name: 's' }], date: '2026-02-30' } }
  ]) {
    await p.setInputFiles('#exchangeFile', {
      name: 'x.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(invalid))
    });
    await p.waitForFunction(() => document.querySelector('#exchangeSlot').innerText.startsWith('未导入'));
    console.log(await p.innerText('#exchangeSlot'));
  }
  assert(await p.evaluate(() => loadP().filter((x) => !x.demo).length === 1));
} finally {
  await b.close();
}

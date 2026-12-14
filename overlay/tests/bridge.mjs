import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(4200);
  const go = (x) => p.goto(pathToFileURL(path.resolve(x)).href);
  const hit = (s) => p.getByText(s, { exact: true }).filter({ visible: true }).first().click();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await go(process.env.ORIGINAL || 'artifacts/original.html');
  await hit('新建策划案');
  await p.fill('#nameInput', '约拍');
  await hit('创建');
  await p.fill('#s_name', '原分镜');
  await p.press('#s_name', 'Enter');
  await p.getByText('原分镜', { exact: true }).waitFor();
  const download = p.waitForEvent('download');
  await hit('导出此案');
  await (await download).saveAs('artifacts/original.json');
  await go('shotflow.html');
  await p.fill('#idea', '慢门 #人像');
  await p.press('#idea', 'Enter');
  await p.getByText('慢门', { exact: true }).waitFor();
  await p.setInputFiles('#libraryRestore', 'artifacts/original.json');
  await p.locator('#confirmOk').click();
  await p.locator('#boardSearch').waitFor();
  await hit('创作首页');
  await hit('慢门');
  await hit('加入项目');
  await p.selectOption('#sendMode', 'mood');
  await hit('确认加入');
  await p.waitForFunction(() => view.tab === 'mood');
  assert(
    await p.evaluate(
      () => cur().shots[0].name === '原分镜' && cur().mood[0].content === '慢门' && studioBox().shots.length === 1
    )
  );
  await p.reload();
  await hit('继续创作 ›');
  await p.locator('.stproject').first().click();
  await p.locator('#s_name').waitFor();
  assert.deepEqual(errors, []);
  console.log('original project -> mood + inbox preserved OK');
} finally {
  await browser.close();
}

import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  for (const width of [390, 1366]) {
    const p = await b.newPage({ viewport: { width, height: 844 } });
    p.setDefaultTimeout(3200);
    const err = [];
    p.on('pageerror', (e) => err.push(e.message));
    await p.context().setOffline(true);
    const hit = (s) => p.getByText(s, { exact: true }).filter({ visible: true }).last().click();
    const snap = async (n) => {
      await p.waitForTimeout(220);
      await p.screenshot({ path: `artifacts/${n}-${width}.png` });
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    const download = async (s, file) => {
      const dl = p.waitForEvent('download');
      await hit(s);
      await (await dl).saveAs('artifacts/' + file);
    };
    const load = async (file) => {
      await hit('导入');
      await p.setInputFiles('#exchangeFile', file);
      await p.locator('#exchangePreview').waitFor();
    };
    await p.goto(pathToFileURL(path.resolve('Stillmark.html')).href);
    await p.locator('#idea').waitFor();
    for (const name of ['窗上的雾气 #清晨', '渡口 #薄雾', '别发出去']) {
      await p.fill('#idea', name);
      await p.press('#idea', 'Enter');
      await p.getByText(name.split(' ')[0], { exact: true }).waitFor();
    }
    await hit('窗上的雾气');
    await hit('渡口');
    await hit('导出所选');
    const text = await p.locator('#outText').inputValue();
    assert.deepEqual(JSON.parse(text), { format: 'stillmark/1', ideas: [{ name: '窗上的雾气' }, { name: '渡口' }] });
    await p.check('#outDetails');
    await snap('ideas');
    await download('下载 JSON', 'selection.json');
    const doc = JSON.parse(fs.readFileSync('artifacts/selection.json', 'utf8'));
    assert.deepEqual(doc.ideas[1].tags, ['薄雾']);
    assert(!JSON.stringify(doc).includes('别发出去'));
    await hit('关闭');
    await load('artifacts/selection.json');
    await hit('追加灵感');
    await p.waitForFunction(() => studioBox()?.shots.length === 5);
    await load('kit/example.zip');
    await hit('追加项目');
    await p.waitForSelector('#s_name');
    await p.evaluate(() => {
      const a = cur();
      a.client = 'SECRET';
      a.studioTakes = { [a.shots[0].id]: { note: 'PRIVATE' } };
      a.shots[0].note = 'DETAIL';
      a.shots[1].name = 'EXCLUDED';
    });
    await hit('导出所选');
    assert(await p.isDisabled('#outSave'));
    await p.locator('.outRows input').first().check();
    const before = await p.inputValue('#outText');
    assert(!/SECRET|PRIVATE|EXCLUDED|DETAIL|images|黄昏/.test(before));
    await p.check('#outDetails');
    await p.check('#outMedia');
    await p
      .locator('#outPics img')
      .first()
      .evaluate((i) => i.decode());
    await snap('shots');
    await download('下载 ZIP', 'sent.zip');
    await hit('关闭');
    await p.reload();
    await load('artifacts/sent.zip');
    assert(!(await p.locator('#exchangePreview').innerText()).includes('SECRET'));
    await hit('追加项目');
    await p.waitForSelector('#s_name');
    assert(
      await p.evaluate(() => {
        const a = cur();
        return (
          a.shots.length === 1 &&
          a.shots[0].note === 'DETAIL' &&
          a.shots[0].sceneId === a.scenes[0].id &&
          a.refs.length === 1 &&
          !a.client &&
          !a.studioTakes
        );
      })
    );
    await hit('成片对照');
    await p.setInputFiles('#takePhoto', 'icon-512.png');
    await p.fill('#takeNote', 'PRIVATE REVIEW');
    await hit('保存对照');
    await p.locator('dialog[open]').waitFor({ state: 'hidden' });
    await hit('成片对照');
    await hit('准备复盘');
    assert(!(await p.isChecked('#outMedia')));
    assert(!(await p.inputValue('#outText')).includes('PRIVATE'));
    await p.check('#outMedia');
    await p
      .locator('#outPics img')
      .nth(1)
      .evaluate((i) => i.decode());
    await download('下载 ZIP', 'review.zip');
    await p.locator('#outClose').click();
    await hit('关闭');
    await p.reload();
    await load('artifacts/review.zip');
    assert.equal(await p.locator('#exchangePreview li').count(), 2);
    assert(!(await p.locator('#exchangePreview').innerText()).includes('PRIVATE'));
    await hit('取消');
    assert.deepEqual(err, []);
    console.log(width, 'PASS');
    await p.close();
  }
} finally {
  await b.close();
}

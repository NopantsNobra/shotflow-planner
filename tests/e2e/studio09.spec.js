import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
const hit = (p, name) => p.getByRole('button', { name, exact: true }).click();
async function setup(p, names) {
  await p.goto('/Stillmark.html');
  await p.click('#manage');
  for (const name of names) {
    await hit(p, '新建策划案');
    await p.fill('#nameInput', name);
    await p.press('#nameInput', 'Enter');
    await p.waitForSelector('#s_name');
    await p.click('.crumb');
  }
}
for (const full of [true, false])
  test('多项目回导 ' + (full ? '保留原文' : '脱敏'), async ({ page, browser }) => {
    const names = ['海风', '山间'];
    await setup(page, names);
    await hit(page, '打包项目');
    for (const n of names) await hit(page, '选择项目 ' + n);
    if (full) await page.check('#packOriginal');
    const wait = page.waitForEvent('download');
    await hit(page, '导出所选项目');
    const file = test.info().outputPath('renamed.zip');
    await (await wait).saveAs(file);
    const fresh = await browser.newPage();
    try {
      await fresh.goto(page.url());
      await fresh.click('#manage');
      await hit(fresh, '导入交换包');
      await fresh.setInputFiles('#exchangeFile', file);
      await expect(fresh.locator('#confirmDesc')).toContainText('新增 2 个策划案');
      await fresh.click('#confirmOk');
      await expect(fresh.locator('#packResultModal')).toHaveClass(/show/);
      await fresh.reload();
      await fresh.click('#manage');
      expect(
        await fresh.evaluate(() =>
          loadP()
            .filter((p) => !p.demo && p.id !== STUDIO_BOX)
            .map((p) => p.name)
            .sort()
        )
      ).toEqual(names.sort().map((n) => (full ? n : '未命名策划案（已脱敏）') + '（导入）'));
    } finally {
      await fresh.close();
    }
  });
test('灵感挑选只回原项目，取消保留草稿', async ({ page: p }) => {
  await p.goto('/Stillmark.html');
  await p.fill('#idea', '清晨的海');
  await p.press('#idea', 'Enter');
  await p.waitForSelector('.pick');
  await p.evaluate(() => flushPersist());
  await setup(p, ['远行']);
  await p.locator('.pcard').filter({ hasText: '远行' }).click();
  await p.fill('#s_name', '未写完');
  await hit(p, '从灵感簿选');
  await expect(p.locator('#resumeStudio')).toHaveCount(0);
  await p.keyboard.press('Escape');
  await expect(p.locator('#s_name')).toHaveValue('未写完');
  await hit(p, '从灵感簿选');
  await p.click('.ideaPicker .pick');
  await p.click('.ideaPicker .btn-primary');
  await expect(p.locator('#shotList')).toContainText('清晨的海');
  await expect(p.locator('#s_name')).toHaveValue('未写完');
});
test('封面切换、长标题、导出重开和小屏', async ({ page: p }) => {
  const name = '风与海的记忆'.repeat(15);
  await setup(p, ['海岸']);
  await p.locator('.pcard').filter({ hasText: '海岸' }).click();
  await p.evaluate(
    (name) =>
      updateCur((p) => {
        p.name = name;
      }),
    name
  );
  await hit(p, '客户提案');
  for (const style of ['cinema', 'index', 'folio']) {
    await p.selectOption('#coverStyle', style);
    await expect(p.locator('.cv-sheet')).toHaveAttribute('data-style', style);
    const wait = p.waitForEvent('download');
    await p.click('#docExportBtn');
    const file = test.info().outputPath(style + '.html');
    await (await wait).saveAs(file);
    const q = await p.context().newPage();
    await q.setViewportSize({ width: 390, height: 844 });
    await q.goto(pathToFileURL(file).href);
    await expect(q.locator('.cv-sheet')).toHaveAttribute('data-style', style);
    await expect(q.locator('.cv-title')).toHaveText(name);
    expect(
      await q.evaluate(() =>
        [...document.querySelectorAll('[data-cv-fit]')].every(
          (el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1
        )
      )
    ).toBe(true);
    await q.close();
  }
});

test('封面只用手选的情绪板图片，简报保持纯文字', async ({ page: p }) => {
  await setup(p, ['海岸']);
  await p.locator('.pcard').filter({ hasText: '海岸' }).click();
  await p.evaluate(() => {
    imgCache.fixture = document.createElement('canvas').toDataURL();
    cur().mood.push({ id: 'one', type: 'image', content: 'fixture' });
  });
  await hit(p, '客户提案');
  await expect(p.locator('.cv-art img')).toHaveCount(0);
  await p.selectOption('#coverImage', { label: '情绪板图片 1' });
  await expect(p.locator('.cv-art img')).toBeVisible();
  await p.selectOption('#coverStyle', 'index');
  await expect(p.locator('.cv-art img')).toHaveCount(0);
  await expect(p.locator('#coverImage')).toBeHidden();
});

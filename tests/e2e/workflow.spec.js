import { test, expect } from '@playwright/test';
const sample = { format: 'stillmark/1', project: { name: '桥边练习', shots: [{ name: '远景' }, { name: '近景' }] } };
async function preview(page, data) {
  await page.goto('/Stillmark.html');
  await page.getByText('导入', { exact: true }).first().click();
  await page.setInputFiles('#exchangeFile', {
    name: 'sample.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(data))
  });
  await expect(page.locator('#exchangePreview')).toBeVisible();
}
async function commit(page) {
  await page.locator('#exchangePreview button').click();
  await expect(page.locator('#p_shootdate')).toBeVisible();
}
test('未定日先收下，首次选日排好，不产生假冲突', async ({ page }) => {
  await preview(page, sample);
  await commit(page);
  await expect(page.locator('#shotList .tag.red')).toHaveCount(0);
  await page.fill('#p_shootdate', '2027-06-06');
  await page.locator('#p_shootdate').blur();
  await expect
    .poll(() => page.evaluate(() => cur().shots.filter((s) => s.date === '2027-06-06' && s.slot).length))
    .toBe(2);
  await expect(page.locator('#p_timezone')).toHaveCount(0);
  await page.selectOption('#cityPick', '南京');
  await expect(page.locator('#cityPick')).toHaveValue('南京');
});
test('导入时可选首日；跨天已有安排保持原日期', async ({ page }) => {
  await preview(page, sample);
  await page.fill('#exchangeDate', '2027-06-06');
  await commit(page);
  expect(await page.evaluate(() => new Set(cur().shots.map((s) => s.slot)).size)).toBe(2);
  await preview(page, {
    format: 'stillmark/1',
    project: { ...sample.project, date: '2027-06-06', shots: [{ name: '一' }, { name: '二', date: '2027-06-07' }] }
  });
  await commit(page);
  expect(await page.evaluate(() => cur().shots.map((s) => s.slot && s.date))).toEqual(['2027-06-06', '2027-06-07']);
});
test('项目拖动改阶段，刷新保留，也能用选择器移动', async ({ page }) => {
  await preview(page, sample);
  await commit(page);
  await page.reload();
  await page.click('#manage');
  const card = page.locator('.pcard').filter({ hasText: '桥边练习' });
  const col = page.locator('.bcol').filter({ has: page.getByRole('heading', { name: '策划中' }) });
  await card.dragTo(col.locator('.bcol-head'));
  await expect(col).toContainText('桥边练习');
  await page.reload();
  await page.click('#manage');
  await expect(col).toContainText('桥边练习');
  await card.locator('select').selectOption('待拍摄');
  await expect(page.locator('.bcol[data-stage=待拍摄]')).toContainText('桥边练习');
});
test('唯一根清单可以改名，多个清单和嵌套文件拒绝', async ({ page }) => {
  await page.goto('/Stillmark.html');
  const outcomes = await page.evaluate(async (data) => {
    async function read(names) {
      const writer = new zip.ZipWriter(new zip.BlobWriter('application/zip'), {
        useWebWorkers: false,
        useCompressionStream: false
      });
      for (const name of names)
        await writer.add(name, new zip.Uint8ArrayReader(new TextEncoder().encode(JSON.stringify(data))));
      const file = new File([await writer.close()], 'sample.zip');
      try {
        return (await readExchange(file)).x.project.name;
      } catch (e) {
        return e.message;
      }
    }
    return [await read(['拍摄 01.JSON']), await read(['pack.json', 'a.json']), await read(['folder/pack.json'])];
  }, sample);
  expect(outcomes[0]).toBe(sample.project.name);
  expect(outcomes[1]).toContain('多份 JSON');
  expect(outcomes[2]).toContain('根目录');
});
test('阶段可撤销，打包模式不允许拖动', async ({ page }) => {
  await preview(page, sample);
  await commit(page);
  await page.click('.crumb');
  const card = page.locator('.pcard').filter({ hasText: '桥边练习' });
  await card.locator('select').selectOption('已归档');
  await page.locator('#toast button').click();
  await expect(card.locator('select')).toHaveValue('灵感期');
  await page.getByText('打包项目', { exact: true }).click();
  await expect(page.locator('.pcard[draggable=true]')).toHaveCount(0);
});

test('已有首日但仍有未定分镜：只补空缺，保留其他拍摄日', async ({ page }) => {
  await preview(page, {
    format: 'stillmark/1',
    project: { ...sample.project, date: '2027-06-06', shots: [{ name: '一' }, { name: '二', date: '2027-06-07' }] }
  });
  await commit(page);
  await page.evaluate(() => {
    updateCur((p) => {
      p.shots[0].date = '';
      p.shots[0].slot = '';
    });
    renderProject();
  });
  await page.click('#placeWaiting');
  await expect
    .poll(() => page.evaluate(() => cur().shots.map((s) => s.slot && s.date)))
    .toEqual(['2027-06-06', '2027-06-07']);
  await expect(page.locator('#placeWaiting')).toHaveCount(0);
});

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
for (const names of [['海风'], ['海风', '山间']])
  test(`默认回导 ${names.length} 个项目，原文和场景关联不丢`, async ({ page, browser }) => {
    await setup(page, names);
    await page.evaluate(async (names) => {
      for (const name of names) {
        const p = loadP().find((x) => x.name === name);
        p.client = name + '委托';
        p.location = '北岸';
        p.concept.theme = '潮汐';
        p.scenes.push({ id: 'coast', name: '沙滩', note: '看潮位' });
        p.shots.push({
          id: 'wave',
          sceneId: 'coast',
          name: name + '远景',
          note: '等浪花',
          duration: 10,
          refIds: [],
          done: true
        });
        p.budget.push({ id: 'fee', item: '车费', amount: 80 });
        p.notes.push({ id: 'note', content: '日落前' });
        p.items.push({ id: 'bag', name: '三脚架' });
        p.todos.push({ id: 'call', title: '确认时间' });
        p.schedule.push({ id: 'meet', title: '集合', date: '2027-03-01', start: '08:00', end: '08:15' });
        p.mood.push({ id: 'blue', type: 'text', content: '蓝调' });
      }
      saveP(loadP());
      await flushPersist();
    }, names);
    await hit(page, '打包项目');
    for (const n of names) await hit(page, '选择项目 ' + n);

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
      await expect(fresh.locator('#confirmDesc')).toContainText(`新增 ${names.length} 个策划案`);
      await fresh.click('#confirmOk');
      await expect(fresh.locator('#packResultModal')).toHaveClass(/show/);
      await fresh.reload();
      await fresh.click('#manage');
      const rows = await fresh.evaluate(() => loadP().filter((p) => !p.demo && p.id !== STUDIO_BOX));
      expect(rows).toHaveLength(names.length);
      for (const name of names) {
        const row = rows.find((p) => p.name === name);
        expect(row).toMatchObject({
          client: name + '委托',
          location: '北岸',
          concept: { theme: '潮汐' },
          shots: [{ name: name + '远景', note: '等浪花', done: true }],
          budget: [{ item: '车费', amount: 80 }],
          notes: [{ content: '日落前' }],
          items: [{ name: '三脚架' }],
          todos: [{ title: '确认时间' }],
          mood: [{ content: '蓝调' }]
        });
        expect(row.schedule.some((s) => s.title === '集合')).toBe(true);
        expect(row.scenes.find((s) => s.id === row.shots[0].sceneId)).toMatchObject({ name: '沙滩', note: '看潮位' });
      }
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
  for (const style of ['stillmark', 'stillmark-plain', 'cinema', 'index', 'folio']) {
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
  await expect(p.locator('#coverImage')).toBeHidden();
  await p.selectOption('#coverStyle', 'folio');
  await p.selectOption('#coverImage', { label: '情绪板图片 1' });
  await expect(p.locator('.cv-art img')).toBeVisible();
  await p.selectOption('#coverStyle', 'index');
  await expect(p.locator('.cv-art img')).toHaveCount(0);
  await expect(p.locator('#coverImage')).toBeHidden();
});

test('统一封面按日与合并日期正确，线稿可关闭', async ({ page: p }) => {
  await setup(p, ['静默时分']);
  await p.locator('.pcard').filter({ hasText: '静默时分' }).click();
  await p.evaluate(() => updateCur((project) => {
    project.shootDates = ['2026-12-20', '2026-12-22'];
    project.shootDate = '2026-12-20';
    project.concept.theme = '光线与距离';
    project.concept.model = '小林';
    project.studio = 'Stillmark';
  }));
  await hit(p, '客户提案');
  await expect(p.locator('.cv-sheet')).toHaveCount(2);
  await expect(p.locator('.cv-sheet').first()).toHaveAttribute('data-style', 'stillmark');
  await expect(p.locator('.cv-universal-fields').nth(1)).toContainText('2026.12.22');
  await expect(p.locator('.cv-lines')).toHaveCount(2);
  await p.selectOption('#coverStyle', 'stillmark-plain');
  await expect(p.locator('.cv-lines')).toHaveCount(0);
  await expect(p.locator('.cv-universal-fields').nth(1)).toContainText('2026.12.22');
  await p.click('#docDayModeBtn');
  await expect(p.locator('.cv-sheet')).toHaveCount(1);
  await expect(p.locator('.cv-universal-fields')).toContainText('2026.12.20 – 2026.12.22（2天）');
  await expect(p.locator('.cv-universal-fields')).toContainText('小林');
  await expect(p.locator('#docBody').getByText('四、报价', { exact: true })).toHaveCount(1);
});

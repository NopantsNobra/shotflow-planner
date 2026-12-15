import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const hit = (page, name) => page.getByText(name, { exact: true }).filter({ visible: true }).last().click();
async function saveFile(page, name, dest) {
  const wait = page.waitForEvent('download');
  await hit(page, name);
  await (await wait).saveAs(dest);
}

test('创作首页：选集只带勾选的画面，并可追加成新项目', async ({ page }) => {
  await page.goto('/Stillmark.html');
  for (const name of ['空街 #夜色', '等灯亮', '留在本地']) {
    await page.fill('#idea', name);
    await page.press('#idea', 'Enter');
    await expect(page.getByText(name.split(' ')[0], { exact: true })).toBeVisible();
  }
  await page.reload();
  await hit(page, '空街');
  await hit(page, '等灯亮');
  await hit(page, '导出所选');
  const file = test.info().outputPath('selection.json');
  await saveFile(page, '下载 JSON', file);
  expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual({
    format: 'stillmark/1',
    ideas: [{ name: '空街' }, { name: '等灯亮' }]
  });
  await hit(page, '关闭');
  await hit(page, '导入');
  await page.setInputFiles('#exchangeFile', 'kit/night-plan.json');
  await expect(page.locator('#exchangePreview')).toContainText('最后一圈涟漪');
  await hit(page, '追加项目');
  await expect(page.locator('#s_name')).toBeVisible();
  await page.reload();
  await expect(page.getByText('留在本地', { exact: true })).toBeVisible();
});

test('换浏览器配置：用真实备份在空库恢复成片和短评', async ({ page, browser }) => {
  await page.goto('/Stillmark.html');
  await hit(page, '试拍这组');
  await hit(page, '成片对照');
  await page.setInputFiles('#takePhoto', 'icon-512.png');
  await page.fill('#takeNote', '等光照进画面');
  await hit(page, '保存对照');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await hit(page, '‹ 创作首页');
  const backup = test.info().outputPath('backup.json');
  await saveFile(page, '导出备份', backup);
  const fresh = await browser.newPage();
  try {
    await fresh.goto(page.url());
    await expect(fresh.locator('#idea')).toBeVisible();
    await expect(fresh.locator('#resumeStudio')).toHaveCount(0);
    await fresh.setInputFiles('#libraryRestore', backup);
    await fresh.click('#confirmOk');
    await expect(fresh.locator('#toast')).toContainText('已恢复备份');
    await fresh.reload();
    await hit(fresh, '夜色');
    await hit(fresh, '成片对照');
    await expect(fresh.locator('#takeNote')).toHaveValue('等光照进画面');
    await fresh
      .locator('.compare img[src]')
      .nth(1)
      .evaluate((img) => img.decode());
  } finally {
    await fresh.close();
  }
});

test('项目管理和首页共用交换入口，原生归档仍有独立入口', async ({ page }) => {
  await page.goto('/Stillmark.html');
  await page.locator('#manage').click();
  await expect(page.getByRole('button', { name: '导入交换包' })).toBeVisible();
  await hit(page, '导入交换包');
  await page.setInputFiles('#exchangeFile', 'kit/ideas.json');
  await expect(page.locator('#exchangePreview')).toBeVisible();
  await hit(page, '取消');
  await hit(page, '导入交换包');
  const chooser = page.waitForEvent('filechooser');
  await hit(page, '工作台原生备份与项目归档 ›');
  expect(await (await chooser).element().getAttribute('id')).toBe('importFile');
});

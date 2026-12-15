import { test, expect } from '@playwright/test';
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
const card = (p, n) => p.locator('.pcard').filter({ hasText: n });
test('删除项目可取消、撤销；批量清理仅作用于筛选结果', async ({ page: p }) => {
  await setup(p, ['废案甲', '废案乙', '保留']);
  await card(p, '保留').getByRole('button', { name: '删除项目' }).click();
  await expect(p.locator('#confirmDesc')).toContainText('保留');
  await p.click('[data-shell-action="close-confirm"]');
  await card(p, '保留').getByRole('button', { name: '删除项目' }).click();
  await p.click('#confirmOk');
  await expect(card(p, '保留')).toHaveCount(0);
  await hit(p, '撤销');
  await expect(card(p, '保留')).toHaveCount(1);
  await hit(p, '批量删除');
  await hit(p, '全选当前列表');
  await p.fill('#boardSearch', '废案');
  await expect(card(p, '保留')).toHaveCount(0);
  await hit(p, '全选当前列表');
  await hit(p, '删除所选项目');
  await expect(p.locator('#confirmTitle')).toContainText('2');
  await p.click('#confirmOk');
  await expect(card(p, '废案')).toHaveCount(0);
  await p.reload();
  await p.click('#manage');
  await expect(card(p, '保留')).toHaveCount(1);
  await expect(card(p, '废案')).toHaveCount(0);
  expect(await p.evaluate(() => loadP().some((x) => x.demo))).toBe(true);
});
test('批量删除分镜保留其他镜头，项目内删除返回看板', async ({ page: p }) => {
  await setup(p, ['拍摄甲', '拍摄乙']);
  await card(p, '拍摄甲').click();
  for (const n of ['甲镜', '乙镜', '丙镜']) {
    await p.fill('#s_name', n);
    await p.press('#s_name', 'Enter');
    await expect(p.locator('.shot').filter({ hasText: n })).toBeVisible();
  }
  await hit(p, '批量编辑');
  for (const n of ['甲镜', '乙镜']) await p.locator('.shot').filter({ hasText: n }).locator('.batch-check').check();
  await hit(p, '删除所选分镜');
  await p.click('#confirmOk');
  await expect(p.locator('.shot')).toHaveCount(1);
  await expect(p.locator('.shot')).toContainText('丙镜');
  await hit(p, '撤销');
  await expect(p.locator('.shot')).toHaveCount(3);
  await hit(p, '删除项目');
  await p.click('#confirmOk');
  await expect(card(p, '拍摄乙')).toBeVisible();
  await expect(card(p, '拍摄甲')).toHaveCount(0);
});
test('六阶段横排，手机直接切换，无底部横向滚动依赖', async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 760 });
  await setup(p, ['长标题'.repeat(10)]);
  expect(
    await p.locator('.bcol-head').evaluateAll((h) => new Set(h.map((e) => e.getBoundingClientRect().top)).size)
  ).toBe(1);
  for (const width of [1280, 390]) {
    await p.setViewportSize({ width, height: 760 });
    expect(await p.locator('.board').evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  }
  await expect(p.locator('.stage-nav button')).toHaveCount(6);
  await p.locator('.stage-nav button').last().click();
  await expect(p.locator('.bcol[data-stage="已归档"]')).toBeVisible();
  await expect(p.locator('.bcol:visible')).toHaveCount(1);
});

test('写入失败不假删，其他标签页的更新不被旧页面覆盖', async ({ page: p }) => {
  await setup(p, ['测试项目']);
  await p.evaluate(async () => {
    await flushPersist();
    window.putOriginal = idb.putProjects;
    idb.putProjects = async () => {
      throw Error('test');
    };
  });
  const remove = async () => {
    await card(p, '测试项目').getByRole('button', { name: '删除项目' }).click();
    await p.click('#confirmOk');
  };
  await remove();
  await expect(p.locator('#toast')).toContainText('写入失败');
  await expect(card(p, '测试项目')).toHaveCount(1);
  await p.evaluate(async () => {
    idb.putProjects = window.putOriginal;
    const a = await idb.getProjects();
    a.find((x) => x.name === '测试项目').client = '另一页修改';
    await idb.putProjects(a, persistExpected);
  });
  await remove();
  await p.waitForFunction(() => persistConflict);
  expect(await p.evaluate(async () => (await idb.getProjects()).find((x) => x.name === '测试项目').client)).toBe(
    '另一页修改'
  );
});
test('整库清空与项目删除分离', async ({ page: p }) => {
  await setup(p, ['测试项目']);
  await expect(p.locator('#app [data-do="clear-all"]')).toHaveCount(0);
  await hit(p, '⚙ 设置');
  await hit(p, '清空全部数据');
  await expect(p.locator('#confirmTitle')).toContainText('清空全部数据');
  await p.keyboard.press('Escape');
  await expect(card(p, '测试项目')).toBeVisible();
});

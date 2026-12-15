import { test, expect } from '@playwright/test';
async function start(p, project = true) {
  await p.goto('/Stillmark.html');
  await p.waitForSelector('#idea');
  if (project) {
    await p.click('#manage');
    await p.getByRole('button', { name: '新建策划案', exact: true }).click();
    await p.fill('#nameInput', '渡口');
    await p.press('#nameInput', 'Enter');
    await p.waitForSelector('#s_name');
    await p.evaluate(async () => {
      updateCur((x) => {
        x.client = 'SECRET';
        x.notes.push({ id: 'private', content: 'HIDDEN' });
        studioAppend(x, '远景');
        x.refs.push({ id: 'ref1', key: 'photo', name: '桥', tags: [] });
      });
      await flushPersist();
    });
  }
}
async function grant(p, module) {
  await p.keyboard.press('Control+Shift+K');
  await p.selectOption('#aiModule', module);
  await p.click('#aiGrant');
  return p.evaluate(() => Stillmark.read());
}
const send = (p, s, ops) =>
  p.evaluate(
    ([s, ops]) => Stillmark.propose({ format: 'stillmark.commands/1', session: s.session, module: s.module, ops }),
    [s, ops]
  );
test('未授权无数据，预览不写，确认后仅改变选中模块，刷新与撤销', async ({ page: p }) => {
  await start(p);
  expect(await p.evaluate(() => Stillmark.read())).toBeNull();
  const s = await grant(p, 'shots');
  expect(JSON.stringify(s)).not.toMatch(/SECRET|HIDDEN/);
  const id = s.data.shots[0].id;
  expect(
    (
      await send(p, s, [
        { op: 'shot.edit', id, name: '近景' },
        { op: 'shot.add', name: '浪花' }
      ])
    ).ok
  ).toBe(true);
  expect(await p.evaluate(() => cur().shots.length)).toBe(1);
  await p.evaluate(() => document.querySelector('#aiApply').click());
  expect(await p.evaluate(() => cur().shots.length)).toBe(1);
  await p.click('#aiApply');
  await expect(p.locator('#aiDesk')).toHaveCount(0);
  expect(await p.evaluate(() => cur().shots.map((x) => x.name))).toEqual(['近景', '浪花']);
  expect(await p.evaluate(() => cur().client)).toBe('SECRET');
  await p.click('#toast button');
  await expect(p.locator('.shot')).toHaveCount(1);
  await p.reload();
  expect(await p.evaluate(() => Stillmark.read())).toBeNull();
});
test('跨模块、越权、过期和无效批次不落盘', async ({ page: p }) => {
  await start(p);
  let s = await grant(p, 'shots');
  for (const bad of [
    { op: 'budget.add', item: '费', amount: 20 },
    { op: 'shot.edit', id: 'no', name: '错' },
    { op: 'shot.add', name: 'x', paid: true },
    { op: 'order.pay' }
  ])
    expect((await send(p, s, [{ op: 'shot.add', name: '不能部分写入' }, bad])).ok).toBe(false);
  await send(p, s, [{ op: 'shot.add', name: '修改' }]);
  await p.evaluate(() =>
    updateCur((x) => {
      x.name = '另一个版本';
    })
  );
  await p.click('#aiApply');
  await expect(p.locator('#aiStatus')).toContainText('变化');
  expect(await p.evaluate(() => cur().shots.length)).toBe(1);
  await p.keyboard.press('Escape');
  expect((await send(p, s, [{ op: 'shot.add', name: '重放' }])).ok).toBe(false);
});
test('普通聊天粘贴灵感，确认前可拒绝', async ({ page: p }) => {
  await start(p, false);
  for (const accept of [false, true]) {
    const s = await grant(p, 'ideas');
    await p.fill(
      '#aiReply',
      JSON.stringify({
        format: 'stillmark.commands/1',
        session: s.session,
        module: s.module,
        ops: [{ op: 'idea.add', name: '潮汐', tags: ['海边'] }]
      })
    );
    await p.click('#aiPreview');
    await expect(p.locator('#aiDiff')).toContainText('潮汐');
    await p.click(accept ? '#aiApply' : '#aiClose');
    await expect(p.locator('#aiDesk')).toHaveCount(0);
    await expect(p.locator('.pick')).toHaveCount(accept ? 1 : 0);
  }
  await p.reload();
  await expect(p.locator('.pick')).toContainText('潮汐');
});
test('参考图、日程、物料和预算分次确认', async ({ page: p }) => {
  await start(p);
  for (const [m, op] of [
    ['refs', { op: 'ref.edit', id: 'ref1', tags: ['蓝调'] }],
    ['schedule', { op: 'event.add', date: '2027-07-01', title: '上车', start: '08:00', end: '08:30' }],
    ['items', { op: 'item.add', name: '白纸', note: '询价' }],
    ['budget', { op: 'budget.add', item: '白纸', amount: 12 }]
  ]) {
    const s = await grant(p, m);
    expect((await send(p, s, [op])).ok).toBe(true);
    await p.click('#aiApply');
    await expect(p.locator('#aiDesk')).toHaveCount(0);
  }
  expect(
    await p.evaluate(() => [
      cur().refs[0].tags,
      cur().schedule.some((x) => x.title === '上车'),
      cur().items[0].name,
      cur().budget[0].paid
    ])
  ).toEqual([['蓝调'], true, '白纸', false]);
});

test('目录、界面定位、创建、概念、阶段、情绪和协作各自落盘', async ({ page: p }) => {
  await start(p, false);
  await p.click('#manage');
  let s = await grant(p, 'create');
  expect(s.data).toEqual({});
  expect((await send(p, s, [{ op: 'project.create', name: '码头' }])).ok).toBe(true);
  await p.click('#aiApply');
  await p.locator('.pcard').filter({ hasText: '码头' }).click();
  await p.waitForSelector('#s_name');
  for (const [m, ops] of [
    ['project', [{ op: 'project.edit', status: '策划中' }]],
    ['concept', [{ op: 'concept.edit', style: '冷调' }]],
    ['scenes', [{ op: 'scene.add', name: '桥上' }]],
    ['mood', [{ op: 'mood.add', content: '蓝色的薄雾' }]],
    [
      'notes',
      [
        { op: 'note.add', content: '询价草稿' },
        { op: 'todo.add', title: '询价' }
      ]
    ]
  ]) {
    expect(await p.evaluate((m) => Stillmark.open(m).ok, m)).toBe(true);
    await expect(p.locator('#aiModule')).toHaveValue(m);
    await p.click('#aiGrant');
    s = await p.evaluate(() => Stillmark.read());
    expect((await send(p, s, ops)).ok).toBe(true);
    await p.click('#aiApply');
    await expect(p.locator('#aiDesk')).toHaveCount(0);
  }
  await p.reload();
  await p.waitForSelector('#idea');
  const row = await p.evaluate(() => loadP().find((p) => p.name === '码头'));
  expect(row).toMatchObject({
    status: '策划中',
    concept: { style: '冷调' },
    scenes: [{ name: '桥上' }],
    mood: [{ content: '蓝色的薄雾' }],
    notes: [{ content: '询价草稿' }],
    todos: [{ title: '询价' }]
  });
});
test('拒绝可选字段占位符、危险键、已排期越权交换和日期冲突', async ({ page: p }) => {
  await start(p);
  await p.evaluate(() => {
    studioAppend(cur(), '第二镜');
    for (const x of cur().shots) x.date = '2027-07-01';
  });
  let s = await grant(p, 'shots');
  const [a, b] = s.data.shots;
  for (const op of [
    { op: 'shot.edit', id: a.id, 'name?': '错误' },
    { op: 'shot.edit', id: a.id, constructor: 'x' },
    { op: 'shot.swap', id: a.id, other: b.id }
  ])
    expect((await send(p, s, [op])).ok).toBe(false);
  await p.selectOption('#aiModule', 'schedule');
  expect(await p.evaluate(() => Stillmark.read())).toBeNull();
  await p.click('#aiGrant');
  s = await p.evaluate(() => Stillmark.read());
  const event = { op: 'event.add', title: '转场', date: '2027-02-28', start: '14:00', end: '15:00' };
  for (const ops of [[{ ...event, date: '2027-02-29' }], [event, event], [{ ...event, start: '09:30', end: '09:45' }]])
    expect((await send(p, s, ops)).ok).toBe(false);
});

test('协作目标和二次编辑：用真实 ID 串联命令', async ({ page: p }) => {
  await start(p);
  await p.evaluate(() => Stillmark.open('shots'));
  await p.fill('#aiGoal', '补近景');
  await p.click('#aiGrant');
  const old = await p.evaluate(() => Stillmark.read());
  expect(old.goal).toBe('补近景');
  await p.fill('#aiGoal', '新目标');
  expect(await p.evaluate(() => Stillmark.read())).toBeNull();
  await p.click('#aiClose');
  async function submit(m, ops) {
    const s = await grant(p, m);
    const result = await send(p, s, ops(s.data));
    expect(result, result.error).toMatchObject({ ok: true, state: 'pending' });
    await p.click('#aiApply');
    await expect(p.locator('#aiDesk')).toHaveCount(0);
  }
  await submit('shots', () => [{ op: 'shot.add', name: '手' }]);
  await submit('shots', (d) => [{ op: 'shot.swap', id: d.shots[0].id, other: d.shots[1].id }]);
  await submit('refs', (d) => [{ op: 'shot.refs', id: d.shots[0].id, refIds: [d.refs[0].id] }]);
  await submit('schedule', (d) => [
    { op: 'shot.plan', id: d.shots[0].id, date: '2027-07-02', duration: 20 },
    { op: 'event.add', title: '步行', start: '08:00', end: '08:10', date: '2027-07-02' }
  ]);
  await submit('schedule', (d) => [
    { op: 'event.edit', id: d.schedule.find((r) => r.title === '步行').id, title: '骑行' }
  ]);
  for (const [m, key, fields, change] of [
    ['items', 'item', { name: 'A' }, { name: 'B' }],
    ['budget', 'budget', { item: 'A', amount: 30 }, { amount: 22 }],
    ['notes', 'todo', { title: 'A' }, { title: 'B' }],
    ['scenes', 'scene', { name: 'A' }, { name: 'B' }],
    ['mood', 'mood', { content: 'A' }, { content: 'B' }]
  ]) {
    await submit(m, () => [{ op: key + '.add', ...fields }]);
    await submit(m, (d) => [{ op: key + '.edit', id: d[m === 'notes' ? 'todos' : m].at(-1).id, ...change }]);
  }
  expect(
    await p.evaluate(() => [
      cur().shots[0].name,
      cur().shots[0].refIds,
      cur().shots[0].duration,
      cur().budget[0].amount,
      cur().schedule.some((r) => r.title === '骑行')
    ])
  ).toEqual(['手', ['photo'], 20, 22, true]);
  await p.reload();
  await p.waitForSelector('#idea');
  await submit('ideas', () => [{ op: 'idea.add', name: '潮' }]);
  await submit('ideas', (d) => [{ op: 'idea.edit', id: d.ideas[0].id, name: '浪' }]);
  await expect(p.locator('.pick')).toContainText('浪');
});

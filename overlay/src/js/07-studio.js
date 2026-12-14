/* 创作首页与自由分镜：沿用原始项目、图片及备份模型。 */
const STUDIO_BOX = 'stillmarkInboxV1';
function studioProject(name, id = uid()) {
  const p = migrate({
    id,
    v3: 1,
    name,
    client: '',
    status: id === STUDIO_BOX ? '已归档' : '灵感期',
    shootDate: '',
    location: '',
    lat: '',
    lng: '',
    workspaceMode: 'casual',
    createdAt: Date.now(),
    updatedAt: Date.now()
  });
  loadP().push(p);
  return p;
}
function studioShot(name, key) {
  return {
    id: uid(),
    name,
    date: '',
    duration: 10,
    sceneId: '',
    position: '',
    light: '',
    note: '',
    refIds: key ? [key] : [],
    done: false,
    fav: false,
    ord: 0
  };
}
function studioSave(p) {
  p.updatedAt = Math.max(Date.now(), (Number(p.updatedAt) || 0) + 1);
  saveP(loadP());
  return flushPersist();
}
// Keep a tab-scoped intent until the photo mark commits. Never replay across project revisions.
const frameJournal = 'stillmark.studio.lastFrame.v1';
function studioCommitFrame(p, s) {
  const before = p.updatedAt;
  const saved = studioSave(p);
  const intent = JSON.stringify({
    project: p.id,
    before,
    after: p.updatedAt,
    shot: s.id,
    done: s.done,
    skipped: s.skipped,
    deferred: s.deferred
  });
  try {
    sessionStorage.setItem(frameJournal, intent);
  } catch {}
  saved.then((ok) => {
    try {
      if (ok && sessionStorage.getItem(frameJournal) === intent) sessionStorage.removeItem(frameJournal);
    } catch {}
  });
}
function studioRecover() {
  try {
    const a = JSON.parse(sessionStorage.getItem(frameJournal));
    if (!a) return;
    const p = loadP().find((x) => x.id === a.project && !x.demo && x.workspaceMode === 'casual' && !x.shootDate);
    const s = p?.shots.find((x) => x.id === a.shot);
    if (!s || p.updatedAt !== a.before) {
      sessionStorage.removeItem(frameJournal);
      return;
    }
    for (const k of ['done', 'skipped', 'deferred']) s[k] = a[k] === true;
    studioCommitFrame(p, s);
  } catch {}
}
function studioBox() {
  return loadP().find((p) => p.id === STUDIO_BOX);
}
function studioRoot(html) {
  const app = document.getElementById('app');
  app.innerHTML = '<main class="studio">' + html + '</main>';
  return app.firstChild;
}
function studioPic(k) {
  return k ? `<img alt="参考图" loading="lazy" data-pic="${esc(k)}">` : '';
}
function hydrateStudio(el) {
  el.querySelectorAll('[data-pic]').forEach(async (img) => {
    try {
      const data = await idb.get(img.dataset.pic);
      if (data && img.isConnected) img.src = data;
      else img.alt = '图片不可用';
    } catch {
      img.alt = '未读取到参考图';
    }
  });
}
function stDialog(html) {
  const d = document.createElement('dialog');
  d.className = 'stDialog';
  d.innerHTML = html;
  document.body.appendChild(d);
  d.onclose = () => d.remove();
  d.showModal();
  return d;
}
function studioHome() {
  view = freshView();
  const box = studioBox(),
    items = box?.shots || [],
    chosen = new Set();
  const projects = loadP()
    .filter((p) => !p.demo && !p.assetPack && p.id !== STUDIO_BOX && p.status !== '已归档')
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const el =
    studioRoot(`<div class="strow stnav"><b>瞬刻 <small>STILLMARK</small></b><button id="manage">项目管理</button></div><h1>想拍点什么？</h1>${studioCompose('idea')}<div class="strow"><h2>灵感簿</h2><button id="blank">＋ 新建随拍</button></div>
 ${items.length ? `<p class="muted" style="margin-bottom:14px">点选画面，按选择顺序组成随拍。</p><section class="stgrid">${items.map((s, i) => `<div><button class="pick" aria-pressed="false">${studioPic(s.refIds[0])}<span>${esc(s.name)}</span></button><button class="stedit" data-i="${i}">编辑</button></div>`).join('')}</section>` : projects.length ? '' : `<section class="sample"><img src="${studioPhoto}" alt="蓝紫色霓虹灯下的空街"><div><small>拍摄练习 / 夜色</small><h2>等一个人走进光里</h2><p>先留一张空街。固定机位，再等一个路人走进霓虹的倒影。</p><button id="tryIt" class="btn btn-ghost">试拍这组</button><small>示例照片 · Unsplash</small></div></section>`}
 ${projects.length ? `<h2>继续创作</h2><section class="stgrid">${projects.map((p) => `<button class="stproject">${studioPic(p.shots.find((s) => s.refIds.length)?.refIds[0] || p.refs?.[0]?.key)}<strong>${esc(p.name)}</strong><small>${p.shots.filter((s) => s.done).length} / ${p.shots.length} 已拍 ${esc(p.shootDate || '自由拍摄')}</small></button>`).join('')}</section>` : ''}
 <div class="bar" hidden><span></span><button id="combine" class="btn btn-primary">组成随拍</button></div>`);
  hydrateStudio(el);
  el.querySelector('#manage').onclick = () => {
    view = freshView();
    renderBoard();
  };
  studioBind(el, 'idea', null);
  el.querySelectorAll('.pick').forEach(
    (b, i) =>
      (b.onclick = () => {
        const s = items[i];
        if (chosen.has(s)) chosen.delete(s);
        else chosen.add(s);
        b.setAttribute('aria-pressed', String(chosen.has(s)));
        el.querySelector('.bar').hidden = !chosen.size;
        el.querySelector('.bar span').textContent = '已选 ' + chosen.size + ' 个画面';
      })
  );
  el.querySelectorAll('.stedit').forEach((b, i) => (b.onclick = () => studioEdit(box, items[i])));
  el.querySelectorAll('.stproject').forEach(
    (b, i) =>
      (b.onclick = () => {
        const p = projects[i];
        openProject(p.id);
        window.scrollTo(0, 0);
      })
  );
  el.querySelector('#blank').onclick = () => studioNew([]);
  el.querySelector('#combine').onclick = () => studioNew([...chosen]);
  const trial = el.querySelector('#tryIt');
  if (trial)
    trial.onclick = async () => {
      trial.disabled = true;
      try {
        const k = uid();
        await idb.put(k, studioPhoto);
        studioMake('夜色', [studioShot('空街 · 沿轨道取景', k), studioShot('等一个人走进光里')]);
      } catch {
        toast('请检查本地存储空间');
        trial.disabled = false;
      }
    };
}
function studioNew(shots) {
  const d = stDialog(
    `<form method="dialog"><h2>新建随拍</h2><input id="seriesName" maxlength="100" placeholder="${esc(shots[0]?.name || '未命名随拍')}"><div class="strow"><button type="button">取消</button><button class="btn btn-primary">创建随拍</button></div></form>`
  );
  d.querySelector('button').onclick = () => d.close();
  d.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const input = d.querySelector('input');
    studioMake(input.value.trim() || input.placeholder.slice(0, 100), shots);
    d.close();
  };
}
function studioMake(name, shots) {
  const p = studioProject(name);
  shots.forEach((s) => studioAppend(p, s.name, s.refIds[0]));
  studioSave(p);
  studioSeries(p);
  window.scrollTo(0, 0);
}
function studioAppend(p, name, key) {
  const s = studioShot(name, key);
  if (key && !p.refs.some((r) => r.key === key))
    p.refs.push({ id: uid(), key, name, tags: [], createdAt: Date.now(), fav: false });
  if (p.id === STUDIO_BOX) p.shots.unshift(s);
  else {
    s.ord = p.shots.length;
    p.shots.push(s);
  }
}
function studioCompose(id) {
  return `<div class="compose"><input id="${id}" maxlength="200" placeholder="${id === 'idea' ? '一句话，或粘贴参考图…' : '下一镜想拍什么？'}"><input type="file" multiple accept="image/*" id="studioFiles" hidden><button class="photo">＋ 图片</button><button class="btn btn-primary jot">${id === 'idea' ? '记下' : '添加'}</button></div>`;
}
async function studioImage(file) {
  const img = await createImageBitmap(file);
  const c = document.createElement('canvas'),
    scale = Math.min(1, 1280 / Math.max(img.width, img.height));
  c.width = Math.max(1, Math.round(img.width * scale));
  c.height = Math.max(1, Math.round(img.height * scale));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  img.close();
  const k = uid();
  await idb.put(k, c.toDataURL('image/jpeg', 0.84));
  return k;
}
function studioBind(el, id, owner) {
  const input = el.querySelector('#' + id),
    files = el.querySelector('#studioFiles');
  let busy = false;
  const add = async (list = []) => {
    if (busy) return;
    if (list.length && !idb.ready()) return toast('请允许浏览器本地存储后再添加图片');
    const text = input.value.trim();
    if (!list.length && !text) return input.focus();
    busy = true;
    input.disabled = true;
    let count = 0;
    try {
      for (const file of list.length ? list : [null]) {
        const key = file ? await studioImage(file) : '';
        if (!el.isConnected || persistClearing) return;
        const p = owner || studioBox() || studioProject('瞬刻 · 灵感簿', STUDIO_BOX);
        studioAppend(p, (!count && text) || file.name.slice(0, 200), key);
        studioSave(p);
        count++;
      }
    } catch {
      toast('图片未全部写入，请检查格式或存储空间');
    } finally {
      busy = false;
      input.disabled = false;
      files.value = '';
      if (el.isConnected && count) {
        const y = scrollY;
        owner ? studioSeries(owner) : studioHome();
        window.scrollTo(0, y);
        if (!list.length) document.getElementById(id).focus({ preventScroll: true });
      }
    }
  };
  el.querySelector('.jot').onclick = () => add();
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) add();
  };
  el.querySelector('.photo').onclick = () => files.click();
  files.onchange = () => add([...files.files]);
  el.ondragover = (e) => e.preventDefault();
  el.ondrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) add([...e.dataTransfer.files]);
  };
  el.onpaste = (e) => {
    if (e.clipboardData.files.length) {
      e.preventDefault();
      e.stopPropagation();
      add([...e.clipboardData.files]);
    }
  };
}
function studioEdit(p, s) {
  const d = stDialog(
    `<form method="dialog"><h2>编辑画面</h2>${studioPic(s.refIds[0])}<input maxlength="200" required value="${esc(s.name)}"><input type="file" accept="image/*" aria-label="更换参考图"><div class="strow"><button type="button">移除</button><button type="button">取消</button><button class="btn btn-primary">保存</button></div></form>`
  );
  hydrateStudio(d);
  const redraw = () => {
    studioSave(p);
    d.close();
    p.id === STUDIO_BOX ? studioHome() : studioSeries(p);
  };
  const [remove, cancel, save] = d.querySelectorAll('button');
  cancel.onclick = () => d.close();
  remove.onclick = () => {
    if (confirm('从这里移除这个画面？')) {
      p.shots = p.shots.filter((x) => x !== s);
      p.shots.forEach((x, i) => (x.ord = i));
      if (p.id === STUDIO_BOX) p.refs = p.refs.filter((r) => p.shots.some((a) => a.refIds.includes(r.key)));
      redraw();
    }
  };
  d.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const name = d.querySelector('input').value.trim(),
      f = d.querySelector('[type=file]').files[0];
    if (!name) return;
    save.disabled = true;
    try {
      if (f) {
        const key = await studioImage(f);
        if (!d.open) return;
        p.refs.push({ id: uid(), key, name, tags: [], createdAt: Date.now(), fav: false });
        s.refIds = [key, ...s.refIds.slice(1)];
      }
      s.name = name;
      redraw();
    } catch {
      save.disabled = false;
      toast('图片读取失败');
    }
  };
}
function studioSeries(p) {
  view = freshView({ mode: 'studio', pid: p.id });
  const el = studioRoot(
    `<div class="strow stnav"><button id="sthome">‹ 创作首页</button><button id="plan">安排拍摄日</button></div><div class="strow"><h1>${esc(p.name)}</h1><button class="btn btn-primary" id="shoot" ${p.shots.length ? '' : 'disabled'}>开始拍摄</button></div>${studioCompose('frame')}<h2>分镜 <small>${p.shots.filter((s) => s.done).length} / ${p.shots.length} 已拍</small></h2><section class="stgrid">${p.shots.map((s, i) => `<button class="stproject">${studioPic(s.refIds[0])}<small>${String(i + 1).padStart(2, '0')} ${s.done ? '已拍' : s.deferred ? '补拍' : s.skipped ? '跳过' : '待拍'}</small><strong>${esc(s.name)}</strong></button>`).join('') || '先写下第一镜，或拖入参考图。'}</section>`
  );
  hydrateStudio(el);
  studioBind(el, 'frame', p);
  el.querySelector('#sthome').onclick = () => {
    studioHome();
    window.scrollTo(0, 0);
  };
  el.querySelectorAll('.stproject').forEach((b, i) => (b.onclick = () => studioEdit(p, p.shots[i])));
  el.querySelector('#plan').onclick = () => studioPlan(p);
  el.querySelector('#shoot').onclick = () => studioShoot(p);
}

function studioPlan(p) {
  const d = stDialog(
    `<form method="dialog"><h2>安排拍摄日</h2><p>确认后，所有分镜将排入这一天，并转到完整工作台，自动安排集合与收工。已拍标记保留。</p><input id="planDate" aria-label="拍摄日期" type="date" required><div class="strow"><button type="button">先不安排</button><button class="btn btn-primary">确认排程</button></div></form>`
  );
  d.querySelector('button').onclick = () => d.close();
  d.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const day = d.querySelector('input').value;
    if (!day || !addShootDate(p, day)) return;
    p.shots.forEach((s, i) => {
      s.date = day;
      s.ord = i;
    });
    p.workspaceMode = 'professional';
    applyDay(p, day, null);
    studioSave(p);
    d.close();
    openProject(p.id);
    window.scrollTo(0, 0);
  };
}
function studioShoot(p) {
  const d = stDialog('');
  d.className = 'fieldview';
  let queue = p.shots.filter((s) => !s.done && !s.deferred && !s.skipped),
    at = 0,
    undo = null;
  d.onclose = () => {
    d.remove();
    studioSeries(p);
  };
  function draw() {
    const s = queue[at],
      done = p.shots.filter((x) => x.done).length,
      later = p.shots.filter((x) => x.deferred),
      rest = p.shots.filter((x) => !x.done);
    d.innerHTML = `<div class="strow"><button id="leaveField">返回分镜</button><span>${done} / ${p.shots.length} 已拍</span><button id="backStep" ${undo ? '' : 'disabled'}>撤销</button></div><progress max="${p.shots.length}" value="${done}"></progress>${s ? `<div class="fieldpic">${studioPic(s.refIds[0])}<h2>${esc(s.name)}</h2>${s.note ? `<p>${esc(s.note)}</p>` : ''}</div><div class="strow"><button id="later">稍后补拍</button><button id="skipShot">跳过</button></div><button class="capture" id="nextShot">已拍，下一镜</button>` : `<div class="fieldpic"><h2>${rest.length ? '这一轮拍完了' : '全部拍完了'}</h2><p>${later.length} 待补拍 ${rest.filter((x) => x.skipped).length} 已跳过</p></div>${later.length ? '<button class="capture" id="retry">只拍待补</button>' : ''}${rest.length ? '<button id="rest">再看所有未拍</button>' : ''}`}`;
    hydrateStudio(d);
    const on = (id, fn) => {
      const b = d.querySelector('#' + id);
      if (b) b.onclick = fn;
    };
    on('leaveField', () => d.close());
    on('backStep', () => {
      if (undo) {
        Object.assign(queue[--at], undo);
        undo = null;
        studioCommitFrame(p, queue[at]);
        draw();
      }
    });
    function mark(state) {
      undo = { done: s.done, skipped: s.skipped, deferred: s.deferred };
      s.done = state === 'done';
      s.skipped = state === 'skip';
      s.deferred = state === 'later';
      studioCommitFrame(p, s);
      at++;
      draw();
    }
    on('nextShot', () => mark('done'));
    on('later', () => mark('later'));
    on('skipShot', () => mark('skip'));
    function reset(items) {
      queue = items;
      at = 0;
      undo = null;
      draw();
    }
    on('retry', () => reset(later));
    on('rest', () => reset(rest));
  }
  draw();
}

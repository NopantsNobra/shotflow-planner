/* 创作首页与自由分镜：沿用原始项目、图片及备份模型。 */
const STUDIO_BOX = 'stillmarkInboxV1';
function studioProject(name, id = uid(), container = loadP()) {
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
  container.push(p);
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
  libraryStatus('正在保存…');
  return flushPersist().then((ok) => {
    libraryStatus();
    return ok && !persistConflict && !persistFailed;
  });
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
    studioRoot(`<div class="strow stnav"><b>瞬刻 <small>STILLMARK</small></b>${projects.length ? '<button id="resumeStudio">继续创作 ›</button>' : ''}<button type="button" data-do="ai-desk" title="Ctrl / ⌘ + Shift + K">AI 协作</button><button id="manage">项目管理</button></div><h1>想拍点什么？</h1>${studioCompose('idea')}${libraryStorage()}<div class="strow"><h2>灵感簿</h2><button id="blank">＋ 新建随拍</button></div>
 ${
   items.length
     ? `${libraryFilters(items)}<section class="stgrid">${items
         .map(
           (s, i) =>
             `<div><button class="pick" aria-pressed="false">${studioPic(s.refIds[0])}<span>${esc(s.name)}</span><small>${
               libraryTags(s.studioTags)
                 .map((t) => '#' + esc(t))
                 .join(' ') || '未分类'
             }</small></button><button class="stedit" data-i="${i}">编辑</button></div>`
         )
         .join('')}</section>`
     : projects.length
       ? ''
       : `<section class="sample"><img src="${studioPhoto}" alt="蓝紫色霓虹灯下的空街"><div><small>拍摄练习 / 夜色</small><h2>等一个人走进光里</h2><p>先留一张空街。固定机位，再等一个路人走进霓虹的倒影。</p><button id="tryIt" class="btn btn-ghost">试拍这组</button><small>示例照片 · Unsplash</small></div></section>`
 }
 ${projects.length ? `<h2 id="recentWork" tabindex="-1">继续创作</h2><section class="stgrid">${projects.map((p) => `<button class="stproject">${studioPic(p.shots.find((s) => s.refIds.length)?.refIds[0] || p.refs?.[0]?.key)}<strong>${esc(p.name)}</strong><small>${p.shots.filter((s) => s.done).length} / ${p.shots.length} 已拍 ${esc(p.shootDate || '自由拍摄')}</small></button>`).join('')}</section>` : ''}
 <div class="bar" hidden><span></span><button id="outIdeas">导出所选</button><button id="tagMany">打标签</button><button id="send">加入项目</button><button id="combine" class="btn btn-primary">组成随拍</button></div>`);
  hydrateStudio(el);
  const resume = el.querySelector('#resumeStudio');
  if (resume)
    resume.onclick = () => {
      const h = el.querySelector('#recentWork');
      h.focus();
      window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 18);
    };
  el.querySelector('#manage').onclick = () => {
    view = freshView();
    renderBoard();
  };
  el.querySelector('#libraryBackup').onclick = exportJSON;
  el.querySelector('#libraryRestore').onchange = importJSON;
  el.querySelector('#openGather').onclick = () => gatherDialog();
  if (items.length) {
    const b = document.createElement('button');
    b.textContent = '翻翻灵感';
    b.id = 'shuffleIdeas';
    el.querySelector('#blank').before(b);
    b.onclick = () => rediscover(items);
  }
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
  el.querySelector('#outIdeas').onclick=()=>outDialog([...chosen]);
  el.querySelector('#combine').onclick = () => studioNew([...chosen]);
  libraryWire(el, box, items, chosen);
  el.querySelector('#send').hidden = !projects.length;
  el.querySelector('#send').onclick = () => librarySend([...chosen], projects, null);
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
  shots.forEach((s) => {
    studioAppend(p, s.name, s.refIds[0], libraryTags(s.studioTags));
    p.shots.at(-1).note = s.note || '';
  });
  studioSave(p);
  studioSeries(p);
  window.scrollTo(0, 0);
}
function studioAppend(p, name, key, tags = []) {
  const s = studioShot(name, key);
  if (p.id === STUDIO_BOX) s.studioTags = tags;
  if (key && !p.refs.some((r) => r.key === key))
    p.refs.push({ id: uid(), key, name, tags, createdAt: Date.now(), fav: false });
  if (p.id === STUDIO_BOX) p.shots.unshift(s);
  else {
    s.ord = p.shots.length;
    p.shots.push(s);
  }
}
function studioCompose(id) {
  return `<div class="compose"><input id="${id}" maxlength="200" placeholder="${id === 'idea' ? '写一句、粘贴图片，或加 #标签' : '下一镜想拍什么？'}"><input type="file" multiple accept="image/*" id="studioFiles" hidden><button class="photo">＋ 图片</button><button class="btn btn-primary jot">${id === 'idea' ? '记下' : '添加'}</button></div>`;
}
async function studioImage(file, preview = false) {
  const img = await createImageBitmap(file);
  const c = document.createElement('canvas'),
    scale = Math.min(1, 1280 / Math.max(img.width, img.height));
  c.width = Math.max(1, Math.round(img.width * scale));
  c.height = Math.max(1, Math.round(img.height * scale));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  img.close();
  if (preview) return c.toDataURL('image/jpeg', 0.84);
  const k = uid();
  await idb.put(k, c.toDataURL('image/jpeg', 0.84));
  return k;
}
function studioBind(el, id, owner) {
  libraryStatus();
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
        const raw = (!count && text) || file.name.slice(0, 200);
        const tags = owner ? [] : libraryTags([...raw.matchAll(/(?:^|\s)#([^#\s，,]+)/gu)].map((m) => m[1]));
        const title = tags.length ? raw.replace(/(?:^|\s)#[^#\s，,]+/gu, '').trim() : raw;
        studioAppend(p, title || raw, key, tags);
        if (!(await studioSave(p))) {
          toast('尚未保存，请导出备份');
          break;
        }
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
    if (!owner && [...e.dataTransfer.files].some((x) => !x.type.startsWith('image/')))
      gatherDialog([...e.dataTransfer.files]);
    else if (e.dataTransfer.files.length) add([...e.dataTransfer.files]);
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
    `<form method="dialog"><h2>编辑画面</h2>${studioPic(s.refIds[0])}<input maxlength="200" required value="${esc(s.name)}">${p.id === STUDIO_BOX ? `<label>标签 · 逗号分隔<input id="tagEdit" value="${esc(libraryTags(s.studioTags).join('，'))}" placeholder="例如 街头，光影"></label>` : ''}<textarea id="ideaExtra" maxlength="1000" placeholder="拍摄备注（选填）">${esc(s.note)}</textarea><input type="file" accept="image/*" aria-label="更换参考图"><div class="strow"><button type="button">移除</button><button type="button">取消</button><button class="btn btn-primary">保存</button></div></form>`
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
      if (p.id === STUDIO_BOX) s.studioTags = libraryTags(parseTagsInput(d.querySelector('#tagEdit').value));
      s.note = d.querySelector('#ideaExtra').value;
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
    `<div class="strow stnav"><button id="sthome">‹ 创作首页</button><button type="button" data-do="ai-desk" title="Ctrl / ⌘ + Shift + K">AI 协作</button><button id="fromIdeas">从灵感簿选</button><button id="plan">安排拍摄日</button>${canRemoveProject(p)?`<button class="btn-danger" ${doAttrs('delete-project',[p.id])}>删除项目</button>`:''}</div><div class="strow"><h1>${esc(p.name)}</h1><button class="btn btn-primary" id="shoot" ${p.shots.length ? '' : 'disabled'}>开始拍摄</button></div>${studioCompose('frame')}<small id="stored" role="status"></small><h2>分镜 <small>${p.shots.filter((s) => s.done).length} / ${p.shots.length} 已拍</small></h2><section class="stgrid">${p.shots.map((s, i) => `<button class="stproject">${studioPic(s.refIds[0])}<small>${String(i + 1).padStart(2, '0')} ${s.done ? '已拍' : s.deferred ? '补拍' : s.skipped ? '跳过' : '待拍'}</small><strong>${esc(s.name)}</strong></button>`).join('') || '先写下第一镜，或拖入参考图。'}</section>`
  );
  hydrateStudio(el);
  studioBind(el, 'frame', p);
  if(p.shots.length)el.querySelector('h2').after(outboundButton(p),takeButton(p));
  el.querySelector('#sthome').onclick = () => {
    studioHome();
    window.scrollTo(0, 0);
  };
  el.querySelectorAll('.stproject').forEach((b, i) => (b.onclick = () => studioEdit(p, p.shots[i])));
  el.querySelector('#fromIdeas').onclick = () => libraryFrom(p);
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
function libraryTags(tags) {
  return dedupeTags(
    (Array.isArray(tags) ? tags : []).filter((t) => typeof t === 'string').map((t) => t.trim().slice(0, 32))
  ).slice(0, 20);
}
function libraryStorage() {
  return `<div class="shelf"><small id="stored" role="status"></small><button id="libraryBackup">导出备份</button><button id="openGather">导入</button><input type="file" id="libraryRestore" hidden accept=".json,.zip"></div><details class="where"><summary>存在哪里？</summary>当前浏览器的本机数据库，不自动同步。图片存为最长边 1280 像素的参考图，不替代原片。换设备、换文件或清理浏览器前，请先导出备份。整库恢复会覆盖灵感和项目；单项目导入则追加。</details>`;
}
function libraryStatus(msg) {
  const el = document.getElementById('stored');
  if (el)
    el.textContent =
      msg ||
      (!idb.ready() || persistConflict || persistFailed
        ? '未保存 · 请备份'
        : pendingPersist
          ? '正在保存…'
          : '已保存 · 本机浏览器');
}

function libraryFilters(items) {
  const tags = dedupeTags(items.flatMap((s) => libraryTags(s.studioTags))).sort((a, b) => a.localeCompare(b, 'zh-CN'));
  return `<div class="findrow"><input id="findIdea" type="search" aria-label="查找灵感" placeholder="搜索画面或标签"><select id="category" aria-label="按标签筛选"><option value="">全部 · ${items.length}</option><option value="none">未分类</option>${tags.map((t) => `<option value="t${esc(tagKey(t))}">${esc(t)}</option>`).join('')}</select></div><p id="found" class="muted" aria-live="polite"></p>`;
}
function libraryWire(el, box, items, chosen) {
  if (!items.length) return;
  const find = el.querySelector('#findIdea'),
    category = el.querySelector('#category'),
    cells = el.querySelectorAll('.pick');
  function filter() {
    let n = 0;
    const q = find.value.trim().toLowerCase(),
      cat = category.value;
    cells.forEach((b, i) => {
      const s = items[i],
        tags = libraryTags(s.studioTags);
      const match =
        (!cat || (cat === 'none' ? !tags.length : tags.some((t) => 't' + tagKey(t) === cat))) &&
        [s.name, ...tags.map((t) => '#' + t)].join(' ').toLowerCase().includes(q);
      b.parentElement.hidden = !match;
      if (match) n++;
    });
    el.querySelector('#found').textContent = n
      ? `点选画面，按选择顺序加入项目 · ${n} 条`
      : '没找到，换个词或标签试试。';
  }
  find.oninput = category.onchange = filter;
  filter();
  if (!el.querySelector('#tagMany')) return;
  el.querySelector('#tagMany').onclick = () => {
    const d = stDialog(
      `<form><h2>给 ${chosen.size} 条灵感打标签</h2><input id="batchTags" placeholder="街头，光影" required><p>用逗号分隔，保留原有标签。</p><div class="strow"><button type="button">取消</button><button class="btn btn-primary">应用标签</button></div></form>`
    );
    d.querySelector('button').onclick = () => d.close();
    d.querySelector('form').onsubmit = async (e) => {
      e.preventDefault();
      const tags = parseTagsInput(d.querySelector('input').value);
      if (!tags.length) return;
      for (const s of chosen) s.studioTags = libraryTags([...libraryTags(s.studioTags), ...tags]);
      if (await studioSave(box)) {
        d.close();
        studioHome();
      }
    };
  };
}

function libraryFrom(p) {
  librarySend([], [p], p);
}
function attachIdeaPicker(d, target, items, send) {
  const box = studioBox(), rows = box?.shots || [], chosen = new Set();
  d.classList.add('ideaPicker');
  d.setAttribute('aria-label', '从灵感簿选');
  d.insertAdjacentHTML('afterbegin', `<button type="button" class="ideaBack">‹ 返回「${esc(target.name)}」</button>
    <section class="studio">${rows.length ? libraryFilters(rows) : '<p>还没有灵感。在创作首页记下画面，就能在这里挑选。</p>'}
    <div class="stgrid">${rows.map(s => `<div><button type="button" class="pick" aria-pressed="false">${studioPic(s.refIds[0])}<span>${esc(s.name)}</span><small>${esc(libraryTags(s.studioTags).join(' · '))}</small></button></div>`).join('')}</div></section>`);
  libraryWire(d, box, rows, chosen);
  hydrateStudio(d);
  function sync() {
    items.splice(0, items.length, ...chosen);
    send.textContent = `加入当前项目（${items.length}）`;
    send.disabled = !items.length;
  }
  d.querySelectorAll('.pick').forEach((b,i) => b.onclick = () => {
    const row = rows[i];
    if (chosen.has(row)) chosen.delete(row); else chosen.add(row);
    b.setAttribute('aria-pressed', String(chosen.has(row)));
    sync();
  });
  sync();
  d.querySelector('.ideaBack').focus();
}
function librarySend(items, projects, target) {
  if (!projects.length) return studioNew(items);
  const d = stDialog(
    `<form>${target ? '' : `<h2>加入已有项目</h2><p>共 ${items.length} 个画面 · 灵感簿保留原件</p>`}<label ${target ? 'hidden' : ''}>项目<select id="pickProject">${projects.map((p, i) => `<option value="${i}" ${target === p ? 'selected' : ''}>${esc(p.name)} · ${esc(p.shootDate || p.status)}</option>`).join('')}</select></label><label>放到<select id="sendMode"></select></label><label id="dayrow">拍摄日<select id="sendDay"></select></label><p id="sendInfo"></p><div class="strow">${target ? '' : '<button type="button">取消</button>'}<button class="btn btn-primary">确认加入</button></div></form>`
  );
  const picker = d.querySelector('#pickProject'),
    mode = d.querySelector('#sendMode'),
    day = d.querySelector('#sendDay'),
    info = d.querySelector('#sendInfo'),
    send = d.querySelector('.btn-primary');
  if (target) attachIdeaPicker(d, target, items, send);
  const project = () => projects[Number(picker.value)];
  const free = (p) => p.workspaceMode === 'casual' && !p.shootDate && !p.schedule.length;
  function explain() {
    const p = project(),
      planned = mode.value === 'shots' && !!p.shootDate;
    d.querySelector('#dayrow').hidden = !planned;
    info.textContent = planned
      ? '在所选日期追加分镜，并重新安排当天时间。'
      : mode.value === 'mood'
        ? '作为参考加入情绪板，保留标签，不改变拍摄日程。'
        : '按选中顺序追加分镜，不排时间。';
  }
  function update() {
    const p = project();
    mode.replaceChildren();
    mode.add(new Option(free(p) ? '随拍分镜' : p.shootDate ? '正式分镜' : '分镜 · 暂不排期', 'shots'));
    if (!free(p)) mode.add(new Option('情绪板', 'mood'));
    day.replaceChildren(...shootDatesOf(p).map((t) => new Option(t, t)));
    explain();
  }
  picker.onchange = update;
  mode.onchange = explain;
  update();
  d.querySelector('button').onclick = () => d.close();
  d.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const p = project(),
      mood = mode.value === 'mood',
      date = p.shootDate ? day.value : '';
    if (send.disabled || persistConflict || persistClearing || !loadP().includes(p) || p.demo || p.assetPack) return;
    if (!mood && p.shootDate && !shootDatesOf(p).includes(date)) return;
    send.disabled = true;
    d.inert = true;
    d.oncancel = ev => ev.preventDefault();
    const existing = p.shots.filter((s) => s.date === (date || '')).map((s) => s.ord || 0);
    let ord = existing.reduce((a, b) => Math.max(a, b), -1);
    for (const s of items) {
      const key = s.refIds[0],
        tags = libraryTags(s.studioTags);
      if (mood) {
        if (key && !p.refs.some((r) => r.key === key))
          p.refs.push({ id: uid(), key, name: s.name, tags, createdAt: Date.now(), fav: false });
        if (!p.mood.some((m) => m.type === (key ? 'image' : 'text') && m.content === (key || s.name)))
          p.mood.push({
            id: uid(),
            type: key ? 'image' : 'text',
            content: key || s.name,
            tag: tags[0] || '',
            tags,
            fav: true
          });
      } else {
        studioAppend(p, s.name, key, tags);
        const last = p.shots.at(-1);
        last.note = s.note || '';
        last.ord = ++ord;
        last.date = date || '';
      }
    }
    if (mood) migrateTags(p);
    else if (date) applyDay(p, date, null);
    const ok = await studioSave(p);
    d.close();
    if (!ok) {
      toast('保存未确认，请先导出备份');
      return;
    }
    if (target && view.mode === 'project') {
      await cacheProjectImages(p);
      if (cur() !== p) return;
      const tab = mood ? 'mood' : 'shots';
      if (view.tab !== tab) switchProjectTab(tab);
      else renderProject();
    } else if (target && view.mode === 'studio') {
      const draft = document.getElementById('frame')?.value || '';
      studioSeries(p);
      document.getElementById('frame').value = draft;
    } else {
      await openProject(p.id);
      if (mood) switchProjectTab('mood');
      window.scrollTo(0, 0);
    }
    toast('已加入「' + p.name + '」· 原灵感保留');
  };
}

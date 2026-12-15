// Incoming files stay in memory until the selection and image keys commit together.
const gatherCap = 64 * 1024 * 1024;
function ideaLine(line) {
  const text = line
    .trim()
    .replace(/^([-*+] |\d+\. )/, '')
    .trim();
  return {
    name: text.replace(/(?:^|\s)#[^\s#，,]+/gu, '').trim() || text,
    tags: libraryTags([...text.matchAll(/(?:^|\s)#([^\s#，,]+)/gu)].map((m) => m[1]))
  };
}
async function gatherProject(p, read) {
  const rows = [],
    used = new Set(),
    imagesSeen = new Map(),
    refs = new Map((p.refs || []).map((r) => [r.key, r]));
  async function push(name, key, tags, note = '') {
    const data = key ? await read(key) : '';
    if (key && !validBackupImage(data)) throw Error('缺失参考图，请改用包含图片的完整包');
    if (!name && !data) return;
    if (name?.length > 200 && !note) note = name;
    rows.push({
      name: (name || '参考图').slice(0, 200),
      tags: libraryTags(tags),
      data,
      note: String(note || '').slice(0, 1000)
    });
    if (key) {
      used.add(key);
      imagesSeen.set(key, data);
    }
  }
  for (const shot of p.shots || []) {
    const keys = shot.refIds?.length ? shot.refIds : [''];
    for (const key of keys)
      await push(
        shot.name,
        key,
        [...libraryTags(shot.studioTags), ...libraryTags(refs.get(key)?.tags), shot.light, shot.position],
        shot.note
      );
  }
  for (const m of p.mood || []) {
    const key = m.type === 'image' ? m.content : '';
    if (key && used.has(key)) {
      const old = rows.find((r) => r.data && r.data === imagesSeen.get(key));
      if (old) old.tags = libraryTags([...old.tags, ...libraryTags(m.tags)]);
      continue;
    }
    await push(key ? refs.get(key)?.name || m.tag || p.name : m.content, key, m.tags?.length ? m.tags : [m.tag]);
  }
  for (const [key, r] of refs) if (key && !used.has(key)) await push(r.name, key, r.tags);
  for (const s of p.scenes || []) if (s.fav || p.assetPack) await push(s.name, '', ['场景'], s.note);
  for (const n of p.notes || []) if (n.fav || p.assetPack) await push(n.content, '', ['笔记'], n.content);
  return rows;
}
async function gatherRead(file) {
  if (file.local) return gatherProject(file.local, (k) => idb.get(k));
  const ext = file.name.split('.').pop().toLowerCase();
  if (file.type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'avif', 'webp'].includes(ext))
    return [{ name: file.name, tags: [], data: await studioImage(file, true) }];
  if (['txt', 'md'].includes(ext))
    return (await file.text())
      .split(/\r?\n/)
      .filter((s) => s.trim())
      .map(ideaLine);
  let raw,
    images = Object.create(null);
  if (ext === 'zip') {
    const pack = await openAssetArchive(file, archiveCodec());
    let size = 0;
    try {
      raw = pack.data.entries;
      await pack.consumeImages(async (keys, blob) => {
        size += blob.size;
        if (size > gatherCap) throw Error('图片超过 64 MiB，请拆包或使用项目导入');
        const value = await archiveDataURL(blob);
        for (const k of keys) images[k] = value;
      });
    } finally {
      await pack.close();
    }
  } else {
    const d = JSON.parse(await file.text());
    const list = Array.isArray(d) ? d : d?.ideas || d?.inspirations;
    if (Array.isArray(list))
      return list.map((s) => {
        if (typeof s === 'string') return ideaLine(s);
        const name = s?.name || s?.title || s?.text || s?.content;
        if (typeof name !== 'string' || !name.trim() || (s.image && !validBackupImage(s.image)))
          throw Error('请使用含标题、文本或内嵌图片的灵感列表');
        return { name, tags: libraryTags(s.tags), data: s.image || '' };
      });
    if (d?.dataVersion === 1 && Array.isArray(d.entries)) raw = d.entries;
    else {
      const info = classifyTransferPackage(d);
      if (info.mode === 'append') validatePortablePack(d);
      raw = info.list;
      images = d.images || images;
    }
  }
  const rows = [];
  for (const item of raw) {
    if (item.demo && !item.assetPack) continue;
    const project = sanitizeProject(item);
    if (!project) throw Error('项目格式无法识别');
    migrate(project);
    project.shots.forEach((s, i) => (s.studioTags = libraryTags(item.shots?.[i]?.studioTags)));
    rows.push(...(await gatherProject(project, (k) => (Object.hasOwn(images, k) ? images[k] : null))));
  }
  return rows;
}
async function gatherKey(name, data) {
  return (
    name.trim().replace(/\s+/g, ' ').toLowerCase() +
    '|' +
    (data ? await archiveSha256(new TextEncoder().encode(data)) : '')
  );
}
function gatherDialog(initial) {
  const sources = loadP().filter((p) => !p.demo && p.id !== STUDIO_BOX);
  const draft = document.getElementById('idea')?.value;
  const d = stDialog(
    `<h2>把旧素材带回来</h2><p>只提取灵感，不覆盖现有项目。可多选文件，先预览再保存。</p><label class="btn btn-primary">选择文件<input id="gatherFiles" hidden multiple type="file" accept=".json,.zip,.txt,.md,image/*"></label><p>瞬刻 JSON、Stillmark ZIP、照片、TXT / Markdown 每行一条。单批最多 64 MiB、600 条。标题与图片相同的灵感只保留第一条。</p>${sources.length ? `<label>从本机收藏包或项目提取<select id="localGather"><option value="">选择来源…</option>${sources.map((p, i) => `<option value="${i}">${p.assetPack ? '收藏 · ' : ''}${esc(p.name)}</option>`).join('')}</select></label>` : ''}<div id="stageGather"></div><div class="strow"><button id="leaveGather">取消</button><button id="gatherCommit" class="btn btn-primary" disabled>追加到灵感簿</button></div><hr><button id="wholePack">导入完整项目 / 恢复备份 ›</button><p>保留原有排程、预算等；恢复整库会替换现有数据。</p>`
  );
  d.classList.add('gather');
  const stage = d.querySelector('#stageGather'),
    commit = d.querySelector('#gatherCommit'),
    files = d.querySelector('#gatherFiles'),
    local = d.querySelector('#localGather');
  let rows = [],
    generation,
    writing = false;
  d.oncancel = (e) => {
    if (writing) e.preventDefault();
  };
  d.querySelector('#leaveGather').onclick = () => {
    if (!writing) d.close();
  };
  d.querySelector('#wholePack').onclick = () => {
    if (!writing) {
      d.close();
      document.getElementById('libraryRestore').click();
    }
  };
  async function preview(list) {
    if (!list.length) return;
    commit.disabled = true;
    files.disabled = true;
    if (local) local.disabled = true;
    stage.textContent = '正在核对文件与重复内容…';
    rows = [];
    generation = persistGeneration;
    try {
      if (list.reduce((n, f) => n + (f.size || 0), 0) > gatherCap) throw Error('文件超过 64 MiB，请分批导入');
      const seen = new Set(),
        warnings = [];
      let dup = 0;
      for (const s of studioBox()?.shots || []) {
        if (!d.open) return;
        const key = s.refIds[0];
        seen.add(await gatherKey(s.name, key ? await idb.get(key) : ''));
      }
      for (const file of list) {
        if (!d.open) return;
        try {
          const entries = await gatherRead(file);
          if (!entries.length) warnings.push(file.name + '：没有可提取的画面');
          for (const r of entries) {
            if (r.name.length > 200 && !r.note) r.note = r.name.slice(0, 1000);
            r.name = r.name.trim().slice(0, 200);
            if (!r.name) continue;
            const k = await gatherKey(r.name, r.data);
            if (seen.has(k)) {
              dup++;
              continue;
            }
            seen.add(k);
            rows.push(r);
          }
        } catch (e) {
          warnings.push(file.name + '：' + e.message);
        }
      }
      if (rows.reduce((sum, r) => sum + (r.data?.length || 0), 0) > gatherCap * 1.4)
        throw Error('预览图片总量过大，请分批导入');
      if (rows.length > 600) throw Error('超过 600 条新灵感，请拆成更小的文件');
      stage.innerHTML = `<div id="gatherResult"><strong>${rows.length} 条可追加 · ${dup} 条重复</strong>${warnings.map((w) => `<p role="alert">${esc(w)}</p>`).join('')}${rows.length ? `<div class="gatherList">${rows.map((r) => `<label><input type="checkbox" checked>${r.data ? '<img alt="预览">' : ''}<span>${esc(r.name)}<small>${esc(r.tags.join(' · '))}</small></span></label>`).join('')}</div><input id="sourceTags" placeholder="给这批加标签（选填）" maxlength="100">` : ''}</div>`;
      const checks = [...stage.querySelectorAll('[type=checkbox]')];
      checks.forEach((c, i) => {
        if (rows[i].data) c.nextElementSibling.src = rows[i].data;
      });
      stage.onchange = () => (commit.disabled = !checks.some((c) => c.checked));
      commit.disabled = !rows.length;
    } catch (e) {
      stage.textContent = e.message;
    } finally {
      files.disabled = false;
      if (local) local.disabled = false;
    }
  }
  files.onchange = () => {
    preview([...files.files]);
    files.value = '';
  };
  if (local)
    local.onchange = () => {
      if (local.value !== '') {
        const p = sources[Number(local.value)];
        preview([{ name: p.name, local: p }]);
        local.value = '';
      }
    };
  commit.onclick = async () => {
    if (writing || commit.disabled) return;
    writing = true;
    commit.disabled = true;
    d.inert = true;
    const choices = stage.querySelectorAll('[type=checkbox]'),
      selected = rows.filter((r, i) => choices[i].checked),
      tags = parseTagsInput(stage.querySelector('#sourceTags').value);
    try {
      await flushPersist();
      if (!idb.ready() || persistConflict || persistClearing || persistFailed || generation !== persistGeneration)
        throw Error('数据已变化或尚未保存，请重新预览');
      const arr = structuredClone(loadP()),
        box = arr.find((p) => p.id === STUDIO_BOX) || studioProject('瞬刻 · 灵感簿', STUDIO_BOX, arr),
        images = Object.create(null);
      for (const r of selected.reverse()) {
        const key = r.data ? uid() : '';
        if (key) images[key] = r.data;
        studioAppend(box, r.name, key, libraryTags([...r.tags, ...tags]));
        box.shots[0].note = r.note || '';
      }
      box.updatedAt = Date.now();
      if (!(await idb.importProjects(arr, persistExpected, images))) throw Error('另一页面修改了数据，请刷新后重试');
      persistExpected = JSON.stringify(arr);
      projectsCache = arr;
      notifyProjectChange();
      d.close();
      studioHome();
      if (draft) document.getElementById('idea').value = draft;
      toast('已追加 ' + selected.length + ' 条灵感');
    } catch (e) {
      stage.textContent = '导入未完成：' + e.message;
    } finally {
      d.inert = false;
      writing = false;
    }
  };
  if (initial) preview(initial);
}

function rediscover(items) {
  const d = stDialog('');
  d.classList.add('gather');
  const done = new Set(),
    used = new Set(),
    tags = new Map();
  const signature = (s) => s.name.trim().toLowerCase();
  for (const p of loadP())
    if (!p.demo && !p.assetPack && p.id !== STUDIO_BOX)
      for (const s of p.shots) {
        used.add(signature(s));
        if (s.done) done.add(signature(s));
      }
  for (const s of items)
    for (const t of libraryTags(s.studioTags)) {
      const key = tagKey(t);
      if (!tags.has(key)) tags.set(key, { title: t, shots: [] });
      tags.get(key).shots.push(s);
    }
  const groups = [...tags.values()].filter((x) => x.shots.length > 1).sort((a, b) => b.shots.length - a.shots.length);
  const loose = items.filter((s) => !used.has(signature(s))).reverse();
  if (loose.length) groups.push({ title: '还没放进分镜', shots: loose });
  const unfinished = items.filter((s) => used.has(signature(s)) && !done.has(signature(s)));
  if (unfinished.length) groups.push({ title: '列过计划，还没拍完', shots: unfinished });
  if (!groups.length) groups.push({ title: '再拍一次', shots: items.slice().reverse() });
  let at = 0;
  function show() {
    const group = groups[at % groups.length],
      start = (Math.floor(at / groups.length) * 3) % group.shots.length;
    const batch = group.shots.slice(start).concat(group.shots.slice(0, start)).slice(0, 3);
    d.innerHTML = `<small>灵感回看 · ${group.shots.length} 条</small><h2>${esc(group.title)}</h2><p>按共同标签或同名分镜回看。勾选想尝试的画面。</p><section class="gatherList">${batch.map((s) => `<label><input type="checkbox" checked>${studioPic(s.refIds[0])}<span>${esc(s.name)}<small>${done.has(signature(s)) ? '同名分镜已拍' : used.has(signature(s)) ? '已列入分镜' : '未见同名分镜'}</small></span></label>`).join('')}</section><div class="strow"><button id="endLook">关闭</button><button id="nextLook">换一组</button><button class="btn btn-primary" id="takeLook">用这组随拍</button></div>`;
    hydrateStudio(d);
    d.querySelector('#endLook').onclick = () => d.close();
    const next = d.querySelector('#nextLook');
    next.hidden = groups.length === 1 && group.shots.length <= 3;
    next.onclick = () => {
      at++;
      show();
    };
    d.querySelector('#takeLook').onclick = () => {
      const chosen = batch.filter((s, i) => d.querySelectorAll('input')[i].checked);
      if (chosen.length) {
        d.close();
        studioNew(chosen);
      }
    };
  }
  show();
}

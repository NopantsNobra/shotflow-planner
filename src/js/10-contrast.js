// Only the local full backup includes the private contact sheet.
async function takeBackup(projects) {
  const rows = [];
  for (const [i, p] of projects.entries())
    for (const [j, s] of (p.shots || []).entries()) {
      const take = p.studioTakes?.[s.id];
      if (!take?.key && !take?.note) continue;
      const photo = take.key ? await idb.get(take.key) : '';
      if (take.key && !photo) throw Error('成片缺失，备份中止');
      rows.push({ i, j, photo, note: take.note });
    }
  return rows;
}
function restoreTakes(rows, projects, images) {
  if (!Array.isArray(rows)) return;
  for (const { i, j, photo, note } of rows) {
    const p = projects[i],
      s = p?.shots?.[j];
    if (!Number.isInteger(i) || !Number.isInteger(j) || !s || (photo && !validBackupImage(photo)))
      throw Error('成片对照数据无效');
    const key = photo ? 'take-' + uid() : '';
    if (photo) images[key] = photo;
    p.studioTakes ??= {};
    p.studioTakes[s.id] = { key, note: String(note || '').slice(0, 300) };
  }
}
function takeButton(p) {
  const b = document.createElement('button');
  b.className = 'btn btn-ghost btn-sm';
  b.textContent = '成片对照';
  b.onclick = () => compareTake(p);
  return b;
}
function compareTake(p) {
  if (!p.shots.length) {
    toast('先添加分镜');
    return;
  }
  const d = stDialog(
    `<div class="strow"><h2>成片对照</h2><button id="endTake">关闭</button></div><select aria-label="选择分镜">${p.shots.map((s, i) => `<option value="${i}">${i + 1} · ${esc(s.name)}</option>`).join('')}</select><div id="takeBody"></div>`
  );
  d.classList.add('contrastDialog');
  const picker = d.querySelector('select'),
    body = d.querySelector('#takeBody');
  let index = 0,
    dirty = false,
    busy = false;
  function leave() {
    return !busy && (!dirty || confirm('放弃未保存的对照修改？'));
  }
  d.oncancel = (e) => {
    if (!leave()) e.preventDefault();
  };
  d.querySelector('#endTake').onclick = () => {
    if (leave()) d.close();
  };
  picker.onchange = () => {
    if (!leave()) {
      picker.value = String(index);
      return;
    }
    index = Number(picker.value);
    draw();
  };
  function draw() {
    dirty = false;
    const s = p.shots[index],
      take = p.studioTakes?.[s.id] || {};
    let key = take.key || '',
      photo = '';
    body.innerHTML = `<div class="compare"><div><small>最初的想法</small>${studioPic(s.refIds[0]) || `<strong>${esc(s.name)}</strong>`}<p>${esc(s.note || [s.position, s.light].filter(Boolean).join(' · '))}</p></div><div><small>我的实拍</small><div id="resultPhoto">${studioPic(key) || '<p>还没有成片</p>'}</div><label class="btn btn-ghost">选一张照片<input id="takePhoto" hidden type="file" accept="image/*"></label><button id="dropTake" ${key ? '' : 'hidden'}>移除</button></div></div><textarea id="takeNote" maxlength="300" placeholder="跟设想哪里不一样？（选填）">${esc(take.note)}</textarea><p id="takeTip">只存缩略图和短评，随整库备份保存，不进入客户文档或项目包。</p><button class="btn btn-primary" id="writeTake">保存对照</button>`;
    hydrateStudio(body);
    if(take.key){const ask=document.createElement('button');ask.className='btn btn-ghost';ask.textContent='准备复盘';ask.onclick=()=>{
    if(dirty||busy){body.querySelector('#takeTip').textContent='请先保存本次修改，再准备复盘。';return}
    outDialog([{name:'设想 · '+s.name.slice(0,194),note:s.note,refIds:s.refIds.slice(0,1)},{name:'实拍 · '+s.name.slice(0,194),note:take.note,refIds:[take.key]}],null,true);
    };body.append(ask)}
    const result = body.querySelector('#resultPhoto'),
      save = body.querySelector('#writeTake'),
      input = body.querySelector('#takePhoto'),
      remove = body.querySelector('#dropTake'),
      note = body.querySelector('#takeNote'),
      tip = body.querySelector('#takeTip');
    const lock = (x) => {
      busy = x;
      picker.disabled = save.disabled = remove.disabled = input.disabled = note.disabled = x;
    };
    note.oninput = () => (dirty = true);
    input.onchange = async () => {
      const f = input.files[0];
      if (!f) return;
      lock(true);
      try {
        photo = await studioImage(f, true);
        const img = new Image();
        img.src = photo;
        img.alt = '成片预览';
        result.replaceChildren(img);
        remove.hidden = false;
        dirty = true;
      } catch {
        tip.textContent = '无法读取，请换一张图片';
      } finally {
        lock(false);
        input.value = '';
      }
    };
    remove.onclick = () => {
      photo = key = '';
      dirty = true;
      result.textContent = '还没有成片';
      remove.hidden = true;
    };
    save.onclick = async () => {
      lock(true);
      try {
        if (!loadP().includes(p) || !idb.ready() || persistConflict) throw Error();
        if (photo) {
          key = 'take-' + uid();
          await idb.put(key, photo);
        }
        p.studioTakes ??= {};
        p.studioTakes[s.id] = { key, note: note.value.trim() };
        if (!(await studioSave(p))) throw Error();
        dirty = false;
        d.close();
        toast('已保存对照');
      } catch {
        tip.textContent = '保存未确认，请检查本机空间并备份';
      } finally {
        lock(false);
      }
    };
  }
  draw();
}

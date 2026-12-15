const exchangeSpec = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    format: { const: 'stillmark/1' },
    project: {
      type: 'object',
      properties: {
        name: { type: 'string', minLength: 1, maxLength: 120, pattern: '\\S' },
        theme: { type: 'string', minLength: 1, maxLength: 200, pattern: '\\S' },
        style: { type: 'string', minLength: 1, maxLength: 200, pattern: '\\S' },
        note: { type: 'string', minLength: 1, maxLength: 4000, pattern: '\\S' },
        location: { type: 'string', minLength: 1, maxLength: 120, pattern: '\\S' },
        timeZone: { type: 'string', minLength: 1, maxLength: 80, pattern: '\\S' },
        date: {
          type: 'string',
          minLength: 1,
          maxLength: 10,
          pattern: '^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$',
          format: 'date'
        },
        scenes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', minLength: 1, maxLength: 48, pattern: '^[A-Za-z][A-Za-z0-9_-]{0,47}$' },
              name: { type: 'string', minLength: 1, maxLength: 120, pattern: '\\S' },
              note: { type: 'string', minLength: 1, maxLength: 1000, pattern: '\\S' }
            },
            additionalProperties: false,
            required: ['id', 'name']
          },
          minItems: 0,
          maxItems: 150
        },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', minLength: 1, maxLength: 120, pattern: '\\S' },
              kind: { enum: ['服装道具', '器材'] },
              note: { type: 'string', minLength: 1, maxLength: 500, pattern: '\\S' }
            },
            additionalProperties: false,
            required: ['name']
          },
          minItems: 0,
          maxItems: 400
        },
        shots: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', minLength: 1, maxLength: 200, pattern: '\\S' },
              scene: { type: 'string', minLength: 1, maxLength: 48, pattern: '^[A-Za-z][A-Za-z0-9_-]{0,47}$' },
              note: { type: 'string', minLength: 1, maxLength: 1000, pattern: '\\S' },
              minutes: { type: 'integer', minimum: 5, maximum: 1440 },
              position: { type: 'string', minLength: 1, maxLength: 20, pattern: '\\S' },
              light: { type: 'string', minLength: 1, maxLength: 20, pattern: '\\S' },
              must: { type: 'boolean' },
              images: {
                type: 'array',
                items: {
                  type: 'string',
                  minLength: 1,
                  maxLength: 100,
                  pattern: '^images/[A-Za-z0-9_-]{1,80}\\.(jpg|png|webp)$'
                },
                minItems: 0,
                maxItems: 3,
                uniqueItems: true
              },
              date: {
                type: 'string',
                minLength: 1,
                maxLength: 10,
                pattern: '^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$',
                format: 'date'
              }
            },
            additionalProperties: false,
            required: ['name']
          },
          minItems: 1,
          maxItems: 600
        },
        schedule: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string', minLength: 1, maxLength: 200, pattern: '\\S' },
              date: {
                type: 'string',
                minLength: 1,
                maxLength: 10,
                pattern: '^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$',
                format: 'date'
              },
              start: { type: 'string', minLength: 1, maxLength: 5, pattern: '^([01][0-9]|2[0-3]):[0-5][0-9]$' },
              end: { type: 'string', minLength: 1, maxLength: 5, pattern: '^([01][0-9]|2[0-3]):[0-5][0-9]$' },
              note: { type: 'string', minLength: 1, maxLength: 1000, pattern: '\\S' }
            },
            additionalProperties: false,
            required: ['title', 'start', 'end']
          },
          minItems: 0,
          maxItems: 300
        },
        mood: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', minLength: 1, maxLength: 120, pattern: '\\S' },
              image: {
                type: 'string',
                minLength: 1,
                maxLength: 100,
                pattern: '^images/[A-Za-z0-9_-]{1,80}\\.(jpg|png|webp)$'
              },
              tags: {
                type: 'array',
                items: { type: 'string', minLength: 1, maxLength: 32, pattern: '\\S' },
                minItems: 0,
                maxItems: 20,
                uniqueItems: true
              }
            },
            additionalProperties: false,
            required: ['name']
          },
          minItems: 0,
          maxItems: 300
        }
      },
      additionalProperties: false,
      required: ['name', 'shots']
    },
    ideas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 200, pattern: '\\S' },
          tags: {
            type: 'array',
            items: { type: 'string', minLength: 1, maxLength: 32, pattern: '\\S' },
            minItems: 0,
            maxItems: 20,
            uniqueItems: true
          },
          note: { type: 'string', minLength: 1, maxLength: 1000, pattern: '\\S' },
          image: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
            pattern: '^images/[A-Za-z0-9_-]{1,80}\\.(jpg|png|webp)$'
          }
        },
        additionalProperties: false,
        required: ['name']
      },
      minItems: 1,
      maxItems: 600
    }
  },
  additionalProperties: false,
  required: ['format'],
  oneOf: [{ required: ['ideas'] }, { required: ['project'] }]
};
function checkExchange(x) {
  function visit(v, s, k) {
    const fail = (m) => {
      throw Error(k + '：' + m);
    };
    if (s.const !== undefined && v !== s.const) fail('应为 ' + s.const);
    if (s.enum && !s.enum.includes(v)) fail('应为 ' + s.enum.join(' 或 '));
    if (!s.type) return;
    if (s.type === 'array') {
      if (!Array.isArray(v) || v.length < s.minItems || v.length > s.maxItems)
        fail(`需要数组，数量 ${s.minItems}–${s.maxItems}`);
      if (s.uniqueItems && new Set(v).size !== v.length) fail('有重复项');
      v.forEach((item, i) => visit(item, s.items, k + '[' + i + ']'));
      return;
    }
    if (s.type === 'object') {
      if (!v || typeof v !== 'object' || Array.isArray(v)) fail('应为对象');
      for (const field of s.required) if (!Object.hasOwn(v, field)) fail('缺少 ' + field);
      for (const field of Object.keys(v)) {
        if (!Object.hasOwn(s.properties, field)) fail('不支持字段 ' + field);
        visit(v[field], s.properties[field], k + '.' + field);
      }
      return;
    }
    if (s.type === 'integer') {
      if (!Number.isInteger(v) || v < s.minimum || v > s.maximum) fail(`应为 ${s.minimum}–${s.maximum} 的整数`);
      return;
    }
    if (typeof v !== s.type) fail('类型应为 ' + s.type);
    if (s.type === 'string') {
      if (v.length > s.maxLength || !new RegExp(s.pattern).test(v) || v.trim() !== v)
        fail(`内容格式错误、首尾有空白或超过 ${s.maxLength} 个字符`);
      if (s.format === 'date' && (!Number.isFinite(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v))
        fail('日期不存在');
    }
  }
  visit(x, exchangeSpec, '$');
  if (Boolean(x.project) === Boolean(x.ideas)) throw Error('project 和 ideas 必须二选一');
  const paths = new Set();
  for (const row of x.ideas || x.project.mood || []) if (row.image) paths.add(row.image);
  const p = x.project;
  if (p) {
    const ids = new Set();
    for (const scene of p.scenes || []) {
      if (ids.has(scene.id)) throw Error('场景 id 重复：' + scene.id);
      ids.add(scene.id);
    }
    if (p.timeZone) {
      try {
        new Intl.DateTimeFormat('en', { timeZone: p.timeZone });
      } catch {
        throw Error('project.timeZone 须为有效 IANA 时区');
      }
    }
    p.shots.forEach((s, i) => {
      if (s.scene && !ids.has(s.scene)) throw Error(`project.shots[${i}].scene 找不到场景 ${s.scene}`);
      if (s.date && !p.date) throw Error('分镜指定日期时需要 project.date');
      for (const k of s.images || []) paths.add(k);
    });
    (p.schedule || []).forEach((s, i) => {
      if (!p.date || s.end <= s.start) throw Error(`schedule[${i}] 需要项目日期且结束时间须晚于开始时间`);
    });
  }
  if (paths.size > 100) throw Error('最多 100 张不同的图片');
  return paths;
}
const exchangeMiB = 1048576;
async function readExchange(file, extras = []) {
  const images = new Map(),
    decoder = new TextDecoder('utf-8', { fatal: true });
  let text,
    reader,
    total = 0;
  const zip = /\.zip$/i.test(file.name);
  if (!file.size || file.size > 64 * exchangeMiB) throw Error('文件为空或超过 64 MiB');
  try {
    if (zip) {
      const codec = globalThis.zip;
      reader = new codec.ZipReader(new codec.BlobReader(file), {
        useWebWorkers: false,
        useCompressionStream: false,
        strictness: 'strict',
        checkCrc32: true
      });
      for await (const e of reader.getEntriesGenerator()) {
        const k = !e.directory && !Array.from(e.filename).some(ch=>ch.charCodeAt(0)<32) && /^[^/\\:]+\.json$/i.test(e.filename) ? 'pack.json' : e.filename;
        if (e.encrypted || e.symlink || ![0, 8].includes(e.compressionMethod))
          throw Error('不支持加密、链接或此压缩方法');
        if (k === 'images/' && e.directory && !e.uncompressedSize) continue;
        if (k !== 'pack.json' && !/^images\/[A-Za-z0-9_-]{1,80}\.(jpg|png|webp)$/.test(k))
          throw Error('请将唯一的 JSON 放在 ZIP 根目录，图片放在 images/ 下（仅 jpg、png、webp）');
        if (
          !e.uncompressedSize ||
          e.uncompressedSize > (k === 'pack.json' ? 2 : 12) * exchangeMiB ||
          (total += e.uncompressedSize) > 64 * exchangeMiB
        )
          throw Error('空文件或超出大小限制：' + k);
        if (k === 'pack.json') {
          if (text !== undefined) throw Error('根目录有多份 JSON，请只保留一个项目或灵感清单');
          text = decoder.decode(await readArchiveEntry(e, e.uncompressedSize));
        } else {
          if (images.has(k) || images.size >= 100) throw Error('图片重名或过多');
          images.set(k, e);
        }
      }
    } else {
      if (file.size > 2 * exchangeMiB) throw Error('JSON 超出 2 MiB');
      text = decoder.decode(await file.arrayBuffer());
      total = file.size;
      for (const f of extras) {
        const k = 'images/' + f.name;
        if (images.has(k) || f.size > 12 * exchangeMiB || (total += f.size) > 64 * exchangeMiB)
          throw Error('重名或超限：' + k);
        images.set(k, f);
      }
    }
    if (!text) throw Error('缺少清单，请在 ZIP 根目录放一个 JSON 文件');
    let x;
    try {
      x = JSON.parse(text);
    } catch {
      throw Error('JSON 语法无效，请检查引号、括号与尾逗号');
    }
    const paths = checkExchange(x);
    for (const k of paths) if (!images.has(k)) throw Error('找不到图片：' + k);
    for (const [k, e] of images) {
      if (!paths.has(k)) throw Error('未引用图片：' + k);
      const bytes = zip ? await readArchiveEntry(e, e.uncompressedSize) : new Uint8Array(await e.arrayBuffer());
      const mime = 'image/' + (k.endsWith('.jpg') ? 'jpeg' : k.split('.').pop());
      validateArchiveImage(bytes, mime, { maxImageDimension: 16384, maxImagePixels: 40000000 });
      const blob = new Blob([bytes], { type: mime });
      const img = await createImageBitmap(blob);
      img.close();
      images.set(k, blob);
    }
    return { x, images, text };
  } finally {
    if (reader) await reader.close();
  }
}

// Only route by directory; the native reader still validates the entire archive.
async function isProjectArchive(file) {
  if (!/\.zip$/i.test(file.name)) return false;
  const limits = assetArchiveLimits();
  if (file.size > limits.maxArchiveBytes) throw Error('归档超过 128 MiB');
  const reader = boundedZip(file, archiveCodec(), limits);
  const required = new Set(['manifest.json', 'data.json']);
  try {
    let count = 0;
    for await (const e of reader.getEntriesGenerator()) {
      if (++count > limits.maxUniqueFiles + 1) throw Error('文件数量超限');
      required.delete(e.filename);
      if (!required.size) return true;
    }
    return false;
  } finally {
    await reader.close();
  }
}
async function exchangePreview(file, d) {
  const stage = d.querySelector('#exchangeSlot');
  stage.textContent = '正在校验…';
  try {
    if (await isProjectArchive(file)) {
      if (!d.open) return;
      d.close();
      await previewArchiveImport(file);
      return;
    }
    const { x, images } = await readExchange(file);
    if (!d.open) return;
    const p = x.project;
    stage.innerHTML = `<div id="exchangePreview"><strong>${p ? esc(p.name) : '灵感簿'}</strong><p>${p ? `${p.scenes?.length || 0} 个场景 · ${p.shots.length} 条分镜 · ${p.items?.length || 0} 件物品 · ${p.schedule?.length || 0} 条日程` : `${x.ideas.length} 条灵感`} · ${images.size} 张图片</p><details><summary>核对画面与字段</summary><ol>${(p?.shots||x.ideas).map(row=>`<li>${esc(row.name)}</li>`).join('')}</ol><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(JSON.stringify(x,null,2))}</pre></details><p>只追加，不覆盖。再次导入会新增副本。</p><button class="btn btn-primary">${p ? '追加项目' : '追加灵感'}</button></div>`;
    if (p && !p.date) {
      stage.querySelector('details').insertAdjacentHTML('beforebegin', `<label class="plan-date">首个拍摄日（可选）<input id="exchangeDate" type="date" min="1000-01-01" max="9999-12-31"></label><p class="muted">选好日期就按分镜顺序排时间。也可以先收下，稍后再定。</p>`);
    }
    const btn = stage.querySelector('button');
    btn.onclick = async () => {
      if (btn.disabled) return;
      btn.disabled = true;
      d.inert = true;
      d.oncancel = (e) => e.preventDefault();
      try {
        await flushPersist();
        if (!idb.ready() || persistConflict || persistFailed || persistClearing) throw Error('请先解决存储冲突或备份');
        const generation = persistGeneration,
          expected = persistExpected,
          all = structuredClone(loadP()),
          data = Object.create(null),
          map = new Map();
        for (const [path, blob] of images) {
          const id = uid();
          map.set(path, id);
          data[id] = await archiveDataURL(blob);
        }
        let project;
        if (p) {
          const field = stage.querySelector('#exchangeDate');
          if (field && !field.checkValidity()) throw Error('拍摄日期无效');
          const firstDay = p.date || field?.value || '';
          const model = {
            name: p.name,
            location: p.location,
            timeZone: p.timeZone,
            workspaceMode: 'professional',
            shootDate: firstDay,
            concept: { theme: p.theme, style: p.style, note: p.note },
            scenes: p.scenes,
            items: p.items,
            refs: [...map].map(([path, key]) => ({
              key,
              name: p.mood?.find((m) => m.image === path)?.name || path.slice(7)
            })),
            shots: p.shots.map((s, i) => ({
              ...s,
              ord: i,
              sceneId: s.scene,
              date: s.date || firstDay,
              duration: s.minutes || 10,
              mustShoot: s.must,
              refIds: (s.images || []).map((k) => map.get(k))
            })),
            schedule: (p.schedule || []).map((s) => ({ ...s, type: '其他', date: s.date || firstDay, timeLocked: true })),
            mood: (p.mood || []).map((m) => ({
              type: m.image ? 'image' : 'text',
              content: m.image ? map.get(m.image) : m.name,
              tags: m.tags,
              tag: m.tags?.[0] || ''
            }))
          };
          project = migrate(sanitizeProject(model));
          for (const date of shootDatesOf(project)) applyDay(project, date, null);
          all.push(project);
        } else {
          const box = all.find((b) => b.id === STUDIO_BOX) || studioProject('瞬刻 · 灵感簿', STUDIO_BOX, all);
          for (const row of [...x.ideas].reverse()) {
            studioAppend(box, row.name, map.get(row.image), row.tags || []);
            box.shots[0].note = row.note || '';
          }
          box.updatedAt = Date.now();
        }
        if (generation !== persistGeneration || !(await idb.importProjects(all, expected, data)))
          throw Error('数据有变化，请刷新核对');
        persistExpected = JSON.stringify(all);
        projectsCache = all;
        notifyProjectChange();
        d.close();
        if (project) await openProject(project.id);
        else studioHome();
        const pending = project?.shots.filter(s=>s.date&&!s.slot).length;
        toast(pending ? `已导入，还有 ${pending} 条未排下，请另选拍摄日` : '已追加到本机');
      } catch (e) {
        stage.textContent = e.message;
      } finally {
        d.inert = false;
        d.oncancel = null;
      }
    };
  } catch (e) {
    stage.textContent = '未导入：' + e.message;
  }
}

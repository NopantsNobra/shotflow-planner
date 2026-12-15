/* 构建一致性校验：确认 Stillmark.html 与 src/ 源码构建结果逐字节一致（CI 门禁）。
   用法：node scripts/verify-build.mjs
   不一致时说明有人直接改了 Stillmark.html 而未同步改 src/，退出码 1。
   期望产物由 scripts/assemble.mjs 计算（与 build.mjs 共享同一份拼接 + 版本注入逻辑）。 */
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleHtml, jsSegmentCount } from './assemble.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'Stillmark.html');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const actual = fs.readFileSync(OUT, 'utf8');
const expected = assembleHtml(pkg.version);
/* 换行符不参与一致性判定：Windows 检出的工作树是 CRLF，仓库规范形态是 LF，
   两者内容必须完全一致，但换行形态不应导致构建门禁误报。 */
const normalizeEol = (s) => s.replace(/\r\n/g, '\n');
if (normalizeEol(actual) === normalizeEol(expected)) {
  console.log(
    `[verify-build] ✅ Stillmark.html 与 src/ 源码一致（${jsSegmentCount()} 个 JS 段，APP_VERSION=${pkg.version}）`
  );
} else {
  console.error('[verify-build] ❌ Stillmark.html 与 src/ 源码不一致');
  console.error('[verify-build] 可能原因：直接修改了 Stillmark.html 而未同步 src/');
  console.error('[verify-build] 修复：先改 src/，再运行 node scripts/build.mjs');
  process.exit(1);
}

/* Independent artifact check: do not trust assembleHtml's own hash calculation.
   Also inspect the deployed copy, since CSP is enforced on the served bytes. */
function verifyStrictCsp(file) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const policy = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)">/i)?.[1];
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  if (!policy || !script) throw new Error(file + ': missing CSP meta or app script');

  const directives = new Map();
  for (const entry of policy
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)) {
    const [name, ...values] = entry.split(/\s+/);
    if (directives.has(name.toLowerCase())) throw new Error(file + ': duplicate CSP directive ' + name);
    directives.set(name.toLowerCase(), values.join(' '));
  }

  // HTML 解析阶段会把 \r\n / \r 规范化为 \n，浏览器按规范化后的字节计算 script hash。
  // 必须与 assemble.mjs 的 hash() 采用同一规范化，否则本机 autocrlf=true 的 CRLF checkout
  // 会让校验器算出与产物/浏览器不一致的 hash（假阳性）。
  const normalizedScript = script.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const hash = createHash('sha256').update(normalizedScript, 'utf8').digest('base64');
  const expectedScript = "'sha256-" + hash + "'";
  const required = {
    'default-src': "'none'",
    'script-src': expectedScript,
    'script-src-attr': "'none'",
    'object-src': "'none'",
    'base-uri': "'none'",
    'form-action': "'none'"
  };
  for (const [name, value] of Object.entries(required)) {
    if (directives.get(name) !== value) throw new Error(file + ': invalid ' + name + ' directive');
  }
  if (directives.has('script-src-elem') && directives.get('script-src-elem') !== expectedScript) {
    throw new Error(file + ': script-src-elem overrides the approved script hash');
  }

  if (html.includes('__APP_SCRIPT_HASH__') || html.includes('__PROPOSAL_SCRIPT_HASH__')) {
    throw new Error(file + ': unresolved CSP hash placeholder');
  }
  console.log('[verify-build] CSP hash verified independently: ' + file);
}

for (const file of ['Stillmark.html', 'shotflow-app/Stillmark.html']) verifyStrictCsp(file);

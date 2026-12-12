/* 版本号一致性校验：以 package.json 的 version 为唯一真源，检查文档标注的「当前版本」与之相符，
   并检查 package-lock.json 版本同步。SW cache（shotflow-vN）是独立序列（仅在缓存策略变更时 bump），
   由 sync:check 保证根目录与 shotflow-app/ 两端一致，不在此处强制等于版本号。
   用法：node scripts/verify-version.mjs   （CI 自动执行） */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
const version = pkg.version;

const problems = [];

// 1. package.json 与 package-lock.json 版本一致
if (lock.version !== version) problems.push(`package-lock.json 根版本 ${lock.version} ≠ package.json ${version}`);
if (lock.packages?.['']?.version !== version)
  problems.push(`package-lock.json packages[""] 版本 ${lock.packages?.['']?.version} ≠ ${version}`);

// 2. README / overview 中英四文件的「当前版本」标注都必须与 package.json 一致。
//    漏掉英文版曾导致对外口径停在上个版本而门禁全绿——四文件一起查，堵住该盲区。
const V = String.raw`(\d+(?:\.\d+)*)`; // 版本主体，不吞句尾的「.」
const versionMarks = [
  ['README.md', new RegExp(String.raw`\*\*v${V}\*\*（当前）`)],
  ['overview.md', new RegExp(String.raw`当前：v${V}`)],
  ['README.en.md', new RegExp(String.raw`\*\*v${V}\*\* \(current\)`)],
  ['overview.en.md', new RegExp(String.raw`Current: v${V}`)]
];
for (const [file, re] of versionMarks) {
  const m = read(file).match(re);
  if (!m) problems.push(`${file} 未找到当前版本标注（正则 ${re}）`);
  else if (m[1] !== version) problems.push(`${file} 当前版本 v${m[1]} ≠ package.json ${version}`);
}

// 3. SW cache 格式合法（shotflow-vN），两端一致由 sync:check 覆盖，此处校验格式与 MODULE_VERSIONS 同步
const dataJs = read('src/js/01-data.js');
const mvMatch = dataJs.match(/swCache:\s*'([^']+)'/);
if (!mvMatch) problems.push('src/js/01-data.js 未找到 MODULE_VERSIONS.swCache 常量（设置页展示的 SW 缓存版本真源）');
for (const p of ['shotflow-sw.js', 'shotflow-app/shotflow-sw.js']) {
  const m = read(p).match(/const CACHE\s*=\s*'([^']+)'/);
  if (!m) problems.push(`${p} 的 CACHE 常量格式非法（应为 shotflow-vN 或 shotflow-vN-N）`);
  else if (mvMatch && m[1] !== mvMatch[1])
    problems.push(`${p} 的 CACHE（${m[1]}）≠ MODULE_VERSIONS.swCache（${mvMatch[1]}），请同步 src/js/01-data.js`);
}

if (problems.length) {
  console.error('[verify-version] ❌ 版本一致性失败：');
  problems.forEach((p) => console.error('  - ' + p));
  console.error('[verify-version] 真源为 package.json 的 version；请同步上述位置');
  process.exit(1);
}
console.log(
  `[verify-version] ✅ 版本一致（v${version}，package.json / lock / README / overview 中英四文件；swCache=${mvMatch ? mvMatch[1] : '?'} 与 SW 两端同步）`
);

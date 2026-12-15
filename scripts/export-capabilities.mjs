/* 生成外部 Agent 可读取的能力声明。
   真源：应用版本、SW 及 kit/ 交换文件。
   用法：node scripts/export-capabilities.mjs [--check] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const checkOnly = process.argv.includes('--check');

const pkg = JSON.parse(read('package.json'));
const swCache = (read('shotflow-sw.js').match(/const CACHE\s*=\s*'([^']+)'/) || [])[1];
if (!swCache) {
  console.error('[capabilities] 无法读取 SW 缓存版本');
  process.exit(1);
}

const capabilities = {
  format: 'stillmark.agent-capabilities',
  version: 1,
  appVersion: pkg.version,
  swCache,
  commands: {
    ...JSON.parse(read('kit/commands.json')),
    api: 'window.Stillmark',
    methods: ['describe', 'open', 'read', 'propose'],
    guidePath: 'docs/commands.md',
    requiresHumanConfirmation: true
  },
  formats: {
    'stillmark/1': {
      kinds: ['ideas', 'project'],
      schemaPaths: ['kit/schema.json'],
      guidePath: 'docs/agent-guide.md',
      specPath: 'docs/asset-pack-format.md',
      examplePaths: ['kit/ideas.json', 'kit/project.json', 'kit/example.zip'],
      limits: { maxArchiveBytes: 67108864, maxJsonBytes: 2097152, maxImageBytes: 12582912, maxImages: 100 }
    }
  },
  ui: { entry: 'Stillmark.html', importAccept: ['.json', '.zip'], previewAndConfirm: true }
};

const target = path.join(ROOT, 'capabilities.json');
const text = JSON.stringify(capabilities, null, 2) + '\n';
/* 换行符不参与判定：Windows 检出为 CRLF、仓库规范形态为 LF，内容必须一致即可。 */
const normalizeEol = (s) => s.replace(/\r\n/g, '\n');
if (checkOnly) {
  const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
  if (normalizeEol(current) !== text) {
    console.error('[capabilities] 漂移：capabilities.json 与代码真源不一致，请运行 npm run capabilities:export');
    process.exit(1);
  }
  console.log('[capabilities] ✅ 与代码真源一致');
} else {
  fs.writeFileSync(target, text);
  console.log('[capabilities] 已生成 capabilities.json（v' + pkg.version + '）');
}

/* E2E 专用零依赖静态服务器：用 Node 内置 http/fs 提供仓库根目录静态文件，
   使 Playwright 在 http:// 源下运行（IndexedDB / Service Worker 需要安全源，file:// 不可用）。
   仅用于测试，不作为项目运行时依赖。 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = Number(process.env.E2E_PORT || 4173);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8'
};

let failNavigation=false;
const server = http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); res.end('bad request'); return; }
  // Test-only origin failure: the browser stays online while the navigation socket fails.
  if(req.method==='POST'&&urlPath==='/__e2e/navigation-failure'){
    failNavigation=new URL(req.url,'http://localhost').searchParams.get('enabled')==='1';
    res.writeHead(204);res.end();return;
  }
  if(failNavigation&&(urlPath==='/'||urlPath==='/Stillmark.html')){res.destroy();return;}
  const rel = urlPath === '/' ? 'Stillmark.html' : urlPath.replace(/^\/+/, '');
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) { res.writeHead(403); res.end('forbidden'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('not found'); return; }
    // Test-only legacy worker: v10-18 differs from the strict-CSP candidate only by cache name.
    // Use an alternate script URL with the same scope, then let the app register the current worker.
    if(urlPath==='/shotflow-sw.js'&&new URL(req.url,'http://localhost').searchParams.get('e2e-legacy')==='1'){
      const legacy=data.toString('utf8').replace(/const CACHE = '[^']+';/,"const CACHE = 'shotflow-v10-18';");
      res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'});
      res.end(legacy);return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[e2e-static] serving ${ROOT} at http://127.0.0.1:${PORT}`);
});

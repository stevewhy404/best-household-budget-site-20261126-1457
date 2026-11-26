// Kantong Rumah — serve.ts
// Server statis kecil untuk mencoba situs secara lokal:
//   node serve.ts            -> http://localhost:8080
//   node serve.ts --port 9000 -> http://localhost:9000
// Hanya melayani file di bawah app/; tanpa dependensi luar.

import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const appDir = join(here, 'app');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

let port = 8080;
const flag = process.argv.indexOf('--port');
if (flag !== -1 && process.argv[flag + 1]) port = Number(process.argv[flag + 1]) || 8080;

createServer((req, res) => {
  const raw = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const rel = raw === '/' ? 'index.html' : raw.replace(/^\/+/, '');
  const file = join(appDir, normalize(rel));
  if (!file.startsWith(appDir) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Tidak ditemukan: ' + raw);
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(file));
}).listen(port, () => {
  console.log('Kantong Rumah berjalan di http://localhost:' + port);
});

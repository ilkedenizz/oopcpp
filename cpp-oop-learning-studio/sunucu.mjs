// Yerel önizleme: npm start, sonra http://localhost:4173 . Başlıklar vercel.json'dan okunur.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(root, 'dist');
const rules = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).headers;
const type = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', wasm: 'application/wasm', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' };
export const serve = (port, dir = dist) => new Promise(ok => {
  const s = http.createServer((q, r) => {
    const url = decodeURIComponent(q.url.split('?')[0]), f = path.join(dir, url.endsWith('/') ? url + 'index.html' : url);
    for (const h of rules) if (new RegExp('^' + h.source + '$').test(url)) for (const { key, value } of h.headers) r.setHeader(key, value);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('Bulunamadı'); }
    r.setHeader('Content-Type', type[f.split('.').pop()] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
  }).listen(port, '127.0.0.1', () => ok(s));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = await serve(+process.env.PORT || 4173); console.log('http://localhost:' + s.address().port); }

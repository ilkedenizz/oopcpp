// web/ ve pwa/ klasörlerinden yayınlanacak dist/ klasörünü üretir. Ek paket gerektirmez.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url)), at = (...p) => path.join(root, ...p), out = at('dist');
const stop = m => { console.error('Build durdu: ' + m); process.exit(1); };

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(at('web'), out, { recursive: true });
for (const d of ['yazi', 'ikon', 'manifest.webmanifest']) fs.cpSync(at('pwa', d), path.join(out, d), { recursive: true });

// İçerik eksikse yayınlanmasın
const json = f => JSON.parse(fs.readFileSync(path.join(out, f), 'utf8'));
const topics = json('konular.json'), units = json('uniteler.json'), bugs = json('hatalar.json');
if (topics.length !== 129 || units.length !== 13 || bugs.length !== 9) stop(`13 ünite, 129 konu, 9 hata bekleniyordu; bulunan ${units.length}, ${topics.length}, ${bugs.length}`);
for (const t of topics) if (!t.lesson?.why?.length || !t.quiz?.length || !t.ex?.length) stop(`${t.id} konusunun dersi, sorusu veya alıştırması eksik`);

// index.html: claude.ai'ye özgü etiketlerin yerine site etiketleri
const desc = 'C++ ile nesne yönelimli programlamayı sıfırdan, Türkçe öğren: 13 ünite, 129 konu, görseller, sorular ve tarayıcıda çalışan kod alıştırmaları.';
let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const swap = (a, b) => { const n = html.replace(a, b); if (n === html) stop('index.html beklenen biçimde değil: ' + a); html = n; };
swap('<html lang="tr">', '<html lang="tr" data-site>');
swap(/<title>.*<\/title>/, '<title>C++ OOP Learning Studio</title>');
swap(/<meta name="claude:search"[^>]*>/, `<meta name="description" content="${desc}">
<meta property="og:title" content="C++ OOP Learning Studio">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta name="theme-color" content="#FFFFFF">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="ikon/ikon.svg" type="image/svg+xml">
<link rel="icon" href="ikon/ikon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="ikon/apple-180.png">
<meta name="apple-mobile-web-app-title" content="C++ OOP">`);
swap(/<link rel="preconnect"[^>]*>\s*<link rel="stylesheet" href="https:\/\/fonts[^>]*>/, '<link rel="stylesheet" href="yazi/yazi.css">');
if (/claude|https?:/i.test(html)) stop('index.html içinde dış adres kaldı');
fs.writeFileSync(path.join(out, 'index.html'), html);

// Service Worker: dosya listesi ve içeriğe bağlı sürüm numarası
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(out).map(f => path.relative(out, f).split(path.sep).join('/')).sort();
const big = /^derleyici\/(llvm-\d|kaynak)\.wasm$/, shell = files.filter(f => !big.test(f) && !/\.txt$/.test(f)).map(f => f === 'index.html' ? './' : f);
const hash = createHash('sha256'), sw = fs.readFileSync(at('pwa', 'sw.js'), 'utf8');
for (const f of files) hash.update(f).update(fs.readFileSync(path.join(out, f))); hash.update(sw);
fs.writeFileSync(path.join(out, 'sw.js'), sw.replace("'__SURUM__'", () => JSON.stringify(hash.digest('hex').slice(0, 12))).replace('__DOSYALAR__', () => JSON.stringify(shell)));

const size = files.reduce((a, f) => a + fs.statSync(path.join(out, f)).size, 0);
console.log(`dist/ hazır: ${files.length + 1} dosya, ${(size / 1e6).toFixed(1)} MB. 13 ünite, 129 konu, 9 hata.`);

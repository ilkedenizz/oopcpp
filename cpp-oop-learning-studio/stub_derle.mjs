// stub.c -> web/derleyici/ekle.wasm : node stub_derle.mjs <yowasp paket klasörü> <çıktı>
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [, , pkg, out] = process.argv;
const { commands } = await import(pathToFileURL(path.resolve(pkg, 'gen/bundle.js')));
const r = await commands['clang++'](['-x', 'c', '-O1', '-c', 'stub.c', '-o', 'stub.o'], { 'stub.c': fs.readFileSync(new URL('./stub.c', import.meta.url), 'utf8') });
const o = r['stub.o'], n = o.length + 2, leb = [0, 1, 2, 3, 4].map(i => (n >>> (7 * i)) & 127 | (i < 4 ? 128 : 0));
fs.writeFileSync(out, Buffer.concat([Buffer.from([0, 97, 115, 109, 1, 0, 0, 0, 0, ...leb, 1, 107]), Buffer.from(o)])); console.log(o.length);

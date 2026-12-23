// Derleyici işçisi: Clang/LLD (YoWASP, ISC lisansı) tarayıcının içinde çalışır; kod hiçbir yere gönderilmez.
const here = new URL('./', import.meta.url);
const PARTS = ['llvm-0.wasm', 'llvm-1.wasm', 'llvm-2.wasm', 'llvm-3.wasm'];
const TOTAL = 25_050_000;              // yalnızca ilerleme çubuğu için, yaklaşık bayt
let got = 0;
const native = globalThis.fetch.bind(globalThis);

// İndirilen parçalar bir sonraki açılış için tarayıcıda saklanır; saklanamazsa yeniden indirilir
const store = () => new Promise(ok => { try {
  const r = indexedDB.open('cpp-derleyici', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null);
} catch { ok(null); } });
const VER = 'v1:';
const HEAD = 16;                       // her parça, veriyi taşıyan boş bir wasm modülüdür; ilk 16 bayt onun başlığıdır
let dbp;
const piece = async name => {
  const db = await (dbp ||= store());
  const old = db && await new Promise(ok => { const q = db.transaction('p').objectStore('p').get(VER + name); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); });
  if (old) { got += old.byteLength; postMessage({ load: Math.min(.98, got / TOTAL) }); return old; }
  const r = await native(new URL(name, here)); if (!r.ok) throw new Error('indirilemedi: ' + name);
  const read = r.body.getReader(), list = [];
  for (;;) { const { done, value } = await read.read(); if (done) break; list.push(value); got += value.length; postMessage({ load: Math.min(.98, got / TOTAL) }); }
  const buf = await new Blob(list).slice(HEAD).arrayBuffer();
  if (db) try { db.transaction('p', 'readwrite').objectStore('p').put(buf, VER + name); } catch {}
  return buf;
};
const unzip = (bufs, type) => new Response(new Blob(bufs).stream().pipeThrough(new DecompressionStream('gzip')), { headers: { 'content-type': type } });

// Paketin istediği iki büyük dosya, sıkıştırılmış parçalardan verilir
globalThis.fetch = async (url, o) => {
  const n = String(url).split('/').pop();
  if (n === 'llvm.core.wasm') return unzip(await Promise.all(PARTS.map(piece)), 'application/wasm');
  if (n === 'llvm-resources.tar') return unzip([await piece('kaynak.wasm')], 'application/octet-stream');
  if (/^llvm\.core\d\.wasm$/.test(n)) return new Response(await (await native(url, o)).arrayBuffer(), { headers: { 'content-type': 'application/wasm' } });
  return native(url, o);
};

let tools;
const boot = () => tools ||= (async () => {
  const [{ commands }, stub] = await Promise.all([import('./clang.js'), native(new URL('ekle.wasm', here)).then(r => r.arrayBuffer()).then(b => b.slice(HEAD))]);
  await commands['clang++'](null, {}, { fetchProgress() {} });
  postMessage({ load: 1 });
  return { cxx: commands['clang++'], stub: new Uint8Array(stub) };
})();

const call = async (cxx, args, files) => {
  let err = ''; const dec = new TextDecoder();
  try { return { files: await cxx(args, files, { stdout: null, stderr: b => { if (b) err += dec.decode(b, { stream: true }); } }), err }; }
  catch (e) { return { files: null, err: err || String(e) }; }
};
onmessage = async ({ data }) => {
  try {
    const { cxx, stub } = await boot();
    if (data.boot) return;
    // Tanımsız davranışın yakalanabilen türleri programı durdurur
    const c = await call(cxx, ['-std=c++20', '-O0', '-Wall', '-fno-color-diagnostics', '-fsanitize=null,bounds,integer-divide-by-zero,signed-integer-overflow,return', '-fsanitize-trap=all', '-finstrument-function-entry-bare', '-c', 'kod.cpp', '-o', 'kod.o'], { 'kod.cpp': data.src });
    if (!c.files) return postMessage({ id: data.id, err: c.err });
    const l = await call(cxx, ['kod.o', 'ekle.o', '-Wl,-z,stack-size=1048576', '-Wl,--stack-first', '-o', 'kod.wasm'], { 'kod.o': c.files['kod.o'], 'ekle.o': stub });
    if (!l.files) return postMessage({ id: data.id, err: l.err });
    postMessage({ id: data.id, wasm: l.files['kod.wasm'], warn: c.err });
  } catch (e) { tools = null; postMessage({ id: data.id, fail: String(e?.message || e) }); }
};

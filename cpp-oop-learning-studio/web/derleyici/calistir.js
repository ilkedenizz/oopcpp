// Derlenen programı ayrı bir işçide çalıştırır; uzun sürerse sayfa bu işçiyi kapatır.
onmessage = async ({ data: { wasm, stdin } }) => {
  let mem, out = '', code = 0, threw = false, deep = false; const dec = new TextDecoder(), inp = new TextEncoder().encode(stdin || ''); let at = 0;
  const LIMIT = 20000, DEEP = 2000, v = () => new DataView(mem.buffer);
  class Exit { constructor(c) { this.c = c; } }
  const w = {
    fd_write(fd, iov, n, res) { let s = 0; for (let i = 0; i < n; i++) { const p = v().getUint32(iov + 8 * i, true), l = v().getUint32(iov + 8 * i + 4, true); out += dec.decode(new Uint8Array(mem.buffer, p, l), { stream: true }); s += l; } v().setUint32(res, s, true); if (out.length > LIMIT) { out = out.slice(0, LIMIT) + '\n…'; throw new Exit(-2); } return 0; },
    fd_read(fd, iov, n, res) { let s = 0; for (let i = 0; i < n; i++) { const p = v().getUint32(iov + 8 * i, true), l = v().getUint32(iov + 8 * i + 4, true), c = inp.subarray(at, at + l); new Uint8Array(mem.buffer, p, l).set(c); at += c.length; s += c.length; } v().setUint32(res, s, true); return 0; },
    environ_sizes_get(a, b) { v().setUint32(a, 0, true); v().setUint32(b, 0, true); return 0; }, environ_get: () => 0,
    args_sizes_get(a, b) { v().setUint32(a, 0, true); v().setUint32(b, 0, true); return 0; }, args_get: () => 0,
    clock_time_get(a, b, p) { v().setBigUint64(p, BigInt(Date.now()) * 1000000n, true); return 0; },
    random_get(p, n) { crypto.getRandomValues(new Uint8Array(mem.buffer, p, n)); return 0; },
    fd_fdstat_get(fd, p) { new Uint8Array(mem.buffer, p, 24).fill(0); v().setUint8(p, 2); return 0; },
    fd_prestat_get: () => 8, fd_close: () => 0, fd_seek: () => 70, proc_exit(c) { throw new Exit(c); }
  };
  let why = ''; Error.stackTraceLimit = DEEP + 1;
  try {
    const m = await WebAssembly.compile(wasm), imp = { wasi_snapshot_preview1: {}, ders: { firlatildi() { threw = true; }, derinlik() { if (new Error().stack.split('\n').length > DEEP) { deep = true; throw new Exit(0); } } } };
    for (const i of WebAssembly.Module.imports(m)) if (i.module === 'wasi_snapshot_preview1') imp[i.module][i.name] = w[i.name] || (() => 52);
    const x = await WebAssembly.instantiate(m, imp); mem = x.exports.memory; x.exports._start();
  } catch (e) {
    if (e instanceof Exit && !deep) code = e.c;
    else why = deep || e instanceof RangeError || /recursion|call stack/i.test(e.message) ? 'derin' : threw ? 'throw' : /unreachable/.test(e.message) ? 'ub' : /memory access/.test(e.message) ? 'bellek' : 'diger:' + e.message;
  }
  postMessage({ out, code, why });
};

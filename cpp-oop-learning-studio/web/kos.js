// Tarayıcıdaki derleyiciyi yönetir: bir kez açılır, her çalıştırmada kodu derler ve ayrı bir işçide yürütür.
window.Kos = (() => {
  const RUN_MS = 8000;
  let cc = null, seq = 0, ready = false; const wait = new Map(); let onLoad = () => {};
  const open = () => {
    if (cc) return cc;
    cc = new Worker('derleyici/derle.js', { type: 'module' });
    cc.onmessage = ({ data }) => {
      if (data.load !== undefined) { ready = data.load >= 1; onLoad(data.load); return; }
      wait.get(data.id)?.(data); wait.delete(data.id);
    };
    cc.onerror = e => { e.preventDefault?.(); fail(e.message || 'işçi başlatılamadı'); };
    return cc;
  };
  const fail = m => { for (const f of wait.values()) f({ fail: m }); wait.clear(); cc?.terminate(); cc = null; ready = false; };
  const exec = (wasm, stdin) => new Promise(ok => {
    const w = new Worker('derleyici/calistir.js');
    const end = r => { clearTimeout(t); w.terminate(); ok(r); };
    const t = setTimeout(() => end({ out: '', why: 'sure' }), RUN_MS);
    w.onmessage = e => end(e.data); w.onerror = e => end({ out: '', why: 'diger:' + (e.message || '') });
    w.postMessage({ wasm, stdin });
  });
  // Sık görülen Clang mesajlarının Türkçe karşılığı; özgün mesaj da yanında gösterilir
  const TR = [
    [/expected ';'/, 'Noktalı virgül eksik. Çoğu zaman bir önceki satırın sonunda unutulmuştur.'],
    [/expected '\}'|expected unqualified-id|extraneous closing brace/, 'Süslü parantezler eşleşmiyor olabilir. Her `{` için bir `}` say.'],
    [/expected '\)'/, 'Kapanan normal parantez eksik.'],
    [/expected expression/, 'Burada bir değer veya ifade bekleniyordu. Yarım kalmış bir satır olabilir.'],
    [/use of undeclared identifier '([^']+)'/, '`$1` adı tanınmıyor. Yazımı doğru mu, tanımlandı mı, bu blokta görünüyor mu?'],
    [/unknown type name '([^']+)'/, '`$1` diye bir tip bilinmiyor. Class henüz yazılmamış veya adı yanlış olabilir.'],
    [/no member named '([^']+)' in '([^']+)'/, '`$2` içinde `$1` adında bir üye yok. Ad farklı olabilir ya da henüz yazmadın.'],
    [/'([^']+)' is a (private|protected) member/, '`$1` dışarıya kapalı ($2). Class\'ın public işlemlerini kullan.'],
    [/no matching constructor for initialization of '([^']+)'/, '`$1` için bu argümanları alan bir constructor yok.'],
    [/constructor for '([^']+)' must explicitly initialize the (.+)/, '`$1` constructor\'ı bir parçayı başlatmıyor. Initializer list\'e bak.'],
    [/no matching (?:member )?function for call to '([^']+)'/, '`$1` için bu argümanlara uyan bir sürüm yok. Sayılarını ve tiplerini karşılaştır.'],
    [/variable type '([^']+)' is an abstract class|allocating an object of abstract class type '([^']+)'/, 'Bu class hâlâ abstract: tutulmamış bir `= 0` sözü var.'],
    [/'([^']+)' marked 'override' but does not override/, '`override` bir şeyi değiştirmiyor. Ad, parametreler ve sondaki `const` base ile aynı olmalı.'],
    [/cannot assign to|is not assignable/, 'Burada değiştirilemeyen bir şeye değer verilmeye çalışılıyor (`const` veya geçici değer).'],
    [/but function is not marked const|this' argument to member function/, 'const nesne üzerinden const olmayan bir fonksiyon çağrılıyor.'],
    [/ambiguous/, 'Derleyici iki eşit aday arasında kaldı. Hangisini istediğini açıkça yaz.'],
    [/cannot be narrowed/, 'Süslü parantez, bilgi kaybettiren dönüşüme izin vermez (narrowing).'],
    [/no viable conversion|cannot initialize|incompatible/, 'Tipler uyuşmuyor. Soldaki ve sağdaki tipi karşılaştır.'],
    [/redefinition of '([^']+)'/, '`$1` iki kez tanımlanmış.'],
    [/undefined symbol: (.+)/, '`$1` bildirilmiş ama gövdesi yazılmamış.'],
    [/non-void function does not return/, 'Fonksiyon değer döndürmeyi unutuyor: `return` eksik.'],
    [/member reference type '[^']+' is a pointer/, 'Bu bir pointer. Üyeye ulaşmak için `.` yerine `->` kullan.'],
    [/member reference type '[^']+' is not a pointer/, 'Bu bir pointer değil. `->` yerine `.` kullan.'],
    [/must be initialized|requires an initializer/, 'Bu ad baştan bir değere bağlanmalı (reference veya const).']
  ];
  const errors = text => {
    const r = [];
    for (const l of text.split('\n')) {
      const u = l.match(/wasm-ld.*?(undefined symbol: .+)$/), m = u ? ['', 0, u[1]] : l.match(/^kod\.cpp:(\d+):\d+: (?:fatal )?error: (.+)$/);
      if (!m) continue;
      const t = TR.find(([x]) => x.test(m[2])); const g = t && m[2].match(t[0]);
      r.push({ line: +m[1], raw: m[2], tr: t ? t[1].replace(/\$(\d)/g, (_, i) => g[i] ?? '') : '' });
    }
    return r.length ? r : [{ line: 0, raw: text.trim().slice(0, 400), tr: '' }];
  };
  return {
    get ready() { return ready; },
    set onLoad(f) { onLoad = f; },
    async run(src, stdin) {
      const id = ++seq;
      const r = await new Promise(ok => { wait.set(id, ok); try { open().postMessage({ id, src }); } catch (e) { fail(String(e)); } });
      if (r.fail) { if (cc) { cc.terminate(); cc = null; ready = false; } return { fail: r.fail }; }
      if (r.err !== undefined) return { errors: errors(r.err) };
      return await exec(r.wasm, stdin);
    }
  };
})();

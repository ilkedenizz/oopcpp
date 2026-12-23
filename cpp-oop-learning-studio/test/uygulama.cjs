// Tarayıcı testleri: npm run build && node test/uygulama.cjs [sayfa|akis|derleyici [parça/toplam]]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const W = path.join(__dirname, '../dist'), J = f => JSON.parse(fs.readFileSync(W + '/' + f));
const T = J('konular.json'), B = J('hatalar.json'), G = J('sahneler.json');
const ty = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm' };
const srv = http.createServer((q, r) => { const p = W + (q.url === '/' ? '/index.html' : q.url.split('?')[0]); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': ty[p.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(p)); }).listen(0);
const which = process.argv[2]; let bad = 0, good = 0; const errs = [];
const ok = (c, m) => { if (c) good++; else { bad++; console.log('  HATA:', String(m).slice(0, 300)); } };
const key = id => id.replace('.', '-');
const steps = t => ['anla', 'kod', ...(G.some(g => g.id === t.id) || ['7.1', '7.2', '9.7', '11.6', '12.5'].includes(t.id) ? ['gor'] : []), 'dene', 'yaz', 'ozet'];
(async () => {
  const b = await chromium.launch(), url = 'http://127.0.0.1:' + srv.address().port + '/';
  const open = async (hash = '', o = {}, init) => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, ...o }); const p = await c.newPage(); if (init) await p.addInitScript(init.f, init.a);
    p.on('console', m => m.type() === 'error' && !/fonts\.|ERR_TUNNEL|ERR_CONNECTION|ERR_CERT|ERR_NAME/.test(m.text() + m.location().url) && errs.push(p.url() + ' ' + m.text())); p.on('pageerror', e => errs.push(p.url() + ' ' + e.stack));
    p.on('response', r => r.status() >= 400 && r.url().startsWith(url) && errs.push(r.url() + ' ' + r.status()));
    await p.goto(url + hash); await p.waitForSelector('h1'); return p; };
  const go = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(40); };
  const S = p => p.evaluate(() => JSON.parse(localStorage.getItem('cpp-oop-ilerleme')));
  const act = (p, s) => p.locator(s).first().click();

  if (!which || which === 'sayfa') {
    const hs = ['hat', 'eksikler', 'hata-avi', 'test', 'ara', 'kaynaklar', ...Array.from({ length: 13 }, (_, i) => 'u' + (i + 1)), ...B.map(x => 'h' + x.n), ...T.flatMap(t => steps(t).map(s => `k${key(t.id)}-${s}`))];
    const set = new Set(hs), links = new Set();
    for (const width of [360, 400, 820, 1280]) {
      const p = await open('#hat', { viewport: { width, height: 800 } }); await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate(async hs => {
        const out = [], L = new Set();
        for (const h of hs) {
          location.hash = h; await new Promise(r => setTimeout(r, 12)); await new Promise(r => requestAnimationFrame(r));
          const m = document.getElementById('ana'), w = document.documentElement;
          if (w.scrollWidth > innerWidth) out.push([h, 'taşma ' + (w.scrollWidth - innerWidth)]);
          for (const e of m.querySelectorAll('p,h1,h2,h3,.say,.blok,.btn,.bx,button:not(.lines button),li')) { if (e.closest('.lines,.adim,.alan,pre')) continue; const q = e.getBoundingClientRect(); if (q.width && (q.right > innerWidth + 1 || q.left < -1)) { out.push([h, 'dışarıda ' + e.textContent.slice(0, 50)]); break; } }
          const c = m.cloneNode(true); c.querySelectorAll('code,pre,textarea,.src,.bv,.bx').forEach(e => e.remove()); const x = c.textContent;
          if (/\*\*|`|undefined|NaN|\[object|\bnull(?=[,\])])/.test(x.replace(/nullptr|undefined behavior/gi, ''))) out.push([h, 'ham işaret ' + (x.match(/.{20}(\*\*|`|undefined|NaN|\[object|\bnull(?=[,\])])).{10}/s) || [''])[0]]);
          for (const e of m.querySelectorAll('*')) if (e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12.9) { out.push([h, 'küçük yazı ' + e.textContent.slice(0, 30) + getComputedStyle(e).fontSize]); break; }
          for (const e of m.querySelectorAll('button,.btn,input,select')) if (!e.hidden && !e.closest('.lines') && e.getBoundingClientRect().height < 40) { out.push([h, 'küçük hedef ' + e.textContent + e.getBoundingClientRect().height]); break; }
          m.querySelectorAll('a').forEach(a => L.add(a.getAttribute('href')));
          if (!m.querySelector('h1')) out.push([h, 'başlık yok']);
        }
        return { out, L: [...L] };
      }, hs);
      r.L.forEach(l => links.add(l)); ok(!r.out.length, width + ' px: ' + r.out.length + ' sorun ' + JSON.stringify(r.out.slice(0, 8))); console.log(width, 'px', hs.length, 'sayfa');
      await p.context().close();
    }
    const broken = [...links].filter(l => { const h = l.slice(1); return l[0] !== '#' || !(set.has(h) || T.some(t => 'k' + key(t.id) === h)); });
    ok(!broken.length, 'bozuk bağlantı ' + broken); console.log(links.size, 'farklı iç bağlantı');
  }

  if (!which || which === 'akis') {
    // bütün soru kutuları: önce yanlış (ipucu), sonra yanlış (açıklama), yeniden sor, doğru
    let p = await open('#hat'); let nq = 0, na = 0;
    for (const t of T) { const k = key(t.id); await go(p, `k${k}-dene`);
      const r = await p.evaluate(({ k, n, opts }) => { const out = [], q = i => document.getElementById(`soru-${k}-${i}`), c = (i, o) => q(i).querySelector(`[data-o="${o}"]`).click();
        for (let i = 0; i < n; i++) { c(i, 1); if (!/İpucu:/.test(q(i).textContent) || /Doğru cevap:/.test(q(i).textContent)) out.push(i + ' ipucu'); c(i, 2 < opts[i] ? 2 : 0);
          if (opts[i] > 2 && !/Doğru cevap:/.test(q(i).textContent)) out.push(i + ' açıklama'); q(i).querySelector('[data-act=again]').click(); c(i, 0); if (!/Doğru\./.test(q(i).textContent)) out.push(i + ' doğru'); }
        const S = JSON.parse(localStorage.getItem('cpp-oop-ilerleme')); for (let i = 0; i < n; i++) if (S.quiz[`${k}-${i}`][0] !== 1) out.push(i + ' kayıt'); return out; }, { k, n: t.quiz.length, opts: t.quiz.map(q => q.opts.length) });
      nq += t.quiz.length; ok(!r.length, t.id + ' soru ' + r);
      // cevap yazılan alıştırmalar
      for (let i = 0; i < t.ex.length; i++) if (t.ex[i].k === 'soru') { na++; await go(p, `k${k}-yaz`);
        const m = await p.evaluate(({ i, ans }) => { const out = [], f = v => { document.getElementById('cevap').value = v; document.querySelector('.gorev form').requestSubmit(); }, tx = () => document.querySelector('.gorev').textContent;
          document.querySelector(`[data-act=exi][data-i="${i}"]`).click(); f('zzz'); if (!/Bir hakkın daha/.test(tx())) out.push('ipucu'); f('zzz'); if (!/Doğru cevap:/.test(tx())) out.push('açıklama'); document.querySelector('[data-act=exagain]').click(); f(ans); if (!/Doğru\./.test(tx())) out.push('kabul edilmedi ' + ans); return out; }, { i, ans: t.ex[i].ans }); ok(!m.length, t.id + ' alıştırma ' + i + ' ' + m); } }
    console.log(nq, 'soru,', na, 'cevap alıştırması'); let s = await S(p); ok(Object.keys(s.step).length === 129, 'adım kaydı'); await p.context().close();

    // görseller: her adım, ok sayısı
    p = await open('#hat'); let ns = 0;
    for (const g of G) { await go(p, `k${key(g.id)}-gor`); for (let i = 0; i < g.steps.length; i++) { ns++; const r = await p.evaluate(() => ({ t: document.querySelector('.anlat b').textContent, o: document.querySelectorAll('#sahne path').length, n: [...document.querySelectorAll('#sahne path')].some(e => /NaN/.test(e.getAttribute('d'))), w: document.querySelector('.ekran pre').textContent })); ok(r.t === `${i + 1} / ${g.steps.length}` && !r.n, g.id + ' adım ' + JSON.stringify(r)); if (i < g.steps.length - 1) await act(p, '#sahne ~ .row .main'); else ok(r.w.trim() === (g.out || '').trim(), g.id + ' çıktı ' + r.w + '|' + g.out); } }
    console.log(ns, 'görsel adımı'); await go(p, 'k7-2-gor'); await act(p, '[data-act=scplay]'); await p.waitForTimeout(4200); ok(await p.locator('.anlat b').first().textContent() === '2 / 8', 'oynat'); await act(p, '[data-act=scplay]');
    // deneme alanları
    await act(p, '[data-act=labp][data-i="4"]'); ok(/çalıştırılmadı/.test(await p.locator('.lab').textContent()), 'null dereference uyarısı');
    await act(p, '[data-act=labp][data-i="2"]'); await act(p, '[data-act=labp][data-i="4"]'); ok(/a artık 0/.test(await p.locator('.lab').textContent()), 'q ile a sıfırlanır');
    await go(p, 'k9-7-gor'); for (const i of ['new', 'open', 'new', 'new', 'close', 'close']) await act(p, `[data-act=labo][data-i="${i}"]`); ok((await p.locator('.lab .ekran pre').textContent()).trim() === '+a +b +c -c -b -a', 'ömür sırası');
    for (const h of ['k11-6-gor', 'k12-5-gor']) { await go(p, h); for (const v of ['1', '0']) for (const w of ['ref', 'kopya', 'obj']) { await p.selectOption('#lab-virt', v === '1' ? '0' : '1'); await p.selectOption('#lab-virt', v); await p.selectOption('#lab-via', w === 'ref' ? 'obj' : 'ref'); await p.selectOption('#lab-via', w); await act(p, '[data-act=labs][data-i="1"]'); const x = await p.locator('.lab .say').textContent(), d = w === 'obj' || (v === '1' && w === 'ref'); ok(d ? /Doğru\. Dog::speak/.test(x) : /Yanlış\. Animal::speak/.test(x), h + v + w + x); } }
    // satır açıklamaları ve başka örnek
    let nl = 0; for (const t of T) { await go(p, `k${key(t.id)}-kod`); const r = await p.evaluate(n => {  for (let i = 1; i < n; i++) { document.querySelector('.acik .main')?.click(); } const t = document.querySelector('.acik .small').textContent; document.querySelector('[data-act=alt]').click(); return { t, a: document.getElementById('baska')?.textContent.length > 100 }; }, t.lesson.lines.length); nl += t.lesson.lines.length; ok(r.t.endsWith(`${t.lesson.lines.length} / ${t.lesson.lines.length}`) && r.a, t.id + ' satır/alt ' + JSON.stringify(r)); }
    console.log(nl, 'satır açıklaması, 129 başka örnek'); await p.context().close();

    // kalıcılık: yenileme, eski kayıt, hesap veritabanı
    p = await open('#k7-1-ozet'); await act(p, '[data-act=done]'); await go(p, 'k7-1-yaz'); await act(p, '[data-act=exi][data-i="1"]'); await p.fill('textarea', 'int main() { return 5; }'); await p.reload(); await p.waitForSelector('h1');
    await act(p, '[data-act=exi][data-i="1"]'); ok(await p.inputValue('textarea') === 'int main() { return 5; }', 'taslak'); await go(p, 'k7-1'); ok(await p.locator('[data-adim=yaz]').count() === 1, 'kalınan adım'); await go(p, 'hat'); ok(/1 \/ 129/.test(await p.locator('.big').textContent()), 'öğrenildi yenilemede'); ok(/7\.1|7\.2/.test(await p.locator('.kapak p').textContent()), 'kaldığın yer'); await p.context().close();
    p = await open('#hat', {}, { f: () => { if (!localStorage['cpp-oop-ilerleme']) localStorage['cpp-oop-ilerleme'] = JSON.stringify({ done: { '1-1': [1, 5], '7-3': [1, 6] }, quiz: { '1-1-0': [1, 5], '7-3-0': [0, 6] }, bugs: { 1: [2, 7], 2: [1, 7] }, last: ['7.3', 8] }); } });
    ok(/2 \/ 129/.test(await p.locator('.big').textContent()), 'eski kayıt'); ok(/2 \/ 9/.test(await p.locator('.sayi').textContent()), 'eski hata kaydı'); await go(p, 'eksikler'); ok(/7\.3/.test(await p.locator('.eks').textContent()), 'eski yanlış eksiklerde'); await p.context().close();
    const fake = { f: () => { const K = 'sahte-db'; window.claude = { use: async n => n === 'user' ? { id: async () => 'u_test' } : { collection: c => ({ doc: d => ({ onSnapshot(f) { setTimeout(() => { const v = localStorage[K]; f({ exists: !!v, data: () => JSON.parse(v), metadata: {} }); }, 50); }, async set(v) { if (c !== 'data/users/u_test' || d !== 'progress') throw 1; localStorage[K] = JSON.stringify(v); } }) }) } }; } };
    p = await open('#k3-2-ozet', {}, fake); await p.waitForTimeout(150); await act(p, '[data-act=done]'); await p.waitForTimeout(1000); await p.evaluate(() => localStorage.removeItem('cpp-oop-ilerleme')); await p.goto(url + '#hat'); await p.reload(); await p.waitForTimeout(400); ok(/1 \/ 129/.test(await p.locator('.big').textContent()), 'yerel silinince hesaptan geri gelir'); await p.context().close();

    // karışık test
    p = await open('#test'); const all = T.reduce((a, t) => a + t.quiz.length, 0); const ptxt = () => p.locator('.dar').textContent(); ok((await ptxt()).includes(all + ' soru var'), 'havuz');
    await p.selectOption('#tur-sec', 'yildiz'); ok((await ptxt()).includes(T.filter(t => t.star).reduce((a, t) => a + t.quiz.length, 0) + ' soru var'), 'yıldız havuzu');
    for (let u = 1; u <= 13; u++) { await p.selectOption('#unite-sec', String(u)); const n = T.filter(t => t.star && t.unit === u).reduce((a, t) => a + t.quiz.length, 0); ok((await ptxt()).includes(n ? n + ' soru var' : 'soru yok'), 'ünite ' + u); }
    await p.selectOption('#tur-sec', 'yanlis'); ok(/yanlış cevapladığın soru yok/.test(await ptxt()), 'boş yanlış'); await p.selectOption('#tur-sec', 'hepsi'); await p.selectOption('#unite-sec', '7'); await act(p, '[data-act=start]');
    const seen = new Set(); for (let i = 0; i < 10; i++) { const q = await p.locator('[data-q]').first().getAttribute('data-q'); seen.add(q); ok(q.startsWith('7-'), 'ünite dışı ' + q); await act(p, `[data-o="${i < 3 ? 1 : 0}"]`); ok((i < 3 ? /Doğru cevap:/ : /Doğru\./).test(await p.locator('.quiz').textContent()), 'cevap ' + i); ok(await p.locator('.opts button:not(:disabled)').count() === 0, 'kilit'); await act(p, '[data-act=nextq]'); }
    ok(seen.size === 10, 'tekrar eden soru'); ok(await p.locator('h1').textContent() === '10 sorudan 7 doğru', 'sonuç'); await act(p, '[data-act=quit]'); await p.selectOption('#tur-sec', 'yanlis'); ok(/Bu seçimde 3 soru var/.test(await ptxt()), 'yanlışlar havuzu'); await p.reload(); await p.waitForSelector('#tur-sec'); await p.selectOption('#tur-sec', 'yanlis'); ok(/3 soru var/.test(await ptxt()), 'yenilemeden sonra yanlışlar');
    await act(p, '[data-act=start]'); for (let i = 0; i < 3; i++) { await act(p, '[data-o="0"]'); await act(p, '[data-act=nextq]'); } ok(await p.locator('h1').textContent() === '3 sorudan 3 doğru', 'yanlış testi'); await act(p, '[data-act=quit]'); await p.selectOption('#tur-sec', 'yanlis'); ok(/soru yok/.test(await ptxt()), 'havuz boşaldı');
    // arama
    await go(p, 'ara'); for (const [w, id] of [['dangling', '7.3'], ['OVERRIDE', '11.6'], ['yikilma sirasi', '9.7'], ['kopya', '9.12']]) { await p.fill('#arama', w); const x = await p.locator('#bulunan').textContent(); ok(x.includes(id), 'arama ' + w + ' ' + x.slice(0, 80)); } await p.fill('#arama', '<img src=x>'); ok(/bulunamadı/.test(await p.locator('#bulunan').textContent()), 'boş arama'); await p.context().close();
    // Hata Avı
    p = await open('#hata-avi'); for (const x of B) { await go(p, 'h' + x.n); const text = () => p.locator('#ana').textContent(); const wrong = x.code.findIndex((l, i) => l.trim() && !x.bad.flat().includes(i));
      ok(!/Neden\?/.test(await text()), x.n + ' çözüm baştan kapalı'); if (wrong >= 0) { await act(p, `[data-act=line][data-i="${wrong}"]`); ok(/hata yok/.test(await text()), x.n + ' yanlış satır'); } await act(p, '[data-act=hint]'); ok(/İpucu 1/.test(await text()), x.n + ' ipucu');
      for (const g of x.bad) await act(p, `[data-act=line][data-i="${g[0]}"]`); ok(/Buldun/.test(await text()), x.n + ' bulundu'); await act(p, '[data-act=fix][data-i="1"]'); ok(/Bu düzeltmez/.test(await text()), x.n + ' yanlış düzeltme'); await act(p, '[data-act=fix][data-i="0"]'); ok(/Neden\?/.test(await text()) && (await text()).includes('Doğru kod'), x.n + ' çözüm'); }
    ok(Object.values((await S(p)).bugs).filter(v => v[0] === 2).length === 9, 'dokuz hata kayıtlı'); await go(p, 'hata-avi'); ok((await p.locator('#ana').textContent()).split('Çözdün').length === 10, 'liste'); await p.context().close();
  }

  if (!which || which === 'derleyici') {
    const p = await open('#k7-1-yaz'); const t = T.find(t => t.id === '7.1'), i = 1, res = async () => { await p.waitForFunction(() => { const e = document.querySelector('.sonuc'); return e && e.textContent && !e.querySelector('.bar'); }, null, { timeout: 90000 }); return p.locator('.sonuc').textContent(); };
    const run = async (src) => { await p.fill('textarea', src); await act(p, '[data-act=run]'); await p.waitForTimeout(150); return res(); }; await act(p, `[data-act=exi][data-i="${i}"]`); let r, x = t.ex[i];
    r = await run('#include <iostream>\nint main() {\n  int a = 3\n  std::cout << a;\n}'); ok(/Derlenmedi/.test(r) && /Noktalı virgül/.test(r) && /3\. satır/.test(r), 'derleme hatası ' + r); await act(p, '[data-act=goline]'); ok(await p.evaluate(() => { const a = document.activeElement; return a.value.slice(a.selectionStart, a.selectionEnd); }) === '  int a = 3', 'satıra git');
    r = await run('#include <iostream>\nint main() { std::cout << 1; }'); ok(/fark var/.test(r), 'yanlış çıktı ' + r); r = await run('#include <iostream>\nint main() { std::cout << ' + JSON.stringify(x.out.trimEnd()) + '; }'); ok(x.must.length ? /istenen yol/.test(r) : true, 'kısa yol ' + r);
    r = await run('int main() { volatile unsigned i = 0; while (true) i = i + 1; }'); ok(/8 saniyede/.test(r), 'sonsuz döngü ' + r); r = await run('int main() { int* p = nullptr; return *p; }'); ok(/durduruldu/.test(r), 'null ' + r);
    r = await run('int f(int n) { return f(n) + 1; }\nint main() { return f(1); }'); ok(/2000 kattan/.test(r), 'sonsuz recursion ' + r);
    r = await run('#include <iostream>\nint t(int n) { return n == 0 ? 0 : n + t(n - 1); }\nint main() { std::cout << t(1500); }'); ok(/1125750/.test(r), 'derin ama biten recursion ' + r);
    await act(p, '[data-act=exhint]'); ok(await p.locator('.gorev > .say').count() === 1, 'ipucu');
    ok((await S(p)).ex['7-1-1'][0] === 0, 'denendi kaydı'); r = await run(x.sol); ok(/Doğru\./.test(r), 'çözüm ' + r); ok((await S(p)).ex['7-1-1'][0] === 1, 'kendi çözdü kaydı'); ok(await p.locator('.gorev .main:text("Sonraki alıştırma")').count() === 1, 'sonraki');
    // çözüme bakarak bitirme, sonra konu kendiliğinden biter
    await act(p, '[data-act=exi][data-i="2"]'); await act(p, '[data-act=run]'); await p.waitForTimeout(150); await res(); await act(p, '[data-act=exsol]'); r = await run(t.ex[2].sol); ok(/Eksiklerim/.test(r) && (await S(p)).ex['7-1-2'][0] === 2, 'çözüme bakıldı');
    await act(p, '[data-act=exi][data-i="0"]'); await p.fill('#cevap', t.ex[0].ans); await act(p, '.gorev form .main'); await go(p, 'k7-1-dene'); for (let q = 0; q < t.quiz.length; q++) await act(p, `#soru-7-1-${q} [data-o="0"]`); ok((await S(p)).done['7-1']?.[0] === 1, 'kendiliğinden öğrenildi'); await go(p, 'eksikler'); ok(/çözüme bakarak/.test(await p.locator('.eks').textContent()), 'eksiklerde');
    // klavye
    await go(p, 'k7-2-kod'); await act(p, '[data-act=play]'); await p.fill('textarea', 'int main() {'); await p.locator('textarea').press('End'); await p.locator('textarea').press('Enter'); ok((await p.inputValue('textarea')) === 'int main() {\n    ', 'girinti'); await p.keyboard.press('Tab'); ok((await p.inputValue('textarea')).endsWith('        '), 'tab'); await p.keyboard.press('Escape'); await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.tagName) !== 'TEXTAREA', 'esc+tab çıkar');
    // bütün çözümler ve başlangıç kodları, tarayıcı derleyicisiyle
    const jobs = []; for (const t of T) { t.ex.forEach((x, j) => { if (x.k !== 'soru') jobs.push([`${t.id} çözüm ${j + 1}`, x.sol, x.stdin, x.out, 1, x.must], [`${t.id} başlangıç ${j + 1}`, x.start, x.stdin, x.out, 0, x.must]); }); if (t.code.run) jobs.push([t.id + ' örnek', t.code.full, t.code.stdin, t.code.out, 1]); jobs.push([t.id + ' başka', t.alt.full, t.alt.stdin, t.alt.out, 1]); }
    if (process.argv[3]) { const [a, n] = process.argv[3].split('/').map(Number); jobs.splice(0, jobs.length, ...jobs.filter((_, i) => i % n === a)); }
    console.log(jobs.length, 'program'); const t0 = Date.now(), n = l => l.trimEnd().split('\n').map(x => x.trimEnd()).join('\n'), th = []; let c = 0;
    for (const [name, src, stdin, out, want, must] of jobs) { const r = await p.evaluate(([s, i]) => Kos.run(s, i ? i + '\n' : ''), [src, stdin]); const same = !r.fail && !r.errors && !r.why && !r.code && n(r.out) === n(out || ''); if (r.why === 'throw' && want) th.push(name); else ok(want ? same : !same || !must.every(m => new RegExp(m).test(src.replace(/\/\/[^\n]*/g, ''))), name + ' ' + JSON.stringify(r).slice(0, 200)); if (must && want) ok(must.every(m => new RegExp(m).test(src.replace(/\/\/[^\n]*/g, ''))), name + ' must'); if (++c % 100 === 0) console.log(c, Math.round((Date.now() - t0) / 1000) + ' sn'); }
    console.log('catch gerektirdiği için burada çalışmayanlar:', th.join(', ') || 'yok');
  }
  ok(!errs.length, 'konsol: ' + errs.length + ' ' + errs.slice(0, 4).join(' || ')); console.log(good, 'kontrol geçti,', bad, 'hata'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(2); });

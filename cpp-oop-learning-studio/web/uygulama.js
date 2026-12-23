{
const main = document.getElementById('ana');
const esc = Gorsel.esc;
// Metin içindeki `kod`, **kalın** ve *eğik* işaretleri
const md = s => String(s).split(/(`[^`]+`)/).map(p => p[0] === '`' && p.length > 2 ? `\u0001${esc(p.slice(1, -1))}\u0002`
  : esc(p)).join('').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(“"])\*([^*\s\u0001\u0002][^*\u0001\u0002]*?)\*(?=[\s.,;:)”"'?!]|$)/g, '$1<i>$2</i>')
  .replace(/\*\*/g, '').replace(/\u0001/g, '<code>').replace(/\u0002/g, '</code>');
const KW = /^(alignas|auto|bool|break|case|catch|char|class|const|constexpr|continue|default|delete|do|double|else|enum|explicit|extern|false|final|float|for|if|inline|int|long|namespace|new|nullptr|operator|override|private|protected|public|return|short|signed|sizeof|static|static_cast|struct|switch|template|this|throw|true|try|typedef|typename|unsigned|using|virtual|void|while)$/;
const paint = src => src.replace(/(\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])')|(^[ \t]*#\w+)|([A-Za-z_]\w*)|(\b\d[\w.']*)|([^A-Za-z_"'/#\d]+|[\s\S])/gm,
  (m, com, str, pre, id, num) => com ? `<span class="${/SEN YAZ/.test(m) ? 'todo' : 'com'}">${esc(m)}</span>` : str ? `<span class="str">${esc(m)}</span>`
    : pre || (id && KW.test(id)) ? `<span class="kw">${esc(m)}</span>` : num ? `<span class="num">${esc(m)}</span>` : esc(m));
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/’/g, "'");
const key = id => id.replace('.', '-');
// Seçenek sırası her soruda sabit kalsın diye sorunun adından üretilir
const order = (n, seed) => {
  let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) + 13 | 0; const j = (h >>> 0) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const STEPS = [['anla', 'Anla'], ['kod', 'Kodu incele'], ['gor', 'Gör'], ['dene', 'Dene'], ['yaz', 'Yaz'], ['ozet', 'Özet']];
let T = [], U = [], B = [], G = [], byId = {}, NEX = 0;
let ui = { q: '', test: null, bug: {}, unit: '0', kind: 'hepsi', ans: {}, line: {}, all: {}, alt: {}, exi: {}, ex: {}, sc: {}, lab: {}, open: {}, res: {}, cur: '' };

/* ---- ilerleme: her kayıt [değer, zaman]; birleştirmede yeni olan kalır ----
   done 1 öğrenildi · quiz 1 ilk denemede doğru, 2 yanlıştan sonra doğru, 0 yanlış
   note konuya yazılan not · test biten karışık test: "doğru toplam ünite tür"
   ex 1 kendisi çözdü, 2 çözüme bakarak bitirdi, 0 denedi · step konuda kalınan adım */
const MAPS = ['done', 'quiz', 'bugs', 'ex', 'step', 'note', 'test'], TEXT = ['step', 'note', 'test'];
const KEYS = /^[\d-]{1,14}$/;
const EMPTY = () => ({ done: {}, quiz: {}, bugs: {}, ex: {}, step: {}, note: {}, test: {}, last: ['', 0] });
let S = EMPTY(), saveState = 'local', saveFail = false;
const merge = (a, b) => {
  if (!b || typeof b !== 'object') return a;
  for (const k of MAPS) for (const [i, v] of Object.entries(b[k] || {}))
    if (KEYS.test(i) && Array.isArray(v) && Number.isInteger(v[1]) && typeof v[0] === (TEXT.includes(k) ? 'string' : 'number') && (!a[k][i] || v[1] > a[k][i][1])) a[k][i] = [v[0], v[1]];
  if (Array.isArray(b.last) && Number.isInteger(b.last[1]) && b.last[1] > a.last[1]) a.last = [String(b.last[0]), b.last[1]];
  return a;
};
const LS = 'cpp-oop-ilerleme', LD = 'cpp-oop-taslak';
let draft = {};
try { merge(S, JSON.parse(localStorage.getItem(LS) || 'null')); } catch {}
try { draft = JSON.parse(localStorage.getItem(LD) || '{}') || {}; } catch {}
const saveDraft = () => { try { localStorage.setItem(LD, JSON.stringify(draft)); } catch {} };
const put = (k, i, v) => { S[k][i] = [v, Date.now()]; save(); };
const val = (k, i) => S[k][i]?.[0];
const isDone = id => !!val('done', key(id));
let ref = null, timer = 0, writing = false, dirty = false;
const SITE = 'site' in document.documentElement.dataset;   // herkese açık site; claude.ai içindeki sürümde yok
const keep = () => {
  // Aynı tarayıcıda açık başka bir sekmenin kaydı ezilmesin
  try { merge(S, JSON.parse(localStorage.getItem(LS) || 'null')); } catch {}
  try { localStorage.setItem(LS, JSON.stringify(S)); saveFail = false; } catch { saveFail = true; }
};
const save = () => {
  keep(); if (saveFail) showSave();
  dirty = true; clearTimeout(timer); timer = setTimeout(push, 700);
};
const push = async () => {
  if (!ref || writing || !dirty) return;
  writing = true; dirty = false;
  try { await ref.set(JSON.parse(JSON.stringify(S))); saveState = 'account'; }
  catch { dirty = true; saveState = 'local'; }
  writing = false; showSave();
  if (dirty && saveState === 'account') push();
};
const showSave = () => { const e = document.getElementById('kayit'); if (e) e.textContent = saveText(); };
const saveText = () => saveFail ? 'Bu tarayıcı kayda izin vermiyor. Sayfayı kapatınca ilerlemen silinir.' : SITE ? 'İlerlemen yalnızca bu tarayıcıda saklanıyor. Başka kimse görmez.' : saveState === 'account' ? 'İlerlemen hesabına kaydediliyor.' : 'İlerlemen şimdilik bu tarayıcıda tutuluyor.';
const connect = async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = db && user && await user.id();
    if (!id) return;
    const r = db.collection('data/users/' + id).doc('progress');
    r.onSnapshot(s => {
      if (s.metadata?.fromCache) return;             // sunucudan yanıt gelmeden yazma
      const before = JSON.stringify(S);
      merge(S, s.exists ? s.data() : null);
      const first = !ref; ref = r; saveState = 'account'; showSave();
      if (before !== JSON.stringify(S)) {
        try { localStorage.setItem(LS, JSON.stringify(S)); } catch {}
        if (/^(|hat|u\d+|hata-avi|eksikler)$/.test(location.hash.slice(1))) render(false);
      }
      const has = MAPS.some(k => Object.keys(S[k]).length) || S.last[1];
      if (first && has && JSON.stringify(S) !== JSON.stringify(s.exists ? merge(EMPTY(), s.data()) : EMPTY())) { dirty = true; push(); }
    }, () => { saveState = 'local'; showSave(); });
  } catch {}
};

/* ---- konunun durumu ---- */
const quizLeft = t => t.quiz.filter((_, i) => !val('quiz', key(t.id) + '-' + i)).length;
const exLeft = t => t.ex.filter((_, i) => !val('ex', key(t.id) + '-' + i)).length;
const sceneOf = id => G.find(s => s.id === id);
const labOf = id => ({ '7.1': 'pointer', '7.2': 'pointer', '9.7': 'omur', '11.6': 'secim', '12.5': 'secim' })[id];
const stepsOf = t => STEPS.filter(([k]) => k !== 'gor' || sceneOf(t.id) || labOf(t.id));
// Sorularının ve alıştırmalarının hepsi bitince konu kendiliğinden öğrenildi olur
const autoDone = t => { if (!isDone(t.id) && !quizLeft(t) && !exLeft(t)) { put('done', key(t.id), 1); return true; } };
const weak = t => {
  const r = [], k = key(t.id);
  t.quiz.forEach((_, i) => { const v = val('quiz', k + '-' + i); if (v === 0 || v === 2) r.push(['dene', v ? 'Bir soruyu ilk denemede yanlış yaptın' : 'Yanlış cevaplanmış soru var']); });
  t.ex.forEach((_, i) => { const v = val('ex', k + '-' + i); if (v === 0 || v === 2) r.push(['yaz', v ? `Alıştırma ${i + 1} çözüme bakarak bitti` : `Alıştırma ${i + 1} çözülmedi`]); });
  return r;
};
const next = () => { const l = byId[S.last[0]]; if (l && !isDone(l.id)) return l; const from = l ? T.indexOf(l) : 0; return T.slice(from).find(t => !isDone(t.id)) || T.find(t => !isDone(t.id)); };

/* ---- parçalar ---- */
const star = t => t.star ? ' <span class="star" title="Zorlanabileceğin konu">★</span>' : '';
const codeBox = (label, src, out, copy) => `<div class="code"><header><span>${label}</span>${copy ? `<button data-act="copy" data-id="${copy}">Kopyala</button>` : ''}</header><pre tabindex="0"><code>${paint(src)}</code></pre>${out ? `<pre class="out" tabindex="0">${esc(out)}</pre>` : ''}</div>`;
const quizBox = (t, i, where) => {
  const q = t.quiz[i], qid = key(t.id) + '-' + i, a = ui.ans[where + qid] || [], right = a.includes(0), end = right || a.length > (where === 'k' ? 1 : 0);
  return `<div class="quiz" id="soru-${qid}"><p class="ask">${md(q.q)}</p>${q.code ? `<div class="code"><pre tabindex="0"><code>${paint(q.code)}</code></pre></div>` : ''}
  <div class="opts">${order(q.opts.length, qid).map(o => { const hit = end && o === 0, no = o && a.includes(o); return `<button data-act="answer" data-q="${qid}" data-o="${o}" data-w="${where}" ${end || no ? 'disabled' : ''} class="${hit ? 'ok' : no ? 'no' : ''}"><span>${md(q.opts[o])}</span>${hit ? '<small>Doğru</small>' : no ? '<small>Senin cevabın</small>' : ''}</button>`; }).join('')}</div>
  <div role="status">${!end && a.length ? `<div class="say"><b>Henüz değil. İpucu:</b> ${md(q.hint)}<br>Bir kez daha dene.</div>` : ''}
  ${end ? `<div class="say ${right ? 'g' : 'r'}"><b>${right ? 'Doğru.' : `Doğru cevap: ${md(q.opts[0])}.`}</b> ${md(q.why)}</div>` : ''}</div>
  ${end && where === 'k' ? `<div class="row"><button data-act="again" data-q="${qid}">Yeniden sor</button>${right ? '' : `<button data-act="alt" data-id="${t.id}">Başka örnekle anlat</button>`}</div>` : ''}</div>`;
};
// Kod yazma alanı: renkli metin altta, düzenlenen metin üstte durur
const edBox = (k, start, stdin, main = 'Çalıştır') => {
  const src = draft[k] ?? start;
  return `<div class="ed" data-ed="${k}"><header><span>${stdin ? `Girdi: <code>${esc(stdin.trim())}</code>` : 'Kodun'}</span><button data-act="reset2" data-k="${k}">Başa dön</button></header>
  <div class="yaz"><pre class="no" aria-hidden="true">${nums(src)}</pre><div class="alan"><pre aria-hidden="true"><code>${paint(src)}\n</code></pre><textarea data-k="${k}" aria-label="C++ kodu" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off">${esc(src)}</textarea></div></div>
  <div class="tus" role="group" aria-label="Kod işaretleri">${['    ', '{', '}', '(', ')', ';', '<', '>', '"', '&', '*', ':', '='].map(c => `<button data-act="ins" data-c="${esc(c)}" aria-label="${c.trim() ? esc(c) + ' ekle' : 'Girinti ekle'}">${c.trim() ? esc(c) : 'Tab'}</button>`).join('')}</div>
  <div class="row alt"><button class="main" data-act="run" data-k="${k}">${main}</button><span class="small">Kod bu tarayıcıda derlenir.${Kos.ready ? '' : ' İlk çalıştırmada derleyici indirilir (yaklaşık 25 MB).'}</span></div>
  <div class="sonuc" id="r-${k}" role="status">${resBox(k)}</div></div>`;
};
const nums = src => src.split('\n').map((_, i) => i + 1).join('\n');
const edInfo = k => { const [a, b, c] = k.split('_'), t = byId[a.replace('-', '.')]; return b === 'e' ? { t, x: t.ex[+c], i: +c, start: t.ex[+c].start, stdin: t.ex[+c].stdin } : b === 'm' ? { t, start: t.code.full, stdin: t.code.stdin } : { t, start: t.alt.full, stdin: t.alt.stdin }; };
const WHY = {
  sure: 'Program 8 saniyede bitmedi ve durduruldu. Döngünün koşulu hiç yanlış olmuyor olabilir.',
  derin: 'Bir fonksiyon kendini 2000 kattan fazla çağırdı ve program durduruldu. Recursion\'ın base case\'i eksik olabilir ya da fonksiyon farkında olmadan kendini çağırıyordur.',
  ub: 'Program çalışırken durduruldu: geçersiz bir işlem yapıldı. Null pointer, dizi sınırı, sıfıra bölme veya taşma ara.',
  bellek: 'Program geçersiz bir bellek adresine gitti. Pointer\'larını ve sınırlarını denetle.',
  throw: 'Bir exception fırlatıldı ve program durdu. Bu tarayıcı derleyicisi `catch` bölümünü çalıştıramıyor; bilgisayarındaki derleyicide çalışır.'
};
const lines = s => s.trimEnd().split('\n').map(l => l.trimEnd());
const resBox = k => {
  const r = ui.res[k]; if (!r) return '';
  if (r.wait) return `<p>${esc(r.wait)}</p><div class="bar"><i style="width:${r.pct || 4}%"></i></div>`;
  const { x } = edInfo(k);
  if (r.fail) return `<div class="say r"><b>Derleyici açılamadı.</b> İnternet bağlantını kontrol edip yeniden dene. Kodun denenmedi.</div>${x ? `<p>Beklenen çıktı:</p><pre class="out">${esc(x.out)}</pre>` : ''}`;
  if (r.errors) return `<div class="say r"><b>Derlenmedi.</b> ${r.errors.length > 1 ? 'İlk hatadan başla; sonrakiler çoğu zaman onun sonucudur.' : 'Mesajı oku, satıra bak.'}</div>${r.errors.slice(0, 3).map(e => `<div class="hata">${e.line ? `<button data-act="goline" data-k="${k}" data-l="${e.line}">${e.line}. satır</button>` : ''}<div>${e.tr ? `<p>${md(e.tr)}</p>` : ''}<code>${esc(e.raw)}</code></div></div>`).join('')}`;
  const why = r.why ? `<div class="say r">${md(WHY[r.why] || 'Program beklenmedik biçimde durdu.')}</div>` : r.code ? `<div class="say r">Program ${r.code} koduyla bitti.</div>` : '';
  const out = `<p class="small">Ekran çıktısı</p><pre class="out" tabindex="0">${esc(r.out) || '(hiçbir şey yazdırılmadı)'}</pre>`;
  if (!x) return why + out;
  if (r.ok) return `<div class="say g"><b>Doğru.</b> ${val('ex', key(edInfo(k).t.id) + '-' + edInfo(k).i) === 2 ? 'Çözüme baktığın için bu alıştırma Eksiklerim sayfasında tekrar önerilecek.' : 'Kod derlendi ve beklenen çıktıyı verdi.'}</div>${out}`;
  if (r.why || r.code) return why + out;
  if (r.must) return `<div class="say r">${x.k === 'duzelt' ? '<b>Çıktı doğru görünüyor, ama istenen düzeltme kodda yok.</b> Bellek hatası olan bir program da doğru çıktı verebilir. Görevi yeniden oku; takıldıysan ipucunu aç.' : '<b>Çıktı doğru, ama istenen yol kullanılmamış.</b> Görevi yeniden oku; takıldıysan ipucunu aç.'}</div>${out}`;
  const a = lines(r.out), b = lines(x.out), d = b.findIndex((l, i) => l !== a[i]), n = d < 0 ? b.length : d;
  return `<div class="say r"><b>Henüz değil.</b> ${n + 1}. satırda fark var: beklenen <code>${esc(b[n] ?? '(satır yok)')}</code>, senin çıktın <code>${esc(a[n] ?? '(satır yok)')}</code>.</div>${out}`;
};
const altBox = t => `<section class="blok altx" id="baska"><h3>Başka bir örnekle</h3>${t.alt.text.map(p => `<p>${md(p)}</p>`).join('')}
  ${ui.open[t.id + 'a'] ? edBox(key(t.id) + '_a', t.alt.full, t.alt.stdin) : codeBox(t.alt.stdin ? `Girdi: <code>${esc(t.alt.stdin)}</code>` : 'Örnek', t.alt.src, t.alt.out) + `<div class="row"><button data-act="play" data-k="${t.id}a">Düzenle ve çalıştır</button><button data-act="alt" data-id="${t.id}">Kapat</button></div>`}</section>`;
const altBtn = t => ui.alt[t.id] ? altBox(t) : `<div class="row"><button data-act="alt" data-id="${t.id}">Anlamadım, başka örnekle anlat</button></div>`;

/* ---- ders adımları ---- */
const HOW = { tek: 'Bu parça tek başına derleniyor, ama çalıştırılacak bir çıktısı yok.', baglam: 'Bu, tek başına çalışmayan bir parça. Eksik bildirimler eklenerek derlenip denendi.', sema: 'Bu bir şema veya cümle; C++ programı değil.' };
const lesson = {
  anla(t) {
    const L = t.lesson;
    return `${t.pre.length ? `<section class="blok nane"><h3>Önce hatırla</h3><ul class="hatirla">${t.pre.map(x => { const p = byId[x]; return `<li><a href="#k${key(x)}">${x} ${esc(p.title)}</a>${isDone(x) ? '' : ' <small>henüz öğrenildi olarak işaretli değil</small>'}<br>${md(p.keys[0] || p.body[0].split(/(?<=\.)\s/)[0])}</li>`; }).join('')}</ul></section>` : ''}
    <div class="oku">${L.why.map(p => `<p>${md(p)}</p>`).join('')}</div>
    <section class="blok"><h3>Günlük hayattan</h3>${L.like.map(p => `<p>${md(p)}</p>`).join('')}</section>
    ${t.hard ? `<section class="blok"><h3>★ Neden zor gelebilir?</h3><p>${md(t.hard)}</p></section>` : ''}
    <section class="blok slayt"><h3>Slaytlardaki bilgi</h3><p class="small">${esc(t.lecture)}, slayt ${esc(t.slides)}</p>${t.body.map(b => `<p>${md(b)}</p>`).join('')}<ul>${t.keys.map(k => `<li>${md(k)}</li>`).join('')}</ul></section>
    ${L.extra.map(p => `<section class="blok"><h3>Ek bilgi (slaytlarda yok)</h3><p>${md(p)}</p></section>`).join('')}
    ${altBtn(t)}`;
  },
  kod(t) {
    const c = t.code, L = t.lesson.lines, k = Math.min(ui.line[t.id] ?? 0, L.length - 1), src = c.src.split('\n'), id = t.id;
    if (ui.open[id + 'm']) return `<h2>Kodu değiştir ve dene</h2><p>Bir değeri değiştir, çalıştırmadan önce sonucu tahmin et.</p>${edBox(key(id) + '_m', c.full, c.stdin)}<div class="row"><button data-act="play" data-k="${id}m">Açıklamalı koda dön</button></div>`;
    return `<div class="kodx"><div class="code"><header><span>Slayt ${esc(c.slide)} temel alındı${c.stdin ? ` · Girdi: <code>${esc(c.stdin)}</code>` : ''}</span>${c.run ? `<button data-act="copy" data-id="${id}">Kopyala</button>` : ''}</header>
      <div class="lines"><div>${src.map((x, i) => { const n = L.findIndex(y => y[2] === i), inner = `<em>${i + 1}</em><span class="src">${paint(x) || ' '}</span>`; return n < 0 ? `<span class="l">${inner}</span>` : `<button data-act="line2" data-id="${id}" data-i="${n}" class="${n === k ? 'sec' : 'var'}" aria-pressed="${n === k}">${inner}</button>`; }).join('')}</div></div>${c.out ? `<pre class="out" tabindex="0">${esc(c.out)}</pre>` : ''}</div>
      <div class="acik" role="status"><p class="small">Satır ${L[k][2] + 1} · açıklama ${k + 1} / ${L.length}</p><p class="parca"><code>${esc(src[L[k][2]].trim())}</code></p><p>${md(L[k][1])}</p>
      <div class="row"><button data-act="line2" data-id="${id}" data-i="${k - 1}" ${k ? '' : 'disabled'}>Önceki satır</button><button class="${k < L.length - 1 ? 'main' : ''}" data-act="line2" data-id="${id}" data-i="${k + 1}" ${k < L.length - 1 ? '' : 'disabled'}>Sonraki satır</button></div>
      <details ${ui.all[id] ? 'open' : ''} data-all="${id}"><summary>Bütün açıklamalar</summary><ol>${L.map(x => `<li><code>${esc(src[x[2]].trim())}</code><br>${md(x[1])}</li>`).join('')}</ol></details></div></div>
      ${c.how ? `<p class="small">${HOW[c.how]}</p>` : ''}
      ${B.filter(b => b.topic === id).map(b => `<p>Bu konunun slaytındaki kodda bir hata var: <a href="#h${b.n}">Hata Avı ${b.n}, ${esc(b.title)}</a>.</p>`).join('')}
      ${c.run ? `<div class="row"><button data-act="play" data-k="${id}m">Düzenle ve çalıştır</button></div>` : ''}${altBtn(t)}`;
  },
  gor(t) {
    const s = sceneOf(t.id), lab = labOf(t.id), k = Math.min(ui.sc[t.id] ?? 0, s ? s.steps.length - 1 : 0);
    return `${s ? `<h2>${esc(s.title)}</h2><div class="gorx"><div class="code"><div class="lines"><div>${s.code.split('\n').map((x, i) => `<span class="l ${i === s.steps[k].l ? 'sec' : ''}"><em>${i + 1}</em><span class="src">${paint(x) || ' '}</span></span>`).join('')}</div></div></div>
      <div class="tuval"><p class="anlat" role="status"><b>${k + 1} / ${s.steps.length}</b> ${md(s.steps[k].t)}</p><div id="sahne">${Gorsel.draw(Gorsel.at(s, k), s)}</div><div class="ekran"><span class="small">Ekran</span><pre>${esc(Gorsel.at(s, k).out) || ' '}</pre></div>
      <div class="row"><button data-act="sc" data-id="${t.id}" data-i="${k - 1}" ${k ? '' : 'disabled'}>Geri</button><button class="main" data-act="sc" data-id="${t.id}" data-i="${k + 1}" ${k < s.steps.length - 1 ? '' : 'disabled'}>İleri</button><button data-act="scplay" data-id="${t.id}">${playing ? 'Durdur' : 'Oynat'}</button></div></div></div>${s.adres ? '<p class="small">Adres sayıları örnektir; gerçek adresleri sistem seçer.</p>' : ''}` : ''}
      ${lab ? labs[lab](t) : ''}`;
  },
  dene(t) { return `<p>Yanlış cevap sorun değil: önce ipucu alırsın, sonra bir hakkın daha olur.</p>${t.quiz.map((_, i) => quizBox(t, i, 'k')).join('')}${ui.alt[t.id] ? altBox(t) : ''}`; },
  yaz(t) {
    const k = key(t.id), i = ui.exi[t.id] ??= Math.max(0, t.ex.findIndex((_, j) => !val('ex', k + '-' + j))), x = t.ex[i], e = ui.ex[k + '-' + i] || {}, v = val('ex', k + '-' + i), ek = k + '_e_' + i;
    return `<div class="sec3" role="group" aria-label="Alıştırmalar">${t.ex.map((y, j) => { const w = val('ex', k + '-' + j); return `<button data-act="exi" data-id="${t.id}" data-i="${j}" aria-pressed="${j === i}">${j + 1}. ${{ soru: 'Soru', kod: 'Kod yaz', duzelt: 'Hatayı düzelt' }[y.k]}${w ? '<small>tamam</small>' : w === 0 ? '<small>denendi</small>' : ''}</button>`; }).join('')}</div>
    <div class="gorev"><p class="ask">${md(x.q)}</p>${x.k === 'soru' ? `${x.code ? `<div class="code"><pre tabindex="0"><code>${paint(x.code)}</code></pre></div>` : ''}
      ${e.end ? '' : `<form class="row" data-form="${k}-${i}"><input id="cevap" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Cevabın" value="${esc(e.text || '')}" placeholder="Cevabını yaz"><button class="main">Kontrol et</button></form>`}
      <div role="status">${e.end ? `<div class="say ${e.ok ? 'g' : 'r'}"><b>${e.ok ? 'Doğru.' : 'Doğru cevap:'}</b> ${e.ok ? '' : `<code>${esc(x.ans)}</code>. `}${md(x.why)}</div>` : e.n ? '<div class="say"><b>Henüz değil.</b> Kodu satır satır, kâğıda yazarak izle ya da Anla adımına dönüp bak. Bir hakkın daha var.</div>' : ''}</div>${e.end ? `<div class="row"><button data-act="exagain" data-k="${k}-${i}">Yeniden dene</button></div>` : ''}`
      : `<div class="bek"><span class="small">Beklenen çıktı</span><pre class="out">${esc(x.out)}</pre></div>${edBox(ek, x.start, x.stdin, 'Çalıştır ve kontrol et')}
      <div class="row">${e.hint ? '' : `<button data-act="exhint" data-k="${k}-${i}">İpucu</button>`}${(e.tried || v !== undefined) && !e.sol ? `<button data-act="exsol" data-k="${k}-${i}">Çözümü göster</button>` : ''}</div>
      ${e.hint ? `<div class="say"><b>İpucu:</b> ${md(x.hint)}</div>` : ''}${e.sol ? `${codeBox('Bir çözüm', x.sol)}<p class="small">Tek doğru yol bu değildir. Anladıktan sonra kapatıp kendin yaz.</p><div class="row"><button data-act="exsol" data-k="${k}-${i}">Çözümü kapat</button></div>` : ''}`}
    ${v && i < t.ex.length - 1 ? `<div class="row"><button class="main" data-act="exi" data-id="${t.id}" data-i="${i + 1}">Sonraki alıştırma</button></div>` : ''}</div>`;
  },
  ozet(t) {
    const q = quizLeft(t), x = exLeft(t), w = weak(t), i = T.indexOf(t), n = T[i + 1], d = isDone(t.id);
    return `<h2>Aklında kalsın</h2><ul class="oz">${(t.keys.length ? t.keys : t.body).map(k => `<li>${md(k)}</li>`).join('')}</ul>
    <h2>Durumun</h2><ul class="oz"><li>${q ? `<a href="#k${key(t.id)}-dene">${q} soru cevap bekliyor</a>` : 'Soruların hepsini doğru cevapladın'}</li><li>${x ? `<a href="#k${key(t.id)}-yaz">${x} alıştırma cevap bekliyor</a>` : 'Alıştırmaların hepsini bitirdin'}</li>${[...new Map(w.filter(y => !/çözülmedi|cevaplanmış/.test(y[1])).map(y => [y[1], y])).values()].map(y => `<li><a href="#k${key(t.id)}-${y[0]}">${y[1]}</a></li>`).join('')}</ul>
    <h2>Notun</h2><textarea class="not" data-note="${key(t.id)}" maxlength="4000" rows="4" aria-label="Bu konu için notun" placeholder="Bu konuyu kendi cümlelerinle anlat.">${esc(val('note', key(t.id)) || '')}</textarea><p class="small" id="notdurum" role="status">Yazdıkça kaydedilir.</p>
    <p>${d ? 'Bu konu öğrenildi olarak kayıtlı.' : 'Sorular ve alıştırmalar bitince konu kendiliğinden öğrenildi olur. Konuyu zaten biliyorsan elle de işaretleyebilirsin.'}</p>
    <div class="row">${n ? `<a class="btn ${d ? 'main' : ''}" href="#k${key(n.id)}">Sonraki konu: ${n.id} ${esc(n.title)}</a>` : ''}<button class="${d ? '' : 'main'}" data-act="done" data-id="${t.id}" aria-pressed="${d}">${d ? 'Öğrenildi, işareti kaldır' : 'Öğrendim'}</button></div>`;
  }
};
/* ---- küçük deneme alanları ---- */
let playing = 0;
const LABS = {
  pointer: { kod: [['p = &a;'], ['p = &b;'], ['q = p;'], ['*p += 1;'], ['*q = 0;'], ['p = nullptr;']],
    init: () => ({ v: { a: 4, b: 9 }, p: 'a', q: '', log: ['int a{4}, b{9};', 'int* p{&a};', 'int* q{nullptr};'], msg: 'Bir satır seç ve çalıştırmadan önce ne değişeceğini tahmin et.' }) },
  omur: { init: () => ({ f: [[]], n: 0, out: '', msg: 'Nesne kur, blok aç ve kapat. Kapatmadan önce hangi sırayla yıkılacaklarını tahmin et.' }) },
  secim: { init: () => ({ virt: 1, via: 'ref', pick: null }) }
};
const labState = k => ui.lab[k] ||= LABS[k].init();
const labPic = k => {
  const s = labState(k), z = Gorsel.fresh();
  if (k === 'pointer') { const o = [['+', 's:a', 'int', s.v.a], ['+', 's:b', 'int', s.v.b], ['+', 's:p', 'int*', s.p ? '' : 'nullptr'], ['+', 's:q', 'int*', s.q ? '' : 'nullptr']]; for (const n of ['p', 'q']) if (s[n]) o.push(['>', 's:' + n, 's:' + s[n]]); Gorsel.step(z, o); for (const [n, b] of z.box) b.hit = s.hit === n; return [z, { adres: true }]; }
  const o = []; s.f.forEach((l, i) => { if (i) o.push(['[', 'blok ' + i]); for (const n of l) o.push(['+', 's:' + n, 'T', '']); }); Gorsel.step(z, o); for (const [, b] of z.box) b.hit = false; return [z, { yer: 'Yaşayan nesneler (en son doğan altta)' }];
};
const secimCevap = s => s.via === 'obj' || (s.virt && s.via === 'ref') ? 1 : 0;
const labs = {
  pointer: () => { const s = labState('pointer'), [z, o] = labPic('pointer');
    return `<section class="lab"><h2>Kendin dene: pointer</h2><p>${md(s.msg)}</p><div class="gorx"><div class="stackv"><div class="row">${LABS.pointer.kod.map(([c], i) => `<button data-act="labp" data-i="${i}"><code>${esc(c)}</code></button>`).join('')}<button data-act="labreset" data-k="pointer">Baştan başla</button></div><div class="code"><pre class="log"><code>${paint(s.log.join('\n'))}</code></pre></div></div><div class="tuval"><div id="labsahne">${Gorsel.draw(z, o)}</div></div></div></section>`; },
  omur: () => { const s = labState('omur'), [z, o] = labPic('omur');
    return `<section class="lab"><h2>Kendin dene: nesne ömrü</h2><p>${md(s.msg)}</p><div class="gorx"><div class="stackv"><div class="row"><button data-act="labo" data-i="new" ${s.n > 7 ? 'disabled' : ''}>Nesne kur</button><button data-act="labo" data-i="open" ${s.f.length > 3 ? 'disabled' : ''}>Blok aç <code>{</code></button><button data-act="labo" data-i="close">Blok kapat <code>}</code></button><button data-act="labreset" data-k="omur">Baştan başla</button></div><div class="ekran"><span class="small">Ekran: + doğdu, - yıkıldı</span><pre>${esc(s.out) || ' '}</pre></div></div><div class="tuval"><div id="labsahne">${Gorsel.draw(z, o)}</div></div></div></section>`; },
  secim: () => { const s = labState('secim'), r = secimCevap(s), a = s.pick;
    const call = { ref: 'Animal& x = dog;\nx.speak();', kopya: 'Animal x = dog;\nx.speak();', obj: 'Dog x = dog;\nx.speak();' }[s.via];
    return `<section class="lab"><h2>Kendin dene: hangi sürüm çalışır?</h2><p>İki ayarı değiştir, sonra tahmin et. <code>Dog</code> kendi <code>speak()</code> sürümünü yazıyor.</p><div class="gorx"><div class="stackv"><label>Animal::speak()<select id="lab-virt"><option value="1" ${s.virt ? 'selected' : ''}>virtual</option><option value="0" ${s.virt ? '' : 'selected'}>virtual değil</option></select></label><label>Çağrı<select id="lab-via"><option value="ref" ${s.via === 'ref' ? 'selected' : ''}>Animal reference üzerinden</option><option value="kopya" ${s.via === 'kopya' ? 'selected' : ''}>Animal kopyası üzerinden</option><option value="obj" ${s.via === 'obj' ? 'selected' : ''}>Dog nesnesi üzerinden</option></select></label></div>
      <div class="stackv"><div class="code"><pre><code>${paint(`class Animal { ${s.virt ? 'virtual ' : ''}void speak() const; };\n\nDog dog;\n${call}`)}</code></pre></div><div class="row"><button data-act="labs" data-i="0" ${a !== null ? 'disabled' : ''}>Animal::speak</button><button data-act="labs" data-i="1" ${a !== null ? 'disabled' : ''}>Dog::speak</button></div>
      <div role="status">${a === null ? '' : `<div class="say ${a === r ? 'g' : 'r'}"><b>${a === r ? 'Doğru.' : 'Yanlış.'} ${r ? 'Dog::speak' : 'Animal::speak'} çalışır.</b> ${s.via === 'obj' ? 'Yazılı tip zaten Dog. Seçime gerek yok.' : s.via === 'kopya' ? 'x ayrı bir Animal nesnesi; Dog parçası kopyalanmadı (slicing).' + (s.virt ? ' virtual tek başına yetmez.' : '') : s.virt ? 'İki koşul da var: virtual ve reference. Gerçek nesneye bakılır.' : 'virtual yok, bu yüzden yazılı tipe bakılır.'}</div>`}</div></div></div></section>`; }
};

/* ---- herkese açık site: yükleme, yedek, sıfırlama ---- */
let installer = null, siteMsg = '', wipe = false, fresh = null;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const siteBox = () => `<section class="stackv" id="cihaz"><h2>Bu cihazda</h2><p id="kayit">${saveText()}</p>
  ${ios() && !installed() ? '<p>Safari uzun süre açılmayan sitelerin verisini silebilir. Siteyi Paylaş menüsündeki "Ana Ekrana Ekle" ile yükle veya ara sıra yedek al.</p>' : ''}
  <div class="row">${installer && !installed() ? '<button data-act="install">Uygulama olarak yükle</button>' : ''}<button data-act="backup">İlerlemeyi yedekle</button><button data-act="restore">Yedeği geri yükle</button><button data-act="wipe">${wipe ? 'Evet, ilerlemeyi sil' : 'İlerlemeyi sıfırla'}</button>${wipe ? '<button data-act="nowipe">Vazgeç</button>' : ''}</div>
  <p role="status">${wipe ? 'Bu tarayıcıdaki bütün ilerleme, notların ve yazdığın kodlar silinecek. Bu işlem geri alınamaz.' : esc(siteMsg)}</p><p class="small">Başka bir cihazda devam etmek için burada yedek al, orada geri yükle.</p><input type="file" id="yedek" accept=".json,application/json" hidden></section>`;
const siteUI = focus => { if (document.getElementById('cihaz')) render(false, focus); };
const siteActs = {
  backup() {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ tur: LS, S, draft })], { type: 'application/json' }));
    a.href = u; a.download = 'cpp-oop-ilerleme.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
    siteMsg = 'Yedek dosyası indirildi.'; siteUI('[data-act=backup]');
  },
  restore() { document.getElementById('yedek').click(); },
  wipe() {
    if (!wipe) { wipe = true; return siteUI('[data-act=nowipe]'); }
    try { localStorage.removeItem(LS); localStorage.removeItem(LD); } catch {}
    location.reload();
  },
  nowipe() { wipe = false; siteUI('[data-act=wipe]'); },
  async install() { const p = installer; installer = null; await p.prompt(); siteUI('[data-act=backup]'); },
  update() { fresh?.postMessage('gec'); }
};
const readBackup = async f => {
  try {
    if (f.size > 5e6) throw 0;
    const b = JSON.parse(await f.text()); if (b?.tur !== LS || !b.S) throw 0;
    merge(S, b.S); for (const [k, v] of Object.entries(b.draft || {})) if (/^[\d-]+_[mae](_\d+)?$/.test(k) && typeof v === 'string' && draft[k] === undefined) draft[k] = v;
    saveDraft(); save(); siteMsg = 'Yedek geri yüklendi. Bu cihazdaki daha yeni kayıtlar korundu.';
  } catch { siteMsg = 'Bu dosya bir ilerleme yedeği değil. Hiçbir şey değişmedi.'; }
  siteUI('[data-act=restore]');
};
const siteStart = () => {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; siteUI(); });
  addEventListener('appinstalled', () => { installer = null; navigator.storage?.persist?.(); siteUI(); });
  if (installed()) navigator.storage?.persist?.();
  addEventListener('storage', e => {
    if (e.key !== LS) return; if (e.newValue === null) return location.reload();
    try { merge(S, JSON.parse(e.newValue)); } catch {} if (/^(|hat|u\d+|hata-avi|eksikler)$/.test(location.hash.slice(1))) render(false);
  });
  if (!('serviceWorker' in navigator)) return;
  let had = !!navigator.serviceWorker.controller;
  const bar = w => { fresh = w; if (document.getElementById('yeni')) return; const d = document.createElement('div'); d.id = 'yeni'; d.className = 'yeni'; d.setAttribute('role', 'status'); d.innerHTML = '<span>Sitenin yeni sürümü hazır.</span><button class="main">Yenile</button>'; d.lastChild.onclick = () => siteActs.update(); document.body.append(d); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) location.reload(); had = true; });
  navigator.serviceWorker.register('sw.js').then(r => {
    const look = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) bar(w); });
    if (r.waiting && navigator.serviceWorker.controller) bar(r.waiting); look(r.installing);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); r.addEventListener('updatefound', () => look(r.installing));
  }).catch(() => {});
};

/* ---- ekranlar ---- */
const rail = t => `<nav class="ray" aria-label="Ünitenin konuları"><a class="ub" href="#u${t.unit}">Ünite ${t.unit}: ${esc(U[t.unit - 1].title)}</a><ol>${T.filter(x => x.unit === t.unit).map(x => `<li><a href="#k${key(x.id)}" ${x === t ? 'aria-current="page"' : ''} class="${isDone(x.id) ? 'd' : ''}"><b>${x.id}</b><span>${esc(x.title)}${star(x)}</span></a></li>`).join('')}</ol></nav>`;
const stepNav = (t, st) => { const q = t.quiz.length - quizLeft(t), x = t.ex.length - exLeft(t); return `<nav class="adim" aria-label="Ders adımları">${stepsOf(t).map(([k, n]) => `<a href="#k${key(t.id)}-${k}" ${k === st ? 'aria-current="step"' : ''}>${n}${k === 'dene' ? `<small>${q}/${t.quiz.length}</small>` : k === 'yaz' ? `<small>${x}/${t.ex.length}</small>` : ''}</a>`).join('')}</nav>`; };
const row = (href, id, title, st, meta) => `<li><a href="${href}"><b>${id}</b><span>${title}</span><span class="st">${st}</span><span class="meta">${meta}</span></a></li>`;
const views = {
  hat() {
    const d = T.filter(t => isDone(t.id)).length, n = next(), bugs = B.filter(b => val('bugs', b.n)).length, w = T.filter(t => weak(t).length).length;
    const ex = Object.values(S.ex).filter(v => v[0]).length;
    return `<div class="sayfa"><div class="kapak"><div class="stackv"><h1 tabindex="-1">${SITE ? 'C++ OOP Learning Studio' : 'C++ OOP çalışma hattı'}</h1>
      ${n ? `<p>${d || S.last[1] ? 'Kaldığın yer' : 'İlk ders'}: <b>${n.id} ${esc(n.title)}</b>. ${md(n.lesson.why[0].split(/(?<=[.?!])\s/).slice(0, 2).join(' '))}</p>
      <div class="row"><a class="btn main" href="#k${key(n.id)}">${d || S.last[1] ? 'Derse devam et' : 'Derse başla'}</a>${w ? `<a class="btn" href="#eksikler">Eksiklerime bak</a>` : ''}</div>` : '<p><b>Bütün konuları öğrendin.</b></p>'}</div>
      <dl class="sayi"><div><dt>Öğrenilen konu</dt><dd class="big">${d} / ${T.length}</dd></div><div><dt>Biten alıştırma</dt><dd>${ex} / ${NEX}</dd></div><div><dt>Tekrar gereken konu</dt><dd>${w}</dd></div><div><dt>Hata Avı</dt><dd>${bugs} / 9</dd></div></dl></div>
      <h2>Üniteler</h2><ol class="map">${U.map(u => { const l = T.filter(t => t.unit === u.n), k = l.filter(t => isDone(t.id)).length;
        return `<li><a href="#u${u.n}" aria-label="Ünite ${u.n}: ${esc(u.title)}, ${l.length} konudan ${k} tanesi öğrenildi"><b>${u.n}</b><span>${esc(u.title)}</span><span class="n">${k}/${l.length}</span><span class="dots" aria-hidden="true">${l.map(t => `<i class="${isDone(t.id) ? 'd' : ''} ${t.star ? 's' : ''}"></i>`).join('')}</span></a></li>`; }).join('')}</ol>
      <p class="key small"><span>Konu</span><span class="kd">Öğrenildi</span><span class="ks">★ Zorlanabileceğin konu</span></p>
      ${SITE ? siteBox() : `<p class="small" id="kayit">${saveText()}</p>`}</div>`;
  },
  unite(n) {
    const u = U[n - 1], l = T.filter(t => t.unit === n);
    return `<div class="sayfa"><a href="#hat">Bütün üniteler</a><h1 tabindex="-1">Ünite ${n}: ${esc(u.title)}</h1><p>${esc(u.lecture)} · ${l.filter(t => isDone(t.id)).length} / ${l.length} konu öğrenildi</p>
    <ul class="list">${l.map(t => row('#k' + key(t.id), t.id, esc(t.title) + star(t), isDone(t.id) ? 'Öğrenildi' : val('step', key(t.id)) ? 'Başladın' : '', `${t.level} · Slayt ${esc(t.slides)}`)).join('')}</ul>
    ${u.terms ? `<h2>Kavramlar</h2><p>${md(u.terms)}</p>` : ''}
    <div class="ends">${n > 1 ? `<a class="btn" href="#u${n - 1}">Ünite ${n - 1}: ${esc(U[n - 2].title)}</a>` : ''}${n < 13 ? `<a class="btn" href="#u${n + 1}">Ünite ${n + 1}: ${esc(U[n].title)}</a>` : ''}</div></div>`;
  },
  konu(id, st) {
    const t = byId[id], L = stepsOf(t), k = L.findIndex(x => x[0] === st), p = L[k - 1], n = L[k + 1], i = T.indexOf(t), pt = T[i - 1];
    return `<div class="ders">${rail(t)}<article><a class="geri" href="#u${t.unit}">Ünite ${t.unit}: ${esc(U[t.unit - 1].title)}</a><h1 tabindex="-1">${t.id} ${esc(t.title)}${star(t)}</h1>
      <p class="facts small"><span>${t.level}</span><span>Kaynak: ${esc(t.lecture)}, slayt ${esc(t.slides)}</span>${isDone(id) ? '<span class="st">Öğrenildi</span>' : ''}</p>${stepNav(t, st)}
      <div class="adimic" data-adim="${st}">${lesson[st](t)}</div>
      <div class="ends">${p ? `<a class="btn" href="#k${key(id)}-${p[0]}">Geri: ${p[1]}</a>` : pt ? `<a class="btn" href="#k${key(pt.id)}">Önceki konu: ${pt.id}</a>` : '<span></span>'}${n ? `<a class="btn ${st === 'yaz' && exLeft(t) || st === 'dene' && quizLeft(t) ? '' : 'main'}" href="#k${key(id)}-${n[0]}">İleri: ${n[1]}</a>` : ''}</div></article></div>`;
  },
  eksikler() {
    const w = T.map(t => [t, weak(t)]).filter(x => x[1].length), half = T.filter(t => val('step', key(t.id)) && !isDone(t.id) && !weak(t).length);
    const untouched = T.filter(t => isDone(t.id) && (quizLeft(t) || exLeft(t)) && !weak(t).length), bugs = B.filter(b => val('bugs', b.n) !== 2);
    const uniq = r => [...new Map(r.map(x => [x[1], x])).values()];
    return `<div class="sayfa"><h1 tabindex="-1">Eksiklerim</h1><p>Yanlış cevaplarına ve yarım kalan alıştırmalarına bakarak hazırlanır. Aynı soruyu yeniden sorup ilk denemede doğru cevaplayınca konu buradan çıkar.</p>
    <h2>Tekrar gereken konular</h2>${w.length ? `<ul class="list eks">${w.map(([t, r]) => `<li><div><b>${t.id}</b><span>${esc(t.title)}${star(t)}</span><span class="meta">${uniq(r).map(x => `<a href="#k${key(t.id)}-${x[0]}">${x[1]}</a>`).join('')}</span></div></li>`).join('')}</ul>` : '<p>Şu an tekrar gereken bir konu yok. Soru ve alıştırma çözdükçe burası dolar.</p>'}
    <h2>Başlayıp bitirmediğin konular</h2>${half.length ? `<ul class="list">${half.map(t => row(`#k${key(t.id)}`, t.id, esc(t.title) + star(t), '', `${quizLeft(t)} soru, ${exLeft(t)} alıştırma kaldı`)).join('')}</ul>` : '<p>Yarım kalan konu yok.</p>'}
    ${untouched.length ? `<h2>Öğrenildi dediğin, ama alıştırması kalanlar</h2><ul class="list">${untouched.map(t => row(`#k${key(t.id)}-yaz`, t.id, esc(t.title) + star(t), '', `${quizLeft(t)} soru, ${exLeft(t)} alıştırma kaldı`)).join('')}</ul>` : ''}
    <h2>Hata Avı</h2><p>${bugs.length ? `${bugs.length} hatayı henüz kendin çözmedin. <a href="#hata-avi">Hata Avı'na git</a>.` : 'Dokuz hatanın hepsini kendin çözdün.'}</p></div>`;
  },
  hatalar() {
    return `<div class="sayfa"><h1 tabindex="-1">Hata Avı</h1><p>Bu dokuz kod slaytlardan geliyor. Sekizi derlenmiyor, birinin açıklaması yanlış. Her birinde önce hatalı satırı bul, sonra düzeltmeyi seç. Çözüm ve neden en sonda açılır.</p><ul class="list">${B.map(b => { const v = val('bugs', b.n); return `<li><a href="#h${b.n}"><b>${b.n}</b><span>${esc(b.title)}</span><span class="st">${v === 2 ? 'Çözdün' : v === 1 ? 'Çözüme baktın' : ''}</span><span class="meta">${esc(b.source)} · Konu ${b.topic}</span></a></li>`; }).join('')}</ul></div>`;
  },
  hata(n) {
    const b = B[n - 1], s = ui.bug[n] ||= { found: [], miss: [], hint: 0, pick: [], peek: false };
    const all = s.found.length === b.bad.length, solved = s.pick.includes(0), end = solved || s.peek;
    const hitLines = b.bad.flatMap((g, i) => s.found.includes(i) || end ? g : []);
    const tips = [...b.hints, ...(b.compiler.length ? ['Derleyici (g++) şöyle diyor: ' + b.compiler.map(c => '`' + c + '`').join(' ve ')] : [])];
    const line = (x, i) => { const h = hitLines.includes(i), m = s.miss.includes(i);
      const inner = `<em>${i + 1}</em><span class="src">${paint(x) || ' '}</span>${h ? '<small class="star">Hatalı</small>' : m ? '<small>Burada hata yok</small>' : ''}`;
      return end || all || !x.trim() ? `<span class="l ${h ? 'hit' : ''}">${inner}</span>` : `<button data-act="line" data-n="${n}" data-i="${i}" class="${h ? 'hit' : m ? 'miss' : ''}">${inner}</button>`; };
    const orig = `<div class="code"><header><span>${end ? 'Slayttaki kod' : 'Hatalı olduğunu düşündüğün satıra dokun'}</span>${b.bad.length > 1 && !end ? `<span>${s.found.length} / ${b.bad.length} hata bulundu</span>` : ''}</header><div class="lines"><div>${b.code.map(line).join('')}</div></div></div>`;
    return `<div class="sayfa"><a href="#hata-avi">Bütün hatalar</a><h1 tabindex="-1">${n}. ${esc(b.title)}</h1><p>${md(b.goal)}</p>
      <ol class="steps"><li ${!all && !end ? 'aria-current="step"' : ''}>1. Hatayı bul</li><li ${all && !end ? 'aria-current="step"' : ''}>2. Düzeltmeyi seç</li><li ${end ? 'aria-current="step"' : ''}>3. Çözüm ve neden</li></ol><div class="stackv">${b.note ? `<p>${md(b.note)}</p>` : ''}
      ${end ? `<div class="cmp ${Math.max(...b.code.map(x => x.length)) < 86 ? 'w' : ''}">${orig}<div class="code"><header><span>Doğru kod</span></header><div class="lines"><div>${b.fixed.map((x, i) => `<span class="l ${b.added.includes(i) ? 'add' : ''}"><em>${i + 1}</em><span class="src">${paint(x) || ' '}</span>${b.added.includes(i) ? '<small>Düzeltildi</small>' : ''}</span>`).join('')}</div></div></div></div>
        <div class="stackv" id="sonuc"><h2>Neden?</h2>${solved ? '' : '<p>Çözümü açtın. İstersen kapatıp kendin deneyebilirsin.</p>'}<p>${md(b.reason)}</p>${b.extra ? `<p>${md(b.extra)}</p>` : ''}
        ${b.compiler.length ? `<div class="stackv" style="gap:8px"><h3>Derleyicinin mesajı</h3>${b.compiler.map(c => `<p><code>${esc(c)}</code></p>`).join('')}</div>` : ''}
        <div class="stackv" style="gap:8px"><h3>Doğru kodun sonucu</h3>${b.outnote !== 'Çıktı:' ? `<p>${md(b.outnote)}</p>` : ''}<div class="code"><pre class="out" tabindex="0">${esc(b.out)}</pre></div></div>
        <p class="small">Kaynak: ${esc(b.source)}. İlgili konu: <a href="#k${key(b.topic)}">${b.topic} ${esc(byId[b.topic].title)}</a></p>
        <div class="row"><button data-act="reset" data-n="${n}">Yeniden dene</button>${n < 9 ? `<a class="btn main" href="#h${n + 1}">Sonraki hata</a>` : ''}</div></div>`
      : orig + (all ? `<div class="quiz" id="duzelt"><div class="say g" role="status"><b>Buldun.</b> Şimdi düzeltmeyi seç.</div><p>${md(b.ask)}</p><div class="opts">${order(4, 'h' + n).map(o => `<button data-act="fix" data-n="${n}" data-i="${o}" class="${s.pick.includes(o) ? 'no' : ''}" ${s.pick.includes(o) ? 'disabled' : ''}><span>${md(b.opts[o])}</span></button>`).join('')}</div>
          ${s.pick.length ? `<div class="say r" role="status"><b>Bu düzeltmez.</b> ${md(b.why[s.pick.at(-1)])}</div>` : ''}</div>`
        : `<div class="stackv" role="status">${s.msg ? `<p class="say ${s.msgok ? 'g' : 'r'}">${s.msg}</p>` : ''}${tips.slice(0, s.hint).map((h, i) => `<p class="say"><b>İpucu ${i + 1}:</b> ${md(h)}</p>`).join('')}</div>`)
      + `<div class="row">${!all && s.hint < tips.length ? `<button data-act="hint" data-n="${n}">İpucu ver</button>` : ''}${s.miss.length || s.found.length || s.hint ? `<button data-act="peek" data-n="${n}">Çözümü göster</button>` : ''}</div>`}
      </div></div>`;
  },
  test() {
    const t = ui.test;
    if (!t) {
      const pool = testPool();
      return `<div class="sayfa"><h1 tabindex="-1">Karışık test</h1><p>Seçtiğin konulardan en çok on soru gelir. Her sorudan hemen sonra cevabı ve nedenini görürsün. Sorular slaytlara dayanarak yapay zekâ yardımıyla yazıldı; hocanın soruları değil.</p>
      <div class="stackv dar"><label>Ünite<select id="unite-sec">${['0', ...U.map(u => String(u.n))].map(v => `<option value="${v}" ${v === ui.unit ? 'selected' : ''}>${v === '0' ? 'Bütün üniteler' : `${v}. ${esc(U[v - 1].title)}`}</option>`).join('')}</select></label>
      <label>Sorular<select id="tur-sec">${[['hepsi', 'Hepsi'], ['yildiz', 'Yalnızca ★ konular'], ['yanlis', 'İlk denemede yanlış yaptıklarım']].map(([v, l]) => `<option value="${v}" ${v === ui.kind ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <p>${pool.length ? `Bu seçimde ${pool.length} soru var.` : ui.kind === 'yanlis' ? 'Bu seçimde yanlış cevapladığın soru yok.' : 'Bu seçimde soru yok. Başka bir ünite seç.'}</p>
      <div>${pool.length ? '<button class="main" data-act="start">Teste başla</button>' : ''}</div></div>${history()}</div>`;
    }
    if (t.i >= t.list.length) {
      const good = q => ui.ans['t' + q]?.[0] === 0, bad = t.list.filter(q => !good(q));
      return `<div class="sayfa"><h1 tabindex="-1">${t.list.length} sorudan ${t.list.length - bad.length} doğru</h1><p>${bad.length ? 'Yanlış cevapladığın soruların konuları aşağıda.' : 'Hepsini doğru cevapladın.'}</p>
      ${bad.length ? `<ul class="list">${[...new Set(bad.map(q => qOf(q).t))].map(x => row('#k' + key(x.id) + '-anla', x.id, esc(x.title) + star(x), '', `${esc(x.lecture)}, slayt ${esc(x.slides)}`)).join('')}</ul>` : ''}<div class="row"><button class="main" data-act="quit">Yeni test</button></div></div>`;
    }
    const q = t.list[t.i], { t: x, i } = qOf(q), a = !!ui.ans['t' + q];
    return `<div class="sayfa"><h1 tabindex="-1">Soru ${t.i + 1} / ${t.list.length}</h1><p>${a ? `Konu: <a href="#k${key(x.id)}-anla">${x.id} ${esc(x.title)}</a>` : `Ünite ${x.unit}`}</p>
    <div class="bar"><i style="width:${(t.i + a) / t.list.length * 100}%"></i></div>${quizBox(x, i, 't')}<div class="row">${a ? `<button class="main" data-act="nextq">${t.i + 1 < t.list.length ? 'Sonraki soru' : 'Sonucu gör'}</button>` : ''}<button data-act="quit">Testi bırak</button></div></div>`;
  },
  ara() {
    return `<div class="sayfa"><h1 tabindex="-1">Konu ara</h1><label for="arama">Konu adı veya kavram</label><input id="arama" type="search" autocomplete="off" placeholder="örneğin dangling, override, kopya" value="${esc(ui.q)}"><div id="bulunan" aria-live="polite">${found()}</div></div>`;
  },
  kaynaklar() {
    const miss = ['Lecture 3', 'Lecture 7', 'Lecture 10 Part 1', 'Lecture 11', 'Lab 4 ders notu', 'Lab 7', 'Lab 8'];
    const h = k => T.filter(t => t.code.how === k).length;
    return `<div class="sayfa"><h1 tabindex="-1">Kaynaklar ve eksikler</h1><p>Konu listesi 17 ders PDF'indeki 670 slayta dayanıyor. Slaytlarda olmayan bir konu eklenmedi. Slayt dosyaları burada paylaşılmıyor; her konuda dosya adı ve slayt numarası yazıyor.${SITE ? ' Bu site bir öğrenme projesidir; üniversitenin veya hocanın resmî sitesi değildir.' : ''}</p>
    <div class="two"><div class="stackv"><h2>Eksik dosyalar</h2><p>Bu dosyalar elimizde yok. İçerikleri bilinmediği için uygulamada bunlara dayanan bir konu bulunmuyor.</p><table><thead><tr><th>Dosya</th><th>Durum</th></tr></thead><tbody>${miss.map(m => `<tr><td>${m}</td><td>Eksik, kapsamı bilinmiyor</td></tr>`).join('')}</tbody></table></div>
    <div class="stackv"><h2>Slaytta yazmayanlar</h2><p>Şunlar ders notundan gelmiyor; yapay zekâ yardımıyla hazırlanan ek içerik:</p><ul class="oz"><li>Seviyeler, ön koşullar ve ★ işaretleri</li><li>Baştan anlatım, benzetmeler, satır açıklamaları ve "başka örnek" bölümleri</li><li>Görseller ve deneme alanları</li><li>Sorular, ipuçları, alıştırmalar ve testler</li><li>Hata Avı'ndaki ipuçları ve seçenekler</li><li>13.8'deki C++ kodu (slaytta yalnızca UML var)</li></ul><p>Slaytlardan gelen bilgi her konuda "Slaytlardaki bilgi" başlığı altında, slayt numarasıyla durur. Konuya ait ama slaytta olmayan bilgiler "Ek bilgi" diye işaretlidir.</p></div></div>
    <h2>Kodlar nasıl denendi?</h2><p>Çalışan her örnek, alıştırma çözümü ve görsel g++ ile C++20 modunda derlendi ve ekrandaki çıktıyla karşılaştırıldı. Çıktısı olmayan ${T.filter(t => t.code.how).length} parçadan ${h('tek')} tanesi olduğu gibi, ${h('baglam')} tanesi eksik bildirimleri eklenerek derlendi; ${h('sema')} tanesi şema veya cümle olduğu için derlenmez.</p>
    <h2>Tarayıcıdaki derleyici</h2><p>Yazdığın kod senin cihazında, Clang ile derlenir; bir yere gönderilmez. İki sınırı var: <code>catch</code> bölümleri çalışmaz ve her bellek hatası yakalanmaz. Dangling pointer veya bellek sızıntısı olan bir program doğru çıktı verebilir; bu onun doğru olduğunu göstermez.</p>
    <h2>Üniteler hangi dosyadan?</h2><table><thead><tr><th>Ünite</th><th>Dosya</th></tr></thead><tbody>${U.map(u => `<tr><td><a href="#u${u.n}">${u.n}. ${esc(u.title)}</a></td><td>${esc(u.lecture)}</td></tr>`).join('')}</tbody></table></div>`;
  }
};
const history = () => {
  const l = Object.entries(S.test).map(([k, v]) => [+k, String(v[0]).match(/^(\d+) (\d+) (\d+) (\w+)$/)]).filter(x => x[1]).sort((a, b) => b[0] - a[0]).slice(0, 10);
  return l.length ? `<h2>Son testlerin</h2><table><thead><tr><th>Tarih</th><th>Seçim</th><th>Doğru</th></tr></thead><tbody>${l.map(([at, m]) => `<tr><td>${new Date(at).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${U[m[3] - 1] ? 'Ünite ' + m[3] : 'Bütün üniteler'}${{ yildiz: ', ★ konular', yanlis: ', yanlışlarım' }[m[4]] || ''}</td><td>${m[1]} / ${m[2]}</td></tr>`).join('')}</tbody></table>` : '';
};
const qOf = q => { const m = q.match(/^(\d+)-(\d+)-(\d)$/); return { t: byId[m[1] + '.' + m[2]], i: +m[3] }; };
const testPool = () => T.filter(t => (ui.unit === '0' || t.unit === +ui.unit) && (ui.kind !== 'yildiz' || t.star))
  .flatMap(t => t.quiz.map((_, i) => key(t.id) + '-' + i)).filter(q => ui.kind !== 'yanlis' || [0, 2].includes(val('quiz', q)));
const found = () => {
  const w = plain(ui.q.trim()).split(/\s+/).filter(Boolean);
  if (!w.length) return '<p>Bir kelime yaz. Arama başlıklara, anlatıma ve koda bakar.</p>';
  const score = t => w.every(x => t.find.includes(x)) ? w.filter(x => t.head.includes(x)).length : -1;
  const r = T.map(t => [score(t), t]).filter(x => x[0] >= 0).sort((a, b) => b[0] - a[0]);
  return r.length ? `<p>${r.length} konu bulundu.</p><ul class="list">${r.map(([, t]) => row('#k' + key(t.id), t.id, esc(t.title) + star(t), isDone(t.id) ? 'Öğrenildi' : '', `${esc(t.lecture)}, slayt ${esc(t.slides)}`)).join('')}</ul>` : '<p>Bu kelimeyle bir konu bulunamadı. Slaytlardaki İngilizce terimi dene.</p>';
};

/* ---- yönlendirme ---- */
const topicOf = h => { const m = h.match(/^#?k(\d+)-(\d+)(?:-([a-z]+))?$/), t = m && byId[m[1] + '.' + m[2]]; if (!t) return null; const L = stepsOf(t).map(x => x[0]), s = val('step', key(t.id)); return { t, st: L.includes(m[3]) ? m[3] : L.includes(s) ? s : 'anla' }; };
const route = () => {
  const h = location.hash.slice(1), k = topicOf(h); let m;
  if ((m = h.match(/^u(\d+)$/)) && U[m[1] - 1]) return ['hat', () => views.unite(+m[1])];
  if (k) return ['hat', () => views.konu(k.t.id, k.st)];
  if (m = h.match(/^h([1-9])$/)) return ['hata-avi', () => views.hata(+m[1])];
  if (h === 'hata-avi') return [h, views.hatalar];
  if (['test', 'ara', 'kaynaklar', 'eksikler'].includes(h)) return [h, views[h]];
  return ['hat', views.hat];
};
const pics = () => {
  const k = topicOf(location.hash), a = document.getElementById('sahne'), b = document.getElementById('labsahne');
  Gorsel.mount(null);
  if (a) Gorsel.mount(a.firstElementChild, Gorsel.at(sceneOf(k.t.id), Math.min(ui.sc[k.t.id] ?? 0, sceneOf(k.t.id).steps.length - 1)));
  if (b) { const z = labPic(labOf(k.t.id))[0]; lab2.mount(b.firstElementChild, z); }
};
const lab2 = { mount(el, z) { Gorsel.wires(el, z); } };
const render = (moved, focus) => {
  const [tab, f] = route();
  // Kod kutularının yatay kaydırması yeniden çizimde korunur
  const sel = '.lines,pre,.yaz,.adim', sx = moved ? [] : [...main.querySelectorAll(sel)].map(e => e.scrollLeft);
  main.innerHTML = f();
  [...main.querySelectorAll(sel)].forEach((e, i) => { if (sx[i]) e.scrollLeft = sx[i]; });
  document.querySelectorAll('header nav a').forEach(a => a.hash === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const nv = document.querySelector('header nav'), na = nv.querySelector('[aria-current]'); if (moved && na) nv.scrollLeft = na.offsetLeft - nv.offsetLeft - 60;
  const c = main.querySelector('.adim [aria-current]'); if (moved && c) c.parentNode.scrollLeft = c.offsetLeft - 60;
  pics();
  if (moved) { scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); }
  else if (focus) main.querySelector(focus)?.focus({ preventScroll: true });
};
const visit = () => {
  stop();
  const k = topicOf(location.hash);
  if (k) {
    const id = k.t.id;
    if (S.last[0] !== id) { S.last = [id, Date.now()]; save(); }
    if (val('step', key(id)) !== k.st) put('step', key(id), k.st);
    if (ui.cur !== id) { ui.cur = id; k.t.quiz.forEach((_, i) => delete ui.ans['k' + key(id) + '-' + i]); delete ui.exi[id]; delete ui.sc[id]; delete ui.line[id]; delete ui.alt[id]; }
  } else ui.cur = '';
  render(true);
};

/* ---- olaylar ---- */
const stop = () => { clearInterval(playing); playing = 0; };
const showRes = k => { const e = document.getElementById('r-' + k); if (e) e.innerHTML = resBox(k); };
const exKey = k => { const p = k.lastIndexOf('-'), id = k.slice(0, p).replace('-', '.'); return { t: byId[id], i: +k.slice(p + 1), x: byId[id].ex[+k.slice(p + 1)] }; };
const same = (a, x) => {
  const n = s => s.replace(/[`;]/g, '').replace(/\s+/g, ''), u = n(a), v = n(x.ans); if (!u) return false;
  if (u === v) return true; if (x.code) return false;
  const p = plain(u), q = plain(v); return p === q || p.replace(/[:.]$/, '') === q || (/\s/.test(x.ans) && !/[^\p{L}\s]/u.test(x.ans) && p.length > 4 && (q.startsWith(p) || p.includes(q)));
};
const acts = {
  answer(d) {
    const o = +d.o, { t } = qOf(d.q), a = ui.ans[d.w + d.q] ||= []; a.push(o); put('quiz', d.q, o ? 0 : a.length > 1 ? 2 : 1);
    if (!o) autoDone(t);
    const end = !o || a.length > 1 || d.w === 't';
    render(false, d.w === 't' ? '[data-act=nextq]' : end ? `[data-act=again][data-q="${d.q}"]` : `#soru-${d.q} .opts button:not(:disabled)`);
  },
  again(d) { delete ui.ans['k' + d.q]; render(false, `#soru-${d.q} .opts button`); },
  done(d) { put('done', key(d.id), isDone(d.id) ? 0 : 1); render(false, '[data-act=done]'); },
  alt(d) { ui.alt[d.id] = !ui.alt[d.id]; render(false, `[data-act=alt][data-id="${d.id}"]`); if (ui.alt[d.id]) document.getElementById('baska')?.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); },
  line2(d) { ui.line[d.id] = +d.i; render(false, `.acik [data-act=line2]:not(:disabled):last-of-type`); main.querySelector('.kodx .sec')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); },
  play(d) { ui.open[d.k] = !ui.open[d.k]; render(false, 'textarea'); },
  sc(d) { stop(); ui.sc[d.id] = +d.i; render(false, `[data-act=sc].main`); },
  scplay(d) {
    if (playing) { stop(); return render(false, '[data-act=scplay]'); }
    const n = sceneOf(d.id).steps.length; if ((ui.sc[d.id] ?? 0) >= n - 1) ui.sc[d.id] = -1;
    playing = setInterval(() => { ui.sc[d.id] = (ui.sc[d.id] ?? 0) + 1; if (ui.sc[d.id] >= n - 1) stop(); render(false, '[data-act=scplay]'); }, 3800);
    ui.sc[d.id] = (ui.sc[d.id] ?? 0) + (ui.sc[d.id] === -1 ? 1 : 0); render(false, '[data-act=scplay]');
  },
  exi(d) { ui.exi[d.id] = +d.i; render(false, `[data-act=exi][data-i="${d.i}"]`); },
  exagain(d) { delete ui.ex[d.k]; render(false, '#cevap'); },
  exhint(d) { (ui.ex[d.k] ||= {}).hint = 1; render(false); },
  exsol(d) { const e = ui.ex[d.k] ||= {}; e.sol = !e.sol; if (e.sol) { e.seen = 1; if (!val('ex', d.k)) put('ex', d.k, 0); } render(false, '[data-act=exsol]'); },
  reset2(d) { if (draft[d.k] === undefined) return; delete draft[d.k]; delete ui.res[d.k]; saveDraft(); render(false, 'textarea'); },
  goline(d) {
    const a = main.querySelector(`textarea[data-k="${d.k}"]`), L = a.value.split('\n'), n = +d.l - 1, s = L.slice(0, n).join('\n').length + (n ? 1 : 0);
    a.focus({ preventScroll: true }); a.setSelectionRange(s, s + (L[n] || '').length); a.scrollIntoView({ block: 'nearest' });
  },
  ins(d, b) { const a = b.closest('.ed').querySelector('textarea'); a.focus({ preventScroll: true }); document.execCommand('insertText', false, d.c); },
  async run(d) {
    const k = d.k; if (ui.res[k]?.wait) return;
    const { t, x, i, stdin, start } = edInfo(k), src = draft[k] ?? start;
    ui.res[k] = { wait: Kos.ready ? 'Derleniyor…' : 'C++ derleyicisi hazırlanıyor…', pct: 4 }; showRes(k);
    Kos.onLoad = p => { const r = ui.res[k]; if (!r?.wait) return; r.pct = Math.round(p * 100); r.wait = p < 1 ? `C++ derleyicisi hazırlanıyor: %${r.pct}` : 'Derleniyor…'; showRes(k); };
    const r = await Kos.run(src, stdin ? stdin + '\n' : '');
    if (x) {
      const ek = key(t.id) + '-' + i, e = ui.ex[ek] ||= {}; e.tried = 1;
      if (!r.fail) {
        const okOut = !r.errors && !r.why && !r.code && lines(r.out).join('\n') === lines(x.out).join('\n');
        const bare = src.replace(/\/\/[^\n]*/g, ''); r.must = okOut && !x.must.every(m => new RegExp(m).test(bare)); r.ok = okOut && !r.must;
        if (r.ok) { if (val('ex', ek) !== 1) put('ex', ek, e.seen ? 2 : 1); autoDone(t); } else if (!val('ex', ek)) put('ex', ek, 0);
      }
    }
    ui.res[k] = r;
    if (!document.getElementById('r-' + k)) return;
    if (x) { const a = document.activeElement, f = a?.matches?.('textarea') && [a.selectionStart, a.selectionEnd]; render(false, f ? 'textarea' : `[data-act=run]`); if (f) main.querySelector('textarea').setSelectionRange(...f); } else showRes(k);
    document.getElementById('r-' + k).scrollIntoView({ block: 'nearest' });
  },
  labp(d) {
    const s = labState('pointer'), i = +d.i, c = LABS.pointer.kod[i][0]; s.hit = '';
    const bad = (i === 3 && !s.p) || (i === 4 && !s.q);
    if (bad) { s.msg = `\`${c}\` çalıştırılmadı: ${i === 3 ? 'p' : 'q'} şu an \`nullptr\`. Gidilecek bir yer yok; bunu yapmak undefined behavior olurdu.`; return render(false, `[data-act=labp][data-i="${i}"]`); }
    if (i < 2) { s.p = 'ab'[i]; s.hit = 's:p'; s.msg = `p artık ${s.p}'yı gösteriyor. a ve b değişmedi.`.replace("b'yı", "b'yi"); }
    if (i === 2) { s.q = s.p; s.hit = 's:q'; s.msg = s.p ? 'Adres kopyalandı: iki pointer da aynı nesneyi gösteriyor.' : 'q da artık `nullptr`.'; }
    if (i === 3) { s.v[s.p]++; s.hit = 's:' + s.p; s.msg = `Oku izledin ve ${s.p} değişti. p'nin içindeki adres aynı.`; }
    if (i === 4) { s.v[s.q] = 0; s.hit = 's:' + s.q; s.msg = `Oku izledin ve ${s.q} artık 0.${s.p === s.q ? ' p de aynı nesneyi gösterdiği için `*p` de 0 olur.' : ''}`; }
    if (i === 5) { s.p = ''; s.hit = 's:p'; s.msg = 'Yalnızca p boşaldı. Gösterdiği nesne duruyor.' + (s.q ? ' q hâlâ onun nesnesini gösteriyor olabilir.' : ''); }
    s.log = [...s.log, c].slice(-12); render(false, `[data-act=labp][data-i="${i}"]`);
  },
  labo(d) {
    const s = labState('omur'), f = s.f;
    if (d.i === 'new') { const n = 'abcdefgh'[s.n++]; f.at(-1).push(n); s.out += '+' + n + ' '; s.msg = `\`${n}\` doğdu, constructor çalıştı.`; }
    else if (d.i === 'open') { f.push([]); s.msg = 'Yeni blok açıldı. Burada kurulan nesneler blok kapanınca ölür.'; }
    else { const l = f.pop().reverse(); s.out += l.map(n => '-' + n + ' ').join(''); if (!f.length) f.push([]); s.msg = l.length ? `Blok kapandı. Yıkılma sırası: ${l.join(', ')}. Son doğan ilk öldü.` : 'Blok kapandı; içinde nesne yoktu.'; }
    render(false, `[data-act=labo][data-i="${d.i}"]:not(:disabled)`);
  },
  labs(d) { labState('secim').pick = +d.i; render(false); },
  labreset(d) { delete ui.lab[d.k]; render(false, `[data-act=labreset]`); },
  async copy(d, b) { try { await navigator.clipboard.writeText(byId[d.id].code.full); b.textContent = 'Kopyalandı'; } catch { b.textContent = 'Kopyalanamadı, elle seç'; } setTimeout(() => { b.textContent = 'Kopyala'; }, 2000); },
  line(d) {
    const s = ui.bug[d.n], i = +d.i, b = B[d.n - 1], g = b.bad.findIndex(x => x.includes(i));
    if (g >= 0) { if (!s.found.includes(g)) s.found.push(g); s.msg = 'Doğru satır. Bir hata daha var, aramaya devam et.'; s.msgok = true; }
    else { if (!s.miss.includes(i)) s.miss.push(i); s.msg = `${i + 1}. satırda hata yok. Başka bir satıra bak.`; s.msgok = false; }
    render(false, s.found.length === b.bad.length ? '#duzelt .opts button' : `[data-act=line][data-i="${i}"]`);
  },
  hint(d) { ui.bug[d.n].hint++; render(false, '[data-act=hint]'); },
  fix(d) { ui.bug[d.n].pick.push(+d.i); if (+d.i === 0) put('bugs', d.n, 2); render(false); if (+d.i === 0) scrollTo(0, 0); },
  peek(d) { ui.bug[d.n].peek = true; if (val('bugs', d.n) !== 2) put('bugs', d.n, 1); render(false); scrollTo(0, 0); },
  reset(d) { delete ui.bug[d.n]; render(true); },
  start() {
    const p = testPool(); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    ui.test = { list: p.slice(0, 10), i: 0 }; ui.test.list.forEach(q => delete ui.ans['t' + q]); render(true);
  },
  nextq() {
    const t = ui.test; t.i++;
    if (t.i === t.list.length) put('test', String(Date.now()), `${t.list.filter(q => ui.ans['t' + q]?.[0] === 0).length} ${t.list.length} ${ui.unit} ${ui.kind}`);
    render(true);
  },
  quit() { ui.test = null; render(true); }
};
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
main.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) acts[b.dataset.act](b.dataset, b); });
main.addEventListener('pointerdown', e => { if (e.target.closest('.tus button')) e.preventDefault(); });   // klavye kapanmasın
main.addEventListener('submit', e => {
  e.preventDefault(); const k = e.target.dataset.form, { t, x } = exKey(k), s = ui.ex[k] ||= {}; s.text = document.getElementById('cevap').value;
  if (!s.text.trim()) return document.getElementById('cevap').focus();
  s.n = (s.n || 0) + 1; s.ok = same(s.text, x); s.end = s.ok || s.n > 1;
  if (s.ok) { put('ex', k, s.n > 1 ? 2 : 1); autoDone(t); } else put('ex', k, 0);
  render(false, s.end ? '.gorev .row .main,[data-act=exagain]' : '#cevap');
});
const paintEd = a => { const p = a.parentNode; p.querySelector('pre code').innerHTML = paint(a.value) + '\n'; p.parentNode.querySelector('.no').textContent = nums(a.value); };
main.addEventListener('input', e => {
  if (e.target.id === 'arama') { ui.q = e.target.value; document.getElementById('bulunan').innerHTML = found(); }
  if (e.target.dataset.note) { put('note', e.target.dataset.note, e.target.value); document.getElementById('notdurum').textContent = saveFail ? saveText() : 'Kaydedildi.'; }
  if (e.target.matches('textarea[data-k]')) { draft[e.target.dataset.k] = e.target.value; saveDraft(); paintEd(e.target); }
});
let leave = false;                       // Esc'ten sonra Tab, alandan çıkar
main.addEventListener('keydown', e => {
  const a = e.target; if (!a.matches('textarea[data-k]')) return;
  if (e.key === 'Escape') { leave = true; return; }
  const ins = s => document.execCommand('insertText', false, s);
  if (e.key === 'Tab' && !leave && !e.shiftKey) { e.preventDefault(); ins('    '); }
  else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); acts.run({ k: a.dataset.k }); }
  else if (e.key === 'Enter' && !e.isComposing) { const l = a.value.slice(0, a.selectionStart).split('\n').pop(), g = l.match(/^\s*/)[0] + (/\{\s*$/.test(l) ? '    ' : ''); if (g) { e.preventDefault(); ins('\n' + g); } }
  leave = false;
});
main.addEventListener('toggle', e => { if (e.target.dataset?.all) ui.all[e.target.dataset.all] = e.target.open; }, true);
if (SITE) Object.assign(acts, siteActs);
main.addEventListener('change', e => {
  if (e.target.id === 'yedek') { if (e.target.files[0]) readBackup(e.target.files[0]); return; }
  const v = e.target.value;
  if (e.target.id === 'unite-sec') ui.unit = v; else if (e.target.id === 'tur-sec') ui.kind = v;
  else if (e.target.id === 'lab-virt') Object.assign(labState('secim'), { virt: +v, pick: null }); else if (e.target.id === 'lab-via') Object.assign(labState('secim'), { via: v, pick: null }); else return;
  render(false, '#' + e.target.id);
});
addEventListener('hashchange', visit);
let rs = 0; addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(pics); });

const start = async saved => {
  try {
    [T, U, B, G] = await Promise.all(['konular.json', 'uniteler.json', 'hatalar.json', 'sahneler.json'].map(async f => { const r = await fetch(f); if (!r.ok) throw new Error(f); return r.json(); }));
  } catch {
    main.innerHTML = '<div class="sayfa"><h1>Konular yüklenemedi</h1><p>Bağlantını kontrol edip sayfayı yenile.</p></div>'; return;
  }
  for (const t of T) { byId[t.id] = t; NEX += t.ex.length; t.head = plain(t.id + ' ' + t.title); t.find = plain([t.id, t.title, ...t.body, ...t.keys, ...t.lesson.why, t.code.src].join(' ')); }
  if (saved?.ui) { ui = { ...ui, ...saved.ui }; for (const k in ui.ans) if (!Array.isArray(ui.ans[k])) delete ui.ans[k]; for (const k in ui.res) if (ui.res[k].wait) delete ui.res[k]; merge(S, saved.S); Object.assign(draft, saved.draft); render(false); scrollTo(0, saved.y || 0); } else visit();
  window.claude?.hot?.snapshot(() => ({ ui, S, draft, y: scrollY }));
  connect(); if (SITE) siteStart();
};
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}

// Adım adım görseller: her adım, kutulara (nesneler) ve oklara (pointer) uygulanan küçük işlemlerdir.
window.Gorsel = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fresh = () => ({ box: new Map(), arrow: new Map(), alias: [], frames: [{ n: '' }], out: '', ns: 0, nh: 0 });
  const under = (a, b) => a === b || a.startsWith(b + '/');
  const drop = (z, id) => { for (const k of [...z.box.keys()]) if (under(k, id)) z.box.delete(k); for (const [a, b] of [...z.arrow]) if (under(a, id) || under(b, id)) z.arrow.delete(a); z.alias = z.alias.filter(x => !under(x[1], id)); };
  const step = (z, ops) => {
    for (const [k, b] of [...z.box]) { b.hit = false; if (b.dead && z.box.has(k) && ![...z.arrow.values()].some(t => under(t, k) || under(k, t))) drop(z, k); }
    for (const [o, a, b, c] of ops) {
      if (o === '+') {
        const top = a.split('/')[0], up = z.box.get(a.slice(0, a.lastIndexOf('/')));
        let adr = up ? up.adr : a[0] === 's' ? 1000 + 16 * z.ns++ : a[0] === 'h' ? 5000 + 16 * z.nh++ : 0;
        const cell = a.match(/\/\[(\d+)\]$/); if (cell) adr = up.adr + 4 * cell[1]; else if (/\/son$/.test(a)) adr = up.adr + 4 * [...z.box.keys()].filter(k => k.startsWith(top + '/[')).length;
        z.box.set(a, { type: b, val: c, adr, f: z.frames.length - 1, hit: true });
      } else if (o === '=') { const x = z.box.get(a); x.val = b; x.hit = true; z.arrow.delete(a); }
      else if (o === '>') { z.arrow.set(a, b); z.box.get(a).hit = true; z.box.get(a).val = ''; }
      else if (o === '-') for (const [k, x] of z.box) { if (under(k, a)) { x.dead = true; x.hit = false; z.arrow.delete(k); } }
      else if (o === '~') { z.alias.push([a, b]); z.box.get(b).hit = true; }
      else if (o === '~-') z.alias = z.alias.filter(x => x[0] !== a);
      else if (o === '*') z.box.get(a).hit = true;
      else if (o === '[') z.frames.push({ n: a });
      else if (o === ']') { const f = z.frames.length - 1; for (const [k, x] of [...z.box]) if (x.f === f && k[0] === 's') drop(z, k); z.frames.pop(); }
      else if (o === 'out') z.out += a;
    }
    return z;
  };
  const at = (s, n) => { const z = fresh(); for (let i = 0; i <= n; i++) step(z, s.steps[i].ops); return z; };
  const draw = (z, s) => {
    const kids = p => [...z.box.keys()].filter(k => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/'));
    const one = id => {
      const b = z.box.get(id), c = kids(id), t = z.arrow.get(id), dead = t && z.box.get(t)?.dead, al = z.alias.filter(x => x[1] === id).map(x => x[0]);
      const v = t ? (s.adres && z.box.get(t).adr ? 'adres ' + z.box.get(t).adr : '') : b.val;
      const name = id.split('/').pop().replace(/^[shc]:/, '');
      return `<div class="bx ${b.hit ? 'hit' : ''} ${b.dead ? 'dead' : ''} ${/\[/.test(b.type) ? 'dizi' : ''} ${b.type === 'sınır' ? 'son' : ''}" data-b="${esc(id)}"><div class="bh"><b>${id[0] === 'h' && !id.includes('/') ? '' : esc(name)}</b>${al.map(x => `<i>${esc(x)}</i>`).join('')}<small>${esc(b.type)}</small></div>${v !== '' || t ? `<div class="bv ${dead ? 'kotu' : ''}">${esc(v || '●')}${dead ? ' <small>geçersiz</small>' : ''}</div>` : ''}${c.length ? `<div class="bk">${c.map(one).join('')}</div>` : ''}${s.adres && !id.includes('/') && b.adr ? `<div class="ba">adres ${b.adr}</div>` : ''}${b.dead ? '<div class="bo">yok oldu</div>' : ''}</div>`;
    };
    const tops = r => [...z.box.keys()].filter(k => k[0] === r && !k.includes('/')), use = r => s.steps ? s.steps.some(x => x.ops.some(o => o[0] === '+' && o[1][0] === r)) : tops(r).length;
    const stack = z.frames.map((f, i) => { const l = tops('s').filter(k => z.box.get(k).f === i); return f.n ? `<div class="fr"><div class="fn">${esc(f.n)}</div>${l.map(one).join('')}</div>` : l.map(one).join(''); }).join('');
    return `<div class="sahne"><svg aria-hidden="true"></svg><div class="kol"><h4>${s.yer || (use('h') ? 'Stack (yerel nesneler)' : 'Bellek')}</h4>${stack || '<p class="small">Henüz nesne yok.</p>'}</div>${use('h') ? `<div class="kol"><h4>Heap (new ile kurulanlar)</h4>${tops('h').map(one).join('')}</div>` : ''}${use('c') ? `<div class="kol"><h4>Class tabloları</h4>${tops('c').map(one).join('')}</div>` : ''}</div>`;
  };
  // Okları kutuların gerçek yerlerine göre çizer
  const wires = (el, z) => {
    const svg = el.querySelector('svg'), R = el.getBoundingClientRect(); if (!svg || !R.width) return;
    svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    const find = id => [...el.querySelectorAll('[data-b]')].find(x => x.dataset.b === id); let i = 0, h = '';
    for (const [a, b] of z.arrow) {
      const A = find(a), B = find(b); if (!A || !B) continue;
      const p = (A.querySelector(':scope>.bv') || A).getBoundingClientRect(), q = B.getBoundingClientRect(), bad = z.box.get(b).dead;
      const x1 = p.right - R.left - 6, y1 = p.top + p.height / 2 - R.top; let x2, y2, d;
      if (/\/(\[\d+\]|son)$/.test(b)) { x2 = q.left + q.width / 2 - R.left; y2 = q.bottom - R.top + 7; d = `M${x1} ${y1}C${x1 + 34} ${y1 - 8} ${x2} ${y2 + 42} ${x2} ${y2}`; }
      else if (q.left > p.right + 8) { x2 = q.left - R.left - 8; y2 = q.top + Math.min(q.height / 2, 22) - R.top; const m = (x1 + x2) / 2; d = `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`; }
      else { const out = 20 + 11 * i; x2 = q.right - R.left + 8; y2 = q.top + Math.min(q.height / 2, 20) - R.top + 5 * i; const m = Math.min(R.width - 6, Math.max(x1, x2) + out); d = `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`; }
      const [ux, uy] = /\/(\[\d+\]|son)$/.test(b) ? [0, -1] : q.left > p.right + 8 ? [1, 0] : [-1, 0];
      h += `<path class="${bad ? 'kotu' : ''}" d="${d}"/><path class="uc ${bad ? 'kotu' : ''}" d="M${x2 + ux * 7} ${y2 + uy * 7}L${x2 - uy * 5} ${y2 + ux * 5}L${x2 + uy * 5} ${y2 - ux * 5}Z"/>`; i++;
    }
    svg.innerHTML = h;
  };
  let live = null; const ro = new ResizeObserver(() => live && document.contains(live[0]) && wires(...live));
  const mount = (el, z) => { ro.disconnect(); live = null; if (!el) return; live = [el, z]; ro.observe(el); wires(el, z); };
  return { at, draw, mount, wires, fresh, step, esc };
})();

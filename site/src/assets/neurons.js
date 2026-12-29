// A faint patchwork of neurons that grows only in the empty parts of the page, never behind words.
// It stands still. Pointing at a neuron sometimes makes it fire, and the signal runs on to its neighbours.
{
  const NS = 'http://www.w3.org/2000/svg', C = 8, still = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (n, c, parent) => { const e = document.createElementNS(NS, n); if (c) e.setAttribute('class', c); parent?.append(e); return e; };
  const svg = el('svg', 'neurons'); svg.setAttribute('aria-hidden', 'true'); document.body.prepend(svg);
  let cells = [], was = '', raf = 0, signals = [];

  // Same page, same pattern: random numbers are seeded by page and position.
  const seeded = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };

  const grow = () => {
    const main = document.querySelector('main'), foot = document.querySelector('.site-footer'); if (!main || !foot) return;
    const o = document.body.getBoundingClientRect(), W = document.documentElement.clientWidth, top = document.querySelector('.site-header').getBoundingClientRect().bottom - o.top, H = Math.floor(foot.getBoundingClientRect().top - o.top - top), page = main.querySelector('h1')?.textContent || '';
    const key = [W, H, top, page].join(); if (key === was) return; was = key;
    svg.replaceChildren(); cells = []; signals = []; over = null;
    svg.style.top = top + 'px'; svg.setAttribute('width', W); svg.setAttribute('height', H);

    // Distance from every grid cell to the nearest word, card, picture or page edge.
    const nx = Math.ceil(W / C), ny = Math.ceil(H / C), far = new Float32Array(nx * ny).fill(999), rects = [...main.querySelectorAll('.card, .button, .facts, .callout, .section-head, .chip, img, pre, table')].map(n => n.getBoundingClientRect());
    const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), range = document.createRange();
    while (walk.nextNode()) if (walk.currentNode.data.trim()) { range.selectNodeContents(walk.currentNode); rects.push(...range.getClientRects()); }
    for (const q of rects) {
      if (!q.width) continue;
      const x0 = Math.max(0, Math.floor((q.left - o.left - 8) / C)), x1 = Math.min(nx - 1, Math.floor((q.right - o.left + 8) / C)), y0 = Math.max(0, Math.floor((q.top - o.top - top - 8) / C)), y1 = Math.min(ny - 1, Math.floor((q.bottom - o.top - top + 8) / C));
      for (let j = y0; j <= y1; j++) far.fill(0, j * nx + x0, j * nx + x1 + 1);
    }
    const D = C * 1.4142, at = (i, j) => i < 0 || j < 0 || i >= nx || j >= ny ? 999 : far[j * nx + i];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) far[j * nx + i] = Math.min(at(i, j), at(i - 1, j) + C, at(i, j - 1) + C, at(i - 1, j - 1) + D, at(i + 1, j - 1) + D);
    for (let j = ny - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) far[j * nx + i] = Math.min(at(i, j), at(i + 1, j) + C, at(i, j + 1) + C, at(i + 1, j + 1) + D, at(i - 1, j + 1) + D);
    // Off the left and right edges counts as open space; the header and footer do not.
    const room = (x, y) => y < 6 || y > H - 6 ? 0 : at(Math.max(0, Math.min(nx - 1, Math.floor(x / C))), Math.floor(y / C));

    // Cell bodies on a loose grid, wherever there is space for one.
    const G = W < 720 ? 100 : 146;
    for (let gy = 0; gy * G < H; gy++) for (let gx = 0; gx * G < W + G; gx++) {
      const r = seeded(page + gx + '/' + gy); let best = null;
      for (let k = 0; k < 6; k++) { const x = (gx + .08 + r() * .84) * G - G * .3 * (gy % 2), y = (gy + .08 + r() * .84) * G, d = Math.min(room(x, y), 60); if (!best || d > best.d + 8) best = { x, y, d }; }
      if (best.d < (W < 720 ? 30 : 40) || best.x > W + 10 || cells.some(c => Math.hypot(c.x - best.x, c.y - best.y) < G * .62)) continue;
      cells.push({ ...best, r, links: [], size: 2.6 + r() * 2.2, lit: 0 });
    }

    const f = n => n.toFixed(1), mids = p => { let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 1; i < p.length - 1; i++) d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + p[i + 1][0]) / 2)} ${f((p[i][1] + p[i + 1][1]) / 2)}`; const z = p[p.length - 1]; return d + `L${f(z[0])} ${f(z[1])}`; };
    for (const c of cells) {
      const { r } = c, d = ['', '', '']; c.g = el('g', '', svg);
      // Dendrites wander outward, thin as they branch, and turn away from words.
      const branch = (x, y, a, n, order) => {
        const p = [[x, y]]; let bend = (r() - .5) * .22;
        for (let i = 0; i < n; i++) {
          bend += (r() - .5) * .22; bend *= .85; a += bend; let ok = false;
          for (const t of [0, .5, -.5, 1, -1]) { const X = x + Math.cos(a + t) * 7, Y = y + Math.sin(a + t) * 7; if (room(X, Y) > 9) { a += t; x = X; y = Y; ok = true; break; } }
          if (!ok) break; p.push([x, y]);
          if (order < 2 && i > 1 && r() < .2) branch(x, y, a + (r() < .5 ? -1 : 1) * (.45 + r() * .5), Math.ceil((n - i) * .8), order + 1);
        }
        if (p.length > 2) d[order] += mids(p);
      };
      const n = 4 + Math.floor(r() * 3), turn = r() * 6.28; c.arms = [];
      for (let i = 0; i < n; i++) { const a = turn + i / n * 6.28 + (r() - .5) * .5; c.arms.push(a); branch(c.x + Math.cos(a) * c.size * .7, c.y + Math.sin(a) * c.size * .7, a, 5 + Math.floor(r() * 6), 0); }
      d.forEach((q, i) => q && el('path', 'd' + i, c.g).setAttribute('d', q));
      // The body swells a little toward each dendrite.
      const b = []; for (const a of c.arms) b.push([c.x + Math.cos(a) * c.size * 1.7, c.y + Math.sin(a) * c.size * 1.7], [c.x + Math.cos(a + 3.14 / n) * c.size * .85, c.y + Math.sin(a + 3.14 / n) * c.size * .85]);
      const m = (p, q) => f((p[0] + q[0]) / 2) + ' ' + f((p[1] + q[1]) / 2); let s = 'M' + m(b[b.length - 1], b[0]); b.forEach((p, i) => s += `Q${f(p[0])} ${f(p[1])} ${m(p, b[(i + 1) % b.length])}`);
      el('path', 'soma', c.g).setAttribute('d', s + 'Z');
    }
    // Axons: a long thin fibre to the nearest neighbours that can be reached without crossing words.
    cells.forEach((c, i) => {
      const near = cells.map((q, j) => [Math.hypot(q.x - c.x, q.y - c.y), j]).filter(q => q[1] > i && q[0] < G * 1.75).sort((a, b) => a[0] - b[0]).slice(0, 2);
      for (const [len, j] of near) {
        const q = cells[j], ux = (q.x - c.x) / len, uy = (q.y - c.y) / len, bow = (c.r() - .5) * len * .3, wob = (c.r() - .5) * len * .14, p = []; let ok = true;
        for (let k = 0; k <= 10; k++) { const s = k / 10, e = bow * Math.sin(s * Math.PI) + wob * Math.sin(s * 6.283), x = c.x + ux * len * s - uy * e, y = c.y + uy * len * s + ux * e; if (room(x, y) < 10) { ok = false; break; } p.push([x, y]); }
        if (!ok) continue;
        const path = el('path', 'axon', svg); path.setAttribute('d', mids(p)); c.links.push([q, path, 1]); q.links.push([c, path, -1]);
      }
    });
  };

  const light = c => { c.g.classList.add('lit'); clearTimeout(c.off); c.off = setTimeout(() => c.g.classList.remove('lit'), 1100); };
  // Signals travel up to three neighbours, then die out.
  const fire = (c, hops, from) => {
    const now = performance.now(); if (now - c.lit < 2600) return; c.lit = now; light(c);
    if (still.matches || document.documentElement.classList.contains('calm') || !hops) return;
    for (const [to, path, dir] of c.links) if (to !== from && signals.length < 8 && path.classList.toggle('lit', true)) signals.push({ to, from: c, path, dir, hops, len: path.getTotalLength(), t: 0, dot: el('circle', 'signal', svg) });
    if (signals.length && !raf) { last = now; raf = requestAnimationFrame(step); }
  };
  let last = 0;
  const step = now => {
    const dt = Math.min(now - last, 60); last = now; const done = [];
    signals = signals.filter(s => {
      s.t += dt * .11; if (s.t >= s.len || !s.path.isConnected) { s.dot.remove(); s.path.classList.remove('lit'); if (s.path.isConnected) done.push(s); return false; }
      const p = s.path.getPointAtLength(s.dir > 0 ? s.t : s.len - s.t); s.dot.setAttribute('cx', p.x); s.dot.setAttribute('cy', p.y); s.dot.setAttribute('r', 1.8); return true;
    });
    for (const s of done) fire(s.to, Math.random() < .75 ? s.hops - 1 : 0, s.from);
    raf = signals.length ? requestAnimationFrame(step) : 0;
  };
  // About two in five visits set one off, and never more than three misses in a row.
  let px = -1, py = -1, over = null, misses = 0;
  const touch = e => {
    if (e.clientX === px && e.clientY === py) return; px = e.clientX; py = e.clientY;
    const o = svg.getBoundingClientRect(), x = px - o.left, y = py - o.top; let best = null, bd = 56;
    for (const c of cells) { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = c; } }
    if (best === over) return; over = best; if (!best) return;
    if (Math.random() < .4 || misses > 2) { misses = 0; fire(best, 3); } else misses++;
  };
  addEventListener('pointermove', touch, { passive: true }); addEventListener('pointerdown', touch, { passive: true });
  let wait = 0; const again = () => { clearTimeout(wait); wait = setTimeout(grow, 150); };
  grow(); document.fonts?.ready.then(again); addEventListener('load', again);
  const size = new ResizeObserver(again); size.observe(document.body);
}

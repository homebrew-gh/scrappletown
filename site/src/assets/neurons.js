// A faint background of neurons, grown in the empty parts of the page and never behind words.
// They are drawn after stained tissue under a microscope: a cell body, dendrites that branch and
// taper to hairs, and one long thin axon that ends in small knobs beside another cell.
// They stand still. Pointing at one sometimes makes it fire, and the signal runs down its axon to the next.
// Now and then one in view fires by itself, more quietly, so the page feels alive without a cursor.
{
  const NS = 'http://www.w3.org/2000/svg', C = 8, TAU = Math.PI * 2;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const isStill = () => still.matches || document.documentElement.classList.contains('calm');
  const el = (n, c, parent) => { const e = document.createElementNS(NS, n); if (c) e.setAttribute('class', c); parent?.append(e); return e; };
  const svg = el('svg', 'neurons'); svg.setAttribute('aria-hidden', 'true'); document.body.prepend(svg);
  let cells = [], was = '', count = 0, lastTouch = -1e9;

  // Same page, same pattern: random numbers are seeded by page and position.
  const seeded = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const f = n => (Math.round(n * 100) / 100).toString();

  // A fibre as a filled outline, so that it can taper. p: [x, y, half width] along its middle.
  const strip = p => {
    const n = p.length; if (n < 2) return '';
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, w = p[i][2];
      L.push([p[i][0] - dy / q * w, p[i][1] + dx / q * w]); R.push([p[i][0] + dy / q * w, p[i][1] - dx / q * w]);
    }
    const run = s => { let d = ''; for (let i = 1; i < s.length - 1; i++) d += `Q${f(s[i][0])} ${f(s[i][1])} ${f((s[i][0] + s[i + 1][0]) / 2)} ${f((s[i][1] + s[i + 1][1]) / 2)}`; const z = s[s.length - 1]; return d + `L${f(z[0])} ${f(z[1])}`; };
    R.reverse(); return `M${f(L[0][0])} ${f(L[0][1])}` + run(L) + `L${f(R[0][0])} ${f(R[0][1])}` + run(R) + 'Z';
  };
  const knob = (x, y, r) => `M${f(x + r)} ${f(y)}A${f(r)} ${f(r)} 0 1 1 ${f(x - r)} ${f(y)}A${f(r)} ${f(r)} 0 1 1 ${f(x + r)} ${f(y)}Z`;

  // Distance from every spot to the nearest word, card, picture or button.
  const survey = (main, o, top, W, H) => {
    const nx = Math.ceil(W / C), ny = Math.ceil(H / C), far = new Float32Array(nx * ny).fill(999);
    const rects = [...main.querySelectorAll('.card, .app, .lab-strip, .lab-notes, .example, .button, .facts, .callout, .section-head, .working-on, .stream-item, .post-footer, h2, img, pre, table, .shot, .shots figure, .rack')].map(n => n.getBoundingClientRect());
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
    // Cells may run off any edge of the page, like tissue running off a slide.
    return (x, y) => at(Math.max(0, Math.min(nx - 1, Math.floor(x / C))), Math.max(0, Math.min(ny - 1, Math.floor(y / C))));
  };

  // Where cells sit. Rows are settled from the top down, so a picture that loads late only changes what is below it.
  const settle = (room, W, H, page, col) => {
    const out = [], small = W < 720, row = 44;
    for (let j = 0; j * row < H; j++) {
      const r = seeded(page + '#' + j), tries = [];
      for (let x = r() * 50 - 20; x < W + 20; x += 34 + r() * 26) tries.push({ x, y: j * row + r() * row, k: r(), t: r(), s: r() });
      tries.sort((a, b) => a.k - b.k);
      for (const c of tries) {
        const inside = c.x > col.left && c.x < col.right, clear = room(c.x, c.y); if (clear < (small ? 28 : 38) || small && (c.x < 14 || c.x > W - 14) || inside && !small && col.right - col.left < 760) continue;
        c.back = c.s < .22; c.R = (c.back ? 84 : 100 + c.s * 46) * (small ? .72 : 1);
        if (c.y < c.R * (small ? .3 : .5)) continue;
        // How much of the space around it is really free.
        const reach = inside && !small ? Math.max(c.R, 108) : c.R; let free = 0; for (let a = 0; a < 12; a++) for (const q of [.45, .9]) { const X = c.x + Math.cos(a / 12 * TAU) * reach * q, Y = c.y + Math.sin(a / 12 * TAU) * reach * q; if (room(X, Y) > 10 && !(inside && (Y < 0 || Y > H))) free++; }
        // Reading pages keep their column free of cells. Wider ones, like a row with one card, need a real clearing.
        if (free < (small ? 12 : inside ? 22 : 13)) continue;
        if (out.some(o => Math.hypot(o.x - c.x, (o.y - c.y) * .92) < (o.R + c.R) * (W > 1500 ? 1.27 : 1.12))) continue;
        out.push(c);
      }
    }
    return out;
  };

  // Dendrites grow toward scattered targets, each taking the nearest tip. That is what gives real arbors their look.
  const grow = (c, all, room, r) => {
    const { x, y, R } = c, pyramid = c.t < .62, up = -Math.PI / 2 + (r() - .5) * .5, size = R * (.07 + r() * .016);
    c.size = size; c.up = up; c.pyramid = pyramid;
    const aim = [], put = (px, py) => { const q = room(px, py); if (q > 9 && r() < (q - 6) / 22 && !all.some(o => o !== c && Math.hypot(o.x - px, o.y - py) < Math.hypot(x - px, y - py) * .96)) aim.push({ x: px, y: py, n: 0, d: 1e9 }); };
    const polar = (a, d) => put(x + Math.cos(a) * d, y + Math.sin(a) * d);
    const starts = [];
    if (pyramid) {
      // One tall apical dendrite with a tuft, a few side shoots, and a skirt of basal ones.
      for (let i = 0; i < 46; i++) { const s = r(); polar(up + (r() - .5) * (.55 + s * .5), R * (.95 + .5 * s)); }
      for (let i = 0; i < 24; i++) { const s = .35 + r() * .6, side = (r() < .5 ? -1 : 1) * R * (.14 + r() * .32); put(x + Math.cos(up) * R * s - Math.sin(up) * side, y + Math.sin(up) * R * s + Math.cos(up) * side); }
      for (let i = 0; i < 100; i++) polar(up + Math.PI + (r() - .5) * 3.5, R * (.25 + .62 * Math.sqrt(r())));
      starts.push(up); const n = 3 + Math.floor(r() * 3); for (let i = 0; i < n; i++) starts.push(up + Math.PI + ((i + .5) / n - .5) * 3.3 + (r() - .5) * .35);
    } else {
      const e = .72 + r() * .28, tilt = r() * Math.PI;
      for (let i = 0; i < 170; i++) { const a = r() * TAU, d = R * (.22 + .78 * Math.sqrt(r())), u = Math.cos(a) * d, v = Math.sin(a) * d * e; put(x + u * Math.cos(tilt) - v * Math.sin(tilt), y + u * Math.sin(tilt) + v * Math.cos(tilt)); }
      const n = 5 + Math.floor(r() * 3), a0 = r() * TAU; for (let i = 0; i < n; i++) starts.push(a0 + (i + (r() - .5) * .5) / n * TAU);
    }
    const S = 4.6, N = [{ x, y, p: -1, a: 0, c: 0, k: [] }], add = (px, py, p, a, cu) => { const i = N.push({ x: px, y: py, p, a, c: cu, k: [] }) - 1; N[p].k.push(i); for (const t of aim) { const d = Math.hypot(t.x - px, t.y - py); if (d < t.d) { t.d = d; t.n = i; } } return i; };
    for (const a of starts) { const px = x + Math.cos(a) * size * .9, py = y + Math.sin(a) * size * .9; if (room(px, py) > 7) add(px, py, 0, a, 0); }
    let live = aim.filter(t => t.n && t.d > 8);
    for (let turn = 0; turn < 80 && live.length && N.length < 640; turn++) {
      const pull = new Map();
      for (const t of live) { const g = pull.get(t.n) || pull.set(t.n, [0, 0, []]).get(t.n), d = t.d || 1; g[0] += (t.x - N[t.n].x) / d; g[1] += (t.y - N[t.n].y) / d; g[2].push(t); }
      for (const [i, g] of pull) {
        const n = N[i], q = Math.hypot(g[0], g[1]) || 1, cu = n.c * .8 + (r() - .5) * .5, keep = n.k.length ? .35 : 1.05;
        const vx = g[0] / q + Math.cos(n.a) * keep, vy = g[1] / q + Math.sin(n.a) * keep, a = Math.atan2(vy, vx) + cu;
        const px = n.x + Math.cos(a) * S, py = n.y + Math.sin(a) * S;
        if (n.k.length > 1 || room(px, py) < 8 || n.k.some(k => Math.hypot(N[k].x - px, N[k].y - py) < S * .55)) { for (const t of g[2]) t.d = -1; continue; }
        add(px, py, i, a, cu);
      }
      live = live.filter(t => t.d > 8);
    }
    // Real side branches run a little way, so drop the stubs.
    for (let i = N.length - 1; i > 0; i--) N[i].deep = 1 + Math.max(0, ...N[i].k.map(k => N[k].deep));
    for (const n of N) if (n.k.length > 1) { const most = Math.max(...n.k.map(k => N[k].deep)); n.k = n.k.filter(k => N[k].deep > 3 || N[k].deep === most); }
    // Thickness: every branch carries what it feeds, plus a slow taper.
    const E = 2.1; for (let i = N.length - 1; i > 0; i--) { const n = N[i]; n.w = n.k.length ? n.k.reduce((s, k) => s + N[k].w ** E, 0) + .012 : .3 ** E; n.w = Math.min(n.w ** (1 / E), size * .34); }
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i < N.length; i++) { const n = N[i], k = n.k.length && N[n.k.reduce((a, b) => N[a].w > N[b].w ? a : b)], p = N[n.p]; if (k && n.p) { n.x = n.x * .5 + (p.x + k.x) * .25; n.y = n.y * .5 + (p.y + k.y) * .25; } }
    let d = ''; c.tips = [];
    const swell = n => n.w + size * .62 * Math.exp(-((Math.hypot(n.x - x, n.y - y) / (size * 1.05)) ** 2));
    const follow = (from, first) => {
      const p = [from ? [N[from].x, N[from].y, N[first].w * 1.15] : [x, y, size * .6]]; let i = first; const later = [];
      for (;;) {
        const n = N[i]; p.push([n.x, n.y, swell(n) * (.9 + r() * .2)]);
        if (!n.k.length) { p[p.length - 1][2] = .12; c.tips.push([n.x, n.y]); break; }
        const k = n.k.reduce((a, b) => N[a].w >= N[b].w ? a : b); for (const o of n.k) if (o !== k) later.push([i, o]); i = k;
      }
      d += strip(p); for (const [a, b] of later) follow(a, b);
    };
    for (const k of N[0].k) if (N[k].deep > 4) follow(0, k);
    // The body itself: rounder in star-shaped cells, drawn up into a teardrop in pyramidal ones.
    const b = [], m = 14, j0 = r() * 9; for (let i = 0; i < m; i++) { const a = -i / m * TAU, u = Math.cos(a), v = Math.sin(a), q = size * (.92 + .07 * Math.sin(a * 3 + j0)), ux = u * q * (pyramid ? 1.22 : 1.04), vy = v * q * (pyramid ? .92 - .16 * u : .94); b.push([x + ux * Math.cos(up) - vy * Math.sin(up), y + ux * Math.sin(up) + vy * Math.cos(up)]); }
    let s = `M${f((b[m - 1][0] + b[0][0]) / 2)} ${f((b[m - 1][1] + b[0][1]) / 2)}`; b.forEach((p, i) => { const z = b[(i + 1) % m]; s += `Q${f(p[0])} ${f(p[1])} ${f((p[0] + z[0]) / 2)} ${f((p[1] + z[1]) / 2)}`; });
    c.d = d + s + 'Z'; c.ok = N.length > 45;
  };

  // The axon leaves from the base, wanders to a neighbour it can reach without touching words, and ends in a spray of knobs.
  const wire = (c, all, room, r) => {
    const near = all.filter(o => o !== c && o.ok && o.to !== c).map(o => [Math.hypot(o.x - c.x, o.y - c.y), o]).filter(q => q[0] < 430).sort((a, b) => (a[0] + (a[1].fed || 0) * 160) - (b[0] + (b[1].fed || 0) * 160)).slice(0, 5);
    for (const [len, o] of near) for (const bow of [.16, -.16, .34, -.34, 0]) {
      const a = c.pyramid ? c.up + Math.PI + (r() - .5) * .5 : Math.atan2(o.y - c.y, o.x - c.x) + (r() - .5), x0 = c.x + Math.cos(a) * c.size * .7, y0 = c.y + Math.sin(a) * c.size * .7;
      const ux = (o.x - c.x) / len, uy = (o.y - c.y) / len, stop = len - o.R * (.34 + r() * .16), ex = c.x + ux * stop - uy * o.R * .12, ey = c.y + uy * stop + ux * o.R * .12;
      const k1 = [x0 + Math.cos(a) * len * .34, y0 + Math.sin(a) * len * .34], k2 = [ex - ux * len * .3 - uy * bow * len, ey - uy * len * .3 + ux * bow * len], n = Math.max(12, Math.round(len / 9)), p = [], w1 = r() * TAU, w2 = r() * TAU; let ok = true;
      for (let i = 0; i <= n && ok; i++) {
        const t = i / n, q = 1 - t, g = Math.sin(t * Math.PI), wob = g * (3.4 * Math.sin(t * len / 23 + w1) + 1.8 * Math.sin(t * len / 11 + w2));
        const X = q * q * q * x0 + 3 * q * q * t * k1[0] + 3 * q * t * t * k2[0] + t * t * t * ex - uy * wob, Y = q * q * q * y0 + 3 * q * q * t * k1[1] + 3 * q * t * t * k2[1] + t * t * t * ey + ux * wob;
        if (room(X, Y) < 9) ok = false; p.push([X, Y, .42 + 1.5 * Math.exp(-i * 9 / 7) + (i > 3 && i < n - 1 && r() < .16 ? .5 : 0)]);
      }
      if (!ok) continue;
      c.d += strip(p); let e = p[p.length - 1]; const head = Math.atan2(e[1] - p[p.length - 3][1], e[0] - p[p.length - 3][0]);
      for (let i = 0, m = 3 + Math.floor(r() * 3); i < m; i++) {
        let g = head + ((i + .5) / m - .5) * 2.1 + (r() - .5) * .3, [X, Y] = e; const q = [[X, Y, .36]];
        for (let s = 0, l = 3 + Math.floor(r() * 3); s < l; s++) { g += (r() - .5) * .7; X += Math.cos(g) * 4.4; Y += Math.sin(g) * 4.4; if (room(X, Y) < 9) break; q.push([X, Y, .3]); }
        if (q.length > 1) c.d += strip(q) + knob(q[q.length - 1][0], q[q.length - 1][1], 1.35);
      }
      c.to = o; o.fed = (o.fed || 0) + 1; c.route = 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L'); return;
    }
  };

  const plant = () => {
    const main = document.querySelector('main'), foot = document.querySelector('.site-footer'), headr = document.querySelector('.site-header'); if (!main || !foot || !headr) return;
    const o = document.body.getBoundingClientRect(), W = document.documentElement.clientWidth, top = headr.getBoundingClientRect().bottom - o.top, H = Math.floor(foot.getBoundingClientRect().top - o.top - top), page = main.querySelector('h1')?.textContent || '';
    const key = [W, H, top, page].join(); if (key === was) return; was = key;
    svg.style.top = top + 'px'; svg.setAttribute('width', W); svg.setAttribute('height', H);
    const room = survey(main, o, top, W, H), had = new Map([...svg.children].filter(n => n.key).map(n => [n.key, n]));
    const wrap = main.querySelector('.home-cols, .wrap')?.getBoundingClientRect() || { left: 0, right: W }; let all = settle(room, W, H, page, wrap); const rnd = c => seeded(page + Math.round(c.x) + '/' + Math.round(c.y));
    for (const c of all) { c.r = rnd(c); grow(c, all, room, c.r); }
    all = all.filter(c => c.ok); for (const c of all) wire(c, all, room, c.r);
    for (const c of all) {
      const k = c.d; c.g = had.get(k); had.delete(k); if (c.g) continue;
      c.g = el('g', c.back ? 'cell back' : 'cell', svg); c.g.key = k; const id = 'cell' + ++count, fade = el('radialGradient', '', c.g);
      for (const [a, v] of Object.entries({ id, gradientUnits: 'userSpaceOnUse', cx: f(c.x), cy: f(c.y), r: f(c.R * 1.15) })) fade.setAttribute(a, v);
      for (const [at, o] of [[0, 1], [.16, .95], [1, .42]]) { const q = el('stop', '', fade); q.setAttribute('offset', at); q.setAttribute('stop-opacity', o); }
      const body = el('path', '', c.g); body.setAttribute('d', k); body.setAttribute('fill', `url(#${id})`);
      const u = c.size * .12, n = el('circle', 'nucleus', c.g); n.setAttribute('cx', f(c.x + Math.cos(c.up) * -u)); n.setAttribute('cy', f(c.y + Math.sin(c.up) * -u)); n.setAttribute('r', f(c.size * .4));
    }
    had.forEach(n => n.remove()); svg.querySelectorAll('.signal').forEach(n => n.remove()); cells = all; over = null;
  };

  const light = (c, soft) => { c.g.classList.toggle('soft', !!soft); c.g.classList.add('lit'); clearTimeout(c.off); c.off = setTimeout(() => c.g.classList.remove('lit'), 700); };
  // A pulse slides down the axon and wakes the next cell. It travels at most four cells, then dies out.
  const fire = (c, hops, soft) => {
    const now = performance.now(); if (now - (c.last || -1e9) < 3000 && (soft || !c.soft)) return;
    c.last = now; c.soft = !!soft; if (!soft) lastTouch = now; light(c, soft);
    if (isStill() || !hops || !c.to || !c.g.isConnected) return;
    const s = el('path', soft ? 'signal soft' : 'signal', svg); s.setAttribute('d', c.route); const L = s.getTotalLength(), P = 26; s.style.strokeDasharray = `${P} ${L + P}`;
    const run = s.animate({ strokeDashoffset: [P, -L] }, { duration: 260 + L * 3.6, easing: 'linear', delay: 90, fill: 'both' });
    run.onfinish = () => { const on = s.isConnected; s.remove(); if (on && Math.random() < .8) fire(c.to, hops - 1, soft); };
  };
  // By itself: one cell at a time, every 3 to 7.5 seconds, up to two hops. Pauses briefly while the cursor is setting them off.
  const idle = () => {
    setTimeout(idle, 3000 + Math.random() * 4500);
    if (document.hidden || isStill() || performance.now() - lastTouch < 2500) return;
    const o = svg.getBoundingClientRect(), seen = c => c.x + o.left > 0 && c.x + o.left < innerWidth && c.y + o.top > 70 && c.y + o.top < innerHeight;
    const near = cells.filter(seen), pairs = near.filter(c => c.to && seen(c.to)), ready = pairs.length ? pairs : near; if (ready.length) fire(ready[Math.floor(Math.random() * ready.length)], 2, true);
  };
  setTimeout(idle, 1800);
  // About two in five visits set one off, and never more than three misses in a row.
  let px = -1, py = -1, over = null, misses = 0;
  const touch = e => {
    if (e.clientX === px && e.clientY === py) return; px = e.clientX; py = e.clientY;
    const o = svg.getBoundingClientRect(), x = px - o.left, y = py - o.top; let best = null, bd = 1;
    for (const c of cells) { const d = Math.hypot(c.x - x, c.y - y) / (c.R * .55); if (d < bd) { bd = d; best = c; } }
    if (best === over) return; over = best; if (!best) return;
    if (Math.random() < .4 || misses > 2) { misses = 0; fire(best, 4); } else misses++;
  };
  addEventListener('pointermove', touch, { passive: true }); addEventListener('pointerdown', touch, { passive: true });
  let wait = 0; const again = () => { clearTimeout(wait); wait = setTimeout(plant, 150); };
  plant(); document.fonts?.ready.then(again); addEventListener('load', again);
  const size = new ResizeObserver(again); size.observe(document.body);
}

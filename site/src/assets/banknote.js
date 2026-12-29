// Banknote engraving, drawn only where the page holds no words.
// canvas.note[data-ribbon]: twisting lines along the bottom of its box. canvas.note[data-rosette]: a lace seal at the right edge.
// canvas.note[data-side]: a faint ribbon down a page margin. It moves with scrolling, not time, so it is still while someone reads.
// data-seal picks the seal's pattern (one per category), data-print is its microprint.
{
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  const m = { x: 0, y: 0, tx: 0, ty: 0, k: 0, seen: -1e9 };
  let bands = [], leaf, accent, dark, dirty = true, t = 40, spin = 0, vel = 0, last = 0, scrolled = -1;
  // Lobes of the outer, inner and centre lace.
  const SEALS = { health: [12, 6, 5], finance: [18, 12, 8], aviation: [24, 3, 3], home: [8, 4, 4], memories: [30, 24, 12] };
  const PRINT = 'IN SCRAPPLE WE TRUST · LEGAL TENDER FOR ALL BREAKFASTS · ';

  const colors = () => {
    const s = getComputedStyle(root), v = n => s.getPropertyValue(n).trim();
    leaf = v('--leaf'); accent = v('--accent'); dark = parseInt(v('--paper').slice(1, 3), 16) < 128; dirty = true;
  };

  // Solid, then faded away around every line of text, card, picture and button that shares the space.
  const maskFor = (b, o, r) => {
    b.mask = document.createElement('canvas'); b.mask.width = b.cv.width; b.mask.height = b.cv.height;
    const k = b.mask.getContext('2d'); k.setTransform(r, 0, 0, r, 0, 0); k.fillRect(0, 0, b.W, b.H); k.globalCompositeOperation = 'destination-out';
    const g = k.createLinearGradient(0, b.H - 22, 0, b.H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); k.fillStyle = g; k.fillRect(0, b.H - 22, b.W, 22);
    const scope = b.cv.closest('main') || b.box, rects = [...scope.querySelectorAll('.card, .button, .facts, .callout, .section-head, img')].map(n => n.getBoundingClientRect());
    const walk = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT), range = document.createRange();
    while (walk.nextNode()) if (walk.currentNode.data.trim()) { range.selectNodeContents(walk.currentNode); rects.push(...range.getClientRects()); }
    for (const q of rects) {
      const x = q.left - o.left, y = q.top - o.top;
      if (!q.width || y > b.H + 60 || y + q.height < -60) continue;
      for (let i = 0; i <= 14; i++) {
        const p = 58 - i * 3.4; k.fillStyle = i === 14 ? '#000' : 'rgba(0,0,0,.16)'; k.beginPath();
        k[k.roundRect ? 'roundRect' : 'rect'](x - p, y - p * .6, q.width + 2 * p, q.height + p * 1.2, p * .6 + 6); k.fill();
      }
    }
  };

  const layout = () => {
    const r = Math.min(devicePixelRatio || 1, 2), W = root.clientWidth;
    bands = [...document.querySelectorAll('canvas.note:not([data-side])')].map(cv => {
      const box = cv.parentElement, o = box.getBoundingClientRect(), b = { cv, box, c: cv.getContext('2d'), W: o.width, H: o.height, seal: 'rosette' in cv.dataset && W >= 1120, ribbon: 'ribbon' in cv.dataset };
      cv.width = Math.round(b.W * r); cv.height = Math.round(b.H * r); b.c.setTransform(r, 0, 0, r, 0, 0);
      if (!b.W || !b.H) return b;
      maskFor(b, o, r);
      b.top = b.H - (parseFloat(getComputedStyle(box, '::after').height) || b.H);
      const wrap = (box.querySelector('.wrap') || document.querySelector('main .wrap')).getBoundingClientRect(), right = wrap.right - 20, free = W - right;
      if (b.ribbon) { b.R = Math.max(150, Math.min(270, W * .165)); b.cx = W > 1400 ? right + free / 2 : W - 62; b.cy = b.H * .5; }
      else { b.R = Math.max(120, Math.min(190, free * .56)); b.cx = free > 260 ? right + free / 2 + 20 : W - 50; b.cy = Math.max(150, b.R * .8); }
      b.lobes = SEALS[cv.dataset.seal] || SEALS.finance; b.print = cv.dataset.print || PRINT;
      return b;
    });
    // Side ribbons fill the margin from below the seal (or the front page's intro) to the end of the page.
    const main = document.querySelector('main'), wrap = (main.querySelector('.home-cols') || main.querySelector('.wrap')).getBoundingClientRect(), top = main.getBoundingClientRect().top;
    const head = bands.find(b => b.cv.closest('main')), start = head ? head.ribbon ? head.H - 40 : head.cy + head.R - 50 : 0;
    for (const cv of document.querySelectorAll('canvas.note[data-side]')) {
      const box = cv.parentElement, space = wrap.left - 4, tall = main.clientHeight - start, on = W >= 1120 && space >= 90 && tall > 420;
      box.style.display = on ? 'block' : 'none'; if (!on) continue;
      Object.assign(box.style, { top: start + 'px', height: tall + 40 + 'px', width: space + 'px', left: cv.dataset.side === 'left' ? 0 : W - space + 'px' });
      const H = Math.min(innerHeight, tall + 40); cv.style.height = H + 'px'; cv.width = Math.round(space * r); cv.height = Math.round(H * r);
      const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0);
      bands.push({ cv, box, c, W: space, H, side: cv.dataset.side });
    }
    dirty = true;
  };

  const move = e => {
    // Browsers also report a resting pointer after a scroll: ignore those.
    if (e.type === 'pointermove' && e.clientX === m.tx && e.clientY === m.ty) return;
    if (m.k < .02) { m.x = e.clientX; m.y = e.clientY; }
    // A sweep past a seal spins it, like brushing a wheel.
    if (e.pointerType === 'mouse') for (const b of bands) if (b.seal) {
      const o = b.box.getBoundingClientRect(), dx = e.clientX - b.cx, dy = e.clientY - o.top - b.cy, d = Math.hypot(dx, dy);
      if (d < b.R * 1.15 && d > 12) vel = Math.max(-2.2, Math.min(2.2, vel + (dx * e.movementY - dy * e.movementX) / (d * d) * .5));
    }
    m.tx = e.clientX; m.ty = e.clientY; m.seen = performance.now();
  };

  const drawSide = (b, calm) => {
    const { c, W, H, box, cv } = b, o = box.getBoundingClientRect(), q = cv.getBoundingClientRect(); if (o.bottom < 0 || o.top > innerHeight) return;
    const left = b.side === 'left', mx = m.x - q.left, my = m.y - q.top, w = Math.min(W * .8, 190), mid = W * .5, down = (q.top - o.top) + (calm ? 0 : scrollY * -.4) + (left ? 700 : 0), N = 13;
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    for (const [color, a, ph] of [[leaf, .4, 0], [accent, .3, 2.1]]) {
      c.beginPath();
      for (let i = 0; i < N; i++) {
        const s = i / (N - 1) * 2 - 1;
        for (let y = -8; y <= H + 8; y += 8) {
          const v = y + down, x = mid + w * .17 * Math.sin(v / 210 + ph) * Math.cos(v / 560 + ph) + s * w * .27 * Math.sin(v / 260 + ph * 1.7);
          const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy, k = m.k * 26 * Math.exp(-d2 / 9000) / (Math.sqrt(d2) + 14);
          y < 0 ? c.moveTo(x + dx * k, y + dy * k) : c.lineTo(x + dx * k, y + dy * k);
        }
      }
      c.strokeStyle = color; c.globalAlpha = dark ? a * .85 : a; c.lineWidth = .8; c.stroke();
    }
    // Fade in at the top of the margin and out at its end.
    const g = c.createLinearGradient(0, o.top - q.top, 0, o.bottom - q.top), f = Math.min(.4, 160 / o.height);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(f, '#000'); g.addColorStop(1 - f, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, W, H);
  };

  const draw = (b, all) => {
    const { c, W, H, box } = b, o = box.getBoundingClientRect();
    if (!b.mask || !all && (o.bottom < 0 || o.top > innerHeight)) return;
    const mx = m.x - o.left, my = m.y - o.top;
    const bend = (x, y) => { const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy, q = m.k * (b.ribbon ? 34 : 20) * Math.exp(-d2 / 11000) / (Math.sqrt(d2) + 14); return [x + dx * q, y + dy * q]; };
    const line = (color, a) => { c.strokeStyle = color; c.globalAlpha = dark ? a * .85 : a; c.lineWidth = .8; c.stroke(); };
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);

    if (b.ribbon) {
      const h = H - b.top, mid = b.top + h * .5, z = Math.max(W, 700) / 1280, N = W < 720 ? 12 : 18;
      for (const [color, a, ph, dir] of [[leaf, .5, 0, 1], [accent, .38, 2.1, -1]]) {
        c.beginPath();
        for (let i = 0; i < N; i++) {
          const s = i / (N - 1) * 2 - 1;
          for (let x = -8; x <= W + 8; x += 7) {
            const u = x / z, y = mid + h * .17 * Math.sin(u / 190 + ph + dir * t * .11) * Math.cos(u / 520 - t * .05 + ph) + s * h * .23 * Math.sin(u / 240 + ph * 1.7 - dir * t * .08), p = bend(x, y);
            x < 0 ? c.moveTo(...p) : c.lineTo(...p);
          }
        }
        line(color, a);
      }
    }

    if (b.seal && !root.classList.contains('no-rosette')) {
      const { cx, cy, R, lobes: [n1, n2, n3] } = b;
      c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; c.beginPath(); c.arc(cx, cy, R * 1.02, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
      for (const [r, amp, lobes, N, dir, color, a] of [[.84, .15, n1, 10, 1, leaf, .42], [.84, .08, n1 * 2, 5, -1, accent, .34], [.4, .13, n2, 10, -1, leaf, .42], [.17, .08, n3, 8, 1, accent, .4]]) {
        c.beginPath();
        for (let i = 0; i < N; i++) for (let k = 0, K = Math.max(120, lobes * 18); k <= K; k++) {
          const g = k / K * 2 * Math.PI, q = R * (r + amp * Math.cos(lobes * g + i / N * 2 * Math.PI)), w = g + dir * (t * .025 + spin), p = bend(cx + q * Math.cos(w), cy + q * Math.sin(w));
          k ? c.lineTo(...p) : c.moveTo(...p);
        }
        line(color, a);
      }
      const s = b.print, rr = R * .6, n = Math.max(1, Math.round(2 * Math.PI * rr / (s.length * 7.5))) * s.length;
      c.font = '9px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = leaf; c.globalAlpha = .9;
      for (let i = 0; i < n; i++) { const g = i / n * 2 * Math.PI + t * .008 + spin * .5; c.save(); c.translate(cx + rr * Math.cos(g), cy + rr * Math.sin(g)); c.rotate(g + Math.PI / 2); c.fillText(s[i % s.length], 0, 0); c.restore(); }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(b.mask, 0, 0, W, H);
  };

  const loop = now => {
    requestAnimationFrame(loop);
    const moved = scrollY !== scrolled; if (now - last < 30 && !moved) return;
    const dt = Math.min((now - last) / 1000, .1); last = now;
    const calm = still.matches || root.classList.contains('calm');
    if (calm) { if (!dirty && !moved) return; m.k = 0; }
    else {
      t += dt; vel *= Math.exp(-dt * .9); spin += vel * dt;
      m.x += (m.tx - m.x) * Math.min(1, dt * 5); m.y += (m.ty - m.y) * Math.min(1, dt * 5);
      m.k += ((now - m.seen < 4000 ? 1 : 0) - m.k) * Math.min(1, dt * 2.2);
    }
    // A still page is drawn once, including what is scrolled out of view. Side ribbons only change on scroll or near the pointer.
    for (const b of bands) if (!b.side) { if (!calm || dirty) draw(b, calm); } else if (dirty || moved || m.k > .01) drawSide(b, calm);
    dirty = false; scrolled = scrollY;
  };

  colors(); layout(); document.fonts?.ready.then(layout);
  const size = new ResizeObserver(layout); size.observe(document.body);
  addEventListener('resize', () => { colors(); layout(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', colors);
  still.addEventListener('change', () => { dirty = true; });
  addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true });
  requestAnimationFrame(loop);
}

(() => {
  const canvas = document.getElementById('tiles');
  const ctx = canvas.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const perm = new Uint8Array(512);
  { const p = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
  const hash = (x, y, z) => perm[(perm[(perm[x & 255] + y) & 255] + z) & 255] / 255;
  const fade = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  function noise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
    const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz);
    return lerp(
      lerp(lerp(c(0,0,0), c(1,0,0), u), lerp(c(0,1,0), c(1,1,0), u), v),
      lerp(lerp(c(0,0,1), c(1,0,1), u), lerp(c(0,1,1), c(1,1,1), u), v), w);
  }

  let W, H, cell, cols, rows, alpha, glow, avoid;
  const pointer = { c: -1, r: -1 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = W < 640 ? 24 : 32;
    cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
    alpha = new Float32Array(cols * rows);
    glow = new Float32Array(cols * rows);
  }
  function measureContent() {
    const pad = cell * 0.75;
    avoid = [...document.querySelectorAll('.avoid')].map(el => {
      const b = el.getBoundingClientRect();
      return { l: b.left - pad, t: b.top - pad, r: b.right + pad, b: b.bottom + pad };
    });
  }

  function distanceToContent(x, y) {
    return Math.min(...avoid.map(b =>
      Math.hypot(Math.max(b.l - x, 0, x - b.r), Math.max(b.t - y, 0, y - b.b))));
  }

  function target(c, r, t) {
    const x = c * cell + cell / 2, y = r * cell + cell / 2;
    const d = distanceToContent(x, y);
    if (d === 0) return 0;
    const clear = Math.max(0, 1 - d / (cell * 4)) * 0.6;
    const span = Math.hypot(W, H);
    const tl = 1 - Math.hypot(x, y) / (span * 0.46);
    const br = 1 - Math.hypot(W - x, H - y) / (span * 0.54);
    const mass = Math.max(tl, br);
    const n = (noise(c * 0.14, r * 0.14, t * 0.1) - 0.5) * 0.8
            + (noise(c * 0.65 + 40, r * 0.65, t * 0.3) - 0.5) * 0.7;
    return mass + n - clear > 0.42 ? 1 : 0;
  }

  let last = performance.now(), start = last;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const t = (now - start) / 1000;
    measureContent();
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const goal = target(c, r, t);
        alpha[i] = reduceMotion ? goal : alpha[i] + (goal - alpha[i]) * Math.min(1, dt * 5);
        if (c === pointer.c && r === pointer.r && goal) glow[i] = 1;
        else glow[i] = Math.max(0, glow[i] - dt * 1.2);
        const a = alpha[i];
        if (a < 0.01) continue;
        const x = c * cell, y = r * cell;
        if (glow[i] > 0.01) {
          ctx.fillStyle = `rgba(255,183,3,${0.22 * glow[i] * a})`;
          ctx.fillRect(x, y, cell, cell);
        }
        ctx.strokeStyle = `rgba(255,255,255,${0.085 * a})`;
        ctx.strokeRect(x + 0.5, y + 0.5, cell, cell);
      }
    }
    if (!reduceMotion) requestAnimationFrame(frame);
  }

  resize();
  requestAnimationFrame(frame);
  if (reduceMotion) {
    document.fonts.ready.then(() => requestAnimationFrame(frame));
    addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
  }

  let resizeTimer;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); if (reduceMotion) requestAnimationFrame(frame); }, 100);
  });
  if (finePointer && !reduceMotion) {
    addEventListener('pointermove', e => { pointer.c = Math.floor(e.clientX / cell); pointer.r = Math.floor(e.clientY / cell); });
    document.addEventListener('pointerleave', () => { pointer.c = pointer.r = -1; });
  }
})();

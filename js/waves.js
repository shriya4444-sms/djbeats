/* Canvas soundwave engine: hero ribbons + wave-formed logo, cursor ripples, small section visuals. */
(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: -9999, y: -9999 };
  const pulses = [];
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  const now = () => performance.now() / 1000;

  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });

  function fit(c) {
    const r = c.getBoundingClientRect(), w = c.clientWidth || r.width, h = c.clientHeight || r.height;
    if (c.width !== Math.round(w * DPR) || c.height !== Math.round(h * DPR)) { c.width = Math.round(w * DPR); c.height = Math.round(h * DPR); }
    const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { g, w, h, r };
  }

  /* Runs draw(t) only while the element is on screen. One still frame with reduced motion. */
  function animate(el, draw) {
    if (reduced) { const still = () => draw(8); still(); addEventListener('resize', still); return still; }
    let on = false, id = 0;
    const loop = () => { if (!on) return; draw(now()); id = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(id); if (on) loop(); }).observe(el);
    return () => {};
  }

  /* ---------- hero ---------- */
  function hero(canvas) {
    const start = now();
    let rows = [], size = '', scroll = 0;
    const small = () => canvas.clientWidth < 700;

    function buildLogo() {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      size = w + 'x' + h;
      const off = document.createElement('canvas'); off.width = w; off.height = h;
      const g = off.getContext('2d', { willReadFrequently: true });
      const lines = w < 700 ? ['DJS', 'BEATS'] : ['DJS BEATS'];
      const font = s => { g.font = `800 ${s}px Anybody, "Arial Black", sans-serif`; if ('fontStretch' in g) g.fontStretch = 'expanded'; };
      font(100);
      const widest = Math.max(...lines.map(l => g.measureText(l).width));
      const fs = Math.min((w * (w < 700 ? .86 : .8)) / widest * 100, h * (w < 700 ? .17 : .28));
      font(fs); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      const cy = h * .4;
      lines.forEach((l, i) => g.fillText(l, w / 2, cy + (i - (lines.length - 1) / 2) * fs * .92));
      const data = g.getImageData(0, 0, w, h).data;
      const gap = w < 700 ? 3 : Math.max(4, Math.round(fs / 40));
      rows = [];
      for (let y = Math.floor(cy - fs * 1.2); y < cy + fs * 1.2; y += gap) {
        if (y < 0 || y >= h) continue;
        let from = -1;
        for (let x = 0; x <= w; x++) {
          const filled = x < w && data[(y * w + x) * 4 + 3] > 120;
          if (filled && from < 0) from = x;
          if (!filled && from >= 0) { rows.push({ y, a: from, b: x }); from = -1; }
        }
      }
    }

    function bend(x, y, t) {
      let dy = 0;
      const dx = x - pointer.x, ddy = pointer.y - y;
      if (Math.abs(dx) < 260 && Math.abs(ddy) < 320) dy += ddy * .42 * Math.exp(-dx * dx / 16000) * Math.exp(-ddy * ddy / 40000);
      for (const p of pulses) {
        const age = t - p.t, d = Math.hypot(x - p.x, y - p.y), edge = d - age * 420;
        if (Math.abs(edge) < 50) dy += Math.sin(edge / 9) * 16 * Math.max(0, 1 - age / 1.6) * (1 - Math.abs(edge) / 50);
      }
      return dy;
    }

    function draw(t) {
      const { g, w, h, r } = fit(canvas);
      if (size !== w + 'x' + h) buildLogo();
      const saved = { x: pointer.x, y: pointer.y };
      pointer.x -= r.left; pointer.y -= r.top;
      const age = reduced ? 20 : t - start;
      const rise = 1 - Math.pow(1 - Math.min(age / 3, 1), 3);
      const form = 1 - Math.pow(1 - Math.min(Math.max(age - .9, 0) / 3, 1), 3);
      scroll += ((reduced ? 0 : Math.min(Math.max(-r.top / h, 0), 1)) - scroll) * .12;

      g.clearRect(0, 0, w, h);
      g.save();
      g.translate(w / 2, h / 2); g.scale(1 + scroll * .7, 1 + scroll * .7); g.translate(-w / 2, -h / 2 + scroll * h * .12);
      g.globalCompositeOperation = 'lighter';

      const strands = small() ? 9 : 16, step = small() ? 14 : 18;
      const ribbons = [
        { y: .73, a: .075, f: 1.3, s: .32, c: '47,107,255' },
        { y: .80, a: .06, f: 2.0, s: -.24, c: '169,216,255' },
        { y: .87, a: .09, f: .9, s: .18, c: '40,70,220' }
      ];
      ribbons.forEach((rb, ri) => {
        for (let i = 0; i < strands; i++) {
          const k = i / strands;
          g.beginPath();
          for (let x = -20; x <= w + step; x += step) {
            const u = x / w * Math.PI * 2;
            let y = h * (rb.y + (1 - rise) * .45)
              + Math.sin(u * rb.f + t * rb.s * 2 + k * 1.7 + ri) * h * rb.a
              + Math.sin(u * rb.f * 2.3 - t * rb.s + k * 4) * h * .022
              + (k - .5) * h * .09 * Math.sin(u * .8 + t * .2 + ri * 2);
            y += bend(x, y, t);
            x === -20 ? g.moveTo(x, y) : g.lineTo(x, y);
          }
          g.strokeStyle = `rgba(${rb.c},${(.08 + .22 * Math.sin(k * Math.PI)) * rise})`;
          g.lineWidth = 1; g.stroke();
        }
      });

      /* logo: each scanline is a wave that settles into the letterforms */
      const grad = g.createLinearGradient(w * .1, 0, w * .9, 0);
      grad.addColorStop(0, '#6e9dff'); grad.addColorStop(.5, '#f2f6ff'); grad.addColorStop(1, '#8cc4ff');
      g.strokeStyle = grad; g.lineWidth = small() ? 1.6 : 2.2;
      g.globalAlpha = Math.min(age / 1.4, 1) * Math.max(0, 1 - scroll * 1.5);
      for (const s of rows) {
        g.beginPath();
        for (let x = s.a; ; x += 9) {
          const px = Math.min(x, s.b);
          const loose = (1 - form) * (Math.sin(px * .018 + s.y * .09 + t * 2.4) * 46 + (h * .73 - s.y) * .75);
          const y = s.y + loose + Math.sin(px * .03 + s.y * .2 + t * 1.6) * .7;
          const yy = y + bend(px, y, t) * .45;
          x === s.a ? g.moveTo(px, yy) : g.lineTo(px, yy);
          if (px === s.b) break;
        }
        g.stroke();
      }
      g.restore();
      pointer.x = saved.x; pointer.y = saved.y;
    }
    const redraw = animate(canvas, draw);
    return { rebuild() { size = ''; redraw(); } };
  }

  /* ---------- global cursor ripples and click pulses ---------- */
  function ripples(canvas) {
    if (reduced) return;
    const list = []; let last = 0, running = false;
    function loop() {
      const { g, w, h } = fit(canvas), t = now();
      g.clearRect(0, 0, w, h);
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i], k = (t - p.t) / p.life;
        if (k >= 1) { list.splice(i, 1); continue; }
        for (let n = 0; n < p.rings; n++) {
          const rad = (k - n * .12) * p.max; if (rad <= 0) continue;
          g.beginPath(); g.arc(p.x, p.y, rad, 0, 7);
          g.strokeStyle = `rgba(169,216,255,${(1 - k) * p.alpha})`; g.lineWidth = 1; g.stroke();
        }
      }
      while (pulses.length && t - pulses[0].t > 1.6) pulses.shift();
      running = list.length > 0;
      if (running) requestAnimationFrame(loop);
    }
    const add = o => { list.push(o); if (list.length > 24) list.shift(); if (!running) { running = true; requestAnimationFrame(loop); } };
    addEventListener('pointermove', e => {
      const t = now(); if (e.pointerType !== 'mouse' || t - last < .14) return; last = t;
      add({ x: e.clientX, y: e.clientY, t, life: .9, max: 34, rings: 1, alpha: .3 });
    }, { passive: true });
    addEventListener('pointerdown', e => {
      if (e.target.closest('dialog')) return;
      const t = now(); add({ x: e.clientX, y: e.clientY, t, life: 1.3, max: 190, rings: 3, alpha: .55 });
      const r = document.getElementById('heroCanvas').getBoundingClientRect();
      if (e.clientY < r.bottom) pulses.push({ x: e.clientX - r.left, y: e.clientY - r.top, t });
    }, { passive: true });
  }

  /* ---------- waveform behind the portrait ---------- */
  function portraitWave(canvas, holder) {
    let glow = 0;
    animate(canvas, t => {
      const { g, w, h } = fit(canvas);
      glow += ((holder.matches(':hover') ? 1 : 0) - glow) * .06;
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) {
        g.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const env = Math.sin(x / w * Math.PI);
          const y = h / 2 + Math.sin(x * .022 + t * .7 + i * .35) * env * h * (.12 + i * .016) * Math.sin(t * .25 + i * .2 + 1);
          x ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.strokeStyle = `rgba(${i % 3 ? '47,107,255' : '169,216,255'},${.22 + glow * .4})`; g.stroke();
      }
    });
  }

  /* ---------- instrument worlds ---------- */
  function world(canvas, type, host) {
    let energy = 0, px = -999, py = -999;
    host.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; energy = Math.min(energy + .08, 1); });
    host.addEventListener('pointerleave', () => { px = py = -999; });
    animate(canvas, t => {
      const { g, w, h } = fit(canvas);
      g.clearRect(0, 0, w, h); energy *= .97; g.lineWidth = 1.2;
      const cx = w / 2, cy = h * .46, R = Math.min(w, h) * .42;
      const ink = a => `rgba(169,216,255,${a})`, blue = a => `rgba(47,107,255,${a})`;
      if (type === 'strings') {
        const vertical = h > w, n = 6;
        for (let i = 0; i < n; i++) {
          g.beginPath();
          const len = vertical ? h : w, across = vertical ? w : h, base = across * (i + 1) / (n + 1);
          const near = Math.max(0, 1 - Math.abs((vertical ? px : py) - base) / 40);
          for (let s = 0; s <= len; s += 6) {
            const off = Math.sin(s / len * Math.PI) * Math.sin(s * .03 * (i % 3 + 1) + t * (9 + i)) * (2 + near * 14 + energy * 3);
            const x = vertical ? base + off : s, y = vertical ? s : base + off;
            s ? g.lineTo(x, y) : g.moveTo(x, y);
          }
          g.strokeStyle = near ? ink(.95) : blue(.75); g.shadowColor = '#2f6bff'; g.shadowBlur = 8; g.stroke();
        }
        g.shadowBlur = 0;
      } else if (type === 'vocals') {
        for (let i = 0; i < 9; i++) {
          const k = (i / 9 + t * .09) % 1;
          g.beginPath(); g.arc(cx, cy, k * R * 1.6, 0, 7); g.strokeStyle = ink((1 - k) * (.6 + energy * .4)); g.stroke();
        }
      } else if (type === 'percussion') {
        const beat = Math.pow(1 - (t * (1.4 + energy)) % 1, 3);
        for (let i = 0; i < 40; i++) {
          const a = i / 40 * Math.PI * 2, len = R * (.35 + (i % 4 === 0 ? .55 : i % 2 ? .12 : .3) * (beat + .3));
          g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .25, cy + Math.sin(a) * R * .25);
          g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); g.strokeStyle = i % 4 ? blue(.8) : ink(.4 + beat * .6); g.stroke();
        }
        g.beginPath(); g.arc(cx, cy, R * (.12 + beat * .08), 0, 7); g.strokeStyle = ink(.8); g.stroke();
      } else if (type === 'keys') {
        const cell = Math.max(30, Math.min(w, h) / 5), cols = Math.floor((w - 16) / cell), rows = Math.floor((h - 70) / cell);
        const ox = (w - cols * cell) / 2;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const x = ox + i * cell, y = 12 + j * cell;
          const near = Math.max(0, 1 - Math.hypot(px - x - cell / 2, py - y - cell / 2) / (cell * 2));
          const a = .05 + Math.pow(Math.max(0, Math.sin(t * 1.1 + i * 1.7 + j * 2.3)), 8) * .4 + near * .7;
          g.fillStyle = blue(a); g.fillRect(x + 4, y + 4, cell - 8, cell - 8);
        }
      } else {
        for (let arm = 0; arm < 5; arm++) {
          g.beginPath();
          for (let s = 0; s <= 90; s++) {
            const k = s / 90, a = k * 5 + arm * 1.256 + t * (.35 + energy), rr = k * R * 1.25 + Math.sin(k * 24 - t * 3) * 6 * k;
            const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
            s ? g.lineTo(x, y) : g.moveTo(x, y);
          }
          g.strokeStyle = arm % 2 ? ink(.6) : blue(.9); g.stroke();
        }
      }
    });
  }

  window.Waves = { hero, ripples, portraitWave, world, animate, fit, reduced };
})();

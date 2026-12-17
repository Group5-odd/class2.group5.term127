(() => {
  'use strict';

  /* =====================================================================
     1. PROCEDURAL WEB AUDIO FOLEY ENGINE (Zero Audio Files)
     ===================================================================== */
  const SoundEngine = (() => {
    let ctx = null;
    let enabled = true;
    let lastScrapeAt = 0;
    const PENTATONIC = [293.66, 329.63, 392.00, 440.00, 523.25, 587.33];

    function ensureContext() {
      if (!enabled) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function unlock() { ensureContext(); }
    function setEnabled(v) { enabled = Boolean(v); if (enabled) ensureContext(); }
    function isEnabled() { return enabled; }

    function makeNoise(ac, dur) {
      const buf = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * dur)), ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource();
      src.buffer = buf;
      return src;
    }

    function playScrape(speed = 8) {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      if (now - lastScrapeAt < 0.055) return;
      lastScrapeAt = now;

      const dur = 0.06;
      const src = makeNoise(ac, dur);
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = Math.min(3400, 1650 + speed * 42);
      bp.Q.value = 2.4;

      const g = ac.createGain();
      g.gain.setValueAtTime(Math.min(0.11, 0.04 + speed * 0.0025), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(bp); bp.connect(g); g.connect(ac.destination);
      src.start(now);
    }

    function playChopSplit() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.11);

      const n = makeNoise(ac, 0.04);
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 1200;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.09, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      n.connect(bp); bp.connect(ng); ng.connect(ac.destination);
      n.start(now);
    }

    function playFlexTest(supple) {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      osc.type = supple ? 'sine' : 'sawtooth';
      if (supple) {
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.22);
      } else {
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.12);
      }
      const g = ac.createGain();
      g.gain.setValueAtTime(supple ? 0.08 : 0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (supple ? 0.26 : 0.14));
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.28);
    }

    function playWaterPlunge() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const n = makeNoise(ac, 0.42);
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, now);
      lp.frequency.exponentialRampToValueAtTime(260, now + 0.4);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      n.connect(lp); lp.connect(g); g.connect(ac.destination);
      n.start(now);

      // Subtle water droplet harmonics
      [520, 680].forEach((f, idx) => {
        const osc = ac.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + 0.12 + idx * 0.12);
        osc.frequency.exponentialRampToValueAtTime(f * 1.35, now + 0.2 + idx * 0.12);
        const og = ac.createGain();
        og.gain.setValueAtTime(0.05, now + 0.12 + idx * 0.12);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.26 + idx * 0.12);
        osc.connect(og); og.connect(ac.destination);
        osc.start(now + 0.12 + idx * 0.12);
        osc.stop(now + 0.28 + idx * 0.12);
      });
    }

    function playSprayMist() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const n = makeNoise(ac, 0.24);
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2600, now);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      n.connect(hp); hp.connect(g); g.connect(ac.destination);
      n.start(now);
    }

    function playBeaterThock() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(78, now + 0.095);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.12);

      const n = makeNoise(ac, 0.03);
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 720; bp.Q.value = 1.6;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.1, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      n.connect(bp); bp.connect(ng); ng.connect(ac.destination);
      n.start(now);
    }

    function playClack(isOver, u = 0, v = 0) {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      osc.type = 'sine';
      const base = isOver ? 420 : 325;
      const jitter = Math.abs((u * 7 + v * 13) % 5) * 14;
      osc.frequency.setValueAtTime(base + jitter, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.042);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.052);
    }

    function playDryChime(idx = 0) {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(PENTATONIC[idx % PENTATONIC.length], now);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.5);
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.54);
    }

    function playSuccess() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      [293.66, 392.00, 440.00, 587.33].forEach((freq, i) => {
        const t = now + i * 0.085;
        const osc = ac.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.07, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.62);
        osc.connect(g); g.connect(ac.destination);
        osc.start(t); osc.stop(t + 0.65);
      });
    }

    function playSoftClick() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(290, now + 0.028);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.035, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.035);
    }

    return {
      unlock, setEnabled, isEnabled,
      playScrape, playChopSplit, playFlexTest, playWaterPlunge,
      playSprayMist, playBeaterThock, playClack, playDryChime, playSuccess, playSoftClick
    };
  })();

  /* =====================================================================
     2. SHARED CANVAS & STAGE HELPERS
     ===================================================================== */
  function setupHiDPI(canvas, wrap) {
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(180, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  }

  function markStageComplete(n) {
    const el = document.querySelector(`.cb-rail-link[data-stage-link="${n}"]`);
    if (el) el.classList.add('is-done');
  }

  function updateBeatPills(containerId, activeBeat, allDone = false) {
    const pills = document.querySelectorAll(`#${containerId} .cb-beat-pill`);
    pills.forEach(p => {
      const idx = Number(p.dataset.beat);
      p.classList.toggle('is-done', allDone || idx < activeBeat);
      p.classList.toggle('is-current', !allDone && idx === activeBeat);
    });
  }

  /* =====================================================================
     3. TRUE 45° ROTATED V-CHEVRON RECTANGULAR WEAVE ENGINE & 4 REAL MOTIFS
        Strip lattice (v, u) is physically rotated -45° inside the mat frame:
        - Contiguous runs of grid[v][u] === 1 fuse into unbroken ↗ rectangular
          bamboo bars (2×1 for nong 2, 3×1 for nong 3 — zero cut seams!).
        - Contiguous runs of grid[v][u] === 0 fuse into unbroken ↘ rectangular
          bamboo bars interlocking at 90° to form authentic V-chevrons (chữ V)!
     ===================================================================== */
  const WEAVE_N = 24;
  const VISIBLE_STRIP_SPAN = 17; // visible strip widths across square mat
  const SQRT1_2 = Math.SQRT1_2;

  function cellScreenCoords(v, u) {
    const c = (WEAVE_N - 1) / 2;
    const du = u - c;
    const dv = v - c;
    return {
      sx: (du + dv) * SQRT1_2,
      sy: (dv - du) * SQRT1_2,
      hx: Math.round(du + dv),
      hy: Math.round(dv - du)
    };
  }

  function isVisibleCell(v, u) {
    const { sx, sy } = cellScreenCoords(v, u);
    const half = VISIBLE_STRIP_SPAN * 0.5 - 0.15;
    return Math.abs(sx) <= half && Math.abs(sy) <= half;
  }

  function buildWeaveGrid(fn) {
    return Array.from({ length: WEAVE_N }, (_, v) =>
      Array.from({ length: WEAVE_N }, (_, u) => (fn(v, u, cellScreenCoords(v, u)) ? 1 : 0))
    );
  }

  // Authentic base diagonal weaves (interlocking 2×1 & 3×1 V-chevron rectangles)
  const twillH = (v, u) => ((u + v) % 4) < 2;
  const twillV = (v, u) => ((((u - v) % 4) + 4) % 4) < 2;
  const nong3H = (v, u) => ((u + v) % 6) < 3;
  const nong3V = (v, u) => ((((u - v) % 6) + 6) % 6) < 3;

  const MOTIFS = {
    // Photo 1: Framed ribbed V-columns + centered 8-pointed Pear Blossom star
    hoaLe: {
      name: 'Hoa Lê (Pear Blossom)',
      grid: buildWeaveGrid((v, u, { hx, hy }) => {
        const ax = Math.abs(hx), ay = Math.abs(hy);
        const box = Math.max(ax, ay);
        // Outer framed border in alternating horizontal/vertical nong 3 ribs
        if (box >= 9) return ax > ay ? nong3V(v, u) : nong3H(v, u);
        if (box === 8) return twillV(v, u);
        // 8-pointed Pear Blossom star in the center contrasting against nong 2 V-twill
        const onCardinal = (ax <= 1 && ay <= 6) || (ay <= 1 && ax <= 6);
        const onDiag = Math.abs(ax - ay) <= 1 && box <= 5;
        if (box <= 1) return nong3H(v, u);
        if (onCardinal || onDiag) return !twillH(v, u);
        return twillH(v, u);
      })
    },
    // Photo 2 & Macro Close-up: Alternating horizontal & vertical nong 2 V-chevron blocks
    banCo: {
      name: 'Bàn Cờ (Checkerboard)',
      grid: buildWeaveGrid((v, u, { hx, hy }) => {
        const bx = Math.floor((hx + 20) / 5);
        const by = Math.floor((hy + 20) / 5);
        return ((bx + by) % 2 === 0) ? twillH(v, u) : twillV(v, u);
      })
    },
    // Photo 3: Framed 4-window Tomato Blossom (2×2 subdivided squares inside ribbed frame)
    hoaCaChua: {
      name: 'Hoa Cà Chua (Tomato)',
      grid: buildWeaveGrid((v, u, { hx, hy }) => {
        const ax = Math.abs(hx), ay = Math.abs(hy);
        const box = Math.max(ax, ay);
        if (box >= 9) return ax > ay ? nong3V(v, u) : nong3H(v, u);
        // Dividing cross creating 4 distinct petal windows
        if (ax <= 1 || ay <= 1) return nong3H(v, u);
        // Each of the 4 windows has a nested inner core
        const px = Math.abs(ax - 5), py = Math.abs(ay - 5);
        const pBox = Math.max(px, py);
        if (pBox <= 1) return !twillV(v, u);
        if (pBox === 2) return twillV(v, u);
        return twillH(v, u);
      })
    },
    // Photo 4: Concentric nested square/diamond Plum Blossom medallions with dotted ring
    hoaMan: {
      name: 'Hoa Mận (Plum Blossom)',
      grid: buildWeaveGrid((v, u, { hx, hy }) => {
        const ax = Math.abs(hx), ay = Math.abs(hy);
        const box = Math.max(ax, ay);
        if (box >= 10) return twillH(v, u);
        if (box >= 8) return ((hx + hy) % 2 === 0) ? nong3V(v, u) : twillV(v, u);
        if (box === 6 || box === 5) return ax > ay ? nong3V(v, u) : nong3H(v, u);
        if (box <= 2) return nong3H(v, u);
        return twillV(v, u);
      })
    }
  };

  const MatState = {
    customGrid: MOTIFS.hoaLe.grid.map(r => r.slice()),
    hasCustomEdits: false,
    seamTightness: 0.65,
    listeners: [],
    updateCustom(grid, edited = true) {
      this.customGrid = grid.map(r => r.slice());
      if (edited) this.hasCustomEdits = true;
      this.listeners.forEach(fn => fn());
    },
    onChange(fn) { this.listeners.push(fn); }
  };

  /**
   * Renders an authentic 45° rotated interlocking bamboo mat where contiguous
   * crossings merge seamlessly into continuous 2×1 (nong 2) / 3×1 (nong 3)
   * rectangular bamboo bars forming crisp V-chevrons (chữ V).
   */
  function renderTrue45Weave(ctx, mx, my, matW, matH, grid, opts = {}) {
    const {
      contrast = 0.72,
      baseLight = 0,
      tightness = 0.8,
      dryness = 0,
      pulses = null,
      wave = -1,
      lightPos = null,   // optional { lx, ly, w, h } for Stage 5 directional spotlight relief
      signedRelief = null,
      stripScale = 1
    } = opts;

    const cx = mx + matW / 2;
    const cy = my + matH / 2;
    const s = (Math.max(matW, matH) / VISIBLE_STRIP_SPAN) * stripScale;
    const base = -(WEAVE_N / 2) * s;
    const gap = Math.max(0.75, (1 - tightness) * s * 0.14 + 0.85);
    const dryDull = dryness * 14;

    ctx.save();
    ctx.beginPath();
    ctx.rect(mx, my, matW, matH);
    ctx.clip();

    // Dark recessed shadow visible inside tiny woven seams
    ctx.fillStyle = '#5B4326';
    ctx.fillRect(mx, my, matW, matH);

    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 4); // Local +X = ↗ (+45° on screen), Local +Y = ↘ (-45° on screen)

    function computeBarColor(isPosDir, midX, midY) {
      let localContrast = contrast;
      let localBase = baseLight;
      if (lightPos && signedRelief !== null) {
        // Map local (midX, midY) back to screen coords to evaluate grazing beam spot
        const sx = cx + (midX + midY) * SQRT1_2;
        const sy = cy + (midY - midX) * SQRT1_2;
        const dist = Math.hypot((lightPos.lx - sx) / (lightPos.w * 0.62), (lightPos.ly - sy) / (lightPos.h * 0.62));
        const spot = Math.max(0, 1 - dist * 0.72);
        localContrast = signedRelief * (0.36 + 0.82 * spot);
        localBase = spot * 0.44 - 0.14;
      }
      const dirSign = isPosDir ? 1 : -1;
      const sheen = dirSign * localContrast * 34 + localBase * 20;
      const r = Math.min(252, Math.max(104, Math.round(218 + sheen - dryDull)));
      const g = Math.min(242, Math.max(86,  Math.round(191 + sheen * 0.92 - dryDull * 0.9)));
      const b = Math.min(212, Math.max(54,  Math.round(132 + sheen * 0.8 - dryDull * 0.6)));
      return { r, g, b, shine: Math.max(0, dirSign * localContrast) };
    }

    function drawRectBambooBar(bx, by, bw, bh, horizontal, color) {
      const { r, g, b, shine } = color;

      // Cylindrical bevel across the narrow strip width (unbroken along full bar length!)
      const grad = horizontal
        ? ctx.createLinearGradient(bx, by, bx, by + bh)
        : ctx.createLinearGradient(bx, by, bx + bw, by);
      grad.addColorStop(0,    `rgb(${Math.max(0, r - 22)}, ${Math.max(0, g - 20)}, ${Math.max(0, b - 16)})`);
      grad.addColorStop(0.28, `rgb(${Math.min(255, r + 13)}, ${Math.min(255, g + 11)}, ${Math.min(255, b + 8)})`);
      grad.addColorStop(0.68, `rgb(${r}, ${g}, ${b})`);
      grad.addColorStop(1,    `rgb(${Math.max(0, r - 26)}, ${Math.max(0, g - 22)}, ${Math.max(0, b - 18)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(bx, by, bw, bh);

      // Continuous natural longitudinal bamboo fibers
      ctx.fillStyle = 'rgba(104, 72, 28, 0.13)';
      if (horizontal) {
        ctx.fillRect(bx, by + bh * 0.28, bw, 0.8);
        ctx.fillRect(bx, by + bh * 0.66, bw, 0.8);
      } else {
        ctx.fillRect(bx + bw * 0.28, by, 0.8, bh);
        ctx.fillRect(bx + bw * 0.66, by, 0.8, bh);
      }

      // Glossy outer rind sheen highlight along the fiber direction
      if (shine > 0.22) {
        ctx.fillStyle = `rgba(255, 251, 236, ${Math.min(0.36, shine * 0.34)})`;
        if (horizontal) ctx.fillRect(bx, by + bh * 0.2, bw, bh * 0.2);
        else            ctx.fillRect(bx + bw * 0.2, by, bw * 0.2, bh);
      }

      // Soft tuck-under shadows ONLY at the two ends where the bar dives beneath the perpendicular strip
      const tuck = Math.min(s * 0.34, (horizontal ? bw : bh) * 0.32);
      if (horizontal) {
        const gL = ctx.createLinearGradient(bx, 0, bx + tuck, 0);
        gL.addColorStop(0, 'rgba(46, 28, 10, 0.36)'); gL.addColorStop(1, 'rgba(46, 28, 10, 0)');
        ctx.fillStyle = gL; ctx.fillRect(bx, by, tuck, bh);

        const gR = ctx.createLinearGradient(bx + bw - tuck, 0, bx + bw, 0);
        gR.addColorStop(0, 'rgba(46, 28, 10, 0)'); gR.addColorStop(1, 'rgba(46, 28, 10, 0.36)');
        ctx.fillStyle = gR; ctx.fillRect(bx + bw - tuck, by, tuck, bh);
      } else {
        const gT = ctx.createLinearGradient(0, by, 0, by + tuck);
        gT.addColorStop(0, 'rgba(46, 28, 10, 0.36)'); gT.addColorStop(1, 'rgba(46, 28, 10, 0)');
        ctx.fillStyle = gT; ctx.fillRect(bx, by, bw, tuck);

        const gB = ctx.createLinearGradient(0, by + bh - tuck, 0, by + bh);
        gB.addColorStop(0, 'rgba(46, 28, 10, 0)'); gB.addColorStop(1, 'rgba(46, 28, 10, 0.36)');
        ctx.fillStyle = gB; ctx.fillRect(bx, by + bh - tuck, bw, tuck);
      }
    }

    // Pass 1: Continuous +45° (↗) rectangular bars where grid[v][u] === 1
    for (let v = 0; v < WEAVE_N; v++) {
      let u = 0;
      while (u < WEAVE_N) {
        if (grid[v][u] === 1) {
          const u0 = u;
          while (u < WEAVE_N && grid[v][u] === 1) u++;
          const bx = base + u0 * s;
          const by = base + v * s + gap * 0.5;
          const bw = (u - u0) * s;
          const bh = s - gap;
          drawRectBambooBar(bx, by, bw, bh, true, computeBarColor(true, bx + bw / 2, by + bh / 2));
        } else {
          u++;
        }
      }
    }

    // Pass 2: Continuous -45° (↘) rectangular bars where grid[v][u] === 0
    for (let u = 0; u < WEAVE_N; u++) {
      let v = 0;
      while (v < WEAVE_N) {
        if (grid[v][u] === 0) {
          const v0 = v;
          while (v < WEAVE_N && grid[v][u] === 0) v++;
          const bx = base + u * s + gap * 0.5;
          const by = base + v0 * s;
          const bw = s - gap;
          const bh = (v - v0) * s;
          drawRectBambooBar(bx, by, bw, bh, false, computeBarColor(false, bx + bw / 2, by + bh / 2));
        } else {
          v++;
        }
      }
    }

    // Optional interactive cell pulse & completion wave shimmer
    if (pulses || wave >= 0) {
      for (let v = 0; v < WEAVE_N; v++) {
        for (let u = 0; u < WEAVE_N; u++) {
          let glow = pulses ? pulses[v][u] : 0;
          if (wave >= 0) {
            const d = Math.abs((v + u) - wave);
            if (d < 2.8) glow = Math.max(glow, (1 - d / 2.8) * 0.45);
          }
          if (glow > 0.01) {
            ctx.fillStyle = `rgba(255, 250, 228, ${glow})`;
            ctx.fillRect(base + u * s, base + v * s, s, s);
          }
        }
      }
    }

    ctx.restore();
  }

  /* =====================================================================
     4. SHELL: 45° HERO BACKGROUND, RAIL OBSERVER & SOUND TOGGLE
     ===================================================================== */
  (function initShell() {
    const soundBtn = document.getElementById('cb-sound-toggle');
    const iconOn = document.getElementById('cb-icon-sound-on');
    const iconOff = document.getElementById('cb-icon-sound-off');
    const soundLabel = document.getElementById('cb-sound-label');

    soundBtn.addEventListener('click', () => {
      const next = !SoundEngine.isEnabled();
      SoundEngine.setEnabled(next);
      soundBtn.setAttribute('aria-pressed', String(next));
      iconOn.classList.toggle('cb-hidden', !next);
      iconOff.classList.toggle('cb-hidden', next);
      soundLabel.textContent = next ? 'Sound On' : 'Muted';
      if (next) SoundEngine.playSoftClick();
    });

    document.getElementById('cb-enter-story').addEventListener('click', () => {
      SoundEngine.unlock();
      SoundEngine.playSoftClick();
    });

    const heroCanvas = document.getElementById('cb-hero-pattern');
    function drawHeroPattern() {
      const { ctx, w, h } = setupHiDPI(heroCanvas, heroCanvas.parentElement);
      ctx.clearRect(0, 0, w, h);
      renderTrue45Weave(ctx, 0, 0, w, h, MOTIFS.banCo.grid, {
        contrast: 0.72,
        tightness: 0.88,
        stripScale: 0.65
      });
    }
    drawHeroPattern();
    window.addEventListener('resize', drawHeroPattern);

    const stages = [1, 2, 3, 4].map(n => document.getElementById(`stage-${n}`));
    const navLinks = Array.from(document.querySelectorAll('.cb-rail-link'));
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const num = entry.target.id.replace('stage-', '');
          navLinks.forEach(a => a.classList.toggle('is-active', a.dataset.stageLink === num));
        }
      });
    }, { rootMargin: '-30% 0px -54% 0px' });
    stages.forEach(s => s && obs.observe(s));
  })();

  /* =====================================================================
     5. STAGE 01 — FROM CULM TO SUPPLE STRIP (Scrape -> Split/Core -> Peel & Bend)
     ===================================================================== */
  (function initStagePrep() {
    const wrap = document.getElementById('cb-prep-wrap');
    const canvas = document.getElementById('cb-prep-canvas');
    const promptText = document.getElementById('cb-prep-prompt-text');
    const metaEl = document.getElementById('cb-prep-meta');
    const barEl = document.getElementById('cb-prep-bar');
    const statusEl = document.getElementById('cb-prep-status');
    const bannerEl = document.getElementById('cb-prep-banner');
    const bendBtn = document.getElementById('cb-prep-bend-btn');
    const resetBtn = document.getElementById('cb-prep-reset');
    const replayBtn = document.getElementById('cb-prep-replay');

    const SEGS = 48;
    const SCRAPE_CULMS = 3;
    const SCRAPE_NODES = [[0.34, 0.72], [0.27, 0.66], [0.40, 0.78]];
    const THICKNESS_STEPS = [22, 15, 10, 6];
    const MM_STEPS = ['2.4', '1.5', '0.9', '0.5'];
    let beat = 0; // 0: harvest forest giang, 1: scrape skin (3 slender culms), 2: split & core, 3: split thin in two & bend test
    let grove = [];
    let slashEffects = [];
    let fallingLeaves = [];
    let scrapeSegs = Array.from({ length: SCRAPE_CULMS }, () => new Float32Array(SEGS));
    let culmScraped = new Array(SCRAPE_CULMS).fill(false);
    let splitDone = false;
    let corePull = 0; // 0..1 downward drag to discard inner core
    let splitPasses = 0; // 0..3 splits needed
    let splitProgress = 0; // 0..1 continuous Y-fork split along current strip
    let splitDir = 1; // 1 = left-to-right, -1 = right-to-left
    let fallingLayers = []; // detached whole thin strips landing in neat stack
    let bendAnim = 0; // 0 idle, >0 flexing
    let bendFailedFlash = 0;
    let completed = false;
    let particles = [];
    let pointer = { x: -200, y: -200, active: false, inside: false, angle: -0.3 };
    let interacted = false;

    function initGrove() {
      grove = [
        { nx: 0.16, w: 22, mature: true,  cut: false, fall: 0, dir: -1, shake: 0, sway: 0.2 },
        { nx: 0.33, w: 13, mature: false, cut: false, fall: 0, dir:  1, shake: 0, sway: 1.4 },
        { nx: 0.50, w: 24, mature: true,  cut: false, fall: 0, dir:  1, shake: 0, sway: 2.3 },
        { nx: 0.67, w: 13, mature: false, cut: false, fall: 0, dir: -1, shake: 0, sway: 3.1 },
        { nx: 0.83, w: 22, mature: true,  cut: false, fall: 0, dir:  1, shake: 0, sway: 4.2 }
      ];
      slashEffects = [];
      fallingLeaves = [];
    }

    function setBeat(b) {
      beat = b;
      updateBeatPills('cb-prep-beats', beat, completed);
      bendBtn.classList.toggle('cb-hidden', beat !== 3 || completed);
      statusEl.classList.remove('is-complete', 'is-warn');

      if (beat === 0) {
        const cutCount = grove.filter(g => g.mature && g.cut).length;
        promptText.textContent = 'Swipe or click the angled cut marks on the 3 mature giang stalks to harvest from the forest';
        statusEl.textContent = 'Harvest only the 3 mature olive-green giang stalks with powdery node rings—leave young shoots to grow.';
        metaEl.textContent = `${cutCount} / 3 Harvested`;
        barEl.style.width = `${Math.round((cutCount / 3) * 24)}%`;
      } else if (beat === 1) {
        const doneCount = culmScraped.filter(Boolean).length;
        promptText.textContent = 'Press & drag along all 3 slender giang culms to scrape off their green skin';
        statusEl.textContent = 'Glide the knife smoothly along each straight culm to strip away the olive-green bark and waxy node powder.';
        metaEl.textContent = `${doneCount} / 3 Scraped`;
        barEl.style.width = '24%';
      } else if (beat === 2) {
        promptText.textContent = splitDone
          ? 'Drag the pale inner core downward to discard it—keep the golden outer rind'
          : 'Swipe across the dashed cut line to split the culm into equal staves';
        statusEl.textContent = splitDone
          ? 'Only the strong outer bamboo shell becomes a weaving strip.'
          : 'Cut & split cleanly down the center line.';
        metaEl.textContent = splitDone ? 'Strip Core' : 'Split Cane';
        barEl.style.width = splitDone ? '62%' : '50%';
      } else if (beat === 3) {
        promptText.textContent = 'Slide the curved knife horizontally across the strip 3 times to split it in half, then run the Bend-Test';
        statusEl.textContent = `Splits completed: ${splitPasses} / 3 — each cut divides the strip cleanly into two thinner layers.`;
        metaEl.textContent = `Splits ${splitPasses} / 3`;
        barEl.style.width = `${72 + splitPasses * 7}%`;
      }
    }

    function reset() {
      initGrove();
      scrapeSegs = Array.from({ length: SCRAPE_CULMS }, () => new Float32Array(SEGS));
      culmScraped = new Array(SCRAPE_CULMS).fill(false);
      splitDone = false;
      corePull = 0;
      splitPasses = 0;
      splitProgress = 0;
      splitDir = 1;
      fallingLayers = [];
      bendAnim = 0;
      bendFailedFlash = 0;
      completed = false;
      particles = [];
      barEl.classList.remove('is-complete');
      bannerEl.classList.remove('is-visible');
      setBeat(0);
    }

    function spawnParticles(x, y, vx, isGreen) {
      for (let i = 0; i < 2; i++) {
        particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 8,
          vx: vx * 0.14 + (Math.random() - 0.5) * 2.2,
          vy: -1.5 - Math.random() * 2.1,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          life: 1,
          isGreen
        });
      }
      if (particles.length > 70) particles.splice(0, particles.length - 70);
    }

    function getPos(e) {
      const rect = wrap.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width, h: rect.height };
    }

    function getScrapeGeom(w, h) {
      const padX = Math.max(18, w * 0.038);
      const culmW = w - padX * 2;
      const culmH = 19; // slender, true-to-life wild giang proportion
      const gap = Math.min(44, (h - culmH * SCRAPE_CULMS - 64) / (SCRAPE_CULMS - 1));
      const totalH = culmH * SCRAPE_CULMS + gap * (SCRAPE_CULMS - 1);
      const startY = (h - totalH) / 2;
      return { padX, culmW, culmH, gap, startY };
    }

    function handleStroke(x, y, px, py, w, h) {
      if (completed) return;
      const padX = Math.max(30, w * 0.08);
      const barW = w - padX * 2;
      const cy = h * 0.5;
      const dx = x - px;
      const dy = y - py;
      const dist = Math.hypot(dx, dy);

      if (beat === 0) {
        // Harvest 3 mature wild giang stalks with angled forest machete cuts
        const cutY = h * 0.72;
        grove.forEach(stalk => {
          if (stalk.cut) return;
          const sx = stalk.nx * w;
          const hitX = Math.abs(x - sx) < stalk.w + 18 || (Math.min(px, x) <= sx && Math.max(px, x) >= sx);
          const hitY = y > h * 0.28 && y < h * 0.94;
          if (hitX && hitY) {
            if (!stalk.mature) {
              if (stalk.shake <= 0.1) {
                stalk.shake = 1;
                SoundEngine.playSoftClick();
                statusEl.classList.add('is-warn');
                statusEl.textContent = 'Too young—leave tender shoots to regrow the forest; harvest only the 3 mature olive-green stalks.';
              }
              return;
            }
            stalk.cut = true;
            SoundEngine.playChopSplit();
            slashEffects.push({ x: sx, y: cutY, life: 1 });
            for (let i = 0; i < 6; i++) {
              fallingLeaves.push({
                x: sx + (Math.random() - 0.5) * 34,
                y: 26 + Math.random() * 54,
                vx: (Math.random() - 0.5) * 1.4 + stalk.dir * 0.6,
                vy: 0.7 + Math.random() * 0.8,
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.1,
                life: 1
              });
            }
            const harvested = grove.filter(g => g.mature && g.cut).length;
            metaEl.textContent = `${harvested} / 3 Harvested`;
            barEl.style.width = `${Math.round((harvested / 3) * 24)}%`;
            statusEl.classList.remove('is-warn');
            statusEl.textContent = harvested >= 3
              ? 'Fresh wild giang harvested from the Cao Bằng hills! Bringing them back to scrape…'
              : `${harvested} / 3 mature stalks cut cleanly at an angle—${3 - harvested} left.`;
            if (harvested >= 3) {
              SoundEngine.playDryChime(3);
              setTimeout(() => { if (!completed && beat === 0) setBeat(1); }, 720);
            }
          }
        });
      } else if (beat === 1) {
        // Scrape outer green skin off all 3 long, straight, slender harvested giang culms
        const g = getScrapeGeom(w, h);
        const steps = Math.max(1, Math.ceil(dist / 8));
        let scrapedAny = false;

        for (let st = 0; st <= steps; st++) {
          const sx = px + (dx * st) / steps;
          const sy = py + (dy * st) / steps;
          if (sx < g.padX - 12 || sx > g.padX + g.culmW + 12) continue;
          const segF = ((sx - g.padX) / g.culmW) * SEGS;

          for (let cIdx = 0; cIdx < SCRAPE_CULMS; cIdx++) {
            if (culmScraped[cIdx]) continue;
            const cyCulm = g.startY + cIdx * (g.culmH + g.gap) + g.culmH / 2;
            if (Math.abs(sy - cyCulm) <= 22) {
              for (let k = Math.floor(segF - 3.0); k <= Math.ceil(segF + 3.0); k++) {
                if (k >= 0 && k < SEGS && scrapeSegs[cIdx][k] < 1) {
                  const fall = 1 - Math.abs(k - segF) / 3.4;
                  if (fall > 0) {
                    const before = scrapeSegs[cIdx][k];
                    scrapeSegs[cIdx][k] = Math.min(1, before + fall * 0.52);
                    if (scrapeSegs[cIdx][k] - before > 0.04) scrapedAny = true;
                  }
                }
              }
            }
          }
        }

        if (scrapedAny) {
          spawnParticles(x, y, dx, true);
          SoundEngine.playScrape(dist);

          let totalSum = 0;
          let doneCount = 0;
          for (let cIdx = 0; cIdx < SCRAPE_CULMS; cIdx++) {
            let cSum = 0;
            for (let k = 0; k < SEGS; k++) cSum += scrapeSegs[cIdx][k];
            const cRatio = cSum / SEGS;
            if (!culmScraped[cIdx] && cRatio >= 0.89) {
              culmScraped[cIdx] = true;
              scrapeSegs[cIdx].fill(1);
              cSum = SEGS;
              SoundEngine.playDryChime(cIdx + 1);
            }
            if (culmScraped[cIdx]) doneCount++;
            totalSum += cSum;
          }

          const ratio = totalSum / (SCRAPE_CULMS * SEGS);
          metaEl.textContent = `${doneCount} / ${SCRAPE_CULMS} Scraped`;
          barEl.style.width = `${24 + Math.round(ratio * 26)}%`;
          statusEl.textContent = doneCount >= SCRAPE_CULMS
            ? 'All 3 slender giang culms scraped gleaming clean—ready to split and strip the inner core!'
            : `${doneCount} / ${SCRAPE_CULMS} culms clean—glide along the remaining green stalks.`;

          if (doneCount >= SCRAPE_CULMS) {
            SoundEngine.playChopSplit();
            setTimeout(() => { if (!completed && beat === 1) setBeat(2); }, 420);
          }
        }
      } else if (beat === 2) {
        if (!splitDone) {
          // Swipe horizontally or click across split line (clean split — no flying shavings)
          if (Math.abs(y - cy) < 52 && dist > 3) {
            splitDone = true;
            SoundEngine.playChopSplit();
            setBeat(2);
          }
        } else {
          // Drag downward on the lower inner core to discard it
          if (dy > 0 && y > cy - 20) {
            corePull = Math.min(1, corePull + dy / 92);
            SoundEngine.playScrape(dy * 2);
            barEl.style.width = `${62 + Math.round(corePull * 10)}%`;
            if (corePull >= 0.95) {
              corePull = 1;
              SoundEngine.playChopSplit();
              setTimeout(() => { if (!completed && beat === 2) setBeat(3); }, 280);
            }
          }
        }
      } else if (beat === 3 && splitPasses < 3) {
        // Slide curved knife horizontally through strip center to split cleanly in TWO halves (NO shavings!)
        const stripY = h * 0.42;
        if (Math.abs(y - stripY) < 62 && x >= padX - 18 && x <= padX + barW + 18) {
          const u = Math.max(0, Math.min(1, (x - padX) / barW));
          if (splitProgress < 0.02) {
            splitDir = u > 0.6 ? -1 : 1;
          }
          const posAlong = splitDir === 1 ? u : 1 - u;
          if (posAlong > splitProgress + 0.008) {
            const prevProg = splitProgress;
            splitProgress = Math.min(1, Math.max(splitProgress, posAlong));
            if (splitProgress - prevProg > 0.015) {
              SoundEngine.playScrape(Math.min(12, dist * 0.65));
            }
            if (splitProgress >= 0.93) {
              const detachedThick = Math.max(3.5, THICKNESS_STEPS[splitPasses] * 0.5);
              const stackIndex = fallingLayers.length;
              fallingLayers.push({
                y: stripY + 26,
                targetY: h - 32 - stackIndex * 9,
                thickness: detachedThick
              });
              splitPasses++;
              splitProgress = 0;
              SoundEngine.playChopSplit();
              SoundEngine.playDryChime(splitPasses);
              metaEl.textContent = `Splits ${splitPasses} / 3`;
              barEl.style.width = `${72 + splitPasses * 7}%`;
              statusEl.classList.remove('is-warn');
              statusEl.textContent = splitPasses >= 3
                ? 'Paper-thin (~0.5 mm)! Click "Run Hand Bend-Test" to prove it bends without snapping.'
                : `Split ${splitPasses} / 3 complete—the strip cleanly divided in two. Slide again to split even thinner.`;
            }
          }
        }
      }
    }

    bendBtn.addEventListener('click', () => {
      SoundEngine.unlock();
      if (completed) return;
      if (splitPasses < 3) {
        bendAnim = 0.01;
        bendFailedFlash = 1;
        SoundEngine.playFlexTest(false);
        statusEl.classList.add('is-warn');
        statusEl.textContent = `Too stiff (${splitPasses}/3 splits)—split thinner into two halves so the strip won't snap!`;
      } else {
        bendAnim = 0.01;
        completed = true;
        SoundEngine.playFlexTest(true);
        setTimeout(() => SoundEngine.playSuccess(), 260);
        barEl.style.width = '100%';
        barEl.classList.add('is-complete');
        metaEl.textContent = 'Supple!';
        statusEl.classList.remove('is-warn');
        statusEl.classList.add('is-complete');
        statusEl.textContent = 'Bent into a full loop without a single crack—ready for the sun.';
        bannerEl.classList.add('is-visible');
        bendBtn.classList.add('cb-hidden');
        updateBeatPills('cb-prep-beats', 4, true);
        markStageComplete(1);
      }
    });

    wrap.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      SoundEngine.unlock();
      interacted = true;
      const p = getPos(e);
      pointer.active = true;
      pointer.inside = true;
      pointer.x = p.x; pointer.y = p.y;
      wrap.setPointerCapture(e.pointerId);
      if (beat === 2 && !splitDone) {
        handleStroke(p.x + 12, p.y, p.x, p.y, p.w, p.h);
      } else {
        handleStroke(p.x + 2, p.y, p.x - 2, p.y, p.w, p.h);
      }
    });

    wrap.addEventListener('pointermove', e => {
      const p = getPos(e);
      pointer.inside = true;
      if (Math.abs(p.x - pointer.x) > 1.5) pointer.angle = p.x > pointer.x ? -0.3 : 0.3;
      if (pointer.active) {
        handleStroke(p.x, p.y, pointer.x, pointer.y, p.w, p.h);
      }
      pointer.x = p.x; pointer.y = p.y;
    });

    wrap.addEventListener('pointerup', () => { pointer.active = false; });
    wrap.addEventListener('pointercancel', () => { pointer.active = false; });
    wrap.addEventListener('pointerleave', () => { pointer.active = false; pointer.inside = false; });

    resetBtn.addEventListener('click', () => { SoundEngine.playSoftClick(); reset(); });
    replayBtn.addEventListener('click', () => { SoundEngine.playSoftClick(); reset(); });

    function drawKnife(ctx, x, y, tilt, small = false) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      const sc = small ? 0.8 : 1;
      ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(35, 28, 20, 0.14)';
      ctx.beginPath(); ctx.ellipse(2, 13, 22, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      const bg = ctx.createLinearGradient(-24, -6, 14, 8);
      bg.addColorStop(0, '#DFE4E8'); bg.addColorStop(0.55, '#99A4AD'); bg.addColorStop(1, '#58626B');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(-26, 6); ctx.quadraticCurveTo(-8, 12, 13, 4); ctx.lineTo(14, -5); ctx.quadraticCurveTo(-8, -2, -26, 6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5F3A1E';
      ctx.beginPath(); ctx.roundRect(12, -8, 30, 10, 4); ctx.fill();
      ctx.fillStyle = '#C8A352'; ctx.fillRect(10, -8, 5, 10);
      ctx.restore();
    }

    function drawHookKnife(ctx, x, y, dir = 1) {
      // Traditional Cao Bang curved hooked bamboo-splitting knife (dao quam)
      // (0, 0) sits right on the sharp cutting edge wedged inside the Y-fork split apex
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dir, 1);

      // Soft workbench shadow
      ctx.fillStyle = 'rgba(35, 28, 20, 0.14)';
      ctx.beginPath(); ctx.ellipse(-2, 16, 26, 4.5, 0, 0, Math.PI * 2); ctx.fill();

      // Dark forged steel curved blade extending forward from the cutting point (0,0)
      const bladeGrad = ctx.createLinearGradient(-8, -8, 36, 10);
      bladeGrad.addColorStop(0, '#4E555C');
      bladeGrad.addColorStop(0.55, '#3A4046');
      bladeGrad.addColorStop(1, '#25292D');
      ctx.fillStyle = bladeGrad;
      ctx.beginPath();
      ctx.moveTo(-8, -5);
      ctx.quadraticCurveTo(10, -7, 26, -5);
      ctx.quadraticCurveTo(36, -3, 39, 7);   // signature hooked tip curving downward
      ctx.quadraticCurveTo(32, 2, 22, 3.5);
      ctx.quadraticCurveTo(8, 5, -8, 4.5);
      ctx.closePath();
      ctx.fill();

      // Honed bright steel edge slicing right into the bamboo grain
      ctx.strokeStyle = 'rgba(240, 245, 248, 0.88)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.quadraticCurveTo(10, 4.2, 24, 3);
      ctx.stroke();

      // Brass ferrule & wrapped wooden handle cleanly behind the blade (-38..-8)
      ctx.fillStyle = '#C49E52';
      ctx.fillRect(-12, -5, 5, 10);
      ctx.fillStyle = '#56361D';
      ctx.beginPath();
      ctx.roundRect(-40, -5.5, 29, 11, 4.5);
      ctx.fill();

      ctx.restore();
    }

    function drawBambooRibbon(ctx, x1, y1, cx1, cy1, cx2, cy2, x2, y2, thickness, colorTop, colorEdge) {
      ctx.save();
      ctx.lineCap = 'round';
      // Subtle depth outline
      ctx.strokeStyle = colorEdge;
      ctx.lineWidth = thickness + 1.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x2, y2);
      ctx.stroke();

      // Main natural giang bamboo body
      ctx.strokeStyle = colorTop;
      ctx.lineWidth = thickness;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x2, y2);
      ctx.stroke();

      // Delicate natural sheen highlight along fiber
      ctx.strokeStyle = 'rgba(255, 251, 236, 0.45)';
      ctx.lineWidth = Math.max(1, thickness * 0.22);
      ctx.beginPath();
      ctx.moveTo(x1, y1 - thickness * 0.16);
      ctx.bezierCurveTo(cx1, cy1 - thickness * 0.16, cx2, cy2 - thickness * 0.16, x2, y2 - thickness * 0.16);
      ctx.stroke();
      ctx.restore();
    }

    function render(ts) {
      const t = ts * 0.001;
      const { ctx, w, h } = setupHiDPI(canvas, wrap);
      const padX = Math.max(30, w * 0.08);
      const barW = w - padX * 2;
      const cy = h * 0.5;

      // Bench surface
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#EFE6D5');
      bg.addColorStop(1, '#E3D6BE');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (beat === 0) {
        // Beat 0: Wild Cao Bang Highland Giang Forest Grove!
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#DCE4D9');
        sky.addColorStop(0.62, '#E7E9DC');
        sky.addColorStop(1, '#CBD3BE');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Distant misty Cao Bang karst ridges
        ctx.fillStyle = 'rgba(54, 78, 62, 0.14)';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.62);
        ctx.quadraticCurveTo(w * 0.18, h * 0.28, w * 0.36, h * 0.56);
        ctx.quadraticCurveTo(w * 0.56, h * 0.22, w * 0.76, h * 0.52);
        ctx.quadraticCurveTo(w * 0.9, h * 0.34, w, h * 0.56);
        ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
        ctx.fill();

        // Grassy hillside forest floor
        const floorY = h * 0.84;
        const fg = ctx.createLinearGradient(0, floorY - 12, 0, h);
        fg.addColorStop(0, '#728656');
        fg.addColorStop(1, '#55683E');
        ctx.fillStyle = fg;
        ctx.fillRect(0, floorY, w, h - floorY);

        const cutY = h * 0.72;

        // Render 5 standing giang culms (authentic long internodes + silvery waxy node bands!)
        grove.forEach(stalk => {
          const sx = stalk.nx * w;
          const sw = stalk.w;
          if (stalk.shake > 0) stalk.shake = Math.max(0, stalk.shake - 0.055);
          if (stalk.cut && stalk.fall < 1) stalk.fall = Math.min(1, stalk.fall + 0.045);

          const swayOff = Math.sin(t * 1.4 + stalk.sway) * 2.2 + Math.sin(stalk.shake * Math.PI * 5) * stalk.shake * 7;

          // Helper to paint an authentic giang bamboo culm segment
          function paintStalkSegment(xCenter, yTop, yBot, yOffset = 0) {
            const segGrad = ctx.createLinearGradient(xCenter - sw / 2, 0, xCenter + sw / 2, 0);
            if (stalk.mature) {
              // Authentic mature olive-moss giang with subtle warm ochre sheen
              segGrad.addColorStop(0, '#445932');
              segGrad.addColorStop(0.35, '#718A53');
              segGrad.addColorStop(0.7, '#586E3F');
              segGrad.addColorStop(1, '#364727');
            } else {
              // Tender bright young shoot
              segGrad.addColorStop(0, '#729B47');
              segGrad.addColorStop(0.45, '#9DC468');
              segGrad.addColorStop(1, '#5D8338');
            }
            ctx.fillStyle = segGrad;
            ctx.fillRect(xCenter - sw / 2, yTop, sw, yBot - yTop);

            // Long internode joints + signature powdery silvery-white waxy band just below each node
            const nodes = stalk.mature ? [0.24, 0.54] : [0.34, 0.62];
            nodes.forEach(ny => {
              const nodeY = h * ny + yOffset;
              if (nodeY > yTop + 4 && nodeY < yBot - 4) {
                // Powdery white waxy band below node (just like user's photo!)
                if (stalk.mature) {
                  const wax = ctx.createLinearGradient(0, nodeY, 0, nodeY + 18);
                  wax.addColorStop(0, 'rgba(232, 236, 224, 0.58)');
                  wax.addColorStop(1, 'rgba(232, 236, 224, 0)');
                  ctx.fillStyle = wax;
                  ctx.fillRect(xCenter - sw / 2, nodeY + 2, sw, 18);
                }
                // Pale node ring
                ctx.fillStyle = stalk.mature ? '#D4CFAF' : '#CEE2A6';
                ctx.fillRect(xCenter - sw / 2 - 1, nodeY - 1.5, sw + 2, 3);
                ctx.fillStyle = 'rgba(42, 52, 28, 0.45)';
                ctx.fillRect(xCenter - sw / 2 - 1, nodeY + 1.5, sw + 2, 1.5);
              }
            });
          }

          // 1. Base stump (always grounded; shows hollow angled machete cut when harvested!)
          paintStalkSegment(sx, cutY, floorY + 8, 0);
          if (stalk.cut) {
            // Hollow pale angled cross-section on cut stump (matching photo!)
            ctx.save();
            ctx.fillStyle = '#E8DAB3';
            ctx.beginPath();
            ctx.ellipse(sx, cutY, sw * 0.52, 5.5, -0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#756442';
            ctx.beginPath();
            ctx.ellipse(sx, cutY, sw * 0.3, 3, -0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // 2. Upper stalk (standing or gracefully toppling once harvested)
          if (stalk.fall < 1) {
            ctx.save();
            ctx.translate(sx, cutY);
            if (stalk.cut) {
              const easeFall = stalk.fall * stalk.fall;
              ctx.rotate(stalk.dir * easeFall * 1.15);
              ctx.globalAlpha = Math.max(0, 1 - easeFall * 0.9);
            } else {
              ctx.rotate(swayOff * 0.008);
            }
            paintStalkSegment(0, -cutY - 10, 0, -cutY);

            // Delicate bamboo leaves up in canopy
            ctx.fillStyle = stalk.mature ? '#4C6B38' : '#7CA84E';
            [[-1, -cutY + 28], [1, -cutY + 46], [-1, -cutY + 72]].forEach(([side, ly]) => {
              ctx.save();
              ctx.translate(side * (sw * 0.45), ly);
              ctx.rotate(side * 0.42);
              ctx.beginPath();
              ctx.ellipse(side * 16, 0, 18, 4.2, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            });
            ctx.restore();
          }

          // 3. Angled chop-guide mark on uncut mature stalks
          if (stalk.mature && !stalk.cut) {
            const pulse = 0.65 + 0.35 * Math.sin(t * 3.6 + stalk.sway);
            ctx.save();
            ctx.strokeStyle = `rgba(165, 83, 54, ${0.88 * pulse})`;
            ctx.lineWidth = 2.2;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(sx - sw * 0.95, cutY + 7);
            ctx.lineTo(sx + sw * 0.95, cutY - 7);
            ctx.stroke();
            ctx.restore();
          } else if (!stalk.mature) {
            ctx.fillStyle = 'rgba(255, 252, 240, 0.85)';
            ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Young', sx, floorY + 18);
            ctx.textAlign = 'left';
          }
        });

        // Slash flash arcs
        for (let i = slashEffects.length - 1; i >= 0; i--) {
          const sl = slashEffects[i];
          sl.life -= 0.08;
          if (sl.life <= 0) { slashEffects.splice(i, 1); continue; }
          ctx.save();
          ctx.strokeStyle = `rgba(255, 252, 236, ${sl.life})`;
          ctx.lineWidth = 3.5 * sl.life;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sl.x - 28, sl.y + 12);
          ctx.lineTo(sl.x + 28, sl.y - 12);
          ctx.stroke();
          ctx.restore();
        }

        // Fluttering forest leaves after a chop
        for (let i = fallingLeaves.length - 1; i >= 0; i--) {
          const lf = fallingLeaves[i];
          lf.x += lf.vx + Math.sin(t * 4 + i) * 0.45;
          lf.y += lf.vy;
          lf.rot += lf.vrot;
          lf.life -= 0.012;
          if (lf.life <= 0 || lf.y > h) { fallingLeaves.splice(i, 1); continue; }
          ctx.save();
          ctx.translate(lf.x, lf.y);
          ctx.rotate(lf.rot);
          ctx.fillStyle = `rgba(82, 114, 58, ${lf.life})`;
          ctx.beginPath(); ctx.ellipse(0, 0, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        if (pointer.inside) {
          drawKnife(ctx, pointer.x, pointer.y, pointer.angle, false);
        }
      } else if (beat === 1) {
        // 3 straight, long, slender real-life Cao Bang giang culms being scraped clean
        const g = getScrapeGeom(w, h);
        const segW = g.culmW / SEGS;

        for (let cIdx = 0; cIdx < SCRAPE_CULMS; cIdx++) {
          const sy = g.startY + cIdx * (g.culmH + g.gap);
          const cyC = sy + g.culmH / 2;
          const hLeft = g.culmH + 2;   // subtle organic taper from base (left)
          const hRight = g.culmH - 3;  // to slender tip (right)

          // Soft shadow beneath slender culm
          ctx.fillStyle = 'rgba(35, 28, 20, 0.14)';
          ctx.beginPath();
          ctx.moveTo(g.padX + 2, cyC - hLeft / 2 + 5);
          ctx.lineTo(g.padX + g.culmW + 2, cyC - hRight / 2 + 5);
          ctx.lineTo(g.padX + g.culmW + 2, cyC + hRight / 2 + 5);
          ctx.lineTo(g.padX + 2, cyC + hLeft / 2 + 5);
          ctx.closePath();
          ctx.fill();

          // Tapered slender culm silhouette clip (with angled machete cut at left base)
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(g.padX + 8, cyC - hLeft / 2);
          ctx.lineTo(g.padX + g.culmW, cyC - hRight / 2);
          ctx.lineTo(g.padX + g.culmW, cyC + hRight / 2);
          ctx.lineTo(g.padX, cyC + hLeft / 2);
          ctx.closePath();
          ctx.clip();

          for (let k = 0; k < SEGS; k++) {
            const p = scrapeSegs[cIdx][k];
            const x = g.padX + k * segW;
            // Natural olive-moss giang green -> gleaming smooth pale ivory-gold inner rind
            const r = Math.round(74 + (226 - 74) * p);
            const gr = Math.round(98 + (206 - 98) * p);
            const b = Math.round(52 + (146 - 52) * p);

            const sg = ctx.createLinearGradient(0, cyC - hLeft / 2, 0, cyC + hLeft / 2);
            sg.addColorStop(0, `rgb(${Math.min(255, r + 24)}, ${Math.min(255, gr + 22)}, ${Math.min(255, b + 16)})`);
            sg.addColorStop(0.42, `rgb(${r}, ${gr}, ${b})`);
            sg.addColorStop(1, `rgb(${Math.max(0, r - 30)}, ${Math.max(0, gr - 28)}, ${Math.max(0, b - 20)})`);
            ctx.fillStyle = sg;
            ctx.fillRect(x, cyC - hLeft / 2 - 2, segW + 1, hLeft + 4);
          }

          // Fine longitudinal fibers
          ctx.strokeStyle = 'rgba(92, 72, 36, 0.14)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(g.padX, cyC - 3); ctx.lineTo(g.padX + g.culmW, cyC - 2.5);
          ctx.moveTo(g.padX, cyC + 3); ctx.lineTo(g.padX + g.culmW, cyC + 2.5);
          ctx.stroke();

          // Long internode joints + signature powdery silvery-white wax collar (fades as scraped!)
          SCRAPE_NODES[cIdx].forEach(nx => {
            const px = g.padX + nx * g.culmW;
            const kIdx = Math.min(SEGS - 1, Math.floor(nx * SEGS));
            const unscraped = 1 - scrapeSegs[cIdx][kIdx];

            if (unscraped > 0.08) {
              const wax = ctx.createLinearGradient(px, 0, px + 26, 0);
              wax.addColorStop(0, `rgba(236, 238, 226, ${0.62 * unscraped})`);
              wax.addColorStop(1, 'rgba(236, 238, 226, 0)');
              ctx.fillStyle = wax;
              ctx.fillRect(px + 2, cyC - hLeft / 2, 26, hLeft);
            }

            // Crisp pale node ring + subtle ridge
            ctx.fillStyle = `rgba(218, 210, 174, ${0.45 + 0.5 * unscraped})`;
            ctx.fillRect(px - 1.5, cyC - hLeft / 2, 3, hLeft);
            ctx.fillStyle = `rgba(48, 56, 30, ${0.15 + 0.35 * unscraped})`;
            ctx.fillRect(px + 1.5, cyC - hLeft / 2, 1.5, hLeft);
          });

          ctx.restore();

          // Crisp outer contour
          ctx.strokeStyle = culmScraped[cIdx] ? 'rgba(182, 134, 42, 0.55)' : 'rgba(48, 38, 22, 0.28)';
          ctx.lineWidth = culmScraped[cIdx] ? 1.3 : 1;
          ctx.beginPath();
          ctx.moveTo(g.padX + 8, cyC - hLeft / 2);
          ctx.lineTo(g.padX + g.culmW, cyC - hRight / 2);
          ctx.lineTo(g.padX + g.culmW, cyC + hRight / 2);
          ctx.lineTo(g.padX, cyC + hLeft / 2);
          ctx.closePath();
          ctx.stroke();

          // Hollow angled cut opening at the left base (matching user's photo!)
          ctx.fillStyle = '#E7D8B0';
          ctx.beginPath();
          ctx.ellipse(g.padX + 4, cyC, 3.6, hLeft * 0.44, 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7A6848';
          ctx.beginPath();
          ctx.ellipse(g.padX + 4, cyC, 1.8, hLeft * 0.24, 0.28, 0, Math.PI * 2);
          ctx.fill();
        }

        if (pointer.inside) {
          drawKnife(ctx, pointer.x, pointer.y, pointer.angle, false);
        } else {
          // Subtle animated guide along the first unscraped culm
          const targetIdx = culmScraped.findIndex(d => !d);
          if (targetIdx >= 0) {
            const hx = g.padX + g.culmW * (0.22 + 0.56 * (0.5 + 0.5 * Math.sin(t * 2.2)));
            const hy = g.startY + targetIdx * (g.culmH + g.gap) + g.culmH / 2;
            drawKnife(ctx, hx, hy, Math.cos(t * 2.2) > 0 ? -0.3 : 0.3, false);
          }
        }
      } else if (beat === 2) {
        const topH = 22;
        const coreH = 26;
        const sep = splitDone ? 10 : 0;
        const coreOffset = corePull * 66;

        // Top golden outer rind (KEEP)
        const rindY = cy - topH - sep * 0.5;
        const rg = ctx.createLinearGradient(0, rindY, 0, rindY + topH);
        rg.addColorStop(0, '#E9D49B'); rg.addColorStop(1, '#CFAF68');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.roundRect(padX, rindY, barW, topH, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(54, 41, 25, 0.25)';
        ctx.stroke();

        ctx.fillStyle = '#3D311E';
        ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('OUTER RIND (KEEP)', padX + 10, rindY - 8);

        // Lower coarse pale inner core (DISCARD)
        const coreY = cy + sep * 0.5 + coreOffset;
        ctx.save();
        ctx.globalAlpha = Math.max(0.08, 1 - corePull * 0.9);
        const cg = ctx.createLinearGradient(0, coreY, 0, coreY + coreH);
        cg.addColorStop(0, '#EFE7D4'); cg.addColorStop(1, '#D7CCB4');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.roundRect(padX, coreY, barW, coreH, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(54, 41, 25, 0.2)';
        ctx.stroke();

        ctx.fillStyle = '#7A6850';
        ctx.fillText(splitDone ? 'INNER CORE — DRAG DOWN TO DISCARD ↓' : 'INNER CORE', padX + 10, coreY + coreH + 16);
        ctx.restore();

        // Glowing split line before splitDone
        if (!splitDone) {
          ctx.save();
          ctx.strokeStyle = '#A55336';
          ctx.lineWidth = 2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(padX - 10, cy);
          ctx.lineTo(padX + barW + 10, cy);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        // Beat 2: Split bamboo strip cleanly in TWO halves (Y-fork) + Live Hand Bend-Test!
        const stripY = h * 0.42;
        const thickness = THICKNESS_STEPS[splitPasses];

        if (bendAnim > 0) {
          bendAnim = Math.min(1, bendAnim + 0.045);
          if (bendFailedFlash > 0) bendFailedFlash = Math.max(0, bendFailedFlash - 0.03);
        }

        // Animate & draw neat stack of already-split thin strips at the bottom of the workbench
        if (fallingLayers.length > 0 && !(completed && bendAnim > 0)) {
          ctx.fillStyle = '#7A6850';
          ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(`Split thin layers collected: ${fallingLayers.length} / 3`, padX, h - 56);

          fallingLayers.forEach(layer => {
            layer.y += (layer.targetY - layer.y) * 0.14;
            drawBambooRibbon(
              ctx,
              padX + 12, layer.y,
              padX + barW * 0.35, layer.y + 1,
              padX + barW * 0.65, layer.y - 1,
              padX + barW - 12, layer.y,
              layer.thickness,
              '#DFC382',
              'rgba(78, 56, 26, 0.32)'
            );
          });
        }

        if (completed && bendAnim > 0) {
          // Draw graceful flexible U-loop!
          const flex = Math.sin(bendAnim * Math.PI * 0.5);
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineWidth = thickness + 2;
          ctx.strokeStyle = 'rgba(54, 41, 25, 0.14)';
          ctx.beginPath();
          ctx.moveTo(w * 0.28, cy + 44);
          ctx.bezierCurveTo(w * 0.28, cy - 84 * flex, w * 0.72, cy - 84 * flex, w * 0.72, cy + 44);
          ctx.stroke();

          ctx.lineWidth = thickness;
          ctx.strokeStyle = '#E5CB8B';
          ctx.beginPath();
          ctx.moveTo(w * 0.28, cy + 40);
          ctx.bezierCurveTo(w * 0.28, cy - 88 * flex, w * 0.72, cy - 88 * flex, w * 0.72, cy + 40);
          ctx.stroke();

          ctx.lineWidth = 1.6;
          ctx.strokeStyle = 'rgba(255, 250, 232, 0.7)';
          ctx.beginPath();
          ctx.moveTo(w * 0.29, cy + 38);
          ctx.bezierCurveTo(w * 0.29, cy - 84 * flex, w * 0.71, cy - 84 * flex, w * 0.71, cy + 38);
          ctx.stroke();
          ctx.restore();
        } else {
          const bendLift = bendFailedFlash * 20;
          const halfT = Math.max(3.2, thickness * 0.5);
          const startX = splitDir === 1 ? padX : padX + barW;
          const endX = splitDir === 1 ? padX + barW : padX;

          if (splitPasses < 3 && splitProgress > 0.015) {
            // LIVE Y-FORK SPLIT EFFECT: One intact strip splits cleanly into TWO separated thin halves!
            const splitX = splitDir === 1
              ? padX + splitProgress * barW
              : padX + (1 - splitProgress) * barW;
            const spread = Math.min(34, 13 + splitProgress * 26);
            const midSplitX = (startX + splitX) * 0.5;

            // 1. Intact unsplit bamboo portion ahead of the knife blade
            drawBambooRibbon(
              ctx,
              splitX, stripY,
              (splitX + endX) * 0.5, stripY,
              (splitX + endX) * 0.5, stripY,
              endX, stripY,
              thickness,
              '#E4CA8B',
              'rgba(78, 56, 26, 0.34)'
            );

            // Faint dashed split seam ahead of the blade
            ctx.save();
            ctx.strokeStyle = 'rgba(130, 86, 40, 0.45)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(splitX, stripY);
            ctx.lineTo(endX, stripY);
            ctx.stroke();
            ctx.restore();

            // 2. Upper split half arching cleanly upward (half thickness)
            drawBambooRibbon(
              ctx,
              splitX, stripY - halfT * 0.46,
              midSplitX + (splitX - startX) * 0.18, stripY - spread * 0.32,
              midSplitX - (splitX - startX) * 0.14, stripY - spread * 0.96,
              startX, stripY - spread,
              halfT,
              '#ECD59B',
              'rgba(78, 56, 26, 0.32)'
            );

            // 3. Lower split half peeling cleanly downward (half thickness)
            drawBambooRibbon(
              ctx,
              splitX, stripY + halfT * 0.46,
              midSplitX + (splitX - startX) * 0.18, stripY + spread * 0.32,
              midSplitX - (splitX - startX) * 0.14, stripY + spread * 0.96,
              startX, stripY + spread,
              halfT,
              '#D9B872',
              'rgba(78, 56, 26, 0.34)'
            );

            // 4. Curved splitting knife wedged right at the Y-fork apex!
            drawHookKnife(ctx, splitX, stripY, splitDir);
          } else {
            // Intact strip waiting for the next horizontal split (or ready for Bend-Test!)
            drawBambooRibbon(
              ctx,
              padX, stripY + bendLift * 0.35,
              w * 0.35, stripY - bendLift,
              w * 0.65, stripY - bendLift,
              padX + barW, stripY + bendLift * 0.35,
              thickness,
              bendFailedFlash > 0.2 ? '#C47E52' : '#E4CA8B',
              'rgba(78, 56, 26, 0.34)'
            );

            // Crisp horizontal center split seam guide when splits remain
            if (splitPasses < 3) {
              ctx.save();
              ctx.strokeStyle = 'rgba(165, 83, 54, 0.68)';
              ctx.lineWidth = 1.4;
              ctx.setLineDash([6, 4]);
              ctx.beginPath();
              ctx.moveTo(padX - 4, stripY);
              ctx.lineTo(padX + barW + 4, stripY);
              ctx.stroke();
              ctx.restore();

              // Subtle animated entry cue with the curved knife at the left tip (or tracking pointer)
              if (pointer.inside) {
                drawHookKnife(ctx, pointer.x, pointer.y, pointer.angle < 0 ? 1 : -1);
              } else {
                const nudge = Math.sin(t * 2.6) * 10;
                drawHookKnife(ctx, padX + 18 + nudge, stripY, 1);
              }
            }
          }

          // Clean thickness readout on canvas
          ctx.fillStyle = '#5A4D3D';
          ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
          const mm = MM_STEPS[splitPasses];
          const note = splitPasses >= 3
            ? '(Paper-thin & supple — ready for Bend-Test!)'
            : '(Slide knife horizontally across center line to split in two)';
          ctx.fillText(`Strip thickness: ~${mm} mm ${note}`, padX, stripY - 46);
        }
      }

      // Shaving particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.14; pt.rot += pt.vrot; pt.life -= 0.025;
        if (pt.life <= 0) { particles.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.strokeStyle = pt.isGreen ? `rgba(90, 122, 60, ${pt.life})` : `rgba(222, 194, 128, ${pt.life})`;
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 1.15);
        ctx.stroke();
        ctx.restore();
      }

      requestAnimationFrame(render);
    }

    reset();
    requestAnimationFrame(render);
  })();

  /* =====================================================================
     6. STAGE 02 — SUN-DRY, PICK CLEAN & OVERNIGHT SOAK (Steps 7–9)
     ===================================================================== */
  (function initStageCure() {
    const wrap = document.getElementById('cb-cure-wrap');
    const canvas = document.getElementById('cb-cure-canvas');
    const promptText = document.getElementById('cb-cure-prompt-text');
    const metaEl = document.getElementById('cb-cure-meta');
    const statusEl = document.getElementById('cb-cure-status');
    const bannerEl = document.getElementById('cb-cure-banner');
    const nightBar = document.getElementById('cb-night-bar');
    const nightSlider = document.getElementById('cb-night-slider');
    const soakBtn = document.getElementById('cb-soak-btn');
    const resetBtn = document.getElementById('cb-cure-reset');
    const replayBtn = document.getElementById('cb-cure-replay');

    const SLATS = 5;
    let beat = 0; // 0: sun-dry, 1: pick clean stray fibers, 2: overnight soak
    let dryness = new Float32Array(SLATS);
    let slatDone = new Array(SLATS).fill(false);
    let sun = { x: 140, y: 80, tx: 140, ty: 80, active: false };
    let clouds = [];
    let wisps = [];
    let splinters = [];
    let soakState = 'waiting'; // waiting | soaking | done
    let soakProgress = 0;      // smoothed 0..1
    let targetSoak = 0;        // controlled by horizontal night slider
    let bundleDrop = 0;        // 0..1 smooth plunge into water basin
    let ripples = [];
    let lastRippleAt = 0;
    let completed = false;

    function initSplinters() {
      splinters = [
        { nx: 0.22, ny: 0.42, ang: -0.7, removed: false, fly: 0 },
        { nx: 0.36, ny: 0.56, ang: 0.6, removed: false, fly: 0 },
        { nx: 0.49, ny: 0.38, ang: -0.5, removed: false, fly: 0 },
        { nx: 0.62, ny: 0.58, ang: 0.8, removed: false, fly: 0 },
        { nx: 0.74, ny: 0.44, ang: -0.6, removed: false, fly: 0 },
        { nx: 0.82, ny: 0.52, ang: 0.5, removed: false, fly: 0 }
      ];
    }

    function formatNightClock(p) {
      // 10-hour overnight span: 8:00 PM (20:00) -> 6:00 AM (30:00)
      const totalMins = Math.round(p * 600);
      const hour24 = (20 + Math.floor(totalMins / 60)) % 24;
      const mins = Math.floor((totalMins % 60) / 15) * 15;
      const period = hour24 >= 12 ? 'PM' : 'AM';
      const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
      return `${h12}:${String(mins).padStart(2, '0')} ${period}`;
    }

    function setBeat(b) {
      beat = b;
      updateBeatPills('cb-cure-beats', beat, completed);
      soakBtn.classList.toggle('cb-hidden', beat !== 2 || soakState !== 'waiting');
      nightBar.classList.toggle('cb-hidden', beat !== 2);
      statusEl.classList.remove('is-complete');

      if (beat === 0) {
        promptText.textContent = 'Guide the highland sun across all five bundles of peeled giang strips';
        statusEl.textContent = 'Sweep your cursor or finger over the drying rack; nudge clouds aside as they drift.';
        metaEl.textContent = '0 / 5 Dried';
      } else if (beat === 1) {
        promptText.textContent = 'Click or brush across the 6 highlighted stray fibers to pick the bundle clean';
        statusEl.textContent = 'Removing loose splinters keeps the woven surface silky against the skin.';
        metaEl.textContent = '0 / 6 Clean';
      } else {
        promptText.textContent = 'Submerge the bundle, then slide across the night sky to move the moon to dawn';
        statusEl.textContent = 'Drag the Dusk → Dawn slider below to guide the moon across the Cao Bằng night.';
        metaEl.textContent = '8:00 PM · Dusk';
      }
    }

    function reset() {
      dryness.fill(0);
      slatDone.fill(false);
      sun.active = false;
      clouds = [
        { x: 0.26, y: 0.24, w: 94, speed: 0.00042 },
        { x: 0.72, y: 0.34, w: 108, speed: -0.00035 }
      ];
      wisps = [];
      initSplinters();
      soakState = 'waiting';
      soakProgress = 0;
      targetSoak = 0;
      bundleDrop = 0;
      nightSlider.value = '0';
      ripples = [];
      completed = false;
      bannerEl.classList.remove('is-visible');
      setBeat(0);
    }

    function triggerSoak() {
      if (beat !== 2 || soakState !== 'waiting') return;
      SoundEngine.unlock();
      soakState = 'soaking';
      soakBtn.classList.add('cb-hidden');
      SoundEngine.playWaterPlunge();
      ripples.push({ r: 10, alpha: 0.85 }, { r: 28, alpha: 0.55 });
      statusEl.textContent = 'Bundle submerged! Drag the slider below to guide the moon across the night to dawn.';
    }

    soakBtn.addEventListener('click', triggerSoak);

    nightSlider.addEventListener('input', () => {
      SoundEngine.unlock();
      if (beat !== 2) return;
      if (soakState === 'waiting') triggerSoak();
      targetSoak = Number(nightSlider.value) / 100;
      const now = performance.now();
      if (now - lastRippleAt > 260 && ripples.length < 6) {
        ripples.push({ r: 8, alpha: 0.55 });
        lastRippleAt = now;
      }
      if (!completed) {
        metaEl.textContent = targetSoak >= 0.98 ? '6:00 AM · Dawn' : formatNightClock(targetSoak);
      }
      if (targetSoak >= 0.98 && !completed) {
        soakState = 'done';
        completed = true;
        metaEl.textContent = '6:00 AM · Dawn';
        statusEl.textContent = 'After soaking overnight, the strips glide smoothly through the fingers.';
        statusEl.classList.add('is-complete');
        bannerEl.classList.add('is-visible');
        updateBeatPills('cb-cure-beats', 3, true);
        markStageComplete(2);
        SoundEngine.playSuccess();
      }
    });

    function handleInteract(e, isClick = false) {
      if (e.target.closest('button')) return;
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (beat === 0) {
        sun.tx = Math.max(32, Math.min(rect.width - 32, x));
        sun.ty = Math.max(32, Math.min(rect.height - 32, y));
        sun.active = true;
      } else if (beat === 1) {
        let cleanedCount = 0;
        splinters.forEach((sp, i) => {
          if (!sp.removed && Math.hypot(x - sp.nx * rect.width, y - sp.ny * rect.height) < 34) {
            sp.removed = true;
            SoundEngine.playClack(true, i, 2);
          }
          if (sp.removed) cleanedCount++;
        });
        metaEl.textContent = `${cleanedCount} / ${splinters.length} Clean`;
        if (cleanedCount === splinters.length) {
          SoundEngine.playDryChime(4);
          setTimeout(() => { if (beat === 1) setBeat(2); }, 420);
        }
      } else if (beat === 2 && isClick && soakState === 'waiting') {
        triggerSoak();
      }
    }

    wrap.addEventListener('pointerdown', e => {
      SoundEngine.unlock();
      handleInteract(e, true);
    });
    wrap.addEventListener('pointermove', e => {
      if (beat === 0 || (beat === 1 && e.buttons > 0)) handleInteract(e, false);
    });

    resetBtn.addEventListener('click', () => { SoundEngine.playSoftClick(); reset(); });
    replayBtn.addEventListener('click', () => { SoundEngine.playSoftClick(); reset(); });

    function drawBambooTie(ctx, cx, cy, halfSpan, isHorizontalBundle) {
      // Single clean bamboo-strip band wrapped edge-to-edge across the full bundle thickness
      ctx.save();
      ctx.translate(cx, cy);
      if (!isHorizontalBundle) ctx.rotate(-Math.PI / 2);

      const h = halfSpan + 1.5;
      const bandW = 8.5;

      // Subtle shadow on the bamboo strands beneath the tie
      const sh = ctx.createLinearGradient(-bandW, 0, bandW, 0);
      sh.addColorStop(0, 'rgba(42, 28, 12, 0)');
      sh.addColorStop(0.5, 'rgba(42, 28, 12, 0.24)');
      sh.addColorStop(1, 'rgba(42, 28, 12, 0)');
      ctx.fillStyle = sh;
      ctx.fillRect(-bandW, -h, bandW * 2, h * 2);

      // Single clean natural bamboo lạt strap wrapping edge-to-edge
      const grad = ctx.createLinearGradient(0, -h, 0, h);
      grad.addColorStop(0, '#A57B3E');
      grad.addColorStop(0.22, '#DFBE7B');
      grad.addColorStop(0.5, '#EED69C');
      grad.addColorStop(0.78, '#D9B66E');
      grad.addColorStop(1, '#9E7337');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(-bandW / 2, -h, bandW, h * 2, 3);
      ctx.fill();

      // Crisp thin natural edge & subtle fiber line down the strap
      ctx.strokeStyle = 'rgba(84, 58, 24, 0.48)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 250, 232, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-1.2, -h + 3);
      ctx.lineTo(-1.2, h - 3);
      ctx.stroke();

      ctx.restore();
    }

    function drawVerticalLatBundle(ctx, cx, topY, botY, spread, dryness, isDone, seed) {
      // Authentic tied sheaf of thin peeled giang bamboo strips (bó lạt phơi nắng)
      const waistY = topY + (botY - topY) * 0.52;
      const strands = 17;
      const waistHalf = Math.max(8, spread * 0.34);

      // Ground shadow under the splayed bundle base
      ctx.fillStyle = 'rgba(42, 31, 18, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx + 3, botY + 3, spread * 0.88, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Freshly peeled pale sage-ivory -> sun-cured warm Cao Bang straw gold
      const baseR = Math.round(174 + (232 - 174) * dryness);
      const baseG = Math.round(186 + (205 - 186) * dryness);
      const baseB = Math.round(128 + (136 - 128) * dryness);

      ctx.save();
      ctx.lineCap = 'round';
      for (let s = 0; s < strands; s++) {
        const u = (s / (strands - 1)) * 2 - 1; // -1 .. +1 across fan
        const hash = Math.sin((seed + 1) * 19.3 + s * 7.13);
        const topFanX = cx + u * spread * 0.92 + hash * 2.5;
        const botFanX = cx + u * spread * 1.04 - hash * 2.5;
        const waistX = cx + u * waistHalf;
        const topJitter = topY + Math.abs(u) * 6 + hash * 4;
        const botJitter = botY - Math.abs(u) * 4 + hash * 3;

        // Subtle per-strand shade variation so every thin lạt strand reads distinctly
        const tone = ((s + seed) % 3 - 1) * 14 + (u < 0 ? 7 : -7);
        const r = Math.min(252, Math.max(95, baseR + tone));
        const g = Math.min(242, Math.max(85, baseG + Math.round(tone * 0.9)));
        const b = Math.min(205, Math.max(55, baseB + Math.round(tone * 0.7)));

        // Thin crisp outline for separation between strands
        ctx.strokeStyle = 'rgba(66, 48, 22, 0.28)';
        ctx.lineWidth = 4.0;
        ctx.beginPath();
        ctx.moveTo(topFanX, topJitter);
        ctx.quadraticCurveTo(waistX, waistY, botFanX, botJitter);
        ctx.stroke();

        // Main thin bamboo strip
        ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.lineWidth = 2.7;
        ctx.beginPath();
        ctx.moveTo(topFanX, topJitter);
        ctx.quadraticCurveTo(waistX, waistY, botFanX, botJitter);
        ctx.stroke();
      }

      // Single clean bamboo tie spanning the exact full waist width of the sheaf
      const actualWaistHalf = 0.25 * spread * 0.92 + 0.5 * waistHalf + 0.25 * spread * 1.04 + 2.5;
      drawBambooTie(ctx, cx, waistY, actualWaistHalf, false);

      // Subtle cured golden indicator dot below bundle
      if (isDone) {
        ctx.fillStyle = '#C8841E';
        ctx.beginPath();
        ctx.arc(cx, botY + 13, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawHorizontalLatBundle(ctx, cx, cy, length, spread, alpha = 1) {
      // Authentic cinched-waist horizontal bundle of thin dried giang strips (bó lạt nằm ngang)
      const strands = 20;
      const halfL = length / 2;
      const waistHalf = Math.max(10, spread * 0.38);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      for (let s = 0; s < strands; s++) {
        const u = (s / (strands - 1)) * 2 - 1;
        const hash = Math.sin(s * 11.7);
        const leftY = cy + u * spread + hash * 2;
        const rightY = cy + u * spread * 1.05 - hash * 2;
        const waistY = cy + u * waistHalf;
        const xL = cx - halfL + Math.abs(u) * 8 + hash * 5;
        const xR = cx + halfL - Math.abs(u) * 8 - hash * 5;

        const tone = (s % 3 - 1) * 12;
        const r = Math.min(250, 232 + tone);
        const g = Math.min(238, 204 + Math.round(tone * 0.9));
        const b = Math.min(198, 134 + Math.round(tone * 0.7));

        ctx.strokeStyle = 'rgba(72, 52, 22, 0.28)';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(xL, leftY);
        ctx.quadraticCurveTo(cx, waistY, xR, rightY);
        ctx.stroke();

        ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.lineWidth = 2.9;
        ctx.beginPath();
        ctx.moveTo(xL, leftY);
        ctx.quadraticCurveTo(cx, waistY, xR, rightY);
        ctx.stroke();
      }

      // Single clean bamboo tie spanning the exact full waist thickness edge-to-edge
      const actualWaistHalf = 0.25 * spread + 0.5 * waistHalf + 0.25 * spread * 1.05 + 2.8;
      drawBambooTie(ctx, cx, cy, actualWaistHalf, true);
      ctx.restore();
    }

    function render(ts) {
      const t = ts * 0.001;
      const { ctx, w, h } = setupHiDPI(canvas, wrap);

      if (beat === 0) {
        if (!sun.active) {
          sun.tx = w * (0.5 + 0.3 * Math.sin(t * 0.9));
          sun.ty = h * (0.34 + 0.1 * Math.cos(t * 1.4));
        }
        sun.x += (sun.tx - sun.x) * 0.22;
        sun.y += (sun.ty - sun.y) * 0.22;

        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#E8E4D6'); bg.addColorStop(1, '#E3D5BA');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

        // Clean open sun-drying courtyard layout for the 5 sheaves
        const padX = Math.max(42, w * 0.11);
        const rackW = w - padX * 2;
        const sy = h * 0.22, sh = h * 0.64;
        const botY = sy + sh;

        clouds.forEach(cl => {
          cl.x += cl.speed;
          if (cl.x > 1.15) cl.x = -0.15;
          if (cl.x < -0.15) cl.x = 1.15;
          const cx = cl.x * w, cy = cl.y * h;
          if (sun.active && Math.hypot(sun.x - cx, sun.y - cy) < 82) {
            cl.x += (cx > sun.x ? 1 : -1) * 0.004;
          }
        });

        let driedCount = 0;
        const stepX = rackW / SLATS;
        const spread = Math.min(34, stepX * 0.36);

        for (let i = 0; i < SLATS; i++) {
          const cx = padX + stepX * (i + 0.5);
          const cy = sy + sh * 0.5;
          const dist = Math.hypot(sun.x - cx, (sun.y - cy) * 0.65);
          const rad = Math.max(92, stepX * 1.15);
          let shade = 1;
          clouds.forEach(cl => { if (Math.abs(cl.x * w - cx) < cl.w * 0.55) shade *= 0.45; });

          if (sun.active && dist < rad && dryness[i] < 1) {
            const warmth = (1 - dist / rad) * shade;
            dryness[i] = Math.min(1, dryness[i] + warmth * 0.017);
            if (Math.random() < warmth * 0.24 && wisps.length < 30) {
              wisps.push({ x: cx + (Math.random() - 0.5) * spread * 1.4, y: sy + Math.random() * sh * 0.65, vy: -0.6, life: 0.7 });
            }
            if (dryness[i] >= 1 && !slatDone[i]) {
              slatDone[i] = true;
              SoundEngine.playDryChime(i);
            }
          }
          if (slatDone[i]) driedCount++;

          // Draw authentic tied sheaf of thin giang lạt strips!
          drawVerticalLatBundle(ctx, cx, sy, botY, spread, dryness[i], slatDone[i], i);
        }

        metaEl.textContent = `${driedCount} / ${SLATS} Dried`;
        if (driedCount === SLATS && beat === 0) {
          setBeat(1);
        }

        // Wisps
        for (let i = wisps.length - 1; i >= 0; i--) {
          const wp = wisps[i];
          wp.y += wp.vy; wp.life -= 0.018;
          if (wp.life <= 0) { wisps.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(255, 252, 244, ${wp.life * 0.7})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(wp.x, wp.y); ctx.lineTo(wp.x + 3, wp.y - 12); ctx.stroke();
        }

        // Clouds
        clouds.forEach(cl => {
          const cx = cl.x * w, cy = cl.y * h;
          ctx.fillStyle = 'rgba(255, 252, 246, 0.74)';
          ctx.beginPath();
          ctx.arc(cx - 22, cy + 4, 17, 0, Math.PI * 2);
          ctx.arc(cx, cy - 4, 23, 0, Math.PI * 2);
          ctx.arc(cx + 24, cy + 4, 16, 0, Math.PI * 2);
          ctx.fill();
        });

        // Sun orb
        const cor = ctx.createRadialGradient(sun.x, sun.y, 10, sun.x, sun.y, 76);
        cor.addColorStop(0, 'rgba(255, 214, 102, 0.78)');
        cor.addColorStop(1, 'rgba(235, 166, 56, 0)');
        ctx.fillStyle = cor;
        ctx.beginPath(); ctx.arc(sun.x, sun.y, 76, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F2BE4A';
        ctx.beginPath(); ctx.arc(sun.x, sun.y, 18, 0, Math.PI * 2); ctx.fill();

      } else if (beat === 1) {
        // Beat 1: Pick stray fibers clean
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#EFE6D5'); bg.addColorStop(1, '#E2D4BA');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

        const padX = Math.max(36, w * 0.1);
        const bw = w - padX * 2;
        const cy = h * 0.5;

        // Realistic cinched-waist bundle of fine dried giang lạt strips
        drawHorizontalLatBundle(ctx, w * 0.5, cy, bw, 46, 1);

        // Highlighted stray splinters to flick away
        splinters.forEach(sp => {
          if (sp.removed && sp.fly < 1) sp.fly = Math.min(1, sp.fly + 0.08);
          if (sp.removed && sp.fly >= 1) return;
          const sx = sp.nx * w + sp.fly * 22;
          const sy = sp.ny * h - sp.fly * 46;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(sp.ang + sp.fly * 2);
          ctx.globalAlpha = 1 - sp.fly;

          // Breathing target ring
          const pulse = 0.65 + 0.35 * Math.sin(t * 4);
          ctx.strokeStyle = `rgba(165, 83, 54, ${0.55 * pulse})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();

          // Jagged loose fiber
          ctx.strokeStyle = '#7A5428';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-11, 2); ctx.lineTo(0, -4); ctx.lineTo(11, 3);
          ctx.stroke();
          ctx.restore();
        });
      } else {
        // Beat 2: Overnight Soak — User drags horizontal slider to glide the moon across the sky to Dawn!
        soakProgress += (targetSoak - soakProgress) * 0.16;
        const targetDrop = soakState === 'waiting' ? 0 : 1;
        bundleDrop += (targetDrop - bundleDrop) * 0.12;

        // Sky interpolation: warm dusk (0) -> deep highland indigo night (0.45) -> rosy golden dawn (1)
        const p = soakProgress;
        let skyTop, skyBot;
        if (p < 0.48) {
          const k = p / 0.48;
          skyTop = `rgb(${Math.round(196 - 174 * k)}, ${Math.round(142 - 108 * k)}, ${Math.round(112 - 54 * k)})`;
          skyBot = `rgb(${Math.round(228 - 190 * k)}, ${Math.round(186 - 134 * k)}, ${Math.round(144 - 68 * k)})`;
        } else {
          const k = (p - 0.48) / 0.52;
          skyTop = `rgb(${Math.round(22 + 196 * k)}, ${Math.round(34 + 190 * k)}, ${Math.round(58 + 162 * k)})`;
          skyBot = `rgb(${Math.round(38 + 210 * k)}, ${Math.round(52 + 184 * k)}, ${Math.round(76 + 128 * k)})`;
        }
        const waterY = h * 0.55;
        const sky = ctx.createLinearGradient(0, 0, 0, waterY);
        sky.addColorStop(0, skyTop); sky.addColorStop(1, skyBot);
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, waterY);

        // Twinkling stars across the highland night sky
        const nightAlpha = Math.max(0, Math.sin(p * Math.PI) * 1.25 - 0.12);
        if (nightAlpha > 0) {
          [[0.14, 0.18], [0.26, 0.11], [0.39, 0.22], [0.52, 0.12], [0.66, 0.20], [0.78, 0.13], [0.89, 0.24]].forEach(([sx, sy], i) => {
            const tw = 0.65 + 0.35 * Math.sin(t * 2.5 + i * 1.7);
            ctx.fillStyle = `rgba(255, 250, 230, ${nightAlpha * 0.85 * tw})`;
            ctx.beginPath(); ctx.arc(sx * w, sy * h, i % 2 === 0 ? 1.8 : 1.3, 0, Math.PI * 2); ctx.fill();
          });
        }

        // Crescent moon gliding smoothly along a full left-to-right arc as user drags slider!
        const mx = w * (0.10 + p * 0.80);
        const my = h * (0.43 - Math.sin(p * Math.PI) * 0.29);
        const moonAlpha = Math.max(0, Math.min(1, (1 - Math.max(0, (p - 0.82) / 0.18))));
        if (moonAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = moonAlpha;
          // Soft moon glow
          const mHalo = ctx.createRadialGradient(mx, my, 8, mx, my, 46);
          mHalo.addColorStop(0, 'rgba(255, 246, 206, 0.45)');
          mHalo.addColorStop(1, 'rgba(255, 246, 206, 0)');
          ctx.fillStyle = mHalo;
          ctx.beginPath(); ctx.arc(mx, my, 46, 0, Math.PI * 2); ctx.fill();

          // Crisp glowing crescent moon
          ctx.fillStyle = '#FFF6D4';
          ctx.beginPath(); ctx.arc(mx, my, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = skyTop;
          ctx.beginPath(); ctx.arc(mx + 6.5, my - 3.5, 14, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        // Rising golden morning sun peeking over the horizon near Dawn (p > 0.78)
        if (p > 0.76) {
          const dawnK = Math.min(1, (p - 0.76) / 0.24);
          const sunX = w * 0.84;
          const sunY = waterY + 14 - dawnK * 46;
          const sHalo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 72);
          sHalo.addColorStop(0, `rgba(255, 224, 134, ${0.75 * dawnK})`);
          sHalo.addColorStop(1, 'rgba(255, 224, 134, 0)');
          ctx.fillStyle = sHalo;
          ctx.beginPath(); ctx.arc(sunX, sunY, 72, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(250, 208, 102, ${dawnK})`;
          ctx.beginPath(); ctx.arc(sunX, sunY, 17, 0, Math.PI * 2); ctx.fill();
        }

        // Carved stone water basin
        const waterG = ctx.createLinearGradient(0, waterY, 0, h);
        const wTopR = Math.round(44 + 54 * Math.max(0, (p - 0.5) * 2));
        const wTopG = Math.round(86 + 64 * Math.max(0, (p - 0.5) * 2));
        const wTopB = Math.round(104 + 62 * Math.max(0, (p - 0.5) * 2));
        waterG.addColorStop(0, `rgb(${wTopR}, ${wTopG}, ${wTopB})`);
        waterG.addColorStop(1, `rgb(${Math.max(20, wTopR - 26)}, ${Math.max(40, wTopG - 32)}, ${Math.max(50, wTopB - 34)})`);
        ctx.fillStyle = waterG;
        ctx.fillRect(0, waterY, w, h - waterY);

        // Shimmering moonlight reflection tracking the moon on the water surface!
        if (moonAlpha > 0.05 && nightAlpha > 0.05) {
          ctx.save();
          ctx.fillStyle = `rgba(255, 248, 214, ${moonAlpha * nightAlpha * 0.22})`;
          for (let rIdx = 0; rIdx < 4; rIdx++) {
            const ry = waterY + 14 + rIdx * 12;
            const rw = 26 - rIdx * 4 + Math.sin(t * 2.4 + rIdx) * 4;
            ctx.beginPath();
            ctx.ellipse(mx, ry, rw, 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Stone rim
        ctx.fillStyle = '#8C8172';
        ctx.fillRect(0, waterY - 8, w, 10);

        // Bundle position (lowers smoothly into water as a real multi-strand tied bó lạt)
        const by = h * 0.34 + bundleDrop * (h * 0.36);
        const bw = Math.min(360, w * 0.62);
        drawHorizontalLatBundle(ctx, w * 0.5, by, bw, 28, bundleDrop > 0.2 ? 0.9 : 1);

        // Gentle water ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 1.6; rp.alpha -= 0.012;
          if (rp.alpha <= 0) { ripples.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(230, 246, 250, ${rp.alpha})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(w * 0.5, waterY + 46, rp.r * 2.2, rp.r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
        }

        if (soakState === 'waiting') {
          ctx.fillStyle = '#FAF4E8';
          ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Click bundle to submerge—or drag the Dusk → Dawn slider below', w * 0.5, by - 44);
          ctx.textAlign = 'left';
        }
      }

      requestAnimationFrame(render);
    }

    reset();
    requestAnimationFrame(render);
  })();

  /* =====================================================================
     7. STAGE 03 — THE 45° DIAGONAL LOOM (Nong 1·2·3 + 4 Photo Motifs + Toolkit)
     ===================================================================== */
  (function initStageLoom() {
    const wrap = document.getElementById('cb-loom-wrap');
    const canvas = document.getElementById('cb-loom-canvas');
    const metaEl = document.getElementById('cb-loom-meta');
    const bannerEl = document.getElementById('cb-loom-banner');

    const tabGuided = document.getElementById('cb-tab-guided');
    const tabFree = document.getElementById('cb-tab-free');
    const guidedBox = document.getElementById('cb-guided-controls');
    const freeBox = document.getElementById('cb-free-controls');
    const motifPills = Array.from(document.querySelectorAll('#cb-motif-pills .cb-pill'));
    const rulePills = Array.from(document.querySelectorAll('#cb-rule-pills .cb-pill'));
    const symToggle = document.getElementById('cb-sym-toggle');
    const symLabel = document.getElementById('cb-sym-label');
    const invertBtn = document.getElementById('cb-loom-invert');
    const clearBtn = document.getElementById('cb-loom-clear');
    const mistBtn = document.getElementById('cb-tool-mist');
    const moistureFill = document.getElementById('cb-moisture-fill');
    const moisturePct = document.getElementById('cb-moisture-pct');
    const exportBtn = document.getElementById('cb-loom-export');
    const resetBtn = document.getElementById('cb-loom-reset');

    let mode = 'guided';
    let motifKey = 'hoaLe';
    let ruleBrush = 'flip'; // flip | nong1 | nong2 | nong3
    let symmetry = true;
    let board = createEmpty();
    let pulses = Array.from({ length: WEAVE_N }, () => new Float32Array(WEAVE_N));
    let hoverCell = null;
    let dragging = false;
    let dragVal = 1;
    let solved = false;
    let wave = -1;

    // Artisan toolkit states
    let moisture = 100;
    let mistParticles = [];

    function createEmpty() {
      // Default clean classic nong 2 V-chevron twill background
      return buildWeaveGrid((v, u) => twillH(v, u));
    }

    function updateMoistureUI() {
      const m = Math.round(moisture);
      moisturePct.textContent = `Moisture ${m}%`;
      moistureFill.style.width = `${m}%`;
      moistureFill.classList.toggle('is-low', m < 45);
    }

    function seedGuided(key) {
      const target = MOTIFS[key].grid;
      board = createEmpty();
      // Pre-weave outer V-chevron frame so the motif is immediately clear; leave focal center for the player!
      for (let v = 0; v < WEAVE_N; v++) {
        for (let u = 0; u < WEAVE_N; u++) {
          const { hx, hy } = cellScreenCoords(v, u);
          const inCenter = Math.max(Math.abs(hx), Math.abs(hy)) <= 5;
          board[v][u] = inCenter ? (twillH(v, u) ? 1 : 0) : target[v][u];
        }
      }
      solved = false;
      wave = -1;
      bannerEl.classList.remove('is-visible');
      updateMeta();
    }

    function updateMeta() {
      if (mode === 'guided') {
        const target = MOTIFS[motifKey].grid;
        let match = 0;
        let total = 0;
        for (let v = 0; v < WEAVE_N; v++) {
          for (let u = 0; u < WEAVE_N; u++) {
            if (!isVisibleCell(v, u)) continue;
            total++;
            if (board[v][u] === target[v][u]) match++;
          }
        }
        const pct = total ? Math.round((match / total) * 100) : 100;
        metaEl.textContent = `Matched: ${pct}%`;
        if (!solved && match === total) {
          solved = true;
          wave = 0;
          bannerEl.classList.add('is-visible');
          markStageComplete(3);
          MatState.updateCustom(board, true);
          SoundEngine.playSuccess();
        }
      } else {
        let overCount = 0;
        let total = 0;
        for (let v = 0; v < WEAVE_N; v++) {
          for (let u = 0; u < WEAVE_N; u++) {
            if (!isVisibleCell(v, u)) continue;
            total++;
            overCount += board[v][u];
          }
        }
        metaEl.textContent = `↗ Over: ${overCount} / ${total}`;
      }
    }

    function computeRuleValue(v, u, fallbackVal) {
      if (mode === 'guided' || ruleBrush === 'flip') return fallbackVal;
      if (ruleBrush === 'nong1') return (u + v) % 2 === 0 ? 1 : 0;
      if (ruleBrush === 'nong2') return twillH(v, u) ? 1 : 0;
      if (ruleBrush === 'nong3') return nong3H(v, u) ? 1 : 0;
      return fallbackVal;
    }

    function getSymmetricCoords(v, u) {
      const coords = [[v, u, false]];
      if (mode === 'free' && symmetry) {
        const mv = WEAVE_N - 1 - v;
        const mu = WEAVE_N - 1 - u;
        // Screen X & Y mirror in rotated 45° space: (u,v) <-> (mv,mu) / (v,u) / (mu,mv)
        coords.push([mu, mv, true], [u, v, true], [mv, mu, false]);
      }
      return coords;
    }

    function applyCell(v, u, baseVal) {
      const coords = getSymmetricCoords(v, u);
      let changed = false;
      coords.forEach(([vv, uu, flipPol]) => {
        if (vv < 0 || vv >= WEAVE_N || uu < 0 || uu >= WEAVE_N) return;
        const targetVal = ruleBrush === 'flip' && flipPol ? (1 - baseVal) : baseVal;
        const val = computeRuleValue(vv, uu, targetVal);
        if (board[vv][uu] !== val) {
          board[vv][uu] = val;
          pulses[vv][uu] = 0.65;
          changed = true;
        }
      });
      if (changed) {
        moisture = Math.max(25, moisture - 1.2);
        updateMoistureUI();
        SoundEngine.playClack(baseVal === 1, v, u);
        MatState.updateCustom(board, true);
        if (mode === 'free') markStageComplete(3);
        updateMeta();
      }
    }

    function getCell(e) {
      const rect = wrap.getBoundingClientRect();
      const pad = 12;
      const boardPx = Math.min(rect.width, rect.height) - pad * 2;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const dx = e.clientX - rect.left - cx;
      const dy = e.clientY - rect.top - cy;
      if (Math.abs(dx) > boardPx / 2 || Math.abs(dy) > boardPx / 2) return null;

      // Inverse of ctx.rotate(-45°): rx = (dx - dy)*√2/2, ry = (dx + dy)*√2/2
      const rx = (dx - dy) * SQRT1_2;
      const ry = (dx + dy) * SQRT1_2;
      const s = boardPx / VISIBLE_STRIP_SPAN;
      const u = Math.floor(rx / s + WEAVE_N / 2);
      const v = Math.floor(ry / s + WEAVE_N / 2);
      if (v >= 0 && v < WEAVE_N && u >= 0 && u < WEAVE_N && isVisibleCell(v, u)) {
        return { v, u };
      }
      return null;
    }

    wrap.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || e.target.closest('a')) return;
      SoundEngine.unlock();
      const cell = getCell(e);
      if (!cell) return;
      dragging = true;
      dragVal = board[cell.v][cell.u] === 1 ? 0 : 1;
      applyCell(cell.v, cell.u, dragVal);
      wrap.setPointerCapture(e.pointerId);
    });

    wrap.addEventListener('pointermove', e => {
      const cell = getCell(e);
      hoverCell = cell;
      if (dragging && cell) applyCell(cell.v, cell.u, dragVal);
    });

    wrap.addEventListener('pointerup', () => { dragging = false; });
    wrap.addEventListener('pointercancel', () => { dragging = false; });
    wrap.addEventListener('pointerleave', () => { dragging = false; hoverCell = null; });

    // Mode Switching
    function setMode(next) {
      mode = next;
      SoundEngine.playSoftClick();
      tabGuided.setAttribute('aria-selected', String(mode === 'guided'));
      tabFree.setAttribute('aria-selected', String(mode === 'free'));
      guidedBox.classList.toggle('cb-hidden', mode !== 'guided');
      freeBox.classList.toggle('cb-hidden', mode !== 'free');
      bannerEl.classList.remove('is-visible');
      if (mode === 'guided') {
        seedGuided(motifKey);
      } else {
        if (!MatState.hasCustomEdits) {
          board = createEmpty();
        }
        MatState.updateCustom(board, true);
        updateMeta();
      }
    }

    tabGuided.addEventListener('click', () => setMode('guided'));
    tabFree.addEventListener('click', () => setMode('free'));

    motifPills.forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playSoftClick();
        motifKey = btn.dataset.motif;
        motifPills.forEach(p => p.setAttribute('aria-pressed', String(p === btn)));
        seedGuided(motifKey);
      });
    });

    rulePills.forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playSoftClick();
        ruleBrush = btn.dataset.rule;
        rulePills.forEach(p => p.setAttribute('aria-pressed', String(p === btn)));
      });
    });

    symToggle.addEventListener('click', () => {
      SoundEngine.playSoftClick();
      symmetry = !symmetry;
      symToggle.setAttribute('aria-pressed', String(symmetry));
      symToggle.classList.toggle('is-active', symmetry);
      symLabel.textContent = symmetry ? '4-Way Symmetry: On' : '4-Way Symmetry: Off';
    });

    invertBtn.addEventListener('click', () => {
      SoundEngine.playSoftClick();
      for (let r = 0; r < WEAVE_N; r++) {
        for (let c = 0; c < WEAVE_N; c++) {
          board[r][c] = board[r][c] === 1 ? 0 : 1;
          pulses[r][c] = 0.3;
        }
      }
      MatState.updateCustom(board, true);
      updateMeta();
    });

    clearBtn.addEventListener('click', () => {
      SoundEngine.playSoftClick();
      board = createEmpty();
      MatState.updateCustom(board, true);
      updateMeta();
    });

    // Water Mist Bottle
    mistBtn.addEventListener('click', () => {
      SoundEngine.unlock();
      SoundEngine.playSprayMist();
      moisture = 100;
      updateMoistureUI();
      for (let i = 0; i < 28; i++) {
        mistParticles.push({
          nx: 0.1 + Math.random() * 0.8,
          ny: 0.1 + Math.random() * 0.8,
          r: 2 + Math.random() * 5,
          life: 1
        });
      }
    });

    resetBtn.addEventListener('click', () => {
      SoundEngine.playSoftClick();
      moisture = 100;
      updateMoistureUI();
      if (mode === 'guided') seedGuided(motifKey);
      else { board = createEmpty(); MatState.updateCustom(board, true); updateMeta(); }
    });

    // High-res PNG Postcard Export
    exportBtn.addEventListener('click', () => {
      SoundEngine.playSoftClick();
      const out = document.createElement('canvas');
      out.width = 900; out.height = 1050;
      const octx = out.getContext('2d');
      octx.fillStyle = '#F5EFE4';
      octx.fillRect(0, 0, out.width, out.height);

      const matX = 90, matY = 82, matS = 720;
      octx.fillStyle = '#5B4326';
      octx.fillRect(matX - 16, matY - 16, matS + 32, matS + 32);

      renderTrue45Weave(octx, matX, matY, matS, matS, board, {
        contrast: 0.85,
        tightness: 0.92
      });

      octx.fillStyle = '#231C14';
      octx.font = '600 42px Georgia, serif';
      octx.textAlign = 'center';
      octx.fillText('SLAN TJẸM BJOÓC', out.width / 2, 900);

      octx.fillStyle = '#5A4D3D';
      octx.font = 'italic 24px Georgia, serif';
      const sub = mode === 'guided'
        ? `${MOTIFS[motifKey].name} · 45° Diagonal Cao Bằng Weave`
        : 'Custom 45° Diagonal Weave · Cao Bằng, Vietnam';
      octx.fillText(sub, out.width / 2, 945);

      const a = document.createElement('a');
      a.download = 'cao-bang-slan-tjem-bjooc-45deg.png';
      a.href = out.toDataURL('image/png');
      a.click();
    });

    function render(ts) {
      const t = ts * 0.001;
      const { ctx, w, h } = setupHiDPI(canvas, wrap);

      // Woven frame border
      ctx.fillStyle = '#594025';
      ctx.fillRect(0, 0, w, h);

      const pad = 12;
      const boardS = Math.min(w, h) - pad * 2;
      const ox = (w - boardS) / 2;
      const oy = (h - boardS) / 2;
      const s = boardS / VISIBLE_STRIP_SPAN;
      const base = -(WEAVE_N / 2) * s;
      const target = MOTIFS[motifKey].grid;
      const drynessFactor = Math.max(0, (100 - moisture) / 100);

      for (let v = 0; v < WEAVE_N; v++) {
        for (let u = 0; u < WEAVE_N; u++) {
          if (pulses[v][u] > 0) pulses[v][u] = Math.max(0, pulses[v][u] - 0.035);
        }
      }

      ctx.save();

      // Render true 45° interlocking rectangular V-chevron bamboo weave!
      renderTrue45Weave(ctx, ox, oy, boardS, boardS, board, {
        contrast: 0.78,
        tightness: MatState.seamTightness,
        dryness: drynessFactor,
        pulses,
        wave
      });

      // Draw rotated 45° guided targets & hover outline inside clipped mat
      ctx.save();
      ctx.beginPath(); ctx.rect(ox, oy, boardS, boardS); ctx.clip();
      ctx.translate(ox + boardS / 2, oy + boardS / 2);
      ctx.rotate(-Math.PI / 4);

      if (mode === 'guided' && !solved) {
        for (let v = 0; v < WEAVE_N; v++) {
          for (let u = 0; u < WEAVE_N; u++) {
            if (!isVisibleCell(v, u) || board[v][u] === target[v][u]) continue;
            const needPos = target[v][u] === 1;
            const breath = 0.65 + 0.35 * Math.sin(t * 3.4 + (v + u) * 0.3);
            const rad = s * 0.24;
            const cxC = base + (u + 0.5) * s;
            const cyC = base + (v + 0.5) * s;
            ctx.fillStyle = needPos
              ? `rgba(255, 248, 224, ${0.92 * breath})`
              : `rgba(35, 60, 75, ${0.86 * breath})`;
            ctx.strokeStyle = needPos ? 'rgba(54, 41, 25, 0.6)' : 'rgba(255, 248, 224, 0.78)';
            ctx.lineWidth = 1.2;
            ctx.fillRect(cxC - rad, cyC - rad, rad * 2, rad * 2);
            ctx.strokeRect(cxC - rad, cyC - rad, rad * 2, rad * 2);
          }
        }
      }

      // Hover indicator (in exact rotated 45° crossing geometry!)
      if (hoverCell) {
        const cells = getSymmetricCoords(hoverCell.v, hoverCell.u);
        ctx.strokeStyle = 'rgba(255, 252, 240, 0.9)';
        ctx.lineWidth = 1.9;
        cells.forEach(([vv, uu]) => {
          if (vv >= 0 && vv < WEAVE_N && uu >= 0 && uu < WEAVE_N) {
            ctx.strokeRect(base + uu * s + 1.5, base + vv * s + 1.5, s - 3, s - 3);
          }
        });
      }
      ctx.restore();

      if (wave >= 0) {
        wave += 0.45;
        if (wave > WEAVE_N * 2 + 4) wave = -1;
      }

      // Symmetry center crosshair in Free mode
      if (mode === 'free' && symmetry) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 248, 226, 0.44)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ox + boardS / 2, oy); ctx.lineTo(ox + boardS / 2, oy + boardS);
        ctx.moveTo(ox, oy + boardS / 2); ctx.lineTo(ox + boardS, oy + boardS / 2);
        ctx.stroke();
        ctx.restore();
      }

      // Water mist droplet particles
      for (let i = mistParticles.length - 1; i >= 0; i--) {
        const mp = mistParticles[i];
        mp.life -= 0.025;
        if (mp.life <= 0) { mistParticles.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(216, 244, 255, ${mp.life * 0.72})`;
        ctx.beginPath();
        ctx.arc(ox + mp.nx * boardS, oy + mp.ny * boardS, mp.r * (1.2 - mp.life * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      requestAnimationFrame(render);
    }

    seedGuided(motifKey);
    updateMoistureUI();
    requestAnimationFrame(render);
  })();

  /* =====================================================================
     8. STAGE 04 — FIND THE HIDDEN PATTERN (Directional Light Relief Reveal)
     ===================================================================== */
  (function initStageSheen() {
    const wrap = document.getElementById('cb-sheen-wrap');
    const canvas = document.getElementById('cb-sheen-canvas');
    const angleSlider = document.getElementById('cb-angle-slider');
    const angleEl = document.getElementById('cb-sheen-angle');
    const reliefBadge = document.getElementById('cb-relief-badge');
    const patternBtns = Array.from(document.querySelectorAll('#cb-sheen-patterns .cb-pill'));
    const roomBtns = Array.from(document.querySelectorAll('#cb-sheen-rooms .cb-pill'));

    let activePattern = 'hoaLe';
    let activeRoom = 'ceramicTile';
    let viewAngle = 90; // 0..180 deg; sweet spots near 38..52 and 128..142!
    let targetAngle = 90;
    let lightX = 0.5, lightY = 0.35;
    let interacted = false;

    const ROOMS = {
      ceramicTile: {
        bgTop: '#E5E9ED',
        bgBot: '#CFD6DD',
        lineColor: 'rgba(116, 128, 140, 0.38)',
        trim: '#6D5430',
        beam: 'rgba(255, 250, 232, 0.28)'
      },
      woodBed: {
        bgTop: '#6A3F24',
        bgBot: '#462614',
        lineColor: 'rgba(28, 12, 4, 0.28)',
        trim: '#52341C',
        beam: 'rgba(255, 224, 166, 0.24)'
      },
      stiltHouse: {
        bgTop: '#3A2A1D',
        bgBot: '#24180F',
        lineColor: 'rgba(15, 9, 4, 0.34)',
        trim: '#2D2014',
        beam: 'rgba(255, 222, 158, 0.22)'
      }
    };

    function getActiveGrid() {
      if (activePattern === 'custom') return MatState.customGrid;
      return MOTIFS[activePattern].grid;
    }

    MatState.onChange(() => {
      if (MatState.hasCustomEdits) {
        activePattern = 'custom';
        patternBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pattern === 'custom')));
      }
    });

    patternBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.unlock();
        SoundEngine.playSoftClick();
        activePattern = btn.dataset.pattern;
        patternBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    roomBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.unlock();
        SoundEngine.playSoftClick();
        activeRoom = btn.dataset.room;
        roomBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    angleSlider.addEventListener('input', () => {
      interacted = true;
      targetAngle = Number(angleSlider.value);
      lightX = targetAngle / 180;
    });

    function handlePointer(e) {
      const rect = wrap.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      interacted = true;
      lightX = nx;
      lightY = ny;
      targetAngle = Math.round(nx * 180);
      angleSlider.value = String(targetAngle);
    }

    wrap.addEventListener('pointerdown', e => { SoundEngine.unlock(); handlePointer(e); });
    wrap.addEventListener('pointermove', handlePointer);

    function render(ts) {
      const t = ts * 0.001;
      const { ctx, w, h } = setupHiDPI(canvas, wrap);
      const room = ROOMS[activeRoom];

      // Gentle idle scan from flat 90° toward 45° sweet spot so first glance reveals the magic
      if (!interacted) {
        targetAngle = 90 + Math.sin(t * 0.75) * 48;
        lightX = targetAngle / 180;
        lightY = 0.32 + Math.cos(t * 0.75) * 0.1;
        angleSlider.value = String(Math.round(targetAngle));
      }
      viewAngle += (targetAngle - viewAngle) * 0.16;

      // Anisotropic relief curve: sin(2 * angle) peaks sharply at 45° and 135°, drops near 0°, 90°, 180°!
      const rad = (viewAngle * Math.PI) / 180;
      const signedRelief = Math.sin(2 * rad); // -1..+1
      const reliefStrength = Math.abs(signedRelief);

      angleEl.textContent = `${Math.round(viewAngle)}°`;
      if (reliefStrength > 0.82) {
        reliefBadge.textContent = 'Relief: Peak Reveal!';
        reliefBadge.classList.add('is-peak');
        if (interacted) markStageComplete(4);
      } else if (reliefStrength > 0.42) {
        reliefBadge.textContent = 'Relief: Emerging';
        reliefBadge.classList.remove('is-peak');
      } else {
        reliefBadge.textContent = 'Relief: Subtle (Flat)';
        reliefBadge.classList.remove('is-peak');
      }

      // 1. Background setting
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, room.bgTop); bg.addColorStop(1, room.bgBot);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = room.lineColor;
      ctx.lineWidth = 1.5;
      if (activeRoom === 'ceramicTile') {
        for (let x = 0; x < w; x += 110) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 110) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      } else if (activeRoom === 'woodBed') {
        // Wooden bed headboard & rails
        ctx.fillStyle = '#4B2814';
        ctx.fillRect(0, 0, w, 24);
        ctx.fillRect(0, h - 22, w, 22);
        for (let y = 44; y < h - 22; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      } else {
        for (let y = 26; y < h; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      }

      // 2. Woven 45° mat
      const matS = Math.min(w * 0.66, h * 0.8);
      const mx = (w - matS) / 2;
      const my = (h - matS) / 2;
      const cs = matS / WEAVE_N;
      const lx = lightX * w;
      const ly = lightY * h;

      ctx.save();
      ctx.shadowColor = 'rgba(20, 14, 8, 0.34)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = (0.5 - lightX) * 22;
      ctx.shadowOffsetY = 9;
      ctx.fillStyle = room.trim;
      ctx.beginPath();
      ctx.roundRect(mx - 8, my - 8, matS + 16, matS + 16, 4);
      ctx.fill();
      ctx.restore();

      const grid = getActiveGrid();
      renderTrue45Weave(ctx, mx, my, matS, matS, grid, {
        tightness: 0.92,
        lightPos: { lx, ly, w, h },
        signedRelief
      });

      // 3. Soft directional sunlight beam
      const beam = ctx.createRadialGradient(lx, ly, 8, lx, ly, Math.max(w, h) * 0.52);
      beam.addColorStop(0, room.beam);
      beam.addColorStop(1, 'rgba(255, 240, 200, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, w, h);

      // Minimal light indicator
      ctx.strokeStyle = 'rgba(255, 246, 214, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(lx, ly, 9, 0, Math.PI * 2); ctx.stroke();

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  })();

  /* =====================================================================
     10. CLOSING READER POLL (Persisted in localStorage)
     ===================================================================== */
  (function initPoll() {
    const KEY = 'cb_mat_poll_v2';
    const section = document.getElementById('cb-poll');
    const list = document.getElementById('cb-poll-list');
    const sub = document.getElementById('cb-poll-sub');

    const OPTIONS = [
      { id: 'hoaLe', label: 'Hoa Lê — Eight-pointed pear blossom framed in ribs', base: 44 },
      { id: 'hoaMan', label: 'Hoa Mận — Nested plum medallion with dotted border', base: 33 },
      { id: 'hoaCaChua', label: 'Hoa Cà Chua — Four-window geometric floral grid', base: 25 },
      { id: 'banCo', label: 'Bàn Cờ — Timeless alternating twill squares', base: 21 }
    ];

    let chosen = null;
    try { chosen = localStorage.getItem(KEY); } catch (_) {}

    function renderPoll() {
      const total = OPTIONS.reduce((s, o) => s + o.base + (chosen === o.id ? 1 : 0), 0);
      section.classList.toggle('has-voted', Boolean(chosen));
      sub.textContent = chosen
        ? `${total} readers chose their favorite Cao Bằng weave.`
        : 'Vote to see which traditional 45° weave readers favor.';

      list.innerHTML = '';
      OPTIONS.forEach(opt => {
        const votes = opt.base + (chosen === opt.id ? 1 : 0);
        const pct = Math.round((votes / total) * 100);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cb-poll-option' + (chosen === opt.id ? ' is-chosen' : '');
        btn.innerHTML = `
          <span class="cb-poll-bar" style="width:${chosen ? pct : 0}%"></span>
          <span class="cb-poll-label">${opt.label}</span>
          <span class="cb-poll-pct">${pct}%</span>
        `;
        btn.addEventListener('click', () => {
          SoundEngine.unlock();
          SoundEngine.playSoftClick();
          chosen = opt.id;
          try { localStorage.setItem(KEY, chosen); } catch (_) {}
          renderPoll();
        });
        list.appendChild(btn);
      });
    }

    renderPoll();
  })();
})();

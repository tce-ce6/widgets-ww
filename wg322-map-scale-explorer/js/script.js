/* wg322 — Map Scale Explorer */
(function () {
  'use strict';

  const DATA = window.WG322_DATA;
  const { ORDER, SCALES, POOL, START_IDX, GK, GJ, LEVEL_COLORS, CASES } = DATA;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
  const fmt = (n, d) => Number(n).toLocaleString('en-US', {
    maximumFractionDigits: d == null ? 6 : d
  });
  const num = s => {
    if (s == null) return NaN;
    const t = String(s).replace(/,/g, '').trim();
    return t === '' ? NaN : Number(t);
  };
  const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const prefersReduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fmtDist(m) {
    if (m >= 1000 && Math.abs(m / 1000 - Math.round(m / 1000)) < 1e-9) {
      return fmt(m / 1000) + ' km';
    }
    return fmt(m) + ' m';
  }

  /* ============================================================
     Stage Scaling (1920x1080 fit into any viewport)
     ============================================================ */
  const stageRoot = $('#stage-root');
  let stageScale = 1;

  function updateStageScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    stageScale = Math.min(vw / 1920, vh / 1080);
    stageRoot.style.transform = 'scale(' + stageScale + ')';
  }

  updateStageScale();
  window.addEventListener('resize', () => {
    updateStageScale();
    if (state.view === 'case' && state.caseIdx != null) {
      mountMapStage();
    }
  });

  /* ============================================================
     Audio SFX (Web Audio API, silent safe fallback)
     ============================================================ */
  let audioCtx = null;

  function getAudioCtx() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, dur, type, gainVal, delay) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal || 0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    } catch (e) {}
  }

  function playTapSfx() {
    playTone(520, 0.055, 'triangle', 0.06, 0);
  }

  function playCorrectSfx() {
    playTone(523.25, 0.16, 'triangle', 0.13, 0);
    playTone(659.25, 0.16, 'triangle', 0.13, 0.09);
    playTone(783.99, 0.28, 'triangle', 0.14, 0.18);
  }

  function playWrongSfx() {
    playTone(230, 0.18, 'sawtooth', 0.08, 0);
    playTone(185, 0.24, 'sawtooth', 0.08, 0.12);
  }

  /* ============================================================
     Lottie Confetti (bundled anim-data.js, zero fetch)
     ============================================================ */
  const animRefs = {};

  function playConfetti(containerId) {
    if (prefersReduced()) return;
    if (!window.lottie || !window.WG322_ANIMS || !window.WG322_ANIMS.confetti) return;
    const container = document.getElementById(containerId);
    if (!container) return;
    if (animRefs[containerId]) {
      try { animRefs[containerId].destroy(); } catch (e) {}
      animRefs[containerId] = null;
    }
    container.innerHTML = '';
    try {
      const anim = window.lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: false,
        autoplay: true,
        animationData: JSON.parse(JSON.stringify(window.WG322_ANIMS.confetti))
      });
      animRefs[containerId] = anim;
      anim.addEventListener('complete', () => {
        if (animRefs[containerId] === anim) {
          anim.destroy();
          animRefs[containerId] = null;
          container.innerHTML = '';
        }
      });
    } catch (e) {}
  }

  /* ============================================================
     State
     ============================================================ */
  function newGuided(sc, first) {
    if (first) return { k: 2, j: 5, va: '', vb: '', ra: null, rb: null };
    const k = pick(GK);
    let j;
    do { j = pick(GJ[sc]); } while (j === k);
    return { k, j, va: '', vb: '', ra: null, rb: null };
  }

  function makeScaleState(sc) {
    return {
      i: START_IDX[sc],
      stage: 'a',
      g: newGuided(sc, true),
      f: { a: '', b: '', sel: 'a', res: null }
    };
  }

  const state = {
    view: 'home', // 'home' | 'understand' | 'picker' | 'case'
    scale: 'statement',
    showAns: false,
    uFbDismissed: false,
    cFbDismissed: false,
    und: {
      statement: makeScaleState('statement'),
      graphical: makeScaleState('graphical'),
      rf: makeScaleState('rf')
    },
    caseIdx: null,
    done: {},
    last: {},
    ruler: { on: false, x: 0.4, y: null, a: 0 },
    rcm: 12,
    pxcm: 36
  };

  const rateOf = (sc, r) => sc === 'statement' ? r : sc === 'graphical' ? r * 1000 : r / 100;

  /* ============================================================
     Scale Bar & Map Figure SVG Generators (exact mm coordinates)
     ============================================================ */
  function barSVG(o) {
    const n = o.blocks;
    const bp = o.bp || 84;
    const h = o.barH || 24;
    const x0 = 26;
    const w = x0 + n * bp + 56;
    const km = o.rate >= 1000 && o.rate % 1000 === 0;
    const lab = k => fmt(km ? k * o.rate / 1000 : k * o.rate);
    const fs = o.fs || 22;
    const svgH = o.all ? 76 : 92;

    let s = '<svg class="bar-svg" viewBox="0 0 ' + w + ' ' + svgH + '" width="' + w + '" height="' + svgH + '" role="img" aria-label="Scale bar">';
    for (let i = 0; i < n; i++) {
      s += '<rect x="' + (x0 + i * bp) + '" y="14" width="' + bp + '" height="' + h + '" fill="' + (i % 2 ? '#FFFFFF' : '#132E52') + '" stroke="#132E52" stroke-width="2"/>';
    }
    if (o.hi > 0) {
      s += '<rect x="' + x0 + '" y="8" width="' + (Math.min(o.hi, n) * bp) + '" height="' + (h + 12) + '" rx="3" fill="' + o.accent + '" opacity="0.32"/>';
    }
    for (let i = 0; i <= n; i++) {
      s += '<line x1="' + (x0 + i * bp) + '" y1="14" x2="' + (x0 + i * bp) + '" y2="' + (14 + h + 11) + '" stroke="#132E52" stroke-width="2.5"/>';
      if (o.all || i <= 1) {
        s += '<text x="' + (x0 + i * bp) + '" y="' + (14 + h + 32) + '" font-size="' + fs + '" font-weight="600" text-anchor="middle" fill="#042346">' + lab(i) + '</text>';
      }
    }
    s += '<text x="' + (x0 + n * bp + 10) + '" y="' + (14 + h - 3) + '" font-size="' + fs + '" font-weight="600" fill="#042346">' + (km ? 'km' : 'm') + '</text>';
    if (!o.all) {
      s += '<text x="' + (x0 + bp / 2) + '" y="' + (svgH - 4) + '" font-size="18" text-anchor="middle" fill="#465b70">1 block</text>';
    }
    return s + '</svg>';
  }

  function threeWaysHTML(rate) {
    return '<span class="way-title">Same scale, three ways:</span>' +
      '<span class="way-chip" style="--c:#EB551E">1 cm = ' + fmtDist(rate) + '</span>' +
      '<span class="way-chip" style="--c:#005494">' + barSVG({ blocks: 3, rate, all: true, bp: 46, barH: 14, fs: 15 }) + '</span>' +
      '<span class="way-chip" style="--c:#930070">1 : ' + fmt(rate * 100) + '</span>';
  }

  function figWrap(W, H, px, inner, cap, label) {
    return '<figure class="figbox"><svg class="mapsvg" width="' + (W * px) + '" height="' + (H * px) + '" viewBox="0 0 ' + (W * 10) + ' ' + (H * 10) + '" role="img" aria-label="' + esc(label) + '">' +
      '<rect x=".5" y=".5" width="' + (W * 10 - 1) + '" height="' + (H * 10 - 1) + '" fill="#FFFDF6" stroke="#6f8599" stroke-width="1"/>' + inner + '</svg>' +
      (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>';
  }

  const pt = (x, y, l, dx, dy, anc) =>
    '<circle cx="' + x + '" cy="' + y + '" r="1.6" fill="#042346"/><text x="' + (x + dx) + '" y="' + (y + dy) + '" font-size="5.5" font-weight="700" fill="#042346" text-anchor="' + (anc || 'start') + '">' + l + '</text>';
  const txt = (x, y, t, fs, fill, anc, w) =>
    '<text x="' + x + '" y="' + y + '" font-size="' + fs + '" fill="' + (fill || '#042346') + '"' + (w ? ' font-weight="700"' : '') + ' text-anchor="' + (anc || 'start') + '">' + t + '</text>';
  const river = d => '<path d="' + d + '" fill="none" stroke="#a9d8ee" stroke-width="6" stroke-linecap="round"/>';
  const hill = (x, y, rx, ry) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#e0efdb"/>';
  const tree = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="#b5d6b0"/>';
  const lake = (x, y, rx, ry) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#bfe2f3"/>';
  const road = pts => '<polyline points="' + pts + '" fill="none" stroke="#8c7a5b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><polyline points="' + pts + '" fill="none" stroke="#f1dfb6" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>';

  function mmBar(x, y, seg, n, labels, unit, fs) {
    let s = '';
    for (let i = 0; i < n; i++) {
      s += '<rect x="' + (x + i * seg) + '" y="' + y + '" width="' + seg + '" height="3" fill="' + (i % 2 ? '#FFFFFF' : '#132E52') + '" stroke="#132E52" stroke-width=".4"/>';
    }
    labels.forEach((l, i) => {
      s += txt(x + i * seg, y + 8, l, fs, '#042346', 'middle');
    });
    return s + txt(x + n * seg + 2, y + 3, unit, fs, '#465b70');
  }

  function photoInner() {
    return hill(25, 8, 16, 6) + tree(8, 30) + tree(30, 52) + tree(95, 50) +
      pt(15, 48, 'A', 3, -3) + pt(47, 24, 'B', 3, -3) +
      txt(60, 17, '1 cm = 10 km', 3.4, '#042346', 'start', 1) +
      mmBar(58, 34, 10, 3, ['0', '10', '20', '30'], 'km', 3.2);
  }

  const FIGS = {
    trail(px) {
      const inner = hill(30, 16, 22, 9) + hill(62, 10, 16, 6) +
        river('M0 92 C30 80 60 98 100 86 S150 78 160 84') +
        tree(10, 50) + tree(16, 40) + tree(45, 55) + tree(120, 60) + tree(135, 70) +
        txt(8, 9, 'Silver Park', 5, '#4f7a4f') +
        pt(25, 70, 'A (gate)', 3, 8) + pt(85, 25, 'B (waterfall)', 4, 2) +
        mmBar(100, 44, 10, 3, ['0', '2', '4', '6'], 'km', 4);
      return figWrap(16, 10, px, inner, '', 'Map of a park with a gate A, a waterfall B and a scale bar');
    },
    mistake(px) {
      const inner = hill(110, 14, 20, 8) + hill(20, 12, 14, 6) +
        tree(60, 15) + tree(70, 68) + tree(120, 60) +
        pt(25, 45, 'P', 3, -3) + pt(85, 45, 'Q', 3, -3) +
        txt(25, 56, 'Town P', 4, '#57677a', 'middle') + txt(85, 56, 'Town Q', 4, '#57677a', 'middle') +
        txt(8, 74, 'Scale: 1 cm = 5 km', 5.5, '#042346', 'start', 1);
      return figWrap(14, 8, px, inner, '', 'Map with Town P, Town Q and the scale 1 cm = 5 km');
    },
    missing(px) {
      const inner = river('M0 55 C30 45 50 65 90 55 S140 50 160 60') +
        lake(130, 78, 12, 7) + hill(30, 15, 20, 7) + tree(95, 30) + tree(40, 40) +
        pt(15, 85, 'School', 0, -4, 'middle') + pt(75, 85, 'Hospital', 0, -4, 'middle') + pt(123, 21, 'Market', 0, -4, 'middle') +
        txt(8, 12, 'Town map (no scale printed)', 4.5, '#57677a');
      return figWrap(16, 10, px, inner, '', 'Town map with a school, a hospital and a market');
    },
    plan(px) {
      const inner = txt(8, 10, 'Plan of the living room', 5.5, '#042346', 'start', 1) +
        txt(152, 10, 'Scale: 1 cm = 50 cm', 5.5, '#042346', 'end', 1) +
        '<rect x="20" y="16" width="120" height="80" fill="#FFFFFF" stroke="#042346" stroke-width="2"/>' +
        '<rect x="70" y="94.5" width="20" height="3" fill="#FFFDF6"/>' +
        txt(80, 52, 'Living room', 6, '#57677a', 'middle') + txt(80, 62, '6 m × 4 m', 5.5, '#57677a', 'middle');
      return figWrap(16, 10, px, inner, '', 'Plan of a living room, 6 m by 4 m, drawn at scale 1 cm to 50 cm');
    },
    footpath(px) {
      const inner = hill(135, 70, 20, 8) + tree(110, 35) + tree(125, 55) + tree(35, 25) + tree(48, 18) +
        road('20,90 80,90 80,10') +
        pt(20, 90, 'A', -3, -3, 'end') + pt(80, 90, 'C', 3, -3) + pt(80, 10, 'B', 4, 3) +
        '<line x1="20" y1="90" x2="80" y2="10" stroke="#7a5b00" stroke-width="1.4" stroke-dasharray="4 3" stroke-linecap="round"/>' +
        txt(30, 40, 'Footpath', 4, '#7a5b00', 'end') + txt(50, 98, 'Road', 4, '#57677a', 'middle') +
        txt(155, 96, 'Scale: 1 cm = 500 m', 5.5, '#042346', 'end', 1);
      return figWrap(16, 10, px, inner, '', 'Map with a road from A to C to B and a straight footpath from A to B');
    },
    photo(px) {
      const a = figWrap(10, 6, px, photoInner(), 'Original', 'Original map with towns A and B and two printed scales');
      const b = figWrap(15, 9, px, '<g transform="scale(1.5)">' + photoInner() + '</g>', 'Enlarged copy (150%)', 'Enlarged photocopy of the same map');
      return a + b;
    },
    fit(px) {
      const inner = txt(80, 50, 'Your sheet', 7, '#8ea4b8', 'middle', 1) +
        txt(80, 62, '16 cm wide, 10 cm tall', 5, '#8ea4b8', 'middle');
      return figWrap(16, 10, px, inner, '', 'A blank sheet of paper, 16 cm by 10 cm');
    },
    tworoads(px) {
      const x = hill(70, 10, 14, 5) + tree(20, 20) + tree(70, 50) + road('15,48 63,12') +
        pt(15, 48, 'A', 3, -3) + pt(63, 12, 'B', 3, 7) +
        txt(5, 8, 'Map X', 5, '#042346', 'start', 1) + txt(5, 56, 'Scale: 1 cm = 2 km', 4, '#042346', 'start', 1);
      const y = hill(18, 48, 14, 5) + tree(70, 15) + tree(60, 50) + road('30,32 46,20') +
        pt(30, 32, 'A', -3, 3, 'end') + pt(46, 20, 'B', 3, -3) +
        txt(5, 8, 'Map Y', 5, '#042346', 'start', 1) + txt(5, 56, 'Scale not printed', 4, '#57677a');
      return figWrap(9, 6, px, x, '', 'Map X showing a straight road from A to B') +
        figWrap(9, 6, px, y, '', 'Map Y showing the same road');
    }
  };

  /* Mount Home demo bar SVG */
  $('#homeDemoBar').innerHTML = barSVG({ blocks: 3, rate: 500, all: true, bp: 84, barH: 25, fs: 24 });

  /* ============================================================
     Navigation & Screen Switching
     ============================================================ */
  function showView(view) {
    if (window.WG322_HELP) window.WG322_HELP.close();
    state.view = view;
    state.showAns = false;
    state.uFbDismissed = false;
    state.cFbDismissed = false;

    ['home', 'understand', 'picker', 'case'].forEach(id => {
      const el = $('#screen-' + id);
      if (el) el.classList.toggle('active', id === view);
    });

    // Global dock (Home + Help) hidden on Home, visible on all inner screens
    $('#globalDock').hidden = (view === 'home');

    if (view === 'understand') renderUnderstand();
    else if (view === 'picker') renderPicker();
    else if (view === 'case') renderCase();
  }

  /* ============================================================
     SCREEN 1: UNDERSTAND THE SCALES
     ============================================================ */
  function curStage(sc) {
    const u = state.und[sc];
    if (u.stage === 'free') {
      return {
        free: true,
        get: w => u.f[w],
        set: (w, v) => { u.f[w] = v; },
        res: u.f.res,
        setRes: r => { u.f.res = r; }
      };
    }
    const s = u.stage;
    return {
      free: false,
      get: () => u.g['v' + s],
      set: (w, v) => { u.g['v' + s] = v; },
      res: u.g['r' + s],
      setRes: r => { u.g['r' + s] = r; }
    };
  }

  function evalG(sc, st) {
    const u = state.und[sc];
    const g = u.g;
    const r = POOL[sc][u.i];
    const v = num(st === 'a' ? g.va : g.vb);
    if (!(v > 0)) return { t: 'warn', m: 'Put a number in the blank first.' };

    if (st === 'a') {
      const e = g.k * r;
      if (close(v, e)) {
        if (sc === 'statement') return { t: 'ok', m: 'Yes! ' + g.k + ' cm × ' + fmt(r) + ' m = ' + fmt(e) + ' m on the field.' };
        if (sc === 'graphical') return { t: 'ok', m: 'Yes! ' + g.k + ' blocks × ' + fmt(r) + ' km = ' + fmt(e) + ' km on the ground.' };
        return { t: 'ok', m: 'Yes! ' + g.k + ' cm × ' + fmt(r) + ' = ' + fmt(e) + ' cm on the ground.' };
      }
      if (close(v, g.k / r)) return { t: 'bad', m: 'Going from the map to the ground makes the number bigger. Multiply.' };
      if (sc === 'statement') return { t: 'bad', m: 'Check again. 1 cm stands for ' + fmt(r) + ' m. How many metres do ' + g.k + ' cm stand for?' };
      if (sc === 'graphical') return { t: 'bad', m: 'Check again. One block stands for ' + fmt(r) + ' km. How many km do ' + g.k + ' blocks stand for?' };
      return { t: 'bad', m: 'Check again. 1 cm on the map is ' + fmt(r) + ' cm on the ground. How many cm for ' + g.k + ' cm?' };
    }

    const M = g.j * r;
    if (close(v, g.j)) {
      if (sc === 'statement') return { t: 'ok', m: 'Yes! ' + fmt(M) + ' m ÷ ' + fmt(r) + ' m = ' + g.j + ' cm on the paper.' };
      if (sc === 'graphical') return { t: 'ok', m: 'Yes! ' + fmt(M) + ' km ÷ ' + fmt(r) + ' km = ' + g.j + ' blocks on the map.' };
      return { t: 'ok', m: 'Yes! ' + fmt(M) + ' cm ÷ ' + fmt(r) + ' = ' + g.j + ' cm on the map.' };
    }
    if (close(v, M * r)) return { t: 'bad', m: 'Going from the ground back to the map makes the number smaller. Divide.' };
    if (sc === 'statement') return { t: 'bad', m: 'Check again. 1 cm stands for ' + fmt(r) + ' m. How many groups of ' + fmt(r) + ' m make ' + fmt(M) + ' m?' };
    if (sc === 'graphical') return { t: 'bad', m: 'Check again. One block stands for ' + fmt(r) + ' km. How many blocks make ' + fmt(M) + ' km?' };
    return { t: 'bad', m: 'Check again. 1 cm on the map is ' + fmt(r) + ' cm on the ground. How many groups of ' + fmt(r) + ' make ' + fmt(M) + '?' };
  }

  function evalU(sc) {
    const u = state.und[sc];
    const f = u.f;
    const r = POOL[sc][u.i];
    const a = num(f.a);
    const b = num(f.b);
    if (!(a > 0)) return { t: 'warn', f: 'a', m: 'Put a number in the first blank first.' };
    if (!(b > 0)) return { t: 'warn', f: 'b', m: 'Now fill the second blank.' };

    if (sc === 'statement') {
      const e = a / r;
      if (close(b, e)) return { t: 'ok', m: 'Yes! ' + fmt(a) + ' m on the field is ' + fmt(e) + ' cm on the paper, because 1 cm stands for ' + fmt(r) + ' m.' };
      if (close(b, a * r)) return { t: 'bad', f: 'b', m: 'You multiplied. A drawing is smaller than the field, so divide.' };
      return { t: 'bad', f: 'b', m: 'Check again. 1 cm stands for ' + fmt(r) + ' m. How many ' + fmt(r) + ' m are in ' + fmt(a) + ' m?' };
    }
    if (sc === 'graphical') {
      const e = a * r;
      if (close(b, e)) return { t: 'ok', m: 'Yes! ' + fmt(a) + ' block' + (a === 1 ? '' : 's') + ' × ' + fmt(r) + ' km = ' + fmt(e) + ' km.' };
      if (close(b, a / r)) return { t: 'bad', f: 'b', m: 'More blocks mean more kilometres. Multiply.' };
      return { t: 'bad', f: 'b', m: 'Check again. One block stands for ' + fmt(r) + ' km. How many km do ' + fmt(a) + ' blocks stand for?' };
    }
    const e = a * r;
    if (close(b, e)) return { t: 'ok', m: 'Yes! ' + fmt(a) + ' cm on the map is ' + fmt(e) + ' cm on the ground, which is ' + fmt(e / 100) + ' m.' };
    return { t: 'bad', f: 'b', m: 'Check again. 1 cm on the map is ' + fmt(r) + ' cm on the ground. How many cm for ' + fmt(a) + ' cm?' };
  }

  function ansU(sc) {
    const u = state.und[sc];
    const r = POOL[sc][u.i];
    const g = u.g;
    if (u.stage === 'a') return g.k + ' × ' + fmt(r) + ' = ' + fmt(g.k * r);
    if (u.stage === 'b') return fmt(g.j * r) + ' ÷ ' + fmt(r) + ' = ' + g.j;
    const a = num(u.f.a);
    if (sc === 'statement') {
      return 'second blank = first blank ÷ ' + fmt(r) + (a > 0 ? ' → ' + fmt(a) + ' ÷ ' + fmt(r) + ' = ' + fmt(a / r) : '');
    }
    return 'second blank = first blank × ' + fmt(r) + (a > 0 ? ' → ' + fmt(a) + ' × ' + fmt(r) + ' = ' + fmt(a * r) : '');
  }

  function blankHTML(w, val, label, isSelected, cls) {
    return '<button type="button" class="blank-btn' + (isSelected ? ' selected' : '') + (cls ? ' ' + cls : '') + '" id="uBlank-' + w + '" data-blank="' + w + '" aria-label="' + esc(label) + '">' + (val === '' ? '&nbsp;' : esc(val)) + '</button>';
  }

  function renderUnderstand() {
    const sc = state.scale;
    const u = state.und[sc];
    const r = POOL[sc][u.i];
    const accent = SCALES[sc].color;
    const stage = u.stage;
    const g = u.g;
    const f = u.f;
    const cs = curStage(sc);
    const res = cs.res;
    const free = stage === 'free';

    $('#screen-understand').style.setProperty('--accent', accent);

    // Update tabs
    document.querySelectorAll('.scale-tab').forEach(tab => {
      const isAct = tab.dataset.scale === sc;
      tab.classList.toggle('active', isAct);
      tab.setAttribute('aria-selected', String(isAct));
    });

    // i-text
    $('#uItext').textContent = free
      ? 'Choose any numbers. Tap the blank, then the numbers.'
      : 'Tap the numbers below to fill the blank.';

    // Given scale
    if (sc === 'statement') {
      $('#uGiven').innerHTML = '<span class="u-given-big">1 cm = ' + fmt(r) + ' m</span>';
    } else if (sc === 'graphical') {
      const hi = stage === 'a' ? g.k : free ? Math.min(num(f.a) || 0, 5) : 0;
      $('#uGiven').innerHTML = barSVG({ blocks: 5, rate: r * 1000, all: false, hi, accent, bp: 86, barH: 24, fs: 22 });
    } else {
      $('#uGiven').innerHTML = '<span class="u-given-big">1 : ' + fmt(r) + '</span>';
    }

    // Sentence
    const cls = w => {
      if (!res || res.t === 'ok') return '';
      if (free) return res.f === w ? (res.t === 'bad' ? 'wrong' : 'warn') : '';
      return w === 'a' ? (res.t === 'bad' ? 'wrong' : 'warn') : '';
    };
    const un = {
      statement: ['cm on the paper', 'm on the field'],
      graphical: ['blocks on the map', 'km on the ground'],
      rf: ['cm on the map', 'cm on the ground']
    }[sc];

    let sent = '';
    if (stage === 'a') {
      sent = '<span>a. ' + g.k + ' ' + un[0] + ' =</span>' +
        blankHTML('a', g.va, 'Answer for question a', true, cls('a')) +
        '<span>' + un[1] + '</span>';
    } else if (stage === 'b') {
      sent = '<span>b.</span>' +
        blankHTML('a', g.vb, 'Answer for question b', true, cls('a')) +
        '<span>' + un[0] + ' = ' + fmt(g.j * r) + ' ' + un[1] + '</span>';
    } else if (sc === 'statement') {
      sent = blankHTML('a', f.a, 'Metres on the field', f.sel === 'a', cls('a')) +
        '<span>m on the field =</span>' +
        blankHTML('b', f.b, 'Centimetres on the paper', f.sel === 'b', cls('b')) +
        '<span>cm on the paper</span>';
    } else if (sc === 'graphical') {
      sent = blankHTML('a', f.a, 'Blocks on the map', f.sel === 'a', cls('a')) +
        '<span>blocks on the map =</span>' +
        blankHTML('b', f.b, 'Kilometres on the ground', f.sel === 'b', cls('b')) +
        '<span>km on the ground</span>';
    } else {
      sent = blankHTML('a', f.a, 'Centimetres on the map', f.sel === 'a', cls('a')) +
        '<span>cm on the map =</span>' +
        blankHTML('b', f.b, 'Centimetres on the ground', f.sel === 'b', cls('b')) +
        '<span>cm on the ground</span>';
    }

    const sentEl = $('#uSentence');
    sentEl.innerHTML = sent;
    sentEl.classList.toggle('good', !!(res && res.t === 'ok'));

    // Feedback popup
    const fbEl = $('#uFeedback');
    if (res && !state.uFbDismissed) {
      fbEl.hidden = false;
      fbEl.className = 'u-feedback ' + res.t;
      $('#uFeedbackText').textContent = res.m;
    } else {
      fbEl.hidden = true;
    }

    // Same scale, three ways (after correct b or correct free)
    const wayEl = $('#uWayStrip');
    if (res && res.t === 'ok' && stage !== 'a') {
      wayEl.hidden = false;
      wayEl.innerHTML = threeWaysHTML(rateOf(sc, r));
    } else {
      wayEl.hidden = true;
      wayEl.innerHTML = '';
    }

    // Show Answer pill
    const ansEl = $('#uAnswerPill');
    const ansBtn = $('#uShowAnsBtn');
    ansBtn.textContent = state.showAns ? 'Hide answer' : 'Show answer';
    ansBtn.setAttribute('aria-pressed', String(state.showAns));
    if (state.showAns) {
      ansEl.hidden = false;
      ansEl.innerHTML = 'Answer: ' + esc(ansU(sc));
    } else {
      ansEl.hidden = true;
      ansEl.innerHTML = '';
    }

    // Controls: Next vs 1st/2nd blank toggle
    const nextBtn = $('#uNextBtn');
    const blankTog = $('#uBlankToggle');
    if (free) {
      nextBtn.hidden = true;
      blankTog.hidden = false;
      $('#uSelFirstBtn').classList.toggle('active', f.sel === 'a');
      $('#uSelFirstBtn').setAttribute('aria-pressed', String(f.sel === 'a'));
      $('#uSelSecondBtn').classList.toggle('active', f.sel === 'b');
      $('#uSelSecondBtn').setAttribute('aria-pressed', String(f.sel === 'b'));
    } else {
      nextBtn.hidden = false;
      nextBtn.classList.toggle('glow', !!(res && res.t === 'ok'));
      blankTog.hidden = true;
    }
  }

  function typeKey(k) {
    if (state.view !== 'understand') return;
    playTapSfx();
    const u = state.und[state.scale];
    const cs = curStage(state.scale);
    const fw = cs.free ? u.f.sel : 'a';
    let s = cs.get(fw);
    if (k === 'del') {
      s = s.slice(0, -1);
    } else if (k === '.') {
      if (s.indexOf('.') >= 0) return;
      s = (s === '' ? '0' : s) + '.';
    } else {
      if (s.replace('.', '').length >= 7) return;
      s = s === '0' ? k : s + k;
    }
    cs.set(fw, s);
    cs.setRes(null);
    state.uFbDismissed = false;
    renderUnderstand();
  }

  function checkUnderstand() {
    const sc = state.scale;
    const u = state.und[sc];
    const cs = curStage(sc);
    const res = u.stage === 'free' ? evalU(sc) : evalG(sc, u.stage);
    cs.setRes(res);
    state.uFbDismissed = false;
    renderUnderstand();
    if (res.t === 'ok') {
      playCorrectSfx();
      playConfetti('uConfetti');
    } else {
      playWrongSfx();
    }
  }

  /* ============================================================
     SCREEN 2: EXPLORE CASE PICKER
     ============================================================ */
  function renderPicker() {
    const card = $('#pickerCard');
    card.innerHTML = ['Easy', 'Average', 'Difficult'].map(lvl => {
      const color = LEVEL_COLORS[lvl];
      const btns = CASES.map((c, idx) => {
        if (c.lvl !== lvl) return '';
        const isDone = !!state.done[c.id];
        return '<button type="button" class="case-btn' + (isDone ? ' done' : '') + '" style="--lvl-c:' + color + '" data-case-idx="' + idx + '">' +
          '<span>' + esc(c.name) + '</span>' +
          (isDone ? '<span class="case-done-tick" aria-label="Completed">✓</span>' : '') +
          '</button>';
      }).join('');
      return '<div class="lvl-row">' +
        '<div class="lvl-badge lvl-' + lvl + '">' + lvl + '</div>' +
        '<div class="lvl-cases">' + btns + '</div>' +
        '</div>';
    }).join('');
  }

  /* ============================================================
     SCREEN 3: CASE ACTIVITY & FLOATING RULER
     ============================================================ */
  function renderCase() {
    const cs = CASES[state.caseIdx];
    const color = LEVEL_COLORS[cs.lvl] || '#048F3B';
    $('#screen-case').style.setProperty('--lvl-color', color);
    // Review Sheet #4: Case title only — no level badge word next to it
    $('#caseTitle').textContent = cs.name;
    $('#caseStory').textContent = cs.story;

    // Next case hidden on final case
    $('#btnNextCase').hidden = (state.caseIdx >= CASES.length - 1);

    updateCaseAnswerAndOptions();
    mountMapStage();
  }

  function updateCaseAnswerAndOptions() {
    if (state.caseIdx == null) return;
    const cs = CASES[state.caseIdx];
    const sel = state.last[cs.id];
    const solved = !!state.done[cs.id];

    // Options (Review Sheet #5: Photocopy trap has 3 options A–C)
    const optsWrap = $('#caseOptions');
    optsWrap.classList.toggle('cols-3', cs.opts.length === 3);
    optsWrap.classList.toggle('opts-long', !!cs.longOpts);
    optsWrap.innerHTML = cs.opts.map((o, i) => {
      let cls = 'opt-btn';
      if (solved && i === cs.ok) cls += ' right';
      else if (sel === i && i !== cs.ok) cls += ' wrong';
      if (state.showAns && i === cs.ok) cls += ' teach';
      const inner = o.barOpt
        ? '<span class="barwrap">' + barSVG({ blocks: o.barOpt.blocks, rate: o.barOpt.rate, all: true, bp: 56, barH: 16, fs: 18 }) + '</span>'
        : '<span>' + esc(o.h) + '</span>';
      const aria = o.barOpt ? ('Option ' + 'ABCD'[i] + ': ' + o.label) : '';
      return '<button type="button" class="' + cls + '" data-opt-idx="' + i + '"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' +
        '<span class="opt-lt">' + 'ABCD'[i] + '</span>' +
        '<span class="opt-label">' + inner + '</span>' +
        '</button>';
    }).join('');

    // Feedback popup
    const fbEl = $('#caseFeedback');
    if (sel != null && !state.cFbDismissed && !state.showAns) {
      fbEl.hidden = false;
      if (sel === cs.ok) {
        fbEl.className = 'case-popup ok';
        $('#caseFeedbackText').innerHTML = '<strong>Bingo! You are correct!</strong> ' + esc(cs.why);
      } else {
        fbEl.className = 'case-popup bad';
        $('#caseFeedbackText').innerHTML = '<strong>Not quite! Try Again!</strong> ' + esc(cs.opts[sel].hint || 'Measure again and check your working.');
      }
    } else {
      fbEl.hidden = true;
    }

    // Show Answer popup
    const ansEl = $('#caseAnswerPopup');
    const ansBtn = $('#btnCaseShowAns');
    ansBtn.textContent = state.showAns ? 'Hide answer' : 'Show answer';
    ansBtn.setAttribute('aria-pressed', String(state.showAns));
    if (state.showAns) {
      ansEl.hidden = false;
      $('#caseAnswerText').innerHTML = '<strong>Answer: ' + 'ABCD'[cs.ok] + '.</strong> ' + esc(cs.why);
    } else {
      ansEl.hidden = true;
    }
  }

  function resetRuler() {
    state.ruler.x = 0.5;
    state.ruler.y = null;
    state.ruler.a = 0;
  }

  function mountMapStage() {
    const st = $('#mapStage');
    if (!st || state.caseIdx == null) return;
    const cs = CASES[state.caseIdx];
    const figs = cs.figs || 1;
    const caps = cs.caps || 0;
    const w = st.clientWidth - 28;
    const H = st.clientHeight - 24;
    const rest = 1.3;
    const fixedC = caps * 32 + (figs - 1) * 14 + 28;
    const fixedR = caps * 32 + 28;
    const pc = Math.min(48, Math.floor(w / cs.maxW), Math.floor((H - fixedC) / (cs.minH + rest)));
    const pr = cs.sumW ? Math.min(48, Math.floor(w / cs.sumW), Math.floor((H - fixedR) / (cs.rowH + rest))) : 0;
    const row = pr > 0 && pr >= pc;
    const px = Math.max(18, row ? pr : pc);

    state.pxcm = px;
    state.rcm = Math.max(5, Math.min(12, Math.floor(w / px)));
    st.style.paddingBottom = Math.round(px * 1.3 + 22) + 'px';

    const figsEl = $('#mapFigs');
    figsEl.className = 'map-figs' + (row ? ' row' : '');
    figsEl.innerHTML = FIGS[cs.figKey](px);
    syncRuler();
  }

  function syncRuler() {
    const st = $('#mapStage');
    if (!st) return;
    const old = $('#ruler');
    if (old) old.remove();
    if (state.ruler.on) addRuler(st, state.pxcm);
    const btn = $('#btnToggleRuler');
    if (btn) {
      btn.textContent = state.ruler.on ? 'Hide ruler' : 'Show ruler';
      btn.setAttribute('aria-pressed', String(state.ruler.on));
    }
  }

  function addRuler(st, px) {
    const R = state.ruler;
    const cm = state.rcm || 12;
    const wpx = cm * px;
    const hpx = Math.round(px * 1.3);
    if (R.y == null) R.y = Math.max(0.3, st.clientHeight / px - 1.3 - 0.35);

    const el = document.createElement('div');
    el.className = 'ruler';
    el.id = 'ruler';
    el.tabIndex = 0;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Floating ruler. Drag to move, drag dark circle to turn. Arrow keys move, square brackets turn.');
    el.style.width = wpx + 'px';
    el.style.height = hpx + 'px';

    let t = '<svg width="' + wpx + '" height="' + hpx + '" viewBox="0 0 ' + wpx + ' ' + hpx + '">';
    for (let i = 0; i <= cm * 10; i++) {
      const x = i * px / 10;
      const len = i % 10 === 0 ? 0.55 * px : i % 5 === 0 ? 0.38 * px : 0.22 * px;
      t += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + len + '" stroke="#3b3000" stroke-width="' + (i % 10 === 0 ? 1.6 : 1) + '"/>';
      if (i % 10 === 0 && i > 0 && i / 10 < cm) {
        t += '<text x="' + (x + 3) + '" y="' + (0.9 * px) + '" font-size="' + Math.round(px * 0.36) + '" fill="#3b3000" font-weight="700">' + (i / 10) + '</text>';
      }
    }
    t += '<text x="4" y="' + (0.9 * px) + '" font-size="' + Math.round(px * 0.36) + '" fill="#3b3000" font-weight="700">0</text>';
    t += '<polygon points="0,0 ' + (0.35 * px) + ',0 0,' + (0.35 * px) + '" fill="#c0392b"/></svg>';
    el.innerHTML = t + '<div class="rot" data-rot="1" aria-hidden="true">⟳</div>';
    st.appendChild(el);
    placeRuler();
  }

  function placeRuler() {
    const el = $('#ruler');
    if (!el) return;
    const R = state.ruler;
    const p = state.pxcm;
    el.style.transform = 'translate(' + (R.x * p) + 'px,' + (R.y * p) + 'px) rotate(' + R.a + 'deg)';
  }

  /* Ruler Pointer Drag & Rotate (accounts for CSS transform scale!) */
  let drag = null;
  function getStageMetrics() {
    const st = $('#mapStage');
    const rect = st.getBoundingClientRect();
    const scale = rect.width / st.clientWidth || stageScale || 1;
    return {
      rect,
      scale,
      w: st.clientWidth / state.pxcm,
      h: st.clientHeight / state.pxcm
    };
  }

  document.addEventListener('pointerdown', e => {
    const rot = e.target.closest && e.target.closest('[data-rot]');
    const rl = e.target.closest && e.target.closest('#ruler');
    if (!(rot || rl)) return;
    e.preventDefault();
    drag = {
      mode: rot ? 'rot' : 'move',
      sx: e.clientX,
      sy: e.clientY,
      ox: state.ruler.x,
      oy: state.ruler.y
    };
    try { (rot || rl).setPointerCapture(e.pointerId); } catch (err) {}
  });

  document.addEventListener('pointermove', e => {
    if (!drag) return;
    const M = getStageMetrics();
    const p = state.pxcm;
    const R = state.ruler;
    if (drag.mode === 'move') {
      const dx = (e.clientX - drag.sx) / M.scale;
      const dy = (e.clientY - drag.sy) / M.scale;
      R.x = Math.max(0, Math.min(M.w - 0.5, drag.ox + dx / p));
      R.y = Math.max(0, Math.min(M.h - 0.4, drag.oy + dy / p));
    } else {
      const ax = M.rect.left + (R.x * p) * M.scale;
      const ay = M.rect.top + (R.y * p) * M.scale;
      let a = Math.atan2(e.clientY - ay, e.clientX - ax) * 180 / Math.PI;
      [0, 90, -90, 180, -180].forEach(v => {
        if (Math.abs(a - v) < 2.5) a = v;
      });
      R.a = Math.round(a * 2) / 2;
    }
    placeRuler();
  });

  document.addEventListener('pointerup', () => { drag = null; });
  document.addEventListener('pointercancel', () => { drag = null; });

  /* ============================================================
     Event Bindings
     ============================================================ */
  // Home navigation
  $('#btnGoUnderstand').addEventListener('click', () => { playTapSfx(); showView('understand'); });
  $('#btnGoExplore').addEventListener('click', () => { playTapSfx(); showView('picker'); });

  // Global dock
  $('#homeBtn').addEventListener('click', () => {
    playTapSfx();
    resetRuler();
    state.ruler.on = false;
    showView('home');
  });
  $('#helpBtn').addEventListener('click', () => {
    playTapSfx();
    if (window.WG322_HELP) window.WG322_HELP.open();
  });

  // Understand tabs
  document.querySelectorAll('.scale-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      playTapSfx();
      state.scale = tab.dataset.scale;
      state.showAns = false;
      state.uFbDismissed = false;
      renderUnderstand();
    });
  });

  // Understand blanks
  $('#uSentence').addEventListener('click', e => {
    const bl = e.target.closest('.blank-btn');
    if (!bl) return;
    const u = state.und[state.scale];
    if (u.stage === 'free') {
      playTapSfx();
      u.f.sel = bl.dataset.blank;
      renderUnderstand();
    }
  });

  // Keypad
  $('#uKeypad').addEventListener('click', e => {
    const tile = e.target.closest('.num-tile');
    if (!tile) return;
    typeKey(tile.dataset.key);
  });

  // Understand actions
  $('#uCheckBtn').addEventListener('click', checkUnderstand);
  $('#uFeedbackClose').addEventListener('click', () => {
    state.uFbDismissed = true;
    $('#uFeedback').hidden = true;
  });
  $('#uShowAnsBtn').addEventListener('click', () => {
    playTapSfx();
    state.showAns = !state.showAns;
    renderUnderstand();
  });
  $('#uNextBtn').addEventListener('click', () => {
    playTapSfx();
    const u = state.und[state.scale];
    u.stage = u.stage === 'a' ? 'b' : 'free';
    state.showAns = false;
    state.uFbDismissed = false;
    renderUnderstand();
  });
  $('#uSelFirstBtn').addEventListener('click', () => {
    playTapSfx();
    state.und[state.scale].f.sel = 'a';
    renderUnderstand();
  });
  $('#uSelSecondBtn').addEventListener('click', () => {
    playTapSfx();
    state.und[state.scale].f.sel = 'b';
    renderUnderstand();
  });
  $('#uNewScaleBtn').addEventListener('click', () => {
    playTapSfx();
    const sc = state.scale;
    const u = state.und[sc];
    const n = POOL[sc].length;
    let nextIdx;
    do { nextIdx = Math.floor(Math.random() * n); } while (nextIdx === u.i && n > 1);
    u.i = nextIdx;
    u.g = newGuided(sc, false);
    u.f = { a: '', b: '', sel: 'a', res: null };
    u.stage = 'a';
    state.showAns = false;
    state.uFbDismissed = false;
    renderUnderstand();
  });

  // Case picker
  $('#pickerCard').addEventListener('click', e => {
    const btn = e.target.closest('.case-btn');
    if (!btn) return;
    playTapSfx();
    state.caseIdx = Number(btn.dataset.caseIdx);
    state.showAns = false;
    state.cFbDismissed = false;
    state.ruler.on = false;
    resetRuler();
    showView('case');
  });

  // Case options
  $('#caseOptions').addEventListener('click', e => {
    const opt = e.target.closest('.opt-btn');
    if (!opt || state.caseIdx == null) return;
    const cs = CASES[state.caseIdx];
    const i = Number(opt.dataset.optIdx);
    state.last[cs.id] = i;
    state.showAns = false;
    state.cFbDismissed = false;
    if (i === cs.ok) {
      state.done[cs.id] = true;
      playCorrectSfx();
      playConfetti('cConfetti');
    } else {
      playWrongSfx();
    }
    updateCaseAnswerAndOptions();
  });

  // Case popup close buttons
  $('#caseFeedbackClose').addEventListener('click', () => {
    state.cFbDismissed = true;
    $('#caseFeedback').hidden = true;
  });
  $('#caseAnswerClose').addEventListener('click', () => {
    state.showAns = false;
    updateCaseAnswerAndOptions();
  });

  // Case controls
  $('#btnAllCases').addEventListener('click', () => {
    playTapSfx();
    state.ruler.on = false;
    resetRuler();
    showView('picker');
  });
  $('#btnNextCase').addEventListener('click', () => {
    playTapSfx();
    if (state.caseIdx < CASES.length - 1) {
      state.caseIdx += 1;
      state.showAns = false;
      state.cFbDismissed = false;
      state.ruler.on = false;
      resetRuler();
      renderCase();
    }
  });
  $('#btnToggleRuler').addEventListener('click', () => {
    playTapSfx();
    state.ruler.on = !state.ruler.on;
    syncRuler();
  });
  $('#btnCaseShowAns').addEventListener('click', () => {
    playTapSfx();
    state.showAns = !state.showAns;
    updateCaseAnswerAndOptions();
  });

  // Keyboard support (ruler + Understand keypad)
  document.addEventListener('keydown', e => {
    const htp = $('#htp-overlay');
    if (htp && !htp.hidden) return;

    if (e.target && e.target.id === 'ruler') {
      const R = state.ruler;
      const stp = e.shiftKey ? 1 : 0.1;
      let used = true;
      if (e.key === 'ArrowLeft') R.x -= stp;
      else if (e.key === 'ArrowRight') R.x += stp;
      else if (e.key === 'ArrowUp') R.y -= stp;
      else if (e.key === 'ArrowDown') R.y += stp;
      else if (e.key === '[') R.a -= e.shiftKey ? 15 : 1;
      else if (e.key === ']') R.a += e.shiftKey ? 15 : 1;
      else used = false;
      if (used) {
        e.preventDefault();
        const M = getStageMetrics();
        R.x = Math.max(0, Math.min(M.w - 0.5, R.x));
        R.y = Math.max(0, Math.min(M.h - 0.4, R.y));
        placeRuler();
      }
      return;
    }

    if (state.view === 'understand') {
      if (/^[0-9.]$/.test(e.key)) {
        e.preventDefault();
        typeKey(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        typeKey('del');
      } else if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON') {
        e.preventDefault();
        checkUnderstand();
      }
    }
  });

  // Initialize
  showView('home');
})();

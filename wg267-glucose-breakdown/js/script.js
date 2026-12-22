/* ==========================================================================
   Glucose Breakdown: Aerobic vs Anaerobic Respiration (wg267)
   Molecular animation engine, slider state machine, SFX & modal sync.
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  /* DOM refs */
  const stage = $('stage');
  const modalStage = $('modal-stage');
  const versionId = $('versionId');
  const itextEl = $('itext');
  const cellRect = $('cell-rect');
  const cellClipRect = $('cell-clip-rect');
  const cellLabel = $('cell-label');
  const muscleStripes = $('muscle-stripes');
  const mitoBody = $('mito-body');
  const mitoLabel = $('mito-label');
  const aerobicHeader = $('aerobic-header');
  const mitoContent = $('mito-content');
  const o2Layer = $('o2-layer');
  const gluNode = $('glu-node');
  const gluMol = $('glu-mol');
  const arrow1 = $('arrow-1');
  const pyrNode = $('pyr-node');
  const pyrDim = $('pyr-dim');
  const pyrMol = $('pyr-mol');
  const stepEnergy = $('step-energy');
  const arrowAnaerobic = $('arrow-anaerobic');
  const arrowAerobic = $('arrow-aerobic');
  const anaerobicLabel = $('anaerobic-label');
  const anaerobicNode = $('anaerobic-node');
  const anaerobicTitle = $('anaerobic-card-title');
  const anaerobicSub = $('anaerobic-card-sub');
  const cytoContent = $('cyto-content');
  const dynLayer = $('dyn-layer');
  const fxLayer = $('fx-layer');
  const aerobicEnergyPill = $('aerobic-energy-pill');
  const aerobicEnergyFill = $('aerobic-energy-fill');
  const sliderPanel = $('slider-panel');
  const o2Slider = $('o2-slider');
  const stopBtns = $$('.stop-btn');
  const mainBtn = $('main-btn');
  const resetBtn = $('reset-btn');
  const insightsBtn = $('insights-btn');
  const modalInsights = $('modal-insights');
  const insightsList = $('insights-list');
  const insightsClose = $('insights-close');

  /* State */
  let stageScale = 1;
  let level = Math.floor(Math.random() * 3);
  let phase = 'start'; /* 'start' | 'pyruvate' | 'done' */
  let running = false;
  let modalOpener = null;

  /* ---------- Utilities ---------- */
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function tween(dur, fn) {
    return new Promise((res) => {
      if (reduced || dur <= 0) {
        fn(1);
        res();
        return;
      }
      const start = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - start) / dur);
        fn(ease(t));
        if (t < 1) requestAnimationFrame(frame);
        else res();
      }
      requestAnimationFrame(frame);
    });
  }

  function mk(tag, attrs, parent) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  function svgText(parent, x, y, cls, text, anchor) {
    const t = mk('text', { x: x, y: y, class: cls, 'text-anchor': anchor || 'start' }, parent);
    t.textContent = text;
    return t;
  }

  function setVisible(el, on) {
    el.classList.toggle('is-hidden', !on);
  }

  function setOpacity(el, v) {
    el.setAttribute('opacity', String(v));
  }

  function moveAtom(g, x, y) {
    g.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');
    g._x = x;
    g._y = y;
  }

  /* ---------- Stage Scaling ---------- */
  function layout() {
    const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    const ox = (window.innerWidth - STAGE_W * s) / 2;
    const oy = (window.innerHeight - STAGE_H * s) / 2;
    stageScale = s;
    const tr = 'translate(' + ox + 'px, ' + oy + 'px) scale(' + s + ')';
    stage.style.transform = tr;
    modalStage.style.transform = tr;
    document.documentElement.style.setProperty('--s', String(s));
  }

  /* ---------- WebAudio SFX ---------- */
  let audioCtx = null;

  function getAudio() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playTone(freq1, freq2, dur, type, vol) {
    const ac = getAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq1, t);
      if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, t + dur);
      g.gain.setValueAtTime(vol || 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch (_) {}
  }

  const playClick = () => playTone(460, 580, 0.08, 'triangle', 0.12);
  const playGlow = () => playTone(320, 440, 0.25, 'sine', 0.08);
  const playSpark = () => playTone(680, 1020, 0.18, 'triangle', 0.12);
  function playDone() {
    playTone(523.25, 523.25, 0.18, 'triangle', 0.1);
    setTimeout(() => playTone(659.25, 659.25, 0.18, 'triangle', 0.1), 100);
    setTimeout(() => playTone(783.99, 783.99, 0.28, 'triangle', 0.11), 200);
  }

  /* ---------- Atoms & Bonds Engine ---------- */
  const ATOM_R = { c: 11.2, o: 10.6, h: 8.2 };
  const liveBonds = new Set();

  function makeLayer(parent) {
    const g = mk('g', {}, parent);
    return { g: g, b: mk('g', {}, g), a: mk('g', {}, g) };
  }

  function createAtom(L, el, x, y, scale) {
    const r = ATOM_R[el] * (scale || 1);
    const g = mk('g', {}, L.a);
    mk('circle', { r: r.toFixed(1), class: 'atom-' + el }, g);
    const label = svgText(g, 0, (r * 0.36).toFixed(1), 'alab alab-' + el, el.toUpperCase(), 'middle');
    label.setAttribute('font-size', (r * 1.15).toFixed(1));
    moveAtom(g, x, y);
    g._el = el;
    return g;
  }

  function createBond(L, a, b, order, scale) {
    const g = mk('g', {}, L.b);
    const lines = [];
    for (let i = 0; i < order; i++) {
      lines.push(mk('line', { class: 'bond-line' }, g));
    }
    const B = { g: g, a: a, b: b, order: order, lines: lines, sep: 3.4 * (scale || 1) };
    liveBonds.add(B);
    updateBond(B);
    return B;
  }

  function updateBond(B) {
    const dx = B.b._x - B.a._x;
    const dy = B.b._y - B.a._y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * B.sep;
    const ny = (dx / len) * B.sep;
    B.lines.forEach((l, i) => {
      const o = B.order === 1 ? 0 : i === 0 ? 1 : -1;
      l.setAttribute('x1', (B.a._x + nx * o).toFixed(2));
      l.setAttribute('y1', (B.a._y + ny * o).toFixed(2));
      l.setAttribute('x2', (B.b._x + nx * o).toFixed(2));
      l.setAttribute('y2', (B.b._y + ny * o).toFixed(2));
    });
  }

  function updateAllBonds() {
    liveBonds.forEach(updateBond);
  }

  function killBond(B) {
    liveBonds.delete(B);
    B.g.remove();
  }

  function heatBonds(list) {
    list.forEach((B) => B.lines.forEach((l) => l.classList.add('is-hot')));
  }

  function drawMol(L, spec, ox, oy, scale) {
    const s = scale || 1;
    const atoms = spec.atoms.map(([el, x, y]) => createAtom(L, el, ox + x * s, oy + y * s, s));
    const bonds = spec.bonds.map(([i, j, o]) => createBond(L, atoms[i], atoms[j], o, s));
    return { atoms: atoms, bonds: bonds, L: L, scale: s };
  }

  function findBond(mol, i, j) {
    const A = mol.atoms[i];
    const B = mol.atoms[j];
    return mol.bonds.find((b) => liveBonds.has(b) && ((b.a === A && b.b === B) || (b.a === B && b.b === A)));
  }

  async function glideAtoms(moves, dur) {
    const starts = moves.map(([a]) => [a._x, a._y]);
    await tween(dur, (t) => {
      moves.forEach(([a, tx, ty], i) => {
        moveAtom(a, starts[i][0] + (tx - starts[i][0]) * t, starts[i][1] + (ty - starts[i][1]) * t);
      });
      updateAllBonds();
    });
  }

  async function fadeBondsIn(list) {
    list.forEach((B) => setOpacity(B.g, 0));
    await tween(420, (t) => list.forEach((B) => setOpacity(B.g, t)));
  }

  async function breakBonds(list) {
    heatBonds(list);
    playGlow();
    await wait(440);
    await tween(340, (t) => list.forEach((B) => setOpacity(B.g, 1 - t)));
    list.forEach(killBond);
  }

  async function fadeInEls(list, ms) {
    list.forEach((el) => setOpacity(el, 0));
    await tween(ms || 380, (t) => list.forEach((el) => setOpacity(el, t)));
  }

  async function burstSparks(x, y, count, dist) {
    if (reduced) return;
    playSpark();
    const g = mk('g', {}, fxLayer);
    const items = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2;
      const poly = mk('polygon', {
        class: 'spark',
        points: '0,-11 3.2,-3.2 11,0 3.2,3.2 0,11 -3.2,3.2 -11,0 -3.2,-3.2'
      }, g);
      items.push({ el: poly, a: a });
    }
    await tween(880, (t) => {
      items.forEach((p) => {
        const d = dist * t;
        p.el.setAttribute(
          'transform',
          'translate(' + (x + Math.cos(p.a) * d).toFixed(1) + ' ' + (y + Math.sin(p.a) * d).toFixed(1) + ') scale(' + (0.55 + t * 0.6).toFixed(2) + ')'
        );
        setOpacity(p.el, t < 0.58 ? 1 : (1 - t) * 2.38);
      });
    });
    g.remove();
  }

  function makeCardEnergyBar(parent, y) {
    const g = mk('g', { opacity: 0 }, parent);
    svgText(g, 886, y + 13, 'en-card-label', 'Energy');
    mk('rect', { class: 'en-card-track', x: 966, y: y, width: 194, height: 15, rx: 7.5 }, g);
    const fill = mk('rect', { class: 'en-card-fill', x: 966, y: y, width: 0, height: 15, rx: 7.5 }, g);
    return { g: g, fill: fill, w: 194 };
  }

  /* ---------- Molecule Specs ---------- */
  const GLU = {
    atoms: [
      ['c', 0, 0], ['o', 0, -30], ['h', 0, 25],
      ['c', 34, 0], ['h', 34, -25], ['o', 34, 30], ['h', 50, 46],
      ['c', 68, 0], ['o', 68, -30], ['h', 84, -46], ['h', 68, 25],
      ['c', 102, 0], ['h', 102, -25], ['o', 102, 30], ['h', 118, 46],
      ['c', 136, 0], ['h', 136, -25], ['o', 136, 30], ['h', 152, 46],
      ['c', 170, 0], ['h', 170, -25], ['h', 170, 25], ['o', 200, 0], ['h', 222, 0]
    ],
    bonds: [
      [0, 1, 2], [0, 2, 1], [0, 3, 1], [3, 4, 1], [3, 5, 1], [5, 6, 1], [3, 7, 1],
      [7, 8, 1], [8, 9, 1], [7, 10, 1], [7, 11, 1], [11, 12, 1], [11, 13, 1],
      [13, 14, 1], [11, 15, 1], [15, 16, 1], [15, 17, 1], [17, 18, 1], [15, 19, 1],
      [19, 20, 1], [19, 21, 1], [19, 22, 1], [22, 23, 1]
    ]
  };

  const PYR = {
    atoms: [
      ['c', 0, 0], ['h', -24, 0], ['h', 0, -24], ['h', 0, 24],
      ['c', 34, 0], ['o', 34, 30],
      ['c', 68, 0], ['o', 68, -30], ['o', 98, 0], ['h', 120, 0]
    ],
    bonds: [
      [0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1],
      [4, 5, 2], [4, 6, 1], [6, 7, 2], [6, 8, 1], [8, 9, 1]
    ]
  };

  /* Coordinates on 1920x1080 stage */
  const GLU_SCALE = 1.24;
  const GOX = 95;
  const GOY = 507;

  const PYR_SCALE = 1.38;
  const PYX = 569;
  const PYY = [424, 548];

  /* Build static Glucose, static 2 Pyruvate, muscle stripes, and 17 O2 dimers */
  drawMol(makeLayer(gluMol), GLU, GOX, GOY, GLU_SCALE);
  const pyrStaticL = makeLayer(pyrMol);
  PYY.forEach((y) => drawMol(pyrStaticL, PYR, PYX, y, PYR_SCALE));
  const dyn = makeLayer(dynLayer);

  (function buildMuscleStripes() {
    for (let x = 70; x < 1900; x += 64) {
      mk('line', { x1: x, y1: 145, x2: x, y2: 794 }, muscleStripes);
    }
  }());

  /* Exact 17 O2 coordinates from en_bio_10_wg267.svg (Group_5504 + Group_5505) */
  const O2_COORDS = [
    [150, 240], [228, 232], [274, 251], [442, 282], [400, 242],
    [370, 281], [204, 281], [104, 271], [326, 242],
    [112, 683], [152, 713], [192, 683], [232, 713], [272, 683],
    [352, 683], [322, 713], [414, 699]
  ];
  const o2Spots = O2_COORDS.map(([x, y], i) => {
    const outer = mk('g', {
      class: 'o2-spot',
      transform: 'translate(' + x + ' ' + y + ')',
      opacity: 0
    }, o2Layer);
    const drift = mk('g', {
      class: 'o2-mol',
      style: 'animation-delay:-' + ((i * 0.65) % 4.8).toFixed(2) + 's'
    }, outer);
    mk('circle', { cx: -7.5, cy: 0, r: 9.5, fill: '#f53e3e', stroke: '#b42323', 'stroke-width': 1.5 }, drift);
    mk('circle', { cx: -10, cy: -3.5, r: 2.6, fill: '#fff', opacity: 0.3 }, drift);
    mk('circle', { cx: 7.5, cy: 0, r: 9.5, fill: '#f53e3e', stroke: '#b42323', 'stroke-width': 1.5 }, drift);
    mk('circle', { cx: 5, cy: -3.5, r: 2.6, fill: '#fff', opacity: 0.3 }, drift);
    return { g: outer, x: x, y: y };
  });

  /* ---------- UI State Updaters ---------- */
  function restoreO2() {
    const count = phase === 'start' ? 0 : DATA.conditions[level].o2Count;
    o2Spots.forEach((s, i) => setOpacity(s.g, i < count ? 1 : 0));
  }

  function applyLevel() {
    const cond = DATA.conditions[level];
    document.documentElement.style.setProperty('--thumb-bg', cond.thumbBg);
    document.documentElement.style.setProperty('--thumb-border', cond.thumbBorder);
    o2Slider.value = String(level);
    o2Slider.setAttribute('aria-valuetext', cond.ariaName);
    stopBtns.forEach((btn) => btn.classList.toggle('is-on', Number(btn.dataset.v) === level));
    restoreO2();

    const neutral = phase === 'start';
    const rx = neutral ? 30 : cond.cellRx;
    cellRect.setAttribute('rx', String(rx));
    cellRect.setAttribute('ry', String(rx));
    cellClipRect.setAttribute('rx', String(rx));
    cellClipRect.setAttribute('ry', String(rx));
    muscleStripes.classList.toggle('is-shown', !neutral && cond.stripes);

    const mitoUnused = !neutral && level < 2;
    mitoBody.classList.toggle('is-faded', mitoUnused);
    mitoLabel.classList.toggle('is-unused', mitoUnused);
    mitoLabel.setAttribute('fill', mitoUnused ? '#fcffea' : '#000000');
    mitoLabel.textContent = mitoUnused ? DATA.ui.mitoUnused : DATA.ui.mitoActive;
    mitoLabel.setAttribute('y', mitoUnused ? '478' : '330');

    cellLabel.textContent = neutral ? DATA.ui.cellNeutral : cond.cellLabel;
    updateItext();
  }

  function updateItext() {
    if (phase === 'start') itextEl.textContent = DATA.ui.itextStart;
    else if (phase === 'pyruvate') itextEl.textContent = DATA.ui.itextPyruvate;
    else itextEl.textContent = DATA.ui.itextDone;
  }

  function setSliderActive(on) {
    sliderPanel.classList.toggle('is-locked', !on);
    o2Slider.disabled = !on;
    stopBtns.forEach((btn) => { btn.disabled = !on; });
  }

  function clearProducts() {
    dyn.b.innerHTML = '';
    dyn.a.innerHTML = '';
    cytoContent.innerHTML = '';
    mitoContent.innerHTML = '';
    fxLayer.innerHTML = '';
    liveBonds.forEach((B) => { if (!B.g.isConnected) liveBonds.delete(B); });
    setVisible(arrowAnaerobic, false);
    setVisible(arrowAerobic, false);
    setVisible(anaerobicLabel, false);
    setVisible(anaerobicNode, false);
    setVisible(aerobicHeader, false);
    aerobicEnergyPill.hidden = true;
    aerobicEnergyFill.style.width = '0%';
    restoreO2();
  }

  function changeLevel(v) {
    if (running || phase === 'start') return;
    level = v;
    playClick();
    if (phase === 'done') {
      phase = 'pyruvate';
      clearProducts();
      pyrDim.classList.remove('is-dimmed');
      mainBtn.disabled = false;
    }
    applyLevel();
  }

  /* ---------- Step 1: Break Down Glucose -> 2 Pyruvate ---------- */
  async function stepOne() {
    running = true;
    playClick();
    mainBtn.disabled = true;
    setOpacity(gluMol, 0);

    const G = drawMol(dyn, GLU, GOX, GOY, GLU_SCALE);
    await wait(300);

    const cut = findBond(G, 7, 11);
    heatBonds([cut]);
    playGlow();
    await wait(550);

    burstSparks(GOX + 85 * GLU_SCALE, GOY, 7, 36);
    await tween(380, (t) => setOpacity(cut.g, 1 - t));
    killBond(cut);

    const splitMoves = [];
    G.atoms.slice(0, 11).forEach((a) => splitMoves.push([a, a._x - 14, a._y]));
    G.atoms.slice(11).forEach((a) => splitMoves.push([a, a._x + 14, a._y]));
    await glideAtoms(splitMoves, 650);
    await wait(240);

    setOpacity(gluMol, 1);
    gluNode.classList.add('is-dimmed');
    const rest = G.atoms.concat(G.bonds.filter((b) => liveBonds.has(b)).map((b) => b.g));
    tween(420, (t) => rest.forEach((e) => setOpacity(e, 1 - t))).then(() => {
      G.bonds.forEach(killBond);
      G.atoms.forEach((a) => a.remove());
    });

    setVisible(arrow1, true);
    setVisible(pyrNode, true);
    await wait(520);

    stepEnergy.classList.add('is-flash');
    await burstSparks(635.5, 646, 5, 28);
    stepEnergy.classList.remove('is-flash');

    phase = 'pyruvate';
    applyLevel();
    setSliderActive(true);
    mainBtn.textContent = DATA.ui.btnPyruvate;
    mainBtn.disabled = false;
    resetBtn.disabled = false;
    running = false;
  }

  /* ---------- Step 2 Helpers ---------- */
  function enterPyruvates(ox, rows, dx, scale) {
    const P = rows.map((y) => drawMol(dyn, PYR, ox - dx, y, scale));
    const els = [];
    P.forEach((p) => {
      p.atoms.forEach((a) => els.push(a));
      p.bonds.forEach((b) => els.push(b.g));
    });
    els.forEach((el) => setOpacity(el, 0));
    const starts = P.map((p) => p.atoms.map((a) => [a._x, a._y]));
    const run = tween(720, (t) => {
      P.forEach((p, k) => {
        p.atoms.forEach((a, i) => moveAtom(a, starts[k][i][0] + dx * t, starts[k][i][1]));
      });
      els.forEach((el) => setOpacity(el, t));
      updateAllBonds();
    });
    return { P: P, run: run };
  }

  async function spawnHydrogens(coords, scale) {
    const hs = coords.map(([x, y]) => createAtom(dyn, 'h', x, y, scale));
    hs.forEach((h) => setOpacity(h, 0));
    await tween(420, (t) => hs.forEach((h) => setOpacity(h, t)));
    return hs;
  }

  /* Condition 0 — Absent (yeast): 2 Pyruvate -> 2 Ethanol + 2 CO2 + Energy */
  async function yeastFate() {
    const s = 0.94;
    const OX = 906;
    const ROWS = [440, 548];
    const { P, run } = enterPyruvates(OX, ROWS, 20, s);
    await run;
    await wait(360);

    await breakBonds(P.flatMap((p) => [findBond(p, 4, 6), findBond(p, 8, 9)]));
    burstSparks(OX + 54 * s, 494, 5, 28);

    const mv = [];
    P.forEach((p, k) => {
      const y = ROWS[k];
      mv.push([p.atoms[6], 1116, y]);
      mv.push([p.atoms[7], 1086, y]);
      mv.push([p.atoms[8], 1146, y]);
      mv.push([p.atoms[9], OX + 34 * s, y - 24 * s]);
    });
    await glideAtoms(mv, 1100);

    const nb1 = [];
    P.forEach((p) => {
      killBond(findBond(p, 6, 8));
      const b1 = createBond(dyn, p.atoms[6], p.atoms[8], 2, s);
      const b2 = createBond(dyn, p.atoms[4], p.atoms[9], 1, s);
      p.bonds.push(b1, b2);
      nb1.push(b1, b2);
    });
    await fadeBondsIn(nb1);
    await wait(340);

    const H = await Promise.all(
      ROWS.map((y) => spawnHydrogens([[OX + 62 * s, y], [OX + 14 * s, y + 46 * s]], s))
    );
    const nb2 = [];
    P.forEach((p, k) => {
      killBond(findBond(p, 4, 5));
      [
        createBond(dyn, p.atoms[4], p.atoms[5], 1, s),
        createBond(dyn, p.atoms[4], H[k][0], 1, s),
        createBond(dyn, p.atoms[5], H[k][1], 1, s)
      ].forEach((b) => { p.bonds.push(b); nb2.push(b); });
    });
    await fadeBondsIn(nb2);

    const l1 = svgText(cytoContent, 946, 382, 'prod-sublabel', '2 Ethanol', 'middle');
    const l2 = svgText(cytoContent, 1112, 382, 'prod-sublabel', '2 Carbon dioxide', 'middle');
    await fadeInEls([l1, l2], 380);

    return { bar: makeCardEnergyBar(cytoContent, 634), spark: [1100, 641, 5, 26] };
  }

  /* Condition 1 — Low (muscle cells): 2 Pyruvate -> 2 Lactic acid + Energy */
  async function muscleFate() {
    const s = 1.2;
    const OX = 966;
    const ROWS = [440, 550];
    const { P, run } = enterPyruvates(OX, ROWS, 22, s);
    await run;
    await wait(420);

    heatBonds(P.map((p) => findBond(p, 4, 5)));
    playGlow();
    await wait(440);

    const H = await Promise.all(
      ROWS.map((y) => spawnHydrogens([[OX + 34 * s, y - 24 * s], [OX + 18 * s, y + 48 * s]], s))
    );
    burstSparks(OX + 44 * s, 494, 5, 28);

    const nb = [];
    P.forEach((p, k) => {
      killBond(findBond(p, 4, 5));
      [
        createBond(dyn, p.atoms[4], p.atoms[5], 1, s),
        createBond(dyn, p.atoms[4], H[k][0], 1, s),
        createBond(dyn, p.atoms[5], H[k][1], 1, s)
      ].forEach((b) => { p.bonds.push(b); nb.push(b); });
    });
    await fadeBondsIn(nb);

    const l1 = svgText(cytoContent, 1025, 382, 'prod-sublabel', '2 Lactic acid', 'middle');
    await fadeInEls([l1], 380);

    return { bar: makeCardEnergyBar(cytoContent, 634), spark: [1100, 641, 5, 26] };
  }

  /* Condition 2 — Present (mitochondria): 2 Pyruvate + 6 O2 -> 6 CO2 + 6 H2O + Energy */
  async function aerobicFate() {
    const s = 0.9;
    const OX = 1326;
    const ROWS = [428, 496];
    const { P, run } = enterPyruvates(OX, ROWS, 24, s);

    /* Grab 6 live O2 dimers from lower cytoplasm */
    const usedIdx = [9, 10, 11, 12, 13, 14];
    const stagePts = [
      [1624, 412], [1692, 412],
      [1624, 456], [1692, 456],
      [1624, 500], [1692, 500]
    ];
    const O2 = usedIdx.map((idx, k) => {
      const spot = o2Spots[idx];
      setOpacity(spot.g, 0);
      const a = createAtom(dyn, 'o', spot.x - 8, spot.y, s);
      const b = createAtom(dyn, 'o', spot.x + 8, spot.y, s);
      return { a: a, b: b, bond: createBond(dyn, a, b, 2, s), k: k };
    });

    const o2Move = glideAtoms(
      O2.flatMap((o) => [
        [o.a, stagePts[o.k][0] - 11, stagePts[o.k][1]],
        [o.b, stagePts[o.k][0] + 11, stagePts[o.k][1]]
      ]),
      1300
    );
    await Promise.all([run, o2Move]);
    await wait(420);

    const allBonds = P.flatMap((p) => p.bonds.filter((b) => liveBonds.has(b))).concat(O2.map((o) => o.bond));
    await breakBonds(allBonds);
    burstSparks(1490, 462, 10, 48);

    const CO2 = [
      [1358, 422], [1442, 422], [1526, 422],
      [1358, 472], [1442, 472], [1526, 472]
    ];
    const W = [
      [1642, 418], [1702, 418], [1762, 418],
      [1642, 468], [1702, 468], [1762, 468]
    ];

    const mv = [];
    P.forEach((p, k) => [0, 4, 6].forEach((ci, n) => mv.push([p.atoms[ci], CO2[k * 3 + n][0], CO2[k * 3 + n][1]])));
    P.forEach((p, k) => [5, 7, 8].forEach((oi, n) => mv.push([p.atoms[oi], CO2[k * 3 + n][0] - 26, CO2[k * 3 + n][1]])));
    O2.forEach((o) => {
      mv.push([o.a, CO2[o.k][0] + 26, CO2[o.k][1]]);
      mv.push([o.b, W[o.k][0], W[o.k][1]]);
    });
    const hPos = W.flatMap((w) => [[w[0] - 12, w[1] + 10], [w[0] + 12, w[1] + 10]]);
    const Hs = P.flatMap((p) => [1, 2, 3, 9].map((i) => p.atoms[i]));
    Hs.forEach((h, i) => mv.push([h, hPos[i][0], hPos[i][1]]));

    await glideAtoms(mv, 1400);
    const extraH = await spawnHydrogens(hPos.slice(Hs.length), s);
    Hs.push.apply(Hs, extraH);

    const nb = [];
    const cAtoms = P.flatMap((p) => [0, 4, 6].map((i) => p.atoms[i]));
    const oLeft = P.flatMap((p) => [5, 7, 8].map((i) => p.atoms[i]));
    cAtoms.forEach((c, i) => {
      nb.push(createBond(dyn, c, oLeft[i], 2, s));
      nb.push(createBond(dyn, c, O2[i].a, 2, s));
    });
    O2.forEach((o, j) => {
      nb.push(createBond(dyn, o.b, Hs[j * 2], 1, s));
      nb.push(createBond(dyn, o.b, Hs[j * 2 + 1], 1, s));
    });
    await fadeBondsIn(nb);

    const eq = svgText(mitoContent, 1541, 366, 'aerobic-eq', '6 Carbon dioxide + 6 Water + Energy', 'middle');
    const l1 = svgText(mitoContent, 1442, 520, 'aerobic-sublabel', '6 Carbon dioxide', 'middle');
    const l2 = svgText(mitoContent, 1702, 520, 'aerobic-sublabel', '6 Water', 'middle');
    await fadeInEls([eq, l1, l2], 380);

    aerobicEnergyPill.hidden = false;
    return { aerobic: true, spark: [1730, 583, 14, 66] };
  }

  async function runFate() {
    running = true;
    playClick();
    setSliderActive(false);
    mainBtn.disabled = true;
    resetBtn.disabled = true;
    pyrDim.classList.add('is-dimmed');

    const cond = DATA.conditions[level];
    if (level < 2) {
      setVisible(arrowAnaerobic, true);
      setVisible(anaerobicLabel, true);
      anaerobicTitle.textContent = cond.prodTitle;
      anaerobicTitle.style.fontSize = cond.prodTitle.length > 26 ? '17.5px' : '22px';
      anaerobicSub.textContent = cond.prodSub;
      setVisible(anaerobicNode, true);
    } else {
      setVisible(arrowAerobic, true);
      setVisible(aerobicHeader, true);
    }

    await wait(460);

    const res = await (level === 0 ? yeastFate() : level === 1 ? muscleFate() : aerobicFate());
    if (res.aerobic) {
      burstSparks(res.spark[0], res.spark[1], res.spark[2], res.spark[3]);
      await tween(920, (t) => {
        aerobicEnergyFill.style.width = (100 * t).toFixed(1) + '%';
      });
    } else {
      setOpacity(res.bar.g, 1);
      burstSparks(res.spark[0], res.spark[1], res.spark[2], res.spark[3]);
      await tween(820, (t) => {
        res.bar.fill.setAttribute('width', (res.bar.w * cond.energyPct * t).toFixed(1));
      });
    }

    playDone();
    phase = 'done';
    setSliderActive(true);
    resetBtn.disabled = false;
    running = false;
    updateItext();
  }

  function pickDifferentLevel(prev) {
    let next;
    do { next = Math.floor(Math.random() * 3); } while (next === prev);
    return next;
  }

  function resetAll() {
    if (running) return;
    playClick();
    phase = 'start';
    clearProducts();
    setVisible(arrow1, false);
    setVisible(pyrNode, false);
    pyrDim.classList.remove('is-dimmed');
    gluNode.classList.remove('is-dimmed');
    setSliderActive(false);
    mainBtn.textContent = DATA.ui.btnGlucose;
    mainBtn.disabled = false;
    resetBtn.disabled = true;
    level = pickDifferentLevel(level);
    applyLevel();
    mainBtn.focus();
  }

  /* ---------- Insights Modal ---------- */
  function buildInsights() {
    insightsList.innerHTML = '';
    DATA.insights.forEach((html) => {
      const li = document.createElement('li');
      li.innerHTML = html;
      insightsList.appendChild(li);
    });
  }

  function syncModalBackdrop() {
    const anyOpen = !!modalStage.querySelector('.modal:not([hidden])');
    document.body.classList.toggle('has-modal', anyOpen);
  }

  function openInsights() {
    modalOpener = document.activeElement;
    modalInsights.hidden = false;
    insightsClose.focus();
  }

  function closeModals() {
    if (!modalInsights.hidden) {
      modalInsights.hidden = true;
      if (modalOpener && document.body.contains(modalOpener)) modalOpener.focus();
      modalOpener = null;
    }
  }

  const modalObserver = new MutationObserver(syncModalBackdrop);
  modalObserver.observe(modalStage, { attributes: true, attributeFilter: ['hidden'], subtree: true });

  /* ---------- Event Wiring ---------- */
  mainBtn.addEventListener('click', () => {
    if (running || phase === 'done') return;
    if (phase === 'start') stepOne();
    else runFate();
  });

  resetBtn.addEventListener('click', resetAll);
  o2Slider.addEventListener('input', (e) => changeLevel(Number(e.target.value)));
  stopBtns.forEach((btn) => btn.addEventListener('click', () => changeLevel(Number(btn.dataset.v))));

  insightsBtn.addEventListener('click', openInsights);
  insightsClose.addEventListener('click', closeModals);
  modalInsights.addEventListener('click', (e) => {
    if (e.target === modalInsights) closeModals();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalInsights.hidden) {
      e.preventDefault();
      closeModals();
    }
  });

  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);

  /* Hooks for how-to-play.js */
  window.GlucoseApp = {
    getPhase: () => phase,
    closeModals: closeModals,
    setPreviewButton: (label) => {
      if (label) mainBtn.textContent = label;
    },
    restoreButton: () => {
      mainBtn.textContent = phase === 'start' ? DATA.ui.btnGlucose : DATA.ui.btnPyruvate;
    },
    setTourSliderVisible: (on) => {
      if (on) sliderPanel.classList.remove('is-locked');
      else if (phase === 'start') sliderPanel.classList.add('is-locked');
    },
    /* Test / visual inspection helper (non-intrusive) */
    jumpToState: async function (targetPhase, targetLevel) {
      if (running) return;
      if (typeof targetLevel === 'number') level = targetLevel;
      clearProducts();
      if (targetPhase === 'start') {
        resetAll();
        return;
      }
      phase = 'pyruvate';
      gluNode.classList.add('is-dimmed');
      setVisible(arrow1, true);
      setVisible(pyrNode, true);
      pyrDim.classList.remove('is-dimmed');
      mainBtn.textContent = DATA.ui.btnPyruvate;
      mainBtn.disabled = false;
      resetBtn.disabled = false;
      setSliderActive(true);
      applyLevel();
      if (targetPhase === 'done') {
        await runFate();
      }
    }
  };

  /* ---------- Init ---------- */
  if (versionId && DATA.meta && DATA.meta.version) {
    versionId.textContent = DATA.meta.version;
  }
  buildInsights();
  layout();
  applyLevel();
}());

/* ==========================================================================
   A Journey to the Ocean Floor
   The picture is the design svg itself (index.html). Every position below is
   in its 1920x1080 units. Zoom scales #scene about the diver, so the diver
   always stays at its true place on the depth scale.
   ========================================================================== */
(function () {
  'use strict';

  const D = window.OCEAN_DATA;
  const $ = (id) => document.getElementById(id);
  const svg = $('master-svg');
  const scene = $('scene');
  const vessel = $('vessel');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => Math.round(n).toLocaleString('en-IN');
  const FRAME = { left: 35, top: 80, right: 1300, bottom: 977 };
  const SURFACE = 194.5;
  const MAX_DEPTH = 11000;
  const TOP = 19;       // vessel centre to the point its depth is read at, at the surface
  const REST = 20;      // vessel centre to the seabed when it rests there
  const EASE = 40;      // distance below the surface over which the reading point moves from top to base
  const MAX_ZOOM = 3;
  const DIVE_ZOOM = 1.7;

  /* ---------- depth scale and seabed ---------- */

  // straight-line lookup through [input, output] pairs
  const lerp = (pairs, v, i, o) => {
    if (v <= pairs[0][i]) return pairs[0][o];
    for (let k = 1; k < pairs.length; k += 1) {
      const a = pairs[k - 1]; const b = pairs[k];
      if (v <= b[i]) return a[o] + (b[o] - a[o]) * (v - a[i]) / (b[i] - a[i]);
    }
    return pairs[pairs.length - 1][o];
  };
  const depthAt = (y) => lerp(D.scale, y, 1, 0);
  const yOf = (d) => lerp(D.scale, d, 0, 1);

  // top of the ground at every x, sampled from the outline in the design
  const ground = new Array(1921).fill(Infinity);
  (function sampleGround() {
    const path = document.querySelector('#clippath-8 path');
    const len = path.getTotalLength();
    for (let s = 0; s <= len; s += 0.4) {
      const p = path.getPointAtLength(s);
      const x = Math.round(p.x);
      if (p.y < ground[x]) ground[x] = p.y;
    }
    for (let x = 1; x < 1920; x += 1) if (ground[x] === Infinity) ground[x] = ground[x - 1];
  }());
  const groundAt = (x) => ground[Math.round(clamp(x, 40, 1296))];

  const START = { x: 385.5, y: yOf(7) + TOP };
  let minX = 40;
  while (groundAt(minX) - REST < START.y) minX += 1;

  const state = {
    x: START.x, y: START.y, zoom: 1, zoomTo: 1, manualZoom: false,
    moved: false, sub: false, zone: null, open: null, seen: new Set()
  };

  function place(x, y) {
    state.x = clamp(x, minX, 1278);
    state.y = clamp(y, START.y - 2, groundAt(state.x) - REST);
  }

  // Depth depends only on how far down the vessel is, never on how near the coast
  // or seabed is. At the surface it is read at the top of the vessel; within the
  // first EASE units down this moves to its base, so a resting vessel reads the seabed depth.
  function currentDepth() {
    const t = clamp((state.y - START.y) / EASE, 0, 1);
    return depthAt(state.y - TOP + t * (TOP + REST));
  }

  /* ---------- living things ---------- */

  D.life.forEach((c) => {
    const el = document.querySelector(`.life[data-life="${c.id}"]`);
    const [dx, dy] = c.move || [0, 0];
    const b = el.getBBox();
    const hit = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    const box = { class: 'hit', x: b.x - 6, y: b.y - 6, width: b.width + 12, height: b.height + 12, rx: 10 };
    Object.keys(box).forEach((k) => hit.setAttribute(k, box[k]));
    el.appendChild(hit);
    el.setAttribute('transform', `translate(${dx} ${dy})`);
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', c.name);
    c.el = el;
    c.x = b.x + b.width / 2 + dx;
    c.y = b.y + b.height / 2 + dy;
    c.r = Math.max(b.width, b.height) / 2 + 9;
    el.addEventListener('click', () => openCard(c));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(c); }
    });
  });
  const ring = $('Ellipse_2');
  ring.style.display = 'none';

  /* ---------- zoom ---------- */

  function inView(c) {
    const x = state.x + (c.x - state.x) * state.zoomTo;
    const y = state.y + (c.y - state.y) * state.zoomTo;
    return x > FRAME.left + 30 && x < FRAME.right - 30 && y > FRAME.top + 30 && y < FRAME.bottom - 30;
  }

  function drawScene() {
    const z = state.zoom;
    scene.setAttribute('transform', `translate(${state.x * (1 - z)} ${state.y * (1 - z)}) scale(${z})`);
    vessel.setAttribute('transform', `translate(${state.x} ${state.y})`);
    svg.classList.toggle('is-zoomed', state.zoomTo > 1.02);
  }

  let zoomFrame = 0;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setZoom(z, now) {
    state.zoomTo = clamp(z, 1, MAX_ZOOM);
    $('zoom-in').classList.toggle('is-off', state.zoomTo >= MAX_ZOOM - 0.01);
    $('zoom-out').classList.toggle('is-off', state.zoomTo <= 1.01);
    cancelAnimationFrame(zoomFrame);
    if (now || still) { state.zoom = state.zoomTo; drawScene(); return; }
    let last = performance.now();
    const step = (t) => {
      state.zoom += (state.zoomTo - state.zoom) * (1 - Math.exp(-Math.max(0, t - last) / 220));
      last = t;
      if (Math.abs(state.zoomTo - state.zoom) < 0.004) state.zoom = state.zoomTo;
      drawScene();
      if (state.zoom !== state.zoomTo) zoomFrame = requestAnimationFrame(step);
    };
    drawScene();
    zoomFrame = requestAnimationFrame(step);
  }

  /* ---------- readings ---------- */

  const text = (id, value) => {
    const el = $(id);
    (el.tagName === 'text' ? el.querySelector('tspan') : el).textContent = value;
  };

  // a round-ended bar, like the ones in the design
  function bar(id, y, share) {
    const el = $(id);
    const w = 394 * clamp(share, 0, 1);
    el.style.display = w < 1 ? 'none' : '';
    const r = Math.min(5, w / 2);
    el.setAttribute('d', `M${1473 + r},${y}h${w - 2 * r}a${r},5 0 0 1 0,10h${2 * r - w}a${r},5 0 0 1 0,-10Z`);
  }

  function twoLines(value) {
    const first = $('r-cmp1').querySelector('tspan');
    const words = value.split(' ');
    let line = words.shift();
    while (words.length) {
      first.textContent = `${line} ${words[0]}`;
      if (first.getComputedTextLength() > 410) break;
      line += ` ${words.shift()}`;
    }
    first.textContent = line;
    text('r-cmp2', words.join(' '));
  }

  function sunlight(d) {
    if (d < 200) return [d < 60 ? 'Bright' : 'Fading', 1 - d / 250];
    if (d < 1000) return ['Very faint', 0.2 * (1 - (d - 200) / 800)];
    return ['None. Total darkness', 0];
  }

  function chips() {
    const box = $('chips');
    box.innerHTML = '';
    D.life.filter((c) => c.zone === state.zone.id).forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.name;
      b.classList.toggle('is-seen', state.seen.has(c.id));
      b.addEventListener('click', () => {
        openCard(c);
        if (!inView(c)) { state.manualZoom = true; setZoom(1); }
      });
      box.appendChild(b);
    });
    text('r-met', `You have met ${state.seen.size} of ${D.life.length} living things.`);
  }

  function itext(d) {
    const T = D.itext;
    let first = T.start;
    if (state.open) first = T.card;
    else if (d > 10800) first = T.floor;
    else if (state.moved) first = T.dive;
    text('itext-1', first);
    text('itext-2', state.open ? '' : T.tap);
    $('itext-1').setAttribute('y', state.open ? 138 : 118);
    $('Group_3214').style.display = state.moved ? 'none' : '';
  }

  let toastTimer;
  function toast(message) {
    const el = $('toast');
    clearTimeout(toastTimer);
    el.classList.toggle('is-on', !!message);
    $('itext-group').style.opacity = message ? 0 : 1;
    if (!message) return;
    el.textContent = message;
    toastTimer = setTimeout(() => toast(''), 4000);
  }

  function render(quiet) {
    const d = currentDepth();
    const shown = Math.min(MAX_DEPTH, d < 100 ? Math.round(d) : Math.round(d / 10) * 10);

    const sub = d > 300;
    if (sub !== state.sub) {
      state.sub = sub;
      $('drag-diver').style.display = sub ? 'none' : '';
      $('drag-submersible').style.display = sub ? '' : 'none';
      text('vessel-pre', sub ? 'You are in a ' : 'You are a ');
      text('vessel-name', sub ? 'submersible' : 'diver');
      vessel.setAttribute('aria-label', `${sub ? 'Submersible' : 'Diver'}. Use the arrow keys to move.`);
      if (!quiet) toast(sub ? D.toast.sub : D.toast.diver);
    }
    document.querySelector('.lamp').style.opacity = clamp((d - 200) / 700, 0, 1);

    text('r-depth', fmt(shown));
    vessel.setAttribute('aria-valuenow', shown);
    vessel.setAttribute('aria-valuetext', `${fmt(shown)} metres deep`);
    $('Group_131').setAttribute('transform', `translate(0 ${yOf(d) - SURFACE})`);

    const zone = D.zones.find((z) => d < z.max);
    if (zone !== state.zone) {
      state.zone = zone;
      text('r-zone', zone.name);
      text('r-zone2', zone.sci);
      document.querySelectorAll('.feature').forEach((f) => f.classList.toggle('is-on', f.dataset.feature === zone.feature));
      chips();
    }

    const [light, share] = sunlight(d);
    text('r-light', light);
    bar('Rectangle_138-2', 398, share);

    const t = lerp(D.temperature, d, 0, 1);
    text('r-temp', `About ${t >= 10 ? Math.round(t) : Math.round(t * 10) / 10} °C`);
    bar('Rectangle_139', 504, t / 28);

    const atm = 1 + d / 10;
    const kg = atm * 1.03;
    text('r-pres', `${fmt(atm)} times the pressure at the surface`);
    twoLines(`On each fingertip: about ${fmt(kg)} kg, like ${D.compare.find((c) => kg <= c[0])[1]} pressing down.`);

    // deep creatures stay dim until the submersible comes near
    D.life.forEach((c) => {
      if (!c.depth) return;
      const dist = Math.hypot(c.x - state.x, c.y - state.y);
      c.el.style.opacity = c === state.open ? 1 : clamp(1.25 - dist / 280, c.glow ? 0.6 : 0.3, 1);
    });

    itext(d);
    drawScene();
  }

  /* ---------- living thing card ---------- */

  const card = $('popup-animal-info');
  const CARD_H = 328;
  let opener = null;

  function openCard(c) {
    opener = document.activeElement;
    state.open = c;
    state.seen.add(c.id);
    text('card-name', c.name);
    text('card-kind', c.kind);
    text('card-where', `${D.zones.find((z) => z.id === c.zone).name}, ${c.where}`);
    const list = $('card-text');
    list.innerHTML = '';
    c.text.forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      list.appendChild(li);
    });
    card.style.display = '';
    // the card keeps its bottom edge from the design and grows upwards
    const h = list.offsetHeight;
    const total = 100 + h + 26;
    $('card-fo').setAttribute('height', h);
    $('Rectangle_140-2').querySelectorAll('rect').forEach((r, i) => r.setAttribute('height', total - i * 2));
    card.setAttribute('transform', `translate(0 ${CARD_H - total})`);

    const k = c.r / 38.7;
    ring.style.display = '';
    ring.setAttribute('transform', `translate(${c.x - 736.73 * k} ${c.y - 228.08 * k}) scale(${k})`);
    chips();
    render();
  }

  function closeCard() {
    if (!state.open) return;
    state.open = null;
    card.style.display = 'none';
    ring.style.display = 'none';
    render();
    if (opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
  }

  /* ---------- insights ---------- */

  const insights = $('popup-insights');
  const isInsights = () => insights.style.display !== 'none';
  function toggleInsights(show) {
    insights.style.display = show ? '' : 'none';
    (show ? $('Group_5791') : $('btn-insights')).focus({ preventScroll: true });
  }

  /* ---------- moving the diver ---------- */

  const toSvg = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  let grab = null;

  function moveTo(x, y) {
    state.moved = true;
    place(x, y);
    if (!state.manualZoom) {
      const want = currentDepth() > 12 ? DIVE_ZOOM : 1;
      if (want !== state.zoomTo) setZoom(want);
    }
    render();
  }

  vessel.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    vessel.focus({ preventScroll: true });
    const p = toSvg(e);
    grab = { id: e.pointerId, dx: state.x - p.x, dy: state.y - p.y };
    vessel.setPointerCapture(e.pointerId);
    vessel.classList.add('is-dragging');
  });
  vessel.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    const p = toSvg(e);
    moveTo(p.x + grab.dx, p.y + grab.dy);
  });
  const drop = (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    vessel.classList.remove('is-dragging');
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => vessel.addEventListener(type, drop));

  vessel.addEventListener('keydown', (e) => {
    const n = e.shiftKey ? 24 : 6;
    const step = { ArrowDown: [0, n], ArrowUp: [0, -n], ArrowLeft: [-n, 0], ArrowRight: [n, 0] }[e.key];
    if (!step) return;
    e.preventDefault();
    moveTo(state.x + step[0], state.y + step[1]);
  });

  /* ---------- buttons ---------- */

  const zoomBy = (f) => { state.manualZoom = true; setZoom(state.zoomTo * f); };

  function reset() {
    closeCard();
    toast('');
    state.moved = false;
    state.manualZoom = false;
    place(START.x, START.y);
    setZoom(1, true);
    render(true);
  }

  const ACTIONS = {
    help: () => { closeCard(); document.dispatchEvent(new CustomEvent('ocean:help')); },
    insights: () => toggleInsights(true),
    'close-insights': () => toggleInsights(false),
    'close-card': closeCard,
    'zoom-in': () => zoomBy(1.4),
    'zoom-out': () => zoomBy(1 / 1.4),
    reset
  };
  document.querySelectorAll('[data-act]').forEach((el) => {
    const run = ACTIONS[el.dataset.act];
    el.addEventListener('click', run);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); }
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (isInsights()) toggleInsights(false); else closeCard();
  });
  // the tour shows the whole picture
  document.addEventListener('ocean:overview', () => setZoom(1, true));

  render(true);
  setZoom(1, true);
}());

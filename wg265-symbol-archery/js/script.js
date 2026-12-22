/* ==========================================================================
   Symbol Archery (wg265) — Game Logic, Physics, SFX & Modal Management
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const PIVOT = { x: 960, y: 836.85 };
  const TIP_OFFSET = 127; /* distance from PIVOT to arrow tip when resting */
  const MAX_ANGLE_DEG = 65;
  const MAX_ANGLE_RAD = (MAX_ANGLE_DEG * Math.PI) / 180;
  const ARROW_SPEED = 1650; /* stage px/s */
  const HIT_RX = 92;
  const HIT_RY = 108;

  const BALLOON_SLOTS = [
    { x: 524, y: 288, skin: '#skin-gold',   phase: 0.0, color: '#e8b837' },
    { x: 960, y: 262, skin: '#skin-silver', phase: 2.1, color: '#efe2c1' },
    { x: 1396, y: 288, skin: '#skin-cream', phase: 4.2, color: '#ffe08c' }
  ];

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);

  /* DOM refs */
  const stage = $('stage');
  const modalStage = $('modal-stage');
  const playArea = $('play-area');
  const balloonsLayer = $('balloons-layer');
  const burstLayer = $('burst-layer');
  const cardLayer = $('card-layer');
  const aimLine = $('aim-line');
  const bowRot = $('bow-rot');
  const bowString = $('bow-string');
  const arrowRot = $('arrow-rot');
  const symText = $('sym-text');
  const itextEl = $('itext');
  const arrowsLeftEl = $('arrows-left');
  const feedbackBar = $('feedback-bar');
  const feedbackInner = $('feedback-inner');
  const doneOverlay = $('done-overlay');
  const helpBtn = $('help-btn');
  const insightsBtn = $('insights-btn');
  const resetBtn = $('reset-btn');
  const modalInsights = $('modal-insights');
  const insightsClose = $('insights-close');
  const insightsBody = $('insights-body');
  const insightsTitle = $('insights-title');
  const insightsSubtitle = $('insights-subtitle');
  const versionId = $('versionId');

  /* Game state */
  let stageScale = 1;
  let deck = [];
  let current = null;
  let balloons = []; /* { el, slot, item, x, y, alive, dead } */
  let angle = 0; /* radians, 0 = straight up, + = right */
  let phase = 'ready'; /* 'ready' | 'flying' | 'bouncing' | 'celebrate' | 'done' */
  let dragging = false;
  let enterStart = 0;
  let flight = null;
  let particles = [];
  let nextTimer = 0;
  let doneTimer = 0;
  let tourSavedDone = false;
  let modalOpener = null;
  let lastFrame = performance.now();

  /* ---------- Utilities ---------- */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k]));
    }
    return el;
  }

  function findByName(name) {
    const main = DATA.elements.find((e) => e.name === name);
    if (main) return main;
    if (DATA.extras[name]) {
      return { sym: DATA.extras[name], name: name, type: 'X' };
    }
    return null;
  }

  function lettersExplain(word, sym) {
    if (sym.length === 1) return 'first letter ' + sym;
    const second = sym[1];
    if (word.toLowerCase()[1] === second.toLowerCase()) {
      return 'first letter ' + sym[0] + ' + second letter ' + second;
    }
    return 'first letter ' + sym[0] + ' + ' + second + ', a letter that comes later in the name';
  }

  function buildExplanation(item) {
    let text;
    if (item.type === '1') {
      text = item.name + ' uses just its first letter, ' + item.sym + ', written capital.';
    } else if (item.type === 'L') {
      text = 'It comes from the Latin name ' + item.latin + ': ' + lettersExplain(item.latin, item.sym) + '.';
    } else {
      const cap = lettersExplain(item.name, item.sym);
      text = cap.charAt(0).toUpperCase() + cap.slice(1) + '.';
    }
    const note = DATA.notes[item.sym];
    return note ? text + ' ' + note : text;
  }

  function pickDistractors(item) {
    const spec = DATA.distractors[item.sym];
    let names;
    if (spec && Array.isArray(spec[0])) {
      names = spec.map((group) => group[Math.floor(Math.random() * group.length)]);
    } else if (spec) {
      names = shuffle(spec).slice(0, 2);
    } else {
      names = [];
    }
    const out = names.map(findByName).filter(Boolean);
    /* Fallback safeguard in case of missing entry */
    if (out.length < 2) {
      const pool = shuffle(DATA.elements.filter((e) => e.sym !== item.sym && !out.includes(e)));
      while (out.length < 2 && pool.length) out.push(pool.pop());
    }
    return out;
  }

  /* ---------- Stage Scaling ---------- */
  function layout() {
    const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    const ox = (window.innerWidth - STAGE_W * s) / 2;
    const oy = (window.innerHeight - STAGE_H * s) / 2;
    stageScale = s;
    const t = 'translate(' + ox + 'px, ' + oy + 'px) scale(' + s + ')';
    stage.style.transform = t;
    modalStage.style.transform = t;
    document.documentElement.style.setProperty('--s', String(s));
  }

  function toStagePoint(clientX, clientY) {
    const r = stage.getBoundingClientRect();
    return {
      x: (clientX - r.left) / (stageScale || 1),
      y: (clientY - r.top) / (stageScale || 1)
    };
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

  function playWhoosh() {
    const ac = getAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(240, t);
      o.frequency.exponentialRampToValueAtTime(88, t + 0.17);
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.2);
    } catch (_) {}
  }

  function playPop() {
    const ac = getAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const len = 0.13;
      const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3.8);
      }
      const src = ac.createBufferSource();
      const g = ac.createGain();
      src.buffer = buf;
      g.gain.value = 0.55;
      src.connect(g);
      g.connect(ac.destination);
      src.start(t);

      const o = ac.createOscillator();
      const og = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(520, t);
      o.frequency.exponentialRampToValueAtTime(880, t + 0.16);
      og.gain.setValueAtTime(0.16, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(og);
      og.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.21);
    } catch (_) {}
  }

  function playBuzz() {
    const ac = getAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(92, t + 0.26);
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.29);
    } catch (_) {}
  }

  function playMiss() {
    const ac = getAudio();
    if (!ac) return;
    try {
      const t = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(290, t);
      o.frequency.exponentialRampToValueAtTime(110, t + 0.28);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.31);
    } catch (_) {}
  }

  function playFanfare() {
    const ac = getAudio();
    if (!ac) return;
    try {
      const t0 = ac.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        const t = t0 + idx * 0.1;
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t);
        o.stop(t + 0.42);
      });
    } catch (_) {}
  }

  /* ---------- UI Helpers ---------- */
  function showFeedback(html, kind) {
    feedbackInner.innerHTML = html;
    feedbackBar.className = 'feedback-bar ' + (kind === 'ok' ? 'is-ok' : 'is-bad');
    feedbackBar.hidden = false;
  }

  function clearFeedback() {
    feedbackBar.hidden = true;
    feedbackInner.innerHTML = '';
  }

  function blinkItext() {
    itextEl.classList.remove('is-blink');
    void itextEl.offsetWidth;
    itextEl.classList.add('is-blink');
  }

  function updateCounter() {
    const remaining = deck.length + (current && phase !== 'celebrate' && phase !== 'done' ? 1 : 0);
    arrowsLeftEl.textContent = String(remaining);
  }

  function setBowAndArrowRest(rad) {
    const deg = (rad * 180) / Math.PI;
    bowRot.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' ' + PIVOT.x + ' ' + PIVOT.y + ')');
    bowString.setAttribute('y', '898.57');
    arrowRot.setAttribute('transform', 'translate(0 0) rotate(' + deg.toFixed(2) + ' ' + PIVOT.x + ' ' + PIVOT.y + ')');
    arrowRot.setAttribute('opacity', '1');
    arrowRot.style.visibility = 'visible';

    const dx = Math.sin(rad);
    const dy = -Math.cos(rad);
    const tipX = PIVOT.x + dx * TIP_OFFSET;
    const tipY = PIVOT.y + dy * TIP_OFFSET;
    aimLine.setAttribute('x1', tipX.toFixed(1));
    aimLine.setAttribute('y1', tipY.toFixed(1));
    aimLine.setAttribute('x2', (tipX + dx * 2400).toFixed(1));
    aimLine.setAttribute('y2', (tipY + dy * 2400).toFixed(1));
    aimLine.style.display = phase === 'ready' ? '' : 'none';
  }

  function setAimFromPoint(sx, sy) {
    const raw = Math.atan2(sx - PIVOT.x, Math.max(24, PIVOT.y - sy));
    angle = clamp(raw, -MAX_ANGLE_RAD, MAX_ANGLE_RAD);
    setBowAndArrowRest(angle);
  }

  /* ---------- Balloons & Overlays ---------- */
  function createBalloon(slotCfg, slotIndex, item) {
    const g = svgEl('g', {
      class: 'balloon',
      'data-slot': String(slotIndex),
      transform: 'translate(' + slotCfg.x + ' ' + (slotCfg.y + 80) + ')',
      opacity: '0'
    });

    const str = svgEl('path', {
      class: 'balloon-string',
      d: 'M0,122 C-12,140 12,158 0,176'
    });
    g.appendChild(str);

    const use = svgEl('use', { href: slotCfg.skin });
    g.appendChild(use);

    const fontSize = item.name.length >= 10 ? 27 : item.name.length >= 9 ? 29 : 32;
    const label = svgEl('text', {
      class: 'balloon-label',
      x: '0',
      y: '10',
      'font-size': String(fontSize)
    });
    label.textContent = item.name;
    g.appendChild(label);

    balloonsLayer.appendChild(g);
    return {
      el: g,
      slot: slotCfg,
      index: slotIndex,
      item: item,
      x: slotCfg.x,
      y: slotCfg.y,
      alive: true,
      dead: false
    };
  }

  function addWrongTag(b) {
    const tag = document.createElement('div');
    tag.className = 'wrong-tag';
    tag.style.left = b.x + 'px';
    tag.style.top = (b.slot.y + 148) + 'px';
    tag.textContent = b.item.sym;
    cardLayer.appendChild(tag);
  }

  function showAnswerCard(b) {
    const card = document.createElement('div');
    card.className = 'answer-card';
    card.style.left = b.x + 'px';
    card.style.top = b.y + 'px';

    const head = document.createElement('div');
    head.className = 'answer-card__head';
    head.textContent = b.item.sym;
    card.appendChild(head);

    const body = document.createElement('div');
    body.className = 'answer-card__body';

    const name = document.createElement('div');
    name.className = 'answer-card__name';
    name.textContent = b.item.name;
    body.appendChild(name);

    if (b.item.latin) {
      const latin = document.createElement('div');
      latin.className = 'answer-card__latin';
      latin.innerHTML = 'Latin: <strong>' + b.item.latin + '</strong>';
      body.appendChild(latin);
    }

    card.appendChild(body);
    cardLayer.appendChild(card);
  }

  function spawnConfetti(x, y, baseColor) {
    const palette = [baseColor, '#ffde00', '#ff7459', '#7bffaf', '#68fff5', '#ffffff'];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 220 + Math.random() * 240;
      const w = 10 + Math.random() * 8;
      const h = 8 + Math.random() * 7;
      const rect = svgEl('rect', {
        class: 'confetti-piece',
        x: String(-w / 2),
        y: String(-h / 2),
        width: String(w),
        height: String(h),
        rx: '2',
        fill: palette[i % palette.length]
      });
      burstLayer.appendChild(rect);
      particles.push({
        el: rect,
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 540,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.25
      });
    }
  }

  function clearParticles() {
    particles.forEach((p) => p.el.remove());
    particles = [];
    burstLayer.innerHTML = '';
  }

  /* ---------- Round Lifecycle ---------- */
  function loadRound(preserveFeedback) {
    clearTimeout(nextTimer);
    nextTimer = 0;
    flight = null;
    clearParticles();
    balloonsLayer.innerHTML = '';
    cardLayer.innerHTML = '';
    if (!preserveFeedback) clearFeedback();

    if (!deck.length) {
      showDoneOverlay();
      return;
    }

    current = deck.shift();
    const options = shuffle([current].concat(pickDistractors(current)));
    balloons = BALLOON_SLOTS.map((slotCfg, idx) => createBalloon(slotCfg, idx, options[idx]));

    symText.textContent = current.sym;
    phase = 'ready';
    angle = 0;
    enterStart = performance.now();
    setBowAndArrowRest(0);
    updateCounter();
  }

  function showDoneOverlay() {
    phase = 'done';
    current = null;
    aimLine.style.display = 'none';
    arrowRot.style.visibility = 'hidden';
    clearFeedback();
    updateCounter();
    doneOverlay.hidden = false;
    document.body.classList.add('has-done');
    playFanfare();
    resetBtn.focus();
  }

  function resetGame() {
    clearTimeout(nextTimer);
    clearTimeout(doneTimer);
    nextTimer = 0;
    doneTimer = 0;
    dragging = false;
    flight = null;
    closeModals();
    doneOverlay.hidden = true;
    document.body.classList.remove('has-done');
    deck = shuffle(DATA.elements);
    current = null;
    clearFeedback();
    blinkItext();
    loadRound(false);
  }

  /* ---------- Shooting & Collision ---------- */
  function shoot() {
    if (phase !== 'ready' || !current) return;
    phase = 'flying';
    aimLine.style.display = 'none';
    bowString.setAttribute('y', '890');
    playWhoosh();

    const dx = Math.sin(angle);
    const dy = -Math.cos(angle);
    flight = {
      mode: 'fly',
      tx: 0,
      ty: 0,
      vx: dx * ARROW_SPEED,
      vy: dy * ARROW_SPEED,
      angleDeg: (angle * 180) / Math.PI,
      spin: 0,
      age: 0,
      prevTipX: PIVOT.x + dx * TIP_OFFSET,
      prevTipY: PIVOT.y + dy * TIP_OFFSET
    };
  }

  function testBalloonHit(px, py) {
    for (let i = 0; i < balloons.length; i++) {
      const b = balloons[i];
      if (!b.alive || b.dead) continue;
      const nx = (px - b.x) / HIT_RX;
      const ny = (py - b.y) / HIT_RY;
      if (nx * nx + ny * ny <= 1) return b;
    }
    return null;
  }

  function onCorrectHit(b) {
    phase = 'celebrate';
    flight = null;
    b.alive = false;
    b.el.classList.add('is-popped');
    arrowRot.style.visibility = 'hidden';
    aimLine.style.display = 'none';

    playPop();
    spawnConfetti(b.x, b.y, b.slot.color);
    showAnswerCard(b);
    showFeedback(
      '<strong>Correct!</strong> ' + current.sym + ' = ' + current.name + '. ' + buildExplanation(current),
      'ok'
    );
    updateCounter();

    if (deck.length === 0) {
      doneTimer = setTimeout(showDoneOverlay, 1600);
    } else {
      nextTimer = setTimeout(() => {
        /* Keep green feedback visible until next drag? No, clear cleanly when next round loads
           unless user already interrupted by dragging. */
        if (phase === 'celebrate') loadRound(true);
      }, 3000);
    }
  }

  function onWrongHit(b) {
    phase = 'bouncing';
    b.dead = true;
    b.el.classList.add('is-dead');
    addWrongTag(b);
    playBuzz();

    showFeedback(
      '<strong>Not quite.</strong> ' + b.item.name + ' is ' + b.item.sym + '. ' + buildExplanation(b.item),
      'bad'
    );

    const dx = Math.sin(angle);
    const dy = -Math.cos(angle);
    flight.mode = 'bounce';
    flight.vx = -dx * 220 + (b.x < PIVOT.x ? -90 : 90);
    flight.vy = -dy * 120 - 160;
    flight.spin = b.x < PIVOT.x ? -420 : 420;
    flight.age = 0;
  }

  function onMissedShot() {
    flight = null;
    playMiss();
    showFeedback('<strong>Missed!</strong> Aim at a balloon and shoot again.', 'bad');
    phase = 'ready';
    setBowAndArrowRest(angle);
  }

  /* ---------- Animation Loop ---------- */
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    const tSec = now / 1000;

    /* Balloon gentle bobbing & round entrance float-up */
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const enterElapsed = now - enterStart;
    const enterT = reduced ? 1 : clamp(enterElapsed / 380, 0, 1);
    const enterEase = 1 - Math.pow(1 - enterT, 3);

    for (let i = 0; i < balloons.length; i++) {
      const b = balloons[i];
      if (!b.alive) continue;
      const bob = reduced ? 0 : Math.sin(tSec * 2.1 + b.slot.phase) * 9;
      const rise = (1 - enterEase) * 70;
      b.x = b.slot.x;
      b.y = b.slot.y + bob + rise;
      b.el.setAttribute('transform', 'translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ')');
      if (b.dead) {
        b.el.removeAttribute('opacity');
      } else {
        b.el.setAttribute('opacity', enterEase.toFixed(3));
      }
    }

    /* Arrow flight / bounce */
    if (flight) {
      if (flight.mode === 'fly') {
        const nextTx = flight.tx + flight.vx * dt;
        const nextTy = flight.ty + flight.vy * dt;
        const dx = Math.sin(angle);
        const dy = -Math.cos(angle);
        const tipX = PIVOT.x + nextTx + dx * TIP_OFFSET;
        const tipY = PIVOT.y + nextTy + dy * TIP_OFFSET;

        /* Sub-sample along segment to prevent tunneling */
        let hit = null;
        const steps = 6;
        for (let s = 1; s <= steps; s++) {
          const f = s / steps;
          const sx = flight.prevTipX + (tipX - flight.prevTipX) * f;
          const sy = flight.prevTipY + (tipY - flight.prevTipY) * f;
          hit = testBalloonHit(sx, sy);
          if (hit) break;
        }

        flight.tx = nextTx;
        flight.ty = nextTy;
        flight.prevTipX = tipX;
        flight.prevTipY = tipY;

        arrowRot.setAttribute(
          'transform',
          'translate(' + flight.tx.toFixed(1) + ' ' + flight.ty.toFixed(1) + ') rotate(' + flight.angleDeg.toFixed(2) + ' ' + PIVOT.x + ' ' + PIVOT.y + ')'
        );

        if (hit) {
          if (hit.item === current) onCorrectHit(hit);
          else onWrongHit(hit);
        } else if (tipX < -120 || tipX > STAGE_W + 120 || tipY < -140 || tipY > STAGE_H + 140) {
          onMissedShot();
        }
      } else if (flight.mode === 'bounce') {
        flight.age += dt;
        flight.vy += 1250 * dt;
        flight.tx += flight.vx * dt;
        flight.ty += flight.vy * dt;
        flight.angleDeg += flight.spin * dt;

        const op = clamp(1 - Math.max(0, flight.age - 0.35) / 0.4, 0, 1);
        arrowRot.setAttribute(
          'transform',
          'translate(' + flight.tx.toFixed(1) + ' ' + flight.ty.toFixed(1) + ') rotate(' + flight.angleDeg.toFixed(2) + ' ' + PIVOT.x + ' ' + PIVOT.y + ')'
        );
        arrowRot.setAttribute('opacity', op.toFixed(3));

        if (flight.age >= 0.78 || flight.ty > 520) {
          flight = null;
          phase = 'ready';
          setBowAndArrowRest(angle);
        }
      }
    }

    /* Confetti particles */
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.el.remove();
        particles.splice(i, 1);
        continue;
      }
      p.vy += 680 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const op = 1 - p.life / p.maxLife;
      p.el.setAttribute(
        'transform',
        'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + p.rot.toFixed(1) + ')'
      );
      p.el.setAttribute('opacity', op.toFixed(2));
    }

    requestAnimationFrame(tick);
  }

  /* ---------- Insights Modal ---------- */
  function buildInsightsModal() {
    const ins = DATA.insights;
    insightsTitle.textContent = ins.title;
    insightsSubtitle.textContent = ins.subtitle;
    insightsBody.innerHTML = '';

    ins.rules.forEach((rule) => {
      const card = document.createElement('section');
      card.className = 'rule-card rule-card--' + rule.kind;

      const top = document.createElement('div');
      top.className = 'rule-top';
      const h4 = document.createElement('h4');
      h4.textContent = rule.heading;
      const badge = document.createElement('span');
      badge.className = 'rule-badge';
      badge.textContent = rule.badge;
      top.appendChild(h4);
      top.appendChild(badge);
      card.appendChild(top);

      const p = document.createElement('p');
      p.className = 'rule-desc';
      p.textContent = rule.body;
      card.appendChild(p);

      if (rule.chips) {
        const wrap = document.createElement('div');
        wrap.className = 'sym-chips';
        rule.chips.forEach((ch) => {
          const el = document.createElement('span');
          el.className = 'sym-chip';
          el.innerHTML = '<b>' + ch.sym + '</b><span>' + ch.name + '</span>';
          wrap.appendChild(el);
        });
        card.appendChild(wrap);
      }

      if (rule.latinPairs) {
        const grid = document.createElement('div');
        grid.className = 'latin-grid';
        rule.latinPairs.forEach((lp) => {
          const item = document.createElement('div');
          item.className = 'latin-item';
          item.innerHTML =
            '<span class="latin-sym">' + lp.sym + '</span>' +
            '<span class="latin-text">' +
              '<span class="latin-en">' + lp.name + '</span>' +
              '<span class="latin-src">' + lp.latin + '</span>' +
            '</span>';
          grid.appendChild(item);
        });
        card.appendChild(grid);
      }

      insightsBody.appendChild(card);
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
  playArea.addEventListener('pointerdown', (e) => {
    if (document.body.classList.contains('has-modal')) return;
    if (phase === 'celebrate' && deck.length > 0) {
      /* Allow teacher to start next round immediately by dragging */
      loadRound(false);
    }
    if (phase !== 'ready') return;
    dragging = true;
    itextEl.classList.remove('is-blink');
    clearFeedback();
    getAudio();
    try { playArea.setPointerCapture(e.pointerId); } catch (_) {}
    const pt = toStagePoint(e.clientX, e.clientY);
    setAimFromPoint(pt.x, pt.y);
  });

  playArea.addEventListener('pointermove', (e) => {
    if (!dragging || phase !== 'ready') return;
    const pt = toStagePoint(e.clientX, e.clientY);
    setAimFromPoint(pt.x, pt.y);
  });

  playArea.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    if (phase === 'ready') shoot();
  });

  playArea.addEventListener('pointercancel', () => {
    dragging = false;
  });

  resetBtn.addEventListener('click', resetGame);
  insightsBtn.addEventListener('click', openInsights);
  insightsClose.addEventListener('click', closeModals);
  modalInsights.addEventListener('click', (e) => {
    if (e.target === modalInsights) closeModals();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalInsights.hidden) {
      e.preventDefault();
      closeModals();
      return;
    }
    if (document.body.classList.contains('has-modal')) return;
    if ($('tour').classList.contains('is-open')) return;
    if (e.target.tagName === 'BUTTON') return;

    if (phase === 'ready') {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        itextEl.classList.remove('is-blink');
        clearFeedback();
        angle = clamp(angle - (4 * Math.PI) / 180, -MAX_ANGLE_RAD, MAX_ANGLE_RAD);
        setBowAndArrowRest(angle);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        itextEl.classList.remove('is-blink');
        clearFeedback();
        angle = clamp(angle + (4 * Math.PI) / 180, -MAX_ANGLE_RAD, MAX_ANGLE_RAD);
        setBowAndArrowRest(angle);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        clearFeedback();
        shoot();
      }
    }
  });

  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);
  itextEl.addEventListener('animationend', () => itextEl.classList.remove('is-blink'));

  /* Hooks for how-to-play.js */
  window.SymbolArcheryApp = {
    closeModals: closeModals,
    prepareForTour: function () {
      closeModals();
      tourSavedDone = !doneOverlay.hidden;
      if (tourSavedDone) {
        doneOverlay.hidden = true;
        document.body.classList.remove('has-done');
      }
    },
    restoreAfterTour: function () {
      if (tourSavedDone) {
        doneOverlay.hidden = false;
        document.body.classList.add('has-done');
        tourSavedDone = false;
      }
    },
    getHelpButton: function () { return helpBtn; }
  };

  /* ---------- Init ---------- */
  if (versionId && DATA.meta && DATA.meta.version) {
    versionId.textContent = DATA.meta.version;
  }
  buildInsightsModal();
  layout();
  deck = shuffle(DATA.elements);
  blinkItext();
  loadRound(false);
  requestAnimationFrame((t) => {
    lastFrame = t;
    requestAnimationFrame(tick);
  });
}());

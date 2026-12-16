/* ==========================================================================
   How to play: a guided tour opened by the Help button (same engine as wg255).
   Works in viewport coordinates, so it is independent of the stage scale.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const stageEl = $('#stage');
  const HAND = '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#0d2c47" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let stepIndex = 0;
  let token = 0;
  let steps = [];
  let opener = null;

  /* ---------- helpers ---------- */

  const scale = () => stageEl.getBoundingClientRect().width / 1920;
  const wait = (ms, tok) => new Promise((resolve, reject) => setTimeout(() => (tok === token ? resolve() : reject(new Error('cancel'))), ms));
  // SVG elements have no offsetParent, so they count as visible when they have a box
  const visible = (el) => el && (el instanceof SVGElement ? el.getClientRects().length > 0 : el.offsetParent !== null);
  const centre = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  // Box around the visible elements and everything inside them (absolutely
  // positioned children can stick out of a parent that reports a smaller box).
  function unionRect(els) {
    const list = els.filter(visible);
    if (!list.length) return null;
    let l = 1e9; let t = 1e9; let r = -1e9; let b = -1e9;
    list.forEach((root) => {
      [root, ...$$('*', root)].forEach((el) => {
        if (el.closest('defs')) return;
        const x = el.getBoundingClientRect();
        if (!x.width || !x.height) return;
        l = Math.min(l, x.left); t = Math.min(t, x.top); r = Math.max(r, x.right); b = Math.max(b, x.bottom);
      });
    });
    if (l > r) return null;
    return { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t };
  }

  function make(cls, pt, html) {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html || '';
    el.style.left = `${pt.x}px`;
    el.style.top = `${pt.y}px`;
    layer.appendChild(el);
    return el;
  }

  const ripple = (pt) => {
    const r = make('tour-ripple', pt);
    setTimeout(() => r.remove(), 700);
  };

  const slide = (el, a, b, duration) => el.animate(
    [{ left: `${a.x}px`, top: `${a.y}px` }, { left: `${b.x}px`, top: `${b.y}px` }],
    { duration, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
  );

  function clearDemo() {
    layer.innerHTML = '';
    $$('.tour-lift, .tour-pop').forEach((el) => el.classList.remove('tour-lift', 'tour-pop'));
  }

  /* ---------- animated demos (each loops until the step changes) ---------- */

  // Move the hand to a point and press it, over and over.
  async function tapLoop(tok, getPoints) {
    try {
      while (true) {
        const pts = getPoints();
        const first = pts[0];
        const hand = make('tour-hand', { x: first.x + 70, y: first.y + 60 }, HAND);
        let prev = { x: first.x + 70, y: first.y + 60 };
        for (const p of pts) {
          slide(hand, prev, p, 650);
          await wait(700, tok);
          hand.classList.add('is-press');
          ripple(p);
          await wait(200, tok);
          hand.classList.remove('is-press');
          prev = p;
          await wait(500, tok);
        }
        await wait(700, tok);
        layer.innerHTML = '';
        await wait(400, tok);
      }
    } catch (e) { /* step changed */ }
  }

  // Briefly pulse each element in turn.
  async function popLoop(tok, getEls) {
    try {
      while (true) {
        const els = getEls();
        for (const el of els) {
          el.classList.remove('tour-pop');
          void el.getBoundingClientRect();
          el.classList.add('tour-pop');
          await wait(260, tok);
        }
        await wait(1300, tok);
        els.forEach((el) => el.classList.remove('tour-pop'));
      }
    } catch (e) { /* step changed */ }
  }

  // Press and slide the hand from one point to another (a slider drag).
  async function slideLoop(tok, getFrom, getTo) {
    try {
      while (true) {
        const from = getFrom(); const to = getTo();
        const hand = make('tour-hand', { x: from.x + 60, y: from.y + 50 }, HAND);
        slide(hand, { x: from.x + 60, y: from.y + 50 }, from, 500);
        await wait(560, tok);
        hand.classList.add('is-press');
        ripple(from);
        slide(hand, from, to, 1800);
        await wait(1880, tok);
        hand.classList.remove('is-press');
        await wait(900, tok);
        layer.innerHTML = '';
        await wait(400, tok);
      }
    } catch (e) { /* step changed */ }
  }

  /* ---------- tour steps per screen ---------- */

  const els = (sel) => $$(sel).filter(visible);
  const at = (sel) => centre(els(sel)[0]);

  const HOME_STEP = {
    title: 'Home and sound',
    text: 'Tap <b>Home</b> to go back to the two sessions. Tap the <b>speaker</b> to turn the sounds on or off.',
    target: () => unionRect([$('#homeBtn'), $('#soundBtn')]),
    anim: (tok) => popLoop(tok, () => [$('#homeBtn'), $('#soundBtn')])
  };

  const STEPS = {
    intro: [
      {
        title: 'Hear the words',
        text: 'Tap a word to hear the sound it names.',
        target: () => unionRect(els('#introChips .chip')),
        anim: (tok) => tapLoop(tok, () => els('#introChips .chip').slice(0, 2).map(centre))
      },
      {
        title: 'Go in',
        text: 'Tap <b>Enter the studio</b> to begin.',
        target: () => unionRect([$('#enterBtn')]),
        anim: (tok) => tapLoop(tok, () => [at('#enterBtn')])
      }
    ],
    teach: [
      {
        title: 'Warm up',
        text: 'Read what onomatopoeia means, then tap <b>Got it — let’s play</b>.',
        target: () => unionRect([$('#teachBtn')]),
        anim: (tok) => tapLoop(tok, () => [at('#teachBtn')])
      }
    ],
    home: [
      {
        title: 'Choose a session',
        text: 'Tap a session to open it. You can play them in any order. A tick marks a session you have finished.',
        target: () => unionRect(els('.session-btn')),
        anim: (tok) => tapLoop(tok, () => [at('#session0')])
      }
    ],
    'gate-spot': [
      {
        title: 'Start the session',
        text: 'Read what to do, then tap <b>Begin</b>.',
        target: () => unionRect(els('.begin-btn')),
        anim: (tok) => tapLoop(tok, () => [at('.begin-btn')])
      },
      HOME_STEP
    ],
    'gate-poem': [
      {
        title: 'Choose a clock',
        text: 'Tap how much time you want for each poem.',
        target: () => unionRect(els('.clock')),
        anim: (tok) => tapLoop(tok, () => els('.clock').map(centre))
      },
      {
        title: 'Start the session',
        text: 'Tap <b>Begin</b> to open the first poem.',
        target: () => unionRect(els('.begin-btn')),
        anim: (tok) => tapLoop(tok, () => [at('.begin-btn')])
      },
      HOME_STEP
    ],
    spot: [
      {
        title: 'Spot the sound word',
        text: 'Read the line and tap the one word that copies a sound. A wrong word turns red, so try again.',
        target: () => unionRect([$('#sentence')]),
        anim: (tok) => popLoop(tok, () => els('#sentence .word'))
      },
      {
        title: 'Your score',
        text: 'Right answers on the first try score more. Three or more in a row gives you a combo.',
        target: () => unionRect([$('#progress'), $('.score')]),
        anim: null
      },
      HOME_STEP
    ],
    poem: [
      {
        title: 'Pick a word',
        text: 'Tap a word to choose it. It gets a blue ring.',
        target: () => unionRect(els('#bank .chip')),
        anim: (tok) => tapLoop(tok, () => [at('#bank .chip')])
      },
      {
        title: 'Fill a blank',
        text: 'Now tap the blank that word completes. A right word turns green and plays its sound.',
        target: () => unionRect([$('#poem')]),
        anim: (tok) => tapLoop(tok, () => [at('#poem .blank')])
      },
      {
        title: 'Beat the clock',
        text: 'Finish before the bar runs out to earn a speed bonus. The clock is paused while you read this.',
        show: () => visible($('#timer')),
        target: () => unionRect([$('#timer')]),
        anim: null
      },
      HOME_STEP
    ]
  };

  /* ---------- card placement and rendering ---------- */

  function placeCard(rect) {
    const m = 12; const gap = 18; const W = innerWidth; const H = innerHeight;
    const cw = card.offsetWidth; const ch = card.offsetHeight;
    let top; let left;
    if (!rect) {
      left = (W - cw) / 2;
      top = (H - ch) / 2;
    } else {
      left = rect.left + rect.width / 2 - cw / 2;
      if (rect.bottom + gap + ch <= H - m) top = rect.bottom + gap;
      else if (rect.top - gap - ch >= m) top = rect.top - gap - ch;
      else {
        // no room above or below: sit beside the highlighted area
        top = Math.min(H - ch - m, Math.max(m, rect.top + 20));
        left = rect.left + rect.width / 2 < W / 2 ? W - cw - m - 16 : m + 16;
      }
    }
    card.style.left = `${Math.max(m, Math.min(W - cw - m, left))}px`;
    card.style.top = `${Math.max(m, Math.min(H - ch - m, top))}px`;
  }

  function go(index) {
    stepIndex = index;
    const tok = ++token;
    clearDemo();
    const step = steps[index];
    const rect = step.target();
    const pad = 10;
    if (rect) {
      spot.hidden = false;
      Object.assign(spot.style, {
        left: `${rect.left - pad}px`, top: `${rect.top - pad}px`,
        width: `${rect.width + pad * 2}px`, height: `${rect.height + pad * 2}px`
      });
    } else {
      spot.hidden = true;
    }
    $('#tourCount').textContent = `Step ${index + 1} of ${steps.length}`;
    $('#tourTitle').textContent = step.title;
    $('#tourText').innerHTML = step.text;
    $('#tourBack').hidden = index === 0;
    $('#tourNext').textContent = index === steps.length - 1 ? 'Got it' : 'Next';
    $('#tourDots').innerHTML = steps.map((_, k) => `<i class="${k === index ? 'on' : ''}"></i>`).join('');
    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    placeCard(rect);
    if (step.anim) step.anim(tok);
  }

  function open() {
    steps = (STEPS[stageEl.dataset.screen] || []).filter((s) => !s.show || s.show());
    if (!steps.length) return;
    document.dispatchEvent(new CustomEvent('tour:open'));
    opener = document.activeElement;
    tour.classList.add('is-open', 'no-anim');
    tour.setAttribute('aria-hidden', 'false');
    go(0);
    requestAnimationFrame(() => requestAnimationFrame(() => tour.classList.remove('no-anim')));
    $('#tourNext').focus();
  }

  function close() {
    token++;
    clearDemo();
    tour.classList.remove('is-open');
    document.dispatchEvent(new CustomEvent('tour:close'));
    tour.setAttribute('aria-hidden', 'true');
    if (opener && document.body.contains(opener)) opener.focus();
  }

  $('#tourSkip').addEventListener('click', close);
  $('#tourBack').addEventListener('click', () => { if (stepIndex > 0) go(stepIndex - 1); });
  $('#tourNext').addEventListener('click', () => (stepIndex < steps.length - 1 ? go(stepIndex + 1) : close()));
  document.addEventListener('keydown', (event) => {
    if (!tour.classList.contains('is-open')) return;
    if (event.key === 'Escape') { event.stopImmediatePropagation(); close(); }
    if (event.key === 'ArrowRight') $('#tourNext').click();
    if (event.key === 'ArrowLeft') $('#tourBack').click();
  }, true);
  let resizeTimer;
  window.addEventListener('resize', () => {
    if (!tour.classList.contains('is-open')) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => go(stepIndex), 150);
  });

  document.addEventListener('tour:help', open);
}());

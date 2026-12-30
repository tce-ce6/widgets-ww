/* Guided spotlight tour for wg279 Homophone Pairs (inner screens only). */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const stage = $('#stage');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAND =
    '<svg viewBox="0 0 24 24" width="38" height="38"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff2e1" stroke="#44200e" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let stepIndex = 0;
  let token = 0;
  let steps = [];
  let opener = null;

  const isVisible = (el) => el && el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden';

  const rectOf = (sel) => {
    const el = typeof sel === 'string' ? $(sel) : sel;
    if (!isVisible(el)) return null;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  };

  const unionRect = (sel) => {
    const els = $$(sel).filter(isVisible);
    if (!els.length) return null;
    let l = Infinity;
    let t = Infinity;
    let r = -Infinity;
    let b = -Infinity;
    els.forEach((el) => {
      const x = el.getBoundingClientRect();
      if (!x.width || !x.height) return;
      l = Math.min(l, x.left);
      t = Math.min(t, x.top);
      r = Math.max(r, x.right);
      b = Math.max(b, x.bottom);
    });
    return l < r ? { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t } : null;
  };

  const centreOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const wait = (ms, tok) =>
    new Promise((resolve, reject) => setTimeout(() => (tok === token ? resolve() : reject(new Error('cancel'))), ms));

  const make = (cls, pt, html) => {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html || '';
    el.style.left = `${pt.x}px`;
    el.style.top = `${pt.y}px`;
    layer.appendChild(el);
    return el;
  };

  const ripple = (pt) => {
    const r = make('tour-ripple', pt);
    setTimeout(() => r.remove(), 700);
  };

  const slide = (el, a, b, duration) =>
    el.animate(
      [
        { left: `${a.x}px`, top: `${a.y}px` },
        { left: `${b.x}px`, top: `${b.y}px` }
      ],
      { duration, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
    );

  const clearDemo = () => {
    layer.innerHTML = '';
  };

  async function tapLoop(tok, getPoints) {
    try {
      while (true) {
        const pts = getPoints().filter(Boolean);
        if (!pts.length) return;
        const hand = make('tour-hand', { x: pts[0].x + 56, y: pts[0].y + 46 }, HAND);
        let prev = { x: pts[0].x + 56, y: pts[0].y + 46 };
        for (const pt of pts) {
          slide(hand, prev, pt, 560);
          await wait(620, tok);
          hand.classList.add('is-press');
          ripple(pt);
          await wait(220, tok);
          hand.classList.remove('is-press');
          prev = pt;
          await wait(480, tok);
        }
        await wait(650, tok);
        layer.innerHTML = '';
        await wait(350, tok);
      }
    } catch (err) {
      // Stopped when step changes or tour closes.
    }
  }

  const tapAll = (selectors) => (tok) =>
    tapLoop(tok, () => selectors.map((s) => {
      const el = $(s);
      return isVisible(el) ? centreOf(el) : null;
    }));

  const step = (title, text, targetFn, taps) => ({
    title,
    text,
    target: targetFn,
    anim: taps && taps.length ? tapAll(taps) : null
  });

  const STEPS = {
    match: [
      step('Reveal a word', 'Tap any picture card to see its word.', () => rectOf('#matchGrid .hcard:first-child'), ['#matchGrid .hcard:first-child']),
      step('Match a pair', 'Tap two revealed words that sound the same to match them.', () => unionRect('#matchGrid .hcard'), ['#matchGrid .hcard:nth-child(1)', '#matchGrid .hcard:nth-child(2)']),
      step('Track your round', 'See which round you are on and your current step here.', () => rectOf('#roundBadge')),
      step('Go to sentences', 'When all 3 pairs are matched, tap here to move on.', () => rectOf('#matchNextBtn'), ['#matchNextBtn'])
    ],
    sentences: [
      step('Read the sentence', 'Read the sentence carefully and look at the blank space.', () => rectOf('#sentenceStrip')),
      step('Choose the right word', 'Tap the word card whose meaning fits the sentence.', () => unionRect('#sentenceOpts .opt-card'), ['#sentenceOpts .opt-card:first-child']),
      step('Check your progress', 'Each square shows one sentence in this round.', () => rectOf('#sentenceDots')),
      step('Move on', 'After a correct answer, tap here to continue.', () => rectOf('#sentenceNextBtn'), ['#sentenceNextBtn'])
    ],
    results: [
      step('All 18 pairs', 'Here are all the homophone pairs you learnt across the 6 rounds.', () => rectOf('#recapGrid')),
      step('Play again', 'Tap here to start again from Round 1 with shuffled cards.', () => rectOf('#playAgainBtn'), ['#playAgainBtn'])
    ]
  };

  const currentSteps = () => (STEPS[stage.dataset.screen] || []).filter((item) => item.target());

  const placeCard = (rect) => {
    const margin = 14;
    const gap = 18;
    const w = window.innerWidth;
    const h = window.innerHeight;
    card.style.width = '';
    let cw = card.offsetWidth;
    let ch = card.offsetHeight;
    let left;
    let top;

    if (!rect) {
      left = (w - cw) / 2;
      top = (h - ch) / 2;
    } else {
      left = rect.left + rect.width / 2 - cw / 2;
      if (rect.bottom + gap + ch <= h - margin) {
        top = rect.bottom + gap;
      } else if (rect.top - gap - ch >= margin) {
        top = rect.top - gap - ch;
      } else {
        const sideSpace = Math.max(rect.left, w - rect.right) - gap - margin;
        if (sideSpace < cw && sideSpace >= 260) {
          card.style.width = `${sideSpace}px`;
          cw = sideSpace;
          ch = card.offsetHeight;
        }
        top = Math.min(h - ch - margin, Math.max(margin, rect.top + 16));
        left = rect.left + rect.width / 2 < w / 2 ? rect.right + gap : rect.left - gap - cw;
      }
    }

    card.style.left = `${Math.max(margin, Math.min(w - cw - margin, left))}px`;
    card.style.top = `${Math.max(margin, Math.min(h - ch - margin, top))}px`;
  };

  const go = (index) => {
    stepIndex = index;
    token += 1;
    const tok = token;
    clearDemo();
    const item = steps[index];
    const rect = item.target();
    const pad = 10;

    if (rect) {
      spot.hidden = false;
      Object.assign(spot.style, {
        left: `${rect.left - pad}px`,
        top: `${rect.top - pad}px`,
        width: `${rect.width + pad * 2}px`,
        height: `${rect.height + pad * 2}px`
      });
    } else {
      spot.hidden = true;
    }

    $('#tourCount').textContent = `Step ${index + 1} / ${steps.length}`;
    $('#tourTitle').textContent = item.title;
    $('#tourText').textContent = item.text;
    $('#tourBack').hidden = index === 0;
    $('#tourNext').textContent = index === steps.length - 1 ? 'Got it' : 'Next';
    $('#tourDots').innerHTML = steps.map((_, i) => `<i class="${i === index ? 'on' : ''}"></i>`).join('');

    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    placeCard(rect);

    if (item.anim && !reduceMotion) item.anim(tok);
  };

  const open = () => {
    steps = currentSteps();
    if (!steps.length) return;
    opener = document.activeElement;
    tour.classList.add('is-open', 'no-anim');
    tour.setAttribute('aria-hidden', 'false');
    stage.inert = true;
    go(0);
    requestAnimationFrame(() => requestAnimationFrame(() => tour.classList.remove('no-anim')));
    $('#tourNext').focus({ preventScroll: true });
  };

  const close = () => {
    token += 1;
    clearDemo();
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    stage.inert = false;
    if (opener && document.body.contains(opener)) opener.focus({ preventScroll: true });
  };

  $('#helpBtn').addEventListener('click', open);
  $('#tourSkip').addEventListener('click', close);
  $('#tourBack').addEventListener('click', () => {
    if (stepIndex > 0) go(stepIndex - 1);
  });
  $('#tourNext').addEventListener('click', () => {
    if (stepIndex < steps.length - 1) go(stepIndex + 1);
    else close();
  });

  document.addEventListener('keydown', (event) => {
    if (!tour.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.stopImmediatePropagation();
      close();
    }
    if (event.key === 'ArrowRight') $('#tourNext').click();
    if (event.key === 'ArrowLeft' && !$('#tourBack').hidden) $('#tourBack').click();
  }, true);

  window.addEventListener('resize', () => {
    if (tour.classList.contains('is-open')) go(stepIndex);
  });
}());

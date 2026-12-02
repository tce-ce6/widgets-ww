/* Guided Help tour for Find the Market Price (wg184). */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);

  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const stage = $('#stage');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAND = '<svg viewBox="0 0 24 24" width="44" height="44"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#0c3500" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let stepIndex = 0;
  let token = 0;
  let steps = [];
  let opener = null;

  const wait = (ms, tok) => new Promise((resolve, reject) =>
    setTimeout(() => tok === token ? resolve() : reject(new Error('cancel')), ms));

  const shown = (el) => el && !el.hidden && !el.closest('[hidden]');

  const rectOf = (selector) => {
    const el = $(selector);
    if (!shown(el)) return null;
    const r = el.getBoundingClientRect();
    return r.width && r.height ? r : null;
  };

  const union = (selectors) => {
    const rects = selectors.map(rectOf).filter(Boolean);
    if (!rects.length) return null;
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };

  const centre = (selector) => {
    const el = $(selector);
    if (!shown(el) || el.disabled) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  /* Point along a range input, from 0 (left end) to 1 (right end). */
  const along = (selector, k) => {
    const el = $(selector);
    if (!shown(el)) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * k, y: r.top + r.height / 2 };
  };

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
    const el = make('tour-ripple', pt);
    setTimeout(() => el.remove(), 700);
  };

  const slide = (el, from, to, duration) => el.animate([
    { left: `${from.x}px`, top: `${from.y}px` },
    { left: `${to.x}px`, top: `${to.y}px` }
  ], { duration, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });

  function clearDemo() {
    layer.innerHTML = '';
  }

  /** The hand taps each point in turn, then starts over. */
  async function tapLoop(tok, getPoints) {
    try {
      while (true) {
        const points = getPoints().filter(Boolean);
        if (!points.length) return;
        const first = points[0];
        const hand = make('tour-hand', { x: first.x + 70, y: first.y + 60 }, HAND);
        let previous = { x: first.x + 70, y: first.y + 60 };
        for (const point of points) {
          slide(hand, previous, point, 650);
          await wait(700, tok);
          hand.classList.add('is-press');
          ripple(point);
          await wait(200, tok);
          hand.classList.remove('is-press');
          previous = point;
          await wait(500, tok);
        }
        await wait(700, tok);
        layer.innerHTML = '';
        await wait(400, tok);
      }
    } catch (error) {
      // A step change cancels this loop.
    }
  }

  /** The hand presses a slider thumb and drags it from one point to another. */
  async function dragLoop(tok, getPath) {
    try {
      while (true) {
        const path = getPath();
        if (!path || !path[0] || !path[1]) return;
        const [from, to] = path;
        const hand = make('tour-hand', { x: from.x + 70, y: from.y + 60 }, HAND);
        slide(hand, { x: from.x + 70, y: from.y + 60 }, from, 600);
        await wait(650, tok);
        hand.classList.add('is-press');
        ripple(from);
        await wait(200, tok);
        slide(hand, from, to, 1100);
        await wait(1150, tok);
        hand.classList.remove('is-press');
        await wait(900, tok);
        layer.innerHTML = '';
        await wait(400, tok);
      }
    } catch (error) {
      // A step change cancels this loop.
    }
  }

  const TOOLS_STEP = {
    title: 'Reset and Insights',
    text: 'Tap <b>Insights</b> for a short note on shortages and surpluses. Tap <b>Reset</b> to start again.',
    target: () => union(['#resetBtn', '#insightsBtn']),
    anim: (tok) => tapLoop(tok, () => [centre('#insightsBtn')])
  };

  const GRAPH_STEP = (text) => ({
    title: 'Read the graph',
    text,
    target: () => rectOf('.graph-card'),
    anim: null
  });

  const FIND_STEPS = [
    {
      title: 'Test a price',
      text: 'Drag the slider to choose a price per plate, from ₹20 to ₹100.',
      target: () => rectOf('#sliderCard') || rectOf('#board'),
      anim: (tok) => dragLoop(tok, () => [along('#priceSlider', 0.4), along('#priceSlider', 0.65)])
    },
    {
      title: 'Watch the market board',
      text: 'Compare what buyers want (<b>Qd</b>) with what sellers offer (<b>Qs</b>) at your price.',
      target: () => rectOf('#board'),
      anim: null
    },
    {
      title: 'Open the market',
      text: 'Tap <b>Open the market at this price</b> to run a day. When Qs = Qd, the market clears.',
      target: () => rectOf('#openBtn') || rectOf('#toExplainBtn'),
      anim: (tok) => tapLoop(tok, () => [centre('#openBtn') || centre('#toExplainBtn')])
    },
    GRAPH_STEP('The blue dot shows Qd and the green dot shows Qs. The red or purple bar shows the shortage or surplus.'),
    TOOLS_STEP
  ];

  const EXPLAIN_STEPS = [
    {
      title: 'One last check',
      text: 'Read the question and tap the answer you think is right.',
      target: () => rectOf('.check-card'),
      anim: (tok) => tapLoop(tok, () => [centre('#explainOpts .opt:not(:disabled)')])
    },
    {
      title: 'Go to the news desk',
      text: 'Read the feedback, then tap <b>Report to the news desk</b>.',
      target: () => union(['#explainFb', '#toNewsBtn']) || rectOf('.check-card'),
      anim: (tok) => tapLoop(tok, () => [centre('#toNewsBtn')])
    },
    TOOLS_STEP
  ];

  const NEWS_STEPS = [
    {
      title: 'Read the headline',
      text: 'Each news day brings one event. Decide which curve moves, and which way.',
      target: () => rectOf('.paper'),
      anim: (tok) => tapLoop(tok, () => [centre('#shiftOpts .opt:not(:disabled)')])
    },
    {
      title: 'Predict the price',
      text: 'Then choose whether the market price <b>rises</b> or <b>falls</b>.',
      target: () => rectOf('#priceCard') || rectOf('.paper'),
      anim: (tok) => tapLoop(tok, () => [centre('#priceOpts .opt:not(:disabled)')])
    },
    GRAPH_STEP('Watch the curve shift. <b>E′</b> marks the new equilibrium price and quantity.'),
    {
      title: 'Next headline',
      text: 'Tap <b>Next headline</b> for the next news day.',
      target: () => rectOf('#nextBtn') || rectOf('.paper'),
      anim: (tok) => tapLoop(tok, () => [centre('#nextBtn')])
    },
    TOOLS_STEP
  ];

  const FREE_STEPS = [
    {
      title: 'Move the curves',
      text: 'Drag the <b>Demand</b> and <b>Supply</b> sliders to shift each curve.',
      target: () => union(['.slider-card--demand', '.slider-card--supply']),
      anim: (tok) => dragLoop(tok, () => [along('#fpDemand', 0.5), along('#fpDemand', 0.75)])
    },
    {
      title: 'See the new market',
      text: 'The market finds the new price for you. Read the price, Qd and Qs here.',
      target: () => rectOf('.readout'),
      anim: null
    },
    GRAPH_STEP('The dashed lines show where the curves started. <b>E</b> marks the new equilibrium.'),
    TOOLS_STEP
  ];

  function currentSteps() {
    if (shown($('.task-card--free'))) return FREE_STEPS;
    if (shown($('.paper'))) return NEWS_STEPS;
    if (shown($('.check-card'))) return EXPLAIN_STEPS;
    return FIND_STEPS;
  }

  function placeCard(rect) {
    const margin = 12;
    const gap = 18;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const cardWidth = card.offsetWidth;
    const cardHeight = card.offsetHeight;
    let left;
    let top;

    if (!rect) {
      left = (width - cardWidth) / 2;
      top = (height - cardHeight) / 2;
    } else {
      left = rect.left + rect.width / 2 - cardWidth / 2;
      if (rect.bottom + gap + cardHeight <= height - margin) {
        top = rect.bottom + gap;
      } else if (rect.top - gap - cardHeight >= margin) {
        top = rect.top - gap - cardHeight;
      } else {
        top = Math.min(height - cardHeight - margin, Math.max(margin, rect.top + 20));
        left = rect.left + rect.width / 2 < width / 2
          ? rect.right + gap
          : rect.left - gap - cardWidth;
      }
    }

    card.style.left = `${Math.max(margin, Math.min(width - cardWidth - margin, left))}px`;
    card.style.top = `${Math.max(margin, Math.min(height - cardHeight - margin, top))}px`;
  }

  function go(index) {
    stepIndex = index;
    token += 1;
    const tok = token;
    clearDemo();
    const step = steps[index];
    const rect = step.target();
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

    $('#tourCount').textContent = `Step ${index + 1} of ${steps.length}`;
    $('#tourTitle').textContent = step.title;
    $('#tourText').innerHTML = step.text;
    $('#tourBack').hidden = index === 0;
    $('#tourNext').textContent = index === steps.length - 1 ? 'Got it' : 'Next';
    $('#tourDots').innerHTML = steps.map((_, i) => `<i class="${i === index ? 'on' : ''}"></i>`).join('');
    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    placeCard(rect);
    if (step.anim && !reduceMotion) step.anim(tok);
  }

  function open() {
    // The Insights overlay would cover what the tour points at.
    if (!$('#insights').hidden) $('#insightsClose').click();
    steps = currentSteps();
    opener = document.activeElement;
    tour.classList.add('is-open', 'no-anim');
    tour.setAttribute('aria-hidden', 'false');
    stage.inert = true;
    go(0);
    requestAnimationFrame(() => requestAnimationFrame(() => tour.classList.remove('no-anim')));
    $('#tourNext').focus({ preventScroll: true });
  }

  function close() {
    token += 1;
    clearDemo();
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    stage.inert = false;
    if (opener && document.body.contains(opener)) opener.focus({ preventScroll: true });
  }

  $('#help-btn').addEventListener('click', open);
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

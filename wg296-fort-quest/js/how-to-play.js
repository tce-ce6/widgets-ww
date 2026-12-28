/* Guided Help tour for Fort Quest: Strongholds of the Marathas (wg296). Opens only from the Help button. Engine from wg259. */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const stage = $('#stage');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAND = '<svg viewBox="0 0 24 24" width="44" height="44"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#2a0a40" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let stepIndex = 0;
  let token = 0;
  let steps = [];
  let opener = null;

  const wait = (ms, tok) => new Promise((resolve, reject) =>
    setTimeout(() => tok === token ? resolve() : reject(new Error('cancel')), ms));

  const shown = (el) => el && !el.disabled && !el.closest('[hidden], .is-used');

  /** Box around every visible match, so a row of items is framed tightly. */
  const rectOf = (selector) => {
    const rects = $$(selector).filter(shown).map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);
    if (!rects.length) return null;
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };

  const centreOf = (el) => {
    if (!shown(el)) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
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

  const tapAll = (selectors) => (tok) => tapLoop(tok, () => selectors.map((selector) => centreOf($(selector))));
  const step = (title, text, selectors, ...taps) => ({
    title,
    text,
    target: () => [].concat(selectors).map(rectOf).find(Boolean) || null,
    anim: taps.length ? tapAll(taps) : null
  });

  const LEGEND = step('Forts you have found', 'The numbers go up when you find the kind of a fort.', '#legend');
  const HOME = step('Home', 'Go back to the first screen. Your forts are kept.', '#homeBtn', '#homeBtn');
  const WHOLE = step('Whole map', 'Zoom out to see all the areas.', '#wholeBtn', '#wholeBtn');

  /* Steps by what is on screen. A step whose target is not there is left out. */
  const STEPS = {
    map: [
      step('Choose an area', 'Tap a number to zoom in. The number shows how many forts are there.', '.bubble[data-area="sahyadri"]', '.bubble[data-area="sahyadri"] b'),
      step('Your progress', 'Explore all eight forts. A finished area shows a tick.', '#progress'),
      LEGEND,
      HOME
    ],
    area: [
      step('Choose a fort', 'Tap a number to open the fort.', '.pin[data-fort="0"]:not([hidden]), .pin[data-fort="3"]:not([hidden]), .pin[data-fort="6"]:not([hidden])', '.pin:not([hidden])'),
      WHOLE,
      LEGEND,
      HOME
    ],
    card: [
      step('Look and read', 'The picture and the clue help you.', '#clue'),
      step('What kind of fort?', 'Tap the kind you think is right. You can try again.', '#types button', '#types button:not(:disabled)'),
      step('Close', 'Go back to the map.', '#closeBtn', '#closeBtn'),
      WHOLE
    ],
    facts: [
      step('Why it mattered', 'Read two facts about this fort.', '#facts ul'),
      step('Go on', 'Tap to go to the next place.', '#nextBtn', '#nextBtn'),
      step('Back to map', 'Choose a fort yourself.', '#backBtn', '#backBtn'),
      LEGEND
    ]
  };

  const currentSteps = () => (STEPS[stage.dataset.step] || []).filter((item) => item.target());

  function placeCard(rect) {
    const margin = 12;
    const gap = 18;
    const width = window.innerWidth;
    const height = window.innerHeight;
    card.style.width = '';
    let cardWidth = card.offsetWidth;
    let cardHeight = card.offsetHeight;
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
        // beside the target: on small screens the card narrows to fit the space
        const space = Math.max(rect.left, width - rect.right) - gap - margin;
        if (space < cardWidth && space >= 240) {
          card.style.width = `${space}px`;
          cardWidth = space;
          cardHeight = card.offsetHeight;
        }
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

    $('#tourCount').textContent = `Step ${index + 1} / ${steps.length}`;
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
    steps = currentSteps();
    if (!steps.length) return;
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

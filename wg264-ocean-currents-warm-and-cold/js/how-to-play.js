/* Guided Help tour for Ocean Currents: Warm and Cold (wg264). Opens only from the Help button. Engine from wg259. */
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

  const HOME = step('Home', 'Go back to the first screen.', '#homeBtn', '#homeBtn');
  const MAP = step('The map', 'Use the buttons or two fingers to zoom.', '#mapTools', '#zoomInBtn', '#centreBtn');
  const TABS = step('Three activities', 'Tap a tab to open an activity.', '#tabs button', '#tabs button:nth-of-type(2)');
  const SHOW = step('Show the answer', 'Tap to see the answer and why.', '#actions .btn--answer', '#actions .btn--answer');
  const GO = step('Go on', 'Tap when you are ready.', '#actions .btn:last-child', '#actions .btn:last-child');

  /* Steps by what is on screen. A step whose target is not there is left out. */
  const STEPS = {
    explore: [
      step('Show the currents', 'Tap to show or hide the currents on the map.', '.toggles', '.toggles button:nth-child(1)', '.toggles button:nth-child(2)'),
      step('Show the names', 'Tap to see the name of each current.', '.toggles button:nth-child(3)', '.toggles button:nth-child(3)'),
      MAP,
      TABS,
      HOME
    ],
    drift: [
      step('Read the question', 'Think about where the bottle will go.', '#panelBody .card'),
      step('Choose', 'Tap the answer you think is right.', '.options', '.options button:nth-child(2)'),
      step('Drop the bottle', 'After you choose, tap the zone to test your idea.', '#zones .zone', '#zones .zone'),
      SHOW,
      MAP,
      HOME
    ],
    'drift-drop': [
      step('Drop the bottle', 'Tap the zone and watch the bottle.', '#zones .zone', '#zones .zone'),
      step('Current names', 'Tap to see which current is which.', '#namesBtn', '#namesBtn'),
      SHOW,
      MAP
    ],
    'drift-try': [
      step('Read the question', 'The star shows where the bottle was found.', '#panelBody .card'),
      step('Test the zones', 'Tap a zone to drop a bottle there.', '#zones .zone:first-child', '#zones .zone:first-child'),
      step('Choose', 'Tap the answer you think is right.', '.options', '.options button:nth-child(2)'),
      SHOW,
      MAP
    ],
    'drift-done': [
      step('The answer', 'The right answer is green.', '.options'),
      GO,
      MAP,
      HOME
    ],
    detective: [
      step('Read the clues', 'They tell you about the two hidden currents.', '.case'),
      step('Look at the map', 'X and Y mark the hidden currents.', '#mapNote'),
      step('Warm or cold?', 'Choose for Current X and Current Y.', '.lanes', '.lane:nth-child(1) button', '.lane:nth-child(2) button'),
      step('Check', 'Tap when you have chosen both.', '#checkBtn', '#checkBtn'),
      SHOW,
      HOME
    ],
    quiz: [
      step('Read the question', 'Use the clues you have read.', '.quiz h4'),
      step('Choose', 'Tap the answer you think is right.', '.quiz .options', '.quiz .options button:nth-child(1)'),
      step('View clues', 'Tap to read the clues for this case again.', '#cluesBtn', '#cluesBtn'),
      SHOW,
      HOME
    ],
    'quiz-done': [
      step('The answer', 'The right answer is green.', '.quiz .options'),
      GO,
      HOME
    ],
    end: [
      step('World current map', 'See all the big currents of the world.', '.end .btn', '.end .btn'),
      step('Play again', 'Solve the three cases again.', '.end .btn--plain', '.end .btn--plain'),
      MAP,
      HOME
    ],
    world: [
      step('Warm and cold', 'The colours show the kind of current.', '#legend'),
      MAP,
      step('Start again', 'Begin from the first screen. All answers are cleared.', '#againBtn', '#againBtn'),
      HOME
    ]
  };

  const LARGE_STEPS = [
    MAP,
    step('Exit full screen', 'Tap this button to return to the side panel.', '#fullBtn', '#fullBtn'),
    step('Insights', 'Tap to read key facts about ocean currents.', '#insightsBtn', '#insightsBtn')
  ];

  const currentSteps = () => (stage.classList.contains('is-large') ? LARGE_STEPS : (STEPS[stage.dataset.step] || []))
    .filter((item) => item.target());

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

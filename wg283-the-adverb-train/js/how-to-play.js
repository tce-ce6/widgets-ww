/* Guided Help tour for The Adverb Train (wg283). Same pattern as wg184 / wg240 / wg272. */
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

  const centreOf = (el) => {
    if (!shown(el) || el.disabled) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const centre = (selector) => centreOf($(selector));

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

  /** The first question ticket that has not been used yet (Learn). */
  const nextQuestion = () => centreOf($('#learnQ .qbtn:not(.is-used)'));

  const LEARN_STEPS = [
    {
      title: 'Read the sentence',
      text: 'The verb is in <b>bold</b>. An adverb tells us more about the verb.',
      target: () => rectOf('#learnSent'),
      anim: null
    },
    {
      title: 'Ask a question',
      text: 'Click <b>How?</b>, <b>Where?</b> or <b>When?</b> to add an adverb that answers it.',
      target: () => rectOf('#learnQ'),
      anim: (tok) => tapLoop(tok, () => [nextQuestion()])
    },
    {
      title: 'What does it tell us?',
      text: 'A line appears for each adverb you add. It says what the adverb tells us and what kind of adverb it is.',
      target: () => rectOf('#learnNotes') || rectOf('#learnQ'),
      anim: null
    },
    {
      title: 'Next sentence',
      text: 'When all three adverbs are in, click <b>Next sentence</b>. After the last one, go to Practise.',
      target: () => rectOf('#learnNext') || rectOf('.card--learn'),
      anim: (tok) => tapLoop(tok, () => [centre('#learnNext')])
    }
  ];

  /** The three wagons (roof to floor) and any crates already loaded on them. */
  function wagonsRect() {
    const a = rectOf('.cargo--m');
    const b = rectOf('.cargo--t');
    const plate = rectOf('.plate--m');
    if (!a || !b || !plate) return null;
    const crates = $$('.cargo .crate').map((c) => c.getBoundingClientRect());
    const top = Math.min(plate.top - plate.height * 0.9, ...crates.map((r) => r.top));
    const bottom = plate.bottom + plate.height * 1.1;
    return { left: a.left, right: b.right, top, bottom, width: b.right - a.left, height: bottom - top };
  }

  const PRACTISE_STEPS = [
    {
      title: 'Look at the highlighted word',
      text: 'It is an adverb. Does it tell us <b>how</b>, <b>where</b> or <b>when</b>?',
      target: () => rectOf('#target'),
      anim: null
    },
    {
      title: 'Choose its kind',
      text: 'Click <b>How?</b> for manner, <b>Where?</b> for place or <b>When?</b> for time. If it is not right, try again.',
      target: () => rectOf('#pracQ'),
      anim: null
    },
    {
      title: 'Load the train',
      text: 'Each adverb you get right goes into its wagon. Fill the train with all 20!',
      target: wagonsRect,
      anim: null
    },
    {
      title: 'Next sentence',
      text: 'Click <b>Next</b> for the next sentence. Click <b>Go to learn</b> to see the examples again.',
      target: () => rectOf('#pracNext') || rectOf('#toLearn'),
      anim: (tok) => tapLoop(tok, () => [centre('#pracNext')])
    }
  ];

  const DONE_STEPS = [
    {
      title: 'Journey complete',
      text: 'All the adverbs are on board the train.',
      target: () => union(['#endTitle', '#endText']),
      anim: null
    },
    {
      title: 'Play again',
      text: 'Click <b>Play Again</b> to load the train again with the sentences in a new order.',
      target: () => rectOf('#againBtn'),
      anim: (tok) => tapLoop(tok, () => [centre('#againBtn')])
    }
  ];

  function currentSteps() {
    const s = window.ADVERB_TRAIN ? window.ADVERB_TRAIN.screen() : 'learn';
    if (s === 'practise') return PRACTISE_STEPS;
    if (s === 'done' || s === 'leaving') return DONE_STEPS;
    return LEARN_STEPS;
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

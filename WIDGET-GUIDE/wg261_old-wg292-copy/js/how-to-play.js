/* Guided Help tour for Simile Forge (wg292). Opens only from the Help button. Engine from wg283. */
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
    if (!shown(el) || el.disabled) return null;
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

  const tapFirst = (selector) => (tok) => tapLoop(tok, () => [centreOf($$(selector).find((el) => !el.disabled))]);
  const step = (title, text, selectors, tapSelector) => ({
    title,
    text,
    target: () => [].concat(selectors).map(rectOf).find(Boolean) || null,
    anim: tapSelector ? tapFirst(tapSelector) : null
  });

  const SCORE = step('Your score', 'You score when you get it right on the first try. Three or more in a row shows a streak.', '#score');

  /* Steps by what is on screen (window.SIMILE_FORGE.screen()). */
  const STEPS = {
    spot: [
      step('Find the simile', 'Tap the part of the line that is the simile. Look for <b>like</b> or <b>as</b>.', '.chunk', '.chunk'),
      step('Try again', 'If a part turns red, read the hint and tap another part. The right part turns green.', ['#feedback p', '.chunk']),
      step('Next line', 'When you find the simile, a button appears. Tap it to go on.', ['#nextBtn', '.chunk'], '#nextBtn'),
      SCORE
    ],
    dissect: [
      step('Tap the object', 'First tap the <b>object</b>, the thing being described.', '.word', '.word'),
      step('Tap the image', 'Then tap the <b>image</b>, the thing it is compared to. A wrong word shakes, and you can try again.', '.word'),
      step('Colours', 'The object, the image and <b>like / as</b> each light up in their own colour.', '.key'),
      SCORE
    ],
    roll: [
      step('Roll the dice', 'Tap <b>Roll the dice</b> to get an object and an image.', '#rollBtn', '#rollBtn'),
      step('Two unlike things', 'The dice land on two things for you to compare.', '.die'),
      SCORE
    ],
    play: [
      step('Read the line', 'Look at the object and the image. One quality links them.', '#sentence > *'),
      step('Choose the quality', 'Tap the quality that the image is best known for. You can try again if you miss.', '.option', '.option'),
      step('Roll again', 'After the right answer, a button appears. There are five rolls in all.', ['#nextBtn', '.die'], '#nextBtn'),
      SCORE
    ],
    open: [
      step('Finish the line', 'Type any image you like. This line is not marked.', '#openInput'),
      step('Compare', 'Tap <b>See example answers</b> to see how writers might finish it.', '#samplesBtn', '#samplesBtn'),
      step('See your result', 'Tap here when you are ready to see your scores and rank.', '#reportBtn', '#reportBtn')
    ],
    done: [
      step('Your score', 'This is how many you got right on the first try.', '#doneScore span'),
      step('Move on', 'Tap here to go to the next stage.', '#onBtn', '#onBtn'),
      step('Replay', 'Tap <b>Replay this</b> to play the stage again from the start.', '#replayBtn', '#replayBtn')
    ],
    report: [
      step('Your rank', 'Your rank comes from the stages you have finished.', '#reportTitle .fit'),
      step('Stage scores', 'See your score for each stage.', '#report'),
      step('Copy result', 'Tap <b>Copy result</b> to copy your scores and rank.', '#copyBtn', '#copyBtn'),
      step('Start over', 'Tap <b>Start over</b> to clear the scores and go back to Learn.', '#overBtn', '#overBtn')
    ]
  };

  const currentSteps = () => STEPS[window.SIMILE_FORGE.screen()] || [];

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

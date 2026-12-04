/* Guided Help tour for Alliteration Adventure (same pattern as wg240 / wg202).
   Opens only from the Help button. Steps depend on the screen showing; the
   Word Waterfall is paused while the tour is open. */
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
  const HAND = '<svg viewBox="0 0 24 24" width="44" height="44"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#1d1f5c" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let stepIndex = 0;
  let token = 0;
  let steps = [];
  let opener = null;

  const wait = (ms, tok) => new Promise((resolve, reject) =>
    setTimeout(() => (tok === token ? resolve() : reject(new Error('cancel'))), ms));

  const visible = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width && r.height ? r : null;
  };
  const rectOf = (selector) => visible($(selector));

  const union = (selectors) => {
    const rects = selectors.map(rectOf).filter(Boolean);
    if (!rects.length) return null;
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };

  const centre = (el) => {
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

  const tapOn = (selector) => (tok) => tapLoop(tok, () => {
    const el = $(selector);
    return el && visible(el) ? [centre(el)] : [];
  });

  const MODES_STEP = {
    title: 'Two ways to play',
    text: '<b>Learn</b>: Spot the repeated sound in a line. <b>Challenge</b>: Catch falling words to make alliterative phrases.',
    target: () => rectOf('.modes')
  };

  const LINE_STEPS = [
    {
      title: 'Read the line aloud',
      text: 'Say the line to yourself and listen for a sound that repeats at the <b>start</b> of words.',
      target: () => rectOf('#lineWrap')
    },
    {
      title: 'Tap the pattern words',
      text: 'Tap every word that begins with the repeated sound. Tap a word again to unselect it.',
      target: () => rectOf('#words'),
      // demo taps two words without giving the answer away
      anim: (tok) => tapLoop(tok, () => $$('#words .word:not(:disabled)').slice(-2).map(centre))
    },
    {
      title: 'Watch for spelling traps 🪤',
      text: 'Some words start with the right letter but a different sound, like <b>photo</b> (/f/) or <b>Thursday</b> (“th”). Leave those out.',
      target: () => rectOf('#words')
    },
    {
      title: 'Check your answer',
      text: 'Press <b>Check</b>. Wrong taps are crossed out; press <b>Try again</b> to fix them. <b>Show answer</b> reveals the pattern.',
      target: () => rectOf('#actions'),
      anim: tapOn('#checkBtn:not([hidden]):not(:disabled)')
    },
    {
      title: 'Your round',
      text: 'The bar fills as you finish each line in this round of 10. Below it you can see which line you are on and how many you got right.',
      target: () => rectOf('#tracker')
    },
    MODES_STEP
  ];

  const LEARN_DONE_STEPS = [
    {
      title: 'Round complete',
      text: 'See how many lines you got right, and how many on the very first try.',
      target: () => rectOf('#learnResult')
    },
    {
      title: 'What next?',
      text: 'Tap <b>Practise more</b> for 10 new lines, or <b>Try the Challenge</b> to play the Word Waterfall.',
      target: () => union(['#moreBtn', '#toChallengeBtn']),
      anim: tapOn('#moreBtn')
    }
  ];

  const PLAY_STEPS = [
    {
      title: 'Catch a falling word',
      text: 'Tap a word as it drifts down. Your first word can be anything: its first sound becomes your sound. The game is paused while Help is open.',
      target: () => rectOf('#arena'),
      anim: (tok) => tapLoop(tok, () => $$('#arena .fall:not(:disabled)').slice(0, 1).map(centre))
    },
    {
      title: 'Find its partner',
      text: 'Your sound and your phrase show here. Catch the other kind of word with the <b>same sound</b> to finish the phrase.',
      target: () => union(['#soundcard', '.tray'])
    },
    {
      title: 'Beat the clock',
      text: 'Each phrase gives +1 point and +2 seconds. A word that doesn’t match takes 2 seconds away.',
      target: () => union(['#tbar', '#tnum', '#pnum'])
    },
    {
      title: 'Change your mind',
      text: 'Tap <b>Start over</b> to empty your phrase and pick a new sound. It costs no time.',
      target: () => rectOf('#overBtn') || union(['.tray'])
    }
  ];

  const RESULTS_STEPS = [
    {
      title: 'Your phrases',
      text: 'See how many alliterative phrases you made. Your best score is saved on this device.',
      target: () => rectOf('#chResult')
    },
    {
      title: 'Play again',
      text: 'Tap <b>Practise more</b> to play a new game.',
      target: () => rectOf('#againBtn'),
      anim: tapOn('#againBtn')
    }
  ];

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
          ? width - cardWidth - margin - 16
          : margin + 16;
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
    const app = window.ALLITERATION;
    const screen = app ? app.screen() : 'line';
    steps = {
      line: LINE_STEPS,
      learnDone: LEARN_DONE_STEPS,
      play: PLAY_STEPS,
      results: RESULTS_STEPS
    }[screen] || LINE_STEPS;

    if (app) app.pause(true);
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
    if (window.ALLITERATION) window.ALLITERATION.pause(false);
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

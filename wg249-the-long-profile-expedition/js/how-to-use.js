/* Help button: a spotlight tour for each phase, with an animated hand (same engine as wg202 and wg215). */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const HAND = '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#1a1a1a" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let stepIndex = 0;
  let token = 0;
  let steps = [];
  let opener = null;

  /* ---------- helpers ---------- */

  const wait = (ms, tok) => new Promise((resolve, reject) => setTimeout(() => (tok === token ? resolve() : reject(new Error('cancel'))), ms));
  const visible = (el) => el && el.getClientRects().length > 0;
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
    $$('.tour-pop').forEach((el) => el.classList.remove('tour-pop'));
  }

  /* ---------- animated demos (each loops until the step changes) ---------- */

  // Move the hand to each point and press it, over and over.
  async function tapLoop(tok, getPoints) {
    try {
      while (true) {
        const pts = getPoints().filter(Boolean);
        if (!pts.length) return;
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
        if (!els.length) return;
        for (const el of els) {
          el.classList.remove('tour-pop');
          void el.offsetWidth;
          el.classList.add('tour-pop');
          await wait(220, tok);
        }
        await wait(1300, tok);
        els.forEach((el) => el.classList.remove('tour-pop'));
      }
    } catch (e) { /* step changed */ }
  }

  /* ---------- tour steps per screen (only the parts that are showing) ---------- */

  const ready = () => !$('#board').classList.contains('is-empty');
  const openOptions = () => $$('#cards .option:not(:disabled)');
  const tapOn = (selector) => (tok) => tapLoop(tok, () => [$(selector)].filter(visible).map(centre));

  const PHASES = (current) => ({
    title: 'Three phases of the expedition',
    text: `This expedition has <b>3 phases</b>: <b>Phase 1</b> (The Descent), <b>Phase 2</b> (Build the Basin), and <b>Phase 3</b> (Field Cases &amp; The Rule). ${current}`,
    target: () => unionRect([$('#phaseTag')]),
    anim: null
  });
  const SKIP = {
    title: 'Skip or restart',
    text: '<b>Skip this lap</b> moves you to the next part, but you will not earn its badge. <b>Restart</b> takes you back to the start.',
    target: () => unionRect([$('#skipBtn'), $('#restartBtn')]),
    anim: null
  };
  const INSIGHTS = {
    title: 'Insights',
    text: 'Tap <b>Insights</b> any time to read what each river landform means.',
    target: () => unionRect([$('#insightBtn')]),
    anim: tapOn('#insightBtn')
  };
  const QUIZ_OPTIONS = {
    target: () => unionRect($$('#quizOptions .quiz-option')),
    anim: (tok) => popLoop(tok, () => $$('#quizOptions .quiz-option'))
  };

  const STEPS = {
    descent: [
      PHASES('You are in <b>Phase 1</b>.'),
      {
        title: 'Ride the river',
        text: 'The boat sails from the source to the sea and stops at <b>nine landforms</b>. A ring on the map marks the one you need to name.',
        target: () => unionRect([$('#pulse')]) || unionRect([$('#boat')]),
        anim: null
      },
      {
        title: 'Read the clue',
        text: 'The clue describes the landform inside the ring.',
        target: () => unionRect([$('#prompt')]),
        anim: null,
        when: ready
      },
      {
        title: 'Tap the right name',
        text: 'Tap one of the three names. If it is wrong, you get a hint and <b>one more try</b>.',
        target: () => unionRect($$('#cards .option')),
        anim: (tok) => popLoop(tok, openOptions),
        when: ready
      },
      {
        title: 'Sail on',
        text: 'When the landform is pinned, tap this button to sail to the next stop.',
        target: () => unionRect([$('#continueBtn')]),
        anim: tapOn('#continueBtn')
      },
      INSIGHTS,
      SKIP
    ],

    phase2: [
      {
        title: 'Build the basin',
        text: 'You have reached <b>Phase 2 of 3</b> (Build the Basin). Read what happens next, then tap <b>Start building</b>.',
        target: () => unionRect([$('#buildBtn')]),
        anim: tapOn('#buildBtn')
      },
      INSIGHTS
    ],

    build: [
      PHASES('You are in <b>Phase 2</b>.'),
      {
        title: 'Pick a landform',
        text: 'Tap a tile to select it. Tap it again to put it back.',
        target: () => unionRect($$('#cards .option')),
        anim: (tok) => tapLoop(tok, () => openOptions().slice(0, 1).map(centre)),
        when: () => openOptions().length > 0
      },
      {
        title: 'Tap a course',
        text: 'The three courses light up. Tap the <b>upper</b>, <b>middle</b> or <b>lower</b> course where the landform belongs.',
        target: () => unionRect($$('.course')),
        anim: (tok) => tapLoop(tok, () => $$('.course').map((el) => { const p = centre(el); return { x: p.x, y: p.y - 40 }; })),
        when: () => openOptions().length > 0
      },
      {
        title: 'Right or wrong?',
        text: 'In the right course, the landform grows on the map. In the wrong one, the river tells you why. Try as many times as you like.',
        target: () => unionRect([$('#board')]),
        anim: null,
        when: () => openOptions().length > 0
      },
      {
        title: 'The basin is complete',
        text: 'Tap this button to go to the field cases.',
        target: () => unionRect([$('#continueBtn')]),
        anim: tapOn('#continueBtn'),
        when: () => openOptions().length === 0
      },
      INSIGHTS,
      SKIP
    ],

    cases: [
      PHASES('You are in <b>Phase 3</b> — Field Cases.'),
      {
        ...QUIZ_OPTIONS,
        title: 'Tap the best answer',
        text: 'Read the question and tap an answer. You get <b>one try</b> for each of the four cases.'
      },
      {
        title: 'Next case',
        text: 'Read why the answer is right, then tap this button to go on. Solve at least <b>3 cases</b> to earn Profile Master.',
        target: () => unionRect([$('#quizNext')]),
        anim: tapOn('#quizNext')
      },
      INSIGHTS,
      SKIP
    ],

    gate: [
      PHASES('You are in <b>Phase 3</b> — The Rule.'),
      {
        ...QUIZ_OPTIONS,
        title: 'Finish the rule',
        text: 'Tap the ending that completes the sentence. You can try again until you get it right.'
      },
      INSIGHTS,
      SKIP
    ],

    done: [
      {
        title: 'Your badges',
        text: 'Gold badges with a star are the ones you earned.',
        target: () => unionRect([$('#badges')]),
        anim: (tok) => popLoop(tok, () => $$('#badges li'))
      },
      {
        title: 'Your field notebook',
        text: 'All nine landforms and their meanings, ready to revise.',
        target: () => unionRect([$('#notebook')]),
        anim: null
      },
      {
        title: 'Try for Profile Master',
        text: 'Tap here to try the four field cases again.',
        target: () => unionRect([$('#retryBtn')]),
        anim: tapOn('#retryBtn'),
        when: () => !$('#retryBtn').hidden
      },
      {
        title: 'Play again',
        text: 'Tap here to start a new run from the beginning.',
        target: () => unionRect([$('#replayBtn')]),
        anim: tapOn('#replayBtn')
      }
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
    $('#tourNext').textContent = index === steps.length - 1 ? 'Close' : 'Next';
    $('#tourDots').innerHTML = steps.map((_, k) => `<i class="${k === index ? 'on' : ''}"></i>`).join('');
    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    placeCard(rect);
    if (step.anim) step.anim(tok);
  }

  function open() {
    const list = STEPS[$('#stage').dataset.screen];
    if (!list) return;
    steps = list.filter((s) => !s.when || s.when());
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
    tour.setAttribute('aria-hidden', 'true');
    if (opener && document.body.contains(opener)) opener.focus();
  }

  $('#helpBtn').addEventListener('click', open);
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

}());

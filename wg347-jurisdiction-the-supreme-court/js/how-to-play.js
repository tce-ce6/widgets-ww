/* Guided Help tour for wg347 (Jurisdiction: The Supreme Court). Opens only from #helpBtn. */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const stage = $('#stage');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAND = '<svg viewBox="0 0 24 24" width="38" height="38"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff2e1" stroke="#480024" stroke-width="1.4" stroke-linejoin="round"/></svg>';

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

  const centreOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const wait = (ms, tok) => new Promise((res, rej) =>
    setTimeout(() => (tok === token ? res() : rej(new Error('cancel'))), ms));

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

  const tapLoop = async (tok, sel) => {
    try {
      while (true) {
        const el = $(sel);
        if (!isVisible(el)) return;
        const pt = centreOf(el);
        const start = { x: pt.x + 56, y: pt.y + 46 };
        const hand = make('tour-hand', start, HAND);
        hand.animate(
          [{ left: `${start.x}px`, top: `${start.y}px` }, { left: `${pt.x}px`, top: `${pt.y}px` }],
          { duration: 540, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
        );
        await wait(600, tok);
        hand.classList.add('is-press');
        ripple(pt);
        await wait(220, tok);
        hand.classList.remove('is-press');
        await wait(650, tok);
        layer.innerHTML = '';
        await wait(350, tok);
      }
    } catch (_) {}
  };

  const STEPS = {
    intro: [
      {
        title: 'Explore jurisdictions',
        text: 'Tap any of the four buttons to read what that Supreme Court jurisdiction means.',
        target: () => rectOf('#jurisTabs'),
        tap: '#jurisTabs .juris-tab:first-child'
      },
      {
        title: 'Start the cases',
        text: 'When you are ready, tap Begin to open Set A, Case 1.',
        target: () => rectOf('#beginBtn'),
        tap: '#beginBtn'
      }
    ],
    case: [
      {
        title: 'Read the scenario',
        text: 'Look closely at the picture and read the caption below it.',
        target: () => rectOf('#sceneCard')
      },
      {
        title: 'Pick a chip',
        text: 'Tap one chip from the options grid to select it.',
        target: () => rectOf('#chipPanel'),
        tap: '#chipGrid .chip:not(.is-used)'
      },
      {
        title: 'Fill the Case File',
        text: 'Tap the matching field — Parties, Relief Sought, or Jurisdiction — to place the chip.',
        target: () => rectOf('#caseFile')
      },
      {
        title: 'Track your set and case',
        text: 'This badge shows which set and case you are working on.',
        target: () => rectOf('#casePill')
      },
      {
        title: 'Reset this case',
        text: 'Tap Reset anytime to clear the fields and reshuffle the chips.',
        target: () => rectOf('#resetBtn'),
        tap: '#resetBtn'
      }
    ]
  };

  const placeCard = (rect) => {
    const margin = 14;
    const gap = 18;
    const w = window.innerWidth;
    const h = window.innerHeight;
    card.style.width = '';
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    let left = rect ? rect.left + rect.width / 2 - cw / 2 : (w - cw) / 2;
    let top;
    if (!rect) {
      top = (h - ch) / 2;
    } else if (rect.bottom + gap + ch <= h - margin) {
      top = rect.bottom + gap;
    } else if (rect.top - gap - ch >= margin) {
      top = rect.top - gap - ch;
    } else {
      top = Math.min(h - ch - margin, Math.max(margin, rect.top + 16));
      left = rect.left + rect.width / 2 < w / 2 ? rect.right + gap : rect.left - gap - cw;
    }
    card.style.left = `${Math.max(margin, Math.min(w - cw - margin, left))}px`;
    card.style.top = `${Math.max(margin, Math.min(h - ch - margin, top))}px`;
  };

  const go = (idx) => {
    stepIndex = idx;
    token += 1;
    const tok = token;
    layer.innerHTML = '';
    const item = steps[idx];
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
    $('#tourCount').textContent = `Step ${idx + 1} / ${steps.length}`;
    $('#tourTitle').textContent = item.title;
    $('#tourText').textContent = item.text;
    $('#tourBack').hidden = idx === 0;
    $('#tourNext').textContent = idx === steps.length - 1 ? 'Got it' : 'Next';
    $('#tourDots').innerHTML = steps.map((_, i) => `<i class="${i === idx ? 'on' : ''}"></i>`).join('');
    placeCard(rect);
    if (item.tap && !reduceMotion) tapLoop(tok, item.tap);
  };

  const open = () => {
    steps = (STEPS[stage.dataset.screen] || []).filter((s) => s.target());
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
    layer.innerHTML = '';
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    stage.inert = false;
    if (opener && document.body.contains(opener)) opener.focus({ preventScroll: true });
  };

  $('#helpBtn').addEventListener('click', open);
  $('#tourSkip').addEventListener('click', close);
  $('#tourBack').addEventListener('click', () => { if (stepIndex > 0) go(stepIndex - 1); });
  $('#tourNext').addEventListener('click', () => {
    if (stepIndex < steps.length - 1) go(stepIndex + 1);
    else close();
  });
  document.addEventListener('keydown', (e) => {
    if (!tour.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); }
    if (e.key === 'ArrowRight') $('#tourNext').click();
    if (e.key === 'ArrowLeft' && !$('#tourBack').hidden) $('#tourBack').click();
  }, true);
  window.addEventListener('resize', () => {
    if (tour.classList.contains('is-open')) go(stepIndex);
  });
}());

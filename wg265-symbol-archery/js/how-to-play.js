/* ==========================================================================
   How to play — Guided Spotlight Tour for Symbol Archery (wg265)
   Adapted from wg202-egyptian-museum. Never auto-starts; opens on Help click.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const stageEl = $('#stage');
  const helpBtn = $('#help-btn');
  const STEPS = (window.WIDGET_DATA && window.WIDGET_DATA.tourSteps) || [];
  const HAND = '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff2e1" stroke="#44200e" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let stepIndex = 0;
  let token = 0;
  let opener = null;

  const scale = () => stageEl.getBoundingClientRect().width / 1920;
  const wait = (ms, tok) => new Promise((resolve, reject) => {
    setTimeout(() => (tok === token ? resolve() : reject(new Error('cancel'))), ms);
  });

  function getTargetRect(selector) {
    const el = $(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  }

  function make(cls, pt, html) {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html || '';
    el.style.left = pt.x + 'px';
    el.style.top = pt.y + 'px';
    layer.appendChild(el);
    return el;
  }

  function ripple(pt) {
    const r = make('tour-ripple', pt);
    setTimeout(() => r.remove(), 700);
  }

  function slide(el, a, b, duration) {
    return el.animate(
      [{ left: a.x + 'px', top: a.y + 'px' }, { left: b.x + 'px', top: b.y + 'px' }],
      { duration, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
    );
  }

  function clearDemo() {
    layer.innerHTML = '';
  }

  /* Animated drag-to-aim demonstration along an arc above the bow */
  async function aimDemoLoop(tok) {
    try {
      while (true) {
        const sr = stageEl.getBoundingClientRect();
        const s = scale();
        const pStart = { x: sr.left + 840 * s, y: sr.top + 640 * s };
        const pMid   = { x: sr.left + 960 * s, y: sr.top + 430 * s };
        const pRight = { x: sr.left + 1140 * s, y: sr.top + 520 * s };

        const hand = make('tour-hand', { x: pStart.x + 50, y: pStart.y + 40 }, HAND);
        slide(hand, { x: pStart.x + 50, y: pStart.y + 40 }, pStart, 450);
        await wait(500, tok);
        hand.classList.add('is-press');
        ripple(pStart);

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'tour-trail');
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        const pts = [pStart, pMid, pRight];
        line.setAttribute('points', pts.map((p) => p.x + ',' + p.y).join(' '));
        line.setAttribute('fill', 'none');
        line.setAttribute('stroke', '#ffde00');
        line.setAttribute('stroke-width', String(Math.max(4, 7 * s)));
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('stroke-dasharray', '10 10');
        svg.appendChild(line);
        layer.insertBefore(svg, hand);

        slide(hand, pStart, pMid, 900);
        await wait(940, tok);
        slide(hand, pMid, pRight, 800);
        await wait(860, tok);
        hand.classList.remove('is-press');
        ripple(pRight);
        await wait(900, tok);
        clearDemo();
        await wait(350, tok);
      }
    } catch (_) {
      /* step changed or closed */
    }
  }

  function placeCard(rect) {
    const m = 14;
    const gap = 20;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    let left;
    let top;

    if (!rect) {
      left = (W - cw) / 2;
      top = (H - ch) / 2;
    } else {
      left = rect.left + rect.width / 2 - cw / 2;
      if (rect.top - gap - ch >= m) top = rect.top - gap - ch;
      else if (rect.bottom + gap + ch <= H - m) top = rect.bottom + gap;
      else {
        top = Math.min(H - ch - m, Math.max(m, rect.top + 16));
        left = rect.left + rect.width / 2 < W / 2 ? rect.right + gap : rect.left - gap - cw;
      }
    }
    card.style.left = Math.max(m, Math.min(W - cw - m, left)) + 'px';
    card.style.top = Math.max(m, Math.min(H - ch - m, top)) + 'px';
  }

  function go(index) {
    stepIndex = index;
    const tok = ++token;
    clearDemo();
    const step = STEPS[index];
    const rect = getTargetRect(step.target);
    const pad = 12;

    if (rect) {
      spot.hidden = false;
      Object.assign(spot.style, {
        left: (rect.left - pad) + 'px',
        top: (rect.top - pad) + 'px',
        width: (rect.width + pad * 2) + 'px',
        height: (rect.height + pad * 2) + 'px'
      });
    } else {
      spot.hidden = true;
    }

    $('#tourCount').textContent = 'Step ' + (index + 1) + ' of ' + STEPS.length;
    $('#tourTitle').textContent = step.title;
    $('#tourText').innerHTML = step.text;
    $('#tourBack').hidden = index === 0;
    $('#tourNext').textContent = index === STEPS.length - 1 ? 'Start playing' : 'Next';
    $('#tourDots').innerHTML = STEPS.map((_, k) => '<i class="' + (k === index ? 'on' : '') + '"></i>').join('');

    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    placeCard(rect);

    if (step.demo === 'aim') aimDemoLoop(tok);
  }

  function open() {
    if (!STEPS.length) return;
    if (window.SymbolArcheryApp && window.SymbolArcheryApp.prepareForTour) {
      window.SymbolArcheryApp.prepareForTour();
    }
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
    if (window.SymbolArcheryApp && window.SymbolArcheryApp.restoreAfterTour) {
      window.SymbolArcheryApp.restoreAfterTour();
    }
    if (opener && document.body.contains(opener)) opener.focus();
  }

  helpBtn.addEventListener('click', open);
  $('#tourSkip').addEventListener('click', close);
  $('#tourBack').addEventListener('click', () => { if (stepIndex > 0) go(stepIndex - 1); });
  $('#tourNext').addEventListener('click', () => (stepIndex < STEPS.length - 1 ? go(stepIndex + 1) : close()));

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

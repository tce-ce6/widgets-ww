/* ==========================================================================
   How to use — Guided Spotlight Tour for Glucose Breakdown (wg267)
   Never auto-starts on load; opens only on Help button click.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const helpBtn = $('#help-btn');
  const stageEl = $('#stage');
  const STEPS = (window.WIDGET_DATA && window.WIDGET_DATA.tourSteps) || [];
  const HAND = '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff2e1" stroke="#44200e" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let stepIndex = 0;
  let token = 0;
  let opener = null;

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

  async function sliderDemoLoop(tok) {
    try {
      while (true) {
        const track = $('.slider-track');
        if (!track) return;
        const r = track.getBoundingClientRect();
        const y = r.top + r.height / 2;
        const pLeft = { x: r.left + 20, y: y };
        const pRight = { x: r.right - 20, y: y };
        const hand = make('tour-hand', { x: pLeft.x + 40, y: y + 40 }, HAND);
        slide(hand, { x: pLeft.x + 40, y: y + 40 }, pLeft, 450);
        await wait(500, tok);
        hand.classList.add('is-press');
        ripple(pLeft);
        slide(hand, pLeft, pRight, 1100);
        await wait(1150, tok);
        slide(hand, pRight, pLeft, 950);
        await wait(1000, tok);
        hand.classList.remove('is-press');
        await wait(600, tok);
        clearDemo();
        await wait(300, tok);
      }
    } catch (_) {
      /* step changed */
    }
  }

  function placeCard(rect) {
    const m = 14;
    const gap = 18;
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
    const app = window.GlucoseApp;

    if (app) {
      if (step.btnPreview) app.setPreviewButton(step.btnPreview);
      else app.restoreButton();
    }

    const rect = getTargetRect(step.target);
    const pad = 10;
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

    const isStart = app && app.getPhase && app.getPhase() === 'start';
    const text = step.text + (isStart && step.extraWhenStart ? step.extraWhenStart : '');

    $('#tourCount').textContent = 'Step ' + (index + 1) + ' of ' + STEPS.length;
    $('#tourText').innerHTML = text;
    $('#tourBack').hidden = index === 0;
    $('#tourNext').textContent = index === STEPS.length - 1 ? 'Done' : 'Next';
    $('#tourDots').innerHTML = STEPS.map((_, k) => '<i class="' + (k === index ? 'on' : '') + '"></i>').join('');

    card.classList.remove('enter');
    void card.offsetWidth;
    placeCard(rect);

    if (step.demo === 'slider') sliderDemoLoop(tok);
  }

  function open() {
    if (!STEPS.length || !stageEl) return;
    if (window.GlucoseApp) {
      window.GlucoseApp.closeModals();
      window.GlucoseApp.setTourSliderVisible(true);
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
    if (window.GlucoseApp) {
      window.GlucoseApp.restoreButton();
      window.GlucoseApp.setTourSliderVisible(false);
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

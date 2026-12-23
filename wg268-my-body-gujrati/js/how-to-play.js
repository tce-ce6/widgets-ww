/* ==========================================================================
   wg268 — How to play (મદદ): Gujarati spotlight guided tour.
   Never auto-started; opened only when the user clicks #help-btn.
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  const $ = (sel) => document.querySelector(sel);

  const tour = $('#tour');
  const spot = $('#tourSpot');
  const demo = $('#tourDemo');
  const card = $('#tourCard');
  const closeBtn = $('#tourClose');
  const stepEl = $('#tourStep');
  const titleEl = $('#tourTitle');
  const bodyEl = $('#tourBody');
  const dotsEl = $('#tourDots');
  const prevBtn = $('#tourPrev');
  const nextBtn = $('#tourNext');
  const helpBtn = $('#help-btn');

  if (!tour || !helpBtn) return;

  const HAND = '<svg viewBox="0 0 24 24" width="44" height="44"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#0e3d85" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
  const toGu = (n) => String(n).replace(/\d/g, (d) => GU_DIGITS[Number(d)]);

  const STEPS = [
    {
      targets: ['#question-pill', '#obj-card'],
      title: 'પ્રશ્ન અને વસ્તુ જુઓ',
      body: 'ઉપરનો પ્રશ્ન વર્ગ સાથે વાંચો અને નીચેની વસ્તુનું ચિત્ર જુઓ.',
      demo: 'none'
    },
    {
      targets: ['#question-pill', '#obj-card', '#sense-row'],
      title: 'ખેંચો અથવા ટૅપ કરો',
      body: 'વસ્તુને સાચી ઇન્દ્રિય પર ખેંચો, અથવા સાચી ઇન્દ્રિય પર સીધું ટૅપ કરો. ખોટું હોય તો બીજી ઇન્દ્રિય પર તરત ટૅપ કરો.',
      demo: 'drag'
    },
    {
      targets: ['#boy-panel'],
      title: 'શરીરનો ભાગ ચમકશે',
      body: 'સાચો જવાબ આપતાં બાળકના શરીરનો તે ભાગ ચમકશે અને નીચે એક લીટીમાં સાચું કે ખોટું દેખાશે.',
      demo: 'none'
    },
    {
      targets: ['#answer-btn'],
      title: 'જવાબ બતાવો / છુપાવો',
      body: '«જવાબ બતાવો» સાચો જવાબ બતાવે છે; ફરી દબાવતાં જવાબ છુપાય છે.',
      demo: 'tap'
    },
    {
      targets: ['#prev-btn', '#next-btn', '#reset-btn', '#sound-btn'],
      title: 'બીજાં બટનો',
      body: '«પાછળ» અને «આગળ» થી વસ્તુ બદલો, «ફરી શરૂ» થી નવી રમત શરૂ કરો અને અવાજ ચાલુ કે બંધ કરો.',
      demo: 'none'
    }
  ];

  let idx = 0;
  let token = 0;
  let lastFocus = null;

  function wait(ms, tok) {
    return new Promise((resolve, reject) => {
      setTimeout(() => (tok === token ? resolve() : reject(new Error('cancel'))), ms);
    });
  }

  function visible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  }

  function unionRect(selectors) {
    const els = selectors.map((s) => $(s)).filter(visible);
    if (!els.length) return null;
    let l = Infinity; let t = Infinity; let r = -Infinity; let b = -Infinity;
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      l = Math.min(l, rect.left);
      t = Math.min(t, rect.top);
      r = Math.max(r, rect.right);
      b = Math.max(b, rect.bottom);
    });
    return { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t };
  }

  function placeCard(rect) {
    const cw = Math.min(440, window.innerWidth - 32);
    const ch = card.offsetHeight || 220;
    const gap = 22;
    let left = window.innerWidth / 2 - cw / 2;
    let top = window.innerHeight / 2 - ch / 2;

    if (rect) {
      /* Try right of target first, then left, then above, then below */
      if (rect.right + gap + cw <= window.innerWidth - 16) {
        left = rect.right + gap;
        top = Math.min(Math.max(16, rect.top + rect.height / 2 - ch / 2), window.innerHeight - ch - 16);
      } else if (rect.left - gap - cw >= 16) {
        left = rect.left - gap - cw;
        top = Math.min(Math.max(16, rect.top + rect.height / 2 - ch / 2), window.innerHeight - ch - 16);
      } else if (rect.top - gap - ch >= 16) {
        left = Math.min(Math.max(16, rect.left + rect.width / 2 - cw / 2), window.innerWidth - cw - 16);
        top = rect.top - gap - ch;
      } else {
        left = Math.min(Math.max(16, rect.left + rect.width / 2 - cw / 2), window.innerWidth - cw - 16);
        top = Math.min(window.innerHeight - ch - 16, Math.max(16, rect.bottom + gap));
      }
    }

    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }

  function spawnEl(cls, pt, html) {
    const el = document.createElement('div');
    el.className = cls;
    el.style.left = `${pt.x}px`;
    el.style.top = `${pt.y}px`;
    el.innerHTML = html || '';
    demo.appendChild(el);
    return el;
  }

  function ripple(pt) {
    const r = spawnEl('tour-ripple', pt);
    setTimeout(() => r.remove(), 680);
  }

  async function runDemo(kind, tok) {
    demo.innerHTML = '';
    if (kind === 'none') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    try {
      while (tok === token) {
        if (kind === 'drag') {
          const objEl = $('#obj-card');
          const tgtEl = document.querySelector('#sense-row .sense-btn:nth-child(2)') || $('#sense-row');
          if (!visible(objEl) || !visible(tgtEl)) return;
          const aR = objEl.getBoundingClientRect();
          const bR = tgtEl.getBoundingClientRect();
          const a = { x: aR.left + aR.width / 2, y: aR.top + aR.height / 2 };
          const b = { x: bR.left + bR.width / 2, y: bR.top + bR.height / 2 };
          const hand = spawnEl('tour-hand', a, HAND);
          await wait(350, tok);
          hand.classList.add('is-press');
          ripple(a);
          await wait(240, tok);
          hand.animate(
            [{ left: `${a.x}px`, top: `${a.y}px` }, { left: `${b.x}px`, top: `${b.y}px` }],
            { duration: 950, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
          );
          await wait(1000, tok);
          hand.classList.remove('is-press');
          ripple(b);
          await wait(700, tok);
          demo.innerHTML = '';
          await wait(350, tok);
        } else if (kind === 'tap') {
          const btn = $('#answer-btn');
          if (!visible(btn)) return;
          const r = btn.getBoundingClientRect();
          const pt = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
          const hand = spawnEl('tour-hand', { x: pt.x + 48, y: pt.y + 40 }, HAND);
          hand.animate(
            [{ left: `${pt.x + 48}px`, top: `${pt.y + 40}px` }, { left: `${pt.x}px`, top: `${pt.y}px` }],
            { duration: 600, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
          );
          await wait(650, tok);
          hand.classList.add('is-press');
          ripple(pt);
          await wait(250, tok);
          hand.classList.remove('is-press');
          await wait(850, tok);
          demo.innerHTML = '';
          await wait(350, tok);
        }
      }
    } catch (e) { /* cancelled */ }
  }

  function renderStep() {
    token += 1;
    const tok = token;
    const step = STEPS[idx];
    const tUI = (DATA && DATA.ui && DATA.ui.tour) || {};

    stepEl.textContent = `${tUI.stepLabel || 'પગલું'} ${toGu(idx + 1)} / ${toGu(STEPS.length)}`;
    titleEl.textContent = step.title;
    bodyEl.textContent = step.body;

    dotsEl.innerHTML = STEPS.map((_, i) => `<span class="tour-dot${i === idx ? ' is-active' : ''}"></span>`).join('');
    prevBtn.textContent = tUI.prev || 'પાછળ';
    prevBtn.disabled = idx === 0;
    nextBtn.textContent = idx === STEPS.length - 1 ? (tUI.done || 'રમવાનું શરૂ કરો') : (tUI.next || 'આગળ');

    const pad = 12;
    const rect = unionRect(step.targets);
    if (rect) {
      spot.style.left = `${Math.max(4, rect.left - pad)}px`;
      spot.style.top = `${Math.max(4, rect.top - pad)}px`;
      spot.style.width = `${Math.min(window.innerWidth - 8, rect.width + pad * 2)}px`;
      spot.style.height = `${Math.min(window.innerHeight - 8, rect.height + pad * 2)}px`;
    }

    placeCard(rect);
    runDemo(step.demo, tok);
  }

  function openTour(startIdx) {
    lastFocus = document.activeElement;
    idx = typeof startIdx === 'number' ? startIdx : 0;
    tour.hidden = false;
    spot.style.transition = 'none';
    card.style.transition = 'none';
    renderStep();
    requestAnimationFrame(() => {
      spot.style.transition = '';
      card.style.transition = '';
    });
    nextBtn.focus();
  }

  function closeTour() {
    token += 1;
    demo.innerHTML = '';
    tour.hidden = true;
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
    } else {
      helpBtn.focus();
    }
  }

  helpBtn.addEventListener('click', openTour);
  closeBtn.addEventListener('click', closeTour);
  prevBtn.addEventListener('click', () => {
    if (idx > 0) { idx -= 1; renderStep(); }
  });
  nextBtn.addEventListener('click', () => {
    if (idx < STEPS.length - 1) { idx += 1; renderStep(); }
    else closeTour();
  });
  tour.addEventListener('click', (e) => {
    if (e.target === tour) closeTour();
  });
  window.addEventListener('resize', () => {
    if (!tour.hidden) renderStep();
  });
  document.addEventListener('keydown', (e) => {
    if (tour.hidden) return;
    if (e.key === 'Escape') closeTour();
    else if (e.key === 'ArrowRight' && idx < STEPS.length - 1) { idx += 1; renderStep(); }
    else if (e.key === 'ArrowLeft' && idx > 0) { idx -= 1; renderStep(); }
  });

  window.wg268Tour = {
    open: openTour,
    close: closeTour,
    goTo: (i) => {
      idx = i;
      if (tour.hidden) {
        openTour(i);
      } else {
        spot.style.transition = 'none';
        card.style.transition = 'none';
        renderStep();
      }
    }
  };
}());

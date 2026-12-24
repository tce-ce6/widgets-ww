/* Guided Help tour for कहानी में रंग भरो (wg334).
   Never auto-started; opens only when #help-btn is clicked. */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const stage = $('#stage');
  const helpBtn = $('#help-btn');

  if (!tour || !helpBtn) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAND = '<svg viewBox="0 0 24 24" width="44" height="44"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#0277bd" stroke-width="1.5" stroke-linejoin="round"/></svg>';

  const tUI = (DATA && DATA.ui && DATA.ui.tour) || {};

  const STEPS = [
    {
      title: 'पेन चुनो',
      text: 'पहले नीचे ट्रे में से किसी भी हाइलाइटर पेन पर टैप करो। स्पीकर बटन से पेन पर लिखा अर्थ सुन सकते हो।',
      target: () => unionRect($$('#pen-tray-area .pen')),
      tap: () => $('#pen-tray-area .pen')
    },
    {
      title: 'सही शब्द पर टैप करो',
      text: 'अब कहानी में उस शब्द को ढूँढो जो चुने हुए पेन के अर्थ में आया है और उस पर टैप करके रंग भरो।',
      target: () => unionRect([$('#book-area')]),
      tap: null
    },
    {
      title: 'उत्तर देखें',
      text: 'ज़रूरत पड़ने पर «उत्तर देखें» से सही शब्द देख सकते हो। फिर «उत्तर छिपाएँ» दबाकर दोबारा कोशिश करो।',
      target: () => unionRect([$('#btn-answer')]),
      tap: () => $('#btn-answer')
    },
    {
      title: 'अगला उदाहरण',
      text: 'नई कहानी पढ़ने और अभ्यास करने के लिए कभी भी «अगला उदाहरण» दबाओ।',
      target: () => unionRect([$('#btn-next')]),
      tap: () => $('#btn-next')
    }
  ];

  let stepIndex = 0;
  let token = 0;
  let opener = null;

  function wait(ms, tok) {
    return new Promise((resolve, reject) => {
      setTimeout(() => (tok === token ? resolve() : reject(new Error('cancel'))), ms);
    });
  }

  function unionRect(els) {
    const rects = els
      .filter((el) => el && el.getBoundingClientRect)
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);
    if (!rects.length) return null;
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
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

  function ripple(pt) {
    const el = make('tour-ripple', pt);
    setTimeout(() => el.remove(), 700);
  }

  async function tapLoop(tok, getEl) {
    if (reduceMotion) return;
    try {
      while (tok === token) {
        const el = getEl();
        if (!el) return;
        const r = el.getBoundingClientRect();
        const pt = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        const start = { x: pt.x + 58, y: pt.y + 48 };
        const hand = make('tour-hand', start, HAND);
        hand.animate(
          [{ left: `${start.x}px`, top: `${start.y}px` }, { left: `${pt.x}px`, top: `${pt.y}px` }],
          { duration: 650, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
        );
        await wait(700, tok);
        hand.classList.add('is-press');
        ripple(pt);
        await wait(220, tok);
        hand.classList.remove('is-press');
        await wait(800, tok);
        layer.innerHTML = '';
        await wait(400, tok);
      }
    } catch (e) { /* cancelled */ }
  }

  function placeCard(rect) {
    const margin = 14;
    const gap = 22;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cw = card.offsetWidth || 420;
    const ch = card.offsetHeight || 200;
    let left = (vw - cw) / 2;
    let top = (vh - ch) / 2;

    if (rect) {
      left = rect.left + rect.width / 2 - cw / 2;
      if (rect.top - gap - ch >= margin) {
        top = rect.top - gap - ch;
      } else if (rect.bottom + gap + ch <= vh - margin) {
        top = rect.bottom + gap;
      } else {
        top = Math.min(vh - ch - margin, Math.max(margin, rect.top + 20));
        left = rect.left + rect.width / 2 < vw / 2 ? rect.right + gap : rect.left - gap - cw;
      }
    }

    card.style.left = `${Math.max(margin, Math.min(vw - cw - margin, left))}px`;
    card.style.top = `${Math.max(margin, Math.min(vh - ch - margin, top))}px`;
  }

  function go(index) {
    stepIndex = index;
    token += 1;
    const tok = token;
    layer.innerHTML = '';
    const step = STEPS[index];
    const rect = step.target();
    const pad = 12;

    if (rect) {
      spot.hidden = false;
      Object.assign(spot.style, {
        left: `${Math.max(4, rect.left - pad)}px`,
        top: `${Math.max(4, rect.top - pad)}px`,
        width: `${Math.min(window.innerWidth - 8, rect.width + pad * 2)}px`,
        height: `${Math.min(window.innerHeight - 8, rect.height + pad * 2)}px`
      });
    } else {
      spot.hidden = true;
    }

    $('#tourCount').textContent = `${tUI.stepLabel || 'चरण'} ${index + 1} / ${STEPS.length}`;
    $('#tourTitle').textContent = step.title;
    $('#tourText').textContent = step.text;
    $('#tourBack').hidden = index === 0;
    $('#tourBack').textContent = tUI.prev || 'पीछे';
    $('#tourNext').textContent = index === STEPS.length - 1 ? (tUI.done || 'समझ गया') : (tUI.next || 'आगे');
    $('#tourDots').innerHTML = STEPS.map((_, i) => `<i class="${i === index ? 'on' : ''}"></i>`).join('');
    placeCard(rect);
    if (step.tap) tapLoop(tok, step.tap);
  }

  function open() {
    opener = document.activeElement;
    tour.classList.add('is-open', 'no-anim');
    tour.setAttribute('aria-hidden', 'false');
    if (stage) stage.inert = true;
    go(0);
    requestAnimationFrame(() => requestAnimationFrame(() => tour.classList.remove('no-anim')));
    $('#tourNext').focus({ preventScroll: true });
  }

  function close() {
    token += 1;
    layer.innerHTML = '';
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    if (stage) stage.inert = false;
    if (opener && document.body.contains(opener)) opener.focus({ preventScroll: true });
  }

  helpBtn.addEventListener('click', open);
  $('#tourSkip').addEventListener('click', close);
  $('#tourBack').addEventListener('click', () => {
    if (stepIndex > 0) go(stepIndex - 1);
  });
  $('#tourNext').addEventListener('click', () => {
    if (stepIndex < STEPS.length - 1) go(stepIndex + 1);
    else close();
  });

  document.addEventListener('keydown', (event) => {
    if (!tour.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.stopImmediatePropagation();
      close();
    } else if (event.key === 'ArrowRight') {
      $('#tourNext').click();
    } else if (event.key === 'ArrowLeft' && !$('#tourBack').hidden) {
      $('#tourBack').click();
    }
  }, true);

  window.addEventListener('resize', () => {
    if (tour.classList.contains('is-open')) go(stepIndex);
  });

  window.wg334Tour = { open, close, go };
}());

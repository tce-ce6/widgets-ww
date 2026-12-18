/* ==========================================================================
   How to play (मदद): a guided tour of the screen.
   The help button at the bottom left opens a spotlight tour with short steps
   and an animated hand showing the tap. Works in viewport coordinates, so it
   is independent of the stage scale.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const tour = $('#tour');
  const spot = $('#tourSpot');
  const layer = $('#tourDemo');
  const card = $('#tourCard');
  const HAND = '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#002e6d" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  const TXT = { step: (i, n) => `चरण ${i} / ${n}`, next: 'आगे', last: 'खेलना शुरू करो' };

  let stepIndex = 0;
  let token = 0;
  let opener = null;

  /* ---------- helpers ---------- */

  const wait = (ms, tok) => new Promise((resolve, reject) => setTimeout(() => (tok === token ? resolve() : reject(new Error('cancel'))), ms));
  const visible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const centre = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  // Box around all the visible elements.
  function unionRect(els) {
    const list = els.filter(visible).map((el) => el.getBoundingClientRect());
    if (!list.length) return null;
    const left = Math.min(...list.map((r) => r.left));
    const top = Math.min(...list.map((r) => r.top));
    const right = Math.max(...list.map((r) => r.right));
    const bottom = Math.max(...list.map((r) => r.bottom));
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
  }

  /* ---------- animated demos (each loops until the step changes) ---------- */

  // Move the hand to each point and press it, over and over.
  async function tapLoop(tok, getPoints) {
    try {
      while (true) {
        const pts = getPoints();
        if (!pts.length) return;
        const first = pts[0];
        let prev = { x: first.x + 70, y: first.y + 60 };
        const hand = make('tour-hand', prev, HAND);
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

  /* ---------- tour steps ---------- */

  const cards = () => $$('#word-cards .word-card:not(.is-used)').filter(visible);

  const STEPS = [
    {
      title: 'निर्देश सुनो',
      text: 'निर्देश सुनने के लिए <b>ध्वनि चिह्न</b> को छुओ।',
      target: () => unionRect([$('#i-text')]),
      anim: (tok) => tapLoop(tok, () => [centre($('#sound-btn'))])
    },
    {
      title: 'सही क्रम में शब्द चुनो',
      text: 'शब्दों को <b>वाक्य के सही क्रम</b> में छुओ। गलत शब्द फिसलकर अपनी जगह लौट आएगा। फिर से कोशिश करो।',
      target: () => unionRect([$('#option-patch')]),
      anim: (tok) => tapLoop(tok, () => cards().slice(0, 1).map(centre))
    },
    {
      title: 'सीढ़ी पर वाक्य बनाओ',
      text: 'सही शब्द <b>ऊपर से नीचे</b> सीढ़ी पर लगते हैं और बंदर एक पायदान नीचे उतरता है। अगला खाली पायदान <b>चमकता</b> है।',
      target: () => unionRect($$('.ladder:not([hidden]) .plank')),
      anim: null
    },
    {
      title: 'बंदर को आम खिलाओ',
      text: 'वाक्य पूरा होने पर बंदर <b>टोकरी</b> में कूदकर आम खाता है।',
      target: () => unionRect([$('#basket'), $('#mangos')]),
      anim: null
    },
    {
      title: 'तुम्हारी प्रगति',
      text: 'जो वाक्य तुम खुद पूरा करते हो, उसका <b>आम</b> रंग से भर जाता है। किसी भी आम को छूकर उस उदाहरण पर जा सकते हो।',
      target: () => unionRect($$('#mango-panel .mango')),
      anim: null
    },
    {
      title: 'उत्तर और अगला उदाहरण',
      text: '<b>उत्तर देखें</b> से पूरा वाक्य बनता है और <b>उत्तर छिपाएँ</b> से तुम अपनी पहली स्थिति पर लौट आते हो। <b>अगला उदाहरण</b> से नया वाक्य आता है।',
      target: () => unionRect([$('#check-btn'), $('#next-btn')]),
      anim: (tok) => tapLoop(tok, () => [centre($('#check-btn')), centre($('#next-btn'))])
    }
  ];

  /* ---------- card placement and rendering ---------- */

  function placeCard(rect) {
    const m = 12; const gap = 24; const W = innerWidth; const H = innerHeight;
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
        left = rect.left + rect.width / 2 < W / 2 ? rect.right + gap : rect.left - gap - cw;
        if (left < m || left + cw > W - m) left = rect.left + rect.width / 2 < W / 2 ? W - cw - m - 16 : m + 16;
      }
    }
    card.style.left = `${Math.max(m, Math.min(W - cw - m, left))}px`;
    card.style.top = `${Math.max(m, Math.min(H - ch - m, top))}px`;
  }

  function go(index) {
    stepIndex = index;
    const tok = ++token;
    clearDemo();
    const step = STEPS[index];
    const rect = step.target();
    const pad = 10;
    spot.hidden = !rect;
    if (rect) {
      Object.assign(spot.style, {
        left: `${rect.left - pad}px`, top: `${rect.top - pad}px`,
        width: `${rect.width + pad * 2}px`, height: `${rect.height + pad * 2}px`
      });
    }
    $('#tourCount').textContent = TXT.step(index + 1, STEPS.length);
    $('#tourTitle').textContent = step.title;
    $('#tourText').innerHTML = step.text;
    $('#tourBack').hidden = index === 0;
    $('#tourNext').textContent = index === STEPS.length - 1 ? TXT.last : TXT.next;
    $('#tourDots').innerHTML = STEPS.map((_, k) => `<i class="${k === index ? 'on' : ''}"></i>`).join('');
    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    placeCard(rect);
    if (step.anim) step.anim(tok);
  }

  function open() {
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

  /* ---------- the help button, bottom left of the stage (inside the SVG) ---------- */

  const button = $('#help-btn');
  button.addEventListener('click', open);
  button.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    open();
  });
}());

/* Help guide (मदद): a spotlight tour with a short card for each step and an animated hand.
   Opens only from the help button. The steps are in content-data.js (help).
   Works in window coordinates, so it does not depend on the stage scale. */
(function () {
  'use strict';

  const C = window.LETTER_CONTENT;
  const $ = (id) => document.getElementById(id);
  const tour = $('tour');
  const spot = $('tourSpot');
  const layer = $('tourDemo');
  const card = $('tourCard');
  const stage = $('stage');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAND = '<svg viewBox="0 0 24 24" width="44" height="44"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff" stroke="#27308a" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  let steps = [];
  let index = 0;
  let token = 0; // changes with every step, which stops the previous step's hand

  const isOpen = () => tour.classList.contains('is-open');
  const rects = (sel) => [...document.querySelectorAll(sel)].map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);

  // one box around everything the selector matches on screen
  function targetRect(sel) {
    const list = rects(sel);
    if (!list.length) return null;
    const left = Math.min(...list.map((r) => r.left));
    const top = Math.min(...list.map((r) => r.top));
    const right = Math.max(...list.map((r) => r.right));
    const bottom = Math.max(...list.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  /* ---------- animated hand ---------- */
  function mark(cls, pt, html) {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html || '';
    el.style.left = `${pt.x}px`;
    el.style.top = `${pt.y}px`;
    layer.appendChild(el);
    return el;
  }
  async function tapLoop(sel) {
    const mine = token;
    const wait = (ms) => new Promise((resolve) => setTimeout(() => resolve(mine === token), ms));
    while (mine === token) {
      const r = rects(sel)[0];
      if (!r) return;
      const to = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      const from = { x: to.x + 70, y: to.y + 60 };
      const hand = mark('tour-hand', from, HAND);
      hand.animate(
        [{ left: `${from.x}px`, top: `${from.y}px` }, { left: `${to.x}px`, top: `${to.y}px` }],
        { duration: 650, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' },
      );
      if (!await wait(700)) return;
      hand.classList.add('is-press');
      mark('tour-ripple', to);
      if (!await wait(200)) return;
      hand.classList.remove('is-press');
      if (!await wait(1200)) return;
      layer.innerHTML = '';
      if (!await wait(400)) return;
    }
  }

  /* ---------- card ---------- */
  // below or above the spot where there is room, otherwise beside it
  function placeCard(r) {
    const m = 16;
    const gap = 24;
    const W = window.innerWidth;
    const H = window.innerHeight;
    card.style.width = '';
    let w = card.offsetWidth;
    let h = card.offsetHeight;
    let left = r.left + r.width / 2 - w / 2;
    let top;
    if (r.bottom + gap + h <= H - m) top = r.bottom + gap;
    else if (r.top - gap - h >= m) top = r.top - gap - h;
    else {
      const roomRight = W - r.right;
      const room = Math.max(roomRight, r.left) - gap - m;
      if (room < 200) { // a wide spot on a small screen: a wide, low card under or over it
        card.style.width = `${W - 2 * m}px`;
        w = card.offsetWidth;
        h = card.offsetHeight;
        card.style.left = `${m}px`;
        card.style.top = `${H - r.bottom > r.top ? H - h - 8 : 8}px`;
        void card.offsetWidth;
        return;
      }
      if (w > room) { // a narrower card still fits beside a wide spot
        card.style.width = `${Math.max(260, room)}px`;
        w = card.offsetWidth;
        h = card.offsetHeight;
      }
      top = r.top + r.height / 2 - h / 2;
      left = roomRight > r.left ? r.right + gap : r.left - gap - w;
    }
    card.style.left = `${Math.max(m, Math.min(W - w - m, left))}px`;
    card.style.top = `${Math.max(m, Math.min(H - h - m, top))}px`;
    void card.offsetWidth; // apply the position now, so that no-anim still counts for it
  }

  function showStep(i) {
    index = i;
    token += 1;
    layer.innerHTML = '';
    const step = steps[i];
    const last = i === steps.length - 1;
    const r = targetRect(step.target);
    const pad = 10;
    Object.assign(spot.style, {
      left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px`,
    });
    $('tourCount').textContent = `${C.text.helpStep} ${i + 1} / ${steps.length}`;
    $('tourTitle').textContent = step.title;
    $('tourText').innerHTML = step.text;
    $('tourDots').innerHTML = steps.map((s, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    $('tourBack').hidden = i === 0;
    $('tourNext').textContent = last ? C.text.finish : C.text.next;
    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    placeCard(r);
    $('tourNext').focus({ preventScroll: true });
    if (step.tap && !reduce) tapLoop(step.tap);
  }

  function open() {
    if (rects('#options .option.is-right').length) return; // the next box is about to appear
    const page = document.querySelector('.screen:not([hidden])').id;
    steps = (C.help[page] || []).filter((s) => rects(s.target).length && !(s.noPopup && !$('popup').hidden));
    if (!steps.length) return;
    tour.classList.add('is-open', 'no-anim');
    tour.setAttribute('aria-hidden', 'false');
    stage.inert = true;
    showStep(0);
    requestAnimationFrame(() => requestAnimationFrame(() => tour.classList.remove('no-anim')));
  }
  function close() {
    token += 1;
    layer.innerHTML = '';
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    stage.inert = false;
    $('help-btn').focus({ preventScroll: true });
  }
  const next = () => (index < steps.length - 1 ? showStep(index + 1) : close());
  const back = () => { if (index > 0) showStep(index - 1); };

  $('help-btn').addEventListener('click', open);
  $('tourSkip').addEventListener('click', close);
  $('tourNext').addEventListener('click', next);
  $('tourBack').addEventListener('click', back);
  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') back();
  });
  window.addEventListener('resize', () => {
    if (!isOpen()) return;
    tour.classList.add('no-anim'); // stay on the target while the window changes size
    showStep(index);
    requestAnimationFrame(() => requestAnimationFrame(() => tour.classList.remove('no-anim')));
  });
}());

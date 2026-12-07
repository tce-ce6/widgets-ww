/* ==========================================================================
   wg241 Preservation Lab (EVS, Grades 4-5)

   The child picks one of 17 foods, reads how long it must be kept, and picks
   one of three ways to preserve it. A wrong way shows the food "Spoiled" in
   that way's container and the way is crossed out; the right way shows it
   "Still good", explains why, ticks the food and fills one header dot.
   All 17 saved opens the Food Saver list.

   Behaviour and copy: reference/en_evs_05_wg241.docx and .html.
   Layout and look: reference/widget assets/AI/en_evs_05_wg241.svg; every
   picture in assets/svg is cut from that file at its design position.
   Content: js/content-data.js.
   ========================================================================== */
(function () {
  'use strict';

  const C = window.PRESERVATION_CONTENT;
  const FOODS = C.foods;
  const METHODS = C.methods;
  const TOTAL = FOODS.length;
  const FOOD = Object.fromEntries(FOODS.map((f) => [f.id, f]));
  const SVG = './assets/svg/';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- copy from content-data.js ---------- */
  $$('[data-copy]').forEach((el) => {
    const v = el.dataset.copy.split('.').reduce((o, k) => (o ? o[k] : undefined), C);
    if (Array.isArray(v)) {
      el.textContent = '';
      v.forEach((line) => { const s = document.createElement('span'); s.textContent = line; el.appendChild(s); });
    } else if (typeof v === 'string') {
      el.textContent = v;
    }
  });

  /* ---------- stage scaling (1920 x 1080 design px) ---------- */
  const outer = $('#outer');
  function fitStage() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    outer.style.width = `${1920 * s}px`;
    outer.style.height = `${1080 * s}px`;
    document.documentElement.style.setProperty('--s', s);
  }
  fitStage();
  addEventListener('resize', fitStage);

  /* ---------- elements ---------- */
  const container = $('#container');
  const foodsEl = $('#foods');
  const optsEl = $('#opts');
  const question = $('#question');
  const pickFirst = $('#pickFirst');
  const pickCard = $('#pickCard');
  const pickEmpty = $('#pickEmpty');
  const bubble = $('#bubble');
  const bubbleTxt = $('#bubbleTxt');
  const result = $('#result');
  const scene = $('#scene');
  const savedNote = $('#savedNote');
  const badgeBtn = $('#badgeBtn');
  const live = $('#live');
  const burstLayer = $('#burstLayer');

  /* ---------- state ---------- */
  let screen = 'home';
  const state = { food: null, pick: null, wrong: {}, solved: {} };
  function resetState() {
    state.food = null;
    state.pick = null;
    state.solved = {};
    state.wrong = {};
    FOODS.forEach((f) => { state.wrong[f.id] = []; });
  }
  resetState();
  const savedCount = () => Object.keys(state.solved).length;

  function show(name) {
    screen = name;
    container.dataset.screen = name;
    $$('.screen').forEach((s) => s.classList.toggle('show', s.id === `screen-${name}`));
  }

  function replay(el, cls) {
    if (reduce || !el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function say(text) {
    live.textContent = '';
    requestAnimationFrame(() => { live.textContent = text; });
  }

  /* ---------- confetti (stage coordinates) ---------- */
  const COLOURS = ['#ff3939', '#12fe49', '#fff717', '#68dcff', '#f7901e', '#ac007f'];
  function burst(cx, cy, count) {
    if (reduce) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.background = COLOURS[i % COLOURS.length];
      burstLayer.appendChild(p);
      const a = Math.random() * Math.PI * 2;
      const d = 80 + Math.random() * 170;
      p.animate(
        [{ transform: 'translate(0, 0) rotate(0)', opacity: 1 },
          { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 40}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }],
        { duration: 850, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }
      ).onfinish = () => p.remove();
    }
  }
  function rain(layer, count) {
    if (reduce) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 1920}px`;
      p.style.top = '-30px';
      p.style.background = COLOURS[i % COLOURS.length];
      layer.appendChild(p);
      const dx = (Math.random() - 0.5) * 300;
      p.animate(
        [{ transform: 'translate(0, 0) rotate(0)' }, { transform: `translate(${dx}px, 1140px) rotate(${360 + Math.random() * 720}deg)` }],
        { duration: 2400 + Math.random() * 2000, delay: Math.random() * 900, easing: 'ease-in', fill: 'both' }
      ).onfinish = () => p.remove();
    }
  }
  // Centre of an element in stage px.
  function stagePoint(el) {
    const s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s')) || 1;
    const o = outer.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: (r.left - o.left + r.width / 2) / s, y: (r.top - o.top + r.height / 2) / s };
  }

  /* ---------- box 1: food buttons (XD grid: 204x129, 8 per row) ---------- */
  FOODS.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'food';
    b.dataset.id = f.id;
    b.style.left = `${102 + 217 * (i % 8)}px`;
    b.style.top = `${162 + 147 * Math.floor(i / 8)}px`;
    b.innerHTML = `<img class="food-art" src="${SVG}food-${f.id}.svg" alt=""><span class="food-lbl">${f.name}</span>` +
      `<img class="food-tick" src="${SVG}badge-right.svg" alt="">`;
    b.addEventListener('click', () => pickFood(f.id));
    foodsEl.appendChild(b);
  });
  const foodBtns = $$('.food', foodsEl);

  /* ---------- header: foods saved ---------- */
  const dotsEl = $('#progressDots');
  dotsEl.innerHTML = FOODS.map(() => '<i></i>').join('');
  const dots = $$('i', dotsEl);

  function renderProgress() {
    const n = savedCount();
    $('#progressTxt').textContent = C.lab.saved(n, TOTAL);
    FOODS.forEach((f, i) => dots[i].classList.toggle('on', !!state.solved[f.id]));
  }

  function renderFoods() {
    foodBtns.forEach((b) => {
      const id = b.dataset.id;
      const saved = !!state.solved[id];
      b.classList.toggle('is-picked', id === state.food);
      b.classList.toggle('is-saved', saved);
      b.setAttribute('aria-pressed', String(id === state.food));
      b.setAttribute('aria-label', FOOD[id].name + (saved ? ', saved' : ''));
    });
  }

  /* ---------- box 2: question and the three ways ---------- */
  function renderOpts() {
    const f = state.food ? FOOD[state.food] : null;
    pickFirst.hidden = !!f;
    pickEmpty.hidden = !!f;
    pickCard.hidden = !f;
    question.hidden = !f;
    optsEl.textContent = '';
    if (!f) return;

    $('#pickCardImg').src = `${SVG}card-${f.id}.svg`;
    $('#pickCardLbl').textContent = f.name;
    question.textContent = f.q;
    const solved = !!state.solved[f.id];
    f.opts.forEach((mid, slot) => {
      const m = METHODS[mid];
      const isWrong = state.wrong[f.id].includes(mid);
      const isRight = solved && mid === f.ok;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `opt slot-${slot}${isWrong ? ' wrong' : ''}${isRight ? ' right' : ''}${solved && !isRight ? ' done' : ''}`;
      b.dataset.id = mid;
      b.disabled = solved || isWrong;
      b.innerHTML = `<img class="opt-art" src="${SVG}opt-${mid}.svg" alt=""><span class="opt-lbl">${m.name}</span>` +
        (isWrong || isRight ? `<img class="opt-mark" src="${SVG}badge-${isWrong ? 'wrong' : 'right'}.svg" alt="">` : '');
      b.setAttribute('aria-label', m.name + (isWrong ? ', incorrect' : isRight ? ', correct' : ''));
      b.addEventListener('click', () => pickMethod(mid));
      optsEl.appendChild(b);
    });
  }

  /* ---------- What happens to the food ---------- */
  function renderResult() {
    const f = state.food ? FOOD[state.food] : null;
    const m = state.pick;
    result.hidden = !f;
    bubble.hidden = !(f && m);
    savedNote.hidden = true;
    badgeBtn.hidden = true;
    if (!f) return;

    if (!m) {
      result.dataset.state = 'idle';
      $('#sceneImg').removeAttribute('src');
      $('#sceneName').textContent = C.lab.pickWay;
      return;
    }

    const ok = m === f.ok;
    result.dataset.state = ok ? 'right' : 'wrong';
    $('#when').textContent = f.when;
    $('#statusIcon').src = `${SVG}badge-${ok ? 'right' : 'wrong'}.svg`;
    $('#statusTxt').textContent = ok ? C.lab.stillGood : C.lab.spoiled;
    $('#preserved').textContent = C.lab.preservedThisWay(f.short);
    $('#sceneImg').src = `${SVG}scene-${m}.svg`;
    $('#sceneImg').alt = `${f.name} kept by ${METHODS[m].name.toLowerCase()}: ${ok ? C.lab.stillGood : C.lab.spoiled}`;
    $('#sceneName').textContent = METHODS[m].name;

    bubble.dataset.state = ok ? 'right' : 'wrong';
    bubbleTxt.textContent = '';
    if (ok) {
      const l1 = document.createElement('span');
      l1.textContent = `${C.lab.correct} ${f.yes}`;
      const l2 = document.createElement('span');
      l2.textContent = METHODS[f.ok].how;
      bubbleTxt.append(l1, l2);
      const n = savedCount();
      const all = n === TOTAL;
      savedNote.textContent = all ? C.lab.allSaved(TOTAL) : C.lab.savedNote(n, TOTAL);
      savedNote.hidden = false;
      badgeBtn.hidden = !all;
    } else {
      bubbleTxt.textContent = C.lab.wrong;
    }
  }

  function renderAll() {
    renderProgress();
    renderFoods();
    renderOpts();
    renderResult();
  }

  /* ---------- picking ---------- */
  function pickFood(id) {
    if (screen !== 'lab') return;
    const changed = state.food !== id;
    if (changed) {
      bubble.classList.remove('pulse');
      savedNote.classList.remove('pulse');
    }
    state.food = id;
    state.pick = state.solved[id] || null;
    renderAll();
    if (changed) {
      replay(question, 'pop');
      replay(optsEl, 'pop');
      replay(pickCard, 'pop');
      replay(result, 'pop');
    }
    const f = FOOD[id];
    say(state.solved[id]
      ? `${f.name}, saved. ${C.lab.correct} ${f.yes}`
      : `${f.name}. ${f.when}. ${f.q} Pick one of three ways.`);
  }

  function pickMethod(mid) {
    const f = state.food ? FOOD[state.food] : null;
    if (!f || state.solved[f.id] || state.wrong[f.id].includes(mid)) return;
    state.pick = mid;
    const ok = mid === f.ok;
    if (ok) state.solved[f.id] = mid;
    else state.wrong[f.id].push(mid);
    renderAll();

    const btn = $(`.opt[data-id="${mid}"]`, optsEl);
    replay($('#scene'), 'pop');
    replay(bubble, 'pulse');
    if (ok) {
      replay(savedNote, 'pulse');
      replay(btn, 'bump');
      replay($(`.food[data-id="${f.id}"]`, foodsEl), 'bump');
      const pt = stagePoint(btn);
      burst(pt.x, pt.y, 26);
      const all = savedCount() === TOTAL;
      say(`${C.lab.correct} ${f.yes} ${METHODS[f.ok].how} ${all ? C.lab.allSaved(TOTAL) : C.lab.savedNote(savedCount(), TOTAL)}`);
      if (all) {
        rain(burstLayer, 90);
        badgeBtn.focus({ preventScroll: true });
        return;
      }
    } else {
      replay(btn, 'shake');
      say(`${METHODS[mid].name}: ${C.lab.spoiled}. ${C.lab.wrong}`);
    }
    // Keep keyboard focus on a live control.
    const next = $('.opt:not(:disabled)', optsEl) || $(`.food[data-id="${f.id}"]`, foodsEl);
    if (next) next.focus({ preventScroll: true });
  }

  /* ---------- screens ---------- */
  $('#startBtn').addEventListener('click', () => {
    show('lab');
    renderAll();
    foodBtns[0].focus({ preventScroll: true });
  });

  function restart() {
    resetState();
    renderAll();
    show('home');
    $('#startBtn').focus({ preventScroll: true });
  }
  $('#restartBtn').addEventListener('click', restart);
  $('#againBtn').addEventListener('click', restart);

  badgeBtn.addEventListener('click', () => {
    const list = $('#doneList');
    list.textContent = '';
    FOODS.forEach((f) => {
      const li = document.createElement('li');
      li.style.setProperty('--i', list.children.length);
      li.innerHTML = `<b>${f.short}</b><span>${METHODS[f.ok].name}</span>`;
      list.appendChild(li);
    });
    show('done');
    rain($('#rainLayer'), 140);
    setTimeout(() => rain($('#rainLayer'), 80), 900);
    $('#doneTitle').focus({ preventScroll: true });
  });

  /* ---------- Insights modal ---------- */
  const modal = $('#insightsModal');
  const dim = $('#modalDim');
  const insightsBtn = $('#insightsBtn');
  (function buildInsights() {
    const I = C.insights;
    const body = $('#insightsBody');
    I.paras.forEach((t) => { const p = document.createElement('p'); p.textContent = t; body.appendChild(p); });
    const h = document.createElement('h3'); h.textContent = I.listTitle; body.appendChild(h);
    const ul = document.createElement('ul');
    I.list.forEach(([k, v]) => { const li = document.createElement('li'); li.innerHTML = `<b>${k}:</b> ${v}`; ul.appendChild(li); });
    body.appendChild(ul);
  }());

  let modalOpener = null;
  function openInsights() {
    modalOpener = document.activeElement;
    modal.hidden = false;
    dim.hidden = false;
    container.classList.add('has-modal');
    insightsBtn.setAttribute('aria-expanded', 'true');
    replay(modal, 'pop');
    $('#insightsClose').focus({ preventScroll: true });
  }
  function closeInsights() {
    if (modal.hidden) return;
    modal.hidden = true;
    dim.hidden = true;
    container.classList.remove('has-modal');
    insightsBtn.setAttribute('aria-expanded', 'false');
    if (modalOpener && document.body.contains(modalOpener)) modalOpener.focus({ preventScroll: true });
  }
  insightsBtn.addEventListener('click', () => (modal.hidden ? openInsights() : closeInsights()));
  $('#insightsClose').addEventListener('click', closeInsights);
  dim.addEventListener('click', closeInsights);
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeInsights(); return; }
    if (e.key === 'Tab') {
      // Keep focus inside: Insights button, the text and Close.
      const f = [insightsBtn, $('#insightsBody'), $('#insightsClose')];
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus({ preventScroll: true });
    }
  });

  // For the Help tour.
  window.PRESERVATION_LAB = {
    screen: () => screen,
    food: () => state.food,
    picked: () => state.pick
  };

  renderAll();
}());

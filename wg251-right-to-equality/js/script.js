/* Right to Equality (wg251)
   Intro choice, a wheel of five situations that unlock in order, a ten-card sorting task and a
   tap-to-recap summary. Text and data: js/content-data.js. Layout follows the XD. */
(function () {
  'use strict';

  const C = window.EQUALITY_CONTENT;
  const CONCEPTS = C.concepts;
  const CARDS = C.sort.cards;
  const HINT_TIME = 8000; // how long a wrong card shows its hint
  const DRAG_START = 8; // pixels the pointer must move before a press becomes a drag

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- stage scaling ---------- */
  let stageScale = 1;
  let stageOrigin = [0, 0];
  function fitStage() {
    stageScale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stageOrigin = [(window.innerWidth - 1920 * stageScale) / 2, (window.innerHeight - 1080 * stageScale) / 2];
    stage.style.transform = `translate(${stageOrigin[0]}px, ${stageOrigin[1]}px) scale(${stageScale})`;
  }
  const toStage = (x, y) => [(x - stageOrigin[0]) / stageScale, (y - stageOrigin[1]) / stageScale];
  function stageRect(el) {
    const r = el.getBoundingClientRect();
    const [left, top] = toStage(r.left, r.top);
    return { left, top, right: left + r.width / stageScale, bottom: top + r.height / stageScale };
  }

  /* ---------- helpers ---------- */
  function make(tag, cls, parent, html) {
    const e = document.createElement(tag);
    if (tag === 'button') e.type = 'button';
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  const paras = (lines) => lines.map((line) => `<p>${line}</p>`).join('');
  const spans = (lines) => lines.map((line) => `<span>${line}</span>`).join(' ');
  const press = (buttons, index) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === index));
  // restart the entrance animation when the text changes
  function show(el, html) {
    el.hidden = true;
    el.innerHTML = html;
    void el.offsetWidth;
    el.hidden = false;
  }

  /* ---------- state ---------- */
  let state;
  function freshState() {
    return {
      intro: -1,
      done: 0, // number of finished tiles; also the index of the glowing tile
      answers: CONCEPTS.map(() => -1),
      placed: 0,
      opened: new Set()
    };
  }
  let concept = 0; // open situation

  /* ---------- screens ---------- */
  function showScreen(name) {
    stage.dataset.screen = name;
    document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.dataset.screen !== name; });
    $('homeBtn').hidden = name === 'intro';
    $('helpBtn').hidden = name === 'intro';
    const allDone = name === 'wheel' && state.done === CONCEPTS.length;
    $('instruction').textContent = allDone ? '' : C[name].instruction;
    $('instruction').focus({ preventScroll: true });
  }

  /* ---------- 1. intro ---------- */
  C.intro.people.forEach((p, i) => {
    make('div', 'person', $('people'), `
      <img src="./assets/svg/${p.id}.svg" alt="">
      <p class="person-name">${p.name}</p>
      <p class="person-score">Score: <b>${p.score}</b></p>`);
    make('button', 'choice', $('choices'), p.name.toUpperCase())
      .addEventListener('click', () => { state.intro = i; drawIntro(); });
  });
  $('statement').innerHTML = C.intro.statement.join('<br>');
  $('introQuestion').textContent = C.intro.question;
  $('transition').innerHTML = paras(C.intro.transition);
  $('continueBtn').textContent = C.intro.next;
  $('continueBtn').addEventListener('click', openWheel);

  function drawIntro() {
    press([...$('choices').children], state.intro);
    $('transition').hidden = state.intro < 0;
    $('continueBtn').hidden = state.intro < 0;
  }

  /* ---------- 2. wheel ---------- */
  document.querySelectorAll('.hub').forEach((hub) => {
    hub.appendChild($('hubTemplate').content.cloneNode(true));
    hub.querySelector('.hub-circle span').textContent = C.wheel.centre;
  });
  const wheelTiles = CONCEPTS.map((c, i) => {
    const tile = make('button', 'tile', $('wheelTiles'));
    tile.dataset.id = c.id;
    tile.addEventListener('click', () => openScenario(i));
    return tile;
  });
  $('sortBtn').textContent = C.wheel.next;
  $('sortBtn').addEventListener('click', () => showScreen('sort'));

  function openWheel() {
    wheelTiles.forEach((tile, i) => {
      const done = i < state.done;
      tile.classList.toggle('is-done', done);
      tile.classList.toggle('is-next', i === state.done);
      tile.disabled = i > state.done;
      tile.innerHTML = spans(CONCEPTS[i].label)
        + (done ? '<img class="tile-tick" src="./assets/svg/icon-tick.svg" alt="Done">' : '');
    });
    $('sortBtn').hidden = state.done < CONCEPTS.length;
    showScreen('wheel');
  }

  /* ---------- 3 to 7. situations ---------- */
  const answerButtons = [0, 1].map((i) => {
    const b = make('button', 'answer', $('answers'));
    b.addEventListener('click', () => {
      state.answers[concept] = i;
      if (concept === state.done) state.done += 1;
      drawAnswer();
    });
    return b;
  });
  $('backBtn').textContent = C.scenario.back;
  $('backBtn').addEventListener('click', openWheel);

  function openScenario(index) {
    concept = index;
    const c = CONCEPTS[index];
    $('conceptTag').textContent = c.label.join(' ');
    $('picture').src = `./assets/images/${c.image}`;
    $('picture').alt = c.alt;
    $('situationText').innerHTML = `${paras(c.situation)}<h4>${c.question}</h4>`;
    $('situationText').classList.toggle('is-long', c.situation.length > 3);
    answerButtons.forEach((b, i) => { b.textContent = c.answers[i].text; });
    drawAnswer();
    showScreen('scenario');
  }
  function drawAnswer() {
    const chosen = state.answers[concept];
    press(answerButtons, chosen);
    $('reveal').hidden = chosen < 0;
    $('backBtn').hidden = chosen < 0;
    if (chosen >= 0) show($('reveal'), paras(CONCEPTS[concept].answers[chosen].reveal));
  }

  /* ---------- 8. sorting ---------- */
  const rows = $('rows');
  const zones = {};
  CONCEPTS.forEach((c) => {
    const row = make('div', 'row', rows);
    row.dataset.id = c.id;
    make('button', 'row-label', row, spans(c.label));
    zones[c.id] = make('div', 'zone', row);
    row.addEventListener('click', () => { if (picked) place(picked, c.id); });
  });
  const cards = CARDS.map((data) => {
    const el = make('button', 'card', $('cards'));
    const card = { data, el, timer: 0, busy: false };
    el.addEventListener('pointerdown', (e) => pressCard(e, card));
    el.addEventListener('click', () => {
      if (dragged) { dragged = false; return; }
      if (card.busy || el.disabled) return;
      showSituation(card);
      pick(picked === card ? null : card);
    });
    return card;
  });
  $('summaryBtn').textContent = C.sort.next;
  $('summaryBtn').addEventListener('click', openSummary);

  let picked = null; // card chosen by tap or keyboard
  let drag = null;
  let dragged = false; // swallows the click that follows a drag

  function pick(card) {
    picked = card;
    cards.forEach((c) => {
      c.el.classList.toggle('is-picked', c === card);
      if (!c.el.disabled) c.el.setAttribute('aria-pressed', c === card);
    });
    rows.classList.toggle('is-active', Boolean(card));
  }
  function showSituation(card) {
    clearTimeout(card.timer);
    card.el.classList.remove('is-wrong');
    card.el.textContent = card.data.text;
  }
  function resetSort() {
    pick(null);
    $('fx').innerHTML = '';
    $('sortStatus').textContent = '';
    $('summaryBtn').hidden = true;
    Object.values(zones).forEach((z) => { z.innerHTML = ''; });
    cards.forEach((card) => {
      card.busy = false;
      card.el.disabled = false;
      card.el.classList.remove('is-right');
      showSituation(card);
    });
  }

  // a miniature of the card, as it looks inside a box
  function makeMini(card, cls, parent) {
    const mini = make('div', `mini ${cls}`, parent, `<span>${card.data.text}</span>`);
    mini.style.width = `${card.data.width}px`;
    return mini;
  }

  function place(card, zoneId) {
    pick(null);
    const right = card.data.answer === zoneId;
    showSituation(card);
    if (right) {
      makeMini(card, 'is-new', zones[zoneId]);
      card.el.textContent = card.data.right;
      card.el.classList.add('is-right');
      card.el.removeAttribute('aria-pressed');
      card.el.disabled = true;
      state.placed += 1;
      $('summaryBtn').hidden = state.placed < CARDS.length;
      $('sortStatus').textContent = `Correct. ${card.data.right}`;
      return;
    }
    card.el.textContent = card.data.wrong;
    card.el.classList.add('is-wrong');
    card.timer = setTimeout(() => showSituation(card), HINT_TIME);
    $('sortStatus').textContent = `Try again. ${card.data.wrong}`;
    returnFrom(card, zoneId);
  }

  // the wrong card shows red in the box for a moment, then goes back to its place
  function returnFrom(card, zoneId) {
    const zone = stageRect(zones[zoneId]);
    const last = zones[zoneId].lastElementChild;
    const start = last ? stageRect(last).right + 8 : zone.left + 121;
    const mini = makeMini(card, 'is-wrong', $('fx'));
    const left = Math.min(start, zone.right - 12 - card.data.width);
    const top = zone.top + 16;
    Object.assign(mini.style, { left: `${left}px`, top: `${top}px` });
    card.busy = true;
    const finish = () => { mini.remove(); card.busy = false; };
    setTimeout(() => {
      if (!mini.isConnected) return; // the task was reset meanwhile
      if (reduce) { finish(); return; }
      const home = stageRect(card.el);
      const x = (home.left + home.right) / 2 - left - card.data.width / 2;
      const y = home.top + 16 - top;
      mini.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px, ${y}px)`, opacity: 0.2 }],
        { duration: 450, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(finish, 450);
    }, 1100);
  }

  function pressCard(e, card) {
    dragged = false;
    if (drag || card.busy || card.el.disabled || e.button > 0) return;
    drag = { card, id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null };
    try { card.el.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
  }
  function startDrag() {
    const { card } = drag;
    pick(null);
    showSituation(card);
    const r = stageRect(card.el);
    const [x, y] = toStage(drag.x, drag.y);
    drag.home = r;
    drag.grab = [x - r.left, y - r.top];
    drag.ghost = make('div', 'card ghost', $('fx'), `<span>${card.data.text}</span>`);
    card.el.classList.add('is-dragging');
    rows.classList.add('is-active');
    dragged = true;
  }
  const rowAt = (x, y) => {
    const hit = document.elementsFromPoint(x, y).map((el) => el.closest('.row')).find(Boolean);
    return hit || null;
  };
  const markRow = (row) => [...rows.children].forEach((r) => r.classList.toggle('is-over', r === row));

  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_START) return;
      startDrag();
    }
    const [x, y] = toStage(e.clientX, e.clientY);
    drag.ghost.style.left = `${x - drag.grab[0]}px`;
    drag.ghost.style.top = `${y - drag.grab[1]}px`;
    markRow(rowAt(e.clientX, e.clientY));
  });

  function endDrag(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    const { card, ghost, home } = drag;
    drag = null;
    setTimeout(() => { dragged = false; }, 50);
    if (!ghost) return;
    const row = cancelled ? null : rowAt(e.clientX, e.clientY);
    markRow(null);
    rows.classList.remove('is-active');
    if (row) {
      card.el.classList.remove('is-dragging');
      ghost.remove();
      place(card, row.dataset.id);
      return;
    }
    card.busy = true;
    const finish = () => { ghost.remove(); card.el.classList.remove('is-dragging'); card.busy = false; };
    if (reduce) { finish(); return; }
    ghost.animate([{}, { left: `${home.left}px`, top: `${home.top}px` }],
      { duration: 250, easing: 'ease-out', fill: 'forwards' });
    setTimeout(finish, 250);
  }
  document.addEventListener('pointerup', (e) => endDrag(e, false));
  document.addEventListener('pointercancel', (e) => endDrag(e, true));

  /* ---------- 9. summary ---------- */
  const recapTiles = CONCEPTS.map((c, i) => {
    const tile = make('button', 'tile', $('recapTiles'));
    tile.dataset.id = c.id;
    tile.addEventListener('click', () => {
      state.opened.add(i);
      drawRecap();
    });
    return tile;
  });
  $('closing').innerHTML = paras(C.summary.closing);

  function drawRecap() {
    recapTiles.forEach((tile, i) => {
      const open = state.opened.has(i);
      if (tile.innerHTML && open === tile.classList.contains('is-open')) return;
      tile.classList.toggle('is-open', open);
      tile.setAttribute('aria-expanded', open);
      tile.innerHTML = open ? `<span>${CONCEPTS[i].takeaway}</span>` : spans(CONCEPTS[i].label);
    });
    $('closing').hidden = state.opened.size < CONCEPTS.length;
  }
  function openSummary() {
    drawRecap();
    showScreen('summary');
  }

  /* ---------- home ---------- */
  function reset() {
    state = freshState();
    drawIntro();
    resetSort();
    drawRecap();
  }
  $('homeBtn').addEventListener('click', () => {
    // progress is kept, except after the summary, when the activity starts again
    if (stage.dataset.screen === 'summary') reset();
    showScreen('intro');
  });

  /* ---------- how to play ---------- */
  const tour = { i: 0, steps: [], lastFocus: null };
  const visible = (sel) => [...document.querySelectorAll(sel)].find((el) => el.getClientRects().length) || null;

  function startTour() {
    const steps = C.tour[stage.dataset.screen].filter((s) => visible(s.target));
    Object.assign(tour, { i: 0, steps, lastFocus: document.activeElement });
    document.body.classList.add('has-tour');
    $('tour').hidden = false;
    showStep();
  }
  function endTour() {
    $('tour').hidden = true;
    document.body.classList.remove('has-tour');
    if (tour.lastFocus && tour.lastFocus.isConnected) tour.lastFocus.focus({ preventScroll: true });
  }
  function showStep() {
    const n = tour.steps.length;
    $('tourStep').textContent = `Step ${tour.i + 1} of ${n}`;
    $('tourText').textContent = tour.steps[tour.i].text;
    $('tourPrev').disabled = tour.i === 0;
    $('tourNext').textContent = tour.i === n - 1 ? 'Done' : 'Next';
    positionTour();
    $('tourNext').focus({ preventScroll: true });
  }
  function positionTour() {
    if ($('tour').hidden) return;
    const target = visible(tour.steps[tour.i].target);
    let r = stageRect(target);
    // containers whose children are placed absolutely have no size of their own
    if (r.right - r.left < 1 || r.bottom - r.top < 1) {
      const all = [...target.children].map(stageRect);
      r = {
        left: Math.min(...all.map((a) => a.left)),
        top: Math.min(...all.map((a) => a.top)),
        right: Math.max(...all.map((a) => a.right)),
        bottom: Math.max(...all.map((a) => a.bottom))
      };
    }
    const card = $('tourCard');
    const pad = 10;
    Object.assign($('tourSpot').style, {
      left: `${r.left - pad}px`,
      top: `${r.top - pad}px`,
      width: `${r.right - r.left + pad * 2}px`,
      height: `${r.bottom - r.top + pad * 2}px`
    });
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const gap = pad + 24;
    const inX = (x) => Math.min(Math.max(x, 24), 1920 - cw - 40);
    const inY = (y) => Math.min(Math.max(y, 40), 1080 - ch - 24);
    let left;
    let top;
    if (r.left - gap - cw > 20) { left = r.left - gap - cw; top = inY(r.top); }
    else if (r.right + gap + cw < 1880) { left = r.right + gap; top = inY(r.top); }
    else { left = inX(r.left); top = r.bottom + gap + ch < 1060 ? r.bottom + gap : inY(r.top - gap - ch); }
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }
  $('helpBtn').addEventListener('click', startTour);
  $('tourNext').addEventListener('click', () => {
    if (tour.i < tour.steps.length - 1) { tour.i += 1; showStep(); } else endTour();
  });
  $('tourPrev').addEventListener('click', () => { if (tour.i > 0) { tour.i -= 1; showStep(); } });
  $('tourSkip').addEventListener('click', endTour);
  document.addEventListener('keydown', (e) => {
    if ($('tour').hidden) {
      if (e.key === 'Escape') pick(null);
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); endTour(); }
    if (e.key === 'Tab') {
      const f = [$('tourSkip'), $('tourPrev'), $('tourNext')].filter((b) => !b.disabled);
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ---------- start ---------- */
  window.addEventListener('resize', () => { fitStage(); positionTour(); });
  fitStage();
  reset();
  showScreen('intro');
}());

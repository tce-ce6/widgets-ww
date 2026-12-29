/* Fort Quest: Strongholds of the Marathas (wg296). Words and places are in content-data.js. */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  const { areas, forts, types } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const stage = $('#stage');
  const card = $('#card');
  const summary = $('#summary');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (type) => `<img src="assets/images/icon-${type}.svg" alt="">`;
  const focus = (el) => { if (el) el.focus({ preventScroll: true }); };
  let shownAt = 0;

  /* ---------- state: kept when the learner goes home ---------- */
  const explored = new Set();     // numbers of the forts in DATA.forts
  let current = null;             // number of the fort whose card is open
  let area = null;                // area that is zoomed in
  let finished = false;           // the summary has been shown

  const fortsOf = (name) => forts.map((fort, i) => i).filter((i) => forts[i].area === name);
  const areaDone = (name) => fortsOf(name).every((i) => explored.has(i));

  /* ==========================================================================
     STAGE AND MAP
     ========================================================================== */

  let scale = 1;
  const fitStage = () => {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);
  document.addEventListener('contextmenu', (event) => { if (event.pointerType !== 'mouse') event.preventDefault(); });
  /* Older Android browsers (before Chrome 102) do not know "inert": nothing behind an open window may react. */
  if (!('inert' in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, 'inert', {
      get() { return this.hasAttribute('inert'); },
      set(on) { this.toggleAttribute('inert', Boolean(on)); }
    });
    document.addEventListener('focusin', ({ target }) => { if (target.closest('[inert]')) target.blur(); });
  }
  /* The camera: the point of the map in the middle of the stage, and the zoom. */
  const FULL = { x: 960, y: 540, s: 1 };
  const AREA_ZOOM = 4.4;
  const FORT_ZOOM = 6.2;
  const camera = { ...FULL };
  const land = $('#land');
  const signs = [];               // everything that keeps its size: { el, at, show, only }
  let near = false;

  const draw = () => {
    const { x, y, s } = camera;
    land.style.transform = `translate(${960 - x * s}px, ${540 - y * s}px) scale(${s})`;
    signs.forEach(({ el, at }) => {
      el.style.transform = `translate(${(at[0] - x) * s + 960}px, ${(at[1] - y) * s + 540}px)`;
    });
  };
  const setNear = (on) => {
    near = on;
    signs.forEach(({ el, show, only }) => {
      el.hidden = (Boolean(show) && (show === 'near') !== on) || (Boolean(only) && only !== area);
    });
    $('#wholeBtn').hidden = !on;
  };

  let flight = 0;
  /** Move the camera; then: what happens when it has arrived. */
  const fly = (goal, then) => {
    cancelAnimationFrame(flight);
    setNear(goal.s > 1);
    const from = { ...camera };
    let began = 0;                /* time of the first drawn picture */
    const time = reduceMotion ? 1 : 1000;
    /* While the map moves the browser moves a picture of it; at rest it is drawn sharply again. */
    land.style.willChange = 'transform';
    const step = (now) => {
      began = began || now;
      const part = Math.min(1, Math.max(0, now - began) / time);
      const eased = part < .5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2;
      camera.s = Math.exp(Math.log(from.s) + (Math.log(goal.s) - Math.log(from.s)) * eased);
      /* The middle follows the zoom, so the way looks straight. */
      const way = Math.abs(from.s - goal.s) < .01 ? eased : (1 / from.s - 1 / camera.s) / (1 / from.s - 1 / goal.s);
      camera.x = from.x + (goal.x - from.x) * way;
      camera.y = from.y + (goal.y - from.y) * way;
      if (part === 1) Object.assign(camera, goal);
      draw();
      if (part < 1) {
        flight = requestAnimationFrame(step);
        return;
      }
      land.style.willChange = '';
      if (then) then();
    };
    flight = requestAnimationFrame(step);
  };
  const viewOf = (name) => {
    const places = fortsOf(name).map((i) => forts[i].at);
    const middle = (k) => (Math.min(...places.map((at) => at[k])) + Math.max(...places.map((at) => at[k]))) / 2;
    return { x: middle(0) + 60 / AREA_ZOOM, y: middle(1) - 40 / AREA_ZOOM, s: AREA_ZOOM };
  };
  /* The fort stands left of the middle, so that the card does not cover it. */
  const viewOfFort = ({ at }) => ({ x: at[0] + 190 / FORT_ZOOM, y: at[1] - 20 / FORT_ZOOM, s: FORT_ZOOM });

  /* ---------- signs on the map ---------- */
  const addSign = (tag, look, at, show, html, only) => {
    const el = document.createElement(tag);
    el.className = look;
    if (tag === 'button') el.type = 'button';
    el.innerHTML = html;
    $('#signs').append(el);
    signs.push({ el, at, show, only });
    return el;
  };
  DATA.labels.forEach(({ text, at, kind, show, turn = 0, off = 0, arrow, area: only }) => {
    addSign('div', `label label--${kind} ${arrow ? `has-arrow-${arrow}` : ''}`, at, show, `<span style="transform: translate(-50%, -50%) rotate(${turn}deg) translateY(${off}px)">${text}</span>`, only);
  });
  DATA.cities.forEach(({ text, at, side, sea, show }) => addSign('div', `city city--${side} ${sea ? 'is-sea' : ''}`, at, show, `<i></i><span>${text}</span>`));
  const bubbles = Object.entries(areas).map(([name, { at, name: title }]) => {
    const el = addSign('button', 'bubble', at, 'full', `<i></i><b></b><span>${title}</span>`);
    el.dataset.area = name;
    el.addEventListener('click', () => {
      const inside = fortsOf(name);
      if (inside.length === 1) openFort(inside[0]); else openArea(name);
    });
    return el;
  });
  const pins = forts.map((fort, i) => {
    const el = addSign('button', 'pin', fort.at, 'near', `<img class="pin-flag" src="assets/images/flag.svg" alt=""><i></i><b>${i + 1}</b><span>${fort.name}</span>`);
    el.dataset.fort = i;
    el.addEventListener('click', () => openFort(i));
    return el;
  });

  /** Counts, ticks, flags and colours. */
  const refresh = () => {
    $('#progress').innerHTML = DATA.map.progress.replace('{n}', explored.size);
    $('#legend').innerHTML = Object.entries(types).map(([type, text]) =>
      `<li class="is-${type}"><i></i>${text}: <b>${forts.filter((fort, i) => fort.type === type && explored.has(i)).length}</b></li>`).join('');
    bubbles.forEach((el) => {
      const { area: name } = el.dataset;
      const done = areaDone(name);
      el.classList.toggle('is-done', done);
      $('b', el).textContent = done ? '✓' : fortsOf(name).length;
      el.setAttribute('aria-label', `${areas[name].name}: ${done ? 'all forts explored' : `forts: ${fortsOf(name).length}`}`);
    });
    pins.forEach((el, i) => {
      const { type, name } = forts[i];
      el.className = `pin ${explored.has(i) ? `is-done is-${type}` : ''} ${i === current ? 'is-open' : ''}`;
      el.setAttribute('aria-label', `Fort ${i + 1}: ${name}${explored.has(i) ? `, ${types[type]}` : ''}`);
    });
  };

  /* ==========================================================================
     MAP: AREAS
     ========================================================================== */

  const setStep = () => {
    stage.dataset.step = current === null ? (near ? 'area' : 'map') : explored.has(current) ? 'facts' : 'card';
  };
  const hideCard = () => {
    current = null;
    card.classList.remove('is-open');
    $('#disclaimer').hidden = true;
    refresh();
  };
  const openArea = (name) => {
    shownAt = performance.now();
    hideCard();
    area = name;
    fly(viewOf(name));
    setStep();
    focus(pins[fortsOf(name).find((i) => !explored.has(i)) ?? fortsOf(name)[0]]);
  };
  const openWhole = () => {
    shownAt = performance.now();
    const from = area;
    hideCard();
    area = null;
    const last = explored.size === forts.length && !finished;
    fly(FULL, last ? openSummary : null);
    setStep();
    focus(bubbles.find((el) => el.dataset.area === from) || bubbles[0]);
  };
  /** Close the card: back to the area while it has forts left, else to the whole map. */
  const goBack = () => {
    if (current === null) return;
    const { area: name } = forts[current];
    if (areaDone(name) || fortsOf(name).length === 1) openWhole(); else openArea(name);
  };
  $('#wholeBtn').addEventListener('click', openWhole);

  /* ==========================================================================
     FORT CARD
     ========================================================================== */

  const goNext = () => {
    const { area: name } = forts[current];
    if (!finished && areaDone(name)) { openWhole(); return; }
    /* The next fort in number order: first in this area, then the others. */
    const order = forts.map((fort, i) => (current + 1 + i) % forts.length);
    const left = order.filter((i) => !explored.has(i));
    openFort(left.find((i) => forts[i].area === name) ?? left[0] ?? order[0]);
  };
  const nextText = () => {
    const text = DATA.card;
    if (finished) return text.next;
    if (explored.size === forts.length) return text.finish;
    return areaDone(forts[current].area) ? text.full : text.next;
  };

  const showFacts = () => {
    const { type, facts } = forts[current];
    card.classList.add('is-explored');
    $('#facts').innerHTML = `<p class="badge is-${type}">${icon(type)}${types[type]}</p><ul>${facts.map((fact) => `<li>${fact}</li>`).join('')}</ul>`;
    $('#nextBtn').textContent = nextText();
    ['#ask', '#types', '#hint'].forEach((selector) => { $(selector).hidden = true; });
    ['#facts', '#cardButtons'].forEach((selector) => { $(selector).hidden = false; });
    setStep();
  };
  const choose = (button) => {
    const { type, hint } = forts[current];
    if (button.dataset.type !== type) {
      button.disabled = true;
      button.classList.add('is-wrong');
      const line = $('#hint');
      line.hidden = false;
      line.innerHTML = `<b>${DATA.card.wrong}</b> ${hint}`;
      focus($('#types button:not(:disabled)'));
      return;
    }
    shownAt = performance.now();
    explored.add(current);
    refresh();
    showFacts();
    focus($('#nextBtn'));
  };

  const openFort = (i) => {
    shownAt = performance.now();
    const fort = forts[i];
    current = i;
    area = fort.area;
    fly(viewOfFort(fort));
    refresh();
    card.classList.remove('is-explored');
    card.setAttribute('aria-label', fort.name);
    $('#photo').src = `assets/images/${fort.image}`;
    $('#photo').alt = fort.name;
    $('#fortNumber').textContent = i + 1;
    $('#fortName').textContent = fort.name;
    $('#fortPlace').textContent = fort.place;
    $('#clue').textContent = fort.clue;
    $('#types').innerHTML = Object.entries(types).map(([type, text]) => `<button type="button" data-type="${type}">${icon(type)}<span>${text}</span></button>`).join('');
    $$('#types button').forEach((button) => button.addEventListener('click', () => choose(button)));
    ['#ask', '#types'].forEach((selector) => { $(selector).hidden = false; });
    ['#facts', '#cardButtons', '#hint'].forEach((selector) => { $(selector).hidden = true; });
    if (explored.has(i)) showFacts();
    /* The card slides in again for every fort. */
    card.classList.remove('is-open');
    void card.offsetWidth;
    card.classList.add('is-open');
    $('#disclaimer').hidden = false;
    setStep();
    focus($('#fortName'));
  };
  $('#closeBtn').addEventListener('click', goBack);
  $('#backBtn').addEventListener('click', goBack);
  $('#nextBtn').addEventListener('click', goNext);

  /* ==========================================================================
     SUMMARY AND HOME
     ========================================================================== */

  const lock = (on) => {
    $('#main').inert = on;
    document.body.classList.toggle('has-modal', on);
  };
  const openSummary = () => {
    /* Not over an open Help window: wait until it is closed. */
    if (stage.inert) { setTimeout(() => { if (stage.dataset.step === 'map') openSummary(); }, 300); return; }
    if (stage.dataset.step !== 'map' || finished) return;
    finished = true;
    shownAt = performance.now();
    summary.hidden = false;
    lock(true);
    focus($('#stayBtn'));
  };
  const closeSummary = () => {
    shownAt = performance.now();
    summary.hidden = true;
    lock(false);
  };
  $('#stayBtn').addEventListener('click', () => {
    closeSummary();
    focus(bubbles[0]);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!summary.hidden) $('#stayBtn').click();
    else if (current !== null) goBack();
  });

  const showHome = (on) => {
    shownAt = performance.now();
    $('#home').hidden = !on;
    $('#homeBg').hidden = !on;
    $('#explore').hidden = on;
  };
  const openHome = () => {
    cancelAnimationFrame(flight);
    land.style.willChange = '';
    hideCard();
    area = null;
    Object.assign(camera, FULL);
    setNear(false);
    draw();
    showHome(true);
    stage.dataset.step = 'home';
    focus($('#beginBtn'));
  };
  const resetActivity = () => {
    closeSummary();
    cancelAnimationFrame(flight);
    land.style.willChange = '';
    explored.clear();
    current = null;
    area = null;
    finished = false;
    card.classList.remove('is-open');
    $('#disclaimer').hidden = true;
    Object.assign(camera, FULL);
    setNear(false);
    refresh();
    draw();
    showHome(false);
    setStep();
    focus(bubbles[0]);
  };
  $('#restartBtn').addEventListener('click', resetActivity);
  $('#homeBtn').addEventListener('click', openHome);
  $('#toHomeBtn').addEventListener('click', () => {
    closeSummary();
    openHome();
  });
  $('#beginBtn').addEventListener('click', () => {
    showHome(false);
    setStep();
    focus(bubbles[0]);
    if (explored.size === forts.length && !finished) openSummary();
  });

  /* A double tap must not reach the screen that has just appeared. Keyboard clicks have detail 0. */
  document.addEventListener('click', (event) => {
    if (event.detail > 0 && performance.now() - shownAt < 500) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  });
  /* ==========================================================================
     START
     ========================================================================== */

  const { home, map, card: text, summary: end } = DATA;
  const words = {
    '#homeLabel': home.label, '#homeTitle': home.title, '#homeText': home.text, '#beginBtn': home.begin, '#homeNote': DATA.disclaimer, '#disclaimer': DATA.disclaimer,
    '#mapHint': map.hint, '#wholeBtn span': map.whole, '#helpBtn span': map.help, '#ask': text.question, '#backBtn': text.back,
    '#summaryTitle': end.title, '#summaryText': end.text, '#stayBtn': end.stay, '#restartBtn': end.restart, '#toHomeBtn': end.home
  };
  Object.entries(words).forEach(([selector, line]) => { $(selector).textContent = line; });
  $('#homeBtn').setAttribute('aria-label', map.home);
  $('#closeBtn').setAttribute('aria-label', text.close);
  $('#panels').innerHTML = home.panels.map(({ title, text: line }) => `<li><b>${title}</b>${line}</li>`).join('');
  $('#tiles').innerHTML = Object.entries(end.tiles).map(([type, [count, line]]) => `<li><b>${count}</b>${icon(type)}<span>${line}</span></li>`).join('');
  $('#summaryAsk').innerHTML = end.question;
  refresh();
  setNear(false);
  draw();
  stage.dataset.step = 'home';
  shownAt = -Infinity;            // the first tap after loading always counts
}());

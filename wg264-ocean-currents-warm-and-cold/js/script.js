/* Ocean Currents: Warm and Cold (wg264). Words are in content-data.js, the map is in map.js. */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  const { labels } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const stage = $('#stage');
  const box = $('#map');
  const body = $('#panelBody');
  const actions = $('#actions');
  const say = (text) => { $('#announcer').textContent = text; };
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (all, key) => values[key]);
  const focus = (el) => { if (el) el.focus({ preventScroll: true }); };
  const button = (text, run, look = '') => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `btn ${look}`.trim();
    el.textContent = text;
    el.addEventListener('click', run);
    return el;
  };
  let shownAt = 0;

  /* ---------- state: kept when the learner goes home or changes tabs ---------- */
  const start = () => ({
    tab: 'explore',
    explore: { warm: false, cold: false, names: false },
    drift: { index: 0, phase: 'predict', choice: null, tested: [], names: false },
    detective: { index: 0, X: null, Y: null, solved: false, answers: [] }
  });
  let state = start();
  let screen = 'home';

  /* ==========================================================================
     STAGE AND MAP
     ========================================================================== */

  let map = null;
  let scale = 1;
  const fitStage = () => {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    if (map) map.resize();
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
  const zones = $('#zones');
  map = window.createOceanMap({
    box,
    base: $('#mapBase'),
    live: $('#mapLive'),
    onMove(toScreen) {
      $$('.zone', zones).forEach((zone) => {
        const [x, y] = toScreen(window.MAP_DATA.places[zone.dataset.at]);
        zone.style.transform = `translate(${x}px, ${y}px)`;
      });
      const { closest, widest } = map.zoomState();
      $('#zoomInBtn').disabled = closest;
      $('#zoomOutBtn').disabled = widest;
    },
    onArrive: (zone) => arrived(zone)
  });
  const every = (kind) => map.currents.filter((current) => current.kind === kind).map(({ id }) => id);
  const WARM = every('warm');
  const COLD = every('cold');
  const EMPTY = { show: [], names: false, seasonal: false, labels: true, scene: null, star: null, dot: null, avoid: [] };

  let toastTimer = 0;
  const toast = (text) => {
    const el = $('#toast');
    clearTimeout(toastTimer);
    el.hidden = false;
    el.textContent = text;
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  };

  const setLarge = (on) => {
    stage.classList.toggle('is-large', on);
    ['#tabs', '#panel', '#actions', '#mapNote', '#homeBtn'].forEach((selector) => { $(selector).hidden = on; });
    const full = $('#fullBtn');
    full.setAttribute('aria-pressed', on);
    full.setAttribute('aria-label', on ? labels.small : labels.full);
    map.resize();
  };
  $('#zoomInBtn').addEventListener('click', () => map.zoom(1.6));
  $('#zoomOutBtn').addEventListener('click', () => map.zoom(1 / 1.6));
  $('#centreBtn').addEventListener('click', () => map.home());
  $('#fullBtn').addEventListener('click', () => setLarge(!stage.classList.contains('is-large')));

  /* ==========================================================================
     WINDOWS
     ========================================================================== */

  const popup = $('#popup');
  let opener = null;
  const lock = (on) => {
    $('#main').inert = on;
    document.body.classList.toggle('has-modal', on);
  };
  const closePopup = () => {
    popup.hidden = true;
    lock(false);
    shownAt = performance.now();
  };
  /** look: '' (right), 'is-wrong' or 'is-info'; buttons: [text, what it does, look] */
  const openPopup = (title, html, look, buttons) => {
    shownAt = performance.now();
    opener = document.activeElement;
    $('#popupTitle').textContent = title;
    $('#popupText').innerHTML = html;
    $('#popupBox').className = `popup-box ${look}`;
    $('#popupButtons').replaceChildren(...buttons.map(([text, run, style]) => button(text, () => {
      closePopup();
      run();
    }, style)));
    popup.hidden = false;
    lock(true);
    focus($('#popupButtons').lastElementChild);
  };
  const back = () => focus(opener && opener.isConnected && !opener.disabled ? opener : $('#panelTitle'));

  const insights = $('#insights');
  const closeInsights = () => {
    if (insights.hidden) return;
    insights.hidden = true;
    lock(false);
    focus($('#insightsBtn'));
  };
  $('#insightsBtn').addEventListener('click', () => {
    insights.hidden = false;
    lock(true);
    focus($('#closeBtn'));
  });
  $('#closeBtn').addEventListener('click', closeInsights);
  insights.addEventListener('click', (event) => { if (event.target === insights) closeInsights(); });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!insights.hidden) { closeInsights(); return; }
    if (!popup.hidden) $('#popupButtons').firstElementChild.click();
    else if (stage.classList.contains('is-large')) setLarge(false);
  });

  /* ==========================================================================
     SCREENS
     ========================================================================== */

  const setPanel = (title, hint) => {
    $('#panelTitle').textContent = title;
    $('#panelHint').textContent = hint;
    $('#panelHint').hidden = !hint;
  };
  /** Draw the panel again. The focus goes back to the same button. */
  const render = () => {
    const active = document.activeElement;
    const key = active && active.dataset.key;
    actions.replaceChildren();
    zones.replaceChildren();
    ({ explore: renderExplore, drift: renderDrift, detective: renderDetective, world: renderWorld })[screen]();
    if (key) focus($(`[data-key="${key}"]:not(:disabled)`));
    if (map) map.show({});
  };
  const open = (name) => {
    shownAt = performance.now();
    const fromHome = screen === 'home';
    screen = name;
    const atHome = name === 'home';
    $('#home').hidden = !atHome;
    $('#homeBg').hidden = !atHome;
    $('#play').hidden = atHome;
    $('#playBg').hidden = atHome;
    $('#toast').hidden = true;
    stage.dataset.screen = name;
    stage.dataset.step = name;
    map.clearBottles();
    if (atHome) return;

    setLarge(false);
    const isWorld = name === 'world';
    if (!isWorld) state.tab = name;
    $$('#tabs [data-tab]').forEach((tab) => {
      if (tab.dataset.tab === name) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
    });
    ['#tabs', '#panel', '#actions', '#fullBtn'].forEach((selector) => { $(selector).hidden = isWorld; });
    ['#worldName', '#legend', '#againBtn'].forEach((selector) => { $(selector).hidden = !isWorld; });
    $('#mapNote').textContent = DATA.notes[name];
    /* A bottle that was still drifting starts again. */
    if (name === 'drift' && state.drift.phase === 'test') state.drift.tested = [];
    const region = name === 'detective' && DATA.detective.cases[state.detective.index];
    map.resize();
    map.look(region ? region.view : null, fromHome || isWorld);
    render();
  };

  $('#enterBtn').addEventListener('click', () => {
    open(state.tab);
    focus($(`[data-tab="${state.tab}"]`));
  });
  $('#homeBtn').addEventListener('click', () => {
    open('home');
    focus($('#enterBtn'));
  });
  $$('#tabs [data-tab]').forEach((tab) => {
    tab.textContent = labels[tab.dataset.tab];
    tab.addEventListener('click', () => { if (screen !== tab.dataset.tab) open(tab.dataset.tab); });
  });
  $('#againBtn').addEventListener('click', () => {
    state = start();
    open('home');
    focus($('#enterBtn'));
  });

  /* ---------- warm and cold currents ---------- */
  const renderExplore = () => {
    const now = state.explore;
    const { title, hint, controls, namesFirst } = DATA.explore;
    setPanel(title, hint);
    body.innerHTML = `<div class="toggles">${Object.entries(controls).map(([key, text]) =>
      `<button type="button" data-key="${key}" data-show="${key}" aria-pressed="${now[key]}">${text}</button>`).join('')}</div>`;
    $$('[data-show]', body).forEach((toggle) => toggle.addEventListener('click', () => {
      const key = toggle.dataset.show;
      now[key] = !now[key];
      if (now.names && !now.warm && !now.cold) toast(namesFirst);
      render();
    }));
    map.show({ ...EMPTY, show: [...(now.warm ? WARM : []), ...(now.cold ? COLD : [])], names: now.names });
  };

  /* ---------- drift bottle challenge ---------- */
  const zoneNames = (list) => list.map(({ name }) => `Zone ${name}`).join(' and ');
  const chose = (text) => `<p><b>${labels.chose}</b> ${text}</p>`;

  const nextDrift = () => {
    const last = state.drift.index === DATA.drift.questions.length - 1;
    if (last) {
      open('detective');
    } else {
      state.drift = { ...start().drift, index: state.drift.index + 1, names: state.drift.names };
      setLarge(false);
      map.clearBottles();
      map.home();
      shownAt = performance.now();
      render();
    }
    focus($('#panelTitle'));
  };
  const nextDriftText = () => (state.drift.index === DATA.drift.questions.length - 1 ? labels.toDetective : labels.nextQuestion);

  const driftResult = () => {
    const now = state.drift;
    const question = DATA.drift.questions[now.index];
    const right = now.choice === question.answer;
    now.phase = 'done';
    render();
    openPopup(right ? DATA.drift.right : DATA.drift.wrong, `${chose(question.options[now.choice])}<p>${question.why}</p>`, right ? '' : 'is-wrong',
      [[labels.close, back, 'btn--plain'], [nextDriftText(), nextDrift]]);
  };

  function arrived(zone) {
    const now = state.drift;
    const question = DATA.drift.questions[now.index];
    if (screen !== 'drift') return;
    if (!now.tested.includes(zone)) now.tested.push(zone);
    render();
    if (question.test || now.phase !== 'test' || now.tested.length < question.zones.length) return;
    /* The learner sees where the bottle ended before the window opens. */
    const { index } = now;
    setTimeout(() => {
      if (screen === 'drift' && state.drift === now && now.index === index && now.phase === 'test' && now.tested.length === question.zones.length) whenFree(driftResult);
    }, 700);
  }
  /** Wait until the learner has closed Help, Insights or another window. */
  const whenFree = (run) => {
    if (!document.body.classList.contains('has-modal') && !stage.inert) run();
    else if (screen === 'drift') setTimeout(() => whenFree(run), 300);
  };

  const dropIn = (zone) => {
    const now = state.drift;
    const question = DATA.drift.questions[now.index];
    if (now.phase === 'predict' && !question.test) { toast(DATA.drift.toasts.predict); return; }
    if (now.phase === 'done') { toast(DATA.drift.steps.done); return; }
    if (busy.has(zone.name)) { toast(fill(DATA.drift.toasts.busy, { zones: zoneNames([zone]) })); return; }
    busy.add(zone.name);
    if (!busyOthers(zone.name)) map.home();
    map.drop(zone.name, zone.at, zone.route);
    render();
  };
  const busy = new Set();
  const busyOthers = (name) => [...busy].some((other) => other !== name);

  const renderDrift = () => {
    const now = state.drift;
    const { title, hint, count, steps, questions } = DATA.drift;
    const question = questions[now.index];
    if (!map.drifting()) busy.clear();
    setPanel(title, hint);
    const left = question.zones.filter(({ name }) => !now.tested.includes(name) && !busy.has(name));
    const step = now.phase === 'done' ? steps.done
      : question.test ? steps.test
        : now.phase === 'predict' ? steps.predict
          : left.length ? fill(left.length > 1 ? steps.dropMore : steps.drop, { zones: zoneNames(left) }) : steps.watch;
    const locked = now.phase === 'done' || (now.phase === 'test' && !question.test);
    const look = (i) => (now.phase === 'done' ? (i === question.answer ? 'is-right' : i === now.choice ? 'is-wrong' : '') : i === now.choice ? 'is-picked' : '');
    body.innerHTML = `
      <div class="card"><p class="chips chips--round"><span>${fill(count, { n: now.index + 1, all: questions.length })}</span></p><h4>${question.text}</h4></div>
      <div class="options">${question.options.map((text, i) => `<button type="button" data-option="${i}" class="${look(i)}" ${locked ? 'disabled' : ''}>${text}</button>`).join('')}</div>
      <p class="step" id="step">${step}</p>
      <button class="names-btn" id="namesBtn" type="button" data-key="driftNames" aria-pressed="${now.names}">${now.names ? labels.hideNames : labels.showNames}</button>`;
    stage.dataset.step = now.phase === 'done' ? 'drift-done' : question.test ? 'drift-try' : now.phase === 'test' ? 'drift-drop' : 'drift';
    $$('[data-option]', body).forEach((option) => option.addEventListener('click', () => {
      now.choice = Number(option.dataset.option);
      if (question.test) { driftResult(); return; }
      now.phase = 'test';
      render();
      say($('#step').textContent);
      toast($('#step').textContent.replace(/^[^:]*: /, ''));
      focus($('.zone', zones));
    }));
    $('#namesBtn').addEventListener('click', () => {
      now.names = !now.names;
      render();
    });
    question.zones.forEach((zone) => {
      const el = document.createElement('button');
      const tested = now.tested.includes(zone.name);
      el.type = 'button';
      el.className = `zone ${tested ? 'is-tested' : now.phase === 'test' || (question.test && now.phase !== 'done') ? 'is-open' : ''}`;
      el.dataset.at = zone.at;
      el.dataset.key = `zone${zone.name}`;
      el.innerHTML = `<i></i><b>Zone ${zone.name}</b>`;
      el.addEventListener('click', () => dropIn(zone));
      zones.append(el);
    });
    if (now.phase === 'done') actions.append(button(nextDriftText(), nextDrift));
    else {
      actions.append(button(labels.showAnswer, () => openPopup(labels.answer, `<p><b>${question.options[question.answer]}</b></p><p>${question.why}</p>`, 'is-info', [[labels.close, back]]), 'btn--answer'));
    }
    if (now.phase === 'done' && now.index === questions.length - 1) {
      actions.prepend(button(labels.playAgain, () => {
        state.drift = start().drift;
        open('drift');
        focus($('#panelTitle'));
      }, 'btn--plain'));
    }
    map.show({ ...EMPTY, show: [...WARM, ...COLD], names: now.names, star: question.star || null, dot: question.dot || null, avoid: question.zones.map(({ at }) => at) });
  };

  /* ---------- ocean detective ---------- */
  const nextCase = () => {
    const { cases } = DATA.detective;
    state.detective = { ...start().detective, index: state.detective.index + 1 };
    shownAt = performance.now();
    const next = cases[state.detective.index];
    map.look(next ? next.view : null);
    render();
    focus($('#panelTitle'));
  };

  const checkCase = () => {
    const now = state.detective;
    const words = DATA.detective;
    const item = words.cases[now.index];
    const wrong = ['X', 'Y'].filter((tag) => now[tag] !== item[tag].kind);
    if (wrong.length) {
      openPopup(words.notYet, `${wrong.map((tag) => `<p>${fill(words.notYetLine, { tag, clues: item[tag].clues })}</p>`).join('')}<p>${words.notYetNext}</p>`, 'is-small is-wrong',
        [[labels.tryAgain, back]]);
      return;
    }
    now.solved = true;
    render();
    openPopup(words.solved, `${['X', 'Y'].map((tag) => `<p>${fill(words.solvedLine, { tag, name: item[tag].name, kind: item[tag].kind })}</p>`).join('')}<p>${words.solvedNext}</p>`, 'is-small',
      [[labels.continue, () => focus($('[data-option]', body))]]);
  };

  const renderDetective = () => {
    const now = state.detective;
    const words = DATA.detective;
    const item = words.cases[now.index];
    if (!item) {
      setPanel(words.title, '');
      stage.dataset.step = 'end';
      body.innerHTML = `<div class="end"><p>${words.end}</p><div></div></div>`;
      $('.end div', body).append(button(labels.toWorld, () => { open('world'); focus($('#againBtn')); }), button(labels.playAgain, () => {
        state.detective = start().detective;
        open('detective');
        focus($('#panelTitle'));
      }, 'btn--plain'));
      $('#mapNote').textContent = DATA.notes.explore;
      map.show({ ...EMPTY, show: [...WARM, ...COLD] });
      return;
    }
    $('#mapNote').textContent = DATA.notes.detective;
    setPanel(words.title, now.solved ? words.followHint : words.hint);
    map.show({
      ...EMPTY,
      labels: false,
      show: now.solved ? [...item.X.ids, ...item.Y.ids] : [],
      scene: {
        hidden: ['X', 'Y'].map((tag) => ({ tag, ids: item[tag].ids, at: item[tag].at, name: now.solved ? item[tag].sign : null })),
        places: item.places,
        regions: item.regions,
        bottles: item.bottles
      }
    });
    if (now.solved) { renderQuiz(item, now); return; }

    stage.dataset.step = 'detective';
    const long = item.clues.length > 4;
    body.innerHTML = `
      <div class="card case"><p class="chips"><span>${item.name}</span></p><h4>${words.hidden}</h4>
        <ol>${item.clues.map((clue, i) => `<li><b>${i + 1}.</b>${clue}</li>`).join('')}</ol></div>
      <div class="lanes ${long ? 'is-row' : ''}">${['X', 'Y'].map((tag) => `<div class="lane" role="group" aria-label="${fill(words.current, { tag })}"><span>${fill(words.current, { tag })}</span><div>${['warm', 'cold'].map((kind) =>
        `<button type="button" data-key="${tag}${kind}" data-tag="${tag}" data-kind="${kind}" aria-pressed="${now[tag] === kind}">${labels[kind]}</button>`).join('')}</div></div>`).join('')}</div>`;
    $$('[data-tag]', body).forEach((choice) => choice.addEventListener('click', () => {
      now[choice.dataset.tag] = choice.dataset.kind;
      render();
    }));
    const check = button(labels.checkAnswer, checkCase);
    check.id = 'checkBtn';
    check.disabled = !now.X || !now.Y;
    actions.append(check, button(labels.showAnswer, () => openPopup(labels.answer, `<p>${item.why}</p>`, 'is-info', [[labels.close, back]]), 'btn--answer'));
  };

  const renderQuiz = (item, now) => {
    const words = DATA.detective;
    /* After an answer the same question stays until the learner goes on. */
    const index = Math.max(0, now.answers.length - (now.open === false ? 1 : 0));
    const question = item.questions[index];
    const answer = now.answers[index];
    const answered = answer !== undefined;
    stage.dataset.step = answered ? 'quiz-done' : 'quiz';
    const look = (i) => (!answered ? '' : i === question.answer ? 'is-right' : i === answer ? 'is-wrong' : '');
    body.innerHTML = `
      <div class="card quiz"><p class="chips"><span>${item.name}</span><span>${fill(words.question, { n: index + 1 })}</span></p><h4>${question.text}</h4>
        <div class="options">${question.options.map((text, i) => `<button type="button" data-option="${i}" class="${look(i)}" ${answered ? 'disabled' : ''}>${text}</button>`).join('')}</div></div>`;
    $$('[data-option]', body).forEach((option) => option.addEventListener('click', () => {
      const choice = Number(option.dataset.option);
      const right = choice === question.answer;
      now.answers.push(choice);
      now.open = false;
      render();
      openPopup(right ? words.right : words.wrong, `${chose(`${question.options[choice]}`)}<p>${question.why}</p>`, `is-small ${right ? '' : 'is-wrong'}`,
        [[labels.continue, () => focus(actions.lastElementChild)]]);
    }));
    const cluesBtn = button(labels.viewClues, () => openPopup(
      labels.clues.replace(':', ''),
      `<p class="chips"><span>${item.name}</span></p><ol class="popup-clues">${item.clues.map((clue, i) => `<li><b>${i + 1}.</b>${clue}</li>`).join('')}</ol>`,
      'is-info',
      [[labels.close, back]]
    ), 'btn--plain');
    cluesBtn.id = 'cluesBtn';
    actions.append(cluesBtn);
    if (!answered) {
      actions.append(button(labels.showAnswer, () => openPopup(labels.answer, `<p><b>${question.options[question.answer]}</b></p><p>${question.why}</p>`, 'is-small is-info', [[labels.close, back]]), 'btn--answer'));
    } else if (index < item.questions.length - 1) {
      actions.append(button(labels.nextQuestion, () => {
        now.open = true;
        shownAt = performance.now();
        render();
        focus($('#panelTitle'));
      }));
    } else {
      actions.append(button(now.index < words.cases.length - 1 ? labels.nextCase : labels.finish, nextCase));
    }
  };

  /* ---------- world current map ---------- */
  const renderWorld = () => {
    map.show({ ...EMPTY, show: [...WARM, ...COLD], names: true, seasonal: true });
  };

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

  const words = {
    '#definition': DATA.intro.definition, '#homeHint': DATA.intro.hint, '#enterBtn': labels.enter, '#tabs span': labels.tabsHint,
    '#worldName': labels.world, '#againBtn': labels.startAgain, '#insightsBtn span': labels.insights, '.insights-tag span': labels.insights
  };
  Object.entries(words).forEach(([selector, text]) => { $(selector).textContent = text; });
  const names = { '#homeBtn': labels.home, '#zoomInBtn': labels.zoomIn, '#zoomOutBtn': labels.zoomOut, '#centreBtn': labels.centre, '#map': labels.map, '#closeBtn': labels.close };
  Object.entries(names).forEach(([selector, text]) => $(selector).setAttribute('aria-label', text));
  $('#legend').innerHTML = DATA.legend.map((text) => `<li><i></i>${text}</li>`).join('');
  $('#insightsList').innerHTML = DATA.insights.map(({ title, text }, i) => `<li><h4>${i + 1}. ${title}</h4>${text.map((line) => `<p>${line}</p>`).join('')}</li>`).join('');
  open('home');
}());

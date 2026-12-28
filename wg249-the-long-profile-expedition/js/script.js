/* The Long Profile Expedition: phase logic, boat travel and stage scaling. Text lives in content-data.js. */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  const { stops: STOPS, cases: CASES, gate: GATE } = DATA;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const scene = $('scene');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const LEG_MS = 1600;
  const PREPINNED = STOPS.filter((s) => !s.zones).map((s) => s.id);
  const byId = Object.fromEntries(STOPS.map((s) => [s.id, s]));

  /* ---------- stage scaling ---------- */
  function fitStage() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    const top = (innerHeight - 1080 * s) / 2;
    stage.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px, ${top}px) scale(${s})`;
    stage.style.setProperty('--top-gap', `${top / s}px`);
  }

  /* ---------- state ---------- */
  let S;
  let run = 0; // goes up on every restart or skip, so old timers and boat trips stop
  const freshState = () => ({
    screen: 'stages',
    stop: 0, tries: 0, awaiting: false, firstTry: {}, missed: {}, unlocked: {},
    tiles: [], selected: null, placed: {}, refusals: 0,
    caseIdx: 0, caseResults: [], gateCorrect: false,
    skipped: {}, badges: {}
  });
  const casesCorrect = () => S.caseResults.filter(Boolean).length;

  /* ---------- small helpers ---------- */
  function make(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const focus = (el) => el && el.focus({ preventScroll: true });
  // parts: strings, or [text, className]
  function fill(el, ...parts) {
    el.replaceChildren(...parts.map((p) => (Array.isArray(p) ? make('span', p[1], p[0]) : p)));
  }
  function mark(btn, ok) {
    btn.append(make('i', `mark ${ok ? 'mark--right' : 'mark--wrong'}`));
    btn.setAttribute('aria-label', `${btn.textContent}, ${ok ? 'correct' : 'wrong'}`);
  }
  function showFeedback(el, good, ...parts) {
    el.hidden = false;
    el.classList.toggle('is-good', good);
    el.classList.toggle('is-bad', !good);
    fill(el, ...parts);
  }

  /* ---------- river centre line ---------- */
  const samples = [];
  let riverLength = 0;
  (function sampleRiver() {
    const P = DATA.river;
    let prev = null;
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]];
      for (let j = 0; j < 8; j++) {
        const t = j / 8;
        const [x, y] = [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
          + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t));
        if (prev) riverLength += Math.hypot(x - prev.x, y - prev.y);
        prev = { x, y, at: riverLength };
        samples.push(prev);
      }
    }
  }());
  function pointAt(dist) {
    const i = samples.findIndex((p) => p.at >= dist);
    if (i === 0) return samples[0];
    if (i < 0) return samples[samples.length - 1];
    const a = samples[i - 1];
    const b = samples[i];
    const f = (dist - a.at) / (b.at - a.at || 1);
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  }
  const stopAt = STOPS.map((s, i) => {
    if (i === 0) return 0;
    if (i === STOPS.length - 1) return riverLength;
    return samples.reduce((best, p) => {
      const d = Math.hypot(p.x - s.pin[0], p.y - s.pin[1]);
      return d < best.d ? { d, at: p.at } : best;
    }, { d: Infinity }).at;
  });

  /* ---------- boat ---------- */
  let boatAt = 0;
  function setBoat(dist) {
    boatAt = dist;
    const p = pointAt(dist);
    $('boat').style.transform = `translate(${p.x}px, ${p.y}px)`;
  }
  function sail(to, done) {
    const mine = run;
    const from = boatAt;
    if (reduced.matches || from === to) { setBoat(to); done(); return; }
    let start = null;
    requestAnimationFrame(function step(now) {
      if (mine !== run) return;
      if (start === null) start = now;
      const t = Math.min(1, (now - start) / LEG_MS);
      setBoat(from + (to - from) * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2));
      if (t < 1) requestAnimationFrame(step); else done();
    });
  }

  /* ---------- map: pins and landforms ---------- */
  const pins = {};
  STOPS.forEach((s) => {
    const pin = make('div', 'pin');
    const [x, y] = s.pin;
    const [left, top, width] = s.chip;
    const chip = make('span', 'pin__chip', s.name);
    chip.style.cssText = `left:${left}px;top:${top}px;width:${width}px`;
    const stem = make('i', 'pin__stem');
    stem.style.cssText = `left:${x}px;top:${top + 44}px;height:${y - top - 44}px`;
    const dot = make('i', 'pin__dot');
    dot.style.cssText = `left:${x}px;top:${y}px`;
    pin.append(stem, dot, chip);
    pin.style.transformOrigin = `${x}px ${y}px`;
    $('pins').append(pin);
    pins[s.id] = pin;
  });
  const showPin = (id) => pins[id].classList.add('is-on');
  const hidePins = () => STOPS.forEach((s) => pins[s.id].classList.remove('is-on'));
  // wiped landforms carry a no-<id> class on the scene; style.css hides their artwork
  const setLandform = (id, on) => scene.classList.toggle(`no-${id}`, !on);

  function pulseOn(stop) {
    const el = $('pulse');
    el.hidden = !stop;
    if (stop) [el.style.left, el.style.top] = stop.pin.map((v) => `${v}px`);
  }

  /* ---------- shared chrome: tag, i-text, dots, buttons ---------- */
  const LIVE = ['descent', 'build', 'cases', 'gate'];
  function show(screen) {
    S.screen = screen;
    stage.dataset.screen = screen;
    const live = LIVE.includes(screen);
    const quiz = screen === 'cases' || screen === 'gate';
    $('screen-stages').hidden = screen !== 'stages';
    $('screen-welcome').hidden = screen !== 'welcome';
    $('screen-phase2').hidden = screen !== 'phase2';
    $('screen-quiz').hidden = !quiz;
    $('screen-done').hidden = screen !== 'done';
    $('board').hidden = screen !== 'descent' && screen !== 'build';

    const home = screen === 'stages' || screen === 'welcome';
    $('helpBtn').hidden = home;
    $('restartBtn').hidden = home || screen === 'done';
    $('replayBtn').hidden = screen !== 'done';
    $('skipBtn').hidden = !live;
    $('skipBtn').disabled = false;
    $('continueBtn').hidden = screen !== 'descent';
    $('bands').hidden = true;

    $('phaseTag').hidden = !live;
    if (live) {
      const [a, b] = DATA.phaseTags[screen];
      fill($('phaseTag'), [a, 'tag-phase'], [' · ', 'tag-dot'], b);
    }
    // the line is written only when it changes, so screen readers hear it once per phase
    const line = DATA.itext[screen];
    $('itext').hidden = !line;
    if (line && $('itext').dataset.line !== line[0]) {
      $('itext').dataset.line = line[0];
      fill($('itext'), ...line.flatMap((t, i) => (i ? [['', 'itext__arrow'], ` ${t}`] : [t])));
    }
    renderDots();
  }

  function renderDots() {
    let states = [];
    if (S.screen === 'descent') {
      states = STOPS.map((s, i) => {
        if (S.missed[s.id]) return 'miss';
        if (S.firstTry[s.id]) return 'done';
        return i === S.stop ? 'now' : '';
      });
    } else if (S.screen === 'build') {
      const placed = DATA.buildTiles.filter((id) => S.placed[id]).length;
      states = DATA.buildTiles.map((_, i) => (i < placed ? 'done' : ''));
    } else if (S.screen === 'cases' || S.screen === 'gate') {
      states = CASES.map((_, i) => {
        if (i < S.caseResults.length) return S.caseResults[i] ? 'done' : 'miss';
        return i === S.caseIdx ? 'now' : '';
      });
    }
    const dots = $('dots');
    dots.hidden = !states.length;
    dots.replaceChildren(...states.map((s) => make('i', s ? `is-${s}` : '')));
    const count = (k) => states.filter((s) => s === k).length;
    dots.setAttribute('aria-label', `Progress: ${count('done')} of ${states.length} right${count('miss') ? `, ${count('miss')} missed` : ''}`);
  }

  /* ---------- insight notebook ---------- */
  function unlock(id) {
    S.unlocked[id] = true;
  }
  function renderInsight() {
    $('insightBtn').setAttribute('aria-label', 'Insights');
    $('insightList').replaceChildren(...STOPS.map((s) => {
      const li = make('li');
      li.append(make('b', '', `${s.name}: `), s.def);
      return li;
    }));
  }

  /* ---------- phase 1: the descent ---------- */
  function beginDescent() {
    show('descent');
    travel(0);
  }
  function travel(i) {
    S.stop = i;
    S.awaiting = false;
    $('board').classList.add('is-empty');
    $('cards').replaceChildren();
    $('prompt').replaceChildren();
    $('prompt').classList.remove('is-solved');
    $('feedback').hidden = true;
    pulseOn(null);
    $('continueBtn').textContent = i === STOPS.length - 1 ? 'Reach the sea' : 'Continue downstream';
    $('continueBtn').classList.toggle('pill--sea', i === STOPS.length - 1);
    $('continueBtn').disabled = true;
    renderDots();
    sail(stopAt[i], () => arrive(i));
  }
  function arrive(i) {
    const s = STOPS[i];
    S.awaiting = true;
    S.tries = 0;
    pulseOn(s);
    $('board').classList.remove('is-empty');
    fill($('prompt'), [`Stop ${i + 1} of ${STOPS.length}. `, 'red'], `${s.clue} `, ['What is this landform?', 'bold']);
    $('cards').replaceChildren(...s.opts.map((name) => {
      const b = make('button', 'option', name);
      b.type = 'button';
      b.addEventListener('click', () => answerStop(name, b));
      return b;
    }));
  }
  function answerStop(name, btn) {
    if (!S.awaiting) return;
    const s = STOPS[S.stop];
    const right = name === s.name;
    S.tries++;
    mark(btn, right);
    btn.disabled = true;
    if (!right) {
      S.missed[s.id] = true;
      btn.classList.add('is-out');
      if (S.tries === 1) {
        showFeedback($('feedback'), false, ['Not this one. ', 'bold'], s.hint);
        focus($('cards').querySelector('button:not(:disabled)'));
        renderDots();
        return;
      }
      mark([...$('cards').children].find((b) => b.textContent === s.name), true);
    } else if (S.tries === 1) S.firstTry[s.id] = true;

    // resolved: right, or shown after two misses
    S.awaiting = false;
    $('prompt').lastElementChild.remove(); // the question is answered
    $('prompt').classList.add('is-solved');
    let opener = `It is the ${s.name.toLowerCase()}. `;
    if (right) opener = S.tries === 1 ? 'Pinned first time. ' : 'Pinned. ';
    showFeedback($('feedback'), right, [opener, 'bold'], s.learn, make('br'), ['Field notebook: ', 'bold'], s.def);
    [...$('cards').children].forEach((b) => { b.disabled = true; });
    pulseOn(null);
    showPin(s.id);
    unlock(s.id);
    renderDots();
    if (S.stop === STOPS.length - 1) $('skipBtn').disabled = true;
    $('continueBtn').disabled = false;
    focus($('continueBtn'));
  }
  function finishDescent() {
    const first = Object.keys(S.firstTry).length;
    S.badges.spotter = !S.skipped.descent;
    $('phase2Score').textContent = S.skipped.descent
      ? 'Phase 1 skipped, so River Spotter is not earned this time. The remaining landforms have been pinned for you.'
      : `River Spotter earned: ${first} of ${STOPS.length} named first time.`;
    show('phase2');
    focus($('buildBtn'));
  }

  /* ---------- phase 2: build the basin ---------- */
  function startBuild() {
    hidePins();
    setBoat(riverLength);
    S.placed = {};
    S.selected = null;
    DATA.buildTiles.forEach((id) => setLandform(id, false));
    PREPINNED.forEach((id) => { S.placed[id] = true; showPin(id); });
    S.tiles = shuffle(DATA.buildTiles);
    $('board').classList.remove('is-empty');
    $('prompt').classList.remove('is-solved');
    $('feedback').hidden = true;
    $('cards').replaceChildren(...S.tiles.map((id) => {
      const b = make('button', 'option option--tile', byId[id].name);
      b.type = 'button';
      b.dataset.id = id;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => selectTile(id));
      return b;
    }));
    show('build');
    renderBuild();
  }
  function renderBuild() {
    const complete = STOPS.every((s) => S.placed[s.id]);
    const prompt = $('prompt');
    // a feedback line takes the place of the prompt, so the course names stay in view
    prompt.hidden = !$('feedback').hidden && !complete;
    if (complete) fill(prompt, 'The basin is ', ['complete', 'green'], '.');
    else if (S.selected) fill(prompt, [byId[S.selected].name, 'red'], ' selected.');
    else fill(prompt, ['Build the basin. ', 'red'], 'Four landforms are already pinned for you.');
    [...$('cards').children].forEach((b) => {
      const { id } = b.dataset;
      b.classList.toggle('is-selected', S.selected === id);
      b.classList.toggle('is-placed', !!S.placed[id]);
      b.setAttribute('aria-pressed', String(S.selected === id));
      b.disabled = !!S.placed[id];
    });
    $('bands').hidden = !S.selected;
    renderDots();
    if (complete) {
      $('skipBtn').disabled = true;
      $('continueBtn').hidden = false;
      $('continueBtn').disabled = false;
      $('continueBtn').classList.remove('pill--sea');
      fill($('continueBtn'), 'Go to phase 3 - ', ['Field cases', 'go-green']);
      focus($('continueBtn'));
    }
  }
  function selectTile(id) {
    S.selected = S.selected === id ? null : id;
    $('feedback').hidden = true;
    renderBuild();
  }
  function tapZone(zone) {
    if (S.screen !== 'build' || !S.selected) return;
    const s = byId[S.selected];
    if (s.zones.includes(zone)) {
      S.placed[s.id] = true;
      S.selected = null;
      setLandform(s.id, true);
      showPin(s.id);
      showFeedback($('feedback'), true, [`${s.name} placed. `, 'bold'], s.learn);
      if (STOPS.every((x) => S.placed[x.id])) S.badges.builder = true;
    } else {
      S.refusals++;
      showFeedback($('feedback'), false, ['Not quite. ', 'bold'], s.react[zone]);
      const tile = [...$('cards').children].find((b) => b.dataset.id === s.id);
      tile.classList.remove('is-shaking');
      void tile.offsetWidth; // restart the shake
      tile.classList.add('is-shaking');
    }
    renderBuild();
    if (S.placed[s.id]) focus($('cards').querySelector('button:not(:disabled)') || $('continueBtn'));
  }

  /* ---------- phase 3: field cases, then the rule gate ---------- */
  function optionButtons(options, onPick) {
    $('quizOptions').replaceChildren(...options.map((o) => {
      const b = make('button', 'quiz-option', o);
      b.type = 'button';
      b.addEventListener('click', () => onPick(o, b));
      return b;
    }));
  }
  function quizReset(nextLabel) {
    $('quizFeedback').className = 'feedback feedback--quiz';
    $('quizFeedback').replaceChildren();
    $('quizNext').textContent = nextLabel;
    $('quizNext').disabled = true;
  }
  function openCases() {
    S.caseIdx = 0;
    S.caseResults = [];
    S.skipped.cases = false;
    show('cases');
    fill($('quizPrompt'), ['Phase 3. ', 'dark'], 'The basin is complete. Four field cases stand between you and the rule.');
    showCase();
  }
  function showCase() {
    const c = CASES[S.caseIdx];
    fill($('quizTitle'), 'Field Case ', [String(S.caseIdx + 1), 'dark'], ` of ${CASES.length}`);
    $('quizQuestion').textContent = c.q;
    quizReset(S.caseIdx < CASES.length - 1 ? 'Next case' : 'On to the rule');
    if (S.caseIdx === CASES.length - 1 && S.gateCorrect) $('quizNext').textContent = 'Collect your record';
    $('quizNext').className = `pill ${S.caseIdx < CASES.length - 1 ? 'pill--dark' : 'pill--brown'}`;
    optionButtons(shuffle([c.right, ...c.wrong]), answerCase);
    renderDots();
  }
  function answerCase(option, btn) {
    const c = CASES[S.caseIdx];
    if (S.caseResults.length > S.caseIdx) return;
    const right = option === c.right;
    S.caseResults.push(right);
    [...$('quizOptions').children].forEach((b) => {
      b.disabled = true;
      if (b.textContent === c.right) { b.classList.add('is-right'); mark(b, true); }
    });
    if (!right) { btn.classList.add('is-wrong'); mark(btn, false); }
    showFeedback($('quizFeedback'), right, [right ? 'Correct. ' : 'Not quite. ', 'bold'], c.expl);
    $('quizNext').disabled = false;
    focus($('quizNext'));
    renderDots();
  }
  function openGate() {
    show('gate');
    S.skipped.gate = false;
    fill($('quizPrompt'), ['Phase 3. ', 'dark'], `Field cases done: ${casesCorrect()} of ${CASES.length}. One rule remains.`);
    $('quizTitle').textContent = GATE.title;
    fill($('quizQuestion'), 'One rule ties every landform on this map together:', make('br'), `“${GATE.q}”`);
    quizReset('Collect your record');
    $('quizNext').className = 'pill pill--brown';
    optionButtons(GATE.opts, answerGate);
  }
  function answerGate(option, btn) {
    const i = GATE.opts.indexOf(option);
    const right = i === GATE.right;
    btn.disabled = true;
    btn.classList.add(right ? 'is-right' : 'is-wrong');
    mark(btn, right);
    if (!right) {
      const wrongs = [...$('quizOptions').children].filter((b) => b.classList.contains('is-wrong')).length;
      if (wrongs >= GATE.opts.length - 1) {
        const rightBtn = $('quizOptions').children[GATE.right];
        rightBtn.classList.add('is-right');
        mark(rightBtn, true);
        [...$('quizOptions').children].forEach((b) => { b.disabled = true; });
        showFeedback($('quizFeedback'), false, ['Not quite. ', 'bold'], `${GATE.fb[i]} `, ['The right ending is: ', 'bold'], `“${GATE.opts[GATE.right]}”`);
        $('skipBtn').disabled = true;
        $('quizNext').disabled = false;
        focus($('quizNext'));
        return;
      }
      showFeedback($('quizFeedback'), false, ['Not quite. ', 'bold'], `${GATE.fb[i]} Try again.`);
      focus($('quizOptions').querySelector('button:not(:disabled)'));
      return;
    }
    S.gateCorrect = true;
    showFeedback($('quizFeedback'), true, GATE.fb[i]);
    [...$('quizOptions').children].forEach((b) => { b.disabled = true; });
    $('skipBtn').disabled = true;
    $('quizNext').disabled = false;
    focus($('quizNext'));
  }
  function nextInQuiz() {
    if (S.screen === 'gate') { finish(); return; }
    S.caseIdx++;
    if (S.caseIdx < CASES.length) {
      showCase();
      focus($('quizOptions').firstElementChild);
    } else afterCases();
  }
  const afterCases = () => (S.gateCorrect ? finish() : openGate());

  /* ---------- completion ---------- */
  function finish() {
    const n = casesCorrect();
    if (S.gateCorrect && n >= 3) S.badges.master = true;
    const master = !!S.badges.master;
    const parts = [
      S.skipped.descent ? 'Phase 1 skipped' : `Nine landforms named on the descent (${Object.keys(S.firstTry).length} first time)`,
      S.skipped.build ? 'Phase 2 skipped' : `the basin rebuilt with ${S.refusals} refusal${S.refusals === 1 ? '' : 's'} from the river`,
      S.skipped.cases ? 'field cases skipped' : `${n} of ${CASES.length} field cases solved`,
      S.gateCorrect ? 'the rule earned' : 'the rule not yet earned'
    ];
    $('doneSummary').textContent = `${parts.slice(0, 3).join(', ')}, and ${parts[3]}. ${master
      ? 'Full marks, Surveyor.'
      : 'Profile Master needs 3 of 4 field cases and the rule. They are waiting if you want another go.'}`;
    $('badges').replaceChildren(...DATA.badges.map(([id, name]) => {
      const earned = !!S.badges[id];
      const li = make('li', earned ? 'is-earned' : '', name);
      li.setAttribute('aria-label', `${name}, ${earned ? 'earned' : 'not earned'}`);
      return li;
    }));
    $('notebook').replaceChildren(...STOPS.map((s) => {
      const li = make('li');
      li.append(make('b', '', `${s.name}: `), s.def);
      return li;
    }));
    $('retryBtn').hidden = master;
    show('done');
    focus(master ? $('replayBtn') : $('retryBtn'));
  }

  /* ---------- skip and restart ---------- */
  function skipLap() {
    run++; // stops a boat trip in progress
    if (S.screen === 'descent') {
      S.skipped.descent = true;
      S.awaiting = false;
      STOPS.forEach((s) => { showPin(s.id); S.unlocked[s.id] = true; });
      renderInsight();
      pulseOn(null);
      setBoat(riverLength);
      finishDescent();
    } else if (S.screen === 'build') {
      S.skipped.build = true;
      S.selected = null;
      DATA.buildTiles.forEach((id) => { S.placed[id] = true; setLandform(id, true); showPin(id); });
      openCases();
    } else if (S.screen === 'cases') {
      // answering the last case and then skipping is not a skip of the cases
      if (S.caseResults.length < CASES.length) S.skipped.cases = true;
      while (S.caseResults.length < CASES.length) S.caseResults.push(false);
      S.caseIdx = CASES.length;
      afterCases();
    } else if (S.screen === 'gate') {
      S.skipped.gate = true;
      finish();
    }
  }
  function resetAll() {
    run++;
    S = freshState();
    closeModal();
    hidePins();
    pulseOn(null);
    DATA.buildTiles.forEach((id) => setLandform(id, true));
    setBoat(0);
    renderInsight();
    show('stages');
    focus($('stagesBtn'));
  }

  /* ---------- modals ---------- */
  let modal = null;
  let opener = null;
  function openModal(id) {
    opener = document.activeElement;
    modal = $(id);
    modal.hidden = false;
    focus(modal.querySelector('[data-close]'));
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    modal = null;
    if (opener && opener.isConnected) focus(opener);
  }
  document.addEventListener('keydown', (e) => {
    if (!modal) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') { // keep focus inside the open modal
      const list = [...modal.querySelectorAll('button')];
      const i = list.indexOf(document.activeElement);
      e.preventDefault();
      focus(list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length]);
    }
  });
  document.querySelectorAll('.modal').forEach((m) => m.addEventListener('click', (e) => {
    if (e.target === m || e.target.closest('[data-close]')) closeModal();
  }));

  /* ---------- buttons ---------- */
  $('stagesBtn').addEventListener('click', () => { show('welcome'); focus($('beginBtn')); });
  $('beginBtn').addEventListener('click', beginDescent);
  $('continueBtn').addEventListener('click', () => {
    if (S.screen === 'build') openCases();
    else if (S.stop < STOPS.length - 1) travel(S.stop + 1);
    else finishDescent();
  });
  $('buildBtn').addEventListener('click', startBuild);
  $('bands').addEventListener('click', (e) => {
    const band = e.target.closest('.band');
    if (band) tapZone(band.dataset.zone);
  });
  $('quizNext').addEventListener('click', nextInQuiz);
  $('retryBtn').addEventListener('click', openCases);
  $('replayBtn').addEventListener('click', resetAll);
  $('skipBtn').addEventListener('click', skipLap);
  $('insightBtn').addEventListener('click', () => openModal('insightModal'));
  $('restartBtn').addEventListener('click', () => openModal('restartModal'));
  $('restartYes').addEventListener('click', resetAll);

  /* ---------- moving water: dashes along the centre line ---------- */
  (function drawFlow() {
    const line = (from, to) => `M${samples.filter((p) => p.x >= from && p.x <= to).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`;
    const add = (d, cls) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      path.setAttribute('class', `flow ${cls || ''}`);
      $('flow').append(path);
    };
    add(line(345, 742));
    add(line(742, 1172), 'flow--bends');
    add('M742 524C860 541 1040 532 1172 548', 'flow--straight');
    add(line(1172, 1600));
  }());

  window.addEventListener('resize', fitStage);
  fitStage();
  resetAll();
}());

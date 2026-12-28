'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { home, game, complete, doors } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const shuffle = (list) => {
    const mixed = [...list];
    for (let i = mixed.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
  };
  const focus = (element) => element.focus({ preventScroll: true });

  let scale = 1;
  const fitStage = () => {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  /* ==========================================================================
     STATE AND SCREENS
     ========================================================================== */

  const state = {
    door: '', done: new Set(),                   // the door being played, the doors already finished
    order: [], index: 0,                         // the festivals of this door in their new order
    clues: 0, parts: [], solved: false           // clues shown, the order in which the picture opens
  };
  let shownAt = -Infinity;

  /** Show one screen: home, game or complete. The help tour also uses the steps wrong and solved. */
  const show = (screen, target) => {
    shownAt = performance.now();
    if (screen !== 'complete') stopCompleteCelebration();
    stage.dataset.step = screen;
    document.body.dataset.screen = screen;
    ['home', 'game', 'complete'].forEach((id) => { $(`#${id}`).hidden = id !== screen; });
    if (target) focus($(target));
  };

  /* ==========================================================================
     ANIMATIONS
     ========================================================================== */

  const lottieIn = (container, name, options = {}) => window.lottie.loadAnimation({
    container, renderer: 'svg', loop: false, autoplay: false,
    animationData: JSON.parse(JSON.stringify(window.LOTTIE_DATA[name])), ...options
  });

  /** Play a celebration once and take it away again. */
  const celebrate = (selector, name) => {
    const holder = $(selector);
    holder.innerHTML = '';
    if (calm.matches) return;
    const animation = lottieIn(holder, name, { autoplay: true });
    animation.addEventListener('complete', () => { animation.destroy(); });
  };

  let completeAnimations = [];
  const stopCompleteCelebration = () => {
    completeAnimations.forEach((animation) => animation.destroy());
    completeAnimations = [];
    ['#stars', '#completeConfettiLeft', '#completeConfettiRight'].forEach((sel) => {
      const el = $(sel);
      if (el) el.innerHTML = '';
    });
  };
  const startCompleteCelebration = () => {
    stopCompleteCelebration();
    if (calm.matches) return;
    [
      ['#stars', 'stars'],
      ['#completeConfettiLeft', 'confetti'],
      ['#completeConfettiRight', 'confetti']
    ].forEach(([selector, name]) => {
      const el = $(selector);
      if (!el) return;
      completeAnimations.push(lottieIn(el, name, { loop: true, autoplay: true }));
    });
  };

  /* Frames of the door animations: closed, open, and the end of the shower of stars. */
  const CLOSED = 31;
  const OPEN = 54;
  const STARS = 100;
  const doorAnimations = {};
  let opening = 0;

  const swing = (name, open) => {
    if (calm.matches || opening) return;
    const animation = doorAnimations[name];
    const now = animation.firstFrame + animation.currentFrame;
    const from = Math.min(Math.max(now, CLOSED), OPEN);
    if (from !== (open ? OPEN : CLOSED)) animation.playSegments([from, open ? OPEN : CLOSED], true);
  };

  /* ==========================================================================
     HOME: THE THREE DOORS
     ========================================================================== */

  const drawHome = () => {
    $$('.door').forEach((button) => {
      const { door } = button.dataset;
      const done = state.done.has(door);
      button.classList.toggle('is-done', done);
      $('.door-status', button).textContent = done ? home.done : fill(home.status, { n: doors[door].festivals.length });
      doorAnimations[door].resetSegments(true);
      doorAnimations[door].goToAndStop(CLOSED, true);
    });
  };

  const goHome = () => {
    const { door } = state;
    if (state.done.size === Object.keys(doors).length) state.done.clear();
    drawHome();
    show('home', `[data-door="${door}"]`);
  };

  const enterDoor = (name) => {
    opening = 0;
    state.door = name;
    state.order = shuffle(doors[name].festivals);
    state.index = 0;
    stage.dataset.theme = name;
    $('#doorTitle').textContent = doors[name].title;
    $('#doorNote').textContent = doors[name].note;
    startFestival();
  };

  const openDoor = (name) => {
    if (opening) return;
    if (calm.matches) {
      enterDoor(name);
      return;
    }
    const animation = doorAnimations[name];
    const now = animation.firstFrame + animation.currentFrame;
    animation.playSegments([Math.min(Math.max(now, CLOSED), OPEN), STARS], true);
    opening = setTimeout(enterDoor, 1400, name);
  };

  /* ==========================================================================
     A FESTIVAL: CLUES, PICTURE AND ANSWERS
     ========================================================================== */

  const current = () => state.order[state.index];

  const drawClues = () => {
    $('#clues').innerHTML = current().clues.map((clue, i) => (i < state.clues
      ? `<li class="${i === state.clues - 1 ? 'is-new' : ''}">${clue}</li>`
      : `<li class="is-hidden">${fill(game.hidden, { n: i + 1 })}</li>`)).join('');
    const more = $('#moreBtn');
    more.disabled = state.clues === 3;
    more.textContent = more.disabled ? game.noMore : game.more;
  };

  const drawPicture = () => {
    const open = state.solved ? 4 : state.clues;
    $$('#puzzle i').forEach((part, i) => part.classList.toggle('is-open', state.parts.indexOf(i) < open));
    $$('#bars i').forEach((bar, i) => bar.classList.toggle('is-open', i < open));
    $('#caption').textContent = state.solved ? game.fullCaption : game.caption;
  };

  const say = (text) => { $('#say').textContent = text; };

  const showClue = () => {
    state.clues += 1;
    drawClues();
    drawPicture();
    say(fill(game.clue, { n: state.clues, text: current().clues[state.clues - 1] }));
  };

  const setFeedback = (text = '', look = '') => {
    $('#feedback').hidden = !text;
    $('#feedback').className = `feedback ${look}`.trim();
    $('#feedbackText').textContent = text;
    $('#replayBtn').hidden = look !== 'is-right';
    $('#nextBtn').hidden = look !== 'is-right';
  };

  const buildParts = (festival) => {
    if (festival.earlyParts && festival.lastPart !== undefined) {
      const early = shuffle(festival.earlyParts);
      const third = [0, 1, 2, 3].find((part) => !early.includes(part) && part !== festival.lastPart);
      return [...early, third, festival.lastPart];
    }
    if (festival.lastPart !== undefined) {
      const rest = shuffle([0, 1, 2, 3].filter((part) => part !== festival.lastPart));
      if (festival.firstPart) {
        const start = rest.find((part) => festival.firstPart.includes(part));
        if (start !== undefined) return [start, ...rest.filter((part) => part !== start), festival.lastPart];
      }
      return [...rest, festival.lastPart];
    }
    const parts = shuffle([0, 1, 2, 3]);
    const start = festival.firstPart ? parts.find((part) => festival.firstPart.includes(part)) : parts[0];
    return [start, ...parts.filter((part) => part !== start)];
  };

  const startFestival = () => {
    const { festivals } = doors[state.door];
    const festival = current();
    state.parts = buildParts(festival);
    state.clues = 0;
    state.solved = false;

    $('#puzzle').innerHTML = `<img src="assets/images/${festival.picture}.png" alt=""><i></i><i></i><i></i><i></i><div class="confetti" id="confetti"></div>`;
    $('#dots').innerHTML = festivals.map((_, i) => `<i class="${i <= state.index ? 'is-on' : ''}"></i>`).join('');
    $('#dots').setAttribute('aria-label', fill(game.place, { n: state.index + 1, total: festivals.length }));
    const others = shuffle(festivals.filter((other) => other !== festival)).slice(0, game.options - 1);
    $('#options').innerHTML = shuffle([festival, ...others]).map(({ name }) => `<button type="button" data-option="${name}">${name}</button>`).join('');
    setFeedback();
    showClue();
    show('game', '#doorTitle');
  };

  const solve = (button) => {
    state.solved = true;
    stage.dataset.step = 'solved';
    button.classList.add('is-right');
    $$('#options button').forEach((option) => { option.disabled = true; });
    drawPicture();
    const last = state.index === state.order.length - 1;
    const text = fill(game.right, { name: current().name });
    $('#nextBtn').textContent = last ? game.last : game.next;
    setFeedback(text, 'is-right');
    say(`${text} ${game.fullCaption}`);
    celebrate('#confetti', 'confetti');
    shownAt = performance.now();
    focus($('#nextBtn'));
  };

  $('#options').addEventListener('click', ({ target }) => {
    const button = target.closest('[data-option]');
    if (!button) return;
    if (button.dataset.option === current().name) {
      solve(button);
      return;
    }
    stage.dataset.step = 'wrong';
    button.disabled = true;
    button.classList.add('is-wrong');
    const cluesLeft = state.clues < 3;
    const text = cluesLeft ? game.wrong : game.wrongLast;
    setFeedback(text, 'is-wrong');
    if (cluesLeft) {
      showClue();
      say(`${text} ${$('#say').textContent}`);
    } else {
      say(text);
    }
    focus($('#options button:not(:disabled)'));
  });

  $('#moreBtn').addEventListener('click', () => {
    if (!state.solved) {
      stage.dataset.step = 'game';
      setFeedback();
    }
    showClue();
    if ($('#moreBtn').disabled) focus(state.solved ? $('#nextBtn') : $('#options button:not(:disabled)'));
  });

  $('#nextBtn').addEventListener('click', () => {
    if (state.index < state.order.length - 1) {
      state.index += 1;
      startFestival();
      return;
    }
    state.done.add(state.door);
    const { title, finished, festivals } = doors[state.door];
    $('#completeTag').textContent = title;
    $('#completeTitle').textContent = state.done.size === Object.keys(doors).length ? complete.allDoors : finished;
    $('#completeText').textContent = fill(complete.text, { n: festivals.length });
    show('complete', '#completeTitle');
    startCompleteCelebration();
  });

  $('#replayBtn').addEventListener('click', startFestival);
  $('#againBtn').addEventListener('click', () => enterDoor(state.door));
  $('#backBtn').addEventListener('click', goHome);
  $('#homeBtn').addEventListener('click', goHome);

  /* ==========================================================================
     INSIGHTS
     ========================================================================== */

  const insights = $('#insights');
  const closeInsights = () => {
    if (insights.hidden) return;
    insights.hidden = true;
    $('#main').inert = false;
    document.body.classList.remove('has-modal');
    focus($('#insightBtn'));
  };
  $('#insightBtn').addEventListener('click', () => {
    const { title, text } = doors[state.door].insight;
    $('#insightsTitle').textContent = title;
    $('#insightsText').textContent = text;
    insights.hidden = false;
    $('#main').inert = true;
    document.body.classList.add('has-modal');
    focus($('#gotBtn'));
  });
  $('#gotBtn').addEventListener('click', closeInsights);
  insights.addEventListener('click', (event) => { if (event.target === insights) closeInsights(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeInsights(); });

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

  $('#homeText').innerHTML = home.text.map((line) => `<p>${line}</p>`).join('');
  $('#doors').innerHTML = Object.keys(doors).map((name) => `
    <button class="door" type="button" data-door="${name}">
      <span class="door-art" aria-hidden="true"></span>
      <img class="door-badge" src="assets/images/done-badge.svg" alt="">
      <span class="door-name">${doors[name].name}</span>
      <span class="door-status"></span>
    </button>`).join('');
  $$('.door').forEach((button) => {
    const { door } = button.dataset;
    doorAnimations[door] = lottieIn($('.door-art', button), door);
    button.addEventListener('pointerenter', () => swing(door, true));
    button.addEventListener('pointerleave', () => swing(door, document.activeElement === button && button.matches(':focus-visible')));
    button.addEventListener('focus', () => { if (button.matches(':focus-visible')) swing(door, true); });
    button.addEventListener('blur', () => swing(door, false));
    button.addEventListener('click', () => openDoor(door));
  });
  const words = {
    '#bars': '<i></i><i></i><i></i><i></i>', '#question': game.question, '#replayBtn': game.replay, '#againBtn': complete.again, '#gotBtn': complete.gotIt,
    '#insightBtn span': game.insights, '.insights-box .insights-btn span': game.insights
  };
  Object.keys(words).forEach((selector) => { $(selector).innerHTML = words[selector]; });
  ['#backBtn', '#homeBtn'].forEach((name) => $(name).setAttribute('aria-label', game.home));
  drawHome();
  show('home');
  shownAt = -Infinity;                          // the first tap after loading always counts
});

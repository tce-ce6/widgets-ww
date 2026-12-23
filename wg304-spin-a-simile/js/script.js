'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { home, game, result, bank } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const focus = (element) => element?.focus({ preventScroll: true });
  const shuffle = (list) => {
    const mixed = [...list];
    for (let i = mixed.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
  };

  let scale = 1;
  const fitStage = () => {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);
  /* A long press must not open the browser menu. The right mouse button still works. */
  document.addEventListener('contextmenu', (event) => { if (event.pointerType !== 'mouse') event.preventDefault(); });
  /* Older Android browsers (before Chrome 102) do not know "inert": nothing behind an open window may react. */
  if (!('inert' in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, 'inert', {
      get() { return this.hasAttribute('inert'); },
      set(on) { this.toggleAttribute('inert', Boolean(on)); }
    });
    document.addEventListener('focusin', ({ target }) => { if (target.closest('[inert]')) target.blur(); });
  }

  /* ==========================================================================
     STATE AND SCREENS
     ========================================================================== */

  let size = home.chosen;                        // spins in a set
  let set = [];                                  // the similes on the wheel: { …simile, used }
  let current = null;                            // the simile the wheel landed on
  let stars = 0;
  let turn = 0;                                  // how far the wheel has turned, in degrees
  let timer = 0;
  let shownAt = -Infinity;

  const show = (screen) => {
    shownAt = performance.now();
    clearTimeout(timer);
    stopReading();
    ['home', 'game', 'result'].forEach((id) => { $(`#${id}`).hidden = id !== screen; });
    stage.dataset.step = screen;
  };

  /* ==========================================================================
     ANIMALS
     ========================================================================== */

  const lottieIn = (container, name, options = {}) => window.lottie.loadAnimation({
    container, renderer: 'svg', loop: true, autoplay: !calm.matches, animationData: JSON.parse(JSON.stringify(window.LOTTIE_DATA[name])), ...options
  });
  const playing = { home: [], options: [], stars: [] };
  const clear = (group) => {
    playing[group].forEach((animation) => animation.destroy());
    playing[group] = [];
  };
  /** Put a moving animal in a box and cut away the empty space around it. */
  const animalIn = (group, container, name) => {
    const animation = lottieIn(container, name);
    $('svg', container).setAttribute('viewBox', window.LOTTIE_VIEWS[name].join(' '));
    playing[group].push(animation);
  };
  /** One, two or three smiling stars. */
  const starsIn = (container, count, options) => {
    clear('stars');
    const data = JSON.parse(JSON.stringify(window.LOTTIE_DATA['star-success']));
    const hidden = ['Star_03', 'Star_02'].slice(0, 3 - count);
    data.layers = data.layers.filter(({ nm }) => !hidden.includes(nm));
    const animation = lottieIn(container, 'star-success', { animationData: data, loop: false, ...options });
    $('svg', container).setAttribute('viewBox', `${count === 1 ? 252 : 90} 150 620 400`);
    playing.stars.push(animation);
    return animation;
  };

  /* ==========================================================================
     THE WHEEL
     ========================================================================== */

  const COLOURS = ['#e2baba', '#1acfff', '#b1ff5e', '#f3ff00', '#52ffb4', '#ffb45c'];
  const at = (angle, radius) => `${(Math.cos(angle * Math.PI / 180) * radius).toFixed(1)} ${(Math.sin(angle * Math.PI / 180) * radius).toFixed(1)}`;

  const drawWheel = () => {
    const wide = 360 / set.length;
    $('#wheel').innerHTML = set.map(({ quality, used }, i) => {
      const middle = i * wide;
      return `<g class="${used ? 'is-used' : ''}">
        <path class="wedge" d="M0 0L${at(middle - wide / 2, 240)}A240 240 0 0 1 ${at(middle + wide / 2, 240)}Z" fill="${COLOURS[i]}"/>
        <g transform="rotate(${middle})"><text x="162" y="12">${quality}</text>
        ${used ? `<g transform="rotate(${wide / 2 - 11}) translate(208 0)"><circle r="19"/><path class="tick" d="M-9 1L-3 8L9 -7"/></g>` : ''}</g>
      </g>`;
    }).join('');
  };
  const turnWheel = (moving) => {
    $('#wheel').style.transition = moving ? 'transform 3.8s cubic-bezier(.15, .75, .2, 1)' : 'none';
    $('#wheel').style.transform = `rotate(${turn}deg)`;
  };

  const drawTop = () => {
    const used = set.filter((item) => item.used).length;
    $('#progress').textContent = fill(game.progress, { n: used, all: size });
    $('#score').innerHTML = Array.from({ length: size }, (_, i) => `<img class="${i < stars ? 'is-on' : ''}" src="assets/images/star.svg" alt="">`).join('');
    $('#score').setAttribute('aria-label', fill(game.score, { n: stars, all: size }));
  };

  /** Ready for a spin. */
  const ready = () => {
    stopReading();
    clear('options');
    clear('stars');
    $('#party').innerHTML = '';
    $('#question').hidden = true;
    $('#note').className = 'note';
    $('#note').innerHTML = '';
    $('#againBtn').hidden = true;
    $('#landed').hidden = false;
    $('#landed').textContent = set.some(({ used }) => used) ? game.ready : game.first;
    $('#spinBtn').disabled = false;
    stage.dataset.step = 'ready';
    drawWheel();
    drawTop();
  };

  const newSet = () => {
    show('game');
    set = shuffle(bank).slice(0, size).map((simile) => ({ ...simile, used: false }));
    stars = 0;
    current = null;
    turn = 0;
    turnWheel(false);
    ready();
    focus($('#spinBtn'));
  };

  const spin = () => {
    ready();
    $('#spinBtn').disabled = true;
    $('#landed').textContent = '';
    stage.dataset.step = 'spinning';
    const left = set.filter(({ used }) => !used);
    current = left[Math.floor(Math.random() * left.length)];
    // The pointer is on the right, where the middle of wedge 0 is before the first spin.
    const stop = (360 - set.indexOf(current) * (360 / set.length)) % 360;
    turn = Math.ceil(turn / 360) * 360 + (calm.matches ? 0 : 1440) + stop;
    turnWheel(!calm.matches);
    timer = setTimeout(ask, calm.matches ? 400 : 4000);
  };

  /* ==========================================================================
     THE QUESTION
     ========================================================================== */

  const ask = () => {
    const { quality, sentence, animals } = current;
    stage.dataset.step = 'asking';
    shownAt = performance.now();
    $('#landed').innerHTML = fill(game.landed, { quality });
    $('#sentence').innerHTML = `${sentence[0]}<br>${sentence[1].replace('___', `<span class="blank" id="blank"><span class="sr-only">${game.blank}</span></span>`)}`;
    $('#options').innerHTML = shuffle(animals).map((animal) => `<button type="button" data-animal="${animal}"><span class="picture"></span><b>${animal}</b></button>`).join('');
    $('#question').hidden = false;
    $$('#options button').forEach((button) => animalIn('options', $('.picture', button), button.dataset.animal));
    focus($('#sentence'));
  };

  const MARK = { right: '<path d="M4 13L10 19L20 6"/>', wrong: '<path d="M6 6L18 18M18 6L6 18"/>' };

  $('#options').addEventListener('click', ({ target }) => {
    const chosen = target.closest('[data-animal]');
    if (!chosen || current.used) return;
    const { animals, note } = current;
    const right = chosen.dataset.animal === animals[0];
    current.used = true;
    if (right) stars += 1;
    $$('#options button').forEach((button) => {
      button.disabled = true;
      const look = button.dataset.animal === animals[0] ? 'right' : button === chosen ? 'wrong' : '';
      button.classList.add(look ? `is-${look}` : 'is-other');
      if (look) button.insertAdjacentHTML('beforeend', `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true">${MARK[look]}</svg>`);
    });
    $('#blank').textContent = animals[0];
    $('#note').className = `note is-${right ? 'right' : 'wrong'}`;
    $('#note').innerHTML = `<span><span class="sr-only">${right ? game.right : game.wrong}</span> ${note}</span>`;
    if (right && !calm.matches) {
      const spot = $$('#options button').indexOf(chosen);
      $('#party').style.left = `${741 + spot * 331}px`;
      starsIn($('#party'), 3).addEventListener('complete', () => clear('stars'));
    }
    drawWheel();
    drawTop();
    const last = set.every(({ used }) => used);
    $('#landed').hidden = true;
    $('#againBtn').textContent = last ? game.last : game.again;
    $('#againBtn').hidden = false;
    stage.dataset.step = 'answered';
    focus($('#againBtn'));
  });

  $('#spinBtn').addEventListener('click', spin);
  $('#againBtn').addEventListener('click', () => {
    if (set.every(({ used }) => used)) {
      finish();
      return;
    }
    shownAt = performance.now();
    ready();
    focus($('#spinBtn'));
  });

  /* ==========================================================================
     READ ALOUD
     ========================================================================== */

  const canRead = 'speechSynthesis' in window;
  const stopReading = () => {
    if (canRead) window.speechSynthesis.cancel();
    $('#speakBtn').setAttribute('aria-pressed', 'false');
  };
  $('#speakBtn').hidden = !canRead;
  /* Android: no sound while the app is in the background. */
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopReading(); });
  let speech = null;                            // kept here, or the browser may drop it before the end
  $('#speakBtn').addEventListener('click', () => {
    if ($('#speakBtn').getAttribute('aria-pressed') === 'true') {
      stopReading();
      return;
    }
    stopReading();
    const word = current.used ? current.animals[0] : game.blank;
    speech = new SpeechSynthesisUtterance(current.sentence.join(' ').replace('___', word));
    speech.lang = 'en-IN';
    speech.rate = 0.9;
    speech.onend = () => $('#speakBtn').setAttribute('aria-pressed', 'false');
    speech.onerror = speech.onend;
    $('#speakBtn').setAttribute('aria-pressed', 'true');
    window.speechSynthesis.speak(speech);
  });

  /* ==========================================================================
     RESULT
     ========================================================================== */

  const finish = () => {
    clear('options');
    show('result');
    const level = result.levels.find(({ from }) => stars / size >= from);
    $('#resultTitle').textContent = level.title;
    $('#earned').innerHTML = `${fill(result.earned, { n: stars, all: size })}<img src="assets/images/star.svg" alt="stars">`;
    $('#cheer').textContent = level.text;
    const badge = starsIn($('#badge'), level.stars, { autoplay: false });
    if (calm.matches) badge.goToAndStop(58, true);
    else badge.playSegments([0, 59], true);      // after this the stars would fly away
    focus($('#resultTitle'));
  };

  const goHome = () => {
    clear('options');
    clear('stars');
    show('home');
    focus($(`#sizes [data-size="${size}"]`));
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
     TEXT AND START
     ========================================================================== */

  const drawSizes = () => $$('#sizes button').forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.size) === size)));
  $('#sizes').innerHTML = home.sizes.map((n) => `<button type="button" data-size="${n}">${fill(home.size, { n })}</button>`).join('');
  $('#sizes').addEventListener('click', ({ target }) => {
    if (!target.dataset.size) return;
    size = Number(target.dataset.size);
    drawSizes();
  });
  const words = {
    '#about': home.about, '#chooserTitle': home.chooser, '#startBtn': home.start, '#tip': home.tip,
    '#newSetBtn': game.newSet, '#spinBtn span': game.spin, '#resultNewBtn': result.newSet, '#changeBtn': result.change,
    '#examples': home.examples.map(({ simile, why }) => `<li><span class="picture"></span><p><strong>${simile}</strong>${why}</p></li>`).join('')
  };
  Object.keys(words).forEach((selector) => { $(selector).innerHTML = words[selector]; });
  $$('#examples .picture').forEach((box, i) => animalIn('home', box, home.examples[i].animal));
  $('#homeBtn').setAttribute('aria-label', DATA.homeButton);
  $('#spinBtn').setAttribute('aria-label', game.spinName);
  $('#speakBtn').setAttribute('aria-label', game.listen);
  ['#startBtn', '#newSetBtn', '#resultNewBtn'].forEach((selector) => $(selector).addEventListener('click', newSet));
  ['#homeBtn', '#changeBtn'].forEach((selector) => $(selector).addEventListener('click', goHome));
  drawSizes();
  show('home');
  shownAt = -Infinity;                          // the first tap after loading always counts
});

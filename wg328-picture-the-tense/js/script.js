/* Picture the Tense: comic logic and stage scaling. Text lives in content-data.js. */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  const { ui: UI, tenses: TENSES, comics: COMICS } = DATA;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const imgUrl = (name) => `assets/images/${name}.svg`;

  /* ---------- stage scaling ---------- */
  function fitStage() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    const top = (innerHeight - 1080 * s) / 2;
    stage.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px, ${top}px) scale(${s})`;
    stage.style.setProperty('--top-gap', `${top / s}px`);
  }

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

  const sounds = {};
  Object.entries(DATA.sounds).forEach(([name, src]) => {
    const audio = new Audio(src);
    audio.preload = 'auto';
    sounds[name] = audio;
  });
  function play(name) {
    Object.values(sounds).forEach((a) => a.pause());
    sounds[name].currentTime = 0;
    sounds[name].play().catch(() => { }); // no sound available: the feedback line still says it
  }

  /* ---------- state ---------- */
  let game = []; // the ten comics in this game's order: { comic, tiles, solved }
  let at = 0;
  let selected = -1; // panel number the picked verb belongs to
  const finished = (entry) => entry.solved.every(Boolean);
  const nextLabel = () => (at === game.length - 1 ? UI.finish : UI.next);

  /* ---------- screens, i-text and stars ---------- */
  function show(screen) {
    stage.dataset.screen = screen;
    ['home', 'game', 'end'].forEach((s) => { $(`screen-${s}`).hidden = s !== screen; });
    $('stars').hidden = screen === 'home';
  }
  // [square brackets] in a line become bold; %s is the changing word
  function say(line, word) {
    $('itext').replaceChildren(...line.split(/(\[.+?\])/).filter(Boolean).map((part) => {
      const text = part.replace('%s', word);
      return part[0] === '[' ? make('b', '', text.slice(1, -1)) : text;
    }));
  }
  const preloaded = new Map();
  const scheduleIdle = window.requestIdleCallback
    ? (fn) => window.requestIdleCallback(fn, { timeout: 1000 })
    : (fn) => setTimeout(fn, 150);
  function preloadImages(names) {
    scheduleIdle(() => {
      names.forEach((name) => {
        if (preloaded.has(name)) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = imgUrl(name);
        preloaded.set(name, img);
      });
    });
  }

  function renderStars() {
    const stars = $('stars');
    if (stars.children.length !== game.length) {
      stars.replaceChildren(...game.map(() => make('i')));
    }
    let done = 0;
    game.forEach((entry, i) => {
      const lit = finished(entry);
      if (lit) done += 1;
      stars.children[i].classList.toggle('is-lit', lit);
    });
    stars.setAttribute('aria-label', `${done} of ${game.length} comics finished`);
  }
  function feedback(kind, ...parts) {
    $('feedback').className = `feedback${kind ? ` is-${kind}` : ''}`;
    $('feedback').replaceChildren(...parts);
  }

  /* ---------- comic ---------- */
  const panelEl = (i) => $('panels').children[i].querySelector('.panel');

  function renderCaption(i) {
    const { text, verb, tense } = game[at].comic.panels[i];
    const done = game[at].solved[i];
    const parts = text.split(/(\{.+?\}|___)/).filter(Boolean).map((part) => {
      if (part[0] === '{') return make('span', 'time', part.slice(1, -1));
      if (part === '___') return make('span', done ? 'gap is-filled' : 'gap', done ? verb : '\u00a0');
      return part;
    });
    const line = make('span');
    line.append(...parts);
    const panel = panelEl(i);
    panel.querySelector('.caption').replaceChildren(line);
    panel.setAttribute('aria-label', done
      ? `${text.replace(/[{}]/g, '').replace('___', verb)} ${TENSES[tense].name}.`
      : `Panel ${i + 1}: ${text.replace(/[{}]/g, '').replace('___', 'blank')}`);
    panel.classList.toggle('is-solved', done);
    panel.setAttribute('aria-disabled', String(done));
    panel.nextElementSibling.hidden = !done;
  }

  function openComic(n) {
    at = n;
    selected = -1;
    const entry = game[at];
    $('comicTitle').textContent = `📖 ${entry.comic.title}`;
    $('panels').replaceChildren(...entry.comic.panels.map((p, i) => {
      const slot = make('div', `slot slot--${i + 1}`);
      const panel = make('button', `panel panel--${p.tense}`);
      panel.type = 'button';
      panel.innerHTML = '<span class="card"><span class="caption"></span><img class="art" alt=""></span>'
        + '<svg class="frame" viewBox="0 0 500 452" aria-hidden="true"><rect x="4" y="4" width="492" height="444" rx="56"/></svg>';
      const art = panel.querySelector('.art');
      art.decoding = 'async';
      art.src = imgUrl(p.img);
      panel.addEventListener('click', () => drop(i));
      const badge = make('span', `badge badge--${p.tense}`, TENSES[p.tense].name);
      badge.setAttribute('aria-hidden', 'true'); // the panel label already says it
      slot.append(panel, badge);
      return slot;
    }));
    entry.solved.forEach((_, i) => renderCaption(i));
    $('tiles').replaceChildren(...entry.tiles.map((k) => {
      const tile = make('button', 'tile', entry.comic.panels[k].verb);
      tile.type = 'button';
      tile.dataset.k = k;
      tile.addEventListener('click', () => pick(k));
      return tile;
    }));
    feedback('');
    if (finished(entry)) say(at === 0 ? UI.reopenedFirst : UI.reopened, nextLabel());
    else say(UI.pick);
    $('backBtn').disabled = at === 0;
    $('nextBtn').textContent = nextLabel();
    refresh();
    if (at + 1 < game.length) preloadImages(game[at + 1].comic.panels.map((p) => p.img));
    if (at >= game.length - 2) preloadImages(game.map((item) => item.comic.cover));
  }

  // everything that depends on what is picked and what is solved
  function refresh() {
    const { solved } = game[at];
    [...$('tiles').children].forEach((tile) => {
      const k = Number(tile.dataset.k);
      tile.classList.toggle('is-selected', k === selected);
      tile.setAttribute('aria-pressed', String(k === selected));
      tile.classList.toggle('is-used', solved[k]); // an empty space, so the others do not move
    });
    solved.forEach((done, i) => {
      panelEl(i).classList.toggle('is-target', selected >= 0 && !done);
      panelEl(i).classList.remove('is-wrong');
    });
    $('nextBtn').disabled = !finished(game[at]);
    renderStars();
  }

  function pick(k) {
    selected = selected === k ? -1 : k;
    feedback('');
    refresh();
    if (selected >= 0) say(UI.place, game[at].comic.panels[k].verb);
    else say(UI.pick);
  }

  function drop(i) {
    const entry = game[at];
    if (entry.solved[i]) return;
    if (selected < 0) { say(UI.pickFirst); return; }
    const p = entry.comic.panels[i];
    const time = make('b', '', p.time);

    if (selected !== i) {
      refresh();
      void panelEl(i).offsetWidth; // restart the shake
      panelEl(i).classList.add('is-wrong');
      feedback('bad', DATA.wrong, time, /[!?]$/.test(p.time) ? '' : '.');
      play('wrong');
      return;
    }

    entry.solved[i] = true;
    selected = -1;
    const done = finished(entry);
    $('nextBtn').disabled = !done;
    renderCaption(i);
    refresh();
    feedback('good', time, TENSES[p.tense].why, make('b', 'verb', p.verb), '.');
    play('right');
    if (done) say(UI.finished, nextLabel()); else say(UI.pick);
    focus(done ? $('nextBtn') : $('tiles').querySelector('.tile:not(.is-used)'));
  }

  /* ---------- start and end ---------- */
  let confetti = null;
  function stopConfetti() {
    if (confetti) confetti.destroy();
    confetti = null;
  }
  function start() {
    stopConfetti();
    game = shuffle(COMICS).map((comic) => ({ comic, tiles: shuffle([0, 1, 2]), solved: [false, false, false] }));
    show('game');
    openComic(0);
    focus($('tiles').firstElementChild);
  }
  function finish() {
    $('shelf').replaceChildren(...game.map(({ comic }) => {
      const li = make('li');
      const img = make('img');
      img.src = imgUrl(comic.cover);
      img.alt = '';
      const frame = make('span', 'shelf__frame');
      frame.append(img);
      li.append(frame, make('span', 'shelf__title', comic.title));
      return li;
    }));
    show('end');
    focus($('endTitle'));
    if (window.lottie && !reduced.matches) {
      confetti = window.lottie.loadAnimation({
        container: $('confetti'), renderer: 'svg', loop: false, autoplay: true, animationData: window.CONFETTI_ANIM
      });
      confetti.addEventListener('complete', () => { $('confetti').replaceChildren(); });
    }
  }

  /* ---------- fixed text and buttons ---------- */
  Object.entries({
    homeText: UI.home, startBtn: UI.start, backBtn: UI.back, endTitle: UI.endTitle, endText: UI.endText, againBtn: UI.again
  }).forEach(([id, text]) => { $(id).textContent = text; });
  $('startBtn').addEventListener('click', start);
  $('againBtn').addEventListener('click', start);
  $('backBtn').addEventListener('click', () => { openComic(at - 1); focus($('nextBtn')); });
  $('nextBtn').addEventListener('click', () => {
    if (at === game.length - 1) { finish(); return; }
    openComic(at + 1);
    focus($('tiles').querySelector('.tile:not(.is-used)') || $('nextBtn'));
  });

  window.addEventListener('resize', fitStage);
  fitStage();
}());

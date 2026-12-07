/* ==========================================================================
   wg283 The Adverb Train
   Title screen -> Learn (three sentences built up with How? / Where? / When?)
   or Practise (20 shuffled sentences: name the kind of the highlighted adverb;
   each right answer loads the adverb into its wagon as a crate).
   When all twenty are on board the train leaves the station and comes back.
   ========================================================================== */
(function () {
  'use strict';

  const { TEXT, KINDS, LEARN, SENTENCES } = window.AT_CONTENT;
  const $ = (sel, root = document) => root.querySelector(sel);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const container = $('#container');
  const outer = $('#outer');
  const stage = $('#stage');
  const train = $('#train');
  const itext = $('#itext');
  const learnQ = $('#learnQ');
  const learnNotes = $('#learnNotes');
  const learnNext = $('#learnNext');
  const pracQ = $('#pracQ');
  const pracFb = $('#pracFb');
  const pracNext = $('#pracNext');
  const dropSound = new Audio('./assets/audio/dripping-drop.mp3');
  const trainSound = new Audio('./assets/audio/toy-train.mp3');
  dropSound.preload = 'auto';
  trainSound.preload = 'auto';
  trainSound.load();

  const SCREENS = ['menu', 'learn', 'practise', 'leaving', 'done'];
  const ITEXT = { menu: TEXT.itextHome, learn: TEXT.itextLearn, practise: TEXT.itextPractise };
  const TICKET = { m: 'ticket-how.svg', p: 'ticket-where.svg', t: 'ticket-when.svg' };
  const kindOf = (k) => KINDS.find((x) => x.k === k);

  let screen = 'menu';
  let run = 0;               // bumped by Home / Play again to cancel running sequences
  let busy = false;          // a crate is flying or the train is moving
  let inGame = false;        // a Practise round has been started and not finished
  let learnIdx = 0;
  let added = [];
  let order = [];
  let qIdx = 0;
  let tried = [];
  let solved = false;
  let loaded = 0;
  let smokeAnim = null;
  let confettiAnim = null;
  let audioUnlocked = false;
  let introPromise = null;

  function playSound(audio) {
    if (!audioUnlocked) return;
    audio.currentTime = 0;
    const playback = audio.play();
    if (playback) playback.catch((error) => {
      console.error(`Unable to play audio: ${audio.src}`, error);
    });
  }

  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    document.removeEventListener('pointerdown', unlockAudio);
    document.removeEventListener('keydown', unlockAudio);
    if (reduceMotion) {
      train.classList.remove('is-waiting');
      introPromise = Promise.resolve();
    } else {
      introPromise = move('is-arriving', 2200, run);
    }
  }

  document.addEventListener('pointerdown', unlockAudio);
  document.addEventListener('keydown', unlockAudio);

  /* ---------- stage scaling ---------- */
  let scale = 1;
  function fitStage() {
    scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    outer.style.width = `${1920 * scale}px`;
    outer.style.height = `${1080 * scale}px`;
    document.documentElement.style.setProperty('--s', scale);
  }
  fitStage();
  addEventListener('resize', fitStage);

  /* ---------- helpers ---------- */
  const shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /** Resolves after ms, or never if Home / Play again cancelled the sequence. */
  function wait(ms, token) {
    return new Promise((resolve) => {
      setTimeout(() => { if (token === run) resolve(); }, reduceMotion ? 0 : ms);
    });
  }

  /** A rectangle in stage (design) px. */
  function stageRect(node) {
    const s = stage.getBoundingClientRect();
    const r = node.getBoundingClientRect();
    return {
      left: (r.left - s.left) / scale,
      top: (r.top - s.top) / scale,
      width: r.width / scale,
      height: r.height / scale
    };
  }

  function lottie(holder, key, loop) {
    if (!window.lottie || !window.LOTTIE_DATA || !window.LOTTIE_DATA[key]) return null;
    holder.textContent = '';
    const anim = window.lottie.loadAnimation({
      container: holder,
      renderer: 'svg',
      loop,
      autoplay: !reduceMotion,
      animationData: JSON.parse(JSON.stringify(window.LOTTIE_DATA[key]))
    });
    if (reduceMotion) anim.addEventListener('DOMLoaded', () => anim.goToAndStop(anim.totalFrames - 1, true));
    return anim;
  }

  /* ---------- the train ---------- */
  function startSmoke() {
    if (reduceMotion || smokeAnim) return;
    smokeAnim = lottie($('#smoke'), 'smoke', true);
    if (smokeAnim) train.classList.add('has-smoke');
  }

  function clearCargo() {
    ['m', 'p', 't'].forEach((k) => { $(`#cargo-${k}`).textContent = ''; });
    loaded = 0;
  }

  /** Plays one of the train animations and resolves when it ends. */
  function move(cls, ms, token) {
    train.classList.remove('is-waiting', 'is-arriving', 'is-departing', 'is-bumping', 'is-gone');
    void train.offsetWidth;
    if (cls === 'is-arriving' || cls === 'is-departing') playSound(trainSound);
    train.classList.add(cls);
    return wait(ms, token).then(() => {
      train.classList.remove(cls);
      if (cls === 'is-departing') train.classList.add('is-gone');
    });
  }

  function resetTrain() {
    train.classList.remove('is-waiting', 'is-arriving', 'is-departing', 'is-bumping', 'is-gone');
  }

  /* ---------- screens ---------- */
  function show(name) {
    screen = name;
    SCREENS.forEach((s) => { $(`#screen-${s}`).hidden = s !== name; });
    container.dataset.screen = name;
    itext.textContent = ITEXT[name] || '';
    if (name !== 'done' && confettiAnim) { confettiAnim.destroy(); confettiAnim = null; }
  }

  function goHome() {
    run += 1;
    busy = false;
    inGame = false;
    removeFloaters();
    resetTrain();
    clearCargo();
    show('menu');
    $('#goLearn').focus({ preventScroll: true });
  }

  /* ---------- question tickets ---------- */
  function qButton(kind) {
    const b = el('button', `qbtn ${kind.k}`);
    b.type = 'button';
    b.dataset.k = kind.k;
    b.setAttribute('aria-label', `${kind.q} ${kind.name}`);
    const img = el('img');
    img.src = `assets/svg/${TICKET[kind.k]}`;
    img.alt = '';
    b.append(img, el('b', '', kind.q), el('small', '', kind.name));
    return b;
  }

  function addMark(btn, ok) {
    const mark = el('span', `mark mark--${ok ? 'ok' : 'no'}`);
    mark.setAttribute('aria-hidden', 'true');
    btn.appendChild(mark);
    if (!lottie(mark, ok ? 'correct' : 'wrong', false)) mark.appendChild(el('i', '', ok ? '✓' : '✗'));
  }

  /* ---------- learn ---------- */
  function startLearn(i) {
    learnIdx = i;
    added = [];
    show('learn');
    const L = LEARN[i];
    $('#learnCount').textContent = TEXT.counter(i + 1, LEARN.length);
    learnNotes.textContent = '';
    learnNext.hidden = true;
    renderLearnSentence(null);

    learnQ.textContent = '';
    KINDS.forEach((kind) => {
      const b = qButton(kind);
      b.addEventListener('click', () => addAdverb(b, L));
      learnQ.appendChild(b);
    });
  }

  /** The adverbs always go in the order how, where, when. */
  function renderLearnSentence(fresh) {
    const L = LEARN[learnIdx];
    const sent = $('#learnSent');
    sent.textContent = '';
    sent.append(`${L.s} `, el('span', 'verb', L.v));
    KINDS.forEach(({ k }) => {
      if (!added.includes(k)) return;
      sent.append(' ', el('span', `adv ${k}${k === fresh ? ' is-new' : ''}`, L[k]));
    });
    sent.append('.');
  }

  function addAdverb(btn, L) {
    const k = btn.dataset.k;
    if (added.includes(k)) return;
    added.push(k);
    btn.classList.add('is-used');
    btn.setAttribute('aria-disabled', 'true');
    renderLearnSentence(k);

    const kind = kindOf(k);
    const note = el('p');
    note.append(el('b', k, cap(L[k])), TEXT.learnNote(kind.word, L.about, kind.name));
    learnNotes.appendChild(note);

    if (added.length === KINDS.length) {
      const last = learnIdx === LEARN.length - 1;
      learnNext.textContent = last ? TEXT.goPractise : TEXT.nextSentence;
      learnNext.classList.toggle('is-practise', last);
      learnNext.hidden = false;
      learnNext.focus({ preventScroll: true });
    } else {
      const nextFree = learnQ.querySelector('.qbtn:not(.is-used)');
      if (document.activeElement === btn && nextFree) nextFree.focus({ preventScroll: true });
    }
  }

  learnNext.addEventListener('click', () => {
    if (learnIdx < LEARN.length - 1) {
      startLearn(learnIdx + 1);
      learnQ.querySelector('.qbtn').focus({ preventScroll: true });
    } else {
      goPractise();
    }
  });

  /* ---------- practise ---------- */
  function goPractise() {
    if (inGame) {
      show('practise');
      return;
    }
    startPractise();
  }

  function startPractise() {
    run += 1;
    busy = false;
    inGame = true;
    removeFloaters();
    resetTrain();
    clearCargo();
    order = shuffle(SENTENCES);
    qIdx = 0;
    show('practise');
    renderItem();
  }

  const adverbOf = (item) => item.s.match(/\[(.+?)\]/)[1];

  function renderItem() {
    const item = order[qIdx];
    tried = [];
    solved = false;

    const sent = $('#pracSent');
    sent.textContent = '';
    const [before, after] = item.s.split(/\[.+?\]/);
    const target = el('span', 'target', adverbOf(item));
    target.id = 'target';
    sent.append(before, target, after);

    $('#pracCount').textContent = TEXT.counter(qIdx + 1, order.length);
    pracFb.textContent = '';
    pracFb.className = 'fb';
    pracNext.hidden = true;

    pracQ.textContent = '';
    KINDS.forEach((kind) => {
      const b = qButton(kind);
      b.addEventListener('click', () => answer(b));
      pracQ.appendChild(b);
    });
  }

  function answer(btn) {
    const k = btn.dataset.k;
    if (solved || busy || tried.includes(k)) return;
    const item = order[qIdx];

    if (k !== item.k) {
      tried.push(k);
      btn.disabled = true;
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      addMark(btn, false);
      pracFb.className = 'fb is-wrong';
      pracFb.textContent = TEXT.tryAgain;
      const nextFree = pracQ.querySelector('.qbtn:not(:disabled)');
      if (nextFree) nextFree.focus({ preventScroll: true });
      return;
    }

    solved = true;
    pracQ.querySelectorAll('.qbtn').forEach((b) => { b.disabled = true; });
    addMark(btn, true);

    const kind = kindOf(k);
    const word = adverbOf(item);
    const rest = item.f.slice(kind.word.length);
    pracFb.className = 'fb';
    pracFb.textContent = '';
    pracFb.append(el('b', k, cap(word)), ' tells us ', el('b', k, kind.word), `${rest}.`);

    const last = qIdx === order.length - 1;
    pracNext.textContent = last ? TEXT.sendOff : TEXT.next;
    pracNext.classList.toggle('is-send', last);
    pracNext.hidden = false;
    pracNext.disabled = true;
    pracNext.focus({ preventScroll: true });

    load(word.toLowerCase(), k).then(() => {
      pracNext.disabled = false;
      if (document.activeElement === document.body || !document.activeElement) pracNext.focus({ preventScroll: true });
    });
  }

  function removeFloaters() {
    stage.querySelectorAll('.floater').forEach((f) => f.remove());
  }

  /** The adverb flies into its wagon as a crate; the train bumps and puffs. */
  async function load(word, k) {
    const token = run;
    busy = true;
    const crate = el('span', `crate ${k} is-waiting`, word);
    $(`#cargo-${k}`).appendChild(crate);
    loaded += 1;
    $('#onBoard').textContent = `On board: ${loaded}`;

    if (!reduceMotion) {
      const from = stageRect($('#target'));
      const to = stageRect(crate);
      const fly = el('span', `crate ${k} floater`, word);
      const grow = from.height / to.height;
      Object.assign(fly.style, {
        left: `${from.left}px`,
        top: `${from.top}px`,
        transform: `scale(${grow})`
      });
      stage.appendChild(fly);
      void fly.offsetWidth;
      Object.assign(fly.style, { left: `${to.left}px`, top: `${to.top}px`, transform: 'scale(1)' });
      await wait(720, token);
      fly.remove();
    }
    if (token !== run) return;
    playSound(dropSound);
    crate.classList.remove('is-waiting');
    crate.classList.add('is-landed');
    move('is-bumping', 450, token);
    if (smokeAnim) smokeAnim.goToAndPlay(0, true);
    busy = false;
  }

  pracNext.addEventListener('click', () => {
    if (busy) return;
    if (qIdx < order.length - 1) {
      qIdx += 1;
      renderItem();
      pracQ.querySelector('.qbtn').focus({ preventScroll: true });
      return;
    }
    sendOff();
  });

  /* ---------- the journey ---------- */
  async function sendOff() {
    const token = run;
    busy = true;
    show('leaving');
    $('#leavingText').textContent = TEXT.leaving;
    if (smokeAnim) smokeAnim.setSpeed(1.6);
    await move('is-departing', 1800, token);
    await wait(600, token);
    await move('is-arriving', 2200, token);
    if (smokeAnim) smokeAnim.setSpeed(1);
    inGame = false;
    busy = false;
    show('done');
    $('#endTitle').textContent = TEXT.endHead;
    $('#endText').textContent = TEXT.endText(order.length);
    if (!reduceMotion) confettiAnim = lottie($('#confetti'), 'confetti', false);
    $('#againBtn').focus({ preventScroll: true });
  }

  /* ---------- navigation ---------- */
  $('#goLearn').addEventListener('click', async () => {
    if (introPromise) await introPromise;
    startLearn(0);
    learnQ.querySelector('.qbtn').focus({ preventScroll: true });
  });
  $('#goPractise').addEventListener('click', async () => {
    if (introPromise) await introPromise;
    startPractise();
  });
  $('#toLearn').addEventListener('click', () => {
    if (busy) return;
    startLearn(0);
  });
  $('#againBtn').addEventListener('click', startPractise);
  $('#homeBtn').addEventListener('click', goHome);

  /* For the Help tour */
  window.ADVERB_TRAIN = { screen: () => screen };

  /* ---------- start: the train pulls into the station ---------- */
  show('menu');
  startSmoke();
  train.classList.add('is-waiting');
}());

/* ==========================================================================
   wg272 Near or Far?
   Menu -> Learn (four example cards) or Practise (20 shuffled sentences).
   In Practise the learner clicks the words of the sentence in order and picks
   this / these / that / those for the gap. Only correct words are placed.
   ========================================================================== */
(function () {
  'use strict';

  const { TEXT, DEMS, LEARN, SENTENCES } = window.NF_CONTENT;
  const $ = (sel, root = document) => root.querySelector(sel);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const container = $('#container');
  const outer = $('#outer');
  const modeLabel = $('#modeLabel');
  const answerEl = $('#answer');
  const tilesEl = $('#tiles');
  const demsEl = $('#dems');
  const fbOk = $('#fbOk');
  const fbNo = $('#fbNo');
  const nextBtn = $('#nextBtn');

  const SCREENS = ['menu', 'learn', 'practise', 'done'];
  const LABELS = { learn: 'Learn', practise: 'Practise', done: 'Practise' };

  let screen = 'menu';
  let order = [];
  let qIdx = 0;
  let words = [];          // [{ text, dem }] for the current sentence, in order
  let pos = 0;             // next slot to fill
  let inGame = false;
  let wrongTimer = null;
  let confettiAnim = null;
  let emojiAnim = null;

  /* ---------- stage scaling ---------- */
  function fitStage() {
    const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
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
  const sideOf = (w) => DEMS.find((d) => d.w === w).side;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function lottie(holder, key, loop) {
    if (reduceMotion || !window.lottie || !window.LOTTIE_DATA || !window.LOTTIE_DATA[key]) return null;
    holder.textContent = '';
    return window.lottie.loadAnimation({
      container: holder,
      renderer: 'svg',
      loop,
      autoplay: true,
      animationData: JSON.parse(JSON.stringify(window.LOTTIE_DATA[key]))
    });
  }

  function stopAnims() {
    if (confettiAnim) { confettiAnim.destroy(); confettiAnim = null; }
    if (emojiAnim) { emojiAnim.destroy(); emojiAnim = null; }
  }

  /* ---------- screens ---------- */
  function show(name) {
    screen = name;
    SCREENS.forEach((s) => { $(`#screen-${s}`).hidden = s !== name; });
    container.dataset.screen = name;
    modeLabel.textContent = LABELS[name] || '';
    if (name !== 'practise') hideFeedback();
  }

  /* ---------- learn ---------- */
  function buildPic(scene, extraClass) {
    const pic = el('div', `pic pic--${scene}${extraClass ? ` ${extraClass}` : ''}`);
    const img = el('img', 'pic-scene');
    img.src = `assets/images/scene-${scene}.png`;
    img.alt = '';
    pic.appendChild(img);
    return pic;
  }

  function buildLearn() {
    $('#learnItext').textContent = TEXT.itextLearn;
    const grid = $('#learnGrid');
    grid.textContent = '';
    LEARN.forEach((item) => {
      const card = el('div', `learn-card ${item.side}`);
      const pic = buildPic(item.scene);
      pic.setAttribute('role', 'img');
      pic.setAttribute('aria-label', item.obj.alt);
      const obj = el('img', 'pic-obj');
      obj.src = `assets/svg/${item.obj.src}`;
      obj.alt = '';
      Object.assign(obj.style, { left: `${item.obj.x}%`, top: `${item.obj.y}%`, width: `${item.obj.w}%` });
      pic.appendChild(obj);
      card.append(pic, el('div', 'learn-word', item.w), el('div', 'learn-tag', item.tag), el('p', 'learn-s', item.s));
      grid.appendChild(card);
    });
  }

  /* ---------- practise ---------- */
  function parse(t) {
    return t.split(' ').map((w, i) => {
      const m = w.match(/^\[(\w+)\](.*)$/);
      if (!m) return { text: w, dem: null };
      return { text: (i === 0 ? cap(m[1]) : m[1]) + m[2], dem: m[1] };
    });
  }

  /** The jumbled tiles: every word except the missing one, never in sentence order. */
  function jumble() {
    const content = words.map((w, i) => ({ w, i })).filter((x) => !x.w.dem);
    if (content.length < 2) return content;
    let s;
    do { s = shuffle(content); } while (s.every((x, k) => x.i === content[k].i));
    return s;
  }

  function startGame() {
    inGame = true;
    order = shuffle(SENTENCES);
    qIdx = 0;
    show('practise');
    renderQuestion();
  }

  function renderQuestion() {
    const q = order[qIdx];
    words = parse(q.t);
    pos = 0;
    hideFeedback();
    stopAnims();
    nextBtn.hidden = true;
    answerEl.classList.remove('is-done');

    $('#counter').textContent = TEXT.counter(qIdx + 1, order.length);

    const pic = $('#qPic');
    pic.className = `pic q-pic pic--${q.scene}`;
    pic.setAttribute('aria-label', q.alt);
    $('#qScene').src = `assets/images/scene-${q.scene}.png`;
    $('#qObj').src = `assets/svg/${q.pic}.svg`;
    void pic.offsetWidth;
    pic.classList.add('is-new');

    answerEl.textContent = '';
    words.forEach((w) => {
      const slot = el('span', `slot${w.dem ? ` is-dem ${sideOf(w.dem)}` : ''}`);
      slot.setAttribute('aria-label', 'empty');
      answerEl.appendChild(slot);
    });

    tilesEl.textContent = '';
    jumble().forEach(({ w, i }) => {
      const b = el('button', 'tile', w.text);
      b.type = 'button';
      b.dataset.i = i;
      b.addEventListener('click', () => clickWord(b));
      tilesEl.appendChild(b);
    });

    demsEl.textContent = '';
    DEMS.forEach((d) => {
      const b = el('button', `dem ${d.side}`, d.w);
      b.type = 'button';
      b.dataset.w = d.w;
      b.addEventListener('click', () => clickDem(b));
      demsEl.appendChild(b);
    });
  }

  function shake(btn) {
    btn.classList.remove('is-wrong');
    void btn.offsetWidth;
    btn.classList.add('is-wrong');
    setTimeout(() => btn.classList.remove('is-wrong'), 700);
  }

  function wrong(btn, msg) {
    shake(btn);
    fbOk.hidden = true;
    $('#fbNoText').textContent = msg;
    fbNo.hidden = false;
    clearTimeout(wrongTimer);
    wrongTimer = setTimeout(() => { fbNo.hidden = true; }, 4000);
  }

  function hideFeedback() {
    clearTimeout(wrongTimer);
    fbNo.hidden = true;
    fbOk.hidden = true;
  }

  function place(text) {
    const slot = answerEl.children[pos];
    slot.textContent = '';
    slot.appendChild(el('span', '', text));
    slot.classList.add('is-filled');
    slot.removeAttribute('aria-label');
    pos += 1;
    clearTimeout(wrongTimer);
    fbNo.hidden = true;
    if (pos === words.length) complete();
  }

  function clickWord(btn) {
    if (pos >= words.length) return;
    if (Number(btn.dataset.i) === pos) {
      btn.classList.add('is-used');
      btn.disabled = true;
      place(btn.textContent);
      if (pos < words.length) focusNext();
      return;
    }
    wrong(btn, words[pos].dem ? TEXT.needDem : TEXT.wrongWord);
  }

  function clickDem(btn) {
    if (pos >= words.length) return;
    const need = words[pos].dem;
    if (!need) { wrong(btn, TEXT.demTooEarly); return; }
    if (btn.dataset.w !== need) { wrong(btn, TEXT.wrongDem); return; }
    place(words[pos].text);
    if (pos < words.length) focusNext();
  }

  /** Keeps keyboard users on a live button after a tile disappears. */
  function focusNext() {
    if (document.activeElement && !document.activeElement.disabled) return;
    const first = tilesEl.querySelector('.tile:not(:disabled)') || demsEl.querySelector('.dem');
    if (first) first.focus({ preventScroll: true });
  }

  function complete() {
    const q = order[qIdx];
    tilesEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    demsEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    answerEl.classList.add('is-done');
    $('#fbOkText').textContent = q.fb;
    fbOk.hidden = false;
    confettiAnim = lottie($('#fbFx'), 'confetti', false);
    const last = qIdx === order.length - 1;
    nextBtn.textContent = last ? TEXT.finish : TEXT.next;
    nextBtn.classList.toggle('is-finish', last);
    nextBtn.hidden = false;
    nextBtn.focus({ preventScroll: true });
  }

  function next() {
    if (qIdx < order.length - 1) {
      qIdx += 1;
      renderQuestion();
      const first = tilesEl.querySelector('.tile');
      if (first) first.focus({ preventScroll: true });
      return;
    }
    finish();
  }

  function finish() {
    inGame = false;
    stopAnims();
    show('done');
    $('#endTitle').textContent = TEXT.endHead;
    $('#endText').textContent = TEXT.endText(order.length);
    const emoji = $('#endEmoji');
    const anim = lottie(emoji, 'emoji', false);
    if (anim) emojiAnim = anim;
    $('#againBtn').focus({ preventScroll: true });
  }

  /* ---------- navigation ---------- */
  $('#goLearn').addEventListener('click', () => show('learn'));
  $('#goPractise').addEventListener('click', startGame);
  $('#homeBtn').addEventListener('click', () => { stopAnims(); show('menu'); $('#goLearn').focus({ preventScroll: true }); });
  $('#toLearn').addEventListener('click', () => show('learn'));
  $('#toPractise').addEventListener('click', () => {
    if (inGame) show('practise');
    else startGame();
  });
  $('#againBtn').addEventListener('click', startGame);
  nextBtn.addEventListener('click', next);
  document.querySelectorAll('[data-close]').forEach((b) => {
    b.addEventListener('click', () => { $(`#${b.dataset.close}`).hidden = true; });
  });

  /* For the Help tour */
  window.NEAR_FAR = { screen: () => screen };

  /* ---------- start ---------- */
  $('#practiseItext').textContent = TEXT.itextPractise;
  $('#againBtn').textContent = TEXT.playAgain;
  buildLearn();
  show('menu');
}());

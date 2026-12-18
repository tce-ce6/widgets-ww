/* अनौपचारिक पत्र का प्रारूप (wg327)
   The flow follows the formal-letter widget (wg127): the ten parts are filled strictly in order;
   first by naming each part (learn), then by choosing the right text for each part (practice). */
(function () {
  'use strict';

  const C = window.LETTER_CONTENT;
  const TX = C.text;
  const PARTS = C.parts;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const popup = $('popup');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

  /* ---------- stage scaling ---------- */
  let scale = 1;
  let origin = [0, 0];
  function fitStage() {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    origin = [(window.innerWidth - 1920 * scale) / 2, (window.innerHeight - 1080 * scale) / 2];
    stage.style.transform = `translate(${origin[0]}px, ${origin[1]}px) scale(${scale})`;
    stage.style.setProperty('--top-gap', `${origin[1] / scale}px`);
  }
  function stageRect(el) {
    const r = el.getBoundingClientRect();
    const left = (r.left - origin[0]) / scale;
    const top = (r.top - origin[1]) / scale;
    return { left, top, right: left + r.width / scale, bottom: top + r.height / scale };
  }

  /* ---------- helpers ---------- */
  function make(tag, cls, parent, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function button(cls, parent, text, onClick) {
    const b = make('button', cls, parent, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  const sounds = {};
  function play(name) {
    const a = sounds[name] || (sounds[name] = new Audio(`./assets/audio/${name}.mp3`));
    a.currentTime = 0;
    const p = a.play();
    if (p) p.catch(() => {});
  }
  function nudge(el) {
    el.classList.remove('nudge');
    void el.offsetWidth;
    el.classList.add('nudge');
    later(() => el.classList.remove('nudge'), 450);
  }
  function celebrate() {
    if (reduce || !window.lottie || !window.CONFETTI_ANIM) return;
    const c = make('div', '', $('fx'));
    Object.assign(c.style, { left: '460px', top: '20px', width: '1000px', height: '1000px' });
    const anim = window.lottie.loadAnimation({
      container: c, renderer: 'svg', loop: false, autoplay: true,
      animationData: JSON.parse(JSON.stringify(window.CONFETTI_ANIM)), // lottie changes the data it is given
    });
    anim.addEventListener('complete', () => { anim.destroy(); c.remove(); });
  }

  /* ---------- pop-up ---------- */
  // lines: a heading and then points, or one plain sentence
  function showPopup(lines, bad) {
    const box = $('popupText');
    box.innerHTML = '';
    if (lines.length === 1) make('p', '', box, lines[0]);
    else {
      make('b', '', box, lines[0]);
      const ul = make('ul', '', box);
      lines.slice(1).forEach((l) => make('li', '', ul, l));
    }
    popup.classList.toggle('popup--bad', !!bad);
    popup.hidden = false;
  }
  // Short boxes have free paper on their right. Wide boxes get the pop-up above them,
  // over parts that are already done, so it never hides the next box or the choices.
  function popupBeside(box) {
    const b = stageRect(box);
    const wide = b.right - b.left > 500;
    const width = wide ? 620 : 500;
    popup.style.width = `${width}px`;
    popup.style.left = `${wide ? b.right - width - 20 : Math.max(b.right, 518) + 18}px`;
    const h = popup.offsetHeight;
    popup.style.top = `${Math.max(158, wide ? b.top - h - 12 : b.bottom - h)}px`;
  }
  function closePopup() { popup.hidden = true; }
  $('popupClose').setAttribute('aria-label', TX.close);
  $('popupClose').addEventListener('click', closePopup);

  /* ---------- pages ---------- */
  const PAGES = ['home-page', 'learn-page', 'practice-examples', 'practice-page'];
  let currentPage = 'home-page';
  function navigateTo(page) {
    currentPage = page;
    clearTimers();
    closePopup();
    $('fx').innerHTML = '';
    PAGES.forEach((id) => { $(id).hidden = id !== page; });
    $('home-btn').hidden = page === 'home-page';
    $('help-btn').hidden = page === 'home-page';
    $('learn-example-btn').hidden = true;
    $('practice-some-more').hidden = true;
    if (page === 'learn-page') startLearn();
    if (page === 'practice-examples') drawTopics();
  }

  /* ======================================================================
     Learn: tap the glowing box, then the name of the part that belongs there
     ====================================================================== */
  const learn = { step: 0, picked: false, boxes: [] };
  function startLearn() {
    learn.step = 0;
    learn.picked = false;
    const paper = $('learnPaper');
    paper.classList.remove('is-final');
    paper.innerHTML = '';
    learn.boxes = PARTS.map((p, i) => {
      const b = button('box', paper, '', () => pickLearnBox(i));
      const [x, y, w, h] = p.box;
      Object.assign(b.style, { left: `${x - 172}px`, top: `${y - 136}px`, width: `${w}px`, height: `${h}px` });
      return b;
    });
    const list = $('components');
    list.innerHTML = '';
    list.hidden = false;
    C.learnOrder.forEach((key, i) => {
      const p = PARTS.find((q) => q.key === key);
      const b = button('part', list, p.name, () => chooseLearnPart(b, key));
      b.style.left = `${(i % 2) * 344}px`;
      b.style.top = `${Math.floor(i / 2) * 84}px`;
    });
    markLearn();
  }
  function markLearn() {
    learn.boxes.forEach((b, i) => {
      const next = i === learn.step;
      b.classList.toggle('is-next', next && !learn.picked);
      b.classList.toggle('is-picked', next && learn.picked);
      b.classList.toggle('is-filled', i < learn.step);
      b.disabled = i < learn.step;
      b.setAttribute('aria-label', i < learn.step ? PARTS[i].name : `बॉक्स ${i + 1}`);
    });
  }
  function pickLearnBox(i) {
    if (i !== learn.step) { nudge(learn.boxes[learn.step]); return; }
    closePopup();
    learn.picked = true;
    markLearn();
  }
  function chooseLearnPart(btn, key) {
    if (learn.step >= PARTS.length) return;
    const box = learn.boxes[learn.step];
    if (!learn.picked) { nudge(box); return; }
    const part = PARTS[learn.step];
    if (part.key !== key) {
      play('incorrect');
      btn.classList.add('is-wrong');
      later(() => btn.classList.remove('is-wrong'), 1000);
      showPopup([TX.tryAgain], true);
      Object.assign(popup.style, { width: '330px', left: '1295px', top: '800px' });
      return;
    }
    play('correct');
    box.textContent = part.name;
    btn.disabled = true;
    learn.step += 1;
    learn.picked = false;
    markLearn();
    if (learn.step === PARTS.length) {
      $('components').hidden = true;
      $('learnPaper').classList.add('is-final');
      $('learn-example-btn').hidden = false;
      celebrate();
    }
    showPopup(part.learn);
    popupBeside(box);
  }

  /* ======================================================================
     Topics
     ====================================================================== */
  const finished = new Set();
  function drawTopics() {
    const list = $('topics');
    list.innerHTML = '';
    C.letters.forEach((l) => {
      const b = button('topic', list, '', () => startPractice(l));
      b.style.background = l.color;
      make('b', '', b, `${l.type}: `);
      b.append(l.topic);
      if (finished.has(l.key)) {
        const t = make('span', 'tick', b);
        t.setAttribute('role', 'img');
        t.setAttribute('aria-label', TX.done);
      }
    });
  }

  /* ======================================================================
     Practice: tap the glowing box, then the right text for that part
     ====================================================================== */
  const prac = { letter: null, step: 0, picked: false, busy: false, boxes: [] };
  const rightText = (letter, part) => letter.sections[part.key].find((o) => !o.feedback).text;

  function startPractice(letter) {
    navigateTo('practice-page');
    Object.assign(prac, { letter, step: 0, picked: false, busy: false });
    const list = $('letter');
    $('practicePaper').classList.remove('is-final');
    $('task').hidden = false;
    $('practiceInstruction').hidden = false;
    list.innerHTML = '';
    prac.boxes = PARTS.map((p, i) => button(`box${p.wide ? ' box--wide' : ''}`, list, rightText(letter, p), () => pickBox(i)));
    // choose the largest size at which the finished letter fits the paper, then show the part names
    for (let size = 25; size >= 18; size -= 0.5) {
      list.style.fontSize = `${size}px`;
      const used = prac.boxes.reduce((sum, b) => sum + b.offsetHeight, 0);
      if (used <= list.clientHeight - 9 * 8) break;
    }
    prac.boxes.forEach((b, i) => { b.textContent = PARTS[i].name; });
    const line = $('topicLine');
    line.innerHTML = '';
    line.style.background = letter.color;
    make('b', '', line, TX.topicLabel);
    line.append(letter.topic);
    markBoxes();
    showHint();
  }
  function markBoxes() {
    prac.boxes.forEach((b, i) => {
      const next = i === prac.step;
      b.classList.toggle('is-next', next && !prac.picked);
      b.classList.toggle('is-picked', next && prac.picked);
      b.classList.toggle('is-filled', i < prac.step);
      b.disabled = i < prac.step;
    });
  }
  function showHint() {
    const o = $('options');
    o.innerHTML = '';
    make('p', 'prompt', o, TX.tapGlowing);
  }
  function pickBox(i) {
    if (prac.busy) return;
    if (i !== prac.step) { nudge(prac.boxes[prac.step]); return; }
    if (prac.picked) return;
    closePopup();
    prac.picked = true;
    markBoxes();
    showOptions();
  }
  function showOptions() {
    const part = PARTS[prac.step];
    const wrap = $('options');
    wrap.innerHTML = '';
    make('p', 'prompt', wrap, part.prompt);
    prac.letter.sections[part.key].forEach((o) => {
      const b = button('option', wrap, o.text, () => chooseOption(b, o));
    });
    for (let size = 27; size >= 21; size -= 0.5) {
      wrap.style.fontSize = `${size}px`;
      const last = wrap.lastElementChild;
      if (last.offsetTop + last.offsetHeight <= wrap.clientHeight - 20) break; // 20: keep the space below the last option
    }
  }
  function chooseOption(btn, option) {
    if (prac.busy) return;
    const box = prac.boxes[prac.step];
    if (option.feedback) {
      play('incorrect');
      btn.classList.add('is-wrong');
      btn.disabled = true;
      showPopup([option.feedback], true);
      popupBeside(box);
      return;
    }
    play('correct');
    closePopup();
    prac.busy = true;
    btn.classList.add('is-right');
    box.textContent = option.text;
    box.classList.remove('is-picked');
    box.classList.add('is-filled');
    later(() => {
      prac.busy = false;
      prac.picked = false;
      prac.step += 1;
      markBoxes();
      if (prac.step === PARTS.length) finishLetter(); else showHint();
    }, 900);
  }
  function finishLetter() {
    finished.add(prac.letter.key);
    $('task').hidden = true;
    $('practiceInstruction').hidden = true;
    $('practicePaper').classList.add('is-final');
    $('practice-some-more').hidden = false;
    celebrate();
  }

  /* ======================================================================
     Help: points at the things on the current page, one at a time
     ====================================================================== */
  const tour = { i: 0, steps: [] };
  const onScreen = (sel) => {
    const el = document.querySelector(sel);
    return el && el.getClientRects().length ? el : null;
  };
  function startTour() {
    if (prac.busy) return; // the next box is about to appear
    tour.steps = (C.help[currentPage] || []).filter((s) => onScreen(s.target));
    if (!tour.steps.length) return;
    tour.i = 0;
    $('tour').hidden = false;
    showTourStep();
  }
  function endTour() {
    $('tour').hidden = true;
    $('help-btn').focus({ preventScroll: true });
  }
  function showTourStep() {
    const last = tour.i === tour.steps.length - 1;
    $('tourStep').textContent = `${tour.i + 1} / ${tour.steps.length}`;
    $('tourText').textContent = tour.steps[tour.i].text;
    $('tourPrev').disabled = tour.i === 0;
    $('tourNext').textContent = last ? TX.finish : TX.next;
    const r = stageRect(onScreen(tour.steps[tour.i].target));
    const pad = 12;
    const spot = { left: r.left - pad, top: r.top - pad, right: r.right + pad, bottom: r.bottom + pad };
    Object.assign($('tourSpot').style, {
      left: `${spot.left}px`, top: `${spot.top}px`, width: `${spot.right - spot.left}px`, height: `${spot.bottom - spot.top}px`,
    });
    // beside the spot where there is room, otherwise below or above it
    const card = $('tourCard');
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    const gap = 24;
    const fit = (v, size, max) => Math.max(20, Math.min(v, max - size - 20));
    let left = fit((spot.left + spot.right - w) / 2, w, 1920);
    let top = fit((spot.top + spot.bottom - h) / 2, h, 1080);
    if (spot.right + gap + w <= 1900) left = spot.right + gap;
    else if (spot.left - gap - w >= 20) left = spot.left - gap - w;
    else if (spot.bottom + gap + h <= 1060) top = spot.bottom + gap;
    else top = fit(spot.top - gap - h, h, 1080);
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
    $('tourNext').focus({ preventScroll: true });
  }
  $('help-btn').addEventListener('click', startTour);
  $('tourClose').addEventListener('click', endTour);
  $('tourPrev').addEventListener('click', () => { if (tour.i > 0) { tour.i -= 1; showTourStep(); } });
  $('tourNext').addEventListener('click', () => {
    if (tour.i < tour.steps.length - 1) { tour.i += 1; showTourStep(); } else endTour();
  });
  document.addEventListener('keydown', (e) => {
    if ($('tour').hidden) return;
    if (e.key === 'Escape') endTour();
    if (e.key === 'Tab') { // keep the focus inside the help card
      e.preventDefault();
      const list = [$('tourClose'), $('tourPrev'), $('tourNext')].filter((b) => !b.disabled);
      const at = list.indexOf(document.activeElement);
      list[(at + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus();
    }
  });

  /* ---------- start ---------- */
  $('learnInstruction').textContent = TX.learnInstruction;
  $('practiceInstruction').textContent = TX.practiceInstruction;
  $('learn-btn').addEventListener('click', () => navigateTo('learn-page'));
  ['example-btn', 'learn-example-btn', 'practice-some-more'].forEach((id) => $(id).addEventListener('click', () => navigateTo('practice-examples')));
  $('home-btn').addEventListener('click', () => navigateTo('home-page'));
  window.addEventListener('resize', fitStage);
  fitStage();
  navigateTo('home-page');
}());

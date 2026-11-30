/* ==========================================================================
   wg240 Imagery Sense-Sorter (English, Grades 8-10)

   One quote at a time: the learner taps the sense it appeals to (Visual,
   Auditory or Tactile). A right answer highlights the key word, pops a cheer
   with confetti and explains why; a wrong answer highlights the key word as a
   clue and offers Try again. A streak counts first-try answers. 4 sets x 7.

   Behaviour and copy: refeerence/en_eng_10_wg240.html and the storyboard
   docx. Layout and look: refeerence/en_eng_10_wg240.xd.
   Content: js/content-data.js.
   ========================================================================== */
(function () {
  'use strict';

  const { SENSES, SETS, CHEERS, RECOVER } = window.SENSE_SORTER_CONTENT;
  const PER_SET = 7;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- stage scaling (1920 x 1080 design px) ---------- */
  const outer = $('#outer');
  function fitStage() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    outer.style.width = `${1920 * s}px`;
    outer.style.height = `${1080 * s}px`;
    document.documentElement.style.setProperty('--s', s);
  }
  fitStage();
  addEventListener('resize', fitStage);

  /* ---------- elements ---------- */
  const container = $('#container');
  const quote = $('#quote');
  const quoteText = $('#quoteText');
  const quoteSrc = $('#quoteSrc');
  const choicesEl = $('#choices');
  const buttons = $$('.choice');
  const feedback = $('#feedback');
  const fbHead = $('#fbHead');
  const fbMsg = $('#fbMsg');
  const retryBtn = $('#retryBtn');
  const nextBtn = $('#nextBtn');
  const hint = $('#hint');
  const streakEl = $('#streak');
  const streakNum = $('#streakNum');
  const barFill = $('#barFill');
  const cheer = $('#cheer');
  const burstLayer = $('#burstLayer');

  /* ---------- state ---------- */
  let setIdx = 0;
  let order = [];
  let qIdx = 0;
  let streak = 0;
  let bestStreak = 0;
  let firstTry = 0;
  let totalFirstTry = 0;
  let wrongCount = 0;
  let locked = false;
  let firstEver = true;
  let hintTimer = null;
  let nextTimer = null;
  let screen = 'welcome';

  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const current = () => SETS[setIdx][order[qIdx]];

  function show(name) {
    screen = name;
    container.dataset.screen = name;
    $$('.screen').forEach((s) => s.classList.toggle('show', s.id === `screen-${name}`));
  }

  /* ---------- Lottie ---------- */
  const anims = {};
  function playLottie(slot, key, el, opts = {}) {
    if (anims[slot]) { anims[slot].destroy(); anims[slot] = null; }
    el.textContent = '';
    if (reduce || !window.lottie || !window.LOTTIE_DATA || !window.LOTTIE_DATA[key]) return;
    anims[slot] = lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      loop: !!opts.loop,
      autoplay: true,
      animationData: JSON.parse(JSON.stringify(window.LOTTIE_DATA[key]))
    });
  }
  function stopLottie(slot) {
    if (anims[slot]) { anims[slot].destroy(); anims[slot] = null; }
  }

  /* ---------- confetti pieces (stage coordinates) ---------- */
  const COLOURS = ['#ff6f00', '#e20069', '#0f900a', '#0946ad', '#fdcd02', '#7a75ff'];
  function rain(count) {
    if (reduce) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 1920}px`;
      p.style.top = '-30px';
      p.style.background = COLOURS[i % COLOURS.length];
      burstLayer.appendChild(p);
      const dx = (Math.random() - 0.5) * 300;
      const dur = 2200 + Math.random() * 2000;
      p.animate(
        [{ transform: 'translate(0, 0) rotate(0)' }, { transform: `translate(${dx}px, 1140px) rotate(${360 + Math.random() * 720}deg)` }],
        { duration: dur, delay: Math.random() * 800, easing: 'ease-in', fill: 'both' }
      ).onfinish = () => p.remove();
    }
  }
  function burst(cx, cy, count) {
    if (reduce) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.background = COLOURS[i % COLOURS.length];
      burstLayer.appendChild(p);
      const a = Math.random() * Math.PI * 2;
      const d = 90 + Math.random() * 200;
      p.animate(
        [{ transform: 'translate(0, 0) rotate(0)', opacity: 1 },
          { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 40}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }],
        { duration: 850, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }
      ).onfinish = () => p.remove();
    }
  }

  /* ---------- hint: where to click first ---------- */
  function hideHint() {
    clearTimeout(hintTimer);
    hint.classList.remove('show');
    choicesEl.classList.remove('nudge');
  }
  function scheduleHint() {
    hideHint();
    hintTimer = setTimeout(() => {
      hint.classList.add('show');
      choicesEl.classList.add('nudge');
    }, firstEver ? 500 : 2500);
  }

  /* ---------- streak ---------- */
  function updateStreak(anim) {
    streakNum.textContent = streak;
    streakEl.dataset.level = streak === 0 ? 0 : streak < 3 ? 1 : streak < 5 ? 2 : 3;
    streakEl.setAttribute('aria-label', `Streak ${streak}`);
    if (anim) {
      streakEl.removeAttribute('data-anim');
      void streakEl.offsetWidth;
      streakEl.dataset.anim = anim;
    }
  }

  /* ---------- the quote ---------- */
  // mode: 'plain' | 'hint' (key words in yellow) | 'ok' (key words in green)
  function renderQuote(mode) {
    const q = current();
    const lines = q.text.split('\n');
    quoteText.textContent = '';
    lines.forEach((line, li) => {
      const el = document.createElement('span');
      el.className = 'ln';
      let txt = line;
      if (li === 0) txt = `“${txt}`;
      if (li === lines.length - 1) txt = `${txt}”`;
      const i = mode === 'plain' ? -1 : txt.indexOf(q.cue);
      if (i < 0) {
        el.textContent = txt;
      } else {
        el.append(txt.slice(0, i));
        const m = document.createElement('mark');
        m.textContent = q.cue;
        if (mode === 'ok') m.className = 'ok';
        el.append(m, txt.slice(i + q.cue.length));
      }
      quoteText.appendChild(el);
    });
    quoteSrc.textContent = `— ${q.source}`;
    // Long quotes: one step smaller so they stay on the page.
    quoteText.classList.remove('small');
    if (quote.offsetHeight > 640) quoteText.classList.add('small');
  }

  function animQuote(name) {
    quote.removeAttribute('data-anim');
    void quote.offsetWidth;
    quote.dataset.anim = name;
  }

  function resetChoices() {
    buttons.forEach((b) => {
      b.disabled = false;
      b.classList.remove('wrong', 'right', 'dim');
    });
  }

  function loadQuote() {
    locked = false;
    wrongCount = 0;
    clearTimeout(nextTimer);
    renderQuote('plain');
    animQuote('in');
    resetChoices();
    feedback.hidden = true;
    retryBtn.hidden = true;
    nextBtn.hidden = true;
    cheer.classList.remove('show');
    stopLottie('cheer');
    barFill.style.width = `${(qIdx / PER_SET) * 100}%`;
    scheduleHint();
  }

  /* ---------- answering ---------- */
  function choose(sense) {
    if (locked || screen !== 'play') return;
    const q = current();
    const btn = buttons.find((b) => b.dataset.sense === sense);
    if (!btn || btn.disabled) return;
    hideHint();
    firstEver = false;

    if (sense === q.sense) {
      locked = true;
      btn.classList.add('right');
      buttons.forEach((b) => {
        if (b !== btn) {
          if (!b.classList.contains('wrong')) b.classList.add('dim');
          b.disabled = true;
        }
      });
      btn.disabled = true;
      renderQuote('ok');

      const first = wrongCount === 0;
      let word;
      if (first) {
        streak++;
        firstTry++;
        totalFirstTry++;
        bestStreak = Math.max(bestStreak, streak);
        updateStreak('bump');
        word = pick(CHEERS[Math.min(streak, 7)]);
        if (streak >= 5) rain(40);
      } else {
        word = pick(RECOVER);
      }
      showCheer(word);
      const r = quote.getBoundingClientRect();
      const s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s')) || 1;
      const o = outer.getBoundingClientRect();
      burst((r.left - o.left + r.width / 2) / s, (r.top - o.top + r.height / 2) / s, first ? 14 + Math.min(streak, 7) * 4 : 10);

      feedback.className = 'feedback right';
      feedback.hidden = false;
      fbHead.textContent = `${first ? 'Yes' : 'That’s it'} — ${SENSES[sense].label}`;
      fbMsg.textContent = q.why;
      retryBtn.hidden = true;
      nextBtn.textContent = qIdx === PER_SET - 1 ? 'Finish set' : 'Next';
      barFill.style.width = `${((qIdx + 1) / PER_SET) * 100}%`;
      // Next appears once the cheer has popped (it sits in the same place).
      nextTimer = setTimeout(() => {
        nextBtn.hidden = false;
        nextBtn.classList.remove('fade-in');
        void nextBtn.offsetWidth;
        nextBtn.classList.add('fade-in', 'pulse');
        nextBtn.focus({ preventScroll: true });
      }, reduce ? 0 : 1100);
    } else {
      wrongCount++;
      btn.classList.add('wrong');
      btn.disabled = true;
      streak = 0;
      updateStreak('lose');
      renderQuote('hint');
      animQuote('shake');
      feedback.className = 'feedback wrong';
      feedback.hidden = false;
      // Re-run the panel's entrance so a second wrong answer is noticed.
      feedback.style.animation = 'none';
      void feedback.offsetWidth;
      feedback.style.animation = '';
      fbHead.textContent = wrongCount === 1 ? 'Not quite' : 'Still not it';
      fbMsg.textContent = wrongCount === 1
        ? 'Look at the highlighted word. What would you use to notice it — your eyes, ears, or skin? Pick again, or tap Try again to start this line afresh.'
        : 'Only one sense is left — check the highlighted word once more, or tap Try again to start afresh.';
      nextBtn.hidden = true;
      retryBtn.hidden = false;
    }
  }

  function showCheer(word) {
    cheer.classList.remove('show');
    void cheer.offsetWidth;
    $('#cheerWord').textContent = word;
    cheer.classList.add('show');
    playLottie('cheer', 'correct', $('#cheerFx'));
  }

  buttons.forEach((b) => b.addEventListener('click', () => choose(b.dataset.sense)));

  retryBtn.addEventListener('click', () => {
    locked = false;
    resetChoices();
    renderQuote('plain');
    feedback.hidden = true;
    retryBtn.hidden = true;
    buttons[0].focus({ preventScroll: true });
  });

  nextBtn.addEventListener('click', () => {
    nextBtn.classList.remove('pulse');
    qIdx++;
    if (qIdx >= PER_SET) finishSet();
    else loadQuote();
  });

  /* ---------- sets ---------- */
  function startSet() {
    order = shuffle([...Array(PER_SET).keys()]);
    qIdx = 0;
    firstTry = 0;
    show('play');
    loadQuote();
  }

  function letters(el, text) {
    el.textContent = '';
    el.setAttribute('aria-label', text);
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? ' ' : ch;
      s.style.animationDelay = `${i * 45}ms`;
      el.appendChild(s);
    });
  }

  function finishSet() {
    hideHint();
    clearTimeout(nextTimer);
    stopLottie('cheer');
    barFill.style.width = '100%';
    const last = setIdx === SETS.length - 1;
    if (last) {
      show('final');
      letters($('#finalTitle'), 'All four sets done!');
      $('#finalSub').innerHTML = `<b>${totalFirstTry}</b> of <b>${SETS.length * PER_SET}</b> right on the first try`;
      $('#finalNote').textContent = `Best streak: ${bestStreak}${bestStreak >= 10 ? ' — incredible!' : ''}`;
      playLottie('final', 'trophy', $('#finalFx'));
      playLottie('finalStars', 'stars', $('#finalStars'));
      rain(140);
      setTimeout(() => rain(100), 900);
      $('#againBtn').classList.add('pulse');
      $('#finalTitle').focus({ preventScroll: true });
    } else {
      show('done');
      letters($('#doneTitle'), `Set ${setIdx + 1} complete!`);
      $('#doneSub').innerHTML = `<b>${firstTry}</b> of <b>${PER_SET}</b> right on the first try`;
      const perfect = firstTry === PER_SET;
      $('#doneNote').textContent = perfect ? 'A perfect set — sharp senses!' : 'Keep that streak going.';
      playLottie('done', 'popper', $('#doneFx'));
      if (perfect) playLottie('doneStars', 'stars', $('#doneStars'));
      else stopLottie('doneStars');
      rain(80);
      setTimeout(() => rain(40), 900);
      $('#doneBtn').classList.add('pulse');
      $('#doneTitle').focus({ preventScroll: true });
    }
  }

  $('#doneBtn').addEventListener('click', () => {
    stopLottie('done');
    stopLottie('doneStars');
    setIdx++;
    startSet();
  });

  $('#againBtn').addEventListener('click', () => {
    stopLottie('final');
    stopLottie('finalStars');
    setIdx = 0;
    streak = 0;
    bestStreak = 0;
    totalFirstTry = 0;
    updateStreak();
    startSet();
  });

  /* ---------- welcome: open the book ---------- */
  const openBtn = $('#openBtn');
  openBtn.classList.add('pulse');
  openBtn.addEventListener('click', () => {
    if (reduce) { startSet(); buttons[0].focus({ preventScroll: true }); return; }
    const intro = $('#screen-intro');
    show('intro');
    intro.classList.remove('run');
    void intro.offsetWidth;
    intro.classList.add('run');
    setTimeout(() => {
      intro.classList.remove('run');
      startSet();
      rain(50);
      buttons[0].focus({ preventScroll: true });
    }, 2150);
  });

  /* ---------- keyboard: 1 / 2 / 3 choose Visual / Auditory / Tactile ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if ($('#tour').classList.contains('is-open')) return;
    const map = { 1: 'visual', 2: 'auditory', 3: 'tactile' };
    if (map[e.key]) choose(map[e.key]);
  });

  // For the Help tour.
  window.SENSE_SORTER = { screen: () => screen, answered: () => locked, wrong: () => wrongCount };

  updateStreak();
}());

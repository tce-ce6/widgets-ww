/* Interaction logic for wg279 Homophone Pairs. */
(function () {
  'use strict';

  const DATA = window.WIDGET_DATA;
  const ANIM = window.ANIM_DATA || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stage = $('#stage');
  const topBar = $('#topBar');
  const roundBadge = $('#roundBadge');
  const stepTabs = $$('.step-tab');
  const helpBtn = $('#helpBtn');

  const screens = {
    intro: $('#screen-intro'),
    match: $('#screen-match'),
    sentences: $('#screen-sentences'),
    results: $('#screen-results')
  };

  let roundIndex = 0;
  let trophyAnim = null;

  /* ---------- helpers ---------- */
  const shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  };

  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
  const cloneJson = (obj) => JSON.parse(JSON.stringify(obj));

  const fitStage = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s = Math.min(vw / 1920, vh / 1080);
    stage.style.transform = `translate(${(vw - 1920 * s) / 2}px, ${(vh - 1080 * s) / 2}px) scale(${s})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  const partnerOf = (round, word) => {
    const pair = round.pairs.find((p) => p[0] === word || p[1] === word);
    return pair[0] === word ? pair[1] : pair[0];
  };

  const announce = (el, text) => {
    if (!el) return;
    el.textContent = '';
    setTimeout(() => { el.textContent = text; }, 20);
  };

  /* ---------- Lottie animations ---------- */
  const playStarsBurst = (cardEl) => {
    if (reduceMotion || !window.lottie || !ANIM.stars) return;
    const host = document.createElement('div');
    host.className = 'card-lottie';
    host.setAttribute('aria-hidden', 'true');
    cardEl.appendChild(host);
    const anim = window.lottie.loadAnimation({
      container: host,
      renderer: 'svg',
      loop: false,
      autoplay: true,
      animationData: cloneJson(ANIM.stars)
    });
    const cleanup = () => {
      anim.destroy();
      host.remove();
    };
    anim.addEventListener('complete', cleanup);
    setTimeout(() => {
      if (host.parentNode) cleanup();
    }, 3500);
  };

  const mountTrophy = () => {
    const container = $('#trophyAnim');
    if (trophyAnim) {
      trophyAnim.destroy();
      trophyAnim = null;
    }
    container.innerHTML = '';
    if (!window.lottie || !ANIM.trophy) return;
    trophyAnim = window.lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: !reduceMotion,
      autoplay: !reduceMotion,
      animationData: cloneJson(ANIM.trophy)
    });
    if (reduceMotion) {
      // Show a crisp full frame of the trophy SVG when reduced motion is active
      trophyAnim.goToAndStop(Math.floor((ANIM.trophy.op || 70) * 0.65), true);
    }
  };

  const destroyTrophy = () => {
    if (trophyAnim) {
      trophyAnim.destroy();
      trophyAnim = null;
    }
    $('#trophyAnim').innerHTML = '';
  };

  /* ---------- screen management ---------- */
  const showScreen = (name) => {
    Object.entries(screens).forEach(([key, el]) => {
      const active = key === name;
      el.hidden = !active;
      el.classList.toggle('is-active', active);
    });
    stage.dataset.screen = name;

    const isPlay = name === 'match' || name === 'sentences';
    topBar.hidden = !isPlay;
    helpBtn.hidden = name === 'intro';

    if (isPlay) {
      roundBadge.textContent = fill(DATA.labels.round, { n: roundIndex + 1, all: DATA.rounds.length });
      stepTabs.forEach((tab) => {
        const s = tab.dataset.step;
        const active = s === name;
        const done = name === 'sentences' && s === 'match';
        tab.classList.toggle('is-active', active);
        tab.classList.toggle('is-done', done);
        if (active) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      });
    }

    if (name === 'results') mountTrophy();
    else destroyTrophy();
  };

  /* ---------- card builder ---------- */
  const createCard = (word, className, isMatch) => {
    const info = DATA.words[word];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.dataset.word = word;
    btn.setAttribute('aria-label', isMatch ? 'Unrevealed picture card. Tap to reveal word.' : word);
    btn.innerHTML =
      `<span class="card-art"><img src="./${info.img}" alt=""></span>` +
      (isMatch ? `<span class="card-tap">${DATA.match.tapMe}</span>` : '') +
      `<span class="card-word">${word}</span>` +
      `<span class="card-meaning">${info.meaning}</span>`;
    return btn;
  };

  /* ---------- intro screen ---------- */
  const initIntro = () => {
    $('#introHeading').textContent = DATA.intro.heading;
    $('#introItext').textContent = DATA.intro.itext;
    $('#startBtn').textContent = DATA.intro.start;
    $('#matchItext').textContent = DATA.match.itext;
    $('#matchNextBtn').textContent = DATA.match.nextBtn;
    $('#resultsHeading').textContent = DATA.results.heading;
    $('#resultsSubtitle').textContent = DATA.results.subtitle;
    $('#playAgainBtn').textContent = DATA.results.playAgain;
    stepTabs.forEach((tab) => {
      tab.textContent = tab.dataset.step === 'match' ? DATA.labels.matchTab : DATA.labels.sentencesTab;
    });

    const pairWrap = $('#examplePair');
    pairWrap.innerHTML = '';
    DATA.intro.example.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'example-card';
      card.innerHTML =
        `<span class="card-art"><img src="./${item.img}" alt="${item.word}"></span>` +
        `<span class="card-word">${item.word}</span>` +
        `<span class="example-pill">${item.meaning}</span>`;
      pairWrap.appendChild(card);
      if (idx === 0) {
        const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        arrow.setAttribute('viewBox', '0 0 68 28');
        arrow.setAttribute('class', 'pair-arrow');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.innerHTML = '<path d="M4 14h60M14 5L4 14l10 9M54 5l10 9-10 9" fill="none" stroke="#cccccc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
        pairWrap.appendChild(arrow);
      }
    });

    $('#startBtn').addEventListener('click', () => {
      roundIndex = 0;
      startMatch();
    });
  };

  /* ---------- match step ---------- */
  const startMatch = () => {
    showScreen('match');
    const round = DATA.rounds[roundIndex];
    const grid = $('#matchGrid');
    const nextBtn = $('#matchNextBtn');
    const live = $('#matchLive');
    grid.innerHTML = '';
    nextBtn.hidden = true;

    let first = null;
    let found = 0;
    let busy = false;

    const words = shuffle(round.pairs.flat());
    words.forEach((word) => {
      const card = createCard(word, 'hcard', true);
      card.addEventListener('click', () => {
        if (busy || card.classList.contains('is-done')) return;
        if (!card.classList.contains('is-rev')) {
          card.classList.add('is-rev');
          card.setAttribute('aria-label', word);
          return;
        }
        if (first === card) {
          card.classList.remove('is-sel');
          card.setAttribute('aria-pressed', 'false');
          first = null;
          return;
        }
        if (!first) {
          first = card;
          card.classList.add('is-sel');
          card.setAttribute('aria-pressed', 'true');
          return;
        }

        const other = first;
        if (partnerOf(round, other.dataset.word) === card.dataset.word) {
          found += 1;
          const badgeChar = DATA.match.badges[found];
          [other, card].forEach((el) => {
            el.classList.remove('is-sel');
            el.classList.add('is-done', `is-pair-${found}`);
            el.disabled = true;
            el.removeAttribute('aria-pressed');
            const badge = document.createElement('span');
            badge.className = 'card-badge';
            badge.setAttribute('aria-hidden', 'true');
            badge.textContent = badgeChar;
            el.appendChild(badge);
            el.setAttribute('aria-label', `${el.dataset.word}: ${DATA.words[el.dataset.word].meaning}. Matched.`);
            playStarsBurst(el);
          });
          first = null;
          if (found < round.pairs.length) {
            announce(live, fill(DATA.labels.matched, { n: found, all: round.pairs.length }));
          } else {
            announce(live, DATA.labels.allMatched);
            nextBtn.hidden = false;
            nextBtn.focus({ preventScroll: true });
          }
        } else {
          busy = true;
          [other, card].forEach((el) => {
            el.classList.remove('is-sel');
            el.classList.add('is-wrong');
            el.setAttribute('aria-pressed', 'false');
          });
          announce(live, DATA.labels.wrongPair);
          setTimeout(() => {
            [other, card].forEach((el) => el.classList.remove('is-wrong'));
            busy = false;
          }, 550);
          first = null;
        }
      });
      grid.appendChild(card);
    });

    nextBtn.onclick = () => startSentences();
    announce(live, fill(DATA.labels.matched, { n: 0, all: round.pairs.length }));
  };

  /* ---------- sentences step ---------- */
  const startSentences = () => {
    showScreen('sentences');
    const round = DATA.rounds[roundIndex];
    const items = shuffle(round.choose);
    const dotsWrap = $('#sentenceDots');
    const textEl = $('#sentenceText');
    const optsWrap = $('#sentenceOpts');
    const nextBtn = $('#sentenceNextBtn');
    const live = $('#sentenceLive');
    let idx = 0;

    const renderItem = () => {
      const [sentence, answer] = items[idx];
      const partner = partnerOf(round, answer);
      nextBtn.hidden = true;

      dotsWrap.innerHTML = items
        .map((_, k) => {
          const cls = k < idx ? 'is-done' : k === idx ? 'is-current' : '';
          return `<span class="sentence-dot ${cls}"></span>`;
        })
        .join('');

      const parts = sentence.split('___');
      textEl.innerHTML = '';
      textEl.append(document.createTextNode(parts[0]));
      const gap = document.createElement('span');
      gap.className = 'gap';
      gap.innerHTML = '&nbsp;';
      textEl.append(gap);
      textEl.append(document.createTextNode(parts[1] || ''));

      optsWrap.innerHTML = '';
      const choices = shuffle([answer, partner]);
      choices.forEach((word) => {
        const card = createCard(word, 'opt-card', false);
        card.addEventListener('click', () => {
          if (card.disabled) return;
          if (word === answer) {
            card.classList.add('is-correct');
            $$('.opt-card', optsWrap).forEach((el) => { el.disabled = true; });
            gap.textContent = sentence.startsWith('___') ? cap(answer) : answer;
            gap.classList.add('is-filled');
            playStarsBurst(card);

            if (idx < items.length - 1) {
              nextBtn.textContent = DATA.sentences.nextSentence;
              nextBtn.onclick = () => { idx += 1; renderItem(); };
              announce(live, DATA.labels.correctChoice);
            } else if (roundIndex < DATA.rounds.length - 1) {
              nextBtn.textContent = DATA.sentences.nextRound;
              nextBtn.onclick = () => { roundIndex += 1; startMatch(); };
              announce(live, fill(DATA.labels.roundComplete, { n: roundIndex + 1 }));
            } else {
              nextBtn.textContent = DATA.sentences.finish;
              nextBtn.onclick = () => showResults();
              announce(live, DATA.labels.lastSentence);
            }
            nextBtn.hidden = false;
            nextBtn.focus({ preventScroll: true });
          } else {
            card.classList.add('is-wrong');
            card.disabled = true;
            const badge = document.createElement('span');
            badge.className = 'card-badge';
            badge.setAttribute('aria-hidden', 'true');
            badge.textContent = '✕';
            card.appendChild(badge);
            card.setAttribute('aria-label', `${word}: ${DATA.words[word].meaning}. Wrong answer.`);
            announce(live, DATA.labels.wrongChoice);
          }
        });
        optsWrap.appendChild(card);
      });
    };

    renderItem();
  };

  /* ---------- results screen ---------- */
  const buildRecap = () => {
    const grid = $('#recapGrid');
    grid.innerHTML = '';
    const allPairs = DATA.rounds.flatMap((r) => r.pairs);
    allPairs.forEach(([w1, w2], i) => {
      const col = Math.floor(i / 6) + 1;
      const pill = document.createElement('div');
      pill.className = `recap-pill is-col-${col}`;
      pill.innerHTML =
        `<span class="recap-thumb"><img src="./${DATA.words[w1].img}" alt=""></span>` +
        `<span class="recap-word">${w1}</span>` +
        `<span class="recap-dash" aria-hidden="true">-</span>` +
        `<span class="recap-thumb"><img src="./${DATA.words[w2].img}" alt=""></span>` +
        `<span class="recap-word">${w2}</span>`;
      grid.appendChild(pill);
    });
  };

  const showResults = () => {
    buildRecap();
    showScreen('results');
    $('#playAgainBtn').focus({ preventScroll: true });
  };

  $('#playAgainBtn').addEventListener('click', () => {
    roundIndex = 0;
    startMatch();
  });

  /* ---------- start ---------- */
  initIntro();
  showScreen('intro');
}());

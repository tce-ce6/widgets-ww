'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const REPORTS = DATA.reports;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const helpBtn = $('#helpBtn');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canSpeak = 'speechSynthesis' in window;

  const STARS_PER_CLAIM = 2;                    // first try 2, second try 1
  const IMG = 'assets/images';

  /* ==========================================================================
     STAGE
     ========================================================================== */

  const fitStage = () => {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  /* ==========================================================================
     STATE
     ========================================================================== */

  // stars[report][claim]: 0, 1 or 2
  const game = { report: 0, claim: 0, attempt: 1, answer: null, line: null, stars: [] };

  const report = () => REPORTS[game.report];
  const claim = () => report().claims[game.claim];
  const isLastClaim = () => game.claim === report().claims.length - 1;
  const isLastReport = () => game.report === REPORTS.length - 1;
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const maxStars = (item) => item.claims.length * STARS_PER_CLAIM;
  const answerLabel = (value) => (value ? DATA.play.yes : DATA.play.no);
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

  /* ==========================================================================
     SHARED PARTS
     ========================================================================== */

  const announce = (text) => { $('#announcer').textContent = text; };
  const focus = (element) => { if (element) element.focus({ preventScroll: true }); };
  const starsHtml = (count, max, from = 0) => Array.from({ length: max }, (_, i) =>
    `<img style="--i:${from + i}" src="${IMG}/${i < count ? 'star-filled' : 'star-empty'}.svg" alt="">`).join('');

  let animation = null;
  const stopConfetti = () => {
    if (animation) { animation.destroy(); animation = null; }
    $$('.confetti').forEach((element) => element.remove());
  };
  const playConfetti = (name) => {
    if (reduceMotion || !window.lottie) return;
    stopConfetti();
    const container = document.createElement('div');
    container.className = `confetti confetti--${name}`;
    container.setAttribute('aria-hidden', 'true');
    $('.screen.is-active').appendChild(container);
    animation = window.lottie.loadAnimation({
      container, renderer: 'svg', loop: false, autoplay: true, animationData: window.LOTTIE_DATA[name]
    });
    animation.addEventListener('complete', stopConfetti);
  };

  let shownAt = -Infinity;
  const showScreen = (name) => {
    shownAt = performance.now();
    stopSpeaking();
    stopConfetti();
    $$('.screen').forEach((screen) => {
      const on = screen.dataset.screen === name;
      screen.classList.toggle('is-active', on);
      if (!on) screen.innerHTML = '';
    });
    helpBtn.hidden = name === 'intro';          // no Help on the home screen
    $('#claims').hidden = name !== 'case';
    announce('');
    return $(`#screen-${name}`);
  };

  const renderClaims = (finished) => {
    const { claims } = report();
    $('#claims').setAttribute('aria-label', `${DATA.play.claim} ${game.claim + 1} of ${claims.length}`);
    $('#claims').innerHTML = `${DATA.play.claim} ${claims.map((_, i) => {
      const done = i < game.claim || (finished && i === game.claim);
      return `<i class="${done ? 'is-done' : ''} ${i === game.claim ? 'is-current' : ''}">${i + 1}</i>`;
    }).join('')}`;
  };

  const caseNumber = () => `${DATA.play.caseFile} ${String(game.report + 1).padStart(3, '0')}`;

  /* ==========================================================================
     READ ALOUD (uses the device's own voice; hidden where there is none)
     ========================================================================== */

  const setReading = (on) => {
    const button = $('#readBtn');
    if (!button) return;
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? DATA.play.stopReading : DATA.play.readAloud);
  };

  let speech = null;
  function stopSpeaking() {
    if (!speech) return;
    speech = null;
    window.speechSynthesis.cancel();
    setReading(false);
  }

  const toggleSpeaking = () => {
    if (speech) { stopSpeaking(); return; }
    const result = $('#result');
    const text = result
      ? $$('h3, .result-text, .hint', result).map((element) => element.textContent.trim()).join(' ')
      : [report().title, ...report().lines, DATA.play.claim, claim().text].join('. ').replace(/([.”])\. /g, '$1 ');
    const current = new SpeechSynthesisUtterance(text);
    current.lang = 'en-IN';
    current.rate = 0.95;
    current.onend = () => { if (speech === current) { speech = null; setReading(false); } };
    current.onerror = current.onend;
    speech = current;
    setReading(true);
    window.speechSynthesis.speak(current);
  };
  window.addEventListener('pagehide', stopSpeaking);

  /* ==========================================================================
     LAUNCH
     ========================================================================== */

  const renderIntro = () => {
    Object.assign(game, { report: 0, claim: 0, stars: REPORTS.map(() => []) });
    showScreen('intro').innerHTML = `
      <img class="folder folder--start" src="${IMG}/folder-start.svg" alt="">
      <p class="case-tab">${caseNumber()}</p>
      <h3 class="intro-title">${report().title}</h3>
      <p class="intro-text">${DATA.intro.itext}</p>
      <span class="sample sample--yes" aria-hidden="true">${DATA.play.yes}</span>
      <span class="sample sample--no" aria-hidden="true">${DATA.play.no}</span>
      <button class="btn btn--orange" id="startBtn" type="button">${DATA.intro.start}</button>`;
    $('#startBtn').addEventListener('click', startClaim);
  };

  /* ==========================================================================
     CHECKING A CLAIM
     ========================================================================== */

  function startClaim() {
    game.attempt = 1;
    renderClaim();
  }

  function renderClaim() {
    const { play } = DATA;
    const { title, level, lines, claims } = report();
    const { text } = claim();
    game.answer = null;
    game.line = null;

    const panel = showScreen('case');
    renderClaims(false);
    panel.innerHTML = `
      <img class="report-panel" src="${IMG}/report-panel.svg" alt="">
      <p class="tab-label">${caseNumber()}</p>
      <h3 class="report-title">${play.report}: ${title}</h3>
      ${canSpeak ? `<button class="read-btn" id="readBtn" type="button" aria-pressed="false" aria-label="${play.readAloud}"><img src="${IMG}/audio-icon.svg" alt=""></button>` : ''}
      <ol class="lines" id="lines">
        ${lines.map((line, i) => `<li><button class="line" type="button" data-line="${i + 1}" aria-pressed="false" disabled><b>${i + 1}</b><span>${line}</span></button></li>`).join('')}
      </ol>
      <img class="page" id="page" src="${IMG}/page-normal.svg" alt="">
      <p class="claim-count">${play.claim} ${game.claim + 1} of ${claims.length}</p>
      <p class="level">${level}</p>
      <p class="claim-text ${text.length > 42 ? 'is-long' : ''}" id="claimText"><span>${text}</span></p>
      <button class="answer answer--yes" type="button" data-answer="true" aria-pressed="false">${play.yes}</button>
      <button class="answer answer--no" type="button" data-answer="false" aria-pressed="false">${play.no}</button>
      <div id="next"></div>`;

    $$('.answer', panel).forEach((button) => button.addEventListener('click', () => chooseAnswer(button)));
    $$('.line', panel).forEach((button) => button.addEventListener('click', () => chooseLine(button)));
    if (canSpeak) $('#readBtn').addEventListener('click', toggleSpeaking);
    announce(`${play.claim} ${game.claim + 1} of ${claims.length}. ${text}`);
    focus($('.answer', panel));
  }

  const press = (buttons, button) => buttons.forEach((item) => {
    item.setAttribute('aria-pressed', String(item === button));
    item.classList.toggle('is-new', item === button);
  });

  function chooseAnswer(button) {
    const first = game.answer === null;
    game.answer = button.dataset.answer === 'true';
    press($$('.answer'), button);
    if (!first) return;
    $('#page').src = `${IMG}/page-extended.svg`;
    $('#lines').classList.add('is-open');
    $$('.line').forEach((line) => { line.disabled = false; });
    $('#next').innerHTML = `
      <p class="proof">${DATA.play.proof}</p>
      <button class="btn btn--small btn--pink" id="checkBtn" type="button" disabled>${DATA.play.check}</button>`;
    $('#checkBtn').addEventListener('click', check);
    announce(DATA.play.proof);
  }

  function chooseLine(button) {
    const line = Number(button.dataset.line);
    const off = game.line === line;             // tapping the same line clears it
    game.line = off ? null : line;
    press($$('.line'), off ? null : button);
    $('#checkBtn').disabled = off;
  }

  const markHtml = (ok, label) => `
    <span class="mark ${ok ? '' : 'mark--no'}">
      <svg viewBox="0 0 28 24" aria-hidden="true"><path d="${ok ? 'M2 13l8 8L26 3' : 'M4 2l20 20M24 2L4 22'}"/></svg>${label}<span class="sr-only">: ${ok ? 'right' : 'wrong'}</span>
    </span>`;

  function check() {
    const { result } = DATA;
    const { answer, proof, hint, why } = claim();
    const answerOk = game.answer === answer;
    const proofOk = proof.includes(game.line);
    const solved = answerOk && proofOk;
    const finished = solved || game.attempt === 2;
    const stars = solved ? STARS_PER_CLAIM + 1 - game.attempt : 0;

    let { title, text } = result.wrongBoth;
    if (solved) {
      ({ title } = result.correct);
      text = why;
    } else if (finished) {
      ({ title } = result.reveal);
      text = `${fill(result.reveal.text, { answer: answerLabel(answer) })} ${why}`;
    } else if (answerOk) {
      ({ title, text } = result.wrongProof);
    } else if (proofOk) {
      ({ title, text } = result.wrongAnswer);
    }

    stopSpeaking();
    $$('.answer, .line').forEach((button) => { button.disabled = true; button.classList.remove('is-new'); });
    $('#lines').classList.remove('is-open');
    $('#page').src = `${IMG}/page-normal.svg`;

    if (finished) {
      game.stars[game.report][game.claim] = stars;
      renderClaims(true);
      if (!solved) {
        $(`.answer[data-answer="${answer}"]`).classList.add('is-right');
        if (!answerOk) $(`.answer[data-answer="${!answer}"]`).classList.add('is-missed');
        proof.forEach((line) => $(`.line[data-line="${line}"]`).classList.add('is-proof'));
      }
    }

    const next = !finished ? result.retry : isLastClaim() ? result.closeCase : result.nextClaim;
    $('#next').innerHTML = `
      <div class="result ${finished ? 'is-final' : ''} ${solved ? 'is-good' : ''}" id="result">
        <h3>${title}</h3>
        ${finished ? `<div class="earned" id="earned" role="img" aria-label="${stars} of ${STARS_PER_CLAIM} stars">${starsHtml(stars, STARS_PER_CLAIM)}</div>` : ''}
        <div class="marks">${markHtml(answerOk, result.yourAnswer)}${markHtml(proofOk, result.yourProof)}</div>
        <p class="result-text">${text}</p>
        ${finished ? '' : `<p class="hint" id="hint"><img src="${IMG}/hint-bulb.svg" alt=""><span><b>${result.hint}</b> ${hint}</span></p>`}
        <button class="btn btn--small ${finished ? 'btn--blue' : 'btn--purple'}" id="nextBtn" type="button">${next}</button>
      </div>`;
    $('#nextBtn').addEventListener('click', finished ? moveOn : retry);
    announce(`${title} ${text}${finished ? ` ${stars} of ${STARS_PER_CLAIM} stars.` : ` ${result.hint} ${hint}`}`);
    if (solved) playConfetti('burst');
    focus($('#nextBtn'));
  }

  function retry() {
    game.attempt = 2;
    renderClaim();
  }

  function moveOn() {
    if (!isLastClaim()) {
      game.claim += 1;
      startClaim();
    } else if (!isLastReport()) {
      renderClosed();
    } else {
      renderEnd();
    }
  }

  /* ==========================================================================
     CASE CLOSED (after reports 1 to 3)
     ========================================================================== */

  function renderClosed() {
    const { summary } = DATA;
    const stars = game.stars[game.report];
    const total = fill(summary.stars, { n: sum(stars), max: maxStars(report()) });
    const firstTry = fill(summary.firstTry, { n: stars.filter((n) => n === STARS_PER_CLAIM).length, max: stars.length });
    showScreen('closed').innerHTML = `
      <img class="folder folder--closed" src="${IMG}/folder-closed.svg" alt="">
      <p class="case-tab">${caseNumber()}</p>
      <h3 class="stamp stamp--closed">${summary.stamp}</h3>
      <div class="closed">
        <div class="stars" id="stars" aria-hidden="true">${stars.map((n, i) => starsHtml(n, STARS_PER_CLAIM, i * STARS_PER_CLAIM)).join('')}</div>
        <p class="big">${total}</p>
        <p class="small">${firstTry}</p>
        <button class="btn btn--orange" id="nextBtn" type="button">${summary.next}</button>
      </div>`;
    $('#nextBtn').addEventListener('click', () => {
      game.report += 1;
      game.claim = 0;
      startClaim();
    });
    announce(`${summary.stamp}. ${total}. ${firstTry}.`);
    playConfetti('fall');
    focus($('#nextBtn'));
  }

  /* ==========================================================================
     ALL CASES CLOSED
     ========================================================================== */

  function renderEnd() {
    const { end, summary } = DATA;
    const earned = sum(game.stars.map(sum));
    const max = sum(REPORTS.map(maxStars));
    const total = fill(summary.stars, { n: earned, max });
    const rank = end.ranks.find(({ min }) => earned / max >= min).name;
    showScreen('end').innerHTML = `
      <img class="folder folder--end" src="${IMG}/folder-end.svg" alt="">
      <h3 class="stamp stamp--end">${end.stamp}</h3>
      <div class="total" id="total">
        <img src="${IMG}/star-filled.svg" alt="">
        <p class="big">${total}</p>
        <p class="rank">${end.rank} <b>${rank}</b></p>
      </div>
      <ul class="rows">
        ${REPORTS.map((item, i) => `<li class="row"><b>${end.caseLabel} ${i + 1}:</b>${item.title}<span><img src="${IMG}/star-filled.svg" alt="Stars:">${sum(game.stars[i])} of ${maxStars(item)}</span></li>`).join('')}
      </ul>
      <button class="btn btn--green" id="againBtn" type="button">${end.again}</button>`;
    $('#againBtn').addEventListener('click', () => {
      renderIntro();
      focus($('#startBtn'));
    });
    announce(`${end.stamp}. ${total}. ${end.rank} ${rank}.`);
    playConfetti('fall');
    focus($('#againBtn'));
  }

  /* A double tap must not reach the screen that has just appeared: the new
     buttons can sit exactly where the last one was. Keyboard clicks have detail 0. */
  stage.addEventListener('click', (event) => {
    if (event.detail > 0 && performance.now() - shownAt < 500) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  /* Focus moves to the next control, so a held Enter key would play by itself. */
  document.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  });

  /* Load the pictures that are swapped in during play, so nothing blinks. */
  ['page-normal', 'page-extended', 'true-selected', 'false-selected', 'star-filled', 'star-empty', 'hint-bulb', 'folder-closed', 'folder-end', 'score-row']
    .forEach((name) => { new Image().src = `${IMG}/${name}.svg`; });

  renderIntro();
  shownAt = -Infinity;                          // the first tap after loading always counts
});

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { modes, feedback: SAY } = DATA;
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
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const small = (words) => words.charAt(0).toLowerCase() + words.slice(1);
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
     STATE
     ========================================================================== */

  // runs: one for each marked mode. items: the lines in the order they are played. at: the line on the screen.
  // clean: no wrong tap on this line yet. solved: this line is done. finished: the last full score, for the report.
  const MARKED = ['spot', 'dissect', 'forge'];
  const state = { mode: 'learn', runs: {}, finished: {}, tryAt: 0 };
  let shownAt = -Infinity;
  let rollTimer = 0;

  const newRun = (mode) => {
    state.runs[mode] = { items: mode === 'spot' ? DATA.spot : shuffle(DATA[mode]), at: 0, score: 0, streak: 0, clean: true, solved: false };
  };

  /** Show one of the panels: learn, game or report. step: what is on the screen, for the help tour. */
  const show = (panel, step) => {
    shownAt = performance.now();
    clearInterval(rollTimer);
    ['learn', 'game', 'report'].forEach((id) => { $(`#${id}`).hidden = id !== panel; });
    stage.dataset.step = step;
    stage.dataset.mode = state.mode;
  };

  const openMode = (mode) => {
    state.mode = mode;
    $$('#tabs button').forEach((tab) => tab.setAttribute('aria-current', String(tab.dataset.mode === mode)));
    $('#iText').textContent = modes[mode].iText;
    stopParty();
    if (mode === 'learn') {
      show('learn', 'learn');
      return;
    }
    const run = state.runs[mode];
    if (run.solved) nextItem(run);              // left after solving a line: go on with the next one
    openItem();
  };

  /* ==========================================================================
     LEARN
     ========================================================================== */

  const drawTry = () => {
    const { subject, image: imageWord, lines } = DATA.learn;
    const { subject: thing, hinge, image, line, ground } = lines[state.tryAt];
    $('#tryParts').innerHTML = `<p class="box is-subject"><small>${subject}</small>${thing}</p><b class="hinge">${hinge}</b><p class="box is-image"><small>${imageWord}</small>${image}</p>`;
    $('#tryLine').innerHTML = line;
    $('#tryGround').textContent = ground;
  };
  $('#anotherBtn').addEventListener('click', () => {
    state.tryAt = (state.tryAt + 1) % DATA.learn.lines.length;
    drawTry();
  });

  /* ==========================================================================
     SPOT, DISSECT AND FORGE: shared parts
     ========================================================================== */

  const currentRun = () => state.runs[state.mode];
  const currentItem = () => currentRun().items[currentRun().at];

  const drawScore = () => {
    const { score, items, streak } = currentRun();
    $('#score').innerHTML = `${streak > 2 ? `<span>${fill(SAY.combo, { n: streak })}</span>` : ''}${fill(DATA.report.score, { n: score, all: items.length })}`;
  };
  const setFeedback = (text, look) => {
    const box = $('#feedback');
    box.hidden = !text;
    box.className = `feedback ${look || ''}`;
    box.innerHTML = text;
  };
  const wrongTap = () => {
    Object.assign(currentRun(), { clean: false, streak: 0 });
    drawScore();
  };
  const solve = (note) => {
    const run = currentRun();
    const { first, later } = SAY[state.mode];
    run.solved = true;
    if (run.clean) {
      run.score += 1;
      run.streak += 1;
    }
    drawScore();
    setFeedback(`<strong>${run.clean ? first : later}</strong> ${note}`, 'is-right');
    const lastRoll = state.mode === 'forge' && run.at === run.items.length - 1;
    $('#nextBtn').textContent = lastRoll ? modes.forge.last : modes[state.mode].next;
    $('#nextBtn').hidden = false;
    stage.dataset.step = 'solved';
    focus($('#nextBtn'));
  };

  const nextItem = (run) => Object.assign(run, { at: run.at + 1, clean: true, solved: false });
  const openItem = (rollNow = false) => {
    const run = currentRun();
    const { mode } = state;
    if (run.at >= run.items.length) {
      if (mode === 'forge') openYourTurn();
      else openResult();
      return;
    }
    show('game', mode);
    drawScore();
    $('#gameTitle').textContent = modes[mode].title;
    $('#gameText').innerHTML = modes[mode].text;
    setFeedback('');
    $('#nextBtn').hidden = true;
    ({ spot: drawSpot, dissect: drawDissect, forge: drawForge })[mode](rollNow);
    if (!rollNow) focus($('#gameTitle'));
  };
  $('#nextBtn').addEventListener('click', () => {
    nextItem(currentRun());
    openItem(true);
  });

  /* ---------- Spot ---------- */

  const drawSpot = () => {
    $('#board').className = 'board spot-board';
    $('#board').innerHTML = currentItem().parts.map((part, i) => `<button type="button" data-part="${i}">${part}</button>`).join('');
  };
  const tapPart = (button) => {
    const { answer, note } = currentItem();
    button.disabled = true;
    if (Number(button.dataset.part) !== answer) {
      button.className = 'is-wrong';
      wrongTap();
      setFeedback(SAY.spot.wrong, 'is-wrong');
      return;
    }
    button.className = 'is-right';
    $$('#board button').forEach((part) => { part.disabled = true; });
    solve(note);
  };

  /* ---------- Dissect ---------- */

  /** The line as words to tap. Every word knows which part of the metaphor it belongs to. */
  const drawDissect = () => {
    const { subject, hinge, image } = currentItem();
    const group = (words, part) => `<span class="group" data-group="${part}">${words.split(' ').map((word) => `<button type="button" data-word="${part}">${word}</button>`).join(' ')}</span>`;
    $('#board').className = 'board dissect-board';
    $('#board').innerHTML = `<p class="sentence">${group(subject, 'subject')} ${group(hinge, 'hinge')} ${group(image, 'image')}.</p>
      <p class="legend">${DATA.legend.map((word, i) => `<span class="legend-${['subject', 'hinge', 'image'][i]}">${word}</span>`).join('')}</p>`;
    $('#board').dataset.find = 'subject';
  };
  const light = (part) => {
    const group = $(`[data-group="${part}"]`);
    group.classList.add('is-lit');
    $$('button', group).forEach((word) => { word.disabled = true; });
  };
  const tapWord = (button) => {
    const { subject, hinge, image } = currentItem();
    const { find } = $('#board').dataset;
    if (button.dataset.word !== find) {
      wrongTap();
      button.classList.remove('is-shaking');
      void button.offsetWidth;                  // start the shake again
      button.classList.add('is-shaking');
      $('#gameText').innerHTML = fill(find === 'subject' ? SAY.dissect.wrongSubject : SAY.dissect.wrongImage, { hinge });
      return;
    }
    light(find);
    if (find === 'subject') {
      $('#board').dataset.find = 'image';
      $('#gameText').innerHTML = SAY.dissect.image;
      return;
    }
    light('hinge');
    $('#gameText').innerHTML = modes.dissect.text;
    // "My heart" and "Her words" become "my heart" and "her words" inside the note
    solve(fill(SAY.dissect.note, { subject: small(subject), image }));
  };

  /* ---------- Forge ---------- */

  const drawForge = (rollNow) => {
    $('#board').className = 'board forge-board';
    $('#board').innerHTML = `
      <div class="dice"><p class="die is-subject">?</p><b class="hinge">${DATA.forgeHinge}</b><p class="die is-image">?</p></div>
      <button class="round-btn roll-btn" type="button" data-roll><img src="assets/images/dice.svg" alt="">${DATA.roll}</button>`;
    if (rollNow) roll();
  };
  const roll = () => {
    const [subjectDie, imageDie] = $$('.die');
    const { subject, image } = currentItem();
    $('[data-roll]').remove();
    const settle = () => {
      clearInterval(rollTimer);
      $('.dice').classList.remove('is-rolling');
      subjectDie.textContent = subject;
      imageDie.textContent = image;
      drawOptions();
    };
    stage.dataset.step = 'rolling';
    if (calm.matches) {
      settle();
      return;
    }
    let turns = 0;
    $('.dice').classList.add('is-rolling');
    rollTimer = setInterval(() => {
      turns += 1;
      if (turns > 8) {
        settle();
        return;
      }
      subjectDie.textContent = pick(DATA.forge).subject;
      imageDie.textContent = pick(DATA.forge).image;
    }, 80);
  };
  const drawOptions = () => {
    const { subject, image, quality, others } = currentItem();
    $('#board').insertAdjacentHTML('beforeend', `
      <p class="sentence"><s>${subject}</s> <b>${DATA.forgeHinge}</b> <i>${image}</i>.</p>
      <p class="question">${fill(DATA.question, { subject, image })}</p>
      <div class="options">${shuffle([quality, ...others]).map((option) => `<button type="button" data-option="${option}">${option}</button>`).join('')}</div>`);
    stage.dataset.step = 'options';
    focus($('.options button'));
  };
  const tapOption = (button) => {
    const { subject, image, quality } = currentItem();
    const { option } = button.dataset;
    button.disabled = true;
    if (option !== quality) {
      button.className = 'is-wrong';
      wrongTap();
      setFeedback(fill(SAY.forge.wrong, { option, image }), 'is-wrong');
      return;
    }
    button.className = 'is-right';
    $$('.options button').forEach((other) => { other.disabled = true; });
    solve(fill(SAY.forge.note, { subject, image, quality }));
  };

  $('#board').addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    if (button.dataset.part) tapPart(button);
    else if (button.dataset.word) tapWord(button);
    else if (button.dataset.option) tapOption(button);
    else if ('roll' in button.dataset) roll();
    else if ('samples' in button.dataset) showSamples(button);
    else openFinal();
  });

  const openYourTurn = () => {
    const { title, text, stem, label, placeholder, show: showText, samplesTitle, samples, report } = DATA.yourTurn;
    const { score, items } = currentRun();
    state.finished.forge = { score, all: items.length };
    show('game', 'your-turn');
    drawScore();
    $('#gameTitle').textContent = title;
    $('#gameText').textContent = text;
    setFeedback('');
    $('#nextBtn').hidden = true;
    $('#board').className = 'board turn-board';
    $('#board').innerHTML = `
      <p class="sentence"><span>${stem}</span><input id="ownLine" type="text" maxlength="60" autocomplete="off" aria-label="${label}" placeholder="${placeholder}"></p>
      <div class="samples" id="samples" hidden><p>${samplesTitle}</p><ul>${samples.map((sample) => `<li>${sample}</li>`).join('')}</ul></div>
      <div class="turn-buttons"><button class="btn is-purple" type="button" data-samples>${showText}</button><button class="btn" type="button" data-final>${report}</button></div>`;
    focus($('#gameTitle'));
  };
  const showSamples = (button) => {
    $('#samples').hidden = false;
    button.disabled = true;
    focus($('[data-final]'));
  };

  /* ==========================================================================
     RESULTS
     ========================================================================== */

  let party = [];
  const stopParty = () => {
    party.forEach((animation) => animation.destroy());
    party = [];
    $('#party').innerHTML = '';
  };
  const startParty = (confetti) => {
    stopParty();
    const play = (name) => {
      const container = document.createElement('div');
      container.className = `${name}-art`;
      $('#party').append(container);
      const animation = window.lottie.loadAnimation({ container, renderer: 'svg', loop: false, autoplay: !calm.matches, animationData: JSON.parse(JSON.stringify(window.LOTTIE_DATA[name])) });
      if (calm.matches) animation.goToAndStop(30, true);
      party.push(animation);
    };
    play('party');
    if (confetti && !calm.matches) play('confetti');
  };

  const button = (action, text, look = '') => `<button class="btn ${look}" type="button" data-do="${action}">${text}</button>`;

  /** The end of Spot or Dissect. */
  const openResult = () => {
    const { score, items } = currentRun();
    const { title, perfect, good, again } = DATA.report;
    state.finished[state.mode] = { score, all: items.length };
    show('report', 'result');
    $('#report').className = 'panel is-result';
    $('#reportTitle').textContent = fill(title, { n: score, all: items.length });
    $('#reportText').textContent = score === items.length ? perfect : good;
    $('#reportRows').innerHTML = '';
    $('#reportButtons').innerHTML = button('onward', modes[state.mode].onward, 'is-purple') + button('again', again);
    startParty(score === items.length);
    focus($('#reportTitle'));
  };

  const rankNow = () => {
    const done = Object.values(state.finished);
    const n = done.reduce((sum, { score }) => sum + score, 0);
    const all = done.reduce((sum, run) => sum + run.all, 0);
    return { n, all, rank: DATA.report.ranks.find(({ from }) => n / all * 100 >= from).name };
  };
  /** The end of Forge: the report on all the modes. */
  const openFinal = () => {
    const { final, notPlayed, copy, restart } = DATA.report;
    show('report', 'final');
    $('#report').className = 'panel is-final';
    $('#reportTitle').innerHTML = fill(final, rankNow());
    $('#reportText').textContent = '';
    $('#reportRows').innerHTML = MARKED.map((mode) => {
      const run = state.finished[mode];
      return `<p>${modes[mode].tab}<b>${run ? `${run.score}/${run.all}` : notPlayed}</b></p>`;
    }).join('');
    $('#reportButtons').innerHTML = button('copy', copy) + button('restart', restart, 'is-purple');
    focus($('#reportTitle'));
  };

  const copyResult = (copyBtn) => {
    const { copyText, copied } = DATA.report;
    const scores = MARKED.filter((mode) => state.finished[mode]).map((mode) => `${modes[mode].tab} ${state.finished[mode].score}/${state.finished[mode].all}`);
    // a hidden text box works on a page opened from a folder too
    const box = document.createElement('textarea');
    box.value = `${fill(copyText, rankNow())}\n${scores.join(' · ')}`;
    box.className = 'sr-only';
    stage.append(box);
    box.select();
    document.execCommand('copy');
    box.remove();
    copyBtn.textContent = copied;
    focus(copyBtn);
  };
  $('#reportButtons').addEventListener('click', ({ target }) => {
    const { do: action } = target.dataset;
    if (action === 'onward') {
      openMode(modes[state.mode].onwardTo);
    } else if (action === 'again') {
      newRun(state.mode);
      openMode(state.mode);
    } else if (action === 'copy') {
      copyResult(target);
    } else if (action === 'restart') {
      MARKED.forEach(newRun);
      state.finished = {};
      openMode('learn');
      focus($('#tabs button'));
    }
  });

  /* ==========================================================================
     OPENING: the storm is …
     ========================================================================== */

  const splash = $('#splash');
  const timers = [];
  const showTitle = () => {
    if (splash.classList.contains('is-title')) return;
    timers.forEach(clearTimeout);
    splash.classList.add('is-title');
    focus($('#enterBtn'));
  };
  const enter = () => {
    if (splash.classList.contains('is-gone')) return;
    splash.classList.add('is-gone');
    document.body.classList.remove('has-splash');
    $('#main').inert = false;
    openMode('learn');
    focus($('#tabs button'));
    setTimeout(() => { splash.hidden = true; }, calm.matches ? 0 : 700);
  };
  const playSplash = () => {
    const { images } = DATA.splash;
    document.body.classList.add('has-splash');
    $('#main').inert = true;
    if (calm.matches) {
      showTitle();
      return;
    }
    images.forEach((image, i) => {
      timers.push(setTimeout(() => {
        const word = $('#splashLine i');
        word.textContent = image;
        word.classList.remove('is-new');
        void word.offsetWidth;                  // start the change again
        word.classList.add('is-new');
      }, i * 1000));
    });
    timers.push(setTimeout(showTitle, images.length * 1000 + 300));
  };
  $('#enterBtn').addEventListener('click', enter);
  $('#skipBtn').addEventListener('click', showTitle);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && document.body.classList.contains('has-splash')) showTitle(); });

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

  const { learn } = DATA;
  const words = {
    '#splashLine': `<s>${DATA.splash.subject}</s> <b>${DATA.splash.hinge}</b> <i>${DATA.splash.images[0]}</i>`,
    '#splashTitle': DATA.splash.title, '#enterBtn': DATA.splash.enter, '#skipBtn': DATA.splash.skip,
    '#tabs': Object.keys(modes).map((mode) => `<button type="button" data-mode="${mode}">${modes[mode].tab}</button>`).join(''),
    '#ideaTitle': learn.title, '#ideaText': learn.text, '#ideaNote': learn.note, '#spotBtn': learn.start,
    '#diagram': `<svg viewBox="0 0 751 240" aria-hidden="true"><path class="arc" d="M95 84C190 10 560 10 656 84" pathLength="1"/><path d="M190 168 300 196M560 168 450 196"/></svg>
      <p class="box is-subject">${learn.diagram.subject}</p><b class="hinge">${learn.diagram.hinge}</b><p class="box is-image">${learn.diagram.image}</p><p class="shared">${learn.diagram.shared}</p>`,
    '#kinds': learn.kinds.map(({ look, mark, title, example, verdict }) => `<div class="kind is-${look}"><h4><span>${mark}</span>${title}</h4><p>${example}</p><small>${verdict}</small></div>`).join(''),
    '#tryTitle': learn.tryTitle, '#tryText': learn.tryText, '#anotherBtn': learn.another
  };
  Object.keys(words).forEach((selector) => { $(selector).innerHTML = words[selector]; });
  $('#tabs').addEventListener('click', ({ target }) => { if (target.dataset.mode) openMode(target.dataset.mode); });
  $('#spotBtn').addEventListener('click', () => openMode('spot'));
  MARKED.forEach(newRun);
  drawTry();
  openMode('learn');
  playSplash();
  shownAt = -Infinity;                          // the first tap after loading always counts
});

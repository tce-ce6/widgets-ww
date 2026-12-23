'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const modalStage = $('#modal-stage');
  const tabs = $$('.tab');
  const helpBtn = $('#helpBtn');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const random = (n) => Math.floor(Math.random() * n);
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = random(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  /* ==========================================================================
     STAGE
     ========================================================================== */

  const fitStage = () => {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const x = (window.innerWidth - 1920 * scale) / 2;
    const y = (window.innerHeight - 1080 * scale) / 2;
    const transform = `translate(${x}px, ${y}px) scale(${scale})`;
    stage.style.transform = transform;
    modalStage.style.transform = transform;
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  /* ==========================================================================
     STATE
     ========================================================================== */

  const TOTALS = { spot: DATA.spot.length, dissect: DATA.dissect.length, forge: DATA.forge.rounds };
  const results = { spot: null, dissect: null, forge: null };   // last finished score of each stage
  const run = { mode: 'learn', view: 'learn', index: 0, score: 0, streak: 0, order: [], objects: [], images: [] };
  const RENDER = {};
  let exampleIndex = 0;
  let rollTimer = null;
  let animation = null;

  const panel = () => $(`#screen-${run.mode}`);

  const setView = (view) => {
    run.view = view;
    helpBtn.hidden = run.mode === 'learn';      // no Help on the home screen
    $('#itext').textContent = view === 'report' ? '' : DATA.itext[run.mode];
  };

  const stopEffects = () => {
    clearInterval(rollTimer);
    if (animation) { animation.destroy(); animation = null; }
  };

  const resetRun = () => {
    run.index = 0;
    run.score = 0;
    run.streak = 0;
    if (run.mode === 'dissect') run.order = shuffle(DATA.dissect.keys());
    if (run.mode === 'forge') {
      run.objects = shuffle(DATA.forge.objects);
      run.images = shuffle(DATA.forge.images);
    }
  };

  const switchMode = (mode, focusTab = false) => {
    stopEffects();
    run.mode = mode;
    tabs.forEach((tab) => {
      const on = tab.dataset.mode === mode;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus({ preventScroll: true });
    });
    $$('.screen').forEach((screen) => {
      screen.classList.toggle('is-active', screen.dataset.screen === mode);
      if (screen.dataset.screen !== mode) screen.innerHTML = '';
    });
    resetRun();
    RENDER[mode]();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => switchMode(tab.dataset.mode));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      switchMode(tabs[(i + step + tabs.length) % tabs.length].dataset.mode, true);
    });
  });

  /* ==========================================================================
     SHARED PARTS
     ========================================================================== */

  const scoreHtml = () => `${run.streak >= 3 ? `<span class="streak">${run.streak} in a row!</span>` : ''}<span>Score ${run.score} of ${TOTALS[run.mode]}</span>`;
  const scoreBar = () => `<div class="score" id="score" role="status">${scoreHtml()}</div>`;
  const refreshScore = () => { $('#score').innerHTML = scoreHtml(); };

  const award = (firstTry) => {
    if (firstTry) { run.score += 1; run.streak += 1; } else run.streak = 0;
    refreshScore();
  };
  const breakStreak = () => { run.streak = 0; refreshScore(); };

  const showFeedback = (ok, verdict, text) => {
    const box = $('#feedback');
    box.className = `${box.className.replace(/ is-\w+/g, '')} ${ok ? 'is-ok' : 'is-bad'}`;
    box.innerHTML = `<p><b class="verdict">${verdict}</b> ${text}</p>`;
  };
  const reveal = (selector) => {
    const button = $(selector);
    button.hidden = false;
    button.focus({ preventScroll: true });
  };
  const focusFirst = (selector) => {
    const element = $(selector, panel());
    if (element) element.focus({ preventScroll: true });
  };

  const playLottie = (name, container) => {
    if (!window.lottie || !window.LOTTIE_DATA) return;
    animation = window.lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: name === 'popper',                   // the confetti falls once
      autoplay: !reduceMotion,
      animationData: window.LOTTIE_DATA[name],
      rendererSettings: { preserveAspectRatio: name === 'confetti' ? 'xMidYMid slice' : 'xMidYMid meet' }
    });
    if (reduceMotion) animation.goToAndStop(30, true);
  };

  /* ==========================================================================
     LEARN
     ========================================================================== */

  const exampleHtml = () => {
    const item = DATA.learn.examples[exampleIndex];
    return `<div class="build">
        <div class="thing thing--s"><small>subject</small><b>${item.subject}</b></div>
        <div class="joiner">${item.bridge}</div>
        <div class="thing thing--i"><small>image</small><b>${item.image}</b></div>
      </div>
      <p class="example-line">${item.line}</p>
      <p class="example-ground">${item.ground}</p>`;
  };

  RENDER.learn = () => {
    const { headline, refTitle, refCaption } = DATA.learn;
    setView('learn');
    panel().innerHTML = `
      <div class="learn-left">
        <h3 class="learn-title">${headline}</h3>
        <div class="diagram" role="img" aria-label="The storm is like a lion. They share one quality: fierce.">
          <svg viewBox="0 0 1920 1080" aria-hidden="true">
            <path d="M264 422.5C264 422.5 261.3 319.4 538.9 319.4S825.3 422.5 825.3 422.5" stroke="#b17002"/>
            <path d="M291.5 422.5L539.5 516.5M779.5 422.5L531.5 516.5" stroke="#707070"/>
          </svg>
          <span class="node node--s">The storm</span>
          <span class="node node--i">a lion</span>
          <span class="node node--like"><em>like</em></span>
          <span class="node node--quality">fierce</span>
        </div>
        <div class="cards">
          <div class="ccard">
            <svg viewBox="0 0 140 54" aria-hidden="true"><path d="M34 44C34 44 34 3 70 3S107 44 107 44" fill="none" stroke="#b17002" stroke-width="3"/><circle class="c-s" cx="25" cy="27" r="23"/><circle class="c-i" cx="115" cy="27" r="23"/></svg>
            <h4>Simile</h4><p>as brave <span class="b">as</span> <span class="i">a lion</span></p>
          </div>
          <div class="ccard">
            <svg viewBox="0 0 140 54" aria-hidden="true"><circle class="c-s" cx="54" cy="27" r="23"/><circle class="c-i" cx="86" cy="27" r="23"/></svg>
            <h4>Metaphor</h4><p>he is <span class="i">a lion</span></p>
          </div>
          <div class="ccard ccard--no">
            <span class="mini-like"><em>like</em></span>
            <h4>Not a simile</h4><p>I’d <span class="b struck">like</span> tea</p>
          </div>
        </div>
        <button class="pill-btn start-btn" type="button" id="startBtn">Start spotting</button>
      </div>
      <div class="learn-right">
        <h3 class="learn-title">${refTitle}</h3>
        <p class="ref-caption">${refCaption}</p>
        <div id="example" aria-live="polite">${exampleHtml()}</div>
        <button class="pill-btn try-btn" type="button" id="tryBtn">Try another line</button>
      </div>
      <button class="pill-btn notes-btn" type="button" id="notesBtn">Teacher notes</button>`;
    $('#startBtn').addEventListener('click', () => switchMode('spot', true));
    $('#notesBtn').addEventListener('click', openNotes);
    $('#tryBtn').addEventListener('click', () => {
      exampleIndex = (exampleIndex + 1) % DATA.learn.examples.length;
      $('#example').innerHTML = exampleHtml();
    });
  };

  /* Teacher notes modal */
  const modal = $('#notesModal');
  $('#notesBody').innerHTML = DATA.learn.notes;

  function openNotes() {
    modal.hidden = false;
    document.body.classList.add('has-modal');
    stage.inert = true;
    $('#notesClose').focus();
  }
  function closeNotes() {
    modal.hidden = true;
    document.body.classList.remove('has-modal');
    stage.inert = false;
    $('#notesBtn').focus({ preventScroll: true });
  }
  $('#notesClose').addEventListener('click', closeNotes);
  document.addEventListener('keydown', (event) => {
    if (modal.hidden) return;
    if (event.key === 'Escape') closeNotes();
    if (event.key === 'Tab') {                  // the close button is the only control
      event.preventDefault();
      $('#notesClose').focus();
    }
  });
  $('#modal-layer').addEventListener('click', (event) => {
    if (!modal.hidden && !event.target.closest('.notes-card, .notes-label')) closeNotes();
  });

  /* ==========================================================================
     SPOT
     ========================================================================== */

  RENDER.spot = () => {
    if (run.index >= TOTALS.spot) { renderDone('See how it works', 'dissect'); return; }
    const item = DATA.spot[run.index];
    let firstTry = true;
    setView('play');
    panel().innerHTML = `${scoreBar()}
      <h3 class="heading heading--spot">Spot the simile</h3>
      <p class="prompt prompt--spot">Every line here holds a simile. Tap the part that is the simile.</p>
      <div class="chunks ${item.chunks.length > 2 ? 'chunks--three' : ''}" id="chunks">
        ${item.chunks.map((chunk) => `<button class="chunk" type="button">${chunk}</button>`).join('')}
      </div>
      <div class="feedback" id="feedback" role="status"></div>
      <button class="btn btn--next" id="nextBtn" type="button" hidden>${run.index === TOTALS.spot - 1 ? 'See score' : 'Next line'}</button>`;
    const chunks = $$('.chunk');
    chunks.forEach((button, i) => button.addEventListener('click', () => {
      if (i === item.simile) {
        button.classList.add('is-correct');
        chunks.forEach((chunk) => { chunk.disabled = true; });
        award(firstTry);
        showFeedback(true, firstTry ? 'Found it.' : 'There it is.', item.why);
        reveal('#nextBtn');
      } else {
        firstTry = false;
        button.classList.add('is-wrong');
        button.disabled = true;
        breakStreak();
        showFeedback(false, 'Not that part.', 'A simile needs <span class="b">like</span> or <span class="b">as</span> joining two unlike things — find the comparison.');
      }
    }));
    $('#nextBtn').addEventListener('click', () => {
      run.index += 1;
      RENDER.spot();
      focusFirst('.chunk');
    });
  };

  /* ==========================================================================
     DISSECT
     ========================================================================== */

  const wordHtml = (word) => {
    const [, text, end] = word.match(/^(.*?)([.,]?)$/);
    return `<span>${text}</span>${end}`;
  };

  RENDER.dissect = () => {
    if (run.index >= TOTALS.dissect) { renderDone('Build your own', 'forge'); return; }
    const item = DATA.dissect[run.order[run.index]];
    const words = item.line.split(' ');
    let phase = 'object';
    let firstTry = true;
    setView('play');
    panel().innerHTML = `${scoreBar()}
      <h3 class="heading heading--dissect">Dissect the comparison</h3>
      <p class="prompt prompt--dissect" id="prompt" role="status">A simile holds two things together. Tap the <b class="s">object</b> — the thing being described.</p>
      <div class="words" id="words">
        ${words.map((word) => `<button class="word" type="button">${wordHtml(word)}</button>`).join('')}
      </div>
      <div class="legend" id="legend"><span class="key key--s">object</span><span class="key key--b">like / as</span><span class="key key--i">image</span></div>
      <div class="feedback feedback--dissect" id="feedback" role="status"></div>
      <button class="btn btn--next" id="nextBtn" type="button" hidden>${run.index === TOTALS.dissect - 1 ? 'See score' : 'Next simile'}</button>`;
    const buttons = $$('.word');
    const prompt = $('#prompt');
    const miss = (button, text) => {
      firstTry = false;
      breakStreak();
      prompt.innerHTML = text;
      button.classList.remove('is-shaking');
      void button.offsetWidth;                  // restart the shake
      button.classList.add('is-shaking');
    };
    buttons.forEach((button, i) => button.addEventListener('click', () => {
      if (phase === 'object') {
        if (i !== item.subject) {
          miss(button, 'Not the object — the <b class="s">object</b> is the thing the simile describes. Try again.');
          return;
        }
        button.classList.add('is-object');
        button.disabled = true;
        phase = 'image';
        prompt.innerHTML = 'Now tap the <b class="i">image</b> — the thing it is compared to.';
        return;
      }
      if (i !== item.image) {
        miss(button, `Not the image — look just after <span class="b">${words[item.bridge[item.bridge.length - 1]]}</span> for what the object is compared to.`);
        return;
      }
      button.classList.add('is-image');
      item.bridge.forEach((b) => buttons[b].classList.add('is-bridge'));
      buttons.forEach((word) => { word.disabled = true; });
      award(firstTry);
      showFeedback(true, firstTry ? 'Both found.' : 'There they are.', item.note);
      reveal('#nextBtn');
    }));
    $('#nextBtn').addEventListener('click', () => {
      run.index += 1;
      RENDER.dissect();
      focusFirst('.word');
    });
  };

  /* ==========================================================================
     STAGE SCORE (after Spot and Dissect)
     ========================================================================== */

  function renderDone(nextLabel, nextMode) {
    const total = TOTALS[run.mode];
    results[run.mode] = run.score;
    run.streak = 0;
    setView('done');
    panel().innerHTML = `${scoreBar()}
      <div class="popper" id="popper" aria-hidden="true"></div>
      <h3 class="done-score" id="doneScore"><span>${run.score} out of ${total}</span></h3>
      <p class="prompt prompt--done">${run.score === total ? 'Clean sweep — every line read correctly.' : 'Nicely done. Replay for the ones that slipped, or move on.'}</p>
      <div class="done-actions">
        <button class="btn btn--purple" id="onBtn" type="button">${nextLabel}</button>
        <button class="btn" id="replayBtn" type="button">Replay this</button>
      </div>`;
    playLottie('popper', $('#popper'));
    $('#onBtn').addEventListener('click', () => switchMode(nextMode, true));
    $('#replayBtn').addEventListener('click', () => switchMode(run.mode, true));
  }

  /* ==========================================================================
     FORGE
     ========================================================================== */

  const forgeTop = (object, image) => `${scoreBar()}
    <h3 class="heading heading--forge">Roll a comparison</h3>
    <p class="prompt prompt--forge">Roll an <b>object</b> and an <b>image</b> — two unlike things — then <br>choose the quality that links them into a simile.</p>
    <div class="dice" id="dice">
      <div class="die die--object">${object}</div>
      <div class="die-join">as ... as</div>
      <div class="die die--image">${image}</div>
    </div>`;

  RENDER.forge = () => {
    setView('roll');
    panel().innerHTML = `${forgeTop('?', '?')}
      <button class="btn btn--roll" id="rollBtn" type="button"><img src="assets/images/dice.svg" alt="">Roll the dice</button>`;
    $('#dice').classList.add('is-unrolled');
    $('#rollBtn').addEventListener('click', roll);
  };

  function roll() {
    // Shuffled dice: the five rolls never repeat an object or an image.
    const object = run.objects[run.index];
    const image = run.images[run.index];
    if (reduceMotion) { renderQuestion(object, image); return; }
    setView('rolling');
    helpBtn.hidden = true;                      // nothing to explain mid-roll
    panel().innerHTML = forgeTop('?', '?');
    const dice = $$('.die');
    dice.forEach((die) => die.classList.add('is-rolling'));
    let ticks = 0;
    rollTimer = setInterval(() => {
      ticks += 1;
      if (ticks > 8) {
        clearInterval(rollTimer);
        renderQuestion(object, image);
        return;
      }
      dice[0].textContent = DATA.forge.objects[random(DATA.forge.objects.length)];
      dice[1].textContent = DATA.forge.images[random(DATA.forge.images.length)].image;
    }, 90);
  }

  function renderQuestion(object, item) {
    const last = run.index === TOTALS.forge - 1;
    let firstTry = true;
    setView('play');
    panel().innerHTML = `${forgeTop(object, item.image)}
      <p class="sentence" id="sentence"><b class="s">${object}</b> was <span class="b">as</span> <span id="blank">______</span> <span class="b">as</span> <b class="i">${item.image}</b>.</p>
      <p class="prompt prompt--question">Which quality links ${object} and ${item.image}?</p>
      <div class="options" id="options">
        ${shuffle([item.quality, ...item.others]).map((option) => `<button class="option" type="button">${option}</button>`).join('')}
      </div>
      <div class="feedback feedback--forge" id="feedback" role="status"></div>
      <button class="btn btn--again" id="nextBtn" type="button" hidden>${last ? 'Your turn' : 'Roll a new comparison'}</button>`;
    const options = $$('.option');
    options.forEach((button) => button.addEventListener('click', () => {
      if (button.textContent === item.quality) {
        button.classList.add('is-correct');
        options.forEach((option) => { option.disabled = true; });
        $('#blank').outerHTML = `<b class="q">${item.quality}</b>`;
        award(firstTry);
        showFeedback(true, firstTry ? 'Linked!' : 'There it is.', `“As ${item.quality} as ${item.image}” — that is the quality ${item.image} is known for.`);
        reveal('#nextBtn');
      } else {
        firstTry = false;
        button.classList.add('is-wrong');
        button.disabled = true;
        breakStreak();
        showFeedback(false, 'Not that one.', `Picture <b class="i">${item.image}</b> — what quality is it famous for?`);
      }
    }));
    $('#nextBtn').addEventListener('click', () => {
      run.index += 1;
      if (last) renderOpen(); else roll();
    });
    focusFirst('.option');
  }

  /* Unmarked open line: in the brief (functionality 9) but not in the XD. */
  function renderOpen() {
    const { prompt, stem, placeholder, samples } = DATA.forge.open;
    results.forge = run.score;
    run.streak = 0;
    setView('open');
    panel().innerHTML = `${scoreBar()}
      <h3 class="heading heading--forge">Your turn</h3>
      <p class="prompt prompt--forge">${prompt}</p>
      <p class="sentence sentence--open">${stem}</p>
      <input class="open-input" id="openInput" type="text" maxlength="40" autocomplete="off" placeholder="${placeholder}" aria-label="Finish the simile: the old library was as quiet as">
      <div class="open-actions">
        <button class="btn" id="samplesBtn" type="button">See example answers</button>
        <button class="btn btn--purple" id="reportBtn" type="button">See your result</button>
      </div>
      <div class="samples" id="samples" role="status"></div>`;
    $('#samplesBtn').addEventListener('click', (event) => {
      event.currentTarget.disabled = true;
      $('#samples').innerHTML = `<p>A few ways writers might finish it:</p><ul>${samples.map((sample) => `<li>… ${sample}</li>`).join('')}</ul>`;
      $('#reportBtn').focus({ preventScroll: true });
    });
    $('#reportBtn').addEventListener('click', renderReport);
  }

  function renderReport() {
    const rows = [['Spot', 'spot'], ['Dissect', 'dissect'], ['Forge', 'forge']];
    const played = rows.filter(([, key]) => results[key] !== null);
    const marks = played.reduce((sum, [, key]) => sum + results[key], 0);
    const total = played.reduce((sum, [, key]) => sum + TOTALS[key], 0);
    const rank = DATA.ranks.find((entry) => marks / total >= entry.min).name;
    setView('report');
    panel().innerHTML = `
      <div class="confetti" id="confetti" aria-hidden="true"></div>
      <h3 class="heading heading--report" id="reportTitle"><span class="fit">Your run so far <span>— rank</span> <em>${rank}</em></span></h3>
      <ul class="report" id="report">
        ${rows.map(([label, key]) => `<li><span>${label}</span><span>${results[key] === null ? 'Not played' : `${results[key]}/${TOTALS[key]}`}</span></li>`).join('')}
      </ul>
      <div class="report-actions">
        <button class="btn btn--big" id="copyBtn" type="button">Copy result</button>
        <button class="btn btn--big btn--purple" id="overBtn" type="button">Start over</button>
      </div>
      <p class="copied" id="copied" role="status"></p>`;
    playLottie('confetti', $('#confetti'));
    const summary = played.map(([label, key]) => `${label} ${results[key]}/${TOTALS[key]}`).join(' · ');
    $('#copyBtn').addEventListener('click', async () => {
      const ok = await copyText(`Simile Forge — ${marks}/${total} overall, rank: ${rank}\n${summary}`);
      const note = $('#copied');
      if (note) note.textContent = ok ? 'Copied!' : 'Could not copy on this device.';
    });
    $('#overBtn').addEventListener('click', () => {
      results.spot = null;
      results.dissect = null;
      results.forge = null;
      exampleIndex = 0;
      switchMode('learn', true);
    });
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {                           // no clipboard permission, e.g. in an iframe
      const area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    }
  }

  /* Tells the help tour what is on screen. */
  window.SIMILE_FORGE = {
    screen: () => (run.mode === 'forge' || run.view === 'done' ? run.view : run.mode)
  };

  switchMode('learn');
});

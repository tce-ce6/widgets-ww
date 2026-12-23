'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { pieces, labels } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const piece = $('#piece');
  const dropBtn = $('#dropBtn');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const art = (name) => `assets/images/${name}.svg`;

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

  // phase: held (above the water), falling, done (tested) or lifting. shapes: the shape chosen for each piece.
  const state = { phase: 'held', piece: 0, shapes: [0, 0], guess: -1, y: 0, log: [], page: 0 };
  let shownAt = -Infinity;
  let motion = null;                            // the running fall or lift

  const shape = () => pieces[state.piece].shapes[state.shapes[state.piece]];
  const setPhase = (phase) => {
    state.phase = phase;
    stage.dataset.step = phase;
  };

  /* Places inside the picture of the tank, measured from its top. */
  const WATER = 384;                            // the surface of the water
  const FLOOR = 532;
  const HELD = 172;                             // the middle of a held piece
  const ROWS = 8;                               // tests on one page of the log

  const heldY = () => HELD - shape().size[1] / 2;
  const restY = () => {
    const { size, floats, under } = shape();
    return floats ? WATER - size[1] * (1 - under) : FLOOR - size[1];
  };
  const at = (y, turn = 0) => `translate(-50%, ${y}px) rotate(${turn}deg)`;
  const setY = (y) => {
    state.y = y;
    piece.style.transform = at(y);
  };

  /** Play a movement and then stay at its end. A newer movement or leaving the lab cancels it. */
  const move = (frames, options, end, then) => {
    if (calm.matches) { setY(end); then(); return; }
    motion = piece.animate(frames, { fill: 'forwards', ...options });
    motion.onfinish = () => {
      setY(end);
      motion.cancel();
      motion = null;
      then();
    };
  };

  /* ==========================================================================
     DRAWING
     ========================================================================== */

  const drawPiece = () => {
    const [width, height] = shape().size;
    const image = $('#pieceArt');
    image.src = art(shape().art);
    image.style.width = `${width}px`;
    image.style.height = `${height}px`;
  };

  const button = (group, index, name, picture = '') =>
    `<button type="button" data-${group}="${index}" aria-pressed="false">${picture && `<img src="${art(picture)}" alt="">`}<span>${name}</span></button>`;
  const drawShapes = () => {
    $('#shapes').innerHTML = pieces[state.piece].shapes.map(({ name, art: picture }, i) => button('shape', i, name, picture)).join('');
  };

  const update = () => {
    const { phase, guess } = state;
    const busy = phase === 'falling' || phase === 'lifting';
    const press = (selector, chosen) => $$(selector).forEach((element, i) => element.setAttribute('aria-pressed', String(i === chosen)));
    press('[data-piece]', state.piece);
    press('[data-shape]', state.shapes[state.piece]);
    press('[data-guess]', guess);
    $$('[data-piece], [data-shape]').forEach((element) => { element.disabled = busy; });
    $$('[data-guess]').forEach((element) => { element.disabled = phase !== 'held'; });
    $('#guesses').classList.toggle('has-guess', guess >= 0);
    dropBtn.textContent = phase === 'done' ? labels.takeOut : labels.drop;
    dropBtn.disabled = busy || (phase === 'held' && guess < 0);
    $('#hint').textContent = phase === 'held' && guess < 0 ? labels.hint : '';
  };

  /* ==========================================================================
     TESTING A PIECE
     ========================================================================== */

  const splash = () => {
    const effects = $('#effects');
    const width = shape().size[0];
    const bubbles = Array.from({ length: 6 }, (_, i) =>
      `<i class="bubble" style="--x:${Math.round((Math.random() - 0.5) * width)}px;--size:${12 + (i % 3) * 6}px;--wait:${i * 0.12}s"></i>`);
    effects.innerHTML = `<i class="ripple"></i>${bubbles.join('')}`;
  };

  const drop = () => {
    const { size, floats } = shape();
    const rest = restY();
    const touch = WATER - size[1] * 0.6;
    setPhase('falling');
    update();
    const fall = 'cubic-bezier(.5, 0, .9, .6)';
    const start = { transform: at(state.y), easing: fall };
    if (floats) {
      const dip = Math.min(28, size[1] * 0.5);
      move([
        start,
        { transform: at(touch), offset: 0.3, easing: 'ease-out' },
        { transform: at(rest + dip, 2), offset: 0.55, easing: 'ease-in-out' },
        { transform: at(rest - 9, -1), offset: 0.78, easing: 'ease-in-out' },
        { transform: at(rest) }
      ], { duration: 1500 }, rest, showResult);
    } else {
      move([
        start,
        { transform: at(touch), offset: 0.2, easing: 'ease-out' },
        { transform: at(WATER + (rest - WATER) * 0.45, size[0] > 150 ? 7 : 4), offset: 0.6, easing: 'ease-in-out' },
        { transform: at(rest) }
      ], { duration: 2300 }, rest, showResult);
    }
    if (motion) {
      const falling = motion;
      setTimeout(() => { if (motion === falling) splash(); }, 430);
    }
  };

  const showResult = () => {
    const { floats, why, name } = shape();
    const right = (state.guess === 0) === floats;
    setPhase('done');
    piece.classList.toggle('is-floating', floats);
    state.log.unshift({ piece: pieces[state.piece].name, shape: name, guess: DATA.guesses[state.guess], right, floats });
    $('#feedback').innerHTML = `
      <b class="${right ? 'is-right' : 'is-wrong'}">${DATA.feedback[floats ? 'floats' : 'sinks'][right ? 'right' : 'wrong']}</b>
      <span>${why}</span>`;
    $('#logBtn').classList.remove('is-new');
    void $('#logBtn').offsetWidth;
    $('#logBtn').classList.add('is-new');
    update();
    if (!document.activeElement || document.activeElement === document.body) dropBtn.focus({ preventScroll: true });
  };

  const hold = () => {
    setPhase('held');
    state.guess = -1;
    setY(heldY());
    update();
  };

  const takeOut = (then) => {
    setPhase('lifting');
    piece.classList.remove('is-floating');
    $('#feedback').innerHTML = '';
    $('#effects').innerHTML = '';
    update();
    const y = heldY();
    move([{ transform: at(state.y) }, { transform: at(y) }], { duration: 550, easing: 'cubic-bezier(.3, .7, .3, 1)' }, y, () => {
      hold();
      then();
    });
  };

  /** A new piece or shape. A tested piece is first taken out of the water. */
  const reshape = (change, group, index) => {
    const apply = () => {
      change();
      drawShapes();
      drawPiece();
      hold();
      if (!calm.matches) {
        $('#pieceArt').animate([
          { transform: 'scale(.5, .75)' }, { transform: 'scale(1.1, .94)', offset: 0.6 }, { transform: 'scale(1)' }
        ], { duration: 380, easing: 'ease-out' });
      }
      $(`[data-${group}="${index}"]`).focus({ preventScroll: true });
    };
    if (state.phase === 'done') takeOut(apply);
    else apply();
  };

  $('#pieces').addEventListener('click', (event) => {
    const chosen = event.target.closest('button');
    if (!chosen) return;
    const index = Number(chosen.dataset.piece);
    if (index === state.piece && state.phase === 'held') return;
    reshape(() => { state.piece = index; }, 'piece', index);
  });
  $('#shapes').addEventListener('click', (event) => {
    const chosen = event.target.closest('button');
    if (!chosen) return;
    const index = Number(chosen.dataset.shape);
    if (index === state.shapes[state.piece] && state.phase === 'held') return;
    reshape(() => { state.shapes[state.piece] = index; }, 'shape', index);
  });
  $('#guesses').addEventListener('click', (event) => {
    const chosen = event.target.closest('button');
    if (!chosen) return;
    state.guess = Number(chosen.dataset.guess);
    update();
  });
  dropBtn.addEventListener('click', () => {
    if (state.phase === 'held') drop();
    else takeOut(() => $('[data-guess]').focus({ preventScroll: true }));
  });

  /* ==========================================================================
     HOME AND LAB
     ========================================================================== */

  const showScreen = (name) => {
    shownAt = performance.now();
    if (motion) { motion.cancel(); motion = null; }
    $('#home').hidden = name !== 'home';
    $('#lab').hidden = name !== 'lab';
    piece.classList.remove('is-floating');
    $('#feedback').innerHTML = '';
    $('#effects').innerHTML = '';
    if (name === 'lab') hold();
    else stage.dataset.step = 'home';
  };
  $('#startBtn').addEventListener('click', () => {
    showScreen('lab');
    $('[data-piece]').focus({ preventScroll: true });
  });
  $('#homeBtn').addEventListener('click', () => {
    showScreen('home');
    $('#startBtn').focus({ preventScroll: true });
  });

  /* ==========================================================================
     OBSERVATION LOG
     ========================================================================== */

  const drawLog = () => {
    const { log } = state;
    const pages = Math.max(1, Math.ceil(log.length / ROWS));
    state.page = Math.min(state.page, pages - 1);
    const from = state.page * ROWS;
    const rows = log.slice(from, from + ROWS).map((test, i) => `
      <tr>
        <td>${log.length - from - i}</td><td>${test.piece}</td><td>${test.shape}</td>
        <td>${test.guess} <span class="${test.right ? 'is-right' : 'is-wrong'}" aria-hidden="true">${test.right ? '✓' : '✗'}</span><span class="sr-only">, ${test.right ? labels.right : labels.wrong}</span></td>
        <td class="${test.floats ? 'floats' : 'sinks'}">${DATA.results[test.floats]}</td>
      </tr>`).join('');
    $('#logBody').innerHTML = log.length
      ? `<table><thead><tr>${labels.columns.map((name) => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`
      : `<p class="log-empty">${labels.empty}</p>`;
    $('.log-nav').hidden = pages < 2;
    $('#logPage').textContent = `${state.page + 1} / ${pages}`;
    $('#newerBtn').disabled = state.page === 0;
    $('#olderBtn').disabled = state.page === pages - 1;
    $('#clearBtn').disabled = !log.length;
  };
  const turn = (step) => {
    state.page += step;
    drawLog();
    if (document.activeElement.disabled || document.activeElement === document.body) {
      $(step > 0 ? '#newerBtn' : '#olderBtn').focus({ preventScroll: true });
    }
  };
  $('#newerBtn').addEventListener('click', () => turn(-1));
  $('#olderBtn').addEventListener('click', () => turn(1));
  $('#clearBtn').addEventListener('click', () => {
    state.log = [];
    drawLog();
    $('#logModal .close-btn').focus({ preventScroll: true });
  });

  /* ==========================================================================
     POP-UPS
     ========================================================================== */

  let opener = null;
  const openModal = (modal, from) => {
    opener = from;
    modal.hidden = false;
    $('#main').inert = true;
    document.body.classList.add('has-modal');
    $('.close-btn', modal).focus({ preventScroll: true });
  };
  const closeModal = () => {
    const modal = $('.modal:not([hidden])');
    if (!modal) return;
    modal.hidden = true;
    $('#main').inert = false;
    document.body.classList.remove('has-modal');
    opener.focus({ preventScroll: true });
  };
  $$('.modal').forEach((modal) => modal.addEventListener('click', (event) => {
    if (event.target === modal || event.target.closest('[data-close]')) closeModal();
  }));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
  $('#logBtn').addEventListener('click', (event) => {
    state.page = 0;
    drawLog();
    openModal($('#logModal'), event.currentTarget);
  });
  $('#insightsBtn').addEventListener('click', (event) => openModal($('#insightsModal'), event.currentTarget));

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

  $('#homeLead').textContent = DATA.home.lead;
  $('#homeLine').textContent = DATA.home.line;
  $('#startBtn').textContent = DATA.home.start;
  $('#itext').innerHTML = DATA.itext;
  $('#same').innerHTML = DATA.same;
  $$('.step h3').forEach((title, i) => { title.textContent = DATA.steps[i]; });
  $('#pieces').innerHTML = pieces.map(({ name, icon }, i) => button('piece', i, name, icon)).join('');
  $('#guesses').innerHTML = DATA.guesses.map((name, i) => button('guess', i, name)).join('');
  $('#homeBtn').setAttribute('aria-label', labels.home);
  $('#logBtn').textContent = labels.log;
  $('#logTitle').textContent = labels.log;
  $('#clearBtn').textContent = labels.clear;
  $('#newerBtn').setAttribute('aria-label', labels.newer);
  $('#olderBtn').setAttribute('aria-label', labels.older);
  $('#insightsBtn span').textContent = labels.insights;
  $('#insightsTitle').textContent = labels.insights;
  $('#insightsText').innerHTML = `<p>${DATA.insights.lead}</p><ul>${DATA.insights.points.map((point) => `<li>${point}</li>`).join('')}</ul>`;
  $$('[data-close]').forEach((element) => element.setAttribute('aria-label', labels.close));
  drawShapes();
  drawPiece();
  showScreen('home');
  shownAt = -Infinity;                          // the first tap after loading always counts
});

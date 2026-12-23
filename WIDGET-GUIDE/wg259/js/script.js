'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const helpBtn = $('#helpBtn');

  const PER_BOARD = 6;
  const PER_GAME = PER_BOARD * 2;
  const MAX_SCORE = PER_GAME * 2;               // one point per match, one per meaning

  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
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
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);

  /* ==========================================================================
     STATE
     ========================================================================== */

  let deck = [];                                // pairs not yet played
  const game = { step: 0, boards: [], sentences: [], index: 0, score: { match: 0, meaning: 0 } };

  const total = () => game.score.match + game.score.meaning;
  const boardIndex = () => Math.floor(game.step / 2);

  /** Next 12 pairs as two boards. "now" and "time" never share a board. */
  const dealBoards = () => {
    if (deck.length < PER_GAME) deck = shuffle(DATA.pairs);
    const dealt = deck.splice(0, PER_GAME);
    const boards = [dealt.slice(0, PER_BOARD), dealt.slice(PER_BOARD)];
    boards.some((board, i) => {
      const clash = board.filter((pair) => DATA.keepApart.includes(pair.first));
      if (clash.length < 2) return false;
      const other = boards[1 - i];
      const from = board.indexOf(clash[1]);
      const to = Math.floor(Math.random() * PER_BOARD);
      [board[from], other[to]] = [other[to], board[from]];
      return true;
    });
    return boards;
  };

  const newGame = () => {
    game.boards = dealBoards();
    game.step = 0;
    game.score = { match: 0, meaning: 0 };
    renderMatch();
  };

  /* ==========================================================================
     SHARED PARTS
     ========================================================================== */

  const announce = (text) => { $('#announcer').textContent = text; };

  const renderPoints = () => {
    const points = total();
    $('#points').textContent = `${points} ${points === 1 ? 'point' : 'points'}`;
  };

  const addPoint = (part) => {
    game.score[part] += 1;
    renderPoints();
    const points = $('#points');
    points.classList.remove('is-pulsing');
    void points.offsetWidth;                    // restart the pulse
    points.classList.add('is-pulsing');
  };

  let shownAt = -Infinity;
  const showScreen = (name) => {
    shownAt = performance.now();
    $$('.screen').forEach((screen) => {
      const on = screen.dataset.screen === name;
      screen.classList.toggle('is-active', on);
      if (!on) screen.innerHTML = '';
    });
    const current = name === 'end' ? DATA.steps.length : game.step;
    helpBtn.hidden = name === 'intro';          // no Help on the home screen
    $('#points').hidden = name === 'intro' || name === 'end';
    $('#steps').hidden = name === 'intro';
    $('#steps').innerHTML = DATA.steps.map((label, i) => {
      if (i === current) return `<li class="is-current" aria-current="step">${label}</li>`;
      return i < current
        ? `<li class="is-done">${label}<span class="sr-only"> (completed)</span></li>`
        : `<li>${label}</li>`;
    }).join('');
    renderPoints();
    announce('');
    return $(`#screen-${name}`);
  };

  const dominoHtml = ({ first, join, second }, cls = '') => `
    <div class="domino ${cls}">
      <span class="half">${first}</span>
      <span class="join"><em>${join}</em></span>
      <span class="half">${second}</span>
    </div>`;

  const focus = (element) => { if (element) element.focus({ preventScroll: true }); };

  /* ==========================================================================
     LAUNCH
     ========================================================================== */

  const renderIntro = () => {
    const { dominoes, lines, start } = DATA.intro;
    showScreen('intro').innerHTML = `
      ${dominoHtml(dominoes[0], 'domino--hero domino--left')}
      ${dominoHtml(dominoes[1], 'domino--hero domino--right')}
      <p class="intro-text">${lines.join('<br>')}</p>
      <button class="btn btn--orange btn--start" id="startBtn" type="button">${start}</button>`;
    $('#startBtn').addEventListener('click', newGame);
  };

  /* ==========================================================================
     MATCHING
     ========================================================================== */

  function renderMatch() {
    const pairs = game.boards[boardIndex()];
    const missed = new Set();                   // words first placed in a wrong slot
    let selected = null;
    let placed = 0;

    const panel = showScreen('match');
    panel.innerHTML = `
      <h3 class="itext">${DATA.match.itext}</h3>
      <p class="counter counter--board">Board ${boardIndex() + 1} of 2</p>
      <div class="board" id="board">
        ${pairs.map(({ first, join }, i) => `
          <div class="domino" data-pair="${i}">
            <span class="half">${first}</span>
            <span class="join"><em>${join}</em></span>
            <button class="slot" type="button" aria-label="Empty slot: ${first} ${join} …"></button>
          </div>`).join('')}
      </div>
      <div class="partner" id="partner">
        <p class="tray-label" id="trayLabel">${DATA.match.tray}</p>
        <div class="tray" role="group" aria-labelledby="trayLabel">
          ${shuffle(pairs.keys()).map((i) => `<button class="tile" type="button" data-pair="${i}" aria-pressed="false">${pairs[i].second}</button>`).join('')}
        </div>
      </div>`;

    const tiles = $$('.tile', panel);

    const select = (tile) => {
      selected = tile;
      tiles.forEach((item) => item.setAttribute('aria-pressed', String(item === tile)));
    };

    const shake = (element) => {
      element.classList.remove('is-wrong');
      void element.offsetWidth;                 // restart the shake
      element.classList.add('is-wrong');
      clearTimeout(element.shakeTimer);
      element.shakeTimer = setTimeout(() => element.classList.remove('is-wrong'), 600);
    };

    const complete = () => {
      $('#partner').outerHTML = `
        <div class="complete" id="complete">
          <p>${DATA.match.complete}</p>
          <button class="btn btn--teal" id="nextBtn" type="button">${DATA.match.next}</button>
        </div>`;
      $('#nextBtn').addEventListener('click', () => {
        game.step += 1;
        game.sentences = shuffle(pairs);
        game.index = 0;
        renderMeaning();
      });
      announce(DATA.match.complete);
      focus($('#nextBtn'));
    };

    tiles.forEach((tile) => tile.addEventListener('click', () => select(tile === selected ? null : tile)));

    $$('.slot', panel).forEach((slot) => slot.addEventListener('click', () => {
      if (!selected) return;
      const tile = selected;
      const domino = slot.closest('.domino');
      const pair = pairs[domino.dataset.pair];
      select(null);

      if (tile.dataset.pair !== domino.dataset.pair) {
        missed.add(tile.dataset.pair);
        shake(domino);
        shake(tile);
        announce(`${tile.textContent} does not go with ${pair.first} ${pair.join}.`);
        return;
      }

      const half = document.createElement('span');
      half.className = 'half half--placed';
      half.textContent = pair.second;
      slot.replaceWith(half);
      domino.classList.remove('is-wrong');
      domino.classList.add('is-matched');
      tile.classList.add('is-used');
      tile.disabled = true;
      if (!missed.has(tile.dataset.pair)) addPoint('match');
      placed += 1;
      if (placed === PER_BOARD) {
        complete();
      } else {
        announce(`${pair.first} ${pair.join} ${pair.second}. Matched.`);
        focus(tiles.find((item) => !item.disabled));
      }
    }));

    focus(tiles[0]);
  }

  /* ==========================================================================
     MEANINGS
     ========================================================================== */

  const nextLabel = () => {
    if (game.index < PER_BOARD - 1) return [DATA.meaning.nextSentence, 'btn--purple'];
    return boardIndex() === 0 ? [DATA.meaning.nextBoard, 'btn--teal'] : [DATA.meaning.finalScore, 'btn--pink'];
  };

  const moveOn = () => {
    if (game.index < PER_BOARD - 1) {
      game.index += 1;
      renderMeaning();
    } else if (boardIndex() === 0) {
      game.step += 1;
      renderMatch();
    } else {
      renderEnd();
    }
  };

  function renderMeaning() {
    const pair = game.sentences[game.index];
    let wrong = 0;

    const panel = showScreen('meaning');
    panel.innerHTML = `
      <h3 class="itext">${DATA.meaning.itext}</h3>
      <p class="counter counter--sentence">Sentence ${game.index + 1} of ${PER_BOARD}</p>
      <div class="meaning">
        <div class="card" id="card">
          ${dominoHtml(pair, 'domino--mini')}
          <p class="sentence" id="sentence">${pair.sentence.replace(/\[(.+?)\]/, '<u>$1</u>')}</p>
          <p class="prompt">${DATA.meaning.prompt}</p>
        </div>
        <div class="options" id="options">
          ${shuffle([pair.answer, ...pair.others]).map((option) => `<button class="option" type="button"><span>${option}</span></button>`).join('')}
        </div>
        <div class="feedback" id="feedback" role="status"></div>
      </div>`;

    const options = $$('.option', panel);
    const answer = options.find((option) => option.textContent === pair.answer);

    const finish = () => {
      const [label, colour] = nextLabel();
      answer.classList.add('is-correct');
      options.forEach((option) => { option.disabled = true; });
      $('#feedback').innerHTML = `<p><b>${DATA.meaning.labels[wrong]}</b> ${pair.feedback}</p>`;
      $('.meaning', panel).insertAdjacentHTML('beforeend', `<button class="btn ${colour}" id="nextBtn" type="button">${label}</button>`);
      $('#nextBtn').addEventListener('click', moveOn);
      focus($('#nextBtn'));
    };

    options.forEach((option) => option.addEventListener('click', () => {
      if (option === answer) {
        if (wrong === 0) addPoint('meaning');
        finish();
        return;
      }
      wrong += 1;
      option.classList.add('is-wrong');
      option.disabled = true;
      if (wrong === 2) {
        finish();
        return;
      }
      $('#feedback').innerHTML = `<p>${DATA.meaning.retry}</p>`;
      focus(options.find((item) => !item.disabled));
    }));

    focus(options[0]);
  }

  /* ==========================================================================
     END
     ========================================================================== */

  function renderEnd() {
    const allPlayed = deck.length < PER_GAME;
    const { messages, matching, meanings, playNew, allPlayed: allPlayedText, playAgain } = DATA.end;
    const message = messages.find(({ min }) => total() / MAX_SCORE >= min).text;

    showScreen('end').innerHTML = `
      ${dominoHtml({ first: total(), join: 'of', second: MAX_SCORE }, 'domino--score')}
      <h3 class="end-message">${message}</h3>
      <dl class="breakdown" id="breakdown">
        <div><dt>${matching}</dt><dd>${game.score.match}/${PER_GAME}</dd></div>
        <div><dt>${meanings}</dt><dd>${game.score.meaning}/${PER_GAME}</dd></div>
      </dl>
      <div class="end-actions">
        ${allPlayed ? `<p>${allPlayedText}</p>` : ''}
        <button class="btn btn--orange" id="againBtn" type="button">${allPlayed ? playAgain : playNew}</button>
      </div>`;
    $('#againBtn').addEventListener('click', newGame);
    announce(`${total()} of ${MAX_SCORE}. ${message}`);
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

  /* Focus moves to the next control, so a held Enter key would play the game by itself. */
  document.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') event.preventDefault();
  });

  renderIntro();
  shownAt = -Infinity;                          // the first tap after loading always counts
});

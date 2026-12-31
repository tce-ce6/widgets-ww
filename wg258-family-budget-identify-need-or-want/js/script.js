'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { intro, task, end } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const nextBtn = $('#nextBtn');
  const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const shuffle = (list) => {
    const mixed = [...list];
    for (let i = mixed.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
  };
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
     STATE AND SCREENS
     ========================================================================== */

  // tags: the answer tapped on each card. results: checked/revealed state per card. status: playing, solved, shown or skipped.
  const state = { cards: [], tags: [], results: [], revealed: 0, status: 'playing' };
  let shownAt = -Infinity;

  /** Show one screen: intro, task or end. The help tour also uses the step task-done. */
  const show = (screen, target) => {
    shownAt = performance.now();
    stage.dataset.step = screen;
    ['intro', 'task', 'end'].forEach((id) => { $(`#${id}`).hidden = id !== screen; });
    if (target) focus($(target));
  };

  /* ==========================================================================
     THE TASK
     ========================================================================== */

  const setFeedback = (text = '', look = '') => {
    const fb = $('#feedback');
    fb.hidden = !text;
    fb.textContent = text;
    fb.className = `feedback ${look}`.trim();
    $('#doThis').hidden = Boolean(text);
  };

  const drawProgress = () => {
    $$('#progress i').forEach((square, i) => {
      const status = state.results[i];
      square.className = status ? `is-${status}` : (state.tags[i] ? 'is-tagged' : '');
    });
  };

  const startTask = () => {
    state.cards = shuffle(DATA.cards);
    state.tags = state.cards.map(() => '');
    state.results = state.cards.map(() => '');
    state.revealed = 0;
    state.status = 'playing';
    $('#cards').innerHTML = state.cards.map(({ item, price, picture, text }, i) => `
      <article class="card" data-card="${i}" aria-label="${item}, ${price}">
        <img src="assets/images/${picture}.svg" alt="">
        <h4>${item}</h4>
        <p class="price">${price}</p>
        <p class="story">${text}</p>
        <div class="tags">
          ${Object.keys(task.answers).map((tag) => `<button type="button" data-tag="${tag}" aria-pressed="false">${task.answers[tag]}</button>`).join('')}
        </div>
        <p class="reason" hidden></p>
      </article>`).join('');
    drawProgress();
    setFeedback();
    ['#revealBtn', '#checkBtn'].forEach((name) => { $(name).disabled = false; });
    nextBtn.textContent = task.skip;
    nextBtn.classList.remove('is-ready');
    show('task', '#doThis');
  };

  /** Mark one card: right, wrong, shown or nothing, with its reason. */
  const mark = (index, look, reason = '') => {
    const card = $(`[data-card="${index}"]`);
    card.className = `card ${look && `is-${look}`}`.trim();
    $('.reason', card).innerHTML = reason;
    $('.reason', card).hidden = !reason;
  };
  const press = (index) => {
    $$(`[data-card="${index}"] [data-tag]`).forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.tag === state.tags[index])));
  };

  $('#cards').addEventListener('click', ({ target }) => {
    const button = target.closest('[data-tag]');
    if (!button) return;
    const index = Number(button.closest('.card').dataset.card);
    state.tags[index] = button.dataset.tag;
    state.results[index] = '';
    press(index);
    mark(index, '');
    drawProgress();
    setFeedback();
  });

  const finishTask = (status) => {
    state.status = status;
    stage.dataset.step = 'task-done';
    $$('#cards button, #revealBtn, #checkBtn').forEach((button) => { button.disabled = true; });
    nextBtn.textContent = task.finish;
    nextBtn.classList.add('is-ready');
    focus(nextBtn);
  };

  $('#checkBtn').addEventListener('click', () => {
    const { feedback, itIs } = task;
    const missing = state.tags.filter((tag) => !tag).length;
    if (missing) {
      setFeedback(fill(feedback.missing, { n: missing }), 'is-warning');
      return;
    }
    let wrong = 0;
    state.cards.forEach(({ answer, hint }, i) => {
      const right = state.tags[i] === answer;
      if (!right) wrong += 1;
      state.results[i] = right ? 'right' : 'wrong';
      mark(i, right ? 'right' : 'wrong', right ? '' : `${hint} <b>${itIs[answer]}</b>`);
    });
    drawProgress();
    if (wrong) {
      setFeedback(wrong === 1 ? feedback.wrongOne : fill(feedback.wrong, { n: wrong }), 'is-wrong');
      return;
    }
    setFeedback(feedback.right, 'is-right');
    finishTask('solved');
  });

  $('#revealBtn').addEventListener('click', () => {
    let revealed = 0;
    state.cards.forEach(({ answer, why }, i) => {
      if (state.results[i] === 'right') return;
      revealed += 1;
      state.tags[i] = answer;
      state.results[i] = 'shown';
      press(i);
      mark(i, 'shown', why);
    });
    state.revealed = revealed;
    drawProgress();
    setFeedback(task.feedback.shown, 'is-info');
    finishTask('shown');
  });

  nextBtn.addEventListener('click', () => {
    const total = state.cards.length;
    if (state.status === 'solved') {
      $('#score').textContent = fill(end.solved, { solved: total, total });
    } else if (state.status === 'shown') {
      const solved = state.results.filter((r) => r === 'right').length;
      $('#score').textContent = fill(end.shown, { solved, revealed: state.revealed, total });
    } else {
      const solved = state.cards.filter((c, i) => state.tags[i] === c.answer).length;
      $('#score').textContent = fill(end.skipped, { solved, total });
    }
    show('end', '#endTitle');
  });

  /* ==========================================================================
     THE OTHER SCREENS
     ========================================================================== */

  $('#startBtn').addEventListener('click', startTask);
  $('#againBtn').addEventListener('click', () => show('intro', '#startBtn'));

  const insights = $('#insights');
  const closeInsights = () => {
    if (insights.hidden) return;
    insights.hidden = true;
    $('#main').inert = false;
    document.body.classList.remove('has-modal');
    focus($('#insightsBtn'));
  };
  $('#insightsBtn').addEventListener('click', () => {
    insights.hidden = false;
    $('#main').inert = true;
    document.body.classList.add('has-modal');
    focus($('#closeBtn'));
  });
  $('#closeBtn').addEventListener('click', closeInsights);
  insights.addEventListener('click', (event) => { if (event.target === insights) closeInsights(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeInsights(); });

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
     TEXT
     ========================================================================== */

  const list = (lines) => lines.map((line) => `<li>${line}</li>`).join('');
  const words = {
    '#income': intro.income, '#startBtn': intro.start,
    '#about': intro.about.map(({ title, text }) => `<div><h3>${title}</h3><p>${text}</p></div>`).join(''),
    '#doThis': list(task.doThis), '#revealBtn': task.reveal, '#checkBtn': task.check,
    '#progress': '<i></i>'.repeat(DATA.cards.length),
    '#endTitle': end.title, '#pointsTitle': end.pointsTitle, '#pointsList': list(end.points), '#thinkText': end.think, '#againBtn': end.again,
    '#insightsBtn span': DATA.insights.title, '#insightsTitle': DATA.insights.title,
    '#terms': DATA.insights.terms.map(([term, meaning]) => `<dt>${term}</dt><dd>${meaning}</dd>`).join('')
  };
  Object.keys(words).forEach((selector) => { $(selector).innerHTML = words[selector]; });
  $('#closeBtn').setAttribute('aria-label', DATA.insights.close);
  show('intro');
  shownAt = -Infinity;                          // the first tap after loading always counts
});

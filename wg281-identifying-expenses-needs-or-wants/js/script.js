/* ==========================================================================
   wg281 Identifying Expenses- Needs or Wants (Economics, Grade 9)

   Intro, worked example, four "find the money" tasks, closing slide.
   In a task the learner cuts spends until the amount is freed without
   cutting a need. Content: js/content-data.js.
   ========================================================================== */
(function () {
  'use strict';

  const C = window.WIDGET_CONTENT;
  const TASKS = C.tasks;
  const $ = (id) => document.getElementById(id);
  const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

  /* ---------- stage scaling (1920 x 1080 design px) ---------- */
  const outer = $('outer');
  function fitStage() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    outer.style.width = `${1920 * s}px`;
    outer.style.height = `${1080 * s}px`;
    document.documentElement.style.setProperty('--s', s);
  }
  fitStage();
  addEventListener('resize', fitStage);

  /* ---------- fixed copy ---------- */
  const listItems = (lines) => lines.map((line) => `<li>${line}</li>`).join('');
  $('income').textContent = C.intro.income;
  $('introBlocks').innerHTML = C.intro.blocks
    .map((b, i) => `<div class="panel intro-block b${i + 1}"><h3>${b.title}</h3><p>${b.text}</p></div>`).join('');
  $('exampleTitle').textContent = C.example.title;
  $('situationText').innerHTML = C.example.situation.map((line) => `<p>${line}</p>`).join('');
  $('exampleSteps').innerHTML = listItems(C.example.steps);
  $('closingTitle').textContent = C.closing.title;
  $('points').innerHTML = listItems(C.closing.points);
  $('reflectLine').textContent = C.closing.reflect;
  $('insightsBody').innerHTML = C.insights.map(([term, text]) => `<dt>${term}</dt><dd>${text}</dd>`).join('');

  /* ---------- state ---------- */
  const shuffle = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // result: '' (open), 'solved' (on the learner's own) or 'revealed'
  const freshTasks = () => TASKS.map((t) => ({ order: shuffle(t.items), cut: new Set(), result: '' }));
  let play = freshTasks();
  let current = 0;

  /* ---------- screens ---------- */
  const screens = [...document.querySelectorAll('.screen')];
  function showScreen(name) {
    screens.forEach((s) => s.classList.toggle('is-active', s.dataset.screen === name));
    $('container').dataset.screen = name;
  }

  /* ---------- tasks ---------- */
  const cardsEl = $('cards');
  const feedbackEl = $('feedback');

  function setFeedback(kind, html) {
    feedbackEl.hidden = !html;
    feedbackEl.className = `feedback ${kind}`;
    feedbackEl.innerHTML = html;
  }

  const cutItems = () => TASKS[current].items.filter((item) => play[current].cut.has(item.id));
  const freedTotal = () => cutItems().reduce((sum, item) => sum + item.amount, 0);

  function updateProgress() {
    const label = { '': 'not done', solved: 'solved', revealed: 'answer revealed' };
    $('progress').innerHTML = play
      .map((p, i) => `<i class="${p.result}${i === current ? ' now' : ''}"></i>`).join('');
    $('progress').setAttribute('aria-label',
      `Progress: now on task ${current + 1} of ${TASKS.length}. ${play.map((p, i) => `Task ${i + 1} ${label[p.result]}`).join(', ')}.`);
  }

  function updateTask() {
    const { target } = TASKS[current];
    const { cut, result } = play[current];
    const total = freedTotal();
    const locked = result !== '';
    cardsEl.querySelectorAll('.card').forEach((card) => {
      const on = cut.has(card.dataset.id);
      card.classList.toggle('is-cut', on);
      card.setAttribute('aria-pressed', on);
      card.disabled = locked;
    });
    $('meterFill').style.width = `${Math.min(100, (total / target) * 100)}%`;
    $('freedText').textContent = `${rupees(total)} of ${rupees(target)}`;
    $('revealBtn').disabled = locked;
    $('checkBtn').disabled = locked;
    const last = current === TASKS.length - 1;
    $('nextBtn').textContent = locked ? (last ? 'Finish' : 'Next') : 'Skip';
    updateProgress();
  }

  function openTask(index) {
    current = index;
    const { question, target, items } = TASKS[index];
    $('question').textContent = question;
    $('instructions').innerHTML = listItems([
      'Tap a spend to cut or postpone it. Tap again to put it back.',
      `Free ${rupees(target)} without harming the family.`,
      'Press “Check my answer”.'
    ]);
    cardsEl.style.setProperty('--cols', items.length > 8 ? 5 : items.length > 6 ? 4 : 3);
    cardsEl.innerHTML = play[index].order.map((item) => `
      <button class="card" type="button" data-id="${item.id}">
        <span class="card-art"><img src="./assets/svg/${item.icon}.svg" alt=""></span>
        <span class="card-text"><span class="card-name">${item.name}</span><span>${rupees(item.amount)}</span></span>
      </button>`).join('');
    setFeedback('', '');
    updateTask();
    showScreen('task');
    $('question').focus({ preventScroll: true });
  }

  function finishTask(result, kind, html) {
    play[current].result = result;
    setFeedback(kind, html);
    updateTask();
    $('nextBtn').focus({ preventScroll: true });
  }

  cardsEl.addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (!card) return;
    const { cut } = play[current];
    if (!cut.delete(card.dataset.id)) cut.add(card.dataset.id);
    setFeedback('', '');
    updateTask();
  });

  $('checkBtn').addEventListener('click', () => {
    const { target, solvedText } = TASKS[current];
    const needs = cutItems().filter((item) => item.consequence);
    const short = target - freedTotal();
    if (needs.length) {
      const lines = needs.map((item) => `<b>${item.name}:</b> ${item.consequence}`);
      setFeedback(`bad${needs.length > 2 ? ' many' : ''}`, `<b>Not yet.</b><ul>${listItems(lines)}</ul>`);
    } else if (short > 0) {
      setFeedback('warn', `${rupees(short)} still to free. Choose another spend to cut.`);
    } else {
      finishTask('solved', 'ok', solvedText);
    }
  });

  $('revealBtn').addEventListener('click', () => {
    const { sample, sampleText } = TASKS[current];
    play[current].cut = new Set(sample);
    finishTask('revealed', 'info', `One workable choice is shown. ${sampleText}`);
  });

  /* ---------- closing ---------- */
  function openClosing() {
    const count = (result) => play.filter((p) => p.result === result).length;
    const revealed = count('revealed');
    $('score').textContent = `Solved on your own: ${count('solved')} of ${TASKS.length}.${revealed ? ` Answers revealed: ${revealed}.` : ''}`;
    showScreen('closing');
    $('closingTitle').focus({ preventScroll: true });
  }

  /* ---------- navigation ---------- */
  $('startBtn').addEventListener('click', () => {
    showScreen('example');
    $('exampleTitle').focus({ preventScroll: true });
  });
  $('tasksBtn').addEventListener('click', () => openTask(0));
  $('nextBtn').addEventListener('click', () => {
    if (current < TASKS.length - 1) openTask(current + 1);
    else openClosing();
  });
  $('againBtn').addEventListener('click', () => {
    play = freshTasks();
    showScreen('intro');
    $('startBtn').focus({ preventScroll: true });
  });

  /* ---------- Insights ---------- */
  const modal = $('insightsModal');
  const insightsBtn = $('insightsBtn');
  function toggleInsights(open) {
    modal.hidden = !open;
    $('modalDim').hidden = !open;
    $('container').classList.toggle('has-modal', open);
    [...screens, $('help-btn')].forEach((el) => { el.inert = open; });
    (open ? $('insightsClose') : insightsBtn).focus({ preventScroll: true });
  }
  insightsBtn.addEventListener('click', () => toggleInsights(modal.hidden));
  $('insightsClose').addEventListener('click', () => toggleInsights(false));
  $('modalDim').addEventListener('click', () => toggleInsights(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) toggleInsights(false);
  });
}());

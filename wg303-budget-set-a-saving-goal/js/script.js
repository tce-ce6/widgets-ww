'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { labels } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const rupees = (amount) => `₹${amount.toLocaleString('en-IN')}`;
  const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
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
     STATE
     ========================================================================== */

  // status of a task: playing, solved or shown (the answer was revealed). dots: solved or passed (revealed or skipped).
  const state = { task: 0, dots: [], cards: [], goalsStatus: 'playing', plays: 0, scenarios: [], plan: [], planStatus: 'playing', checks: 0 };
  let shownAt = -Infinity;

  /** Show one screen. step: intro, goals, goals-done, plan, plan-done or end (the help tour uses it). */
  const show = (screen) => {
    shownAt = performance.now();
    stage.dataset.step = screen;
    ['intro', 'goals', 'plan', 'end'].forEach((id) => { $(`#${id}`).hidden = id !== screen; });
    $('#progress').hidden = screen === 'intro' || screen === 'end';
    if (screen === 'end' || screen === 'intro') return;
    $('#taskCount').textContent = fill(labels.task, { n: state.task + 1 });
    $$('#progress i').forEach((dot, i) => { dot.className = i === state.task ? 'is-now' : `is-${state.dots[i] || 'todo'}`; });
  };
  const setFeedback = (box, text, look = '') => {
    box.hidden = !text;
    box.textContent = text;
    box.className = look ? `feedback ${look}` : 'feedback';
  };

  /* ==========================================================================
     TASK 1: IS EACH GOAL CLEAR?
     ========================================================================== */

  /** One card. type: clear, or the part that is missing (what, much, when). */
  const makeCard = (type, { name, icon, price }) => {
    const vague = type !== 'clear' && Math.random() < 0.5;
    const phrase = vague ? pick(DATA.vague[type]) : '';
    const amount = type === 'much' ? phrase : rupees(price);
    const purpose = type === 'what' ? phrase : name;
    const time = type === 'when' ? phrase : pick(DATA.times);
    const start = Math.random() < 0.6 ? `${pick(DATA.verbs)} ${amount}`.trim() : `I need ${amount || 'money'}`;
    const reason = DATA.reasons[type];
    return {
      type,
      icon: type === 'what' ? DATA.unknownPurposeIcon : icon,
      text: `“${[start, purpose && `for ${purpose}`, time].filter(Boolean).join(' ')}.”`,
      why: vague ? fill(reason.vague, { phrase }) : reason.why,
      answer: ''
    };
  };

  const openGoals = () => {
    const types = Object.keys(DATA.answers);
    const purposes = shuffle(DATA.purposes);
    state.task = 0;
    state.goalsStatus = 'playing';
    state.cards = shuffle([...types, pick(types), pick(types)]).map((type, i) => makeCard(type, purposes[i]));
    $('#cards').innerHTML = state.cards.map(({ icon, text }, i) => `
      <article class="card" data-card="${i}" aria-label="${fill(labels.goal, { n: i + 1 })}">
        <div class="card-art"><img src="assets/images/${icon}.svg" alt=""></div>
        <h4>${fill(labels.goal, { n: i + 1 })}</h4>
        <p class="quote">${text}</p>
        <div class="answers">
          ${types.map((type) => `<button type="button" data-answer="${type}" aria-pressed="false">${DATA.answers[type]}</button>`).join('')}
        </div>
      </article>`).join('');
    setFeedback($('#goalsFeedback'), '');
    ['#goalsReveal', '#goalsCheck'].forEach((name) => { $(name).hidden = false; });
    $('#goalsNew').hidden = true;
    $('#goalsNext').textContent = labels.skip;
    $('#goalsNext').className = 'btn skip-btn';
    show('goals');
    focus($('#goalsTitle'));
  };

  $('#cards').addEventListener('click', ({ target }) => {
    const button = target.closest('[data-answer]');
    if (!button || state.goalsStatus !== 'playing') return;
    const element = button.closest('.card');
    state.cards[Number(element.dataset.card)].answer = button.dataset.answer;
    $$('[data-answer]', element).forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    element.classList.remove('is-right', 'is-wrong');
    setFeedback($('#goalsFeedback'), '');
  });

  const finishGoals = (status, text, look) => {
    state.goalsStatus = status;
    stage.dataset.step = 'goals-done';
    $$('.card').forEach((element, i) => {
      const { type, why } = state.cards[i];
      element.classList.remove('is-wrong');
      element.classList.toggle('is-right', status === 'solved');
      $('.answers', element).className = 'reason';
      $('.reason', element).innerHTML = `<b>${DATA.answers[type]}</b><p>${why}</p>`;
    });
    setFeedback($('#goalsFeedback'), text, look);
    ['#goalsReveal', '#goalsCheck'].forEach((name) => { $(name).hidden = true; });
    $('#goalsNew').hidden = false;
    $('#goalsNext').textContent = labels.next;
    $('#goalsNext').className = 'btn next-btn';
    focus($('#goalsNext'));
  };

  $('#goalsCheck').addEventListener('click', () => {
    const { cards } = state;
    const { empty, wrong, right } = DATA.goalsFeedback;
    if (cards.some(({ answer }) => !answer)) {
      setFeedback($('#goalsFeedback'), empty, 'is-info');
      return;
    }
    const correct = cards.filter(({ type, answer }) => type === answer).length;
    if (correct === cards.length) {
      finishGoals('solved', right, 'is-right');
      return;
    }
    $$('.card').forEach((element, i) => {
      const good = cards[i].type === cards[i].answer;
      element.classList.toggle('is-right', good);
      element.classList.toggle('is-wrong', !good);
    });
    setFeedback($('#goalsFeedback'), fill(wrong, { n: correct }), 'is-wrong');
  });
  $('#goalsReveal').addEventListener('click', () => finishGoals('shown', DATA.goalsFeedback.shown, 'is-info'));
  $('#goalsNew').addEventListener('click', openGoals);
  $('#goalsNext').addEventListener('click', () => {
    state.dots[0] = state.goalsStatus === 'solved' ? 'solved' : 'passed';
    openPlan(1);
  });

  /* ==========================================================================
     TASKS 2 TO 4: PLAN THE SAVINGS
     ========================================================================== */

  /** Work out the plan: what each goal saves in each month, when it is ready, and each month's total. */
  const work = () => {
    const { goals } = state.scenarios[state.task - 1];
    const totals = {};
    const results = goals.map(({ price, within }, i) => {
      const { on, start, amount } = state.plan[i];
      const saved = {};
      if (!on) return { saved, ready: 0, late: false };
      let month = start;
      for (let left = price; left > 0; left -= amount, month += 1) {
        saved[month] = Math.min(amount, left);
        totals[month] = (totals[month] || 0) + saved[month];
      }
      return { saved, ready: month - 1, late: month - 1 > within };
    });
    return { results, totals };
  };

  const stepper = (name, value, less, more, canLess, canMore, goal) => `
    <div class="stepper" data-stepper="${name}">
      <button type="button" data-by="-1" aria-label="${less}, ${goal}" ${canLess ? '' : 'disabled'}>−</button>
      <p>${labels[name]}<b>${value}</b></p>
      <button type="button" data-by="1" aria-label="${more}, ${goal}" ${canMore ? '' : 'disabled'}>+</button>
    </div>`;

  const drawRows = ({ results }) => {
    const { goals, free } = state.scenarios[state.task - 1];
    const playing = state.planStatus === 'playing';
    $('#rows').innerHTML = goals.map(({ name, icon, price, within, nice }, i) => {
      const { on, start, amount } = state.plan[i];
      const { ready, late } = results[i];
      const open = playing && on;
      const chip = on ? `${fill(labels.ready, { n: ready })}<b>${late ? labels.late : labels.onTime}</b>` : `<b>${labels.notInPlan}</b>`;
      let look = late ? 'is-late' : 'is-on-time';
      if (!on) look = 'is-out';
      return `
        <div class="row ${on ? '' : 'is-left-out'}" data-goal="${i}">
          <img src="assets/images/${icon}.svg" alt="">
          <div class="row-name"><h4>${name}${nice ? `<span>${labels.nice}</span>` : ''}</h4><p>${fill(labels.needed, { money: rupees(price), n: within })}</p></div>
          <button class="toggle" type="button" aria-pressed="${on}" aria-label="${name}: ${on ? labels.inPlan : labels.leftOut}" ${playing ? '' : 'disabled'}>${on ? labels.inPlan : labels.leftOut}</button>
          ${stepper('starts', fill(labels.month, { n: start }), labels.earlier, labels.later, open && start > 1, open && start < within, name)}
          ${stepper('saves', rupees(amount), labels.less, labels.more, open && amount > DATA.amountStep, open && amount < free, name)}
          <p class="chip ${look}">${chip}</p>
        </div>`;
    }).join('');
  };

  const drawChart = ({ results, totals }) => {
    const { goals, free } = state.scenarios[state.task - 1];
    const months = Math.min(16, Math.max(...goals.map(({ within }) => within)) + 1);
    const all = Array.from({ length: months }, (_, i) => i + 1);
    const height = Math.max(free, ...all.map((month) => totals[month] || 0)) * 1.15;
    const part = (amount) => `${(amount / height * 100).toFixed(2)}%`;
    const columns = all.map((month) => {
      const total = totals[month] || 0;
      const bars = results.map(({ saved }, i) => (saved[month] ? `<i class="goal-${i + 1}" style="height: ${part(saved[month])}"></i>` : '')).reverse().join('');
      const dots = goals.map(({ within }, i) => (within === month ? `<i class="goal-${i + 1}"></i>` : '')).join('');
      return `
        <div class="month">
          <div class="bars ${total > free ? 'is-over' : ''}">${total ? `<b>${total / 1000}k</b>` : ''}${bars}</div>
          <p>${month}</p><div class="dots">${dots}</div>
        </div>`;
    });
    $('#chart').innerHTML = `${columns.join('')}<div class="line"><p style="bottom: ${part(free)}">${fill(labels.line, { money: rupees(free) })}</p></div>`;
    $('#legend').innerHTML = goals.map(({ name }, i) => `<span><i class="goal-${i + 1}"></i>${name}</span>`).join('');
  };

  const drawPlan = () => {
    const now = work();
    drawRows(now);
    drawChart(now);
    return now;
  };

  const openPlan = (task) => {
    const { text, free, goals } = state.scenarios[task - 1];
    Object.assign(state, { task, planStatus: 'playing', checks: 0 });
    state.plan = goals.map(({ plan: [start, amount] }) => ({ on: true, start, amount }));
    // each goal's name gets the colour of its row and its bars
    $('#situation').innerHTML = goals.reduce((line, { name }, i) => line.replace(name, `<span class="name-${i + 1}">${name}</span>`), text);
    $('#freeMoney').innerHTML = `${labels.freeMoney} <b>${rupees(free)}</b>`;
    drawPlan();
    setFeedback($('#planFeedback'), '');
    ['#planReveal', '#planCheck'].forEach((name) => { $(name).hidden = false; });
    $('#planNext').textContent = labels.skip;
    $('#planNext').className = 'btn skip-btn';
    show('plan');
    focus($('#situation'));
  };

  $('#rows').addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    const index = Number(button.closest('.row').dataset.goal);
    const goal = state.plan[index];
    const { stepper: name } = button.parentElement.dataset;
    const by = Number(button.dataset.by);
    if (name === 'starts') goal.start += by;
    else if (name === 'saves') goal.amount += by * DATA.amountStep;
    else goal.on = !goal.on;
    drawPlan();
    setFeedback($('#planFeedback'), '');
    // the row was drawn again: keep the focus on the same control
    const row = $(`[data-goal="${index}"]`);
    const same = name ? $(`[data-stepper="${name}"] [data-by="${by}"]`, row) : $('.toggle', row);
    focus(same.disabled ? $(`[data-stepper="${name}"] button:enabled`, row) : same);
  });

  const finishPlan = (status, look) => {
    const { goals, note } = state.scenarios[state.task - 1];
    const words = DATA.planFeedback;
    state.planStatus = status;
    stage.dataset.step = 'plan-done';
    const { results } = drawPlan();
    const lines = [status === 'solved' ? words.works : words.shown];
    results.forEach(({ ready }, i) => { if (ready) lines.push(fill(words.ready, { goal: goals[i].name, n: ready })); });
    if (note && state.plan.some(({ on }) => !on)) lines.push(note);
    setFeedback($('#planFeedback'), lines.join(' '), look);
    ['#planReveal', '#planCheck'].forEach((name) => { $(name).hidden = true; });
    $('#planNext').textContent = state.task < 3 ? labels.next : labels.finish;
    $('#planNext').className = 'btn next-btn';
    focus($('#planNext'));
  };

  $('#planCheck').addEventListener('click', () => {
    const { goals, free } = state.scenarios[state.task - 1];
    const words = DATA.planFeedback;
    const { results, totals } = work();
    const problems = [];
    goals.forEach(({ name, nice }, i) => { if (!nice && !state.plan[i].on) problems.push(fill(words.must, { goal: name })); });
    const late = results.some((result) => result.late);
    goals.forEach(({ name, within }, i) => {
      if (results[i].late) problems.push(fill(words.late, { goal: name, n: results[i].ready, within }));
    });
    const over = Object.keys(totals).map(Number).find((month) => totals[month] > free);
    if (over) problems.push(fill(words.over, { n: over, total: rupees(totals[over]), free: rupees(free) }));
    if (!problems.length) {
      finishPlan('solved', 'is-right');
      return;
    }
    state.checks += 1;
    let hint = '';
    if (over && late) hint = state.checks > 1 ? words.hintBoth : '';
    else if (over) hint = words.hintOver;
    else if (late) hint = words.hintLate;
    setFeedback($('#planFeedback'), [words.notYet, ...problems, hint].join(' ').trim(), 'is-wrong');
  });
  $('#planReveal').addEventListener('click', () => {
    const { goals } = state.scenarios[state.task - 1];
    state.plan = goals.map(({ plan, answer }) => {
      const [start, amount] = answer || plan;
      return { on: Boolean(answer), start, amount };
    });
    finishPlan('shown', 'is-info');
  });
  $('#planNext').addEventListener('click', () => {
    state.dots[state.task] = state.planStatus === 'solved' ? 'solved' : 'passed';
    if (state.task < 3) {
      openPlan(state.task + 1);
    } else {
      show('end');
      focus($('#pointsTitle'));
    }
  });

  /* ==========================================================================
     START AND PLAY AGAIN
     ========================================================================== */

  const play = () => {
    state.dots = [];
    state.scenarios = DATA.levels.map((level) => (state.plays ? pick(level) : level[0]));
    state.plays += 1;
    openGoals();
  };
  $('#startBtn').addEventListener('click', play);
  $('#againBtn').addEventListener('click', play);

  /* ==========================================================================
     INSIGHTS
     ========================================================================== */

  const insights = $('#insights');
  const closeInsights = () => {
    if (insights.hidden) return;
    insights.hidden = true;
    $('#main').inert = false;
    document.body.classList.remove('has-modal');
    focus($('#insightsBtn'));
  };
  $('#insightsBtn').addEventListener('click', () => {
    const lines = /^(plan|end)/.test(stage.dataset.step) ? DATA.doThis.plan : DATA.doThis.goals;
    $('#doThisList').innerHTML = lines.map((line) => `<li>${line}</li>`).join('');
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

  const { intro, points } = DATA;
  const words = {
    '#stepName': labels.step, '#savingTitle': intro.saving.title, '#savingText': intro.saving.text, '#questionsTitle': intro.title,
    '#formula': intro.formula, '#exampleText': intro.example, '#fitsText': intro.fits, '#startBtn': labels.start, '#goalsTitle': labels.goalsTitle,
    '#goalsItext': DATA.goalsFeedback.start, '#planItext': DATA.planFeedback.start,
    '#goalsReveal': labels.reveal, '#goalsCheck': labels.check, '#goalsNew': labels.newSet, '#planReveal': labels.reveal, '#planCheck': labels.check,
    '#chartNote': labels.chartNote, '#pointsTitle': points.title, '#againBtn': labels.again, '#insightsBtn span': labels.insights,
    '#insightsTitle': labels.insights, '#doThis': labels.doThis
  };
  Object.keys(words).forEach((selector) => { $(selector).innerHTML = words[selector]; });
  const [income, expenses, freeMoney] = intro.saving.sum;
  $('#freeMoneySum').innerHTML = `<b>${income}</b>−<b>${expenses}</b>=<b>${freeMoney}</b>`;
  $('#questionList').innerHTML = intro.questions.map(({ title, text, icon }) => `<li><img src="assets/images/${icon}.svg" alt=""><h4>${title}</h4><p>${text}</p></li>`).join('');
  $('#pointsList').innerHTML = points.list.map((point) => `<li>${point}</li>`).join('');
  $('#terms').innerHTML = `<thead><tr><th scope="col">${labels.term}</th><th scope="col">${labels.definition}</th></tr></thead>
    <tbody>${DATA.terms.map(([term, meaning]) => `<tr><th scope="row">${term}</th><td>${meaning}</td></tr>`).join('')}</tbody>`;
  $('#closeBtn').setAttribute('aria-label', labels.close);
  show('intro');
  shownAt = -Infinity;                          // the first tap after loading always counts
});

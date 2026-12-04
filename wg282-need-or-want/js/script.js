'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_INFO;
  const SCREENS = window.WIDGET_SCREENS;
  const TASKS = SCREENS.filter((screen) => screen.taskId);
  const ICONS = {
    scooter: 'scooter.svg', basket: 'grocery.svg', bolt: 'electricity-water.svg',
    health: 'medicine.svg', thread: 'thread.svg', laptop: 'streaming-subscription.svg',
    tv: 'cable-tv.svg', game: 'game-pass.svg', shirt: 'festival-clothes.svg',
    bus: 'weekend-trip.svg', house: 'new-curtains.svg', jar: 'savings-jar.svg',
  };
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const modalStage = $('modal-stage');
  const screens = [...stage.querySelectorAll('.screen')];
  const widgetTitle = document.querySelector('#need-want-widget .wdgetTitle h2');
  const fmt = (value) => `\u20B9${Math.round(value).toLocaleString('en-IN')}`;
  const icon = (name, size = '') => `<span class="ico ${size}"><img src="assets/images/${ICONS[name]}" alt=""></span>`;
  const shuffle = (length) => {
    const order = Array.from({ length }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  };

  /* ==========================================================================
     STAGE, MODAL AND STATE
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

  let lastFocus = null;
  let insightButtonParent = null;
  let insightButtonNextSibling = null;
  let insightButtonWasDisabled = false;
  const modal = $('insightModal');
  const syncModal = () => document.body.classList.toggle('has-modal', !modal.hidden);
  new MutationObserver(syncModal).observe(modal, { attributes: true, attributeFilter: ['hidden'] });
  syncModal();
  const openInsight = () => {
    lastFocus = document.activeElement;
    const buttonRect = lastFocus.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const scale = stageRect.width / 1920;
    modal.hidden = false;
    syncModal();
    if (lastFocus.classList.contains('insights-footer-btn')) {
      insightButtonParent = lastFocus.parentNode;
      insightButtonNextSibling = lastFocus.nextSibling;
      insightButtonWasDisabled = lastFocus.disabled;
      modalStage.appendChild(lastFocus);
      lastFocus.classList.add('is-modal-anchor');
      lastFocus.disabled = true;
      lastFocus.style.left = `${(buttonRect.left - stageRect.left) / scale - 12}px`;
      lastFocus.style.top = `${(buttonRect.top - stageRect.top) / scale - 32}px`;
    }
    const card = modal.querySelector('.modal-card');
    const cardWidth = card.offsetWidth;
    const cardHeight = card.offsetHeight;
    const buttonLeft = (buttonRect.left - stageRect.left) / scale;
    const buttonTop = (buttonRect.top - stageRect.top) / scale;
    const left = Math.max(24, Math.min(1920 - cardWidth - 24, buttonLeft));
    const top = Math.max(24, buttonTop - cardHeight);
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
    $('insightClose').focus();
  };
  const closeInsight = () => {
    modal.hidden = true;
    syncModal();
    if (insightButtonParent && lastFocus && document.body.contains(insightButtonParent)) {
      insightButtonParent.insertBefore(lastFocus, insightButtonNextSibling && insightButtonNextSibling.parentNode === insightButtonParent ? insightButtonNextSibling : null);
      lastFocus.classList.remove('is-modal-anchor');
      lastFocus.style.removeProperty('left');
      lastFocus.style.removeProperty('top');
      lastFocus.disabled = insightButtonWasDisabled;
      insightButtonParent = null;
      insightButtonNextSibling = null;
    }
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  };
  $('insightBtn').addEventListener('click', openInsight);
  $('insightClose').addEventListener('click', closeInsight);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeInsight();
    if (event.key === 'Tab' && !modal.hidden) {
      event.preventDefault();
      $('insightClose').focus();
    }
  });
  $('insightBody').innerHTML = DATA.insight;
  $('widgetSubtitle').textContent = DATA.subtitle;

  const fresh = () => ({ index: 0, task: {}, solved: new Set(), revealed: new Set(), feedback: {} });
  let state = fresh();
  const taskState = () => {
    const index = state.index;
    if (!state.task[index]) {
      const screen = SCREENS[index];
      if (screen.t === 'pick') state.task[index] = { selected: new Set(), order: shuffle(screen.items.length) };
      else if (screen.t === 'mc') state.task[index] = { choice: null, order: shuffle(screen.opts.length) };
      else if (screen.t === 'alloc') {
        const values = {};
        screen.lines.forEach((line) => { values[line.k] = line.start; });
        state.task[index] = { values };
      } else state.task[index] = {};
    }
    return state.task[index];
  };
  const locked = () => state.solved.has(state.index) || state.revealed.has(state.index);
  const setFeedback = (kind, message) => { state.feedback[state.index] = { kind, message }; };
  const clearFeedback = () => { delete state.feedback[state.index]; };
  const feedback = (defaultText, extraClass = '') => {
    const item = state.feedback[state.index] || { kind: '', message: defaultText };
    return `<div class="feedback ${item.kind} ${extraClass}" role="status" aria-live="polite">${item.message}</div>`;
  };
  const taskHead = (screen) => {
    return `<div class="count">Task ${screen.taskNumber} of ${TASKS.length}</div><h2 class="q">${screen.q}</h2><div class="todo"><b>${screen.instructionLabel}</b>${screen.instruct}</div>`;
  };
  const actions = (kind) => {
    const choiceMade = kind === 'mc' && taskState().choice !== null;
    const advanced = locked() || choiceMade;
    const nextText = advanced ? (state.index === SCREENS.length - 2 ? 'Finish' : 'Next') : 'Skip';
    const disabled = locked() ? ' disabled' : '';
    return `<div class="actions"><div class="actions-left"></div><div class="actions-middle"><button class="btn" type="button" data-act="reveal"${disabled}>Reveal answer</button>${kind === 'mc' ? '' : `<button class="btn" type="button" data-act="check"${disabled}>Check my answer</button>`}</div><div class="actions-right"><button class="btn primary" type="button" data-act="next">${nextText}</button></div></div>`;
  };
  const updateDots = () => {
    $('progressDots').innerHTML = TASKS.map((task, n) => {
      const index = n + 2;
      const cls = state.solved.has(index) ? 'solved' : state.revealed.has(index) ? 'shown' : '';
      return `<span class="dot ${cls} ${index === state.index ? 'now' : ''}" aria-label="Task ${n + 1}: ${cls || (index === state.index ? 'current' : 'not done')}"></span>`;
    }).join('');
  };

  /* ==========================================================================
     FAMILY ART AND SCREEN RENDERERS
     ========================================================================== */

  const family = () => '<img class="family-hero" src="assets/images/family.svg" alt="Ria�s family together">';

  const renderIntro = (screen) => `<div class="card ctx"><div class="scene">${family()}<div class="chipline"><span class="pill">${screen.chips[0]}</span></div></div><div class="ctxtext"><div class="blk"><div class="bl">Who</div><p>${screen.who}</p></div><div class="blk"><div class="bl">Your job</div><p>${screen.job}</p></div><div class="blk"><div class="bl">You will learn to</div><p>${screen.learn}</p></div><button class="btn primary big" type="button" data-act="next">Start</button></div></div>`;
  const renderExample = (screen) => `<div class="card warmc"><div class="count">Worked example</div><h2 class="q">${screen.title}</h2><div class="wu exg"><div class="wex">${icon(screen.icon, 'lg')}<div class="bl">The situation</div>${screen.sit}</div><div class="wpts"><div class="bl">How to work it out</div><ol>${screen.steps.map((step) => `<li>${step}</li>`).join('')}</ol></div></div><div class="actions"><div class="actions-left"></div><div class="actions-middle"></div><div class="actions-right"><button class="btn primary big" type="button" data-act="next">Start the tasks</button></div></div></div>`;
  const pickTotal = (screen, task) => [...task.selected].reduce((sum, id) => sum + screen.items.find((item) => item.id === id).annualAmount, 0);
  const renderPick = (screen) => {
    const task = taskState();
    const total = pickTotal(screen, task);
    const cards = task.order.map((id) => {
      const item = screen.items.find((entry) => entry.id === id);
      const cut = task.selected.has(id);
      return `<button class="pk ${cut ? 'sel' : ''}" type="button" data-act="pick" data-i="${id}"${locked() ? ' disabled' : ''}>${icon(item.icon)}<span class="pn">${item.name}</span><span class="pa">${item.displayCost}</span></button>`;
    }).join('');
    const status = state.feedback[state.index] ? feedback('', 'compact') : '';
    return `<div class="card">${taskHead(screen)}<div class="pgrid">${cards}</div><div class="freed"><span>${screen.meter}</span><div class="meter"><i style="width:${Math.min(100, total / screen.target * 100)}%"></i></div><b>${fmt(total)} of ${fmt(screen.target)}</b></div>${status}${actions('pick')}</div>`;
  };
  const bestIndex = (screen) => screen.opts.findIndex((option) => option.best);
  const renderMc = (screen) => {
    const task = taskState();
    const chosen = task.choice;
    const best = bestIndex(screen);
    const chips = screen.ctx.map((row) => `<span class="cchip"><i>${row[0]}</i><b>${row[1]}</b></span>`).join('');
    const bubble = screen.quote ? `<div class="bubble">${icon(screen.quote.icon, 'sm')}<p><b>${screen.quote.who}:</b> ${screen.quote.text}</p></div>` : '';
    const options = task.order.map((i) => {
      const cls = chosen === i ? (i === best ? 'good' : 'poor') : (chosen !== null && i === best ? 'best' : '');
      return `<button class="opt ${cls}" type="button" data-act="option" data-i="${i}"${chosen !== null ? ' disabled' : ''}>${screen.opts[i].t}</button>`;
    }).join('');
    const status = state.feedback[state.index] ? feedback('', 'compact') : '';
    return `<div class="card">${taskHead(screen)}<div class="ctxrow">${chips}</div>${bubble}<div class="opts">${options}</div>${status}${actions('mc')}</div>`;
  };

  const budgetTotal = (screen, values) => screen.fixed.reduce((sum, item) => sum + item.a, 0)
    + screen.lines.reduce((sum, line) => sum + values[line.k], 0);
  const budgetChecks = (values, total) => [
    { met: values.groc >= 9000 && values.elec >= 2500 && values.med >= 1200 && values.cloth >= 2000,
      message: `These needs are below their minimum: ${[['groc', 'Groceries', 9000], ['elec', 'Electricity and water', 2500], ['med', 'Dadi\u2019s medicines', 1200], ['cloth', 'Mummy\u2019s cloth and thread', 2000]].filter((row) => values[row[0]] < row[2]).map((row) => row[1]).join(', ')}.` },
    { met: total <= 34000, message: `The plan is ${fmt(total - 34000)} over income. Reduce a want or the savings.` },
    { met: values.save >= 2000, message: 'Emergency savings are below \u20B92,000.' },
    { met: values.fest + values.trip <= 3000,
      message: `The two wants add up to ${fmt(values.fest + values.trip)}, which is more than ?3,000.` },
  ];
  const renderAlloc = (screen) => {
    const values = taskState().values;
    const total = budgetTotal(screen, values);
    const span = Math.max(total, screen.income);
    const fixed = screen.fixed.reduce((sum, item) => sum + item.a, 0);
    const segment = (amount, color, label) => `<div class="seg ${color}" style="width:${amount / span * 100}%;${color === 'free' ? '' : `background:var(--k${color});`}${color === 2 ? 'color:var(--on-amber);' : ''}" title="${label} ${fmt(amount)}">${amount / span > .08 ? fmt(amount) : ''}</div>`;
    const pieces = segment(fixed, '0', 'Fixed costs') + screen.lines.map((line) => segment(values[line.k], line.c, line.n)).join('')
      + (total < screen.income ? segment(screen.income - total, 'free', 'Not yet planned') : '');
    const marker = total > screen.income ? `<div class="mark" style="left:${screen.income / span * 100}%"></div>` : '';
    const summary = total > screen.income ? `Planned ${fmt(total)}. Over income by ${fmt(total - screen.income)}.`
      : total < screen.income ? `Planned ${fmt(total)}. Not yet planned: ${fmt(screen.income - total)}.`
        : `Planned ${fmt(total)}. Income fully planned.`;
    const legend = `<span><i style="background:var(--k0)"></i>Fixed costs</span>` + screen.lines.map((line) => `<span><i style="background:var(--k${line.c})"></i>${line.n}</span>`).join('');
    const fixedPills = screen.fixed.map((item) => `<span>${item.n} ${fmt(item.a)}</span>`).join('');
    const rows = screen.lines.map((line) => `<div class="arow"><div class="nm">${icon(line.icon, 'sm')}<div>${line.n}<small>${line.note || `Minimum ${fmt(line.min)}`}</small></div></div><button class="stp minus" type="button" data-act="adjust" data-key="${line.k}" data-d="-1" aria-label="Reduce ${line.n}"${locked() || values[line.k] <= 0 ? ' disabled' : ''}>-</button><div class="amt">${fmt(values[line.k])}</div><button class="stp" type="button" data-act="adjust" data-key="${line.k}" data-d="1" aria-label="Increase ${line.n}"${locked() || values[line.k] >= 40000 ? ' disabled' : ''}>+</button></div>`).join('');
    const checks = budgetChecks(values, total).map((result, i) => `<div class="chk ${result.met ? 'met' : 'not'}"><em>${result.met ? 'Met' : 'Not yet'}</em><span>${['Every need is at or above its minimum.', 'The plan does not go over this month\u2019s income of \u20B934,000.', 'Emergency savings stay at \u20B92,000 or more.', 'Festival clothes and the weekend trip together are at most \u20B93,000.'][i]}</span></div>`).join('');
    return `<div class="card">${taskHead(screen)}<div class="stackwrap"><div class="track" role="img" aria-label="Income ${fmt(screen.income)}. ${summary}">${pieces}${marker}</div><div class="stackinfo ${total > screen.income ? 'bad' : total === screen.income ? 'ok' : ''}"><span>Income ${fmt(screen.income)}</span><span>${summary}</span></div><div class="legend">${legend}</div></div><div class="agrid"><div class="lines"><div class="fixedrow"><span>Fixed, cannot change:</span>${fixedPills}</div>${rows}</div><div class="side"><h3>Your plan must meet these checks</h3>${checks}${feedback('Move money with + and -, then check.')}</div></div>${actions('alloc')}</div>`;
  };
  const renderClosing = (screen) => `<div class="card warmc closing"><h2 class="q">${screen.title}</h2><div class="closing-main"><div class="endhero">${family()}</div><div class="endpts"><div class="bl">Points to remember</div><ul class="answer-details">${screen.points.map((point) => `<li>${point}</li>`).join('')}</ul></div></div><div class="reflect"><p>${screen.lines[0]}</p><p class="score">Solved on your own: ${state.solved.size} of 6.${state.revealed.size ? ` Answers revealed: ${state.revealed.size}.` : ''}</p></div><div class="actions"><div class="actions-left"></div><div class="actions-middle"><button class="btn primary" type="button" data-act="restart">Start again</button></div><div class="actions-right"></div></div></div>`;

  const render = () => {
    const screen = SCREENS[state.index];
    const section = screens[state.index];
    let html = '';
    if (screen.t === 'context') html = renderIntro(screen);
    else if (screen.t === 'ex') html = renderExample(screen);
    else if (screen.t === 'pick') html = renderPick(screen);
    else if (screen.t === 'mc') html = renderMc(screen);
    else if (screen.t === 'alloc') html = renderAlloc(screen);
    else html = renderClosing(screen);
    widgetTitle.textContent = screen.t === 'end' ? 'Identifying Expenses- Needs or Wants' : DATA.title;
    section.innerHTML = html;
    if (state.index === 7) {
      const first = section.querySelector('.stackwrap');
      const second = section.querySelector('.agrid');
      const panel = document.createElement('div');
      panel.className = 'budget-panel';
      first.before(panel);
      panel.append(first, second);
    }
    if (state.index !== 0 && screen.t !== 'ex') {
      const left = section.querySelector('.actions-left');
      left.innerHTML = '<button class="how-btn" type="button" data-tour-open aria-label="How to play"><span class="help-mark" aria-hidden="true">?</span>Help</button><button class="insights-footer-btn" type="button"><span class="insights-glass" aria-hidden="true"></span>Insights</button>';
      left.querySelector('.insights-footer-btn').addEventListener('click', openInsight);
    }
    screens.forEach((node, i) => node.classList.toggle('is-active', i === state.index));
    updateDots();
  };
  const showScreen = (index) => {
    state.index = Math.max(0, Math.min(SCREENS.length - 1, index));
    render();
  };

  /* ==========================================================================
     INTERACTION
     ========================================================================== */

  const checkPick = () => {
    const screen = SCREENS[state.index];
    const task = taskState();
    const needs = [...task.selected].map((i) => screen.items[i]).filter((item) => item.k === 'need');
    const total = pickTotal(screen, task);
    if (needs.length) setFeedback('bad', `Not yet. ${needs.map((item) => `<b>${item.name}:</b> ${item.cons}`).join('<br>')}`);
    else if (total < screen.target) setFeedback('warn', `${fmt(screen.target - total)} still to free. Choose another spend to cut.`);
    else {
      state.solved.add(state.index);
      setFeedback('ok', screen.okText);
    }
  };
  const checkAlloc = () => {
    const screen = SCREENS[state.index];
    const values = taskState().values;
    const failures = budgetChecks(values, budgetTotal(screen, values)).filter((result) => !result.met);
    if (failures.length) setFeedback('bad', `Not yet. ${failures.map((result) => result.message).join(' ')}`);
    else {
      state.solved.add(state.index);
      setFeedback('ok', screen.okText);
    }
  };
  stage.addEventListener('click', (event) => {
    const button = event.target.closest('[data-act]');
    if (!button || button.disabled) return;
    const act = button.dataset.act;
    const screen = SCREENS[state.index];
    const task = taskState();
    if (act === 'next') { showScreen(state.index + 1); return; }
    if (act === 'restart') { state = fresh(); showScreen(0); return; }
    if (act === 'pick' && !locked()) {
      const i = Number(button.dataset.i);
      if (task.selected.has(i)) task.selected.delete(i);
      else task.selected.add(i);
      clearFeedback();
    } else if (act === 'option' && task.choice === null) {
      const i = Number(button.dataset.i);
      task.choice = i;
      const option = screen.opts[i];
      if (option.best) {
        state.solved.add(state.index);
        setFeedback('ok', `Strongest choice. ${option.why}`);
      } else {
        const best = screen.opts[bestIndex(screen)];
        setFeedback('bad', `Not the strongest choice. ${option.why} A stronger choice was: "${best.t}"`);
      }
    } else if (act === 'adjust' && !locked()) {
      const key = button.dataset.key;
      const value = task.values[key] + Number(button.dataset.d) * screen.step;
      if (value >= 0 && value <= 40000) task.values[key] = value;
      clearFeedback();
    } else if (act === 'check' && !locked()) {
      if (screen.t === 'pick') checkPick();
      if (screen.t === 'alloc') checkAlloc();
    } else if (act === 'reveal' && !locked()) {
      if (screen.t === 'pick') {
        task.selected = new Set(screen.sample);
        setFeedback('info', `One workable choice is shown. ${screen.sampleText}`);
      } else if (screen.t === 'mc') {
        const best = bestIndex(screen);
        task.choice = best;
        setFeedback('info', `Answer shown. ${screen.opts[best].why}`);
      } else if (screen.t === 'alloc') {
        task.values = { ...screen.sample };
        setFeedback('info', screen.sampleText);
      }
      state.revealed.add(state.index);
    } else return;
    const focusSelector = act === 'pick' ? `[data-act="pick"][data-i="${button.dataset.i}"]`
      : act === 'adjust' ? `[data-act="adjust"][data-key="${button.dataset.key}"][data-d="${button.dataset.d}"]`
        : act === 'check' && !locked() ? '[data-act="check"]' : '[data-act="next"]';
    render();
    const focusTarget = screens[state.index].querySelector(focusSelector);
    if (focusTarget && !focusTarget.disabled) focusTarget.focus({ preventScroll: true });
    else screens[state.index].querySelector('[data-act="next"]')?.focus({ preventScroll: true });
  });

  render();
});

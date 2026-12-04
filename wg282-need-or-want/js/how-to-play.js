'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const tour = $('#tour');
  const spot = $('#tourSpot');
  const card = $('#tourCard');
  const demo = $('#tourDemo');
  const target = (selector) => {
    const section = $('.screen.is-active');
    return section ? $(selector, section) : null;
  };
  const STEPS = {
    'screen-example': [
      ['Read the situation', 'The family must save this year. Compare Roy’s and Dadi’s suggestions.', '.wex'],
      ['Work through the reasons', 'The six steps show how to count yearly cost and the cost of waiting.', '.wpts'],
      ['Start the tasks', 'Use Start the tasks when you are ready to try the decisions yourself.', '.actions .btn'],
    ],
    'screen-task-1': [
      ['Read the saving goal', 'Free ₹15,000 over twelve months without cutting a need.', '.q'],
      ['Tap a spend', 'Tap a card to cut it. Tap again to put it back.', '.pgrid .pk'],
      ['Watch the yearly total', 'The meter counts the full year. A cut monthly card shows its yearly amount.', '.freed'],
      ['Check or reveal', 'Check my answer allows another try. Reveal answer shows one workable choice.', '.actions'],
    ],
    'screen-task-2': [
      ['Read the facts', 'Compare the medicine cost with the possible hospital bill.', '.ctxrow'],
      ['Read Roy’s suggestion', 'Think about what can happen if the medicines are skipped.', '.bubble'],
      ['Choose once', 'Tap the strongest option. Your first choice is final.', '.opts'],
    ],
    'screen-task-3': [
      ['Read the facts', 'The scooter takes Papa to work each day.', '.ctxrow'],
      ['Judge the reasons', 'Choose the reason that fits this family’s needs.', '.opts'],
      ['Choose once', 'Tap one option. Your first choice is final.', '.opts .opt'],
    ],
    'screen-task-4': [
      ['Read the costs', 'Compare the repair price with orders lost while waiting.', '.ctxrow'],
      ['Read Mummy’s suggestion', 'Think about the income the machine helps earn.', '.bubble'],
      ['Choose once', 'Tap the strongest option. Your first choice is final.', '.opts'],
    ],
    'screen-task-5': [
      ['Read the amounts', 'A monthly subscription repeats across the year.', '.ctxrow'],
      ['Judge the reasons', 'Choose the reason that counts the full cost and the family’s priorities.', '.opts'],
      ['Choose once', 'Tap one option. Your first choice is final.', '.opts .opt'],
    ],
    'screen-task-6': [
      ['Read the new income', 'Last month’s plan is over this month’s ₹34,000 income.', '.stackwrap'],
      ['Move money', 'Use plus and minus to change one line by ₹100.', '.arow'],
      ['Meet all four checks', 'The check pills update as you change the plan.', '.chk'],
      ['Check your plan', 'Check my answer tests all four checks together.', '.actions'],
    ],
    'screen-closing': [
      ['Review the ideas', 'Read the points to remember about needs, wants, costs and priorities.', '.endpts'],
      ['Think about home', 'Use the reflection to compare how a need can change by person.', '.reflect'],
      ['Start again', 'The score counts tasks solved on your own. Start again resets the tasks.', '.actions .btn'],
    ],
  };
  let steps = [];
  let stepIndex = 0;
  let opener = null;

  const stopDemo = () => { demo.innerHTML = ''; };
  const place = () => {
    const selector = steps[stepIndex][2];
    const element = target(selector);
    const rect = element ? element.getBoundingClientRect() : null;
    if (rect) {
      spot.hidden = false;
      Object.assign(spot.style, {
        left: `${rect.left - 10}px`, top: `${rect.top - 10}px`,
        width: `${rect.width + 20}px`, height: `${rect.height + 20}px`,
      });
    } else spot.hidden = true;
    const width = card.offsetWidth;
    const height = card.offsetHeight;
    const margin = 16;
    let x = rect ? rect.left + rect.width / 2 - width / 2 : (innerWidth - width) / 2;
    let y = rect && rect.bottom + height + margin < innerHeight ? rect.bottom + margin
      : rect && rect.top - height - margin > 0 ? rect.top - height - margin
        : (innerHeight - height) / 2;
    x = Math.max(margin, Math.min(innerWidth - width - margin, x));
    y = Math.max(margin, Math.min(innerHeight - height - margin, y));
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
  };
  const showStep = (index) => {
    stepIndex = index;
    tour.classList.toggle('is-answer-step', /check|reveal/i.test(steps[index][0]));
    stopDemo(); 
    const [title, description] = steps[index];  
    $('#tourCount').textContent = `Step ${index +  1} of ${steps.length}`;
    $('#tourTitle').textContent = title;  
    $('#tourText').textContent = description;
    $('#tourBack').hidden = index === 0;
    $('#tourNext').textContent = index === steps.length - 1 ? 'Start playing' : 'Next';
    $('#tourDots').innerHTML = steps.map((_, i) => `<i class="${i === index ? 'on' : ''}"></i>`).join('');
    place();
    const element = target(steps[index][2]);
    if (element && element.matches('button, .pk, .opt, .arow, .actions, .opts')) {
      const rect = element.getBoundingClientRect();
      const hand = document.createElement('div');
      hand.className = 'tour-hand';
      hand.style.left = `${rect.left + Math.min(70, rect.width / 2)}px`;
      hand.style.top = `${rect.top + Math.min(45, rect.height / 2)}px`;
      hand.setAttribute('aria-hidden', 'true');
      hand.innerHTML = '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" fill="#fff2e1" stroke="#44200e" stroke-width="1.4" stroke-linejoin="round"/></svg>';
      demo.appendChild(hand);
    }
  };
  const open = (button) => {
    const section = $('.screen.is-active');
    if (!section || !STEPS[section.id]) return;
    opener = button;
    steps = STEPS[section.id];
    tour.classList.add('is-open');
    tour.setAttribute('aria-hidden', 'false');
    showStep(0);
    $('#tourNext').focus();
  };
  const close = () => {
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    stopDemo();
    if (opener && document.body.contains(opener)) opener.focus();
  };
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tour-open]');
    if (button) open(button);
  });
  $('#tourSkip').addEventListener('click', close);
  $('#tourBack').addEventListener('click', () => { if (stepIndex > 0) showStep(stepIndex - 1); });
  $('#tourNext').addEventListener('click', () => {
    if (stepIndex < steps.length - 1) showStep(stepIndex + 1);
    else close();
  });
  document.addEventListener('keydown', (event) => {
    if (!tour.classList.contains('is-open')) return;
    if (event.key === 'Escape') { event.stopImmediatePropagation(); close(); }
    if (event.key === 'ArrowRight') $('#tourNext').click();
    if (event.key === 'ArrowLeft' && stepIndex > 0) $('#tourBack').click();
    if (event.key === 'Tab') {
      const buttons = $$('#tourCard button').filter((button) => !button.hidden);
      const current = buttons.indexOf(document.activeElement);
      const next = event.shiftKey ? (current + buttons.length - 1) % buttons.length : (current + 1) % buttons.length;
      event.preventDefault();
      buttons[next].focus();
    }
  }, true);
  window.addEventListener('resize', () => {
    if (tour.classList.contains('is-open')) place();
  });
});

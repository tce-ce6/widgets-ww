(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const tour = $('#tour'), spot = $('#tourSpot'), card = $('#tourCard'), help = $('#help-btn');
  let index = 0, steps = [];

  function rect(el) {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width && r.height ? r : null;
  }

  function place(r) {
    const margin = 16, cw = card.offsetWidth, ch = card.offsetHeight;
    let left = (innerWidth - cw) / 2;
    let top = r ? r.bottom + 20 : (innerHeight - ch) / 2;
    if (top + ch > innerHeight - margin) top = r ? r.top - ch - 20 : margin;
    card.style.left = `${Math.max(margin, Math.min(innerWidth - cw - margin, left))}px`;
    card.style.top = `${Math.max(margin, Math.min(innerHeight - ch - margin, top))}px`;
  }

  function go(i) {
    index = i;
    const step = steps[i];
    const r = step.target();
    if (r) {
      spot.hidden = false;
      Object.assign(spot.style, { left: `${r.left - 10}px`, top: `${r.top - 10}px`, width: `${r.width + 20}px`, height: `${r.height + 20}px` });
    } else spot.hidden = true;
    $('#tourCount').textContent = `Step ${i + 1} of ${steps.length}`;
    $('#tourTitle').textContent = step.title;
    $('#tourText').innerHTML = step.text;
    $('#tourBack').hidden = i === 0;
    $('#tourNext').textContent = i === steps.length - 1 ? 'Got it' : 'Next';
    $('#tourDots').innerHTML = steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    place(r);
  }

  function open() {
    const stage = window.CC ? window.CC.stage() : 'play';
    const common = [{ title: 'Need help again?', text: 'Tap <b>Help</b> whenever you want to see these steps.', target: () => rect(help) }];
    if (stage === 'home') {
      steps = [
        { title: 'Open the counter', text: 'Read the instructions, then tap <b>Open the counter</b> to begin.', target: () => rect($('#openBtn')) }
      ];
    } else if (stage === 'end') {
      steps = [
        { title: 'Review the messages', text: 'The messages are sorted into <b>Personal</b> and <b>Mass</b> communication.', target: () => rect($('.summary-cols')) },
        { title: 'Play again', text: 'Tap <b>Play again</b> to start with a fresh set of messages.', target: () => rect($('#againBtn')) }
      ];
    } else {
      const instrumentSelected = !$('#choicesGrid').hidden;
      steps = [
        { title: 'Read the message', text: 'Read what the customer wants to communicate and who should receive it.', target: () => rect($('#speechBubble')) },
        { title: 'Choose an instrument', text: 'Tap the instrument that can carry this message. Wrong choices give you a hint.', target: () => rect($('#toolsGrid')) },
        { title: 'Choose the communication type', text: 'Decide whether the message reaches one person or many people at the same time.', target: () => rect($('#choicesGrid')) },
        { title: 'Move to Step 2 of the communication', text: 'Choosing the correct instrument moves you to Step 2. Decide whether this is personal or mass communication. You can use Insights for a reminder.', target: () => !instrumentSelected ? rect($('#stepLabel')) : null },
        { title: 'Move to the next customer', text: 'After a correct answer, tap <b>Next customer</b>. You can use <b>Insights</b> for a reminder.', target: () => rect($('#playNav')) }
      ];
    }
    steps = steps.concat(common).filter(s => s.target());
    tour.classList.add('is-open');
    tour.setAttribute('aria-hidden', 'false');
    go(0);
  }

  function close() {
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
  }
  $('#tourSkip').addEventListener('click', close);
  $('#tourBack').addEventListener('click', () => { if (index > 0) go(index - 1); });
  $('#tourNext').addEventListener('click', () => { index < steps.length - 1 ? go(index + 1) : close(); });
  help.addEventListener('click', open);
  document.addEventListener('keydown', event => {
    if (!tour.classList.contains('is-open')) return;
    if (event.key === 'Escape') close();
  });
  window.addEventListener('resize', () => { if (tour.classList.contains('is-open')) go(index); });
})();

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.WIDGET_DATA;
  const { stops, arrival, parts, guidebook, workshop, railing, souvenir } = DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stage = $('#stage');
  const scene = $('#scene');
  const side = $('#side');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const focus = (element) => element?.focus({ preventScroll: true });
  /* The widget font has no ṇ, ḍ or ṣ: a word with one of them is set as a whole in a font that has them. */
  const spell = (text) => text.replace(/[\p{L}\p{M}]*[ṇḍṣ][\p{L}\p{M}]*/gu, '<span class="term">$&</span>');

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

  const ORDER = Object.keys(stops);
  const PUNCHED = ORDER.slice(1, -1);            // the five stops with a hole on the ticket
  const fresh = () => ({
    stop: 'welcome', seen: new Set(['welcome']), done: new Set(),
    tried: [],                                   // arrival: the options tapped
    named: 0,                                    // parts: how many are lit
    fixed: [], checked: [], open: '',            // guidebook: words put right, words that were right, the open word
    carved: 0,                                   // workshop: panels carved
    claims: 0                                    // railing: claims judged
  });
  let state = fresh();
  let shownAt = -Infinity;
  let timers = [];
  const later = (task, time) => { timers.push(setTimeout(task, time)); };
  const stopTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  /** Show a message under the activity and read it out. */
  const tell = (html, look = '') => {
    const box = $('#feedback');
    box.className = `feedback ${look}`.trim();
    box.innerHTML = spell(html);
    $('#say').textContent = box.textContent;
  };
  const shake = (element) => {
    element.classList.remove('is-shaking');
    void element.offsetWidth;
    element.classList.add('is-shaking');
  };

  /* ==========================================================================
     TABS, TICKET AND BUTTONS
     ========================================================================== */

  const drawFrame = () => {
    const { stop, seen, done } = state;
    $('#trail').innerHTML = ORDER.map((name) => {
      const past = name === 'welcome' ? stop !== 'welcome' || seen.size > 1 : done.has(name);
      return `<button type="button" data-stop="${name}" class="${past ? 'is-done' : ''}" ${name === stop ? 'aria-current="step"' : ''}>${stops[name].name}</button>`;
    }).join('');
    $('#holes').innerHTML = PUNCHED.map((name) => `<li class="${done.has(name) ? 'is-punched' : ''}">${stops[name].name}</li>`).join('');
    $('#backBtn').disabled = stop === 'welcome';
    $('#nextBtn').hidden = stop === 'souvenir';
    $('#nextBtn').classList.toggle('is-ready', done.has(stop));
  };

  /** The end of a stop: the ticket flies in and drops into the footer. */
  const finish = (name) => {
    if (state.done.has(name)) return;
    state.done.add(name);
    const punch = $('#punch');
    $('span', punch).textContent = fill(DATA.ticket.punched, { name: stops[name].name });
    $('#say').textContent += ` ${$('span', punch).textContent}`;
    punch.hidden = false;
    later(() => {
      punch.hidden = true;
      drawFrame();
    }, calm.matches ? 1200 : 2400);
  };

  const go = (name) => {
    stopTimers();
    // A ticket still in the air is already in the footer when the learner moves on.
    $('#punch').hidden = true;
    if (state.named === parts.clues.length) state.done.add('parts');
    if (state.carved === workshop.orders.length) state.done.add('workshop');
    shownAt = performance.now();
    state.stop = name;
    state.open = '';
    const first = !state.seen.has(name);
    state.seen.add(name);
    const { site, text } = stops[name];
    $('#strip').innerHTML = `${site ? `<b class="site">${site}</b>` : ''}<span>${text}</span>`;
    const last = name === 'souvenir';
    scene.hidden = last;
    side.hidden = last;
    $('#souvenir').hidden = !last;
    scene.className = `scene is-${name}`;
    side.className = `side is-${name}`;
    stage.dataset.step = name;
    $('#say').textContent = '';
    drawFrame();
    SCREENS[name](first);
  };

  $('#trail').addEventListener('click', ({ target }) => {
    const tab = target.closest('[data-stop]');
    if (!tab) return;
    go(tab.dataset.stop);
    focus($('#trail [aria-current]'));
  });
  $('#backBtn').addEventListener('click', () => go(ORDER[ORDER.indexOf(state.stop) - 1]));
  $('#nextBtn').addEventListener('click', () => go(ORDER[ORDER.indexOf(state.stop) + 1]));

  /* ==========================================================================
     WELCOME AND ARRIVAL
     ========================================================================== */

  const welcomeScreen = () => {
    const { title, note, begin, disclaimer } = DATA.welcome;
    scene.innerHTML = '<img src="assets/images/intro.png" alt="">';
    side.innerHTML = `
      <h3>${title}</h3>
      <ol class="route">${ORDER.map((name) => `<li>${stops[name].name}</li>`).join('')}</ol>
      <p class="note">${note}</p>
      <button class="pill dark" id="beginBtn" type="button">${begin}</button>
      <p class="note small">${disclaimer}</p>`;
    $('#beginBtn').addEventListener('click', () => go('arrival'));
  };

  const arrivalScreen = (first) => {
    scene.innerHTML = `<img class="${first ? 'is-dawning' : ''}" src="assets/images/arrival.png" alt="">`;
    side.innerHTML = `
      <h3 id="question" tabindex="-1">${arrival.question}</h3>
      <div class="options" id="options">${arrival.options.map(({ text }, i) => `<button type="button" data-option="${i}">${text}</button>`).join('')}</div>
      <p class="feedback" id="feedback"></p>
      <button class="pill dark" id="revealBtn" type="button">${arrival.reveal}</button>`;
    const correct = arrival.options.findIndex((option) => option.correct);
    const solve = () => {
      $$('#options button').forEach((button) => { button.disabled = true; });
      $(`[data-option="${correct}"]`).classList.add('is-right');
      $('#revealBtn').hidden = true;
      tell(arrival.options[correct].feedback, 'is-right');
    };
    const answer = (index) => {
      if (index === correct) {
        solve();
        finish('arrival');
        focus($('#nextBtn'));
        return;
      }
      state.tried.push(index);
      $(`[data-option="${index}"]`).classList.add('is-wrong');
      tell(arrival.options[index].feedback, 'is-wrong');
    };
    state.tried.forEach((index) => $(`[data-option="${index}"]`).classList.add('is-wrong'));
    if (state.done.has('arrival')) solve();
    $('#options').addEventListener('click', ({ target }) => {
      const button = target.closest('[data-option]');
      if (button) answer(Number(button.dataset.option));
    });
    $('#revealBtn').addEventListener('click', () => answer(correct));
    focus($('#question'));
  };

  /* ==========================================================================
     NAME THE PARTS
     ========================================================================== */

  /* The outline of each part, in stage pixels. The dome and the walkway leave out the middle gateway. */
  const SHAPES = {
    lower: 'M73 880V832H172V838H538V842H684V838H1057V832H1155V880Z',
    vedika: 'M173 739H538V838H176V754H173ZM684 739H1056V754H1053V838H684Z',
    upper: 'M316 652H909V688L924 690L957 740H270L303 690L316 688ZM538 652V740H684V652Z',
    anda: 'M343 653C352 560 420 470 540 454V412H568V316H656V412H688V454C806 470 868 560 879 653ZM508 536V647H538V653H684V647H716V536Z',
    torana: 'M508 536H716V647H684V738H690V842H532V738H538V647H508ZM90 568H238V690H213V739H142V836H116V690H90ZM990 568H1138V690H1113V836H1087V739H1017V690H990Z'
  };
  /* The place of each name [left, top] and its line, from the name to the part. */
  const LABELS = {
    anda: [840, 404, 'M870 450L796 510'], torana: [960, 474, 'M1034 520L1034 604'], upper: [112, 474, 'M240 520L302 712'],
    lower: [760, 896, 'M850 896L826 856'], vedika: [420, 896, 'M470 896L460 812']
  };

  const partsScreen = () => {
    const order = Object.keys(parts.names);
    const lit = () => parts.clues.slice(0, state.named).map(({ part }) => part);
    scene.innerHTML = `
      <svg class="stupa" id="stupa" viewBox="40 238 1147 721">
        <defs>${Object.entries(SHAPES).map(([part, d]) => `<clipPath id="clip-${part}"><path d="${d}" clip-rule="evenodd"/></clipPath>`).join('')}</defs>
        <image class="unlit" href="assets/images/stupa-unlit.svg" x="73" y="320" width="1082" height="558"/>
        ${Object.keys(SHAPES).map((part) => `<image class="lit" data-lit="${part}" href="assets/images/stupa-lit.svg" x="73" y="320" width="1082" height="558" clip-path="url(#clip-${part})"/>`).join('')}
        ${Object.entries(SHAPES).map(([part, d]) => `<path class="part" data-part="${part}" d="${d}" fill-rule="evenodd" tabindex="0" role="button" aria-label="${parts.places[part]}"/>`).join('')}
        ${Object.entries(LABELS).map(([part, [, , line]]) => `<path class="leader" data-leader="${part}" d="${line}"/>`).join('')}
      </svg>
      ${Object.entries(LABELS).map(([part, [x, y]]) => `<span class="part-name" data-name="${part}" style="left: ${x - 40}px; top: ${y - 238}px">${spell(parts.names[part])}</span>`).join('')}`;
    side.innerHTML = `
      <h3 class="count" id="count" tabindex="-1"></h3>
      <p class="card" id="clue"></p>
      <div class="labels" id="labels">${order.map((part) => `<button type="button" data-label="${part}" aria-pressed="false">${spell(parts.names[part])}</button>`).join('')}</div>
      <p class="feedback" id="feedback"></p>`;

    const drawClue = () => {
      const all = state.named === parts.clues.length;
      $('#count').textContent = all ? parts.allDone : fill(parts.count, { n: state.named + 1 });
      $('#clue').innerHTML = spell(all ? parts.end : parts.clues[state.named].text);
    };
    const drawLit = () => {
      const done = lit();
      $$('[data-lit]').forEach((image) => image.classList.toggle('is-on', done.includes(image.dataset.lit)));
      $$('[data-leader], [data-name]').forEach((item) => item.classList.toggle('is-on', done.includes(item.dataset.leader || item.dataset.name)));
      $$('[data-label]').forEach((label) => { label.hidden = done.includes(label.dataset.label); });
    };
    drawClue();
    drawLit();

    let picked = '';                             // the name tapped or being dragged
    let waiting = false;                         // the pause before the next clue
    const pick = (part) => {
      picked = part;
      $$('[data-label]').forEach((label) => label.setAttribute('aria-pressed', String(label.dataset.label === part)));
      $('#stupa').classList.toggle('is-ready', Boolean(part));
    };

    const drop = (part) => {
      if (!picked || waiting || state.named === parts.clues.length) return;
      const wanted = parts.clues[state.named].part;
      const name = parts.names[picked];
      const right = picked === wanted;
      if (!right || part !== wanted) {
        if (!right) shake($('#stupa'));
        tell(right ? parts.wrongPart : fill(parts.wrongName, { name }), right ? 'is-hint' : 'is-wrong');
        if (!right) pick('');
        return;
      }
      pick('');
      state.named += 1;
      drawLit();
      $(`[data-lit="${part}"]`).classList.add('is-flashing');
      tell(fill(parts.right, { name }), 'is-right');
      waiting = true;
      const all = state.named === parts.clues.length;
      later(() => {
        waiting = false;
        drawClue();
        if (all) {
          tell('');
          $('#say').textContent = $('#clue').textContent;
          finish('parts');
          focus($('#nextBtn'));
          return;
        }
        $('#say').textContent = `${$('#count').textContent}. ${$('#clue').textContent}`;
        focus($('#count'));
      }, 1800);
    };

    /* Drag a name onto the stupa, or tap it and then tap the part. */
    let drag = null;
    let dragged = false;
    $('#labels').addEventListener('pointerdown', (event) => {
      const label = event.target.closest('[data-label]');
      dragged = false;
      if (!label || drag || event.button > 0) return;
      drag = { label, id: event.pointerId, x: event.clientX, y: event.clientY };
      label.setPointerCapture(event.pointerId);
    });
    $('#labels').addEventListener('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const x = event.clientX - drag.x;
      const y = event.clientY - drag.y;
      if (!dragged && Math.hypot(x, y) < 8) return;
      if (!dragged) pick(drag.label.dataset.label);
      dragged = true;
      drag.label.classList.add('is-dragged');
      drag.label.style.transform = `translate(${x / scale}px, ${y / scale}px)`;
    });
    const letGo = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const { label } = drag;
      drag = null;
      label.classList.remove('is-dragged');
      label.style.transform = '';
      if (!dragged) return;
      const part = event.type === 'pointerup' && document.elementsFromPoint(event.clientX, event.clientY).find((item) => item.dataset?.part);
      if (part) drop(part.dataset.part);
      pick('');
    };
    $('#labels').addEventListener('pointerup', letGo);
    $('#labels').addEventListener('pointercancel', letGo);
    $('#labels').addEventListener('click', (event) => {
      const label = event.target.closest('[data-label]');
      if (!label || (dragged && event.detail > 0)) return;
      pick(picked === label.dataset.label ? '' : label.dataset.label);
    });
    $('#stupa').addEventListener('click', ({ target }) => { if (target.dataset.part) drop(target.dataset.part); });
    $('#stupa').addEventListener('keydown', (event) => {
      if (!event.target.dataset.part || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      drop(event.target.dataset.part);
    });
    focus($('#count'));
  };

  /* ==========================================================================
     THE GUIDEBOOK
     ========================================================================== */

  const guidebookScreen = () => {
    const total = Object.keys(guidebook.words).length;
    scene.innerHTML = `
      <h3>${guidebook.title}</h3><p class="subtitle">${guidebook.subtitle}</p>
      <div class="sketch"><img src="assets/images/stupa-lit.svg" alt=""></div>
      <p class="page" id="page">${guidebook.page.replace(/\[(.+?)\]/g, (_, word) => `<button type="button" data-word="${word}"></button>`)}</p>
      <p class="toast" id="toast" hidden>${guidebook.alreadyRight}</p>`;
    side.innerHTML = '<h4 class="count" id="count" tabindex="-1"></h4><p class="card" id="prompt"></p><div class="options" id="options"></div><p class="feedback" id="feedback"></p>';

    const drawPage = () => {
      $$('[data-word]').forEach((button) => {
        const { word } = button.dataset;
        const fixed = state.fixed.includes(word);
        button.innerHTML = spell(fixed ? guidebook.words[word].answer : word);
        button.className = fixed ? 'is-fixed' : state.checked.includes(word) ? 'is-checked' : state.open === word ? 'is-open' : '';
        button.disabled = fixed || state.checked.includes(word);
      });
      $('#count').textContent = fill(guidebook.count, { n: state.fixed.length });
    };
    const drawPrompt = () => {
      const { open, fixed } = state;
      const text = fixed.length === total ? guidebook.end : open ? fill(guidebook.replace, { word: open }) : fixed.length ? guidebook.good : guidebook.start;
      $('#prompt').innerHTML = spell(text);
      $('#say').textContent = text;
      $('#options').innerHTML = open ? guidebook.words[open].options.map((option) => `<button type="button" data-option="${option}">${spell(option)}</button>`).join('') : '';
    };
    drawPage();
    drawPrompt();

    let toast = 0;
    $('#page').addEventListener('click', ({ target }) => {
      const button = target.closest('[data-word]');
      if (!button) return;
      const { word } = button.dataset;
      tell('');
      if (guidebook.words[word]) {
        state.open = word;
        drawPage();
        drawPrompt();
        focus($('#options button'));
        return;
      }
      state.checked.push(word);
      state.open = '';
      drawPage();
      drawPrompt();
      $('#toast').hidden = false;
      $('#say').textContent = guidebook.alreadyRight;
      clearTimeout(toast);
      toast = setTimeout(() => { if ($('#toast')) $('#toast').hidden = true; }, 1500);
      timers.push(toast);
      focus($('#count'));
    });
    $('#options').addEventListener('click', ({ target }) => {
      const button = target.closest('[data-option]');
      if (!button) return;
      if (button.dataset.option !== guidebook.words[state.open].answer) {
        button.classList.add('is-wrong');
        button.disabled = true;
        tell(guidebook.wrong, 'is-wrong');
        focus($('#options button:not(:disabled)'));
        return;
      }
      state.fixed.push(state.open);
      state.open = '';
      tell('');
      drawPage();
      drawPrompt();
      if (state.fixed.length === total) {
        finish('guidebook');
        focus($('#nextBtn'));
      } else {
        focus($('#count'));
      }
    });
    focus($('#count'));
  };

  /* ==========================================================================
     THE CARVER’S WORKSHOP
     ========================================================================== */

  const workshopScreen = () => {
    const { orders, carvings } = workshop;
    const picture = (name) => `<img src="assets/images/carving-${name}.png" alt="">`;
    scene.innerHTML = `<img class="beam" src="assets/images/beam.png" alt="">${orders.map(({ answer }) => `<div class="slot">${picture(answer)}</div>`).join('')}`;
    side.innerHTML = '<h3 class="count" id="count" tabindex="-1"></h3><p class="card" id="order"></p><div class="tiles" id="tiles"></div><p class="feedback" id="feedback"></p>';

    const drawOrder = () => {
      const { carved } = state;
      const all = carved === orders.length;
      $$('.slot').forEach((slot, i) => { slot.className = `slot ${i < carved ? 'is-carved' : i === carved ? 'is-next' : ''}`.trim(); });
      $('#count').textContent = all ? workshop.endTitle : fill(workshop.count, { n: carved + 1 });
      $('#order').innerHTML = spell(all ? workshop.end : orders[carved].text);
      $('#tiles').innerHTML = all ? '' : orders[carved].tiles.map((name) => `<button type="button" data-tile="${name}">${picture(name)}<span>${carvings[name]}</span></button>`).join('');
      tell('');
      $('#say').textContent = `${$('#count').textContent} ${$('#order').textContent}`;
    };
    drawOrder();

    $('#tiles').addEventListener('click', ({ target }) => {
      const tile = target.closest('[data-tile]');
      if (!tile) return;
      const { answer, feedback } = orders[state.carved];
      const name = tile.dataset.tile;
      if (name !== answer) {
        tile.classList.add('is-wrong');
        shake(tile);
        tell(name === 'figure' ? workshop.figureWrong : workshop.wrong, 'is-wrong');
        return;
      }
      $$('#tiles button').forEach((button) => { button.disabled = true; });
      tile.classList.add('is-right');
      const slot = $$('.slot')[state.carved];
      slot.className = 'slot is-carved is-carving';
      slot.insertAdjacentHTML('beforeend', '<i></i>'.repeat(8));
      state.carved += 1;
      tell(feedback, 'is-right');
      later(() => {
        drawOrder();
        if (state.carved === orders.length) {
          finish('workshop');
          focus($('#nextBtn'));
        } else {
          focus($('#count'));
        }
      }, 3000);
    });
    focus($('#count'));
  };

  /* ==========================================================================
     THE BHARHUT RAILING
     ========================================================================== */

  /** Marks like old lettering, cut into a stone. They are not real words. */
  const lettering = (count) => {
    const marks = ['M0-10V10M-6 0H6', 'M-6 10L0-10 6 10', 'M-6-10H6V10', 'M0-10V10M0-10L7-4', 'M-6 0A6 6 0 1 0 6 0M0-10V-4', 'M-6-10V10H6', 'M0-10V10M-7 10H7'];
    return `<svg viewBox="0 0 ${count * 24} 34" aria-hidden="true">${Array.from({ length: count }, (_, i) => `<path d="${marks[(i * 5 + (i % 4) * 3) % marks.length]}" transform="translate(${i * 24 + 12} 17)"/>`).join('')}</svg>`;
  };

  const railingScreen = () => {
    const { claims } = railing;
    const total = claims.length;
    scene.innerHTML = `<img class="faint" src="assets/images/stupa-unlit.svg" alt="">
      <div class="outline top"></div>${claims.map((_, i) => `<div class="outline post" style="left: ${122 + i * 124}px"></div>`).join('')}<div class="outline base"></div>
      ${claims.map((_, i) => `<img class="piece" style="left: ${60 + i * 124}px" src="assets/images/railing-piece.png" alt="">`).join('')}
      <div class="coping" id="coping">${claims.map(() => '<img src="assets/images/railing-piece.png" alt="">').join('')}<div>${lettering(26)}</div></div>`;
    side.innerHTML = `
      <h3 class="count" id="count" tabindex="-1"></h3>
      <p class="card claim" id="claim"></p>
      <div class="judge" id="judge"><button type="button" data-stands="true">${railing.stands}</button><button type="button" data-stands="false">${railing.crumbles}</button></div>
      <button class="pill dark" id="readBtn" type="button" hidden>${railing.read}</button>
      <p class="feedback" id="feedback"></p>`;

    const drawRail = () => {
      $$('.piece').forEach((piece, i) => piece.classList.toggle('is-up', i < state.claims));
    };
    const drawClaim = () => {
      const all = state.claims === total;
      const closed = state.done.has('railing');
      $('#count').textContent = all ? railing.endTitle : fill(railing.count, { n: state.claims + 1 });
      $('#claim').className = 'card claim';
      $('#claim').textContent = closed ? railing.end : all ? railing.endText : claims[state.claims].text;
      $('#judge').hidden = all;
      $('#readBtn').hidden = !all;
      $('#coping').classList.toggle('is-up', all);
      $$('#judge button').forEach((button) => {
        button.disabled = false;
        button.className = '';
      });
      tell('');
      $('#say').textContent = `${$('#count').textContent} ${$('#claim').textContent}`;
      stage.dataset.step = all ? 'stone' : 'railing';
    };
    drawRail();
    drawClaim();

    $('#judge').addEventListener('click', ({ target }) => {
      const button = target.closest('[data-stands]');
      if (!button) return;
      const { stands, reason } = claims[state.claims];
      if (String(stands) !== button.dataset.stands) {
        button.classList.add('is-wrong');
        shake($('#claim'));
        tell(railing.wrong, 'is-wrong');
        return;
      }
      $$('#judge button').forEach((other) => {
        other.disabled = true;
        other.className = '';
      });
      button.classList.add('is-right');
      $('#claim').classList.remove('is-shaking');
      $('#claim').classList.add(stands ? 'is-standing' : 'is-crumbling');
      state.claims += 1;
      drawRail();
      tell(`<b>${stands ? railing.stands : railing.crumbles}.</b> ${reason}`, 'is-right');
      later(() => {
        drawClaim();
        focus(state.claims === total ? $('#readBtn') : $('#count'));
      }, 3500);
    });
    $('#readBtn').addEventListener('click', openStone);
    focus($('#count'));
  };

  /* The close-up of the top stone. */
  const stone = $('#stone');
  let revealed = false;
  const openStone = () => {
    revealed = false;
    $('#stoneAnswer').innerHTML = '';
    $('#stoneBtn').textContent = railing.reveal;
    stone.hidden = false;
    $('#main').inert = true;
    document.body.classList.add('has-modal');
    focus($('#stoneBtn'));
  };
  const closeStone = () => {
    if (stone.hidden) return;
    stone.hidden = true;
    $('#main').inert = false;
    document.body.classList.remove('has-modal');
    if (!revealed) {
      focus($('#readBtn'));
      return;
    }
    $('#claim').textContent = railing.end;
    $('#say').textContent = railing.end;
    finish('railing');
    focus($('#nextBtn'));
  };
  $('#stoneBtn').addEventListener('click', () => {
    if (revealed) {
      closeStone();
      return;
    }
    revealed = true;
    $('#stoneAnswer').innerHTML = railing.answer.map((line) => `<p>${line}</p>`).join('');
    $('#stoneBtn').textContent = railing.close;
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeStone(); });

  /* ==========================================================================
     SOUVENIRS
     ========================================================================== */

  const souvenirScreen = () => {
    const { cards, turn, count, again, to, from } = souvenir;
    $('#souvenir').innerHTML = `${cards.map(({ picture, front, back, postmark, facts }) => `
      <div class="postcard">
        <button type="button" data-card="${picture}" aria-pressed="false">
          <span class="face front"><img src="assets/images/postcard-${picture}.png" alt=""><b>${front}</b></span>
          <span class="face back" aria-hidden="true">
            <span class="facts"><b>${back}</b>${facts.map((fact) => `<span>${spell(fact)}</span>`).join('')}</span>
            <span class="address"><img src="assets/images/stamp-${picture}.png" alt=""><i>${postmark}</i><span>${to}</span><span>${from}</span></span>
          </span>
        </button>
        <p>${turn}</p>
      </div>`).join('')}
      <p class="visited" id="visited">${fill(count, { n: state.done.size })}</p>
      <button class="pill again-btn" id="againBtn" type="button">${again}</button>`;
    $$('[data-card]').forEach((card) => card.addEventListener('click', () => {
      const turned = card.getAttribute('aria-pressed') !== 'true';
      card.setAttribute('aria-pressed', String(turned));
      $('.front', card).setAttribute('aria-hidden', String(turned));
      $('.back', card).setAttribute('aria-hidden', String(!turned));
    }));
    $('#againBtn').addEventListener('click', () => {
      state = fresh();
      go('welcome');
      focus($('#beginBtn'));
    });
    focus($('[data-card]'));
  };

  const SCREENS = {
    welcome: welcomeScreen, arrival: arrivalScreen, parts: partsScreen, guidebook: guidebookScreen,
    workshop: workshopScreen, railing: railingScreen, souvenir: souvenirScreen
  };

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

  $('#backBtn').textContent = DATA.back;
  $('#nextBtn').textContent = DATA.next;
  $('#ticketText').innerHTML = `<b>${DATA.ticket.title}</b>${DATA.ticket.text}`;
  $('#stoneTitle').textContent = railing.question;
  $('#stoneSlab').innerHTML = lettering(24);
  go('welcome');
  shownAt = -Infinity;                          // the first tap after loading always counts
});

/* Shad Rasa: The Six Tastes (wg254)
   Grandma cooks 12 dishes; the child sorts foods into three taste boxes for each one.
   Text and data: js/content-data.js. Rules follow the storyboard, layout follows the XD. */
(function () {
  'use strict';

  const C = window.TASTE_CONTENT;
  const { foods: FOODS, dishes: DISHES, reply: REPLY } = C;
  const TASTE = Object.fromEntries(C.tastes.map((t) => [t.id, t]));
  const DRAG_START = 8; // pixels the pointer must move before a press becomes a drag

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- stage scaling ---------- */
  let stageScale = 1;
  let stageOrigin = [0, 0];
  function fitStage() {
    stageScale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stageOrigin = [(window.innerWidth - 1920 * stageScale) / 2, (window.innerHeight - 1080 * stageScale) / 2];
    stage.style.transform = `translate(${stageOrigin[0]}px, ${stageOrigin[1]}px) scale(${stageScale})`;
    stage.style.setProperty('--top-gap', `${stageOrigin[1] / stageScale}px`);
  }
  const toStage = (x, y) => [(x - stageOrigin[0]) / stageScale, (y - stageOrigin[1]) / stageScale];
  function stageRect(el) {
    const r = el.getBoundingClientRect();
    const [left, top] = toStage(r.left, r.top);
    return { left, top, right: left + r.width / stageScale, bottom: top + r.height / stageScale };
  }

  /* ---------- helpers ---------- */
  const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const joinWords = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
  const picture = (id) => `<img src="./assets/images/foods/${id}.png" alt="" draggable="false">`;
  const dishPicture = (i, made) => `./assets/images/dishes/${String(i + 1).padStart(2, '0')}-${made ? 'made' : 'start'}.png`;
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // makes the text smaller until it fits its box
  function fitText(el, min) {
    el.style.fontSize = '';
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (size > min && (el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight)) {
      size -= 1;
      el.style.fontSize = `${size}px`;
    }
  }
  function announce(text) {
    $('announce').textContent = '';
    setTimeout(() => { $('announce').textContent = text; }, 30);
  }
  // restarts a CSS animation class
  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function play(name) {
    const audio = new Audio(`./assets/audio/${name}.mp3`);
    const started = audio.play();
    if (started) started.catch(() => { /* sound is optional */ });
  }

  /* ---------- state ---------- */
  let state;
  let cur = 0; // open dish
  let selected = null; // food picked by tap or keyboard
  function resetAll() {
    state = DISHES.map((d) => ({
      options: shuffle([...d.answer, ...d.others]),
      placed: [null, null, null],
      locked: [false, false, false],
      made: false
    }));
  }

  /* ---------- screens ---------- */
  function showScreen(name) {
    stage.dataset.screen = name;
    document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.dataset.screen !== name; });
    $('homeBtn').hidden = name === 'start';
    $('helpBtn').hidden = name === 'end';
    $('insightBtn').hidden = name === 'end';
    closeInsight(false);
    clearConfetti();
  }

  /* ---------- start ---------- */
  $('chart').setAttribute('aria-label',
    `Chart of the six tastes: ${joinWords(C.tastes.map((t) => `${t.name.toLowerCase()} (${t.local})`))}`);
  $('chart').innerHTML = C.tastes.map((t) => `<p data-taste="${t.id}"><b>${t.name}</b><span>(${t.local})</span></p>`).join('');
  $('startBtn').addEventListener('click', () => openDish(0));

  function showStart() {
    showScreen('start');
    $('startBtn').focus({ preventScroll: true });
  }
  $('homeBtn').addEventListener('click', showStart);

  /* ---------- dish ---------- */
  function openDish(i) {
    if (i >= DISHES.length) { showEnd(); return; }
    cur = i;
    selected = null;
    const d = DISHES[i];
    const st = state[i];
    if (!st.made) st.options = shuffle(st.options);
    showScreen('dish');

    $('dishNo').textContent = `Dish ${i + 1} of ${DISHES.length}`;
    $('dishName').textContent = d.name;
    $('dishAlt').textContent = d.alt.join(', ');
    $('dishSay').textContent = d.say;
    fitText($('orderHead'), 20);
    fitText($('dishSay'), 22);

    $('addedTag').textContent = `Already ${C.where[d.vessel]}:`;
    $('added').classList.toggle('is-many', d.added.length > 1);
    $('added').innerHTML = d.added.map((id) => {
      const taste = C.bases[id] ? null : TASTE[FOODS[id].taste];
      return `<p><b>${C.bases[id] || FOODS[id].name}</b>${taste ? `<span>${taste.name} (${taste.local})</span>` : ''}</p>`;
    }).join('');

    $('prevBtn').disabled = i === 0;
    $('nextBtn').textContent = i === DISHES.length - 1 ? 'Finish' : 'Next dish';
    drawDots();
    setReply(st.made ? d.done : REPLY.open, st.made ? 'happy' : 'smile');
    render();
    $('dishName').focus({ preventScroll: true });
  }

  function drawDots() {
    $('dots').innerHTML = DISHES.map((d, i) => `<li><button type="button" class="dot${state[i].made ? ' is-made' : ''}"
      data-go="${i}"${i === cur ? ' aria-current="step"' : ''}
      aria-label="Dish ${i + 1}: ${d.name}${state[i].made ? ', made' : ''}">${i + 1}</button></li>`).join('');
  }
  $('dots').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) openDish(Number(b.dataset.go));
  });

  function render() {
    const d = DISHES[cur];
    const st = state[cur];
    const picture1 = dishPicture(cur, st.made);
    if ($('vessel').getAttribute('src') !== picture1) $('vessel').src = picture1;
    $('vessel').alt = st.made ? d.name : joinWords(d.added.map((id) => C.bases[id] || FOODS[id].name));
    $('nextBtn').classList.toggle('is-glowing', st.made);
    $('serveBtn').classList.toggle('is-blinking', !st.made && !st.placed.includes(null));
    $('slots').classList.toggle('is-selecting', Boolean(selected));

    $('slots').innerHTML = d.boxes.map((tasteId, s) => {
      const taste = TASTE[tasteId];
      const id = st.placed[s];
      const ok = st.locked[s];
      const label = `${taste.name} box. ${id ? `${FOODS[id].name}${ok ? ', correct' : ''}.` : 'Empty.'}`;
      const inside = id
        ? `${picture(id)}<span class="name">${FOODS[id].name}</span>${ok ? '<span class="tick" aria-hidden="true"></span>' : ''}`
        : 'Put a food here';
      return `<button type="button" class="slot${id ? ' is-filled' : ''}${ok ? ' is-right' : ''}" data-slot="${s}"
        data-taste="${tasteId}"${id && !ok ? ` data-food="${id}"` : ''} aria-label="${label}">
        <span class="slot-head"><b>${taste.name}</b><span>${taste.local}</span></span>
        <span class="drop">${inside}</span></button>`;
    }).join('');

    $('foods').innerHTML = st.options.map((id) => {
      const food = FOODS[id];
      if (st.placed.includes(id)) return '<div class="food is-used"></div>';
      const taste = TASTE[food.taste];
      return `<button type="button" class="food" data-food="${id}"${st.made ? ' disabled' : ` aria-pressed="${selected === id}"`}
        aria-label="${food.name}${st.made ? `, ${taste.name.toLowerCase()}` : ''}">
        ${picture(id)}<span class="name">${food.name}</span>
        ${st.made ? `<span class="chip" data-taste="${taste.id}">${taste.name}</span>` : ''}</button>`;
    }).join('');
    document.querySelectorAll('#slots .name, #foods .name').forEach((el) => fitText(el, 18));
  }

  function setReply(text, mood) {
    const face = `./assets/svg/grandma${mood === 'smile' ? '' : `-${mood}`}.svg`;
    $('reply').dataset.mood = mood;
    $('replyFace').src = face;
    $('orderFace').src = mood === 'hmm' ? './assets/svg/grandma.svg' : face;
    $('replyText').innerHTML = `<span class="sr-only">Grandma says: </span>${text}`;
    fitText($('replyText'), 18);
  }

  /* ---------- picking and placing ---------- */
  const focusSlot = (s) => $('slots').children[s].focus({ preventScroll: true });
  const focusFood = (id) => {
    const el = $('foods').querySelector(`[data-food="${id}"]`);
    if (el) el.focus({ preventScroll: true });
  };

  $('foods').addEventListener('click', (e) => {
    const b = e.target.closest('[data-food]');
    if (dragged || !b || b.disabled) return;
    const id = b.dataset.food;
    selected = selected === id ? null : id;
    render();
    focusFood(id);
    if (selected) announce(`${FOODS[id].name} picked. Now choose a box.`);
  });

  $('slots').addEventListener('click', (e) => {
    const b = e.target.closest('[data-slot]');
    if (dragged || !b) return;
    const s = Number(b.dataset.slot);
    const st = state[cur];
    if (st.locked[s]) {
      if (!st.made) setReply(REPLY.locked, 'smile');
    } else if (selected) {
      place(selected, s);
    } else if (st.placed[s]) {
      sendBack(st.placed[s]);
      focusSlot(s);
    } else {
      setReply(REPLY.pickFirst, 'smile');
    }
  });

  function place(id, s) {
    const st = state[cur];
    if (st.locked[s] || st.made) {
      render();
      if (!st.made) setReply(REPLY.locked, 'smile');
      return;
    }
    const from = st.placed.indexOf(id);
    if (from >= 0) st.placed[from] = null;
    st.placed[s] = id;
    selected = null;
    render();
    announce(`${FOODS[id].name} is in the ${TASTE[DISHES[cur].boxes[s]].name.toLowerCase()} box.`);
    focusSlot(s);
  }
  function sendBack(id) {
    const st = state[cur];
    const s = st.placed.indexOf(id);
    if (s < 0 || st.locked[s]) return;
    st.placed[s] = null;
    render();
    announce(`${FOODS[id].name} is back with the food items.`);
  }

  /* ---------- serving ---------- */
  function serve() {
    const d = DISHES[cur];
    const st = state[cur];
    if (st.made) { setReply(d.done, 'happy'); return; }
    if (st.placed.includes(null)) { setReply(REPLY.notFull, 'hmm'); return; }
    selected = null;
    const right = [];
    const wrong = [];
    st.placed.forEach((id, s) => {
      if (FOODS[id].taste !== d.boxes[s]) { wrong.push(s); return; }
      if (!st.locked[s]) right.push(low(FOODS[id].name));
      st.locked[s] = true;
    });
    if (!wrong.length) {
      st.made = true;
      render();
      drawDots();
      setReply(d.done, 'happy');
      replay($('vessel'), 'is-new');
      play('correct');
      confetti(482, 500, 900);
      return;
    }
    const notRight = joinWords(wrong.map((s) => `${low(FOODS[st.placed[s]].name)} is not ${TASTE[d.boxes[s]].name.toLowerCase()}`));
    const text = right.length
      ? `${cap(joinWords(right))} ${right.length > 1 ? 'are' : 'is'} right! But ${notRight}. Try again.`
      : `Hmm. ${cap(notRight)}. Try again.`;
    wrong.forEach((s) => { st.placed[s] = null; });
    render();
    wrong.forEach((s) => $('slots').children[s].classList.add('is-wrong'));
    setReply(text, 'sad');
    play('incorrect');
  }
  $('serveBtn').addEventListener('click', serve);
  $('prevBtn').addEventListener('click', () => openDish(cur - 1));
  $('nextBtn').addEventListener('click', () => openDish(cur + 1));

  /* ---------- drag and drop ---------- */
  let drag = null;
  let dragged = false; // swallows the click that follows a drag

  stage.addEventListener('pointerdown', (e) => {
    dragged = false;
    const el = e.target.closest('.food[data-food], .slot[data-food]');
    if (drag || !el || el.disabled || e.button > 0) return;
    // touch holds on to the pressed element; let go, because it may be redrawn during the drag
    if (e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
    drag = { el, food: el.dataset.food, id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null };
  });
  const slotAt = (x, y) => {
    const hit = document.elementFromPoint(x, y);
    return hit && hit.closest('[data-slot]');
  };
  const markSlot = (slot) => [...$('slots').children].forEach((s) => s.classList.toggle('is-over', s === slot));

  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_START) return;
      dragged = true;
      drag.ghost = document.createElement('div');
      drag.ghost.className = 'ghost';
      drag.ghost.innerHTML = `${picture(drag.food)}<span class="name">${FOODS[drag.food].name}</span>`;
      $('fx').appendChild(drag.ghost);
      drag.el.classList.add('is-dragging');
      $('slots').classList.add('is-selecting');
    }
    const [x, y] = toStage(e.clientX, e.clientY);
    drag.ghost.style.left = `${x - 115}px`;
    drag.ghost.style.top = `${y - 90}px`;
    markSlot(slotAt(e.clientX, e.clientY));
  });
  function endDrag(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    const { el, food, ghost } = drag;
    drag = null;
    if (!ghost) return;
    setTimeout(() => { dragged = false; }, 50);
    ghost.remove();
    el.classList.remove('is-dragging');
    markSlot(null);
    $('slots').classList.toggle('is-selecting', Boolean(selected));
    if (cancelled) return;
    const slot = slotAt(e.clientX, e.clientY);
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    if (slot) place(food, Number(slot.dataset.slot));
    else if (el.dataset.slot && hit && hit.closest('.tray')) sendBack(food);
  }
  document.addEventListener('pointerup', (e) => endDrag(e, false));
  document.addEventListener('pointercancel', (e) => endDrag(e, true));

  /* ---------- end ---------- */
  function showEnd() {
    const made = state.filter((s) => s.made).length;
    const all = made === DISHES.length;
    showScreen('end');
    $('endFace').src = `./assets/svg/grandma${all ? '-happy' : ''}.svg`;
    $('endTitle').textContent = all
      ? `Well done! You made all ${DISHES.length} dishes.`
      : `You made ${made} of ${DISHES.length} dishes.`;
    $('endText').textContent = all
      ? `You found foods for all six tastes: ${joinWords(C.tastes.map((t) => t.name.toLowerCase()))}.`
      : 'Tap a dish to go back and finish it.';
    $('menu').innerHTML = DISHES.map((d, i) => `<li><button type="button" class="dish-card${state[i].made ? ' is-made' : ''}" data-go="${i}">
      <img src="${dishPicture(i, state[i].made)}" alt="" draggable="false"><b>${d.name}</b>
      <span>${state[i].made ? 'Made' : 'Not made yet'}</span></button></li>`).join('');
    $('endTitle').focus({ preventScroll: true });
    if (all) confetti(960, 540, 1400);
  }
  $('menu').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) openDish(Number(b.dataset.go));
  });
  $('againBtn').addEventListener('click', () => { resetAll(); openDish(0); });

  /* ---------- confetti ---------- */
  let burst = null;
  function clearConfetti() {
    if (!burst) return;
    burst.anim.destroy();
    burst.box.remove();
    burst = null;
  }
  function confetti(x, y, size) {
    clearConfetti();
    if (reduce || !window.lottie || !window.CONFETTI_ANIM) return;
    const box = document.createElement('div');
    box.className = 'burst';
    Object.assign(box.style, { left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` });
    $('fx').appendChild(box);
    // lottie changes the data while it plays, so give it a copy
    const anim = window.lottie.loadAnimation({
      container: box, renderer: 'svg', loop: false, autoplay: true, animationData: JSON.parse(JSON.stringify(window.CONFETTI_ANIM))
    });
    burst = { box, anim };
    anim.addEventListener('complete', clearConfetti);
  }

  /* ---------- insight ---------- */
  $('insightRows').innerHTML = C.tastes.map((t) => {
    const examples = Object.values(FOODS).filter((f) => f.taste === t.id).map((f) => f.name).join(', ');
    return `<tr data-taste="${t.id}"><th scope="row"><b>${t.name}</b> (${t.local})<span>${t.feel}</span></th><td>${examples}</td></tr>`;
  }).join('');
  function closeInsight(refocus) {
    if ($('insight').hidden) return;
    $('insight').hidden = true;
    $('insightBtn').setAttribute('aria-expanded', false);
    if (refocus) $('insightBtn').focus({ preventScroll: true });
  }
  $('insightBtn').addEventListener('click', () => {
    if (!$('insight').hidden) { closeInsight(true); return; }
    $('insight').hidden = false;
    $('insightBtn').setAttribute('aria-expanded', true);
    $('insightTitle').focus({ preventScroll: true });
  });
  $('insightClose').addEventListener('click', () => closeInsight(true));

  /* ---------- help guide ---------- */
  const tour = { i: 0, steps: [], lastFocus: null };

  $('helpBtn').addEventListener('click', () => {
    closeInsight(false);
    Object.assign(tour, { i: 0, steps: C.tour[stage.dataset.screen], lastFocus: document.activeElement });
    $('tour').hidden = false;
    showStep();
  });
  function endTour() {
    $('tour').hidden = true;
    if (tour.lastFocus && tour.lastFocus.isConnected) tour.lastFocus.focus({ preventScroll: true });
  }
  function showStep() {
    const n = tour.steps.length;
    $('tourStep').textContent = `Step ${tour.i + 1} of ${n}`;
    $('tourText').textContent = tour.steps[tour.i].text;
    $('tourPrev').disabled = tour.i === 0;
    $('tourNext').textContent = tour.i === n - 1 ? 'Done' : 'Next';
    positionTour();
    $('tourNext').focus({ preventScroll: true });
  }
  function positionTour() {
    if ($('tour').hidden) return;
    // union of every match, so a step can cover several absolutely placed boxes
    const rs = [...document.querySelectorAll(tour.steps[tour.i].target)].map(stageRect);
    const r = {
      left: Math.min(...rs.map((x) => x.left)),
      top: Math.min(...rs.map((x) => x.top)),
      right: Math.max(...rs.map((x) => x.right)),
      bottom: Math.max(...rs.map((x) => x.bottom))
    };
    const card = $('tourCard');
    const pad = 10;
    Object.assign($('tourSpot').style, {
      left: `${r.left - pad}px`,
      top: `${r.top - pad}px`,
      width: `${r.right - r.left + pad * 2}px`,
      height: `${r.bottom - r.top + pad * 2}px`
    });
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const gap = pad + 24;
    const inX = (x) => Math.min(Math.max(x, 24), 1920 - cw - 40);
    const inY = (y) => Math.min(Math.max(y, 40), 1080 - ch - 24);
    let left;
    let top;
    if (r.left - gap - cw > 20) { left = r.left - gap - cw; top = inY(r.top); }
    else if (r.right + gap + cw < 1880) { left = r.right + gap; top = inY(r.top); }
    else { left = inX(r.left); top = r.bottom + gap + ch < 1060 ? r.bottom + gap : inY(r.top - gap - ch); }
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }
  $('tourNext').addEventListener('click', () => {
    if (tour.i < tour.steps.length - 1) { tour.i += 1; showStep(); } else endTour();
  });
  $('tourPrev').addEventListener('click', () => { if (tour.i > 0) { tour.i -= 1; showStep(); } });
  $('tourSkip').addEventListener('click', endTour);

  document.addEventListener('keydown', (e) => {
    if ($('tour').hidden) {
      if (e.key !== 'Escape') return;
      if (!$('insight').hidden) { closeInsight(true); return; }
      if (selected) {
        const id = selected;
        selected = null;
        render();
        focusFood(id);
      }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); endTour(); }
    if (e.key === 'Tab') {
      const f = [$('tourSkip'), $('tourPrev'), $('tourNext')].filter((b) => !b.disabled);
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ---------- start up ---------- */
  window.addEventListener('resize', () => { fitStage(); positionTour(); });
  // text widths change once Roboto has loaded
  document.fonts.ready.then(() => { if (stage.dataset.screen === 'dish') render(); });
  fitStage();
  resetAll();
  showScreen('start');
}());

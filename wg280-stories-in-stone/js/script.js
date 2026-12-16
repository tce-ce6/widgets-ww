/* WG280: screen controller and interaction; local content is in content-data.js. */
(() => {
  'use strict';
  const D = window.WIDGET_DATA;
  const {
    PARTS,
    PLABEL,
    ZONES,
    NAMES,
    CLUES,
    GUIDE,
    ORDERS,
    CLAIMS,
    POST,
    ICON_NAME,
    STOPS,
    SECTIONS,
  } = D;
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const fmt = (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  const state = {
    screen: 0,
    visited: new Set([0]),
    punched: new Set(),
    arrival: false,
    parts: new Set(),
    guide: new Set(),
    guideChecked: new Set(),
    workshop: [],
    railing: 0,
    donor: false,
  };
  const screenIds = ['intro', 'arrival', 'parts', 'guidebook', 'workshop', 'railing', 'souvenir'];
  const stage = $('#stage'),
    modal = $('#contentModal');
  let generation = 0,
    timers = [],
    dragCancel = null,
    modalOpener = null,
    modalDismiss = null,
    uid = 0;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function later(fn, delay) {
    const token = generation;
    const run = () => {
      if (token !== generation) return;
      if ($('#tour').classList.contains('is-open')) {
        timers.push(setTimeout(run, 120));
        return;
      }
      fn();
    };
    timers.push(setTimeout(run, reduce() ? Math.min(delay, 150) : delay));
  }
  function clearPending() {
    generation++;
    timers.forEach(clearTimeout);
    timers = [];
    if (dragCancel) dragCancel();
    dragCancel = null;
    $('#punch').hidden = true;
  }
  function art(html) {
    const prefix = 'art-' + ++uid + '-';
    return html
      .replace(/id="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
      .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`);
  }
  function fitStage() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    const t = `translate(${(innerWidth - 1920 * s) / 2}px, ${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
    stage.style.transform = t;
    $('#modal-stage').style.transform = t;
  }
  fitStage();
  addEventListener('resize', fitStage);
  const button = (label, cls = '', id = '') =>
    `<button type="button" class="${cls}"${id ? ` id="${id}"` : ''}>${esc(label)}</button>`;
  const image = (name, alt, cls = '') =>
    `<img src="./assets/images/${name}" alt="${esc(alt)}" class="${cls}" draggable="false">`;
  function feedback(id, text, good) {
    const el = $(id);
    el.hidden = false;
    el.className = 'fb ' + (good ? 'good' : 'bad');
    const host = el.closest('.screen');
    if (host && !good && host.id === 'screen-parts') {
      host
        .querySelectorAll('.chip2')
        .forEach((b) => b.classList.toggle('wrong', b.classList.contains('selected')));
    }
    el.textContent = text;
  }
  function punch(n) {
    if (state.punched.has(n)) return;
    state.punched.add(n);
    syncChrome();
    $('#punchText').textContent = fmt(D.ui.ticketPunched, { stop: STOPS[n].h });
    const el = $('#punch');
    el.hidden = false;
    el.classList.remove('animate');
    void el.offsetWidth;
    el.classList.add('animate');
    later(() => (el.hidden = true), 1600);
  }
  function syncChrome() {
    $('#trail').innerHTML = SECTIONS.map(
      (s, i) =>
        `<button type="button" data-stop="${i}"${i === state.screen ? ' aria-current="step"' : ''} class="${state.punched.has(i - 1) ? 'done' : state.visited.has(i) ? 'visited' : ''}">${esc(s.name)}</button>`,
    ).join('');
    $$('#trail button').forEach((b) => (b.onclick = () => go(+b.dataset.stop)));
    $('#holes').innerHTML = STOPS.map(
      (s, i) =>
        `<span class="hole ${state.punched.has(i) ? 'punched' : ''}" aria-label="${esc(s.h)}: ${state.punched.has(i) ? 'complete' : 'incomplete'}"><i aria-hidden="true"></i>${esc(s.h)}</span>`,
    ).join('');
    $('#backBtn').disabled = state.screen === 0;
    $('#nextBtn').hidden = state.screen === 6;
    $('#nextBtn').classList.toggle('ready', state.punched.has(state.screen - 1));
    $('#homeBtn').hidden = state.screen === 0;
    const sign = SECTIONS[state.screen].sign;
    $('#stopTag').textContent = sign[0];
    $('#stopTag').hidden = state.screen === 0;
    stage.dataset.currentScreen = screenIds[state.screen];
    $('#instruction').innerHTML =
      (state.screen === 0 ? esc(sign[1]) + '! ' : '') +
      esc(sign[2]).replace('Begin at Sanchi', '<strong>Begin at Sanchi</strong>');
  }
  function go(n) {
    window.WidgetTour?.close();
    clearPending();
    closeModal(false);
    state.screen = Math.max(0, Math.min(6, n));
    state.visited.add(state.screen);
    $$('.screen').forEach((el, i) => {
      el.hidden = i !== state.screen;
      el.classList.toggle('is-active', i === state.screen);
    });
    const host = $('#screen-' + screenIds[state.screen] + ' .activity');
    host.innerHTML = '';
    renderers[state.screen](host);
    syncChrome();
  }
  function openModal(html, onReady, onDismiss) {
    modalOpener = document.activeElement;
    modalDismiss = onDismiss;
    $('#modalCard').innerHTML = html;
    modal.hidden = false;
    document.body.classList.add('has-modal');
    stage.inert = true;
    onReady?.($('#modalCard'));
    $('#modalCard button')?.focus();
  }
  function closeModal(restore = true) {
    if (modal.hidden) return;
    const dismissed = modalDismiss;
    modalDismiss = null;
    modal.hidden = true;
    document.body.classList.remove('has-modal');
    stage.inert = false;
    if (restore && modalOpener?.isConnected) modalOpener.focus();
    dismissed?.();
  }
  function trapFocus(event, root) {
    if (event.key !== 'Tab') return;
    const items = $$('button:not([disabled]),[tabindex="0"]', root).filter(
      (e) => !e.hidden && e.offsetParent !== null,
    );
    if (!items.length) return;
    const first = items[0],
      last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    } else trapFocus(e, $('#modalCard'));
  });
  function renderWelcome(host) {
    host.innerHTML = `<div class="sec"><div class="visual scene">${image('intro.png', D.alt.intro)}</div><div class="side route-panel"><h2 class="q">${esc(D.ui.route)}</h2><ol class="vroute">${SECTIONS.map((s, i) => `<li><button type="button" data-route="${i}"><span class="dot ${i === 0 ? 'is-current' : ''}" aria-hidden="true"></span>${esc(s.name)}</button></li>`).join('')}</ol>${button(D.ui.begin, 'btn primary', 'begin')}<p class="ticket-note">${esc(D.ui.ticketNote)}</p></div></div>`;
    $('#begin').onclick = () => go(1);
    $$('[data-route]', host).forEach((b) => (b.onclick = () => go(+b.dataset.route)));
  }
  function renderArrival(host) {
    const A = D.arrival;
    host.innerHTML = `<div class="sec"><div class="visual scene">${image('arrival.png', D.alt.arrival, state.arrival ? '' : 'dawn-image')}</div><div class="side"><h2 class="q">${esc(A.question)}</h2><div class="opts">${A.options.map((o, i) => `<button type="button" class="opt ${state.arrival && i === A.answer ? 'right' : ''}" data-answer="${i}"${state.arrival ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div><p id="arrival-feedback" class="fb" role="status" aria-live="polite" hidden></p>${state.arrival ? '' : button(D.ui.reveal, 'btn quiet', 'reveal-answer')}</div></div>`;
    if (state.arrival) feedback('#arrival-feedback', A.success, true);
    const win = () => {
      state.arrival = true;
      $$('[data-answer]', host).forEach((b) => {
        b.disabled = true;
        b.classList.remove('wrong');
        b.classList.toggle('right', +b.dataset.answer === A.answer);
      });
      $('#reveal-answer')?.remove();
      feedback('#arrival-feedback', A.success, true);
      punch(0);
    };
    $$('[data-answer]', host).forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.answer;
          if (i === A.answer) return win();
          b.classList.add('wrong');
          feedback('#arrival-feedback', A.wrong[i], false);
        }),
    );
    if ($('#reveal-answer')) $('#reveal-answer').onclick = win;
  }
  function renderParts(host) {
    let selected = null,
      busy = false;
    const remaining = () => CLUES.find((c) => !state.parts.has(c.p));
    host.innerHTML = `<div class="sec"><div class="visual" id="parts-art"></div><div class="side"><p class="counter" id="parts-counter"></p><div class="clue" id="parts-clue"></div><div class="chips">${['torana', 'upper', 'anda', 'lower', 'vedika'].map((p) => `<button type="button" class="chip2 ${state.parts.has(p) ? 'used' : ''}" data-part="${p}" aria-pressed="false">${esc(NAMES[p])}</button>`).join('')}</div><p class="keyboard-note">${esc(D.ui.keyboard)}</p><p class="fb" id="parts-feedback" role="status" aria-live="polite" hidden></p></div></div>`;
    const targetLayout = {
      anda: [31, 27, 38, 33],
      upper: [19, 59, 56, 12],
      lower: [3, 84, 94, 6],
      vedika: [10, 71, 80, 12],
      torana: [42, 45, 16, 39],
    };
    const draw = (fresh) => {
      const view = $('#parts-art');
      view.innerHTML = art(
        buildStupa(state.parts, { dim: true, labels: true, fresh, label: D.alt.stupa }),
      );
      const overlay = document.createElement('div');
      overlay.className = 'stupa-targets';
      for (const p of PARTS) {
        const [l, t, w, h] = targetLayout[p];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'part-target';
        b.dataset.zone = p;
        b.setAttribute('aria-label', NAMES[p]);
        b.style.cssText = `left:${l}%;top:${t}%;width:${w}%;height:${h}%`;
        b.onclick = (e) => {
          if (selected) {
            if (e.detail === 0) attempt(selected, p);
            else drop(selected, e);
          }
        };
        overlay.appendChild(b);
      }
      view.appendChild(overlay);
    };
    const clue = () => {
      const c = remaining();
      $('#parts-counter').textContent = c
        ? fmt(D.parts.counter, { n: state.parts.size + 1 })
        : D.parts.doneCounter;
      $('#parts-clue').textContent = c ? c.c : D.parts.done;
    };
    function select(p) {
      selected = p;
      $$('.chip2', host).forEach((b) => {
        b.classList.toggle('selected', b.dataset.part === p);
        b.setAttribute('aria-pressed', String(b.dataset.part === p));
      });
      feedback('#parts-feedback', fmt(D.ui.selected, { part: NAMES[p] }), true);
    }
    function attempt(p, zone) {
      if (busy || !remaining() || state.parts.has(p)) return;
      const wanted = remaining().p;
      if (p !== wanted) {
        $('#parts-art').classList.remove('shake');
        void $('#parts-art').offsetWidth;
        $('#parts-art').classList.add('shake');
        feedback('#parts-feedback', fmt(D.parts.wrong, { part: NAMES[p] }), false);
        return;
      }
      if (zone !== p) {
        feedback('#parts-feedback', D.parts.location, false);
        return;
      }
      state.parts.add(p);
      selected = null;
      busy = true;
      draw(p);
      if (state.parts.size === 5) punch(1);
      const chip = $(`[data-part="${p}"]`, host);
      chip.classList.add('used');
      chip.setAttribute('aria-pressed', 'false');
      feedback('#parts-feedback', fmt(D.parts.right, { part: NAMES[p] }), true);
      later(() => {
        busy = false;
        clue();
        if (state.parts.size === 5) punch(1);
        else $('.chip2:not(.used)', host)?.focus();
      }, 750);
    }
    function drop(p, e) {
      const svg = $('#parts-art svg'),
        r = svg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        return;
      const x = ((e.clientX - r.left) / r.width) * 800,
        y = ((e.clientY - r.top) / r.height) * 470;
      const hit = document
        .elementsFromPoint(e.clientX, e.clientY)
        .map((el) => el.closest?.('[data-zone]'))
        .find(Boolean);
      const zone = hit?.dataset.zone;
      const inOwn = ZONES[p].some(([l, t, r, b]) => x >= l && x <= r && y >= t && y <= b);
      attempt(p, inOwn ? p : zone);
    }
    draw();
    clue();
    if (state.parts.size === 5 && !state.punched.has(1)) punch(1);
    $$('.chip2', host).forEach((chip) => {
      let suppress = false;
      chip.onclick = (e) => {
        if (suppress) {
          suppress = false;
          return;
        }
        if (!busy && !state.parts.has(chip.dataset.part)) {
          select(chip.dataset.part);
          if (e.detail === 0) $('.part-target', host)?.focus();
        }
      };
      chip.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || busy || state.parts.has(chip.dataset.part)) return;
        const start = { x: e.clientX, y: e.clientY };
        let ghost = null;
        const rect = chip.getBoundingClientRect();
        chip.setPointerCapture(e.pointerId);
        const move = (ev) => {
          if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 8) return;
          if (!ghost) {
            ghost = chip.cloneNode(true);
            ghost.classList.add('floating');
            ghost.removeAttribute('id');
            ghost.removeAttribute('tabindex');
            ghost.setAttribute('aria-hidden', 'true');
            ghost.style.width = rect.width + 'px';
            ghost.style.fontSize = 26 * (rect.width / chip.offsetWidth) + 'px';
            ghost.style.padding = '10px';
            document.body.appendChild(ghost);
            chip.classList.add('lifting');
          }
          ghost.style.left = ev.clientX - rect.width / 2 + 'px';
          ghost.style.top = ev.clientY - rect.height / 2 + 'px';
        };
        const cleanup = (keep = false) => {
          chip.removeEventListener('pointermove', move);
          chip.removeEventListener('pointerup', up);
          chip.removeEventListener('pointercancel', cancel);
          if (!keep) ghost?.remove();
          chip.classList.remove('lifting');
          dragCancel = null;
        };
        const up = (ev) => {
          const dragged = !!ghost;
          cleanup(true);
          if (dragged) {
            suppress = true;
            const before = state.parts.size;
            drop(chip.dataset.part, ev);
            if (state.parts.size === before && !reduce()) {
              ghost
                .animate(
                  [
                    { left: ghost.style.left, top: ghost.style.top },
                    { left: rect.left + 'px', top: rect.top + 'px' },
                  ],
                  { duration: 180, easing: 'ease-out' },
                )
                .finished.finally(() => ghost.remove());
            } else ghost.remove();
          }
        };
        const cancel = () => {
          cleanup();
          suppress = true;
        };
        chip.addEventListener('pointermove', move);
        chip.addEventListener('pointerup', up);
        chip.addEventListener('pointercancel', cancel);
        dragCancel = cancel;
      });
    });
  }
  function renderGuide(host) {
    let current = null;
    host.innerHTML = `<div class="sec"><div class="visual"><div class="guide">${art(buildStupa(new Set(PARTS)))}<h3>${esc(D.guide.heading)}</h3><p class="meta">${esc(D.guide.subtitle)}</p><p class="body">${GUIDE.map((g, i) => (typeof g === 'string' ? esc(g) : `<button type="button" class="w ${state.guide.has(i) ? 'fixed' : state.guideChecked.has(i) ? 'ok' : ''}" data-word="${i}">${esc(state.guide.has(i) ? g.fix : g.w)}</button>`)).join('')}</p></div><div class="toast" id="guide-toast" role="status" hidden></div></div><div class="side"><h2 class="q counter" id="guide-counter">${esc(fmt(D.guide.counter, { n: state.guide.size }))}</h2><div id="fixbox"><p class="sub">${esc(state.guide.size === 5 ? D.guide.done : D.guide.prompt)}</p></div><p class="fb" id="guide-feedback" role="status" aria-live="polite" hidden></p></div></div>`;
    $$('[data-word]', host).forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.word,
            g = GUIDE[i];
          if (state.guide.has(i)) return;
          $$('.w', host).forEach((el) => el.classList.remove('sel'));
          if (!g.fix) {
            state.guideChecked.add(i);
            b.classList.add('ok');
            const toast = $('#guide-toast');
            toast.textContent = D.guide.correct;
            toast.hidden = false;
            later(() => (toast.hidden = true), 1500);
            return;
          }
          current = i;
          b.classList.add('sel');
          $('#fixbox').innerHTML =
            `<p class="sub">${esc(fmt(D.guide.replace, { word: g.w }))}</p><div class="opts" style="margin-top:20px">${g.opts.map((o, k) => `<button type="button" class="opt" data-replacement="${k}">${esc(o)}</button>`).join('')}</div>`;
          $$('[data-replacement]', host).forEach(
            (o) =>
              (o.onclick = () => {
                if (current !== i) return;
                if (g.opts[+o.dataset.replacement] !== g.fix) {
                  o.classList.add('wrong');
                  feedback('#guide-feedback', D.guide.wrong, false);
                  return;
                }
                state.guide.add(i);
                b.textContent = g.fix;
                b.classList.remove('sel');
                b.classList.add('fixed');
                $('#guide-counter').textContent = fmt(D.guide.counter, { n: state.guide.size });
                $('#fixbox').innerHTML =
                  `<p class="sub">${esc(state.guide.size === 5 ? D.guide.done : D.guide.next)}</p>`;
                $('#guide-feedback').hidden = true;
                b.focus();
                if (state.guide.size === 5) punch(2);
              }),
          );
        }),
    );
  }
  function gateway(fresh = -1) {
    return `<div class="gateway">${image('gateway-base.png', D.alt.gateway, 'gateway-base')}${[0, 1, 2, 3].map((i) => `<div class="gateway-slot ${i === fresh ? 'carved' : i === state.workshop.length ? 'active' : ''}" style="left:${15.45 + i * 18.2}%">${state.workshop[i] ? image(D.assets[state.workshop[i]], ICON_NAME[state.workshop[i]]) : ''}${i === fresh ? Array.from({ length: 12 }, (_, k) => `<i class="dust" style="--dx:${(k - 6) * 10}px;--dy:${30 + k * 4}px;animation-delay:${k * 20}ms"></i>`).join('') : ''}</div>`).join('')}</div>`;
  }
  function renderWorkshop(host) {
    let busy = false;
    const draw = (fresh = -1) => {
      host.innerHTML = `<div class="sec"><div class="visual" id="workshop-art">${gateway(fresh)}</div><div class="side" id="workshop-side"></div></div>`;
      const side = $('#workshop-side'),
        n = state.workshop.length;
      if (n === 4) {
        side.innerHTML = `<h2 class="q">${esc(D.workshop.doneTitle)}</h2><p class="fb good" role="status">${esc(D.workshop.done)}</p>`;
        if (!state.punched.has(3)) punch(3);
        return;
      }
      const order = ORDERS[n];
      side.innerHTML = `<p class="counter">${esc(fmt(D.workshop.counter, { n: n + 1 }))}</p><div class="order">${esc(order.req)}</div><div class="picopts">${order.opts.map((k) => `<button type="button" class="picopt" data-carving="${k}">${image(D.assets[k], '')}<span>${esc(ICON_NAME[k])}</span></button>`).join('')}</div><p class="fb" id="workshop-feedback" role="status" aria-live="polite" hidden></p>`;
      $$('[data-carving]', side).forEach(
        (b) =>
          (b.onclick = () => {
            if (busy) return;
            const choice = b.dataset.carving;
            if (choice !== order.a) {
              b.classList.remove('shake');
              void b.offsetWidth;
              b.classList.add('wrong', 'shake');
              feedback(
                '#workshop-feedback',
                choice === 'person' ? D.workshop.wrongHuman : D.workshop.wrong,
                false,
              );
              return;
            }
            busy = true;
            $$('[data-carving]', side).forEach((x) => (x.disabled = true));
            b.classList.add('right');
            state.workshop.push(choice);
            if (state.workshop.length === 4) punch(3);
            $('#workshop-art').innerHTML = gateway(n);
            feedback('#workshop-feedback', order.ok, true);
            later(() => {
              busy = false;
              draw();
            }, 1700);
          }),
      );
    };
    draw();
  }
  function renderRailing(host) {
    let busy = false;
    host.innerHTML = `<div class="sec"><div class="visual" id="railing-art"></div><div class="side" id="railing-side"></div></div>`;
    const draw = (fresh = -1) =>
      ($('#railing-art').innerHTML = art(railSVG(state.railing, fresh, state.railing === 8)));
    const finish = () => {
      draw();
      $('#railing-side').innerHTML =
        `<h2 class="q">${esc(D.railing.done)}</h2>${state.donor ? `<p class="fb good" role="status">${esc(D.railing.final)}</p>` : button(D.railing.read, 'btn primary', 'read-stone')}`;
      if ($('#read-stone')) $('#read-stone').onclick = readStone;
    };
    const show = () => {
      busy = false;
      if (state.railing === 8) return finish();
      const c = CLAIMS[state.railing];
      $('#railing-side').innerHTML =
        `<p class="counter">${esc(fmt(D.railing.counter, { n: state.railing + 1 }))}</p><div class="claim">${esc(c.c)}</div><div class="row verdicts">${button(D.railing.stands, 'btn tf', 'stands')}${button(D.railing.crumbles, 'btn tf', 'crumbles')}</div><p class="fb" id="railing-feedback" role="status" aria-live="polite" hidden></p>`;
      const answer = (v) => {
        if (busy) return;
        if (v !== c.t) {
          $('.claim', host).classList.remove('shake');
          void $('.claim', host).offsetWidth;
          $('.claim', host).classList.add('shake');
          feedback('#railing-feedback', D.railing.wrong, false);
          return;
        }
        busy = true;
        $('#stands').disabled = true;
        $('#crumbles').disabled = true;
        feedback(
          '#railing-feedback',
          (c.t ? D.railing.stands : D.railing.crumbles) + '. ' + c.why,
          true,
        );
        $('.claim', host).classList.add(c.t ? 'stand' : 'crumble');
        state.railing++;
        draw(state.railing - 1);
        later(show, 3300);
      };
      $('#stands').onclick = () => answer(true);
      $('#crumbles').onclick = () => answer(false);
    };
    function readStone() {
      let revealed = false;
      openModal(
        `<div class="stone-closeup">${art(railSVG(8, -1, true).replace('viewBox="0 0 1000 560"', 'viewBox="60 240 880 90"'))}</div><h2 id="modalTitle">${esc(D.railing.question)}</h2><div id="donor-content">${button(D.railing.reveal, 'btn primary', 'reveal-donor')}</div>${button(D.ui.close, 'btn quiet', 'close-stone')}`,
        () => {
          $('#reveal-donor').onclick = () => {
            revealed = true;
            $('#donor-content').innerHTML =
              `<p class="fb good">${esc(D.railing.answer)}</p><p class="q" style="margin-top:20px">${esc(D.railing.reflection)}</p>`;
            $('#close-stone').focus();
          };
          $('#close-stone').onclick = () => closeModal();
        },
        () => {
          if (revealed) {
            state.donor = true;
            finish();
            punch(4);
            $('#nextBtn').focus();
          } else $('#read-stone')?.focus();
        },
      );
    }
    draw();
    show();
  }
  function renderSouvenir(host) {
    host.innerHTML = `<div class="cards2">${['Sanchi', 'Bharhut']
      .map((place) => {
        const slug = place.toLowerCase();
        return `<button type="button" class="pcard" aria-label="${esc(fmt(D.alt.postcard, { place }))}" aria-pressed="false"><span class="pin"><span class="face f">${image('postcard-' + slug + '.png', fmt(D.alt.postcard, { place }))}<span class="postcard-front-caption">${esc(fmt(D.alt.postcard, { place }))}</span></span><span class="face b" aria-hidden="true"><span class="msg"><span class="postcard-heading">${esc(fmt(D.alt.postcard, { place }))}</span>${POST[place].map((t) => `<span class="postcard-fact">&bull; ${t}</span>`).join('')}</span><span class="addr"><span class="stampwrap">${image('stamp-' + slug + '.png', '')}<span class="postmark">${place}</span></span><span><span class="address-line">${esc(D.ui.to)}</span><span class="address-line">${esc(D.ui.from)}</span></span></span></span></span><span class="hint">${esc(D.ui.flip)}</span></button>`;
      })
      .join(
        '',
      )}</div><div class="souvenir-actions"><span id="ticket-count">${esc(fmt(D.ui.count, { n: state.punched.size }))}</span>${button(D.ui.restart, 'btn primary', 'restart-tour')}</div>`;
    $$('.pcard', host).forEach(
      (c) =>
        (c.onclick = () => {
          const flipped = c.classList.toggle('flip');
          c.setAttribute('aria-pressed', String(flipped));
          $('.face.f', c).setAttribute('aria-hidden', String(flipped));
          $('.face.b', c).setAttribute('aria-hidden', String(!flipped));
        }),
    );
    $('#restart-tour').onclick = () => {
      openModal(
        `<h2 id="modalTitle">${esc(D.ui.resetTitle)}</h2><p>${esc(D.ui.resetText)}</p><div class="row">${button(D.ui.cancel, 'btn quiet', 'reset-cancel')}${button(D.ui.restart, 'btn primary', 'reset-confirm')}</div>`,
        () => {
          $('#reset-cancel').onclick = () => closeModal();
          $('#reset-confirm').onclick = () => {
            closeModal(false);
            state.punched.clear();
            state.visited.clear();
            state.visited.add(0);
            state.arrival = false;
            state.parts.clear();
            state.guide.clear();
            state.guideChecked.clear();
            state.workshop = [];
            state.railing = 0;
            state.donor = false;
            go(0);
            $('#begin').focus();
          };
        },
      );
    };
  }
  const renderers = [
    renderWelcome,
    renderArrival,
    renderParts,
    renderGuide,
    renderWorkshop,
    renderRailing,
    renderSouvenir,
  ];
  $('#widgetTitle').textContent = '\u200b' + D.title + '\u200b';
  $('#versionId').textContent = D.version;
  for (const [id, key] of [
    ['ticketTitle', 'ticketTitle'],
    ['ticketSubtitle', 'ticketSubtitle'],
    ['backBtn', 'back'],
    ['nextBtn', 'next'],
    ['disclaimer', 'disclaimer'],
    ['tourBack', 'tourBack'],
    ['tourNext', 'tourNext'],
  ])
    $('#' + id).textContent = D.ui[key];
  $('#homeBtn').setAttribute('aria-label', D.ui.home);
  $('#themeBtn').setAttribute('aria-label', D.ui.theme);
  $('#tourSkip').setAttribute('aria-label', D.ui.tourClose);
  $('#backBtn').onclick = () => go(state.screen - 1);
  $('#nextBtn').onclick = () => go(state.screen + 1);
  $('#homeBtn').onclick = () => go(0);
  let theme = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
  const setTheme = () => {
    document.body.dataset.theme = theme;
    $('#themeBtn').setAttribute('aria-pressed', String(theme === 'dark'));
  };
  setTheme();
  $('#themeBtn').onclick = () => {
    theme = theme === 'light' ? 'dark' : 'light';
    setTheme();
  };
  window.WidgetApp = { go, trapFocus };
  const S = 'stroke="var(--carve)" stroke-linejoin="round" stroke-linecap="round"';
  const defs = `<defs>
 <filter id="relief" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="2.5" dy="3.5" stdDeviation="1.6" flood-color="#2a1a10" flood-opacity=".45"/></filter>
 <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .24  0 0 0 0 .15  0 0 0 .22 0"/></filter>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky2)"/><stop offset="1" stop-color="var(--sky1)"/></linearGradient>
</defs>`;
  function stupaMini(x, y, s = 1) {
    // y=base
    let posts = '';
    for (let i = -4; i <= 4; i++)
      posts += `<rect x="${x + i * 14 * s - 3 * s}" y="${y - 30 * s}" width="${6 * s}" height="${30 * s}" fill="var(--stone-hi)" ${S} stroke-width="1.5"/>`;
    return `<g filter="url(#relief)">
   <rect x="${x - 58 * s}" y="${y - 48 * s}" width="${116 * s}" height="${18 * s}" fill="var(--stone)" ${S} stroke-width="2"/>
   <path d="M${x - 55 * s} ${y - 48 * s} A${55 * s} ${52 * s} 0 0 1 ${x + 55 * s} ${y - 48 * s}Z" fill="var(--stone-hi)" ${S} stroke-width="2.5"/>
   <rect x="${x - 10 * s}" y="${y - 112 * s}" width="${20 * s}" height="${12 * s}" fill="var(--stone)" ${S} stroke-width="2"/>
   <path d="M${x} ${y - 112 * s} L${x} ${y - 140 * s} M${x - 16 * s} ${y - 128 * s} L${x + 16 * s} ${y - 128 * s} M${x - 12 * s} ${y - 138 * s} L${x + 12 * s} ${y - 138 * s}" stroke="var(--carve)" stroke-width="${2.5 * s}" fill="none"/>
   <path d="M${x - 40 * s} ${y - 80 * s} Q${x - 20 * s} ${y - 62 * s} ${x} ${y - 80 * s} Q${x + 20 * s} ${y - 62 * s} ${x + 40 * s} ${y - 80 * s}" stroke="var(--carve)" stroke-width="2" fill="none"/>
   <rect x="${x - 66 * s}" y="${y - 34 * s}" width="${132 * s}" height="${6 * s}" fill="var(--stone-hi)" ${S} stroke-width="1.5"/>${posts}</g>`;
  }
  function inscription(x, y, w) {
    let d = '';
    let cx = x + 14;
    let seed = 7;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    while (cx < x + w - 20) {
      const t = Math.floor(rnd() * 5);
      if (t === 0) d += `M${cx} ${y - 10} L${cx} ${y + 10} M${cx - 6} ${y} L${cx + 6} ${y} `;
      if (t === 1) d += `M${cx - 6} ${y + 10} L${cx} ${y - 10} L${cx + 6} ${y + 10} `;
      if (t === 2) d += `M${cx - 6} ${y - 10} L${cx + 6} ${y - 10} L${cx + 6} ${y + 10} `;
      if (t === 3) d += `M${cx} ${y - 10} L${cx} ${y + 10} M${cx} ${y - 10} L${cx + 7} ${y - 4} `;
      if (t === 4)
        d += `M${cx - 6} ${y} A6 6 0 1 0 ${cx + 6} ${y} M${cx} ${y - 10} L${cx} ${y - 4} `;
      cx += 24;
    }
    return `<rect x="${x}" y="${y - 22}" width="${w}" height="44" rx="4" fill="var(--stone-hi)" ${S} stroke-width="2" filter="url(#relief)"/><path d="${d}" stroke="var(--carve)" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }

  /* ---------- Stupa elevation (Fig. 3.10-style) ---------- */
  function torana(cx, s) {
    const b = 392,
      top = b - 178 * s;
    const beam = (y) =>
      `<rect x="${cx - 62 * s}" y="${y}" width="${124 * s}" height="${12 * s}" rx="${5 * s}" fill="var(--stone-hi)" ${S} stroke-width="2"/><circle cx="${cx - 62 * s}" cy="${y + 6 * s}" r="${8 * s}" fill="var(--stone)" ${S} stroke-width="2"/><circle cx="${cx + 62 * s}" cy="${y + 6 * s}" r="${8 * s}" fill="var(--stone)" ${S} stroke-width="2"/>`;
    return `<rect x="${cx - 40 * s}" y="${top}" width="${14 * s}" height="${b - top}" fill="var(--stone-hi)" ${S} stroke-width="2"/><rect x="${cx + 26 * s}" y="${top}" width="${14 * s}" height="${b - top}" fill="var(--stone-hi)" ${S} stroke-width="2"/>${beam(top)}${beam(top + 26 * s)}${beam(top + 52 * s)}<path d="M${cx - 20 * s} ${top + 4 * s} l0 -14 M${cx + 20 * s} ${top + 4 * s} l0 -14 M${cx} ${top + 2 * s} l0 -18" stroke="var(--carve)" stroke-width="${4 * s}"/><circle cx="${cx}" cy="${top - 20 * s}" r="${7 * s}" fill="var(--stone)" ${S} stroke-width="2"/>`;
  }
  function partSVG(p) {
    if (p === 'lower')
      return `<path d="M60 386 L740 386 L776 414 L24 414Z" fill="var(--path)" ${S} stroke-width="2"/>${[120, 220, 320, 420, 520, 620, 700].map((x) => `<path d="M${x} 388 l-8 24" stroke="var(--carve)" stroke-width="1.5"/>`).join('')}`;
    if (p === 'upper') {
      let posts = '';
      for (let x = 212; x <= 588; x += 16)
        posts += `<rect x="${x - 3}" y="${278}" width="6" height="16" fill="var(--stone-hi)" ${S} stroke-width="1.2"/>`;
      return `<rect x="200" y="294" width="400" height="44" fill="var(--stone-lo)" ${S} stroke-width="2"/><rect x="196" y="290" width="408" height="8" fill="var(--path)" ${S} stroke-width="1.5"/>${posts}<rect x="206" y="274" width="388" height="5" fill="var(--stone-hi)" ${S} stroke-width="1.2"/><path d="M128 386 L198 300 L224 300 L156 386Z" fill="var(--stone)" ${S} stroke-width="2"/>${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${136 + k * 12} ${376 - k * 14} l24 0" stroke="var(--carve)" stroke-width="1.5"/>`).join('')}`;
    }
    if (p === 'anda')
      return `<path d="M212 290 A188 164 0 0 1 588 290Z" fill="var(--stone)" ${S} stroke-width="2.5"/><path d="M262 290 A138 128 0 0 1 400 162" fill="none" stroke="var(--stone-hi)" stroke-width="10" stroke-linecap="round" opacity=".7"/><rect x="368" y="104" width="64" height="24" fill="var(--stone-hi)" ${S} stroke-width="2"/>${[378, 390, 402, 414].map((x) => `<path d="M${x} 108 l0 16" stroke="var(--carve)" stroke-width="1.5"/>`).join('')}<path d="M400 104 L400 58" stroke="var(--carve)" stroke-width="4"/><path d="M372 86 L428 86 M378 72 L422 72 M384 60 L416 60" stroke="var(--carve)" stroke-width="5" stroke-linecap="round"/>`;
    if (p === 'vedika') {
      let posts = '';
      for (let x = 96; x <= 704; x += 22) {
        if (x > 336 && x < 464) continue;
        posts += `<rect x="${x - 5}" y="334" width="10" height="54" fill="var(--stone-hi)" ${S} stroke-width="1.5"/>`;
      }
      const rail = (y) =>
        `<rect x="90" y="${y}" width="250" height="7" fill="var(--stone-hi)" ${S} stroke-width="1.2"/><rect x="460" y="${y}" width="250" height="7" fill="var(--stone-hi)" ${S} stroke-width="1.2"/>`;
      return (
        posts +
        rail(346) +
        rail(360) +
        rail(374) +
        `<rect x="86" y="326" width="258" height="10" rx="4" fill="var(--stone)" ${S} stroke-width="1.5"/><rect x="456" y="326" width="258" height="10" rx="4" fill="var(--stone)" ${S} stroke-width="1.5"/>`
      );
    }
    if (p === 'torana') return torana(400, 1) + torana(62, 0.78) + torana(738, 0.78);
  }
  function buildStupa(built, opts = {}) {
    let svg = `<svg viewBox="0 0 800 470" preserveAspectRatio="none" role="img" aria-label="${esc(opts.label || D.alt.stupa)}"><rect width="800" height="470" fill="#35280e"/><image href="./assets/svg/stupa-outline.svg" width="800" height="470"/>`;
    for (const part of PARTS) {
      if (!built.has(part)) continue;
      const zones = ZONES[part]
        .map(
          ([x1, y1, x2, y2]) =>
            `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}"/>`,
        )
        .join('');
      svg += `<defs><clipPath id="lit-${part}">${zones}</clipPath></defs><g class="part on ${opts.fresh === part ? 'flashon' : ''}" clip-path="url(#lit-${part})"><image href="./assets/svg/stupa-illuminated.svg" width="800" height="470"/></g>`;
    }
    if (opts.labels)
      for (const part of PARTS)
        if (built.has(part)) {
          const [label, tx, ty, anchor, x1, y1, x2, y2] = PLABEL[part];
          svg += `<g><path d="M${x1} ${y1} L${x2} ${y2}" stroke="#ffb341" stroke-width="2"/><text class="plabel" x="${tx}" y="${ty}" text-anchor="${anchor}" fill="#ffb341" style="paint-order:stroke;stroke:#35280e;stroke-width:5px">${label}</text></g>`;
        }
    return svg + '</svg>';
  }
  function railSVG(n, fresh, done) {
    let s = `<svg viewBox="0 0 1000 560" role="img" aria-label="${D.alt.railing}">${defs}<rect width="1000" height="560" fill="var(--surface)"/><rect y="500" width="1000" height="60" fill="var(--surface-2)"/><g opacity=".3">${stupaMini(500, 470, 2.4)}</g>`;
    s += `<rect x="60" y="470" width="880" height="30" rx="4" fill="var(--stone-lo)" ${S} stroke-width="2"/>`;
    const X = (k) => 110 + k * 111;
    for (let k = 0; k < 7; k++)
      if (k + 1 < n) {
        for (const y of [335, 385, 435])
          s += `<rect x="${X(k) + 24}" y="${y - 8}" width="63" height="16" rx="8" fill="var(--stone-hi)" ${S} stroke-width="1.5" class="${fresh === k + 1 ? 'rise' : ''}" style="transform-box:fill-box"/>`;
      }
    for (let k = 0; k < 8; k++) {
      const x = X(k);
      if (k < n) {
        s += `<g class="${fresh === k ? 'rise' : ''}" style="transform-box:fill-box" filter="url(#relief)"><rect x="${x - 24}" y="300" width="48" height="170" fill="var(--stone-hi)" ${S} stroke-width="2"/><circle cx="${x}" cy="385" r="18" fill="var(--stone)" ${S} stroke-width="2"/><circle cx="${x}" cy="385" r="7" fill="var(--stone-hi)" ${S} stroke-width="1.5"/>${[
          0, 1, 2, 3, 4, 5, 6, 7,
        ]
          .map((i) => {
            const t = (i * Math.PI) / 4;
            return `<circle cx="${(x + Math.cos(t) * 12.5).toFixed(1)}" cy="${(385 + Math.sin(t) * 12.5).toFixed(1)}" r="3" fill="var(--stone-hi)"/>`;
          })
          .join(
            '',
          )}<path d="M${x - 16} 300 A16 16 0 0 0 ${x + 16} 300 M${x - 16} 470 A16 16 0 0 1 ${x + 16} 470" fill="none" stroke="var(--carve)" stroke-width="2"/></g>`;
      } else
        s += `<rect x="${x - 24}" y="300" width="48" height="170" fill="none" stroke="var(--line)" stroke-width="3" stroke-dasharray="8 6"/>`;
    }
    if (done)
      s += `<g class="rise" style="transform-box:fill-box"><rect x="70" y="262" width="860" height="46" rx="20" fill="var(--stone)" ${S} stroke-width="2"/>${inscription(110, 285, 780)}</g>`;
    else
      s += `<rect x="70" y="262" width="860" height="46" rx="20" fill="none" stroke="var(--line)" stroke-width="3" stroke-dasharray="8 6"/>`;
    return s + '</svg>';
  }

  go(0);
})();

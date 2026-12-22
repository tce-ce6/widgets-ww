/* ==========================================================================
   Population Lab (wg217) - Contextual How-to-Play Tour (Inner Screens Only)
   ========================================================================== */
(function () {
  'use strict';

  var tour = document.getElementById('tour');
  var spot = document.getElementById('tourSpot');
  var demo = document.getElementById('tourDemo');
  var card = document.getElementById('tourCard');
  var titleEl = document.getElementById('tourTitle');
  var textEl = document.getElementById('tourText');
  var countEl = document.getElementById('tourCount');
  var dotsEl = document.getElementById('tourDots');
  var backBtn = document.getElementById('tourBack');
  var nextBtn = document.getElementById('tourNext');
  var skipBtn = document.getElementById('tourSkip');
  var howBtn = document.getElementById('howBtn');
  var scrim = tour ? tour.querySelector('.tour-scrim') : null;

  if (!tour || !howBtn) return;

  var steps = [];
  var idx = 0;
  var animToken = null;
  var openerEl = null;

  function q(sel) {
    return document.querySelector(sel);
  }

  function clearDemo() {
    if (animToken) animToken.cancelled = true;
    animToken = null;
    demo.innerHTML = '';
    demo.hidden = true;
  }

  function rectOf(el) {
    if (!el || el.hidden) return null;
    var r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    return r;
  }

  function tapLoop(tok, getPt) {
    var ring = document.createElement('div');
    ring.className = 't-ring';
    demo.appendChild(ring);
    demo.hidden = false;
    var start = performance.now();
    function tick(now) {
      if (tok.cancelled) return;
      var pt = getPt();
      if (pt) {
        var ph = ((now - start) % 1300) / 1300;
        var scale = 0.75 + 0.55 * Math.sin(ph * Math.PI);
        ring.style.left = pt.x + 'px';
        ring.style.top = pt.y + 'px';
        ring.style.opacity = String(0.95 - 0.65 * ph);
        ring.style.transform = 'translate(-50%, -50%) scale(' + scale.toFixed(2) + ')';
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function pathLoop(tok, getLine) {
    var ring = document.createElement('div');
    ring.className = 't-ring';
    demo.appendChild(ring);
    demo.hidden = false;
    var start = performance.now();
    function tick(now) {
      if (tok.cancelled) return;
      var line = getLine();
      if (line) {
        var u = ((now - start) % 1900) / 1900;
        var ease = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
        ring.style.left = (line.x1 + (line.x2 - line.x1) * ease) + 'px';
        ring.style.top = line.y + 'px';
        ring.style.opacity = '0.92';
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  var STEPS_BY_SCREEN = {
    lv1: [
      {
        title: 'Read the population graph',
        text: 'Green shows the birth rate and red shows the death rate. The shaded region between them shows whether the population is growing or shrinking.',
        target: function () { return q('#screen-lv1 .chartbox-wrap'); }
      },
      {
        title: 'Move the time slider',
        text: 'On slider tasks, drag this teal handle left or right to place the marker on the graph, then press Check answer below.',
        target: function () { return q('#screen-lv1 .slider-track-wrap'); },
        demo: function (tok) {
          pathLoop(tok, function () {
            var r = rectOf(q('#time1'));
            if (!r) return null;
            return { x1: r.left + r.width * 0.25, x2: r.left + r.width * 0.72, y: r.top + r.height / 2 };
          });
        }
      },
      {
        title: 'Answer and check insights',
        text: 'Follow each prompt in the question card. You can open Insights anytime for stage notes, or use Reveal answer or Skip if you get stuck.',
        target: function () { return q('#screen-lv1 .card-right'); },
        demo: function (tok) {
          tapLoop(tok, function () {
            var btn = q('#stageChkBtn:not([hidden])') || q('#p1 .mcq-option-btn');
            var r = rectOf(btn);
            return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
          });
        }
      }
    ],
    lv2: [
      {
        title: 'Inspect the country data',
        text: 'Compare the marker on the curve with the country stats below it: births, deaths, fertility rate, life expectancy, and median age.',
        target: function () { return q('#screen-lv2 .card-left'); }
      },
      {
        title: 'Pick both Stage and Clue',
        text: 'Select Stage 1, 2, or 3 first, then pick the clue from the table that best supports your answer.',
        target: function () { return q('#p2'); },
        demo: function (tok) {
          tapLoop(tok, function () {
            var r = rectOf(q('#p2 .stage-btn'));
            return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
          });
        }
      },
      {
        title: 'Check your answer',
        text: 'Once both Stage and Clue are chosen, press Check answer at the bottom right to score points and reveal key traits for that stage.',
        target: function () { return q('#stageChkBtn:not([hidden])') || q('#insHead'); }
      }
    ],
    lv3: [
      {
        title: 'Follow Country X on the track',
        text: 'Read Country X\'s current situation and check where it sits along Stages 1, 2, and 3 above.',
        target: function () { return q('#screen-lv3 .l3-track-card'); }
      },
      {
        title: 'Advise the minister (2 tries)',
        text: 'Tap the best policy for this country. Wrong choices explain why so you can refine your second try before Country X moves forward.',
        target: function () { return q('#p3 .mcq-options-list') || q('#p3'); },
        demo: function (tok) {
          tapLoop(tok, function () {
            var r = rectOf(q('#p3 .mcq-option-btn'));
            return r ? { x: r.left + r.width * 0.35, y: r.top + r.height / 2 } : null;
          });
        }
      },
      {
        title: 'Explore all levels',
        text: 'Need a refresher on the stages? Tap Insights in the bottom left anytime, or switch levels using the top tabs.',
        target: function () { return q('#insHead'); }
      }
    ]
  };

  function positionCard(spotRect) {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    card.style.left = '';
    card.style.top = '';
    var cr = card.getBoundingClientRect();
    var pad = 16;

    if (!spotRect) {
      card.style.left = Math.max(pad, (vw - cr.width) / 2) + 'px';
      card.style.top = Math.max(pad, (vh - cr.height) / 2) + 'px';
      return;
    }

    var left = spotRect.right + 20;
    if (left + cr.width > vw - pad) left = spotRect.left - cr.width - 20;
    if (left < pad) left = Math.max(pad, Math.min(vw - cr.width - pad, spotRect.left + (spotRect.width - cr.width) / 2));

    var top = spotRect.top + 10;
    if (left >= spotRect.left && left <= spotRect.right) {
      top = spotRect.bottom + 18;
      if (top + cr.height > vh - pad) top = Math.max(pad, spotRect.top - cr.height - 18);
    }
    top = Math.max(pad, Math.min(vh - cr.height - pad, top));

    card.style.left = Math.round(left) + 'px';
    card.style.top = Math.round(top) + 'px';
  }

  function renderStep() {
    clearDemo();
    var st = steps[idx];
    if (!st) return;

    titleEl.textContent = st.title;
    textEl.textContent = st.text;
    countEl.textContent = (idx + 1) + ' of ' + steps.length;
    backBtn.disabled = idx === 0;
    nextBtn.textContent = idx === steps.length - 1 ? 'Done' : 'Next';

    dotsEl.innerHTML = '';
    for (var i = 0; i < steps.length; i++) {
      var dot = document.createElement('span');
      dot.className = 'tour-dot' + (i === idx ? ' on' : '');
      dotsEl.appendChild(dot);
    }

    var targetEl = typeof st.target === 'function' ? st.target() : null;
    var r = rectOf(targetEl);
    if (r) {
      spot.hidden = false;
      if (scrim) scrim.hidden = true;
      spot.style.left = Math.round(r.left - 8) + 'px';
      spot.style.top = Math.round(r.top - 8) + 'px';
      spot.style.width = Math.round(r.width + 16) + 'px';
      spot.style.height = Math.round(r.height + 16) + 'px';
    } else {
      spot.hidden = true;
      if (scrim) scrim.hidden = false;
    }

    positionCard(r);

    if (typeof st.demo === 'function') {
      animToken = { cancelled: false };
      st.demo(animToken);
    }
  }

  function openTour() {
    var activeScr = q('.screen.is-active');
    var key = activeScr ? activeScr.getAttribute('data-screen') : '';
    if (!STEPS_BY_SCREEN[key]) return;
    steps = STEPS_BY_SCREEN[key];
    idx = 0;
    openerEl = document.activeElement;
    tour.hidden = false;
    renderStep();
    card.setAttribute('tabindex', '-1');
    card.focus();
  }

  function closeTour() {
    if (tour.hidden) return;
    clearDemo();
    tour.hidden = true;
    if (openerEl && document.body.contains(openerEl) && !openerEl.hidden) {
      try { openerEl.focus(); } catch (err) {}
    }
    openerEl = null;
  }

  howBtn.addEventListener('click', openTour);
  backBtn.addEventListener('click', function () {
    if (idx > 0) { idx--; renderStep(); }
  });
  nextBtn.addEventListener('click', function () {
    if (idx < steps.length - 1) { idx++; renderStep(); }
    else closeTour();
  });
  skipBtn.addEventListener('click', closeTour);
  if (scrim) scrim.addEventListener('click', closeTour);

  window.addEventListener('resize', function () {
    if (!tour.hidden) renderStep();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !tour.hidden) closeTour();
  });
})();

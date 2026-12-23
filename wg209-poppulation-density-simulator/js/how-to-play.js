/* ==========================================================================
   How to play: Guided Help Tour for wg209 Population Density Simulator.
   Triggered on clicking #howBtn; never auto-starts on page load.
   Works in viewport coordinates so it stays aligned across any --s scale.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  var $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  var howBtn = $('#howBtn');
  var tour = $('#tour');
  var spot = $('#tourSpot');
  var layer = $('#tourDemo');
  var card = $('#tourCard');

  if (!howBtn || !tour || !spot || !layer || !card) return;

  var HAND =
    '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">' +
    '<path d="M5 2L5 19L9.5 15L12.5 21.5L15.2 20.3L12.3 13.9L18.5 13.6Z" ' +
    'fill="#fff2e1" stroke="#1e293b" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  var stepIndex = 0;
  var token = 0;
  var opener = null;

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function wait(ms, tok) {
    return new Promise(function (resolve, reject) {
      window.setTimeout(function () {
        if (tok === token) resolve();
        else reject(new Error('cancel'));
      }, ms);
    });
  }

  function visible(el) {
    return el && (el.offsetParent !== null || el.getClientRects().length > 0);
  }

  function centre(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function unionRect(els) {
    var list = els.filter(visible);
    if (!list.length) return null;
    var l = 1e9;
    var t = 1e9;
    var r = -1e9;
    var b = -1e9;
    list.forEach(function (root) {
      var nodes = [root].concat($$('*', root));
      nodes.forEach(function (el) {
        var box = el.getBoundingClientRect();
        if (!box.width || !box.height) return;
        l = Math.min(l, box.left);
        t = Math.min(t, box.top);
        r = Math.max(r, box.right);
        b = Math.max(b, box.bottom);
      });
    });
    if (l > r) return null;
    return { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t };
  }

  function make(cls, pt, html) {
    var el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html || '';
    el.style.left = pt.x + 'px';
    el.style.top = pt.y + 'px';
    layer.appendChild(el);
    return el;
  }

  function ripple(pt) {
    var r = make('tour-ripple', pt);
    window.setTimeout(function () {
      r.remove();
    }, 700);
  }

  function slide(el, a, b, duration) {
    return el.animate(
      [
        { left: a.x + 'px', top: a.y + 'px' },
        { left: b.x + 'px', top: b.y + 'px' }
      ],
      { duration: duration, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
    );
  }

  function clearDemo() {
    layer.innerHTML = '';
    $$('.tour-pop').forEach(function (el) {
      el.classList.remove('tour-pop');
    });
  }

  async function tapLoop(tok, getPoints) {
    if (prefersReducedMotion()) return;
    try {
      while (tok === token) {
        var pts = getPoints();
        if (!pts.length) return;
        var first = pts[0];
        var hand = make('tour-hand', { x: first.x + 65, y: first.y + 55 }, HAND);
        var prev = { x: first.x + 65, y: first.y + 55 };
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          slide(hand, prev, p, 620);
          await wait(660, tok);
          hand.classList.add('is-press');
          ripple(p);
          await wait(220, tok);
          hand.classList.remove('is-press');
          prev = p;
          await wait(520, tok);
        }
        await wait(650, tok);
        layer.innerHTML = '';
        await wait(350, tok);
      }
    } catch (err) {
      /* step changed or closed */
    }
  }

  async function popLoop(tok, getEls) {
    if (prefersReducedMotion()) return;
    try {
      while (tok === token) {
        var list = getEls();
        for (var i = 0; i < list.length; i++) {
          var el = list[i];
          el.classList.remove('tour-pop');
          void el.offsetWidth;
          el.classList.add('tour-pop');
          await wait(320, tok);
        }
        await wait(1250, tok);
        list.forEach(function (el) {
          el.classList.remove('tour-pop');
        });
      }
    } catch (err) {
      /* step changed or closed */
    }
  }

  var STEPS = [
    {
      title: 'Starting population density (N)',
      text: 'The centre green box shows the current <b>population density (N)</b> for the active species at the start of the year.',
      target: function () {
        return unionRect([$('.center-n-box')]);
      },
      anim: function (tok) {
        return popLoop(tok, function () {
          return [$('.center-n-box')];
        });
      }
    },
    {
      title: 'Enter births, arrivals, deaths & leavers',
      text: 'Type a whole number (or click the <b>&#9650; / &#9660;</b> arrows) in all four boxes. <b>Natality (B)</b> and <b>Immigration (I)</b> add individuals, while <b>Mortality (D)</b> and <b>Emigration (E)</b> remove them.',
      target: function () {
        return unionRect([
          $('.factor-box--B'),
          $('.factor-box--I'),
          $('.factor-box--D'),
          $('.factor-box--E')
        ]);
      },
      anim: function (tok) {
        return popLoop(tok, function () {
          return [
            $('.factor-box--B'),
            $('.factor-box--I'),
            $('.factor-box--D'),
            $('.factor-box--E')
          ];
        });
      }
    },
    {
      title: 'Watch the live equation & calculate',
      text: 'As you enter numbers, the yellow formula bar updates. Once all four boxes are filled, tap <b>Calculate</b> to animate the flows and find the new population density.',
      target: function () {
        return unionRect([$('#calcBtn')]);
      },
      anim: function (tok) {
        return tapLoop(tok, function () {
          return [centre($('#calcBtn'))];
        });
      }
    },
    {
      title: 'Track population over time',
      text: 'Each calculated year adds a new point to the line graph and logs the values in <b>Year-by-year history</b> so you can spot growth, shrinkage, or stability.',
      target: function () {
        return unionRect([$('.chart-card')]);
      },
      anim: null
    },
    {
      title: 'Try a different species',
      text: 'Tap <b>Reset for a different species</b> anytime to switch to another organism with a new starting population and clear the chart.',
      target: function () {
        return unionRect([$('#resetBtn')]);
      },
      anim: function (tok) {
        return tapLoop(tok, function () {
          return [centre($('#resetBtn'))];
        });
      }
    },
    {
      title: 'Read definitions in Insights',
      text: 'Need a refresher on <b>B, I, D, E, N</b> or the balance equation? Tap <b>Insights</b> anytime for quick definitions.',
      target: function () {
        return unionRect([$('#insightsBtn')]);
      },
      anim: function (tok) {
        return tapLoop(tok, function () {
          return [centre($('#insightsBtn'))];
        });
      }
    }
  ];

  function placeCard(rect) {
    var m = 14;
    var gap = 18;
    var W = window.innerWidth;
    var H = window.innerHeight;
    var cw = card.offsetWidth;
    var ch = card.offsetHeight;
    var top;
    var left;

    if (!rect) {
      left = (W - cw) / 2;
      top = (H - ch) / 2;
    } else {
      left = rect.left + rect.width / 2 - cw / 2;
      if (rect.bottom + gap + ch <= H - m) {
        top = rect.bottom + gap;
      } else if (rect.top - gap - ch >= m) {
        top = rect.top - gap - ch;
      } else {
        top = Math.min(H - ch - m, Math.max(m, rect.top + 20));
        if (rect.left - cw - gap >= m) {
          left = rect.left - cw - gap;
        } else if (rect.right + gap + cw <= W - m) {
          left = rect.right + gap;
        } else {
          left = rect.left + rect.width / 2 < W / 2 ? W - cw - m - 16 : m + 16;
        }
      }
    }

    card.style.left = Math.max(m, Math.min(W - cw - m, left)) + 'px';
    card.style.top = Math.max(m, Math.min(H - ch - m, top)) + 'px';
  }

  function go(index) {
    stepIndex = index;
    var tok = ++token;
    clearDemo();
    var step = STEPS[index];
    var rect = step.target();
    var pad = 10;

    if (rect) {
      spot.hidden = false;
      spot.style.left = rect.left - pad + 'px';
      spot.style.top = rect.top - pad + 'px';
      spot.style.width = rect.width + pad * 2 + 'px';
      spot.style.height = rect.height + pad * 2 + 'px';
    } else {
      spot.hidden = true;
    }

    $('#tourCount').textContent = 'Step ' + (index + 1) + ' of ' + STEPS.length;
    $('#tourTitle').textContent = step.title;
    $('#tourText').innerHTML = step.text;
    $('#tourBack').hidden = index === 0;
    $('#tourNext').textContent = index === STEPS.length - 1 ? 'Start playing' : 'Next';
    $('#tourDots').innerHTML = STEPS.map(function (_, k) {
      return '<i class="' + (k === index ? 'on' : '') + '"></i>';
    }).join('');

    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');
    placeCard(rect);

    if (step.anim) step.anim(tok);
  }

  function open() {
    var insightsOverlay = $('#insightsOverlay');
    var insightsBtn = $('#insightsBtn');
    if (insightsOverlay && !insightsOverlay.hidden) {
      insightsOverlay.hidden = true;
      if (insightsBtn) insightsBtn.setAttribute('aria-expanded', 'false');
    }

    opener = document.activeElement;
    tour.classList.add('is-open', 'no-anim');
    tour.setAttribute('aria-hidden', 'false');
    go(0);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        tour.classList.remove('no-anim');
      });
    });
    $('#tourNext').focus();
  }

  function close() {
    token++;
    clearDemo();
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    if (opener && document.body.contains(opener) && visible(opener)) {
      opener.focus();
    } else {
      howBtn.focus();
    }
    opener = null;
  }

  howBtn.addEventListener('click', open);
  $('#tourSkip').addEventListener('click', close);
  $('#tourBack').addEventListener('click', function () {
    if (stepIndex > 0) go(stepIndex - 1);
  });
  $('#tourNext').addEventListener('click', function () {
    if (stepIndex < STEPS.length - 1) go(stepIndex + 1);
    else close();
  });

  document.addEventListener(
    'keydown',
    function (event) {
      if (!tour.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        event.stopImmediatePropagation();
        close();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        $('#tourNext').click();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (stepIndex > 0) $('#tourBack').click();
      } else if (event.key === 'Tab') {
        var focusables = [$('#tourSkip'), $('#tourBack'), $('#tourNext')].filter(function (el) {
          return el && !el.hidden;
        });
        if (!focusables.length) return;
        var idx = focusables.indexOf(document.activeElement);
        event.preventDefault();
        if (event.shiftKey) {
          focusables[(idx <= 0 ? focusables.length : idx) - 1].focus();
        } else {
          focusables[(idx + 1) % focusables.length].focus();
        }
      }
    },
    true
  );

  var resizeTimer;
  window.addEventListener('resize', function () {
    if (!tour.classList.contains('is-open')) return;
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      go(stepIndex);
    }, 120);
  });
})();

/* ==========================================================================
   wg295 — Interactive Guided Tour ("How to play")
   Opens strictly on Help button click (never auto-starts on page load).
   Screen- and phase-aware steps with accessible focus & keyboard navigation.
   ========================================================================== */
(function () {
  "use strict";

  var HAND_SVG =
    '<svg width="32" height="36" viewBox="0 0 32 36" fill="none">' +
    '<path d="M10 3v16l-3.5-3.2a2.2 2.2 0 0 0-3 3.2L11.5 29c1.5 1.8 3.6 3 6.2 3h4.8c4.4 0 7.5-3.4 7.5-8V14a2.2 2.2 0 0 0-4.4 0v4-6a2.2 2.2 0 0 0-4.4 0v5-7a2.2 2.2 0 0 0-4.4 0v7V3a2.4 2.4 0 0 0-6.8 0Z" ' +
    'fill="#ffffff" stroke="#000000" stroke-width="2" stroke-linejoin="round"/></svg>';

  var tourEl = document.getElementById("tour");
  var spotEl = document.getElementById("tourSpot");
  var demoEl = document.getElementById("tourDemo");
  var cardEl = document.getElementById("tourCard");
  var countEl = document.getElementById("tourCount");
  var titleEl = document.getElementById("tourTitle");
  var textEl = document.getElementById("tourText");
  var dotsEl = document.getElementById("tourDots");
  var backBtn = document.getElementById("tourBack");
  var nextBtn = document.getElementById("tourNext");
  var skipBtn = document.getElementById("tourSkip");
  var howBtn = document.getElementById("howBtn");

  var steps = [];
  var curIdx = 0;
  var prevFocus = null;
  var demoTimer = null;

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function buildStepsForContext() {
    var st = window.WG295_APP ? window.WG295_APP.getState() : { screen: "build", phase: "plan" };

    if (st.screen === "compare") {
      return [
        {
          target: ".compare-scores",
          title: "Compare fort survival",
          text: "See how many days each fort held out and how many parts were placed in their best strategic spot.",
          side: "bottom"
        },
        {
          target: ".compare-rows",
          title: "Same rule vs. changed by terrain",
          text: "Green badges mark ideas that stay the same everywhere; amber badges mark parts whose best spot depends on the site.",
          side: "top"
        },
        {
          target: ".compare-insights",
          title: "Big idea & reflection",
          text: "Read why Maratha builders adapted each plan to cliffs or open sea before starting a fresh challenge.",
          side: "top"
        },
        {
          target: "#homeBtn",
          title: "Return home or restart",
          text: "Use Start over to clear your forts, or click Home to jump back to the fort selection screen.",
          side: "left"
        }
      ];
    }

    if (st.phase === "report") {
      return [
        {
          target: ".report-score-row",
          title: "Siege outcome",
          text: "Your score shows how long the fort held out based on how many parts sit in their best places.",
          side: "left"
        },
        {
          target: ".report-chips",
          title: "Inspect every fort part",
          text: "Click any part badge or map marker to read why it held firm or where the enemy broke through.",
          side: "left"
        },
        {
          target: ".report-actions",
          title: "Improve or continue",
          text: "Choose Fix weak spots to strengthen your plan for a 365+ day victory, or build the other fort.",
          side: "left"
        }
      ];
    }

    if (st.phase === "ready") {
      return [
        {
          target: ".ready-list",
          title: "Review your placed parts",
          text: "Check all seven choices on the fort map. Click any row here or any icon on the map to move it.",
          side: "left"
        },
        {
          target: "#faceSiegeBtn",
          title: "Face the siege",
          text: "Click Face the siege to test how your fort handles enemy attacks and see how many days it holds.",
          side: "left",
          tap: true
        }
      ];
    }

    return [
      {
        target: "#stepTabs",
        title: "Step 1: Choose any fort part",
        text: "Switch between the seven parts anytime using these icon tabs. Completed parts light up in amber.",
        side: "left"
      },
      {
        target: "#siteSvg",
        title: "Step 2: Read the terrain",
        text: "Inspect steep cliffs, forests, water, and enemy approach paths. Pulsing A, B, and C rings mark candidate sites.",
        side: "right",
        tap: true
      },
      {
        target: "#optionsList",
        title: "Step 3: Place A, B, or C",
        text: "Select a ring directly on the map or click A, B, or C here. Read the Hint if you want strategic guidance.",
        side: "left"
      },
      {
        target: "#progressBadge",
        title: "Step 4: Place all 7 & face the siege",
        text: "Once all 7 parts are placed, review your layout and launch the siege test. Complete both forts to compare them!",
        side: "bottom"
      }
    ];
  }

  function clearDemo() {
    if (demoTimer) {
      clearTimeout(demoTimer);
      demoTimer = null;
    }
    demoEl.innerHTML = "";
  }

  function showTapHand(rect) {
    if (prefersReducedMotion()) return;
    var cx = rect.left + rect.width * 0.55;
    var cy = rect.top + rect.height * 0.52;

    var hand = document.createElement("div");
    hand.className = "tour-hand";
    hand.style.left = cx + "px";
    hand.style.top = cy + "px";
    hand.innerHTML = HAND_SVG;
    demoEl.appendChild(hand);

    demoTimer = setTimeout(function () {
      var ripple = document.createElement("div");
      ripple.className = "tour-ripple";
      ripple.style.left = cx + "px";
      ripple.style.top = cy + "px";
      demoEl.appendChild(ripple);
    }, 320);
  }

  function positionStep(idx) {
    if (!tourEl.classList.contains("is-open") || !steps.length) return;
    clearDemo();

    var step = steps[idx];
    var target = document.querySelector(step.target);
    var pad = 10;

    countEl.textContent = "Step " + (idx + 1) + " of " + steps.length;
    titleEl.textContent = step.title;
    textEl.textContent = step.text;

    dotsEl.innerHTML = "";
    steps.forEach(function (_, i) {
      var dot = document.createElement("i");
      if (i === idx) dot.className = "on";
      dotsEl.appendChild(dot);
    });

    backBtn.hidden = idx === 0;
    nextBtn.textContent = idx === steps.length - 1 ? "Got it" : "Next";

    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var cardW = Math.min(425, vw - 24);
    var cardH = cardEl.offsetHeight || 220;

    if (target && target.getBoundingClientRect().width > 0) {
      var r = target.getBoundingClientRect();
      spotEl.hidden = false;
      spotEl.style.left = Math.max(4, r.left - pad) + "px";
      spotEl.style.top = Math.max(4, r.top - pad) + "px";
      spotEl.style.width = r.width + pad * 2 + "px";
      spotEl.style.height = r.height + pad * 2 + "px";

      var x, y;
      if (step.side === "left") {
        x = r.left - cardW - 22;
        y = r.top + r.height / 2 - cardH / 2;
      } else if (step.side === "right") {
        x = r.right + 22;
        y = r.top + r.height / 2 - cardH / 2;
      } else if (step.side === "top") {
        x = r.left + r.width / 2 - cardW / 2;
        y = r.top - cardH - 22;
      } else {
        x = r.left + r.width / 2 - cardW / 2;
        y = r.bottom + 22;
      }

      // Clamp cleanly inside viewport
      if (x < 12) x = 12;
      if (x + cardW > vw - 12) x = vw - cardW - 12;
      if (y < 12) y = 12;
      if (y + cardH > vh - 12) y = vh - cardH - 12;

      cardEl.style.left = Math.round(x) + "px";
      cardEl.style.top = Math.round(y) + "px";

      if (step.tap) showTapHand(r);
    } else {
      spotEl.hidden = true;
      cardEl.style.left = Math.round((vw - cardW) / 2) + "px";
      cardEl.style.top = Math.round((vh - cardH) / 2) + "px";
    }
  }

  function openTour() {
    steps = buildStepsForContext();
    curIdx = 0;
    prevFocus = document.activeElement;
    tourEl.classList.add("is-open");
    tourEl.setAttribute("aria-hidden", "false");
    positionStep(0);
    setTimeout(function () {
      nextBtn.focus();
    }, 30);
  }

  function closeTour() {
    clearDemo();
    tourEl.classList.remove("is-open");
    tourEl.setAttribute("aria-hidden", "true");
    if (prevFocus && typeof prevFocus.focus === "function") {
      prevFocus.focus();
    }
  }

  howBtn.addEventListener("click", openTour);
  skipBtn.addEventListener("click", closeTour);
  backBtn.addEventListener("click", function () {
    if (curIdx > 0) {
      curIdx--;
      positionStep(curIdx);
    }
  });
  nextBtn.addEventListener("click", function () {
    if (curIdx < steps.length - 1) {
      curIdx++;
      positionStep(curIdx);
    } else {
      closeTour();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!tourEl.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeTour();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      nextBtn.click();
    } else if (e.key === "ArrowLeft" && curIdx > 0) {
      e.preventDefault();
      backBtn.click();
    }
  });

  window.WG295_TOUR = {
    open: openTour,
    close: closeTour,
    reposition: function () {
      if (tourEl.classList.contains("is-open")) positionStep(curIdx);
    }
  };
})();

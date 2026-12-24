/* Interactive Guided Help Tour for wg206 चित्रों से कहानी बनाओ */
(function () {
  "use strict";

  var howBtn = document.getElementById("howBtn");
  var tourEl = document.getElementById("tour");
  var tourBackdrop = document.getElementById("tourBackdrop");
  var tourSpot = document.getElementById("tourSpot");
  var tourCard = document.getElementById("tourCard");
  var tourBadge = document.getElementById("tourBadge");
  var tourTitle = document.getElementById("tourTitle");
  var tourBody = document.getElementById("tourBody");
  var tourDemo = document.getElementById("tourDemo");
  var tourDots = document.getElementById("tourDots");
  var tourPrev = document.getElementById("tourPrev");
  var tourNext = document.getElementById("tourNext");
  var tourClose = document.getElementById("tourClose");

  if (!howBtn || !tourEl) return;

  var PAD = 12;
  var GAP = 16;
  var currentStep = 0;
  var lastFocused = null;
  var isOpen = false;

  var STEPS = [
    {
      title: "1. चित्रों को क्रम से देखो",
      body: "ऊपर 1 से 4 तक कहानी के चित्र बने हैं। हर चित्र के नीचे खाली डिब्बा है, जहाँ सही वाक्य रखना है।",
      placement: "bottom",
      demoHtml:
        '<span class="demo-slot">1. चित्र</span>' +
        '<span class="demo-slot">2. चित्र</span>' +
        '<span class="demo-slot">3. चित्र</span>' +
        '<span class="demo-slot">4. चित्र</span>',
      targets: function () {
        return [document.getElementById("storyPanel")];
      }
    },
    {
      title: "2. वाक्य सुनो, खींचो या टैप करो",
      body: "स्पीकर बटन दबाकर वाक्य सुनो। फिर वाक्य को खींचकर ऊपर चित्र के डिब्बे में रखो, या वाक्य पर टैप करके डिब्बे पर टैप करो।",
      placement: "top",
      demoHtml:
        '<span class="demo-chip demo-chip--drag">वाक्य</span>' +
        '<span class="demo-slot">यहाँ रखो</span>' +
        '<span class="demo-speaker">' +
        '<img src="./assets/svg/speaker-icon.svg" alt="" width="34" height="34">' +
        "</span>",
      targets: function () {
        return [document.getElementById("bankSection")];
      }
    },
    {
      title: "3. तुरंत सही या गलत देखो",
      body: "सही होने पर डिब्बा हरा होगा और ✓ दिखेगा। गलत होने पर डिब्बा लाल होगा और ✗ दिखेगा—लाल डिब्बे पर टैप करके वाक्य वापस भेज सकते हो।",
      placement: "bottom",
      demoHtml:
        '<span class="demo-slot" style="background:#ecf9e1;border:2px solid #329b4b;">' +
        '<img src="./assets/svg/correct-icon.svg" alt="" width="24" height="24" style="vertical-align:middle;margin-right:6px;">सही</span>' +
        '<span class="demo-slot" style="background:#fde5e2;border:2px solid #d94136;color:#9e2533;">' +
        '<img src="./assets/svg/incorrect-icon.svg" alt="" width="24" height="24" style="vertical-align:middle;margin-right:6px;">गलत (वापस भेजें)</span>',
      targets: function () {
        var slots = document.querySelectorAll("#storyCards .story-card");
        return slots.length ? [slots[0], slots[1]] : [document.getElementById("storyPanel")];
      }
    },
    {
      title: "4. पूरी कहानी सुनें और आगे बढ़ें",
      body: 'जरूरत हो तो "उत्तर देखें" दबाओ। कहानी पूरी होने पर "पूरी कहानी सुनें" से एक साथ पूरी कहानी सुनो और "अगला उदाहरण" से आगे बढ़ो!',
      placement: "top",
      demoHtml: "",
      targets: function () {
        var list = [
          document.getElementById("showAnsBtn"),
          document.getElementById("nextBtn"),
          document.getElementById("playStoryBtn"),
          document.getElementById("replayBtn")
        ];
        return list.filter(function (el) { return el && !el.hidden; });
      }
    }
  ];

  function unionRect(els) {
    var r = null;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el) continue;
      var box = el.getBoundingClientRect();
      if (!box || (box.width === 0 && box.height === 0)) continue;
      if (!r) {
        r = { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
      } else {
        r.left = Math.min(r.left, box.left);
        r.top = Math.min(r.top, box.top);
        r.right = Math.max(r.right, box.right);
        r.bottom = Math.max(r.bottom, box.bottom);
      }
    }
    if (!r) {
      return {
        left: window.innerWidth / 2 - 120,
        top: window.innerHeight / 2 - 80,
        right: window.innerWidth / 2 + 120,
        bottom: window.innerHeight / 2 + 80
      };
    }
    return {
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      width: r.right - r.left,
      height: r.bottom - r.top
    };
  }

  function positionTour() {
    if (!isOpen) return;
    var step = STEPS[currentStep];
    var rect = unionRect(step.targets());

    var sx = Math.max(8, rect.left - PAD);
    var sy = Math.max(8, rect.top - PAD);
    var sw = Math.min(window.innerWidth - sx - 8, (rect.right - rect.left) + PAD * 2);
    var sh = Math.min(window.innerHeight - sy - 8, (rect.bottom - rect.top) + PAD * 2);

    tourSpot.style.left = sx + "px";
    tourSpot.style.top = sy + "px";
    tourSpot.style.width = sw + "px";
    tourSpot.style.height = sh + "px";

    var cardRect = tourCard.getBoundingClientRect();
    var cw = cardRect.width || 420;
    var ch = cardRect.height || 260;

    var left = sx + sw / 2 - cw / 2;
    left = Math.max(16, Math.min(window.innerWidth - cw - 16, left));

    var top;
    if (step.placement === "top") {
      top = sy - ch - GAP;
      if (top < 16) top = sy + sh + GAP;
    } else {
      top = sy + sh + GAP;
      if (top + ch > window.innerHeight - 16) top = sy - ch - GAP;
    }
    top = Math.max(16, Math.min(window.innerHeight - ch - 16, top));

    tourCard.style.left = left + "px";
    tourCard.style.top = top + "px";
  }

  function renderStep() {
    var step = STEPS[currentStep];
    tourBadge.textContent = "चरण " + (currentStep + 1) + " / " + STEPS.length;
    tourTitle.textContent = step.title;
    tourBody.textContent = step.body;

    if (step.demoHtml) {
      tourDemo.innerHTML = step.demoHtml;
      tourDemo.hidden = false;
    } else {
      tourDemo.innerHTML = "";
      tourDemo.hidden = true;
    }

    tourPrev.disabled = currentStep === 0;
    tourNext.textContent = currentStep === STEPS.length - 1 ? "खेलना शुरू करो" : "आगे";

    tourDots.innerHTML = "";
    for (var i = 0; i < STEPS.length; i++) {
      var dot = document.createElement("span");
      dot.className = "tour-dot" + (i === currentStep ? " is-active" : "");
      tourDots.appendChild(dot);
    }

    requestAnimationFrame(positionTour);
  }

  function openTour() {
    if (window.WG206_APP && window.WG206_APP.stopVoice) {
      window.WG206_APP.stopVoice();
    }
    lastFocused = document.activeElement;
    currentStep = 0;
    isOpen = true;
    tourEl.hidden = false;
    renderStep();
    window.setTimeout(function () {
      tourNext.focus();
    }, 30);
  }

  function closeTour() {
    if (!isOpen) return;
    isOpen = false;
    tourEl.hidden = true;
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    } else {
      howBtn.focus();
    }
    lastFocused = null;
  }

  howBtn.addEventListener("click", openTour);
  tourClose.addEventListener("click", closeTour);
  tourBackdrop.addEventListener("click", closeTour);

  tourPrev.addEventListener("click", function () {
    if (currentStep > 0) {
      currentStep--;
      renderStep();
    }
  });

  tourNext.addEventListener("click", function () {
    if (currentStep < STEPS.length - 1) {
      currentStep++;
      renderStep();
    } else {
      closeTour();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeTour();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      tourNext.click();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (!tourPrev.disabled) tourPrev.click();
    }
  });

  window.addEventListener("resize", positionTour);
})();

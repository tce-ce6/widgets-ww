/* Interactive controller for wg206 चित्रों से कहानी बनाओ */
(function () {
  "use strict";

  var DESIGN_W = 1920;
  var DESIGN_H = 1080;
  var DATA = window.WG206_DATA;
  var UI = DATA.UI;
  var STORIES = DATA.STORIES;

  var outerEl = document.getElementById("outer");
  var stageEl = document.getElementById("stage");
  var progressPill = document.getElementById("progressPill");
  var iTextEl = document.getElementById("iText");
  var storyCardsEl = document.getElementById("storyCards");
  var bankTabEl = document.getElementById("bankTab");
  var bankCardsEl = document.getElementById("bankCards");
  var showAnsBtn = document.getElementById("showAnsBtn");
  var nextBtn = document.getElementById("nextBtn");
  var howBtn = document.getElementById("howBtn");
  var srLive = document.getElementById("srLive");
  var versionEl = document.getElementById("versionId");

  var modalLayer = document.getElementById("modalLayer");
  var modalStageWrap = document.getElementById("modalStageWrap");
  var celebrateModal = document.getElementById("celebrateModal");
  var celebrateLottieEl = document.getElementById("celebrateLottie");
  var celebrateNextBtn = document.getElementById("celebrateNextBtn");
  var finishModal = document.getElementById("finishModal");
  var finishLottieEl = document.getElementById("finishLottie");
  var finishReplayBtn = document.getElementById("finishReplayBtn");

  var state = {
    scale: 1,
    storyIdx: 0,
    placed: [null, null, null, null],
    selectedSentIdx: null,
    revealed: false,
    modalOpen: null,
    lastFocusEl: null,
    celebrateTimer: null,
    shakeSlot: null,
    dragCleanup: null
  };

  var lottiePlayers = {
    celebrate: null,
    finish: null
  };

  /* ---------------------------------------------------------------------- */
  /* Viewport Scaling (--s)                                                 */
  /* ---------------------------------------------------------------------- */

  function fitStage() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var s = Math.min(vw / DESIGN_W, vh / DESIGN_H);
    state.scale = s;

    document.documentElement.style.setProperty("--s", String(s));

    var w = DESIGN_W * s + "px";
    var h = DESIGN_H * s + "px";
    if (outerEl) {
      outerEl.style.width = w;
      outerEl.style.height = h;
    }
    if (modalStageWrap) {
      modalStageWrap.style.width = w;
      modalStageWrap.style.height = h;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Audio Engine: MP3 Sentence Voice + Web Audio Synthesized Chimes        */
  /* ---------------------------------------------------------------------- */

  var AudioFX = (function () {
    var ctx = null;
    var voiceEl = null;
    var activeBtn = null;

    function getCtx() {
      if (!ctx) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) {
          ctx = new Ctor();
        }
      }
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }

    function playTones(freqs, stepSec, durSec, gainPeak, type) {
      var ac = getCtx();
      if (!ac) return;
      var now = ac.currentTime;
      for (var i = 0; i < freqs.length; i++) {
        var t0 = now + i * stepSec;
        var osc = ac.createOscillator();
        var gain = ac.createGain();
        osc.type = type || "sine";
        osc.frequency.setValueAtTime(freqs[i], t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(t0);
        osc.stop(t0 + durSec + 0.02);
      }
    }

    function clearActiveSpeaker() {
      if (activeBtn) {
        activeBtn.classList.remove("is-speaking");
        activeBtn = null;
      }
      var speaking = bankCardsEl ? bankCardsEl.querySelectorAll(".speak-btn.is-speaking") : [];
      for (var i = 0; i < speaking.length; i++) {
        speaking[i].classList.remove("is-speaking");
      }
    }

    function stopVoice() {
      if (voiceEl) {
        try {
          voiceEl.pause();
          voiceEl.currentTime = 0;
        } catch (err) {}
      }
      if ("speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (err) {}
      }
      clearActiveSpeaker();
    }

    function speakFallback(text, btn) {
      if (!("speechSynthesis" in window)) {
        clearActiveSpeaker();
        return;
      }
      try {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = "hi-IN";
        u.rate = 0.9;
        u.onend = clearActiveSpeaker;
        u.onerror = clearActiveSpeaker;
        window.speechSynthesis.speak(u);
      } catch (err) {
        clearActiveSpeaker();
      }
    }

    function playVoice(audioSrc, text, btn) {
      getCtx();
      stopVoice();
      if (btn) {
        activeBtn = btn;
        btn.classList.add("is-speaking");
      }

      if (!voiceEl) {
        voiceEl = new Audio();
        voiceEl.preload = "auto";
      }

      voiceEl.onended = clearActiveSpeaker;
      voiceEl.onerror = function () {
        speakFallback(text, btn);
      };
      voiceEl.src = audioSrc;

      var playPromise = voiceEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          speakFallback(text, btn);
        });
      }
    }

    return {
      unlock: getCtx,
      playVoice: playVoice,
      stopVoice: stopVoice,
      tap: function () {
        playTones([460], 0, 0.06, 0.06, "sine");
      },
      right: function () {
        playTones([523.25, 659.25, 783.99], 0.07, 0.28, 0.14, "sine");
      },
      wrong: function () {
        playTones([240, 185], 0.09, 0.18, 0.12, "triangle");
      },
      celebrate: function () {
        playTones([523.25, 659.25, 783.99, 1046.5], 0.08, 0.42, 0.15, "sine");
      }
    };
  })();

  function announce(msg) {
    if (!srLive) return;
    srLive.textContent = "";
    window.setTimeout(function () {
      srLive.textContent = msg;
    }, 20);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------------------------------------------------------------------- */
  /* Lottie Celebration Players                                             */
  /* ---------------------------------------------------------------------- */

  function ensureLottie(key, container, animData) {
    if (!window.lottie || !animData || !container) return null;
    if (!lottiePlayers[key]) {
      lottiePlayers[key] = window.lottie.loadAnimation({
        container: container,
        renderer: "svg",
        loop: false,
        autoplay: false,
        animationData: animData
      });
    }
    return lottiePlayers[key];
  }

  function playModalConfetti(key) {
    if (prefersReducedMotion()) return;
    var anims = window.ANIM_DATA || {};
    if (key === "celebrate") {
      var p1 = ensureLottie("celebrate", celebrateLottieEl, anims.celebrate);
      if (p1) {
        p1.setSpeed(1.25);
        p1.goToAndPlay(18, true);
      }
    } else if (key === "finish") {
      var p2 = ensureLottie("finish", finishLottieEl, anims.burst || anims.celebrate);
      if (p2) {
        p2.setSpeed(1.2);
        p2.goToAndPlay(14, true);
      }
    }
  }

  function stopModalConfetti() {
    if (lottiePlayers.celebrate) {
      lottiePlayers.celebrate.stop();
    }
    if (lottiePlayers.finish) {
      lottiePlayers.finish.stop();
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Rendering & Story Interaction                                          */
  /* ---------------------------------------------------------------------- */

  function currentStory() {
    return STORIES[state.storyIdx];
  }

  function allCorrect() {
    for (var i = 0; i < 4; i++) {
      if (state.placed[i] !== i) return false;
    }
    return true;
  }

  function syncSelectionStyles() {
    stageEl.classList.toggle("bank-has-selection", state.selectedSentIdx !== null);
    var cards = bankCardsEl.querySelectorAll(".bank-card");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var sIdx = Number(card.getAttribute("data-sent"));
      var isSel = state.selectedSentIdx === sIdx;
      card.classList.toggle("is-selected", isSel);
      var selBtn = card.querySelector(".card-select-btn");
      if (selBtn) {
        selBtn.setAttribute("aria-pressed", isSel ? "true" : "false");
      }
    }
  }

  function renderStory(focusTarget) {
    var story = currentStory();
    var total = STORIES.length;
    var num = state.storyIdx + 1;

    progressPill.textContent = num + " / " + total;
    progressPill.setAttribute("aria-label", "उदाहरण " + num + " / " + total);

    showAnsBtn.textContent = state.revealed ? UI.hideAnswer : UI.showAnswer;
    showAnsBtn.setAttribute("aria-pressed", state.revealed ? "true" : "false");

    stageEl.classList.toggle("bank-has-selection", state.selectedSentIdx !== null);

    // Build 4 upper picture + drop-zone cards
    storyCardsEl.innerHTML = "";
    for (var slot = 0; slot < 4; slot++) {
      var card = document.createElement("div");
      card.className = "story-card";
      card.setAttribute("data-index", String(slot));

      var picFrame = document.createElement("div");
      picFrame.className = "pic-frame";

      var img = document.createElement("img");
      img.src = story.images[slot];
      img.alt = story.alts[slot];
      img.draggable = false;
      picFrame.appendChild(img);

      var numBadge = document.createElement("span");
      numBadge.className = "pic-num";
      numBadge.textContent = String(slot + 1);
      picFrame.appendChild(numBadge);
      card.appendChild(picFrame);

      var dropBtn = document.createElement("button");
      dropBtn.type = "button";
      dropBtn.className = "drop-slot";
      dropBtn.setAttribute("data-slot", String(slot));

      var placedIdx = state.placed[slot];
      if (placedIdx !== null) {
        var isRight = placedIdx === slot;
        dropBtn.classList.add("has-item", isRight ? "is-correct" : "is-wrong");
        if (state.shakeSlot === slot) {
          dropBtn.classList.add("is-shake");
        }

        var textSpan = document.createElement("span");
        textSpan.className = "slot-text";
        textSpan.textContent = story.sentences[placedIdx];
        dropBtn.appendChild(textSpan);

        var badgeImg = document.createElement("img");
        badgeImg.className = "slot-badge";
        badgeImg.src = isRight ? "./assets/svg/correct-icon.svg" : "./assets/svg/incorrect-icon.svg";
        badgeImg.alt = "";
        badgeImg.setAttribute("aria-hidden", "true");
        dropBtn.appendChild(badgeImg);

        dropBtn.setAttribute(
          "aria-label",
          "चित्र " + (slot + 1) + ": " + story.sentences[placedIdx] + (isRight ? " — सही" : " — गलत, वापस भेजने के लिए दबाएँ")
        );
      } else {
        dropBtn.setAttribute("aria-label", UI.dropAriaEmpty.replace("{num}", String(slot + 1)));
      }

      dropBtn.addEventListener("click", handleSlotClick);
      card.appendChild(dropBtn);
      storyCardsEl.appendChild(card);
    }

    state.shakeSlot = null;

    // Build 4 sentence bank cards
    bankCardsEl.innerHTML = "";
    for (var pos = 0; pos < 4; pos++) {
      var sentIdx = story.order[pos];
      var sentence = story.sentences[sentIdx];
      var isUsed = state.placed.indexOf(sentIdx) !== -1;
      var isSelected = state.selectedSentIdx === sentIdx;

      var bankCard = document.createElement("div");
      bankCard.className = "bank-card";
      bankCard.setAttribute("data-pos", String(pos));
      bankCard.setAttribute("data-sent", String(sentIdx));
      if (isUsed) bankCard.classList.add("is-used");
      if (isSelected) bankCard.classList.add("is-selected");

      var selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = "card-select-btn";
      selectBtn.setAttribute("aria-label", sentence);
      selectBtn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      if (isUsed) {
        selectBtn.disabled = true;
      }

      var cardText = document.createElement("span");
      cardText.className = "card-text";
      cardText.textContent = sentence;
      selectBtn.appendChild(cardText);

      bindCardPointerAndKey(selectBtn, bankCard, sentIdx);
      bankCard.appendChild(selectBtn);

      var speakBtn = document.createElement("button");
      speakBtn.type = "button";
      speakBtn.className = "speak-btn";
      speakBtn.setAttribute("aria-label", UI.speakAriaPrefix + sentence);

      var spkImg = document.createElement("img");
      spkImg.src = "./assets/svg/speaker-icon.svg";
      spkImg.alt = "";
      spkImg.setAttribute("aria-hidden", "true");
      speakBtn.appendChild(spkImg);

      bindSpeakButton(speakBtn, sentIdx);
      bankCard.appendChild(speakBtn);

      bankCardsEl.appendChild(bankCard);
    }

    if (focusTarget) {
      var el = storyCardsEl.querySelector('.drop-slot[data-slot="' + focusTarget.slot + '"]');
      if (el) el.focus();
    }
  }

  function bindSpeakButton(speakBtn, sentIdx) {
    speakBtn.addEventListener("pointerdown", function (e) {
      e.stopPropagation();
    });
    speakBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var story = currentStory();
      AudioFX.playVoice(story.audios[sentIdx], story.sentences[sentIdx], speakBtn);
    });
  }

  function bindCardPointerAndKey(selectBtn, bankCard, sentIdx) {
    selectBtn.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (state.placed.indexOf(sentIdx) !== -1 || state.revealed || state.modalOpen) return;

      e.preventDefault();
      AudioFX.unlock();

      var startX = e.clientX;
      var startY = e.clientY;
      var cardRect = bankCard.getBoundingClientRect();
      var grabX = startX - cardRect.left;
      var grabY = startY - cardRect.top;
      var dragging = false;
      var ghost = null;
      var lastOverSlot = null;

      function createGhost() {
        var g = document.createElement("div");
        g.className = "drag-ghost";
        g.style.width = bankCard.offsetWidth + "px";
        g.style.left = cardRect.left + "px";
        g.style.top = cardRect.top + "px";

        var txt = document.createElement("span");
        txt.className = "card-text";
        txt.textContent = currentStory().sentences[sentIdx];
        g.appendChild(txt);

        var spk = document.createElement("img");
        spk.className = "ghost-speak";
        spk.src = "./assets/svg/speaker-icon.svg";
        spk.alt = "";
        g.appendChild(spk);

        document.body.appendChild(g);
        return g;
      }

      function clearOver() {
        var overs = storyCardsEl.querySelectorAll(".drop-slot.is-over");
        for (var i = 0; i < overs.length; i++) {
          overs[i].classList.remove("is-over");
        }
        lastOverSlot = null;
      }

      function findDropSlotAt(clientX, clientY) {
        if (document.elementsFromPoint) {
          var els = document.elementsFromPoint(clientX, clientY);
          for (var i = 0; i < els.length; i++) {
            var slotEl = els[i].closest ? els[i].closest(".drop-slot") : null;
            if (slotEl && !slotEl.classList.contains("is-correct")) {
              return slotEl;
            }
          }
        }
        var slots = storyCardsEl.querySelectorAll(".drop-slot");
        var tol = 14 * state.scale;
        for (var j = 0; j < slots.length; j++) {
          if (slots[j].classList.contains("is-correct")) continue;
          var r = slots[j].getBoundingClientRect();
          if (
            clientX >= r.left - tol &&
            clientX <= r.right + tol &&
            clientY >= r.top - tol &&
            clientY <= r.bottom + tol
          ) {
            return slots[j];
          }
        }
        return null;
      }

      function onMove(ev) {
        var dx = ev.clientX - startX;
        var dy = ev.clientY - startY;
        if (!dragging && Math.hypot(dx, dy) > 8) {
          dragging = true;
          state.selectedSentIdx = null;
          syncSelectionStyles();
          bankCard.classList.add("is-dragging-source");
          ghost = createGhost();
        }
        if (!dragging) return;

        ghost.style.left = ev.clientX - grabX + "px";
        ghost.style.top = ev.clientY - grabY + "px";

        var slotEl = findDropSlotAt(ev.clientX, ev.clientY);
        if (slotEl !== lastOverSlot) {
          clearOver();
          if (slotEl) {
            slotEl.classList.add("is-over");
            lastOverSlot = slotEl;
          }
        }
      }

      function cleanupListeners() {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        state.dragCleanup = null;
      }

      function finishCancel() {
        cleanupListeners();
        clearOver();
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
        bankCard.classList.remove("is-dragging-source");
      }

      function onUp(ev) {
        cleanupListeners();
        if (!dragging) {
          // Clean tap/click toggles selection for tap-to-place
          selectBtn.focus({ preventScroll: true });
          toggleCardSelection(sentIdx);
          return;
        }

        var targetSlotEl = findDropSlotAt(ev.clientX, ev.clientY);
        clearOver();

        if (targetSlotEl) {
          var targetSlotIdx = Number(targetSlotEl.getAttribute("data-slot"));
          if (ghost) ghost.remove();
          bankCard.classList.remove("is-dragging-source");
          placeSentenceInSlot(targetSlotIdx, sentIdx);
        } else {
          // Glide ghost smoothly back to its bank slot
          if (prefersReducedMotion()) {
            if (ghost) ghost.remove();
            bankCard.classList.remove("is-dragging-source");
          } else if (ghost) {
            var g = ghost;
            g.classList.add("is-returning");
            requestAnimationFrame(function () {
              g.style.left = cardRect.left + "px";
              g.style.top = cardRect.top + "px";
              g.style.opacity = "0.25";
            });
            window.setTimeout(function () {
              g.remove();
              bankCard.classList.remove("is-dragging-source");
            }, 240);
          }
        }
      }

      function onCancel() {
        finishCancel();
      }

      state.dragCleanup = finishCancel;
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
    });

    // Keyboard activation (Enter / Space) when pointerdown wasn't used
    selectBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleCardSelection(sentIdx);
      }
    });
  }

  function toggleCardSelection(sentIdx) {
    if (state.placed.indexOf(sentIdx) !== -1 || state.revealed || state.modalOpen) return;
    AudioFX.tap();
    state.selectedSentIdx = state.selectedSentIdx === sentIdx ? null : sentIdx;
    syncSelectionStyles();
    if (state.selectedSentIdx !== null) {
      announce("चयनित वाक्य: " + currentStory().sentences[sentIdx] + "। अब ऊपर किसी चित्र के डिब्बे पर दबाएँ।");
    }
  }

  function handleSlotClick(e) {
    var slotBtn = e.currentTarget;
    var slotIdx = Number(slotBtn.getAttribute("data-slot"));
    if (state.revealed || state.modalOpen) return;
    if (state.placed[slotIdx] === slotIdx) return;

    if (state.selectedSentIdx !== null) {
      placeSentenceInSlot(slotIdx, state.selectedSentIdx);
      return;
    }

    if (state.placed[slotIdx] !== null) {
      // Return mistakenly placed sentence back to Sentence Bank
      var returnedSent = currentStory().sentences[state.placed[slotIdx]];
      state.placed[slotIdx] = null;
      AudioFX.tap();
      announce("वाक्य वापस पट्टी में गया: " + returnedSent);
      renderStory({ slot: slotIdx });
    }
  }

  function placeSentenceInSlot(slotIdx, sentIdx) {
    if (state.revealed || state.placed[slotIdx] === slotIdx) return;
    if (state.celebrateTimer) {
      window.clearTimeout(state.celebrateTimer);
      state.celebrateTimer = null;
    }

    state.placed[slotIdx] = sentIdx;
    state.selectedSentIdx = null;

    var isRight = sentIdx === slotIdx;
    if (isRight) {
      AudioFX.right();
      announce("चित्र " + (slotIdx + 1) + " के लिए सही वाक्य रखा गया।");
    } else {
      AudioFX.wrong();
      state.shakeSlot = slotIdx;
      announce("गलत जगह। वापस करने के लिए लाल डिब्बे पर दबाएँ।");
    }

    renderStory({ slot: slotIdx });

    if (isRight && allCorrect()) {
      state.celebrateTimer = window.setTimeout(function () {
        state.celebrateTimer = null;
        if (state.storyIdx === STORIES.length - 1) {
          openModal("finish");
        } else {
          openModal("celebrate");
        }
      }, 520);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Bottom Action Controls                                                 */
  /* ---------------------------------------------------------------------- */

  function toggleAnswer() {
    AudioFX.stopVoice();
    if (state.celebrateTimer) {
      window.clearTimeout(state.celebrateTimer);
      state.celebrateTimer = null;
    }
    if (state.modalOpen) closeModal(false);

    if (!state.revealed) {
      state.revealed = true;
      state.selectedSentIdx = null;
      state.placed = [0, 1, 2, 3];
      AudioFX.tap();
      announce("सभी सही उत्तर दिखाए गए हैं।");
    } else {
      state.revealed = false;
      state.selectedSentIdx = null;
      state.placed = [null, null, null, null];
      AudioFX.tap();
      announce("उत्तर छिपाए गए। उदाहरण फिर से शुरू करें।");
    }
    renderStory();
  }

  function loadStory(idx) {
    AudioFX.stopVoice();
    if (state.dragCleanup) state.dragCleanup();
    if (state.celebrateTimer) {
      window.clearTimeout(state.celebrateTimer);
      state.celebrateTimer = null;
    }
    closeModal(false);

    state.storyIdx = idx;
    state.placed = [null, null, null, null];
    state.selectedSentIdx = null;
    state.revealed = false;
    state.shakeSlot = null;

    renderStory();
    announce("उदाहरण " + (idx + 1) + " / " + STORIES.length);
  }

  function goToNextExample() {
    AudioFX.tap();
    if (state.storyIdx >= STORIES.length - 1) {
      openModal("finish");
    } else {
      loadStory(state.storyIdx + 1);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Modals (Celebrate & Finish)                                            */
  /* ---------------------------------------------------------------------- */

  function openModal(type) {
    AudioFX.stopVoice();
    if (state.dragCleanup) state.dragCleanup();
    state.lastFocusEl = document.activeElement;
    state.modalOpen = type;

    celebrateModal.hidden = type !== "celebrate";
    finishModal.hidden = type !== "finish";
    modalLayer.hidden = false;
    document.body.classList.add("has-modal");

    AudioFX.celebrate();
    playModalConfetti(type);

    var focusTarget = type === "finish" ? finishReplayBtn : celebrateNextBtn;
    window.setTimeout(function () {
      if (focusTarget) focusTarget.focus();
    }, 40);
  }

  function closeModal(restoreFocus) {
    if (!state.modalOpen && modalLayer.hidden) return;
    stopModalConfetti();
    celebrateModal.hidden = true;
    finishModal.hidden = true;
    modalLayer.hidden = true;
    document.body.classList.remove("has-modal");
    state.modalOpen = null;

    if (restoreFocus && state.lastFocusEl && typeof state.lastFocusEl.focus === "function") {
      state.lastFocusEl.focus();
    }
    state.lastFocusEl = null;
  }

  /* ---------------------------------------------------------------------- */
  /* Event Wiring                                                           */
  /* ---------------------------------------------------------------------- */

  function setupEvents() {
    showAnsBtn.addEventListener("click", toggleAnswer);
    nextBtn.addEventListener("click", goToNextExample);

    celebrateNextBtn.addEventListener("click", function () {
      AudioFX.tap();
      loadStory(state.storyIdx + 1);
    });

    finishReplayBtn.addEventListener("click", function () {
      AudioFX.tap();
      loadStory(0);
    });

    document.addEventListener("keydown", function (e) {
      if (!state.modalOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal(true);
        return;
      }
      if (e.key === "Tab") {
        var btn = state.modalOpen === "finish" ? finishReplayBtn : celebrateNextBtn;
        if (btn) {
          e.preventDefault();
          btn.focus();
        }
      }
    });

    window.addEventListener("resize", fitStage);
    window.addEventListener("orientationchange", fitStage);

    // Pause voice cleanly when opening Help tour
    if (howBtn) {
      howBtn.addEventListener("click", function () {
        AudioFX.stopVoice();
      });
    }
  }

  function init() {
    if (iTextEl) iTextEl.textContent = UI.itext;
    if (bankTabEl) bankTabEl.textContent = UI.bankLabel;
    if (versionEl) versionEl.textContent = UI.version;
    if (nextBtn) nextBtn.textContent = UI.nextExample;
    if (celebrateNextBtn) celebrateNextBtn.textContent = UI.nextExample;
    if (finishReplayBtn) finishReplayBtn.textContent = UI.playAgain;

    fitStage();
    setupEvents();
    renderStory();
  }

  window.WG206_APP = {
    fitStage: fitStage,
    stopVoice: AudioFX.stopVoice
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

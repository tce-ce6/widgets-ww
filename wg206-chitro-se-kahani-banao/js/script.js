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
  var playStoryBtn = document.getElementById("playStoryBtn");
  var playStoryLabel = document.getElementById("playStoryLabel");
  var showAnsBtn = document.getElementById("showAnsBtn");
  var nextBtn = document.getElementById("nextBtn");
  var replayBtn = document.getElementById("replayBtn");
  var howBtn = document.getElementById("howBtn");
  var helpTextEl = howBtn ? howBtn.querySelector(".help-text") : null;
  var stageConfettiEl = document.getElementById("stageConfetti");
  var srLive = document.getElementById("srLive");
  var versionEl = document.getElementById("versionId");

  var state = {
    scale: 1,
    storyIdx: 0,
    placed: [null, null, null, null],
    selectedSentIdx: null,
    revealed: false,
    celebrated: false,
    celebrateTimer: null,
    shakeSlot: null,
    dragCleanup: null
  };

  var confettiPlayer = null;
  var activeConfettiKey = null;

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
  }

  /* ---------------------------------------------------------------------- */
  /* Audio Engine: Single-Clip MP3 + Auto-Combined Continuous Story Audio   */
  /* ---------------------------------------------------------------------- */

  var AudioFX = (function () {
    var ctx = null;
    var voiceEl = null;
    var storyAudioEl = null;
    var activeBtn = null;
    var isPlayingStory = false;
    var seqActive = false;
    var seqIdx = 0;
    var seqStory = null;
    var combinedCache = {}; // storyId -> { url: string | null, durations: number[], pending: Promise | null }

    function getCtx() {
      if (!ctx) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) ctx = new Ctor();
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

    function highlightCard(idx) {
      if (!storyCardsEl) return;
      var cards = storyCardsEl.querySelectorAll(".story-card");
      for (var i = 0; i < cards.length; i++) {
        cards[i].classList.toggle("is-audio-playing", idx === i);
      }
    }

    function syncStoryButtonUI(playing) {
      isPlayingStory = playing;
      if (playStoryBtn) {
        playStoryBtn.classList.toggle("is-playing", playing);
        playStoryBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      }
      if (playStoryLabel) {
        playStoryLabel.textContent = playing ? UI.stopStoryLabel : UI.playStoryLabel;
      }
      if (!playing) {
        highlightCard(-1);
      }
    }

    function stopStoryAudio() {
      seqActive = false;
      seqStory = null;
      seqIdx = 0;
      if (storyAudioEl) {
        try {
          storyAudioEl.pause();
          storyAudioEl.currentTime = 0;
          storyAudioEl.ontimeupdate = null;
          storyAudioEl.onended = null;
          storyAudioEl.onerror = null;
        } catch (err) {}
      }
      if ("speechSynthesis" in window && isPlayingStory) {
        try { window.speechSynthesis.cancel(); } catch (err) {}
      }
      syncStoryButtonUI(false);
    }

    function stopVoice() {
      stopStoryAudio();
      if (voiceEl) {
        try {
          voiceEl.pause();
          voiceEl.currentTime = 0;
        } catch (err) {}
      }
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (err) {}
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

    /* ----- PCM / WAV Combiner (HTTP/HTTPS) + Sequential Fallback (file://) ----- */
    function encodeWav(buffers, gapSec) {
      var sampleRate = buffers[0].sampleRate;
      var channels = 1;
      for (var c = 0; c < buffers.length; c++) {
        if (buffers[c].numberOfChannels > channels) channels = Math.min(2, buffers[c].numberOfChannels);
      }

      var gapFrames = Math.round(gapSec * sampleRate);
      var totalFrames = 0;
      var segments = [];
      for (var i = 0; i < buffers.length; i++) {
        var buf = buffers[i];
        var len = buf.length;
        var startSec = totalFrames / sampleRate;
        totalFrames += len;
        var endSec = totalFrames / sampleRate;
        segments.push({ start: startSec, end: endSec });
        if (i < buffers.length - 1) totalFrames += gapFrames;
      }

      var dataBytes = totalFrames * channels * 2;
      var out = new ArrayBuffer(44 + dataBytes);
      var view = new DataView(out);

      function writeStr(off, s) {
        for (var k = 0; k < s.length; k++) view.setUint8(off + k, s.charCodeAt(k));
      }

      writeStr(0, "RIFF");
      view.setUint32(4, 36 + dataBytes, true);
      writeStr(8, "WAVE");
      writeStr(12, "fmt ");
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, channels, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * channels * 2, true);
      view.setUint16(32, channels * 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, "data");
      view.setUint32(40, dataBytes, true);

      var offset = 44;
      for (var b = 0; b < buffers.length; b++) {
        var src = buffers[b];
        var frames = src.length;
        var srcCh = src.numberOfChannels;
        for (var f = 0; f < frames; f++) {
          for (var ch = 0; ch < channels; ch++) {
            var s = src.getChannelData(Math.min(ch, srcCh - 1))[f];
            var clamped = Math.max(-1, Math.min(1, s));
            view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
            offset += 2;
          }
        }
        if (b < buffers.length - 1) {
          offset += gapFrames * channels * 2; // Already zero-initialized
        }
      }

      return { blob: new Blob([out], { type: "audio/wav" }), segments: segments };
    }

    function prepareStoryAudio(story) {
      if (!story) return Promise.resolve(null);
      var entry = combinedCache[story.id];
      if (entry && (entry.url || entry.fallback)) return Promise.resolve(entry);
      if (entry && entry.pending) return entry.pending;

      // file:// forbids fetch() across local files in browsers; use gapless <audio> chain cleanly
      if (window.location.protocol === "file:" || typeof window.fetch !== "function") {
        combinedCache[story.id] = { url: null, segments: null, fallback: true };
        return Promise.resolve(combinedCache[story.id]);
      }

      var ac = getCtx();
      if (!ac) {
        combinedCache[story.id] = { url: null, segments: null, fallback: true };
        return Promise.resolve(combinedCache[story.id]);
      }

      var pending = Promise.all(
        story.audios.map(function (src) {
          return window.fetch(src).then(function (res) {
            if (!res.ok) throw new Error("Audio load failed: " + src);
            return res.arrayBuffer();
          });
        })
      )
        .then(function (rawBuffers) {
          return Promise.all(
            rawBuffers.map(function (ab) {
              return new Promise(function (resolve, reject) {
                ac.decodeAudioData(ab.slice(0), resolve, reject);
              });
            })
          );
        })
        .then(function (decoded) {
          var encoded = encodeWav(decoded, 0.25);
          var url = URL.createObjectURL(encoded.blob);
          combinedCache[story.id] = {
            url: url,
            segments: encoded.segments,
            fallback: false
          };
          return combinedCache[story.id];
        })
        .catch(function () {
          combinedCache[story.id] = { url: null, segments: null, fallback: true };
          return combinedCache[story.id];
        });

      combinedCache[story.id] = { url: null, segments: null, pending: pending };
      return pending;
    }

    function playSequentialStep() {
      if (!seqActive || !seqStory) return;
      if (seqIdx >= 4) {
        stopStoryAudio();
        return;
      }
      highlightCard(seqIdx);
      if (!storyAudioEl) {
        storyAudioEl = new Audio();
        storyAudioEl.preload = "auto";
      }
      storyAudioEl.ontimeupdate = null;
      storyAudioEl.onended = function () {
        if (!seqActive) return;
        seqIdx++;
        if (seqIdx < 4) {
          window.setTimeout(playSequentialStep, 220);
        } else {
          stopStoryAudio();
        }
      };
      storyAudioEl.onerror = function () {
        if (!seqActive) return;
        seqIdx++;
        playSequentialStep();
      };
      storyAudioEl.src = seqStory.audios[seqIdx];
      var p = storyAudioEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          seqIdx++;
          playSequentialStep();
        });
      }
    }

    function playStory(story) {
      getCtx();
      if (isPlayingStory) {
        stopStoryAudio();
        return;
      }
      stopVoice();
      syncStoryButtonUI(true);

      prepareStoryAudio(story).then(function (entry) {
        if (!isPlayingStory) return;
        if (entry && entry.url) {
          if (!storyAudioEl) {
            storyAudioEl = new Audio();
            storyAudioEl.preload = "auto";
          }
          storyAudioEl.src = entry.url;
          storyAudioEl.ontimeupdate = function () {
            if (!isPlayingStory || !entry.segments) return;
            var t = storyAudioEl.currentTime;
            var active = -1;
            for (var i = 0; i < entry.segments.length; i++) {
              if (t >= entry.segments[i].start && t <= entry.segments[i].end + 0.12) {
                active = i;
                break;
              }
            }
            highlightCard(active);
          };
          storyAudioEl.onended = stopStoryAudio;
          storyAudioEl.onerror = function () {
            seqActive = true;
            seqIdx = 0;
            seqStory = story;
            playSequentialStep();
          };
          var pr = storyAudioEl.play();
          if (pr && typeof pr.catch === "function") {
            pr.catch(function () {
              seqActive = true;
              seqIdx = 0;
              seqStory = story;
              playSequentialStep();
            });
          }
        } else {
          seqActive = true;
          seqIdx = 0;
          seqStory = story;
          playSequentialStep();
        }
      });
    }

    function releaseCache() {
      Object.keys(combinedCache).forEach(function (id) {
        if (combinedCache[id] && combinedCache[id].url) {
          URL.revokeObjectURL(combinedCache[id].url);
        }
      });
    }

    return {
      unlock: getCtx,
      playVoice: playVoice,
      stopVoice: stopVoice,
      prepareStoryAudio: prepareStoryAudio,
      playStory: playStory,
      isPlayingStory: function () { return isPlayingStory; },
      releaseCache: releaseCache,
      getCombinedEntry: function (storyId) { return combinedCache[storyId] || null; },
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
  /* Inline Stage Celebration Confetti Player                               */
  /* ---------------------------------------------------------------------- */

  function playStageConfetti(key) {
    if (prefersReducedMotion() || !window.lottie || !stageConfettiEl) return;
    var anims = window.ANIM_DATA || {};
    var data = key === "burst" ? (anims.burst || anims.celebrate) : anims.celebrate;
    if (!data) return;

    if (confettiPlayer && activeConfettiKey !== key) {
      confettiPlayer.destroy();
      confettiPlayer = null;
      stageConfettiEl.innerHTML = "";
    }
    if (!confettiPlayer) {
      confettiPlayer = window.lottie.loadAnimation({
        container: stageConfettiEl,
        renderer: "svg",
        loop: false,
        autoplay: false,
        animationData: data
      });
      activeConfettiKey = key;
    }
    confettiPlayer.setSpeed(1.2);
    confettiPlayer.goToAndPlay(key === "burst" ? 14 : 18, true);
  }

  function stopStageConfetti() {
    if (confettiPlayer) {
      confettiPlayer.stop();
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

  function updateStatusBannerAndFooter() {
    var total = STORIES.length;
    var isLast = state.storyIdx >= total - 1;
    var solved = allCorrect();

    if (solved && !state.revealed) {
      iTextEl.textContent = isLast ? UI.finishBanner : UI.celebrateBanner;
      iTextEl.classList.add("is-celebrate");
    } else {
      iTextEl.textContent = UI.itext;
      iTextEl.classList.remove("is-celebrate");
    }

    if (playStoryBtn) {
      playStoryBtn.hidden = !solved;
    }

    if (nextBtn) {
      nextBtn.hidden = isLast;
    }

    if (replayBtn) {
      replayBtn.hidden = !(isLast && solved);
    }

    showAnsBtn.textContent = state.revealed ? UI.hideAnswer : UI.showAnswer;
    showAnsBtn.setAttribute("aria-pressed", state.revealed ? "true" : "false");
  }

  function renderStory(focusTarget) {
    var story = currentStory();
    var total = STORIES.length;
    var num = state.storyIdx + 1;

    progressPill.textContent = num + " / " + total;
    progressPill.setAttribute("aria-label", "उदाहरण " + num + " / " + total);

    updateStatusBannerAndFooter();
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
      if (state.placed.indexOf(sentIdx) !== -1 || state.revealed) return;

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
        } else if (prefersReducedMotion()) {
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

      function onCancel() {
        finishCancel();
      }

      state.dragCleanup = finishCancel;
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
    });

    selectBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleCardSelection(sentIdx);
      }
    });
  }

  function toggleCardSelection(sentIdx) {
    if (state.placed.indexOf(sentIdx) !== -1 || state.revealed) return;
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
    if (state.revealed) return;
    if (state.placed[slotIdx] === slotIdx) return;

    if (state.selectedSentIdx !== null) {
      placeSentenceInSlot(slotIdx, state.selectedSentIdx);
      return;
    }

    if (state.placed[slotIdx] !== null) {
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

    if (isRight && allCorrect() && !state.celebrated) {
      state.celebrated = true;
      var story = currentStory();
      var isLast = state.storyIdx === STORIES.length - 1;

      // Automatically combine all 4 segments into one continuous audio file for this story
      AudioFX.prepareStoryAudio(story);

      // Show inline celebration directly on this screen (no modal/dark patch)
      state.celebrateTimer = window.setTimeout(function () {
        state.celebrateTimer = null;
        AudioFX.celebrate();
        playStageConfetti(isLast ? "burst" : "celebrate");
        updateStatusBannerAndFooter();
        announce(isLast ? UI.finishBanner : UI.celebrateBanner);
      }, 280);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Bottom Action Controls                                                 */
  /* ---------------------------------------------------------------------- */

  function toggleAnswer() {
    AudioFX.stopVoice();
    stopStageConfetti();
    if (state.celebrateTimer) {
      window.clearTimeout(state.celebrateTimer);
      state.celebrateTimer = null;
    }

    if (!state.revealed) {
      state.revealed = true;
      state.celebrated = false;
      state.selectedSentIdx = null;
      state.placed = [0, 1, 2, 3];
      AudioFX.tap();
      AudioFX.prepareStoryAudio(currentStory());
      announce("सभी सही उत्तर दिखाए गए हैं। अब पूरी कहानी सुन सकते हैं।");
    } else {
      state.revealed = false;
      state.celebrated = false;
      state.selectedSentIdx = null;
      state.placed = [null, null, null, null];
      AudioFX.tap();
      announce("उत्तर छिपाए गए। उदाहरण फिर से शुरू करें।");
    }
    renderStory();
  }

  function loadStory(idx) {
    AudioFX.stopVoice();
    stopStageConfetti();
    if (state.dragCleanup) state.dragCleanup();
    if (state.celebrateTimer) {
      window.clearTimeout(state.celebrateTimer);
      state.celebrateTimer = null;
    }

    state.storyIdx = idx;
    state.placed = [null, null, null, null];
    state.selectedSentIdx = null;
    state.revealed = false;
    state.celebrated = false;
    state.shakeSlot = null;

    renderStory();
    announce("उदाहरण " + (idx + 1) + " / " + STORIES.length);
  }

  function goToNextExample() {
    AudioFX.tap();
    if (state.storyIdx < STORIES.length - 1) {
      loadStory(state.storyIdx + 1);
    }
  }

  function setupEvents() {
    if (playStoryBtn) {
      playStoryBtn.addEventListener("click", function () {
        AudioFX.playStory(currentStory());
      });
    }
    showAnsBtn.addEventListener("click", toggleAnswer);
    nextBtn.addEventListener("click", goToNextExample);

    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        AudioFX.tap();
        loadStory(0);
      });
    }

    window.addEventListener("resize", fitStage);
    window.addEventListener("orientationchange", fitStage);
    window.addEventListener("beforeunload", AudioFX.releaseCache);

    if (howBtn) {
      howBtn.addEventListener("click", function () {
        AudioFX.stopVoice();
      });
    }
  }

  function init() {
    if (iTextEl) iTextEl.textContent = UI.itext;
    if (bankTabEl) bankTabEl.textContent = UI.bankLabel;
    if (helpTextEl) helpTextEl.textContent = UI.helpLabel;
    if (playStoryLabel) playStoryLabel.textContent = UI.playStoryLabel;
    if (versionEl) versionEl.textContent = UI.version;
    if (nextBtn) nextBtn.textContent = UI.nextExample;
    if (replayBtn) replayBtn.textContent = UI.playAgain;

    fitStage();
    setupEvents();
    renderStory();
  }

  window.WG206_APP = {
    fitStage: fitStage,
    stopVoice: AudioFX.stopVoice,
    getState: function () {
      var s = currentStory();
      var ce = AudioFX.getCombinedEntry(s.id);
      return {
        storyIdx: state.storyIdx,
        placed: state.placed.slice(),
        allCorrect: allCorrect(),
        celebrated: state.celebrated,
        playingStory: AudioFX.isPlayingStory(),
        hasCombinedWavUrl: Boolean(ce && ce.url),
        replayVisible: Boolean(replayBtn && !replayBtn.hidden),
        playAudioVisible: Boolean(playStoryBtn && !playStoryBtn.hidden)
      };
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

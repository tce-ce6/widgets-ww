(function () {
  "use strict";

  var DATA = window.WIDGET_DATA;
  var ITEMS = DATA.items;
  var LABELS = DATA.labels;
  var SVG_NS = "http://www.w3.org/2000/svg";

  /* ---------- layout, in SVG units (1920 x 1080) ---------- */

  // Centre, width and height of every rung, as drawn in the three ladders.
  var RUNGS = {
    3: [[469.5, 448.4, 298, 70], [469.5, 700.6, 298, 70], [474.5, 952.8, 308, 72]],
    4: [[469.5, 448.4, 298, 70], [469.5, 616.5, 298, 70], [474.5, 784.6, 308, 72], [474.5, 952.8, 308, 72]],
    5: [[469.5, 448.4, 298, 70], [469.5, 574.6, 298, 70], [474.5, 698.4, 308, 72], [474.5, 823.1, 308, 72], [474.5, 952.8, 308, 72]]
  };
  var WORD_X = 455;
  var WORD_MAX_WIDTH = 175;

  // Top-left corner of each word card, by the number of words.
  var CARD = { w: 175, h: 77 };
  var SLOTS = {
    3: [[1033, 417], [1256, 417], [1479, 417]],
    4: [[1033, 359], [1256, 359], [1479, 359], [1256, 476]],
    5: [[1033, 359], [1256, 359], [1479, 359], [1145, 476], [1368, 476]]
  };

  // Where the monkey's feet stand.
  var MONKEY_HOME = { x: 475, y: 354, s: 0.47 };
  var MONKEY_BASKET = { x: 842, y: 896, s: 0.5 };
  function monkeyOnRung(n, i) {
    var r = RUNGS[n][i];
    return { x: 606, y: r[1] + r[3] / 2 - 4, s: 0.4 };
  }

  /* ---------- elements ---------- */

  function byId(id) { return document.getElementById(id); }
  function all(selector) { return Array.prototype.slice.call(document.querySelectorAll(selector)); }

  var cardLayer = byId("word-cards");
  var rungWords = byId("rung-words");
  var flightLayer = byId("flight-layer");
  var glow = byId("rung-glow");
  var monkey = byId("monkey");
  var monkeyAct = byId("monkey-act");
  var finalText = byId("final-text");
  var status = byId("sentence-status");
  var checkButton = byId("check-btn");
  var nextButton = byId("next-btn");
  var soundButton = byId("sound-btn");
  var mangoes = all("#mango-panel .mango");
  var basketMango = document.querySelector('.basket-mango[data-index="2"]');

  /* ---------- state ---------- */

  var idx = 0;
  var orders = [];        // accepted word orders of this example
  var built = [];         // words already on the ladder
  var cards = [];         // { el, word, slot, used }
  var bankOrder = [];
  var planks = [];
  var busy = false;
  var done = false;
  var gen = 0;            // changes on every render; stops older animations
  var answerShown = false;
  var preAnswer = [];
  var completed = new Set();

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function sleep(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  // Runs a Web Animation and resolves when it ends (or is cancelled).
  function animate(el, frames, duration, options) {
    var settings = Object.assign({ duration: reduceMotion.matches ? 1 : duration, fill: "both" }, options);
    var animation = el.animate(frames, settings);
    return animation.finished.catch(function () {});
  }

  function stopAnimations(el) {
    el.getAnimations().forEach(function (animation) { animation.cancel(); });
  }

  function node(name, attributes, parent) {
    var el = document.createElementNS(SVG_NS, name);
    Object.keys(attributes).forEach(function (key) { el.setAttribute(key, attributes[key]); });
    if (parent) parent.appendChild(el);
    return el;
  }

  // Shrinks a label that is wider than its shape.
  function fitText(text, max) {
    text.style.fontSize = "";
    var width = text.getComputedTextLength();
    if (width > max) {
      text.style.fontSize = (parseFloat(getComputedStyle(text).fontSize) * max) / width + "px";
    }
  }

  function setLabel(button, label, max) {
    var text = button.querySelector("text");
    text.textContent = label;
    button.setAttribute("aria-label", label);
    fitText(text, max);
  }

  function setDisabled(el, disabled) {
    el.classList.toggle("is-disabled", disabled);
    el.setAttribute("aria-disabled", String(disabled));
    el.setAttribute("tabindex", disabled ? "-1" : "0");
  }

  function onPress(el, handler) {
    el.addEventListener("click", handler);
    el.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (el.getAttribute("aria-disabled") !== "true") handler();
    });
  }

  /* ---------- sound ---------- */

  var sounds = {};
  Object.keys(DATA.sfx).forEach(function (name) {
    sounds[name] = new Audio(DATA.sfx[name]);
    sounds[name].preload = "auto";
  });
  var voice = DATA.itextAudio ? new Audio(DATA.itextAudio) : null;

  function play(name) {
    sounds[name].currentTime = 0;
    sounds[name].play().catch(function () {});
  }

  function stopSounds() {
    Object.keys(sounds).forEach(function (name) { sounds[name].pause(); });
    if (voice) voice.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function speakInstruction() {
    if (voice) {
      voice.currentTime = 0;
      voice.play().catch(function () {});
      return;
    }
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    var utterance = new SpeechSynthesisUtterance(DATA.itext);
    utterance.lang = "hi-IN";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  /* ---------- monkey ---------- */

  var monkeyAt = MONKEY_HOME;

  function monkeyTransform(p) {
    return "translate(" + p.x + "px, " + p.y + "px) scale(" + p.s + ")";
  }

  function placeMonkey(p) {
    stopAnimations(monkey);
    monkeyAt = p;
    monkey.style.transform = monkeyTransform(p);
  }

  // Moves along a small arc; `lift` is how high it jumps on the way.
  function moveMonkey(p, duration, lift) {
    var from = monkeyAt;
    var frames = [];
    for (var i = 0; i <= 16; i++) {
      var t = i / 16;
      frames.push({
        transform: monkeyTransform({
          x: from.x + (p.x - from.x) * t,
          y: from.y + (p.y - from.y) * t - lift * 4 * t * (1 - t),
          s: from.s + (p.s - from.s) * t
        })
      });
    }
    placeMonkey(p);
    return animate(monkey, frames, duration, { fill: "none", easing: "ease-in-out" });
  }

  function wobbleMonkey() {
    stopAnimations(monkeyAct);
    animate(monkeyAct, [0, -12, 10, -6, 0].map(function (deg) {
      return { transform: "rotate(" + deg + "deg)" };
    }), 600, { fill: "none", easing: "ease-in-out" });
  }

  function hopMonkey() {
    stopAnimations(monkeyAct);
    animate(monkeyAct, [0, -50, 0].map(function (y) {
      return { transform: "translateY(" + y + "px)" };
    }), 500, { fill: "none", easing: "ease-in-out", iterations: 3 });
  }

  /* ---------- sentence logic ---------- */

  function candidates() {
    return orders.filter(function (order) {
      return built.every(function (word, i) { return order[i] === word; });
    });
  }

  function isNext(word) {
    return candidates().some(function (order) { return order[built.length] === word; });
  }

  // Jumbled words, never already in an accepted order.
  function shuffled(words) {
    var out = words.slice();
    do {
      for (var i = out.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var word = out[i];
        out[i] = out[j];
        out[j] = word;
      }
    } while (orders.some(function (order) { return order.join("|") === out.join("|"); }));
    return out;
  }

  /* ---------- drawing ---------- */

  function drawCard(word, parent) {
    var el = node("g", { class: "word-card" }, parent);
    // The inner group takes the hover, press and shake motion.
    var face = node("g", { class: "card-face" }, el);
    node("rect", { x: 2, y: 2, width: CARD.w - 4, height: CARD.h - 4, rx: 23, ry: 23 }, face);
    var text = node("text", { x: CARD.w / 2, y: 53, "text-anchor": "middle" }, face);
    text.textContent = word;
    fitText(text, CARD.w - 24);
    return el;
  }

  function cardTransform(x, y) {
    return "translate(" + x + "px, " + y + "px)";
  }

  function fillRung(word) {
    var i = built.length;
    var rung = RUNGS[planks.length][i];
    planks[i].classList.add("is-filled");
    var text = node("text", { x: WORD_X, y: rung[1] + 17, "text-anchor": "middle" }, rungWords);
    text.textContent = word;
    fitText(text, WORD_MAX_WIDTH);
    built.push(word);
  }

  function setCardUsed(card, used) {
    card.used = used;
    card.el.classList.toggle("is-used", used);
    setDisabled(card.el, used);
  }

  function markNextRung() {
    var rung = !done && RUNGS[planks.length][built.length];
    glow.classList.toggle("is-hidden", !rung);
    if (!rung) return;
    glow.setAttribute("x", rung[0] - rung[2] / 2 - 5);
    glow.setAttribute("y", rung[1] - rung[3] / 2 - 5);
    glow.setAttribute("width", rung[2] + 10);
    glow.setAttribute("height", rung[3] + 10);
  }

  function updateAnswerButton() {
    setLabel(checkButton, answerShown ? LABELS.hideAnswer : LABELS.showAnswer, 172);
    setDisabled(checkButton, done && !answerShown); // solved by the child: nothing to show
  }

  function updateMangoes() {
    mangoes.forEach(function (mango, i) {
      var isDone = completed.has(i);
      mango.classList.toggle("is-current", i === idx);
      mango.classList.toggle("is-done", isDone);
      mango.setAttribute("aria-label", LABELS.example + " " + (i + 1) + (isDone ? ", " + LABELS.done : ""));
      if (i === idx) mango.setAttribute("aria-current", "true");
      else mango.removeAttribute("aria-current");
    });
  }

  // options.bankOrder and options.prefill bring an example back exactly as the
  // child left it (used by उत्तर छिपाएँ).
  function render(options) {
    options = options || {};
    gen++;
    busy = false;
    done = false;
    answerShown = false;
    built = [];
    stopSounds();
    if (spark) spark.stop();
    byId("spark-lottie").classList.remove("is-playing");
    stopAnimations(monkeyAct);
    stopAnimations(basketMango);
    flightLayer.textContent = "";
    rungWords.textContent = "";
    cardLayer.textContent = "";
    finalText.textContent = "";
    status.textContent = "";

    orders = ITEMS[idx];
    var count = orders[0].length;

    all(".ladder").forEach(function (ladder) {
      var active = ladder.id === "ladder-" + count + "-steps";
      ladder.toggleAttribute("hidden", !active);
      // First child: the ropes. Every other child is a rung, top to bottom.
      if (active) planks = Array.prototype.slice.call(ladder.children, 1);
    });
    planks.forEach(function (plank) {
      plank.classList.add("plank");
      plank.classList.remove("is-filled");
    });

    bankOrder = options.bankOrder || shuffled(orders[0]);
    cards = bankOrder.map(function (word, i) {
      var slot = SLOTS[count][i];
      var card = { el: drawCard(word, cardLayer), word: word, slot: slot };
      card.el.style.transform = cardTransform(slot[0], slot[1]);
      card.el.setAttribute("role", "button");
      card.el.setAttribute("aria-label", word);
      setCardUsed(card, false);
      onPress(card.el, function () {
        if (!busy && !done && !card.used) placeWord(card, false);
      });
      return card;
    });

    (options.prefill || []).forEach(function (word) {
      setCardUsed(findCard(word), true);
      fillRung(word);
    });
    placeMonkey(built.length ? monkeyOnRung(count, built.length - 1) : MONKEY_HOME);

    updateAnswerButton();
    markNextRung();
    updateMangoes();
  }

  function findCard(word) {
    return cards.find(function (card) { return card.word === word && !card.used; });
  }

  /* ---------- play ---------- */

  async function placeWord(card, forced) {
    var g = gen;
    var count = planks.length;
    var rung = RUNGS[count][built.length];
    var ok = forced || isNext(card.word);
    busy = true;

    var from = cardTransform(card.slot[0], card.slot[1]);
    var to = cardTransform(WORD_X - CARD.w / 2, rung[1] - CARD.h / 2);
    var flying = drawCard(card.word, flightLayer);
    var hadFocus = document.activeElement === card.el;
    setCardUsed(card, true);
    await animate(flying, [{ transform: from }, { transform: to }], 450, { easing: "ease-in-out" });
    if (g !== gen) return;

    if (ok) {
      flying.remove();
      fillRung(card.word);
      play("correct");
      var last = built.length === count;
      var step = moveMonkey(monkeyOnRung(count, built.length - 1), 420, 24);
      if (last) {
        await finish(g, step);
        return;
      }
      markNextRung();
      if (forced) await step;
      else busy = false;
      if (hadFocus && !forced) {
        var nextCard = cards.find(function (other) { return !other.used; });
        if (nextCard) nextCard.el.focus();
      }
      return;
    }

    // Wrong word: it slips off the rung, then comes back to its own place.
    play("wrong");
    wobbleMonkey();
    await animate(flying, [
      { transform: to + " rotate(0deg)", opacity: 1 },
      { transform: cardTransform(WORD_X - CARD.w / 2 - 70, rung[1] + 330) + " rotate(-40deg)", opacity: 0 }
    ], 700, { easing: "ease-in" });
    if (g !== gen) return;
    flying.remove();
    setCardUsed(card, false);
    if (hadFocus) card.el.focus();
    animate(card.el.firstChild, [0, -8, 8, -8, 8, 0].map(function (x) {
      return { transform: "translateX(" + x + "px)" };
    }), 450, { fill: "none" });
    busy = false;
  }

  async function finish(g, step) {
    done = true;
    updateAnswerButton();
    markNextRung();
    await step;
    await sleep(150);
    if (g !== gen) return;

    await moveMonkey(MONKEY_BASKET, 700, 150);
    await sleep(150);
    if (g !== gen) return;

    // A mango goes up to the monkey's mouth and is eaten.
    await animate(basketMango, [{ transform: "none" }, { transform: "translate(-58px, -78px)" }], 450, { easing: "ease-out" });
    if (g !== gen) return;
    play("eat");
    animate(basketMango, [
      { transform: "translate(-58px, -78px) scale(1)", opacity: 1 },
      { transform: "translate(-58px, -82px) scale(0)", opacity: 0 }
    ], 600);
    hopMonkey();
    await sleep(1100);
    if (g !== gen) return;

    // The whole sentence forms in one line, where the word cards were.
    var sentence = built.join(" ") + "।";
    var spans = built.map(function (word, i) {
      var span = node("tspan", {}, finalText);
      span.textContent = word + (i === built.length - 1 ? "।" : " ");
      return span;
    });
    fitText(finalText, 640);
    for (var i = 0; i < spans.length; i++) {
      await sleep(220);
      if (g !== gen) return;
      spans[i].classList.add("is-in");
    }
    sounds.eat.pause();
    play("complete");
    status.textContent = sentence;
    if (spark) {
      byId("spark-lottie").classList.add("is-playing");
      spark.goToAndPlay(0, true);
    }
    if (!answerShown) {
      completed.add(idx);
      updateMangoes();
    }
  }

  async function toggleAnswer() {
    if (answerShown) {
      render({ bankOrder: bankOrder, prefill: preAnswer }); // back to where the child was
      return;
    }
    if (busy || done) return;

    var g = gen;
    busy = true;
    answerShown = true;
    preAnswer = built.slice();
    updateAnswerButton();
    var order = candidates()[0];
    for (var i = built.length; i < order.length; i++) {
      await placeWord(findCard(order[i]), true);
      if (g !== gen) return;
      await sleep(250);
      if (g !== gen) return;
    }
  }

  function goTo(index) {
    idx = index;
    render();
  }

  /* ---------- start ---------- */

  var spark = null;
  if (window.lottie) {
    window.lottie.loadAnimation({
      container: byId("monkey-lottie"),
      renderer: "svg",
      loop: true,
      autoplay: !reduceMotion.matches,
      animationData: window.MONKEY_ANIM
    });
    spark = window.lottie.loadAnimation({
      container: byId("spark-lottie"),
      renderer: "svg",
      loop: false,
      autoplay: false,
      animationData: window.SPARK_ANIM
    });
    spark.addEventListener("complete", function () {
      byId("spark-lottie").classList.remove("is-playing");
    });
  }

  mangoes.forEach(function (mango, i) {
    // A full-size tap area behind each small mango.
    var box = mango.getBBox();
    mango.insertBefore(node("rect", {
      x: box.x - 4, y: box.y - 12, width: 41.5, height: box.height + 24, fill: "transparent"
    }), mango.firstChild);
    onPress(mango, function () { goTo(i); });
  });

  onPress(soundButton, speakInstruction);
  onPress(checkButton, toggleAnswer);
  onPress(nextButton, function () { goTo((idx + 1) % ITEMS.length); });

  function fitAllText() {
    fitText(byId("itext-text"), 720);
    fitText(nextButton.querySelector("text"), 240);
    fitText(checkButton.querySelector("text"), 172);
    all("#word-cards text").forEach(function (text) { fitText(text, CARD.w - 24); });
    all("#rung-words text").forEach(function (text) { fitText(text, WORD_MAX_WIDTH); });
    if (finalText.textContent) fitText(finalText, 640);
    // The sound button sits just before the first word of the i-text.
    var line = byId("itext-text").getBBox();
    soundButton.setAttribute("transform", "translate(" + (line.x - 44) + " 244)");
  }

  byId("itext-text").textContent = DATA.itext;
  render();
  fitAllText();
  if (document.fonts) {
    document.fonts.ready.then(fitAllText);
    document.fonts.addEventListener("loadingdone", fitAllText);
  }
})();

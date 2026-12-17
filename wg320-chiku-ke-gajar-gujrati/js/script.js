(function () {
  "use strict";

  var DATA = [
    { id: "haar", word: "હાર", correct: ["માળા", "પરાજય"], wrong: ["જીત", "બંગડી"] },
    { id: "jad", word: "જડ", correct: ["મૂળ", "નિર્જીવ"], wrong: ["ડાળી", "સજીવ"] },
    { id: "ambar", word: "અંબર", correct: ["આકાશ", "વસ્ત્ર"], wrong: ["ધરતી", "વાદળ"] },
    { id: "choti", word: "ચોટી", correct: ["ટોચ", "ચોટલો"], wrong: ["કાંસકો", "ખીણ"] },
    { id: "uttar", word: "ઉત્તર", correct: ["જવાબ", "દિશા"], wrong: ["પ્રશ્ન", "રસ્તો"] },
    { id: "goli", word: "ગોળી", correct: ["દવા", "લખોટી"], wrong: ["દડો", "સોય"] },
    { id: "kar", word: "કર", correct: ["હાથ", "વેરો"], wrong: ["પગ", "પગાર"] },
    { id: "patra", word: "પત્ર", correct: ["ચિઠ્ઠી", "પાંદડું"], wrong: ["ટપાલી", "ફૂલ"] },
    { id: "var", word: "વાર", correct: ["દિવસ", "પ્રહાર", "વિલંબ"], wrong: ["મહિનો", "ઢાલ"] },
    { id: "laal", word: "લાલ", correct: ["રંગ", "દીકરો"], wrong: ["દીકરી", "રમકડું"] },
    { id: "mat", word: "મત", correct: ["અભિપ્રાય", "સંપ્રદાય"], wrong: ["મૌન", "સવાલ"] },
    { id: "teer", word: "તીર", correct: ["બાણ", "કિનારો"], wrong: ["ધનુષ", "હોડી"] },
    { id: "ank", word: "અંક", correct: ["સંખ્યા", "ખોળો", "આવૃત્તિ"], wrong: ["અક્ષર", "ખભો"] },
    { id: "varn", word: "વર્ણ", correct: ["અક્ષર", "રંગ"], wrong: ["શબ્દ", "વાક્ય"] },
    { id: "dal", word: "દળ", correct: ["સમૂહ", "સેના"], wrong: ["એકલું", "ફૂલ"] },
    { id: "arth", word: "અર્થ", correct: ["આશય", "ધન"], wrong: ["શબ્દ", "ખર્ચ"] },
    { id: "chaal", word: "ચાલ", correct: ["ગતિ", "યુક્તિ"], wrong: ["બેઠક", "સત્ય"] },
    { id: "kanto", word: "કાંટો", correct: ["શૂળ", "ત્રાજવું"], wrong: ["ફૂલ", "પથ્થર"] },
    { id: "maan", word: "માન", correct: ["આદર", "માપ"], wrong: ["અપમાન", "વજન"] },
    { id: "kalam", word: "કલમ", correct: ["લેખણ", "ધારા"], wrong: ["શાહી", "પુસ્તક"] }
  ];

  var roundIndex = 0;
  var roundOptions = [];
  var correctSelections = new Set();
  var solvedRounds = new Set();
  var solved = false;
  var busy = false;
  var showingAnswer = false;
  var interactionToken = 0;
  var rabbitOffset = { x: 0, y: 0 };
  var rabbitScale = 1;
  var rabbitAnimation = null;
  var rabbitReady = false;
  var wordAudio = null;
  var feedbackAudio = null;

  function byId(id) {
    return document.getElementById(id);
  }

  function setSvgText(id, value) {
    var group = byId(id);
    if (!group) return;
    var span = group.querySelector("text tspan");
    if (!span) return;
    span.textContent = value;
    fitText(id);
  }

  // Widest each label may get inside its shape, in SVG units.
  var MAX_TEXT_WIDTH = {
    question: 205,
    "check-btn": 180,
    "next-btn": 180,
    "i-text": 1800,
    header: 300
  };

  function fitText(id) {
    var text = byId(id).querySelector("text");
    text.style.fontSize = "";
    var width = text.getComputedTextLength();
    var max = MAX_TEXT_WIDTH[id] || 170;
    if (width > max) {
      var size = parseFloat(window.getComputedStyle(text).fontSize);
      text.style.fontSize = (size * max) / width + "px";
    }
  }

  function fitAllText() {
    Object.keys(MAX_TEXT_WIDTH).forEach(fitText);
    for (var i = 1; i <= roundOptions.length; i++) fitText("op-btn-" + i);
  }

  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var value = copy[i];
      copy[i] = copy[j];
      copy[j] = value;
    }
    return copy;
  }

  // New random word order. Every word comes once before any word repeats, and a
  // new cycle never starts with the word that ended the previous one.
  function shuffleWords(lastWord) {
    DATA = shuffle(DATA);
    if (DATA[0] === lastWord) DATA.push(DATA.shift());
  }

  function setDisabled(element, disabled) {
    if (!element) return;
    element.classList.toggle("is-disabled", disabled);
    element.setAttribute("aria-disabled", String(disabled));
  }

  // One pair of paws per word: brown only when that word has been solved, so a skipped
  // word keeps its green pair. The current, unsolved word's pair pulses.
  function updateProgress() {
    for (var i = 0; i < DATA.length; i++) {
      var paw = byId("step-" + (i + 1));
      if (!paw) continue;
      paw.classList.toggle("progress-done", solvedRounds.has(i));
      paw.classList.toggle(
        "progress-current",
        i === roundIndex && !solvedRounds.has(i)
      );
    }
  }

  function updateControls() {
    var showAnswerButton = byId("check-btn");
    var nextButton = byId("next-btn");
    setSvgText("check-btn", showingAnswer ? "જવાબ છુપાવો" : "જવાબ જુઓ");
    // On the last word, Next restarts the game, so it reads Play Again.
    var nextLabel = roundIndex === DATA.length - 1 ? "ફરીથી રમો" : "આગળ";
    setSvgText("next-btn", nextLabel);
    if (nextButton) nextButton.setAttribute("aria-label", nextLabel);
    setDisabled(showAnswerButton, solved && !showingAnswer);
    // Next stays off until every correct carrot is picked (or the answer is shown).
    setDisabled(nextButton, !solved);
    if (showAnswerButton) {
      showAnswerButton.classList.toggle("is-selected", showingAnswer);
      showAnswerButton.setAttribute("aria-label", showingAnswer ? "જવાબ છુપાવો" : "જવાબ જુઓ");
    }

    for (var i = 0; i < 5; i++) {
      var disabled =
        busy ||
        solved ||
        showingAnswer ||
        correctSelections.has(i) ||
        i >= roundOptions.length;
      setDisabled(byId("carrot-" + (i + 1)), disabled);
      setDisabled(byId("op-btn-" + (i + 1)), disabled);
    }
  }

  function resetRoundVisuals() {
    correctSelections.clear();
    solved = false;
    solvedRounds.delete(roundIndex);
    showingAnswer = false;

    for (var i = 1; i <= 5; i++) {
      var carrot = byId("carrot-" + i);
      var option = byId("op-btn-" + i);
      if (carrot) carrot.classList.remove("is-collected", "is-wrong");
      if (option) option.classList.remove("is-selected", "is-correct", "is-wrong");
    }

    for (var j = 1; j <= 3; j++) {
      var answerCarrot = byId("answer-carrot-" + j);
      if (answerCarrot) answerCarrot.classList.remove("is-collected");
    }
    updateProgress();
    updateControls();
  }

  function updateOptions() {
    var data = DATA[roundIndex];
    var needed = data.correct.length;
    var optionSet = data.correct
      .map(function (word) {
        return { word: word, correct: true };
      })
      .concat(
        data.wrong.map(function (word) {
          return { word: word, correct: false };
        })
      );
    roundOptions = shuffle(optionSet);

    setSvgText("question", data.word);
    setSvgText(
      "i-text",
      "ચીકુ સસલાને ભૂખ લાગી છે. આજે તેને " +
        (needed === 3 ? "ત્રણ" : "બે") +
        " ગાજર ખાવાનું મન છે. સાચા અર્થવાળાં ગાજર ઉખાડો."
    );

    for (var i = 0; i < 5; i++) {
      var carrot = byId("carrot-" + (i + 1));
      var option = byId("op-btn-" + (i + 1));
      var visible = i < roundOptions.length;
      if (carrot) {
        carrot.classList.toggle("is-hidden", !visible);
        carrot.classList.remove("is-collected", "is-wrong");
        carrot.setAttribute("aria-hidden", String(!visible));
      }
      if (option) {
        option.classList.toggle("is-hidden", !visible);
        option.classList.remove("is-selected", "is-correct", "is-wrong");
        option.setAttribute("aria-hidden", String(!visible));
        if (visible) {
          setSvgText("op-btn-" + (i + 1), roundOptions[i].word);
          option.setAttribute("aria-label", roundOptions[i].word);
          option.setAttribute("tabindex", "0");
          option.setAttribute("role", "button");
        }
      }
    }

    // Keep the 2 or 3 carrot icons centred in the cloud.
    byId("answer-carrots").setAttribute(
      "transform",
      "translate(" + (needed === 3 ? -13 : 22) + " 0)"
    );
    for (var j = 1; j <= 3; j++) {
      var answerCarrot = byId("answer-carrot-" + j);
      if (answerCarrot) {
        answerCarrot.classList.toggle("is-hidden", j > needed);
        answerCarrot.classList.remove("is-collected");
      }
    }

    correctSelections.clear();
    solved = false;
    showingAnswer = false;
    updateProgress();
    updateControls();
  }

  function playFeedback(name) {
    if (feedbackAudio) feedbackAudio.pause();
    feedbackAudio = new Audio("./assets/audio/" + name + ".mp3");
    feedbackAudio.play().catch(function (error) {
      console.warn("Could not play feedback audio:", error);
    });
  }

  function speakWord() {
    var data = DATA[roundIndex];
    if (wordAudio) wordAudio.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();

    wordAudio = new Audio("./assets/audio/" + data.id + ".mp3");
    wordAudio.onerror = function () {
      if ("speechSynthesis" in window) {
        var utterance = new SpeechSynthesisUtterance(data.word);
        utterance.lang = "gu-IN";
        utterance.rate = 0.85;
        window.speechSynthesis.speak(utterance);
      }
    };
    wordAudio.play().catch(function () {
      if ("speechSynthesis" in window) {
        var utterance = new SpeechSynthesisUtterance(data.word);
        utterance.lang = "gu-IN";
        utterance.rate = 0.85;
        window.speechSynthesis.speak(utterance);
      }
    });
  }

  function initializeRabbitAnimation() {
    if (!window.lottie) {
      console.error("The Lottie runtime failed to load.");
      return;
    }

    rabbitAnimation = window.lottie.loadAnimation({
      container: byId("rabbit-lottie-container"),
      renderer: "svg",
      loop: true,
      autoplay: true,
      path: "./assets/JSON/rabbit.json"
    });
    rabbitAnimation.addEventListener("DOMLoaded", function () {
      rabbitReady = true;
      byId("rabbit-lottie").classList.add("is-ready");
      rabbitAnimation.play();
    });
    rabbitAnimation.addEventListener("data_failed", function () {
      console.error("Could not load the WG320 rabbit animation.");
    });
  }

  // The drawn rabbit sits off-centre in its 378px box: its middle is 201 from
  // the left and its feet 338 from the top. This is where its feet are at rest.
  function rabbitFeet() {
    var box = byId("rabbit-lottie");
    return {
      x: parseFloat(box.getAttribute("x")) + 201,
      y: parseFloat(box.getAttribute("y")) + 338
    };
  }

  // Moves the rabbit by (x, y) and scales it around its feet, so it shrinks
  // "into the distance" without lifting off the ground.
  function setRabbitOffset(x, y, scale) {
    if (scale === undefined) scale = 1;
    rabbitOffset = { x: x, y: y };
    rabbitScale = scale;
    var transform = "translate(" + x + " " + y + ")";
    if (scale !== 1) {
      var feet = rabbitFeet();
      transform +=
        " translate(" + feet.x + " " + feet.y + ")" +
        " scale(" + scale + ")" +
        " translate(" + -feet.x + " " + -feet.y + ")";
    }
    byId("rabbit-lottie-position").setAttribute("transform", transform);
  }

  // Back at the start, full size and visible (after it has gone home).
  function resetRabbit() {
    byId("rabbit-lottie-position").classList.remove("is-home");
    setRabbitOffset(0, 0);
  }

  // `hop` is how high the rabbit jumps on the way.
  function animateRabbitTo(x, y, duration, token, scale, ease, hop) {
    var startX = rabbitOffset.x;
    var startY = rabbitOffset.y;
    var startScale = rabbitScale;
    var endScale = scale === undefined ? 1 : scale;
    var easing = ease || function (t) { return 1 - Math.pow(1 - t, 3); };
    var startedAt = null;

    return new Promise(function (resolve) {
      function step(now) {
        if (token !== interactionToken) {
          resolve(false);
          return;
        }
        if (startedAt === null) startedAt = now;
        var progress = Math.min((now - startedAt) / duration, 1);
        var eased = easing(progress);
        setRabbitOffset(
          startX + (x - startX) * eased,
          startY + (y - startY) * eased - (hop || 0) * Math.sin(Math.PI * progress),
          startScale + (endScale - startScale) * eased
        );

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          resolve(true);
        }
      }
      window.requestAnimationFrame(step);
    });
  }

  function moveRabbitToOption(index, token) {
    var feet = rabbitFeet();
    var target = byId("op-btn-" + (index + 1)).querySelector("rect").getBBox();
    // Stand it on the clicked carrot, feet at the top of the word tag so the
    // word stays readable.
    var targetX = target.x + target.width / 2 - feet.x;
    var targetY = target.y + 4 - feet.y;
    return animateRabbitTo(targetX, targetY, 500, token);
  }

  // Rabbit size on the first pair of paws and at the door: it shrinks evenly
  // along the trail, as if it were walking into the distance.
  var RABBIT_TRAIL_SCALE = 0.34;
  var RABBIT_DOOR_SCALE = 0.2;
  var HOP_TIME = 260;

  // Once every word is done, the rabbit goes back to its place, hops along the
  // trail one pair of paws at a time, and vanishes through the house door.
  async function runRabbitHome(token) {
    var feet = rabbitFeet();
    var stops = DATA.map(function (_, i) {
      var pair = byId("step-" + (i + 1)).getBBox();
      return { x: pair.x + pair.width / 2, y: pair.y + pair.height / 2 };
    });
    var door = byId("house-door").getBBox();
    stops.push({ x: door.x + door.width / 2, y: door.y + door.height });

    if (!(await animateRabbitTo(0, 0, 500, token))) return false;

    var linear = function (t) { return t; };
    var last = stops.length - 1;
    for (var i = 0; i <= last; i++) {
      var scale = RABBIT_TRAIL_SCALE + ((RABBIT_DOOR_SCALE - RABBIT_TRAIL_SCALE) * i) / last;
      var arrived = await animateRabbitTo(
        stops[i].x - feet.x,
        stops[i].y - feet.y,
        i === 0 ? 800 : HOP_TIME,
        token,
        scale,
        linear,
        i === 0 ? 60 : 70 * scale
      );
      if (!arrived) return false;
    }
    byId("rabbit-lottie-position").classList.add("is-home");
    return true;
  }

  function wait(milliseconds) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, milliseconds);
    });
  }

  function collectCarrot(index) {
    correctSelections.add(index);
    byId("carrot-" + (index + 1)).classList.add("is-collected");
    byId("op-btn-" + (index + 1)).classList.add("is-correct");
    byId("answer-carrot-" + correctSelections.size).classList.add("is-collected");

    if (correctSelections.size === DATA[roundIndex].correct.length) {
      solved = true;
      solvedRounds.add(roundIndex);
      playFeedback("correct");
      updateProgress();
    } else {
      playFeedback("correct");
    }
    updateControls();
  }

  async function attemptOption(index) {
    if (
      solved ||
      busy ||
      showingAnswer ||
      index >= roundOptions.length ||
      correctSelections.has(index)
    ) {
      return;
    }

    busy = true;
    var token = interactionToken;
    byId("op-btn-" + (index + 1)).classList.add("is-selected");
    updateControls();

    if (!(await moveRabbitToOption(index, token))) return;
    if (roundOptions[index].correct) {
      collectCarrot(index);
    } else {
      byId("carrot-" + (index + 1)).classList.add("is-wrong");
      byId("op-btn-" + (index + 1)).classList.add("is-wrong");
      playFeedback("incorrect");
    }

    await wait(450);
    if (token !== interactionToken) return;
    byId("op-btn-" + (index + 1)).classList.remove("is-selected");
    if (!roundOptions[index].correct) {
      byId("carrot-" + (index + 1)).classList.remove("is-wrong");
      byId("op-btn-" + (index + 1)).classList.remove("is-wrong");
    }
    if (solved && roundIndex === DATA.length - 1) {
      // Last word answered: every question is done, so the rabbit goes home.
      if (!(await runRabbitHome(token))) return;
    } else if (!(await animateRabbitTo(0, 0, 500, token))) {
      return;
    }
    busy = false;
    updateControls();
  }

  // Show Answer only lifts the correct tags; the rabbit stays where it is.
  function revealAnswers() {
    roundOptions.forEach(function (option, i) {
      if (option.correct) byId("op-btn-" + (i + 1)).classList.add("is-correct");
    });
    solved = true;
    solvedRounds.add(roundIndex);
    updateProgress();
    updateControls();
  }

  function toggleAnswer() {
    if (showingAnswer) {
      interactionToken++;
      busy = false;
      resetRoundVisuals();
      resetRabbit();
      return;
    }
    if (busy || solved) return;

    showingAnswer = true;
    interactionToken++;
    revealAnswers();
  }

  var nextLiftTimer = null;

  function loadNextRound() {
    var nextButton = byId("next-btn");
    if (!solved) return;
    nextButton.classList.add("is-selected");
    window.clearTimeout(nextLiftTimer);
    nextLiftTimer = window.setTimeout(function () {
      nextButton.classList.remove("is-selected");
    }, 400);

    interactionToken++;
    busy = false;
    resetRabbit();
    var lastWord = DATA[roundIndex];
    roundIndex = (roundIndex + 1) % DATA.length;
    if (roundIndex === 0) {
      solvedRounds.clear();
      shuffleWords(lastWord);
    }
    updateOptions();
  }

  function activateOnKeyboard(element, handler) {
    element.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (element.getAttribute("aria-disabled") === "true") return;
        handler();
      }
    });
  }

  for (var i = 1; i <= 5; i++) {
    (function (index) {
      var carrot = byId("carrot-" + index);
      var option = byId("op-btn-" + index);
      [carrot, option].forEach(function (element) {
        if (!element) return;
        element.classList.add("option-choice");
        element.addEventListener("click", function () {
          attemptOption(index - 1);
        });
        activateOnKeyboard(element, function () {
          attemptOption(index - 1);
        });
      });
    })(i);
  }

  var soundButton = byId("sound-icon");
  soundButton.setAttribute("role", "button");
  soundButton.setAttribute("tabindex", "0");
  soundButton.setAttribute("aria-label", "શબ્દ સાંભળો");
  soundButton.addEventListener("click", speakWord);
  activateOnKeyboard(soundButton, speakWord);

  var answerButton = byId("check-btn");
  var nextButton = byId("next-btn");
  answerButton.setAttribute("role", "button");
  answerButton.setAttribute("tabindex", "0");
  nextButton.setAttribute("role", "button");
  nextButton.setAttribute("tabindex", "0");
  answerButton.addEventListener("click", toggleAnswer);
  nextButton.addEventListener("click", loadNextRound);
  activateOnKeyboard(answerButton, toggleAnswer);
  activateOnKeyboard(nextButton, loadNextRound);

  initializeRabbitAnimation();
  shuffleWords();
  updateOptions();
  fitAllText();
  if (document.fonts) document.fonts.ready.then(fitAllText);
})();

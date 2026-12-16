(function () {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const { TEXT, INSTRUMENTS, DISTRACT, INSIGHTS, PEOPLE } = window.CC_CONTENT;
  const asset = (name) => `./assets/svg/${name}`;
  const outer = $('#outer');
  const modalStage = $('#modal-stage');
  const playScreen = $('#screen-play');
  const feedbackBox = $('#feedbackBox');
  const feedbackTitle = $('#feedbackTitle');
  const feedbackText = $('#feedbackText');
  const toolsGrid = $('#toolsGrid');
  const choicesGrid = $('#choicesGrid');
  const sendingPill = $('#sendingPill');
  const optionalPill = $('#optionalPill');
  const bubbleZone = $('#bubbleZone');
  const speechBubble = $('#speechBubble');
  const speechText = $('#speechText');
  const stamp = $('#stamp');
  const helpButton = $('#help-btn');
  const insightButton = $('#insight-btn');
  const insightModal = $('#insightModal');

  const MIN_BUBBLE_WIDTH = 630;
  const BUBBLE_STAMP_RIGHT = 26;

  let queue = [];
  let index = 0;
  let currentScreen = 'home';
  let modalReturnFocus = null;
  let confettiAnimation = null;

  function fitStage() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    outer.style.width = `${1920 * scale}px`;
    outer.style.height = `${1080 * scale}px`;
    document.documentElement.style.setProperty('--s', scale);
  }

  function fitSpeechBubble() {
    const maxWidth = bubbleZone.clientWidth;
    const lineHeight = parseFloat(getComputedStyle(speechText).lineHeight);
    const maxTextHeight = lineHeight * 2;
    const fits = () => {
      if (speechText.offsetHeight > maxTextHeight) return false;
      if (speechText.offsetHeight <= lineHeight) return true;

      const textNode = speechText.firstChild;
      const words = [];
      const wordPattern = /\S+/g;
      let match;
      while ((match = wordPattern.exec(speechText.textContent))) {
        const range = document.createRange();
        range.setStart(textNode, match.index);
        range.setEnd(textNode, match.index + match[0].length);
        words.push(range.getBoundingClientRect());
      }

      return Math.round(words[words.length - 1].top) === Math.round(words[words.length - 2].top);
    };
    let low = MIN_BUBBLE_WIDTH;
    let high = maxWidth;

    speechBubble.style.width = `${low}px`;
    if (!fits()) {
      speechBubble.style.width = `${high}px`;
      if (fits()) {
        while (low < high) {
          const middle = Math.floor((low + high) / 2);
          speechBubble.style.width = `${middle}px`;
          if (fits()) {
            high = middle;
          } else {
            low = middle + 1;
          }
        }
        speechBubble.style.width = `${low}px`;
      }
    }

    stamp.style.left = `${speechBubble.offsetWidth - BUBBLE_STAMP_RIGHT}px`;
  }

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function setScreen(screen) {
    currentScreen = screen;
    $('#container').dataset.screen = screen;
    $('#screen-intro').hidden = screen !== 'home';
    playScreen.hidden = screen !== 'play';
    $('#screen-summary').hidden = screen !== 'end';
    helpButton.hidden = screen === 'home' || screen === 'end';
    insightButton.hidden = screen !== 'play';
  }

  function setFeedback(feedback) {
    if (!feedback) {
      feedbackBox.hidden = true;
      return;
    }
    feedbackBox.className = 'feedback-box';
    feedbackBox.classList.add(feedback.correct ? 'is-correct' : 'is-wrong');
    if (feedback.step === 2 && feedback.correct) feedbackBox.classList.add('is-step2');
    feedbackTitle.textContent = feedback.correct ? TEXT.correctTitle : TEXT.incorrectTitle;
    feedbackText.textContent = feedback.text;
    feedbackBox.hidden = false;
  }

  function getToolOptions(customer) {
    if (!customer.options) {
      customer.tool = customer.tool || customer.person.ways[Math.floor(Math.random() * customer.person.ways.length)];
      const distractors = shuffle(DISTRACT[customer.person.type]).slice(0, 3);
      customer.options = shuffle([customer.tool].concat(distractors));
    }
    return customer.options;
  }

  function renderTools(customer) {
    toolsGrid.hidden = customer.instrumentDone;
    toolsGrid.replaceChildren();
    getToolOptions(customer).forEach((name) => {
      const instrument = INSTRUMENTS[name];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tool-btn';
      button.dataset.tool = name;
      button.setAttribute('aria-label', instrument.label);

      const icon = document.createElement('img');
      icon.className = 'tool-ico';
      icon.src = asset(instrument.icon);
      icon.alt = '';

      const label = document.createElement('span');
      label.className = 'tool-label';
      label.textContent = instrument.label;
      button.append(icon, label);

      if (customer.lastWrongTool === name) button.classList.add('is-wrong');
      if (customer.instrumentDone && customer.tool === name) button.classList.add('is-correct');
      button.disabled = customer.instrumentDone;
      button.addEventListener('click', () => chooseInstrument(name));
      toolsGrid.appendChild(button);
    });
  }

  function renderSending(customer) {
    if (!customer.instrumentDone) {
      sendingPill.hidden = true;
      optionalPill.hidden = true;
      return;
    }

    const instrument = INSTRUMENTS[customer.tool];
    $('#sendingIcon').src = asset(instrument.icon);
    $('#sendingText').textContent = TEXT.sendingBy(instrument.article);
    sendingPill.hidden = false;

    const alternative = customer.person.ways.find((way) => way !== customer.tool);
    if (alternative) {
      const other = INSTRUMENTS[alternative];
      $('#optionalIcon').src = asset(other.icon);
      $('#optionalText').textContent = TEXT.couldAlsoUse(customer.person.name, other.label);
      optionalPill.hidden = false;
    } else {
      optionalPill.hidden = true;
    }
  }

  function renderChoices(customer) {
    choicesGrid.hidden = !customer.instrumentDone;
    choicesGrid.querySelectorAll('.choice-btn').forEach((button) => {
      const type = button.dataset.type;
      button.classList.remove('is-correct', 'is-wrong', 'is-dimmed');
      button.disabled = customer.solved;
      if (customer.solved) {
        button.classList.toggle('is-correct', type === customer.person.type);
        button.classList.toggle('is-dimmed', type !== customer.person.type);
      } else if (customer.lastWrongType === type) {
        button.classList.add('is-wrong');
      }
    });
  }

  function renderCustomer() {
    const customer = queue[index];
    const person = customer.person;
    $('#tokenBadge').textContent = TEXT.token(index + 1, queue.length);
    $('#customerAvatar').src = asset(person.avatar);
    $('#customerAvatar').alt = person.name;
    $('#customerName').textContent = person.name;
    speechText.textContent = `“${person.msg}”`;
    fitSpeechBubble();
    $('#stepLabel').textContent = customer.instrumentDone ? TEXT.step2Label : TEXT.step1Label;
    renderTools(customer);
    renderSending(customer);
    renderChoices(customer);

    stamp.hidden = !customer.solved;
    stamp.classList.remove('is-animate');
    if (customer.solved) {
      const label = person.type === 'personal' ? TEXT.stampPersonal : TEXT.stampMass;
      $('#stampText').textContent = label;
    }

    setFeedback(customer.feedback);
    const prevButton = $('#prevBtn');
    const nextButton = $('#nextBtn');
    prevButton.hidden = index === 0;
    prevButton.disabled = !customer.solved;
    nextButton.hidden = false;
    nextButton.disabled = !customer.solved;
    nextButton.textContent = index === queue.length - 1 ? TEXT.closeCounter : TEXT.nextCustomer;
  }

  function showFeedback(customer, correct, text, step) {
    customer.feedback = { correct, text, step };
    setFeedback(customer.feedback);
  }

  function chooseInstrument(name) {
    const customer = queue[index];
    if (customer.instrumentDone) return;

    const person = customer.person;
    if (name !== customer.tool) {
      customer.lastWrongTool = name;
      const instrument = INSTRUMENTS[name];
      const message = person.type === 'personal'
        ? TEXT.step1WrongPersonal(instrument.label, person.who)
        : TEXT.step1WrongMass(instrument.label, person.who);
      showFeedback(customer, false, message, 1);
      renderTools(customer);
      $('#speechBubble').classList.remove('is-nudge');
      void $('#speechBubble').offsetWidth;
      $('#speechBubble').classList.add('is-nudge');
      return;
    }

    customer.instrumentDone = true;
    customer.lastWrongTool = null;
    const instrument = INSTRUMENTS[name];
    showFeedback(customer, true, TEXT.step1Right(person.ref || person.name, instrument.article), 1);
    renderCustomer();
  }

  function chooseType(type) {
    const customer = queue[index];
    if (!customer.instrumentDone || customer.solved) return;

    if (type !== customer.person.type) {
      customer.lastWrongType = type;
      showFeedback(customer, false, TEXT.step2Wrong(INSTRUMENTS[customer.tool].article), 2);
      renderChoices(customer);
      return;
    }

    customer.solved = true;
    customer.lastWrongType = null;
    const message = type === 'personal'
      ? TEXT.step2RightPersonal(customer.person.who)
      : TEXT.step2RightMass(customer.person.who);
    showFeedback(customer, true, message, 2);
    renderCustomer();
    stamp.classList.add('is-animate');
    $('#live').textContent = `${customer.person.name}: ${TEXT.correctTitle} ${message}`;
  }

  function fillSummary(list, people) {
    list.replaceChildren();
    people.forEach((customer) => {
      const item = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = customer.person.name;
      item.append(name, document.createTextNode(` (${INSTRUMENTS[customer.tool].label}): ${customer.person.msg}`));
      list.appendChild(item);
    });
  }

  function playConfetti() {
    const container = $('#confetti');
    if (confettiAnimation) confettiAnimation.destroy();
    container.replaceChildren();
    if (window.lottie && window.LOTTIE_DATA) {
      confettiAnimation = window.lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: false,
        autoplay: true,
        animationData: window.LOTTIE_DATA.confetti
      });
    }
  }

  function finish() {
    fillSummary($('#summaryPersonal'), queue.filter((customer) => customer.person.type === 'personal'));
    fillSummary($('#summaryMass'), queue.filter((customer) => customer.person.type === 'mass'));
    setScreen('end');
    playConfetti();
    $('#summaryHeading').focus();
  }

  function start() {
    queue = shuffle(PEOPLE).map((person) => ({
      person,
      tool: null,
      options: null,
      instrumentDone: false,
      solved: false,
      lastWrongTool: null,
      lastWrongType: null,
      feedback: null
    }));
    index = 0;
    setScreen('play');
    renderCustomer();
  }

  function renderInsights() {
    const grid = $('#insightGrid');
    grid.replaceChildren();
    ['personal', 'mass'].forEach((type, i) => {
      const insight = INSIGHTS[type];
      if (i) {
        const divider = document.createElement('div');
        divider.className = 'insight-divider';
        divider.setAttribute('aria-hidden', 'true');
        grid.appendChild(divider);
      }

      const column = document.createElement('section');
      column.className = 'insight-col';
      const header = document.createElement('div');
      header.className = 'insight-head';
      const icon = document.createElement('img');
      icon.className = 'insight-head-ico';
      icon.src = asset(insight.icon);
      icon.alt = '';
      const title = document.createElement('div');
      title.className = 'insight-head-txt';
      const name = document.createElement('b');
      name.textContent = insight.title;
      const subtitle = document.createElement('small');
      subtitle.textContent = insight.subtitle;
      title.append(name, subtitle);
      header.append(icon, title);

      const description = document.createElement('p');
      description.className = 'insight-desc';
      description.textContent = insight.desc;
      const examplesLabel = document.createElement('p');
      examplesLabel.className = 'insight-ex-label';
      examplesLabel.textContent = 'Examples:';
      const chips = document.createElement('div');
      chips.className = 'insight-chips';
      insight.examples.forEach((example) => {
        const chip = document.createElement('span');
        chip.className = 'insight-chip';
        const chipIcon = document.createElement('img');
        chipIcon.src = asset(INSTRUMENTS[example].icon);
        chipIcon.alt = '';
        const chipText = document.createElement('span');
        chipText.textContent = example;
        chip.append(chipIcon, chipText);
        chips.appendChild(chip);
      });
      column.append(header, description, examplesLabel, chips);
      grid.appendChild(column);
    });
  }

  function openInsights() {
    modalReturnFocus = insightButton;
    insightModal.hidden = false;
    insightButton.setAttribute('aria-expanded', 'true');
    document.body.classList.add('has-modal');
    $('#insightCloseBtn').focus();
  }

  function closeInsights() {
    insightModal.hidden = true;
    insightButton.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('has-modal');
    if (modalReturnFocus) modalReturnFocus.focus();
  }

  $('#openBtn').addEventListener('click', start);
  $('#againBtn').addEventListener('click', () => {
    setScreen('home');
    $('#openBtn').focus();
  });
  $('#prevBtn').addEventListener('click', () => {
    if (index > 0) {
      index--;
      renderCustomer();
    }
  });
  $('#nextBtn').addEventListener('click', () => {
    if (index === queue.length - 1) {
      finish();
    } else {
      index++;
      renderCustomer();
    }
  });
  choicesGrid.addEventListener('click', (event) => {
    const button = event.target.closest('.choice-btn');
    if (button) chooseType(button.dataset.type);
  });
  insightButton.addEventListener('click', openInsights);
  $('#insightCloseBtn').addEventListener('click', closeInsights);
  $('#modal-layer').addEventListener('click', (event) => {
    if (event.target === $('#modal-layer')) closeInsights();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !insightModal.hidden) closeInsights();
  });
  window.addEventListener('resize', fitStage);

  renderInsights();
  fitStage();
  setScreen('home');
  window.CC = { stage: () => currentScreen };
}());

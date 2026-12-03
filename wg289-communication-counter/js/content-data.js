/* ==========================================================================
   wg289 Communication Counter: content (storyboard en_evs_04_wg289.docx).
   To change any on-screen text, customer, or instrument copy, edit this file.
   ========================================================================== */
window.CC_CONTENT = (function () {
  'use strict';

  const TEXT = {
    title: 'Communication Counter',
    introHeading: 'People are waiting with messages!',
    introLines: [
      'Read each person’s message.',
      'First, pick the instrument that can carry it.',
      'Then decide: is it personal or mass communication?'
    ],
    openCounter: 'Open the counter',
    token: (n, total) => `Token ${n} of ${total}`,
    step1Label: 'Step 1 of 2: Which instrument can carry this message?',
    step2Label: 'Step 2 of 2: Is this personal or mass communication?',
    sendingBy: (article) => `Sending by ${article}`,
    couldAlsoUse: (who, other) => `${who} could also use: ${other}`,
    incorrectTitle: 'Incorrect',
    correctTitle: 'Correct!',
    step1Right: (who, article) => `${who} can send this message by ${article}.`,
    step1WrongPersonal: (capArticle, recipient) =>
      `${capArticle} reaches many people at once. This message is only for ${recipient}.`,
    step1WrongMass: (capArticle, recipient) =>
      `${capArticle} reaches only one person or a few people. This message is for ${recipient}.`,
    step2Wrong: (article) =>
      `Think about ${article}. Does it reach one person, or many people at the same time?`,
    step2RightPersonal: (recipient) =>
      `This message is for ${recipient}. Personal communication is between one person and another, or a few people.`,
    step2RightMass: (recipient) =>
      `This message is for ${recipient}. Mass communication reaches many people at the same time.`,
    prevCustomer: 'Previous customer',
    nextCustomer: 'Next customer',
    closeCounter: 'Close the counter',
    insightsBtn: 'Insights',
    helpBtn: 'Help',
    summaryHeading: 'Counter closed for today',
    summarySub: 'You sorted every message. Here they are.',
    playAgain: 'Play again',
    personalTitle: 'Personal',
    massTitle: 'Mass',
    commSub: 'communication',
    stampPersonal: 'PERSONAL',
    stampMass: 'MASS'
  };

  const INSTRUMENTS = {
    'Phone call':    { label: 'Phone call',    article: 'a phone call',    icon: 'icon-phone-call.svg' },
    'Letter':        { label: 'Letter',        article: 'a letter',        icon: 'icon-letter.svg' },
    'Greeting card': { label: 'Greeting card', article: 'a greeting card', icon: 'icon-greeting-card.svg' },
    'Text message':  { label: 'Text message',  article: 'a text message',  icon: 'icon-text-message.svg' },
    'Email':         { label: 'Email',         article: 'an email',        icon: 'icon-email.svg' },
    'Radio':         { label: 'Radio',         article: 'the radio',       icon: 'icon-radio.svg' },
    'Television':    { label: 'Television',    article: 'television',      icon: 'icon-television.svg' },
    'Newspaper':     { label: 'Newspaper',     article: 'the newspaper',   icon: 'icon-newspaper.svg' },
    'Poster':        { label: 'Poster',        article: 'a poster',        icon: 'icon-poster.svg' }
  };

  /* Wrong instruments come only from the opposite communication type.
     Text message and Email are excluded as distractors. */
  const DISTRACT = {
    personal: ['Radio', 'Television', 'Newspaper', 'Poster'],
    mass: ['Letter', 'Greeting card', 'Phone call']
  };

  const INSIGHTS = {
    personal: {
      title: 'Personal',
      subtitle: 'communication',
      icon: 'icon-personal.svg',
      desc: 'A message between one person and another, or a few people you know.',
      examples: ['Letter', 'Phone call', 'Greeting card', 'Text message', 'Email']
    },
    mass: {
      title: 'Mass',
      subtitle: 'communication',
      icon: 'icon-mass.svg',
      desc: 'A message that reaches many people at the same time.',
      examples: ['Newspaper', 'Radio', 'Television', 'Poster']
    }
  };

  const PEOPLE = [
    {
      id: 'riya',
      name: 'Riya',
      type: 'personal',
      msg: 'I want to wish my best friend Aman a happy birthday.',
      who: 'one friend, Aman',
      ways: ['Phone call', 'Greeting card'],
      avatar: 'customer-riya.svg'
    },
    {
      id: 'dadaji',
      name: 'Dadaji',
      type: 'personal',
      msg: 'I want to tell my son in Pune that I reached home safely.',
      who: 'his son',
      ways: ['Phone call', 'Text message'],
      avatar: 'customer-dadaji.svg'
    },
    {
      id: 'meena',
      name: 'Meena',
      type: 'personal',
      msg: 'I want to say thank you to my class teacher.',
      who: 'her teacher',
      ways: ['Letter', 'Greeting card'],
      avatar: 'customer-meena.svg'
    },
    {
      id: 'mr-das',
      name: 'Mr Das',
      type: 'personal',
      msg: 'I need to tell the doctor that my son has a fever.',
      who: 'one doctor',
      ways: ['Phone call', 'Text message'],
      avatar: 'customer-mr-das.svg'
    },
    {
      id: 'sana',
      name: 'Sana',
      type: 'personal',
      msg: 'I want to send photos of my new puppy to my cousin.',
      who: 'her cousin',
      ways: ['Email', 'Text message'],
      avatar: 'customer-sana.svg'
    },
    {
      id: 'weather-officer',
      name: 'Weather officer',
      ref: 'The weather officer',
      type: 'mass',
      msg: 'Heavy rain is coming tomorrow. Everyone in the city should stay indoors.',
      who: 'everyone in the city',
      ways: ['Radio', 'Television'],
      avatar: 'customer-weather-officer.svg'
    },
    {
      id: 'health-worker',
      name: 'Health worker',
      ref: 'The health worker',
      type: 'mass',
      msg: 'Polio drops will be given to all small children this Sunday.',
      who: 'all families with small children',
      ways: ['Poster', 'Radio'],
      avatar: 'customer-health-worker.svg'
    },
    {
      id: 'circus-manager',
      name: 'Circus manager',
      ref: 'The circus manager',
      type: 'mass',
      msg: 'A circus is coming to our town next week. Everyone is welcome!',
      who: 'everyone in the town',
      ways: ['Poster', 'Newspaper'],
      avatar: 'customer-circus-manager.svg'
    },
    {
      id: 'sports-reporter',
      name: 'Sports reporter',
      ref: 'The sports reporter',
      type: 'mass',
      msg: 'India won the cricket match today!',
      who: 'cricket fans all over the country',
      ways: ['Newspaper', 'Television'],
      avatar: 'customer-sports-reporter.svg'
    },
    {
      id: 'traffic-police',
      name: 'Traffic police',
      ref: 'The traffic police',
      type: 'mass',
      msg: 'The main road will be closed on Friday. Please use another road.',
      who: 'everyone who uses that road',
      ways: ['Radio', 'Newspaper'],
      avatar: 'customer-traffic-police.svg'
    }
  ];

  return { TEXT, INSTRUMENTS, DISTRACT, INSIGHTS, PEOPLE };
}());

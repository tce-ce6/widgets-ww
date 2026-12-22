/* ==========================================================================
   Glucose Breakdown: Aerobic vs Anaerobic Respiration (wg267) — Content Data
   Verbatim text from en_bio_10_wg267.pptx and en_bio_10_wg267.svg.
   Plain JS global (no fetch) so file:// works cleanly.
   ========================================================================== */
window.WIDGET_DATA = {
  meta: {
    title: 'Glucose Breakdown: Aerobic vs Anaerobic Respiration',
    version: 'b4_wg267_261222_01'
  },

  ui: {
    itextStart: "Tap 'Break down glucose'",
    itextPyruvate: "Adjust the oxygen level and tap 'Break down pyruvate'",
    itextDone: "Move the oxygen slider to try another condition, or tap 'Restart'",
    btnGlucose: 'Break down glucose',
    btnPyruvate: 'Break down pyruvate',
    btnRestart: 'Restart',
    btnInsights: 'Insights',
    btnHelp: 'Help',
    cellNeutral: 'Cytoplasm of a cell',
    mitoActive: 'Mitochondrion',
    mitoUnused: 'Mitochondrion: not used without enough oxygen',
    sliderHeading: 'Oxygen in the cell'
  },

  conditions: [
    {
      id: 'absent',
      stopTitle: 'Absent',
      stopSub: 'in yeast',
      ariaName: 'Absence of oxygen',
      cellLabel: 'Cytoplasm of a yeast cell',
      cellRx: 110,
      stripes: false,
      o2Count: 0,
      energyPct: 0.18,
      thumbBg: '#b88cff',
      thumbBorder: '#5c34a6',
      prodTitle: '2 Ethanol + 2 Carbon dioxide + Energy',
      prodSub: ''
    },
    {
      id: 'low',
      stopTitle: 'Low',
      stopSub: 'in our muscle cells',
      ariaName: 'Lack of oxygen',
      cellLabel: 'Cytoplasm of a muscle cell',
      cellRx: 14,
      stripes: true,
      o2Count: 4,
      energyPct: 0.18,
      thumbBg: '#f10303',
      thumbBorder: '#8d0005',
      prodTitle: '2 Lactic acid + Energy',
      prodSub: '2 Lactic acid'
    },
    {
      id: 'present',
      stopTitle: 'Present',
      stopSub: 'in mitochondria',
      ariaName: 'Presence of oxygen',
      cellLabel: 'Cytoplasm of a cell with enough oxygen',
      cellRx: 30,
      stripes: false,
      o2Count: 17,
      energyPct: 1.0,
      thumbBg: '#30ff9f',
      thumbBorder: '#098a34',
      prodTitle: '6 Carbon dioxide + 6 Water + Energy',
      prodSub: ''
    }
  ],

  insights: [
    'Different organisms break down <b>glucose</b> in different ways. Some use <b>oxygen</b> to break it down completely. Others use pathways that <b>do not involve oxygen</b>.',
    'In all cases, the <b>first step</b> is the breakdown of glucose, a <b>six-carbon</b> molecule, into <b>pyruvate</b>, a <b>three-carbon</b> molecule. This takes place in the <b>cytoplasm</b>.',
    'In <b>yeast</b>, pyruvate is converted into <b>ethanol</b> and <b>carbon dioxide</b> during <b>fermentation</b>. This happens in the <b>absence of air (oxygen)</b>, so it is called <b>anaerobic respiration</b>.',
    'When <b>oxygen is present</b>, pyruvate is broken down in the <b>mitochondria</b>. Each three-carbon pyruvate gives <b>three molecules of carbon dioxide</b>, and the other product is <b>water</b>. This is called <b>aerobic respiration</b>.',
    '<b>Aerobic respiration</b> releases a <b>lot more energy</b> than anaerobic respiration.',
    'When there is a <b>lack of oxygen</b> in our <b>muscle cells</b>, pyruvate is converted into <b>lactic acid</b>, which is also a three-carbon molecule.',
    '<b>Build-up of lactic acid</b> in our muscles during sudden activity causes <b>cramps</b>.'
  ],

  tourSteps: [
    {
      target: '#main-btn',
      btnPreview: 'Break down glucose',
      text: 'Press <b>Break down glucose</b> to watch glucose split into two pyruvate molecules in the cytoplasm.'
    },
    {
      target: '#slider-panel',
      demo: 'slider',
      text: 'Move the oxygen slider to choose a condition.',
      extraWhenStart: ' The slider becomes active after glucose is broken down.'
    },
    {
      target: '#main-btn',
      btnPreview: 'Break down pyruvate',
      text: 'Press <b>Break down pyruvate</b> to see the end products and the energy released. The button works once for each condition.'
    },
    {
      target: '#reset-btn',
      text: 'Move the slider to try another condition, or press <b>Restart</b> to begin again. Restart picks a new condition at random.'
    },
    {
      target: '#atom-legend',
      text: 'Use this key to identify carbon, oxygen and hydrogen atoms in each molecule.'
    },
    {
      target: '#insights-btn',
      text: 'Press <b>Insights</b> for a summary of the topic. Press <b>Help</b> at any time to see this guide again.'
    }
  ]
};

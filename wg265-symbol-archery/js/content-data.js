/* ==========================================================================
   Symbol Archery (wg265) — Content Data
   All 30 NCERT elements, look-alike distractors, notes, insights, and UI text.
   Loaded as a plain script (no fetch) so file:// works cleanly.
   ========================================================================== */
window.WIDGET_DATA = {
  meta: {
    title: 'Symbol Archery',
    version: 'b4_wg265_261222_01'
  },

  ui: {
    prompt: 'Drag to aim the arrow. Let go to shoot.',
    counterLabel: 'Arrows left',
    missedFeedback: 'Missed! Aim at a balloon and shoot again.',
    doneHeading: 'All 30 done!',
    doneSubtextPrefix: 'Tap ',
    doneSubtextKey: 'Reset',
    doneSubtextSuffix: ' to play again.',
    helpLabel: 'Help',
    insightsLabel: 'Insights',
    resetLabel: 'Reset'
  },

  /* 30 NCERT elements: type '1' = first letter, '2' = two letters, 'L' = Latin name */
  elements: [
    { sym: 'H',  name: 'Hydrogen',   type: '1' },
    { sym: 'B',  name: 'Boron',      type: '1' },
    { sym: 'C',  name: 'Carbon',     type: '1' },
    { sym: 'N',  name: 'Nitrogen',   type: '1' },
    { sym: 'O',  name: 'Oxygen',     type: '1' },
    { sym: 'F',  name: 'Fluorine',   type: '1' },
    { sym: 'P',  name: 'Phosphorus', type: '1' },
    { sym: 'S',  name: 'Sulphur',    type: '1' },
    { sym: 'I',  name: 'Iodine',     type: '1' },

    { sym: 'He', name: 'Helium',     type: '2' },
    { sym: 'Li', name: 'Lithium',    type: '2' },
    { sym: 'Be', name: 'Beryllium',  type: '2' },
    { sym: 'Ne', name: 'Neon',       type: '2' },
    { sym: 'Mg', name: 'Magnesium',  type: '2' },
    { sym: 'Al', name: 'Aluminium',  type: '2' },
    { sym: 'Si', name: 'Silicon',    type: '2' },
    { sym: 'Cl', name: 'Chlorine',   type: '2' },
    { sym: 'Ar', name: 'Argon',      type: '2' },
    { sym: 'Ca', name: 'Calcium',    type: '2' },
    { sym: 'Mn', name: 'Manganese',  type: '2' },
    { sym: 'Zn', name: 'Zinc',       type: '2' },

    { sym: 'Na', name: 'Sodium',     type: 'L', latin: 'Natrium' },
    { sym: 'K',  name: 'Potassium',  type: 'L', latin: 'Kalium' },
    { sym: 'Fe', name: 'Iron',       type: 'L', latin: 'Ferrum' },
    { sym: 'Cu', name: 'Copper',     type: 'L', latin: 'Cuprum' },
    { sym: 'Ag', name: 'Silver',     type: 'L', latin: 'Argentum' },
    { sym: 'Sn', name: 'Tin',        type: 'L', latin: 'Stannum' },
    { sym: 'Au', name: 'Gold',       type: 'L', latin: 'Aurum' },
    { sym: 'Hg', name: 'Mercury',    type: 'L', latin: 'Hydrargyrum' },
    { sym: 'Pb', name: 'Lead',       type: 'L', latin: 'Plumbum' }
  ],

  /* Look-alike distractor elements (not among the 30 target symbols) */
  extras: {
    Hafnium:    'Hf',
    Holmium:    'Ho',
    Lanthanum:  'La',
    Barium:     'Ba',
    Bismuth:    'Bi',
    Bromine:    'Br',
    Cobalt:     'Co',
    Osmium:     'Os',
    Nickel:     'Ni',
    Francium:   'Fr',
    Molybdenum: 'Mo',
    Platinum:   'Pt',
    Arsenic:    'As',
    Krypton:    'Kr',
    Cadmium:    'Cd',
    Curium:     'Cm',
    Zirconium:  'Zr',
    Iridium:    'Ir',
    Indium:     'In',
    Gallium:    'Ga',
    Germanium:  'Ge',
    Titanium:   'Ti',
    Polonium:   'Po'
  },

  /* Smart distractors: flat array = pick 2; array of 2 arrays = pick 1 from each group */
  distractors: {
    H:  ['Mercury', 'Helium', 'Hafnium'],
    He: ['Hydrogen', 'Mercury', 'Holmium'],
    Li: ['Lead', 'Lanthanum'],
    Be: ['Barium', 'Bismuth', 'Bromine'],
    B:  ['Bromine', 'Barium', 'Beryllium', 'Bismuth'],
    C:  ['Calcium', 'Chlorine', 'Copper', 'Cobalt'],
    N:  ['Neon', 'Sodium', 'Nickel'],
    O:  ['Osmium', 'Nitrogen'],
    F:  ['Iron', 'Francium'],
    Ne: ['Nitrogen', 'Nickel', 'Sodium'],
    Na: [['Silicon', 'Sulphur'], ['Nitrogen', 'Neon', 'Nickel']],
    Mg: ['Manganese', 'Mercury', 'Molybdenum'],
    Al: ['Argon', 'Silver', 'Gold'],
    Si: ['Silver', 'Sulphur', 'Tin'],
    P:  ['Lead', 'Potassium', 'Platinum'],
    S:  ['Silicon', 'Sodium', 'Tin'],
    Cl: ['Calcium', 'Carbon', 'Copper'],
    Ar: ['Silver', 'Arsenic', 'Aluminium'],
    K:  [['Phosphorus', 'Platinum', 'Polonium'], ['Krypton']],
    Ca: ['Carbon', 'Cadmium', 'Copper', 'Chlorine'],
    Mn: ['Magnesium', 'Molybdenum', 'Mercury'],
    Fe: [['Iodine', 'Iridium', 'Indium'], ['Fluorine', 'Francium']],
    Cu: ['Calcium', 'Carbon', 'Curium', 'Cobalt'],
    Zn: ['Zirconium', 'Tin'],
    Ag: [['Silicon', 'Sulphur', 'Sodium'], ['Argon', 'Aluminium', 'Arsenic']],
    Sn: [['Titanium'], ['Sulphur', 'Silicon', 'Sodium']],
    I:  ['Iron', 'Iridium', 'Indium'],
    Au: [['Gallium', 'Germanium'], ['Argon', 'Aluminium', 'Arsenic']],
    Hg: [['Magnesium', 'Manganese', 'Molybdenum'], ['Hydrogen', 'Helium']],
    Pb: [['Lithium', 'Lanthanum'], ['Phosphorus', 'Platinum', 'Potassium']]
  },

  notes: {
    He: 'H alone is hydrogen.',
    Be: 'B alone is boron.',
    Ne: 'N alone is nitrogen.',
    Si: 'S alone is sulphur.',
    Cl: 'C alone is carbon.',
    Ca: 'C alone is carbon.',
    Mn: 'Mg is already used by magnesium, so the later letter n is chosen.'
  },

  insights: {
    title: 'How Element Symbols Are Formed',
    subtitle: 'Rules for the 30 NCERT elements in this activity',
    rules: [
      {
        kind: 'first',
        badge: '9 elements',
        heading: '1. Single capital letter',
        body: 'Uses just the first letter of the English name, written as a capital.',
        chips: [
          { sym: 'H', name: 'Hydrogen' },
          { sym: 'B', name: 'Boron' },
          { sym: 'C', name: 'Carbon' },
          { sym: 'N', name: 'Nitrogen' },
          { sym: 'O', name: 'Oxygen' },
          { sym: 'F', name: 'Fluorine' },
          { sym: 'P', name: 'Phosphorus' },
          { sym: 'S', name: 'Sulphur' },
          { sym: 'I', name: 'Iodine' }
        ]
      },
      {
        kind: 'two',
        badge: '12 elements',
        heading: '2. Two letters — first capital, second lowercase',
        body: 'Used when the first letter is already taken. Takes the second letter, or a later letter if the first two are also taken (e.g., Mg for Magnesium, Mn for Manganese).',
        chips: [
          { sym: 'He', name: 'Helium' },
          { sym: 'Li', name: 'Lithium' },
          { sym: 'Be', name: 'Beryllium' },
          { sym: 'Ne', name: 'Neon' },
          { sym: 'Mg', name: 'Magnesium' },
          { sym: 'Al', name: 'Aluminium' },
          { sym: 'Si', name: 'Silicon' },
          { sym: 'Cl', name: 'Chlorine' },
          { sym: 'Ar', name: 'Argon' },
          { sym: 'Ca', name: 'Calcium' },
          { sym: 'Mn', name: 'Manganese' },
          { sym: 'Zn', name: 'Zinc' }
        ]
      },
      {
        kind: 'latin',
        badge: '9 elements',
        heading: '3. From Latin names',
        body: 'Some familiar elements take their symbols from their traditional Latin names.',
        latinPairs: [
          { sym: 'Na', name: 'Sodium',    latin: 'Natrium' },
          { sym: 'K',  name: 'Potassium', latin: 'Kalium' },
          { sym: 'Fe', name: 'Iron',      latin: 'Ferrum' },
          { sym: 'Cu', name: 'Copper',    latin: 'Cuprum' },
          { sym: 'Ag', name: 'Silver',    latin: 'Argentum' },
          { sym: 'Sn', name: 'Tin',       latin: 'Stannum' },
          { sym: 'Au', name: 'Gold',      latin: 'Aurum' },
          { sym: 'Hg', name: 'Mercury',   latin: 'Hydrargyrum' },
          { sym: 'Pb', name: 'Lead',      latin: 'Plumbum' }
        ]
      }
    ]
  },

  tourSteps: [
    {
      target: '#sym-badge',
      title: 'Read the element symbol',
      text: 'Look at the symbol on the arrow and work out which element it stands for.'
    },
    {
      target: '#balloons-layer',
      title: 'Pick the matching balloon',
      text: 'One of the three balloons holds the matching element name. The other two are look-alikes.'
    },
    {
      target: '#bow-group',
      title: 'Drag to aim, let go to shoot',
      text: 'Drag anywhere on screen to aim the arrow, then let go to shoot. You can also tap a balloon directly or use the <b>Left/Right</b> arrow keys and <b>Space</b>.',
      demo: 'aim'
    },
    {
      target: '#insights-btn',
      title: 'Review symbol rules',
      text: 'Tap <b>Insights</b> anytime to see the three naming rules and all 9 Latin-name elements.'
    },
    {
      target: '#reset-btn',
      title: 'Start a fresh round',
      text: 'Tap <b>Reset</b> to shuffle all 30 elements and play again from the start.'
    }
  ]
};

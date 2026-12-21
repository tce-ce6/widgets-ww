/* All text and data for The Long Profile Expedition. The wording is locked by the guideline. */
window.WIDGET_DATA = {
  phaseTags: {
    descent: ['Phase 1', 'The Descent'],
    build: ['Phase 2', 'Build the Basin'],
    cases: ['Phase 3', 'Field Cases'],
    gate: ['Phase 3', 'The Rule']
  },

  itext: {
    descent: ['Read the clue', 'tap the right name', 'then tap Continue.'],
    build: ['Tap a tile, then tap the course where it belongs.'],
    cases: ['Read each question and tap the best answer.'],
    gate: ['Read each question and tap the best answer.']
  },

  // pin: the spot on the map (1920x1080), chip: label box [left, top, width], from the XD
  // zones: courses that accept the landform in phase 2, react: the refusal line for the others
  stops: [
    {
      id: 'source', name: 'Source', pin: [167, 141], chip: [103, 57, 129],
      clue: 'The journey begins here: the highest, thinnest trickle of water on the mountain.',
      opts: ['Source', 'Delta', 'Rapids'],
      hint: 'Think about where a river is born, not where it ends.',
      learn: 'Every river starts as a trickle at its highest point.',
      def: 'The source is the point where a river begins, usually the highest point of its course.'
    },
    {
      id: 'rapids', name: 'Rapids', pin: [298, 262], chip: [234, 178, 129],
      clue: 'The water turns white and broken as it tumbles over hard, uneven rock steps.',
      opts: ['Waterfall', 'Rapids', 'Meander'],
      hint: 'Broken white water, yes, but there is no single vertical plunge here.',
      learn: 'Rapids form where fast water breaks over resistant rock.',
      def: 'Rapids are a stretch of fast, broken water where the river flows over hard, uneven rock.'
    },
    {
      id: 'waterfall', name: 'Waterfall', pin: [519, 359], chip: [447, 275, 145],
      clue: 'The whole river plunges over one sudden vertical drop.',
      opts: ['Rapids', 'Gorge', 'Waterfall'],
      hint: 'This is not just broken water. The river leaves the ground entirely.',
      learn: 'A waterfall forms where hard rock sits over soft rock, and the drop keeps cutting back.',
      def: 'A waterfall is a point where a river plunges vertically over a step of hard rock.',
      zones: ['upper'],
      react: {
        middle: 'No hard rock step to plunge over here.',
        lower: 'It sank into soft mud. A waterfall needs a hard rock ledge and a drop worth taking.'
      }
    },
    {
      id: 'gorge', name: 'Gorge', pin: [611, 468], chip: [559, 384, 105],
      clue: 'Steep rock walls squeeze the river into a narrow slot, left behind as the waterfall cut its way backwards.',
      opts: ['Gorge', 'Floodplain', 'Levées'],
      hint: 'Look at the walls. This is the opposite of a wide flat valley.',
      learn: 'As a waterfall retreats upstream, it leaves a steep-sided gorge behind it.',
      def: 'A gorge is a deep, narrow valley with steep rocky sides, left behind by a retreating waterfall.',
      zones: ['upper'],
      react: {
        middle: 'Nothing here cuts down hard enough to slice a slot this deep.',
        lower: 'Soft, flat sediment cannot hold vertical rock walls.'
      }
    },
    {
      id: 'meander', name: 'Meander', pin: [868, 514], chip: [796, 430, 145],
      clue: 'The land flattens, the river slows, and it begins to swing from side to side in wide loops.',
      opts: ['Meander', 'Ox-bow lake', 'Rapids'],
      hint: 'The loop is still open. The river still flows around it.',
      learn: 'On gentler ground the river stops cutting down and starts swinging sideways.',
      def: 'A meander is a wide loop or bend in a river flowing over gentle ground.',
      zones: ['middle', 'lower'],
      react: { upper: 'Straightened in seconds. Steep water cuts downwards, it does not swing sideways.' }
    },
    {
      id: 'oxbow', name: 'Ox-bow lake', pin: [1121, 443], chip: [1030, 359, 183],
      clue: 'One loop tightened so far that the river cut straight across its neck and sealed the loop off.',
      opts: ['Delta', 'Ox-bow lake', 'Meander'],
      hint: 'This water is no longer part of the river at all.',
      learn: 'An ox-bow lake is a meander the river abandoned.',
      def: 'An ox-bow lake is a horseshoe-shaped lake formed when a river cuts off one of its meanders.',
      zones: ['middle', 'lower'],
      react: { upper: 'Torn apart. Water this fast never loops slowly enough to seal off a lake.' }
    },
    {
      id: 'floodplain', name: 'Floodplain', pin: [1253, 541], chip: [1162, 457, 183],
      clue: 'A wide, flat carpet of fine silt spreads either side of the channel, built up layer by layer by floods.',
      opts: ['Floodplain', 'Gorge', 'Delta'],
      hint: 'Think flat and wide, not steep and narrow.',
      learn: 'Each flood leaves a fresh layer of silt, building flat, fertile land.',
      def: 'A floodplain is the wide, flat land beside a river, built from silt left behind by floods.'
    },
    {
      id: 'levees', name: 'Levées', pin: [1421, 573], chip: [1357, 489, 129],
      clue: 'Raised banks of sediment stand guard along both sides of the channel, dropped there by floods as they slowed.',
      opts: ['Levées', 'Floodplain', 'Source'],
      hint: 'These are narrow ridges hugging the channel, not the wide flat land around it.',
      learn: 'Floodwater slows the instant it leaves the channel, so the coarsest load drops right at the banks.',
      def: 'Levées are natural raised banks of sediment along the sides of a river channel, built by floods.'
    },
    {
      id: 'delta', name: 'Delta', pin: [1579, 632], chip: [1532, 548, 95],
      clue: 'The river finally meets the sea, slows almost to a stop, and splits into fingers through its own dropped load.',
      opts: ['Estuary', 'Source', 'Delta'],
      hint: 'The river is ending here, not beginning.',
      learn: 'When the sea stops the river, everything still carried comes down at once.',
      def: 'A delta is a fan-shaped area of deposited sediment where a river meets the sea and splits into channels.',
      zones: ['lower'],
      react: {
        upper: 'The current sweeps the sediment straight on. A delta needs the sea to stop the river.',
        middle: 'Still too much push in the water. A delta needs the sea to stop the river.'
      }
    }
  ],

  buildTiles: ['waterfall', 'gorge', 'meander', 'oxbow', 'delta'],

  cases: [
    {
      q: 'A farmer wants the most fertile land in the valley for growing rice. Where should she farm?',
      right: 'On the floodplain, where every flood leaves fresh silt',
      wrong: ['Inside the gorge, where the soil is sheltered from wind', 'On the levées, where the land stands highest'],
      expl: 'Each flood spreads a new layer of fine silt across the floodplain. That is exactly what keeps it fertile.'
    },
    {
      q: 'A village floods every monsoon. Engineers decide to strengthen the river\'s own natural defences. What are they building on?',
      right: 'The levées: raised banks the floods themselves deposited',
      wrong: ['The delta: it soaks up the extra floodwater', 'The meanders: their loops slow the water down'],
      expl: 'Floodwater drops its coarsest load the moment it leaves the channel, building natural raised banks. Engineers raise these levées further.'
    },
    {
      q: 'Trekking across flat land, you find a horseshoe-shaped lake with no river anywhere in sight. What does this tell you about the past?',
      right: 'A river once looped here, then cut through and shifted away',
      wrong: ['An earthquake split the ground open and rain filled it', 'People dug the lake for irrigation long ago'],
      expl: 'A horseshoe lake is an abandoned meander. The river that made it sealed the loop off and has since moved its course.'
    },
    {
      q: 'A large dam is built in the upper course and traps almost all the river\'s sediment. What happens to the delta over the next fifty years?',
      right: 'It stops growing, because no new material arrives to build it',
      wrong: ['It grows faster, because the water flows cleaner', 'Nothing changes: deltas are made of solid rock'],
      expl: 'A delta is built from the load the river delivers. Cut off the supply upstream and the building stops.'
    }
  ],

  gate: {
    title: 'Rule Gate · The Final Question',
    q: 'As the river flows from highland to lowland, it stops cutting downwards and starts...',
    opts: [
      '...flowing backwards towards its source.',
      '...dropping the material it has been carrying.',
      '...getting tired and drying up.',
      '...cutting downwards even faster.'
    ],
    right: 1,
    fb: [
      'Rivers only flow one way: downhill.',
      'Correct. Cutting high up, dropping low down. That one rule built every landform on this map.',
      'Rivers do not tire. They slow down, and slow water must drop its load.',
      'Look at your own map: the gorge is up in the highland, the flat silt is all down here.'
    ]
  },

  badges: [['spotter', 'River Spotter'], ['builder', 'Basin Builder'], ['master', 'Profile Master']],

  // centre line of the river on the 1920x1080 map (the boat follows it)
  river: [
    [191, 180], [208, 212], [250, 246], [300, 276], [345, 300], [400, 320], [450, 337], [500, 349], [527, 366],
    [531, 400], [533, 437], [562, 448], [600, 470], [630, 500], [670, 515], [720, 521], [770, 541], [825, 556],
    [860, 537], [885, 512], [918, 505], [950, 513], [975, 546], [1025, 563], [1065, 546], [1105, 525], [1145, 535],
    [1200, 556], [1300, 576], [1400, 592], [1470, 604], [1516, 622]
  ]
};

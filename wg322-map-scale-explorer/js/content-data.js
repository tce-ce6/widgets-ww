/* Data for wg322 — Map Scale Explorer */
window.WG322_DATA = {
  ORDER: ['statement', 'graphical', 'rf'],
  SCALES: {
    statement: { name: 'Statement scale', short: 'Statement', color: '#EB551E' },
    graphical: { name: 'Graphical scale', short: 'Graphical', color: '#005494' },
    rf:        { name: 'Representative Fraction (RF)', short: 'RF', color: '#930070' }
  },
  POOL: {
    statement: [2, 5, 10, 20, 50, 100, 500],
    graphical: [1, 2, 5, 10, 50, 100, 500],
    rf:        [500, 1000, 5000, 10000, 50000, 100000]
  },
  START_IDX: { statement: 2, graphical: 2, rf: 2 },
  GK: [2, 3, 4, 5, 6],
  GJ: {
    statement: [3, 4, 5, 6, 8],
    graphical: [3, 4, 5, 6, 8],
    rf:        [3, 4, 5, 6]
  },
  LEVEL_COLORS: {
    Easy:      '#058F3C',
    Average:   '#C97F00',
    Difficult: '#EB551E'
  },
  CASES: [
    {
      id: 'trail',
      lvl: 'Easy',
      name: 'Measure the trail',
      figKey: 'trail',
      maxW: 16,
      minH: 10,
      story: 'A trail leads from the park gate (A) to a waterfall (B). The bar at the bottom of the map shows the scale. What is the straight-line distance from the gate to the waterfall?',
      opts: [
        { h: '7.5 km',  hint: 'That is the length in centimetres on the map, not the distance on the ground. What does each block of the bar stand for?' },
        { h: '15 km' },
        { h: '22.5 km', hint: 'Compare the A to B line with the bar. How many blocks of the bar fit along it?' },
        { h: '30 km',   hint: 'Compare the A to B line with the bar. How many blocks of the bar fit along it?' }
      ],
      ok: 1,
      why: 'A to B measures 7.5 cm. Each 1 cm of the bar stands for 2 km, so the distance is 7.5 × 2 = 15 km.'
    },
    {
      id: 'mistake',
      lvl: 'Easy',
      name: 'Spot the mistake',
      figKey: 'mistake',
      maxW: 14,
      minH: 8,
      longOpts: true,
      story: 'The map says: Scale 1 cm = 5 km. Meera measures the distance from Town P to Town Q and gets 8 cm. She writes 8 × 5 = 40 km. Her teacher says it is wrong. What went wrong?',
      opts: [
        { h: 'She should have divided 8 by 5.', hint: 'The ground is much bigger than the map, so dividing would give a smaller number. Think again.' },
        { h: 'Her sum 8 × 5 is not 40.', hint: '8 × 5 is 40, so the sum is fine. The mistake must come earlier. Try the ruler.' },
        { h: 'The towns are not 8 cm apart on this map.' },
        { h: 'A scale cannot be used to find distances.', hint: 'Finding real distances is exactly what a scale is for. Look at what Meera measured.' }
      ],
      ok: 2,
      why: 'P and Q are 6 cm apart, not 8 cm. So the distance is 6 × 5 = 30 km. Meera may have started reading the ruler from 2 cm instead of 0.'
    },
    {
      id: 'missing',
      lvl: 'Average',
      name: 'Missing scale',
      figKey: 'missing',
      maxW: 16,
      minH: 10,
      story: 'This town map has no scale printed. But the school and the hospital are 3 km apart. How far is the hospital from the market, in a straight line?',
      opts: [
        { h: '2 km',  hint: 'Compare the hospital–market distance with the school–hospital distance on the map. Can the answer be less than 3 km?' },
        { h: '24 km', hint: 'The 3 km is for the whole school-to-hospital distance, not for 1 cm.' },
        { h: '4 km' },
        { h: '8 km',  hint: 'That is the distance in centimetres on the map. What does each centimetre stand for?' }
      ],
      ok: 2,
      why: 'School to hospital is 6 cm for 3 km, so 1 cm = 500 m. Hospital to market is 8 cm, so 8 × 500 m = 4 km.'
    },
    {
      id: 'plan',
      lvl: 'Average',
      name: 'Furnish the plan',
      figKey: 'plan',
      maxW: 16,
      minH: 10,
      story: 'A plan of a living room (6 m long, 4 m wide) is drawn at the scale 1 cm = 50 cm. A sofa 2 m long must be shown on the plan. How long should it be drawn?',
      opts: [
        { h: '4 cm' },
        { h: '2 cm',   hint: 'That would mean 1 cm stands for 1 m. What does 1 cm stand for on this plan? Check with the room.' },
        { h: '40 cm',  hint: 'That is longer than the whole room on the plan. Check your units.' },
        { h: '100 cm', hint: 'A drawing is smaller than the real thing. Is your answer bigger than the sofa itself?' }
      ],
      ok: 0,
      why: 'On the plan, 1 cm stands for 50 cm in the room. The sofa is 2 m = 200 cm, and 200 ÷ 50 = 4 cm. Check: the 6 m wall is 600 cm, and 600 ÷ 50 = 12 cm.'
    },
    {
      id: 'footpath',
      lvl: 'Average',
      name: 'Road or footpath',
      figKey: 'footpath',
      maxW: 16,
      minH: 10,
      story: 'Asha lives at A and the market is at B. The road goes from A to C and then to B. A straight footpath, shown by the dashed line, joins A and B directly. The scale is 1 cm = 500 m. How much shorter is the footpath than the road?',
      opts: [
        { h: '2 km' },
        { h: '5 km',  hint: 'That is the length of the footpath only. How much shorter is it than the road?' },
        { h: '7 km',  hint: 'That is the length of the road only. How much shorter is the footpath?' },
        { h: '12 km', hint: 'Shorter means the difference, not the total. Do you need to add or to subtract?' }
      ],
      ok: 0,
      why: 'The road A to C to B is 6 cm + 8 cm = 14 cm, which is 14 × 500 m = 7 km. The footpath A to B is 10 cm, which is 5 km. So the footpath is 7 − 5 = 2 km shorter.'
    },
    {
      id: 'photo',
      lvl: 'Difficult',
      name: 'Photocopy trap',
      figKey: 'photo',
      maxW: 15,
      minH: 15,
      sumW: 26,
      rowH: 9,
      figs: 2,
      caps: 2,
      story: 'A map is printed with two scales: the words “1 cm = 10 km” and a bar. The school photocopies it at 150% (one and a half times bigger) for the notice board. Which printed scale still gives the correct distance from A to B on the copy?',
      opts: [
        { h: 'Both of them',            hint: 'Measure A to B on the copy and use 1 cm = 10 km. Is it the same distance as on the original?' },
        { h: 'Only the Statement scale', hint: 'Measure A to B on both maps. Does the words rule give the same distance on each?' },
        { h: 'Only the Graphical scale' }
      ],
      ok: 2,
      why: 'On the original, A to B is 4 cm = 40 km. On the copy it is 6 cm, so “1 cm = 10 km” would say 60 km, which is wrong. The bar was enlarged with the map, so it still gives 40 km.'
    },
    {
      id: 'fit',
      lvl: 'Difficult',
      name: 'Fit it on the sheet',
      figKey: 'fit',
      maxW: 16,
      minH: 10,
      story: 'Camp A and Camp B are 36 km apart in a straight line. The club has one sheet of paper, 16 cm wide and 10 cm tall, and will place the camps along the 16 cm side. They want the largest, most detailed map that still shows both camps. Which scale should they choose?',
      opts: [
        { h: '1 cm = 2 km',  hint: 'Work out how long 36 km would be on the sheet at this scale. Does it fit?' },
        { h: '1 cm = 3 km' },
        { barOpt: { blocks: 2, rate: 4000, bp: 44, accent: '#058F3C' }, label: 'Bar scale: 0, 4, 8 km', hint: 'This one fits, but is there a scale that fits and shows more detail?' },
        { h: '1 cm = 40 km', hint: 'Work out how long the line would be. Is this the most detailed map that fits?' }
      ],
      ok: 1,
      why: 'At 1 cm = 3 km, 36 km is 36 ÷ 3 = 12 cm, which fits in 16 cm. 1 cm = 2 km needs 18 cm, which is too long. 1 cm = 4 km gives 9 cm, which fits but is less detailed. 1 cm = 40 km gives under 1 cm.'
    },
    {
      id: 'tworoads',
      lvl: 'Difficult',
      name: 'Two maps, one road',
      figKey: 'tworoads',
      maxW: 9,
      minH: 12,
      sumW: 19,
      rowH: 6,
      figs: 2,
      caps: 0,
      story: 'Maps X and Y are the same size and show the same straight road from A to B. Map X has the scale 1 cm = 2 km. Map Y has no scale printed. What is the scale of Map Y?',
      opts: [
        { h: '1 cm = 1 km',  hint: 'Measure the road on both maps. How many times shorter is it on Map Y?' },
        { h: '1 cm = 2 km',  hint: 'That is the scale of Map X. Measure the road on both maps and compare.' },
        { h: '1 cm = 6 km' },
        { h: '1 cm = 12 km', hint: 'That is the length of the whole road. How many km does 1 cm stand for on Map Y?' }
      ],
      ok: 2,
      why: 'On Map X the road is 6 cm, so it is 6 × 2 = 12 km long. On Map Y the same road is 2 cm, so 1 cm stands for 12 ÷ 2 = 6 km.'
    }
  ]
};

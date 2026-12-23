/* All the text of Skin Colour: A Polygenic Trait (wg309). Change it here, not in script.js.
   Text in {…} is filled in by the widget. The help tour has its own text in how-to-play.js. */
window.WIDGET_DATA = {
  tabs: { build: 'Build a Genotype', cross: 'The Polygenic Cross' },
  anyTime: 'You can switch screens at any time.',
  restart: 'Restart',

  // From the lightest to the darkest: the number of capital letters is the place in this list.
  shades: [
    { name: 'lightest', colour: '#f2ddc7', genotypes: ['aabbcc'] },
    { name: 'very light', colour: '#e3c2a1', genotypes: ['Aabbcc', 'aaBbcc', 'aabbCc'] },
    { name: 'light', colour: '#cfa27b', genotypes: ['AAbbcc', 'AaBbcc', 'AabbCc', 'aaBBcc', 'aaBbCc', 'aabbCC'] },
    { name: 'intermediate', colour: '#b48159', genotypes: ['AABbcc', 'AAbbCc', 'AaBBcc', 'AaBbCc', 'AabbCC', 'aaBBCc', 'aaBbCC'] },
    { name: 'dark', colour: '#92613e', genotypes: ['AABBcc', 'AABbCc', 'AAbbCC', 'AaBBCc', 'AaBbCC', 'aaBBCC'] },
    { name: 'very dark', colour: '#6e452b', genotypes: ['AABBCc', 'AABbCC', 'AaBBCC'] },
    { name: 'darkest', colour: '#4b2e1c', genotypes: ['AABBCC'] }
  ],
  noShade: '#c9ced4',

  build: {
    steps: {
      start: 'Drag an allele into an empty place to build a genotype.',
      fill: 'Fill all six places.',
      see: 'Press <b>“See shade”</b>.',
      more: 'Drag a new allele onto a filled place to make a new genotype. Then press <b>“See shade”</b>.',
      all: 'All 27 genotypes found. Go to The Polygenic Cross.'
    },
    gene: 'Gene {gene}', see: 'See shade',
    picked: 'Now tap a gene {gene} place.',
    wrongGene: '{allele} belongs in a gene {gene} place.',
    pickFirst: 'Drag an allele here, or tap an allele first.',
    title: 'Genotypes and their shades', hint: 'Try to fill all the 27 boxes with the respective genotypes.',
    lightest: 'Lightest', darkest: 'Darkest', showAll: 'Show all', showMine: 'Show only mine',
    wellDone: '<b>Well done!</b> You found all 27 genotypes. They give only 7 shades.', go: 'Go to The Polygenic Cross',
    // only read out by a screen reader
    allele: 'Allele {allele}', place: 'Gene {gene}, place {n}: {allele}', empty: 'empty', notFound: 'Not found yet', hand: 'Hand, {shade} shade', greyHand: 'Hand, no colour yet'
  },

  cross: {
    steps: {
      parent1: 'Choose Parent 1’s genotype.',
      parent2: 'Choose Parent 2’s genotype.',
      make: 'Press <b>“Make the cross”</b>.',
      made: 'Change one or both parents’ genotypes and make a new cross.'
    },
    parent: 'Parent {n}', make: 'Make the cross', gametesOf: 'Gametes of Parent {n}',
    children: ['All possible children', 'Tap a box to see that child’s skin shade.'],
    child: '<b>{genotype}</b><br>Gametes {one} + {two}',
    ratio: ['Ratio of each shade', 'Tap a bar to highlight its boxes in the checkerboard.'],
    bar: '{shade}: {n}',   // only read out by a screen reader
    crosses: ['Crosses you have made', 'Tap a row to see that cross again.'],
    columns: ['Parents', 'Ratio of shades'], again: 'Same parental set again'
  },

  insight: {
    title: 'Insight', close: 'Close',
    facts: [
      '<b>Polygenic traits</b> are controlled by <b>three or more genes</b>. Human <b>skin colour</b> and <b>height</b> are examples.',
      'Genes <b>A, B and C</b> control skin colour.',
      'Each <b>dominant allele</b> (A, B or C) adds the same amount of pigment. Each <b>recessive allele</b> (a, b or c) adds none.',
      'The effect is <b>additive</b>. The shade depends on the <b>total number of dominant alleles</b>.',
      '<b>Which gene</b> carries a dominant allele <b>does not matter</b>. AAbbcc and aaBBcc give the same shade.',
      'The <b>27 possible genotypes</b> give only <b>seven shades</b>, from aabbcc (<b>lightest</b>) to AABBCC (<b>darkest</b>).',
      'Parents with an <b>intermediate shade</b> (AaBbCc) can have children of <b>any shade</b>, from the lightest to the darkest.',
      'For AaBbCc × AaBbCc, the <b>64 boxes</b> of the checkerboard fall into seven shades in the ratio <b>1 : 6 : 15 : 20 : 15 : 6 : 1</b>.',
      'The ratio gives the <b>chance</b> for each child. It is <b>always the same for the same parents</b>, but a real family with only a few children may not match it exactly.',
      'The <b>environment</b>, such as exposure to sunlight, also affects polygenic traits.'
    ]
  }
};

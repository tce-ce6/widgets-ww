/* ==========================================================================
   wg272 Near or Far?: content (storyboard en_en_02_wg272.docx).
   To change any on-screen text or sentence, edit this file only.

   SENTENCES (Data Table 2)
     t     : the sentence. [word] marks the missing word (this / these /
             that / those), written as it is used in the middle of a line;
             it is capitalised automatically when it starts the sentence.
     pic   : object picture in assets/svg (drawn over the shared park scene)
     scene : 'near' (child crouching beside the object) or 'far' (child pointing)
     fb    : feedback shown when the sentence is complete
   ========================================================================== */
window.NF_CONTENT = (function () {
  const TEXT = {
    title: 'Near or Far?',
    itextLearn: 'Learn when to use this, that, these and those, then make sentences with them.',
    itextPractise: 'Click the words in the right order to make a sentence.',
    counter: (n, total) => `Question ${n} of ${total}`,
    wrongWord: 'Not that word yet. Which word comes next?',
    needDem: 'Here you need this, that, these or those.',
    demTooEarly: 'Not yet. Which word comes next?',
    wrongDem: 'Look again. Is it near or far? Is there one or many?',
    next: 'Next',
    finish: 'Finish',
    endHead: 'Well done!',
    endText: (total) => `You made all ${total} sentences.`,
    playAgain: 'Play again'
  };

  /* The four words, always in this order. near = purple, far = blue. */
  const DEMS = [
    { w: 'this', side: 'near' },
    { w: 'these', side: 'near' },
    { w: 'that', side: 'far' },
    { w: 'those', side: 'far' }
  ];

  /* Data Table 1. obj: picture of the object, placed on the scene in % of
     the picture frame (from the XD Learn artboard). */
  const LEARN = [
    { w: 'this', side: 'near', tag: 'one thing near', s: 'This is my school bag.', scene: 'near',
      obj: { src: 'learn-school-bag.svg', alt: 'One school bag beside the child', x: 47.17, y: 41.2, w: 31.19 } },
    { w: 'these', side: 'near', tag: 'many things near', s: 'These are my crayons.', scene: 'near',
      obj: { src: 'learn-crayons.svg', alt: 'Four crayons beside the child', x: 48.46, y: 54.0, w: 27.74 } },
    { w: 'that', side: 'far', tag: 'one thing far', s: 'That is a kite.', scene: 'far',
      obj: { src: 'learn-kite.svg', alt: 'One kite far away in the sky', x: 75.97, y: 3.91, w: 13.53 } },
    { w: 'those', side: 'far', tag: 'many things far', s: 'Those are birds.', scene: 'far',
      obj: { src: 'learn-birds.svg', alt: 'Birds far away in the sky', x: 70.37, y: 3.91, w: 20.31 } }
  ];

  /* Data Table 2: 1-5 short, word first; 6-10 longer, word first; 11-20 word in the middle. */
  const SENTENCES = [
    { t: '[this] is my pencil.', pic: 'pic-pencil', scene: 'near', alt: 'One pencil, near the child', fb: 'Yes! There is one pencil, and it is near.' },
    { t: '[this] is my teddy bear.', pic: 'pic-teddy-bear', scene: 'near', alt: 'One teddy bear, near the child', fb: 'Yes! There is one teddy bear, and it is near.' },
    { t: '[these] are my books.', pic: 'pic-books', scene: 'near', alt: 'Three books, near the child', fb: 'Yes! There are many books, and they are near.' },
    { t: '[that] is a bus.', pic: 'pic-bus', scene: 'far', alt: 'One bus on the road, far away', fb: 'Yes! There is one bus, and it is far away.' },
    { t: '[those] are goats.', pic: 'pic-goats', scene: 'far', alt: 'Three goats by the hills, far away', fb: 'Yes! There are many goats, and they are far away.' },
    { t: '[these] shoes are new.', pic: 'pic-shoes', scene: 'near', alt: 'A pair of new shoes, near the child', fb: 'Yes! There are two shoes, and they are near.' },
    { t: '[these] toy cars are red.', pic: 'pic-toy-cars', scene: 'near', alt: 'Three red toy cars, near the child', fb: 'Yes! There are many toy cars, and they are near.' },
    { t: '[that] tree is very tall.', pic: 'pic-tree', scene: 'far', alt: 'One tall tree by the hills, far away', fb: 'Yes! There is one tree, and it is far away.' },
    { t: '[that] kite is flying high.', pic: 'pic-kite', scene: 'far', alt: 'One kite high in the sky, far away', fb: 'Yes! There is one kite, and it is far away.' },
    { t: '[those] balloons are flying away.', pic: 'pic-balloons', scene: 'far', alt: 'Three balloons in the sky, far away', fb: 'Yes! There are many balloons, and they are far away.' },
    { t: 'I like [this] apple.', pic: 'pic-apple', scene: 'near', alt: 'One red apple, near the child', fb: 'Yes! There is one apple, and it is near.' },
    { t: 'Can I have [this] banana?', pic: 'pic-banana', scene: 'near', alt: 'One banana, near the child', fb: 'Yes! There is one banana, and it is near.' },
    { t: 'Smell [this] flower.', pic: 'pic-flower', scene: 'near', alt: 'One pink flower, near the child', fb: 'Yes! There is one flower, and it is near.' },
    { t: 'I love [these] mangoes.', pic: 'pic-mangoes', scene: 'near', alt: 'Three mangoes, near the child', fb: 'Yes! There are many mangoes, and they are near.' },
    { t: 'Look at [these] shells.', pic: 'pic-shells', scene: 'near', alt: 'Three shells, near the child', fb: 'Yes! There are many shells, and they are near.' },
    { t: 'Look at [that] cow.', pic: 'pic-cow', scene: 'far', alt: 'One cow by the hills, far away', fb: 'Yes! There is one cow, and it is far away.' },
    { t: 'Can you see [that] train?', pic: 'pic-train', scene: 'far', alt: 'One train by the hills, far away', fb: 'Yes! There is one train, and it is far away.' },
    { t: 'Where are [those] clouds going?', pic: 'pic-clouds', scene: 'far', alt: 'Three clouds in the sky, far away', fb: 'Yes! There are many clouds, and they are far away.' },
    { t: 'Who lives in [those] houses?', pic: 'pic-houses', scene: 'far', alt: 'Three houses by the hills, far away', fb: 'Yes! There are many houses, and they are far away.' },
    { t: 'I can see [those] butterflies.', pic: 'pic-butterflies', scene: 'far', alt: 'Three butterflies in the sky, far away', fb: 'Yes! There are many butterflies, and they are far away.' }
  ];

  return { TEXT, DEMS, LEARN, SENTENCES };
}());

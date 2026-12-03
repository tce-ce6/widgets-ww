/* ==========================================================================
   wg283 The Adverb Train: content (storyboard en_en_04_wg283.docx).
   To change any on-screen text or sentence, edit this file only.

   KINDS     : the three kinds of adverb, always shown in this order.
               m = manner (How?), p = place (Where?), t = time (When?)
   LEARN     : Data Table 1. The adverbs always go in the order how, where,
               when, so the sentence reads correctly whatever is clicked first.
   SENTENCES : Data Table 2.
     s  : the sentence; [word] marks the adverb that is highlighted
     k  : its kind (m / p / t)
     f  : feedback after "<Adverb> tells us"; its first word is the question
          word and is shown in the kind's colour
   ========================================================================== */
window.AT_CONTENT = (function () {
  const TEXT = {
    title: 'The Adverb Train',
    itextHome: 'Adverbs tell us how, where and when something happens.',
    itextLearn: 'An adverb tells us more about a verb. Click a question to add an adverb that answers it.',
    itextPractise: 'What kind of adverb is highlighted?',
    learnHead: 'Learn',
    practiseHead: 'Practise',
    counter: (n, total) => `Sentence ${n} of ${total}`,
    /* shown after the adverb, e.g. "Loudly" + " tells us how the puppy barked. ..." */
    learnNote: (word, about, name) => ` tells us ${word} ${about}. It is an adverb of ${name}.`,
    nextSentence: 'Next sentence',
    goPractise: 'Go to practise',
    goLearn: 'Go to learn',
    next: 'Next',
    sendOff: 'Send the train off',
    tryAgain: 'Not quite. Try again.',
    leaving: 'The train is leaving the station!',
    endHead: 'Journey complete',
    endText: (total) => `All ${total} adverbs are on board!`,
    playAgain: 'Play Again'
  };

  const KINDS = [
    { k: 'm', q: 'How?', name: 'manner', word: 'how' },
    { k: 'p', q: 'Where?', name: 'place', word: 'where' },
    { k: 't', q: 'When?', name: 'time', word: 'when' }
  ];

  const LEARN = [
    { s: 'The puppy', v: 'barked', m: 'loudly', p: 'outdoors', t: 'today', about: 'the puppy barked' },
    { s: 'The baby', v: 'will sleep', m: 'soundly', p: 'here', t: 'tonight', about: 'the baby will sleep' },
    { s: 'The children', v: 'will play', m: 'happily', p: 'indoors', t: 'later', about: 'the children will play' }
  ];

  const SENTENCES = [
    { s: 'Monica closed the door [quietly].', k: 'm', f: 'how Monica closed the door' },
    { s: 'The old tortoise walked [slowly].', k: 'm', f: 'how the tortoise walked' },
    { s: 'Nandini wrote her name [neatly].', k: 'm', f: 'how Nandini wrote her name' },
    { s: 'The firefighter [bravely] climbed the ladder.', k: 'm', f: 'how the firefighter climbed' },
    { s: 'Bosco spoke [politely] to the bus conductor.', k: 'm', f: 'how Bosco spoke' },
    { s: 'The baby slept [peacefully].', k: 'm', f: 'how the baby slept' },
    { s: 'Mawii [carefully] carried the glass of milk.', k: 'm', f: 'how Mawii carried the glass' },
    { s: 'The cat is hiding [upstairs].', k: 'p', f: 'where the cat is hiding' },
    { s: 'Please leave your shoes [outside].', k: 'p', f: 'where to leave your shoes' },
    { s: 'The children waited [inside] for their parents.', k: 'p', f: 'where the children waited' },
    { s: 'Vikram looked [everywhere] for his cap.', k: 'p', f: 'where Vikram looked' },
    { s: 'Grandpa went [downstairs] to fetch the newspaper.', k: 'p', f: 'where Grandpa went' },
    { s: 'Sana’s family lives [nearby].', k: 'p', f: 'where Sana’s family lives' },
    { s: 'The postman left the parcel [there].', k: 'p', f: 'where the postman left the parcel' },
    { s: 'We will visit the zoo [tomorrow].', k: 't', f: 'when we will visit the zoo' },
    { s: 'Akash finished his homework [early].', k: 't', f: 'when Akash finished his homework' },
    { s: 'The doctor arrived [late].', k: 't', f: 'when the doctor arrived' },
    { s: 'Ishita is reading a story [now].', k: 't', f: 'when Ishita is reading a story' },
    { s: 'The guests will arrive [soon].', k: 't', f: 'when the guests will arrive' },
    { s: '[Yesterday], the school band practised for the concert.', k: 't', f: 'when the band practised' }
  ];

  return { TEXT, KINDS, LEARN, SENTENCES };
}());

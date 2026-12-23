/* All the text of Similar Meaning, Different Feeling (wg291). Change it here, not in script.js.
   Text in {…} is filled in by the widget. */
window.WIDGET_DATA = {
  homeButton: 'Home',
  feelings: { positive: 'Positive', neutral: 'Neutral', negative: 'Negative' },

  home: {
    learn: { title: 'LEARN', text: 'See how words carry feelings' },
    practise: { title: 'PRACTISE', text: 'Sort words into jars' }
  },

  learn: {
    tab: 'LEARN',
    text: 'Read the three sentences. Click the one that makes Grandpa’s watch sound the most special.',
    yes: 'Yes! “Vintage” makes the watch sound the most special.',
    goodTry: 'Good try! “Vintage” is the word that makes the watch sound the most special.',
    term: 'Connotation',
    meaning: 'All three words describe the same watch, but each carries a different feeling. This feeling is a word’s <b>connotation</b>. It can be <b>positive</b>, <b>neutral</b> or <b>negative</b>.',
    cards: [
      { feeling: 'positive', sentence: 'Grandpa’s watch is <b>vintage</b>.', note: 'It sounds admiring.' },
      { feeling: 'neutral', sentence: 'Grandpa’s watch is <b>old</b>.', note: 'It just states a fact.' },
      { feeling: 'negative', sentence: 'Grandpa’s watch is <b>outdated</b>.', note: 'It sounds critical.' }
    ],
    go: 'Practise'
  },

  practise: {
    tab: 'PRACTISE', tabSet: 'PRACTISE: {set}', count: '{n} / {all}',
    pickSet: 'Pick a set of words to sort.', setSize: '{all} sets', done: 'Done', stars: '{n} of 3 sets done',
    text: 'Click a word to try it in the sentence, then click the jar where it belongs. Use the speaker to hear the word.',
    listen: 'Hear the word', gap: 'gap', jar: '{feeling} jar', jarWith: '{feeling} jar, with the word {word}',
    correct: '<b>Correct!</b> The word “{word}” is {feeling}. {meaning}',
    wrong: '<b>Not quite.</b> In this sentence, does “{word}” sound good, simply state a fact, or sound bad? Try another jar.',
    pickWord: 'Pick a word first, then click its jar.',
    next: 'Next', finish: 'Finish'
  },

  complete: {
    title: '{set}: done!',
    some: 'You sorted all 7 sets. Pick another set to keep going.', all: 'You have sorted all 21 sets. Every jar is full!',
    again: 'Choose another set', back: 'Back to sets'
  },

  // ___ is the gap. The three words are always positive, neutral, negative.
  // The recording of a word is assets/audio/<word>.mp3. The picture of a set is assets/images/<id>-icon.svg.
  sets: [
    {
      id: 'people', name: 'People',
      trios: [
        { sentence: 'Our neighbour Ms Kurian is a ___ chef in the city.', words: [
          { word: 'famous', meaning: 'It describes someone who is known and admired.' },
          { word: 'well-known', meaning: 'It simply describes someone who is known by many people.' },
          { word: 'notorious', meaning: 'It describes someone who is known for something bad.' }
        ] },
        { sentence: 'Zubin is always ___ when new people move into our street.', words: [
          { word: 'curious', meaning: 'It describes someone who is eager to find out and learn.' },
          { word: 'interested', meaning: 'It simply describes someone who is paying attention.' },
          { word: 'nosy', meaning: 'It describes someone who pokes into other people’s business.' }
        ] },
        { sentence: 'Aunt Tara is ___ when she goes shopping.', words: [
          { word: 'thrifty', meaning: 'It describes someone who is wise and careful with money.' },
          { word: 'economical', meaning: 'It simply describes someone who avoids spending more than needed.' },
          { word: 'stingy', meaning: 'It describes someone who hates spending or sharing, even when they should.' }
        ] },
        { sentence: 'Our PE teacher, Mr Lyngdoh, is ___ with latecomers.', words: [
          { word: 'firm', meaning: 'It describes someone who is fair but clear about the rules.' },
          { word: 'strict', meaning: 'It simply describes someone who expects rules to be followed.' },
          { word: 'harsh', meaning: 'It describes someone who is too severe or unkind.' }
        ] },
        { sentence: 'Daniel is the band’s biggest ___.', words: [
          { word: 'admirer', meaning: 'It describes someone who respects and looks up to a person or group.' },
          { word: 'fan', meaning: 'It simply describes someone who likes a person or group.' },
          { word: 'fanatic', meaning: 'It describes someone whose enthusiasm has gone too far.' }
        ] },
        { sentence: 'Our new classmate is ___ and talks to everyone.', words: [
          { word: 'chatty', meaning: 'It describes someone who talks a lot in a warm, friendly way.' },
          { word: 'talkative', meaning: 'It simply describes someone who talks a lot.' },
          { word: 'loudmouthed', meaning: 'It describes someone who talks too loudly and too much, often rudely.' }
        ] },
        { sentence: 'Mrs Rao is ___ about the fruit she buys.', words: [
          { word: 'discerning', meaning: 'It describes someone who has good judgement about quality.' },
          { word: 'selective', meaning: 'It simply describes someone who chooses carefully.' },
          { word: 'fussy', meaning: 'It describes someone who is too hard to please.' }
        ] }
      ]
    },
    {
      id: 'places', name: 'Places and things',
      trios: [
        { sentence: 'The new museum’s shape is ___.', words: [
          { word: 'unique', meaning: 'It describes something that is special and one of a kind.' },
          { word: 'unusual', meaning: 'It simply describes something that is not common.' },
          { word: 'weird', meaning: 'It describes something that is strange in an off-putting way.' }
        ] },
        { sentence: 'A strong ___ drifted out of the kitchen.', words: [
          { word: 'aroma', meaning: 'It describes a pleasant smell, like that of fresh coffee.' },
          { word: 'smell', meaning: 'It simply describes any smell, good or bad.' },
          { word: 'stench', meaning: 'It describes a very unpleasant smell.' }
        ] },
        { sentence: 'Ruth’s attic bedroom is ___.', words: [
          { word: 'cosy', meaning: 'It describes a place that is small in a warm, comfortable way.' },
          { word: 'small', meaning: 'It simply describes the size of a place.' },
          { word: 'cramped', meaning: 'It describes a place that is too small to be comfortable.' }
        ] },
        { sentence: 'The market is ___ on Sunday mornings.', words: [
          { word: 'lively', meaning: 'It describes a place that is full of fun and energy.' },
          { word: 'busy', meaning: 'It simply describes a place that is full of people and activity.' },
          { word: 'chaotic', meaning: 'It describes a place that is messy and out of control.' }
        ] },
        { sentence: 'My new school bag is ___.', words: [
          { word: 'roomy', meaning: 'It describes something that has plenty of space inside.' },
          { word: 'big', meaning: 'It simply describes the size of something.' },
          { word: 'bulky', meaning: 'It describes something that is too big and awkward to carry.' }
        ] },
        { sentence: 'The shoes at the corner shop are ___.', words: [
          { word: 'affordable', meaning: 'It describes something that is good value for money.' },
          { word: 'inexpensive', meaning: 'It simply describes something that is low in price.' },
          { word: 'cheap', meaning: 'It describes something that is low in price and poor in quality.' }
        ] },
        { sentence: 'Hiba’s new raincoat is ___.', words: [
          { word: 'colourful', meaning: 'It describes something that is full of cheerful colours.' },
          { word: 'bright', meaning: 'It simply describes something with strong colours.' },
          { word: 'garish', meaning: 'It describes something so bright that it looks unpleasant.' }
        ] }
      ]
    },
    {
      id: 'actions', name: 'Actions',
      trios: [
        { sentence: 'On Sunday, my brother ___ on the sofa all afternoon.', words: [
          { word: 'relaxed', meaning: 'It describes resting in a calm, pleasant way.' },
          { word: 'rested', meaning: 'It simply describes taking a break.' },
          { word: 'lazed', meaning: 'It describes wasting time doing nothing.' }
        ] },
        { sentence: 'Neil ___ his birthday cake.', words: [
          { word: 'savoured', meaning: 'It describes eating slowly and enjoying every bite.' },
          { word: 'ate', meaning: 'It simply describes having food.' },
          { word: 'gobbled', meaning: 'It describes eating greedily and too fast.' }
        ] },
        { sentence: 'Nana ___ every letter she has ever received.', words: [
          { word: 'treasures', meaning: 'It describes keeping something because you value it.' },
          { word: 'keeps', meaning: 'It simply describes holding on to something.' },
          { word: 'hoards', meaning: 'It describes storing up too much, often for no good reason.' }
        ] },
        { sentence: 'Uncle Abraham ___ at the joke.', words: [
          { word: 'chuckled', meaning: 'It describes laughing quietly and warmly.' },
          { word: 'laughed', meaning: 'It simply describes laughing.' },
          { word: 'cackled', meaning: 'It describes laughing in a loud, harsh way.' }
        ] },
        { sentence: 'Mrs Fonseca ___ that the shop replace her broken kettle.', words: [
          { word: 'requested', meaning: 'It describes asking politely.' },
          { word: 'asked', meaning: 'It simply describes making a request.' },
          { word: 'demanded', meaning: 'It describes asking forcefully, as if you have a right to it.' }
        ] },
        { sentence: 'Mum ___ me to finish my homework.', words: [
          { word: 'encouraged', meaning: 'It describes giving someone support and confidence.' },
          { word: 'told', meaning: 'It simply describes saying what someone should do.' },
          { word: 'nagged', meaning: 'It describes asking again and again in an annoying way.' }
        ] },
        { sentence: 'The passengers ___ at the man singing on the train.', words: [
          { word: 'gazed', meaning: 'It describes looking with wonder for a long time.' },
          { word: 'looked', meaning: 'It simply describes turning your eyes towards someone or something.' },
          { word: 'stared', meaning: 'It describes looking hard, in a rude or uneasy way.' }
        ] }
      ]
    }
  ]
};

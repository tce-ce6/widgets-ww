/* All the text and comic data for Picture the Tense.
   Sentences: {time word} is shown in colour and ___ is the gap for the verb.
   tense: past | present | now. Panels are listed in story order.
   In UI lines, [square brackets] mark the bold part. */
window.WIDGET_DATA = {
  ui: {
    home: 'Each comic is missing its verbs. Put them back!',
    start: 'Start',
    back: 'Back',
    next: 'Next Comic',
    finish: 'Finish',
    pick: 'Click a verb. Then click the panel it belongs in.',
    place: 'Now click the panel where [%s] fits.',
    pickFirst: 'First click a verb. Then click the panel it belongs in.',
    finished: 'The comic is finished! Click [%s].',
    reopened: 'This comic is finished. Click [%s] or [Back].',
    reopenedFirst: 'This comic is finished. Click [%s].', // Back is off on the first comic
    endTitle: 'All 10 comics are done!',
    endText: 'You put every verb in the right panel.',
    again: 'Play Again'
  },

  tenses: {
    past: { name: 'Simple Past', why: ' tells us this happened in the past, so we use the simple past: ' },
    present: { name: 'Simple Present', why: ' tells us this happens again and again, so we use the simple present: ' },
    now: { name: 'Present Continuous', why: ' tells us this is happening now, so we use the present continuous: ' }
  },
  comicDone: ' The comic is finished!',
  wrong: 'Think again! This panel needs a different verb. Look at the time word: ',

  sounds: { right: 'assets/audio/correct-ans.mp3', wrong: 'assets/audio/incorrect.mp3' },

  comics: [
    {
      title: 'Ravi and the Rain', cover: 'cover-1',
      panels: [
        { tense: 'present', time: 'Every Sunday', text: '{Every Sunday}, Ravi ___ football with Dad.', verb: 'plays', img: 'comic-1-a' },
        { tense: 'past', time: 'Yesterday', text: '{Yesterday}, Ravi ___ in the rain.', verb: 'played', img: 'comic-1-b' },
        { tense: 'now', time: 'Right now', text: '{Right now}, Ravi ___ in the mud!', verb: 'is playing', img: 'comic-1-c' }
      ]
    },
    {
      title: 'Zoya’s Cake', cover: 'cover-2',
      panels: [
        { tense: 'now', time: 'Look!', text: '{Look!} Zoya ___ a cake for Mum.', verb: 'is baking', img: 'comic-2-a' },
        { tense: 'past', time: 'Last year', text: '{Last year}, Zoya ___ a cake for Dad.', verb: 'baked', img: 'comic-2-c' },
        { tense: 'present', time: 'Every Saturday', text: 'Zoya ___ cookies {every Saturday}.', verb: 'bakes', img: 'comic-2-b' }
      ]
    },
    {
      title: 'Grandpa’s Garden', cover: 'cover-3',
      panels: [
        { tense: 'past', time: 'Last night', text: '{Last night}, Grandpa ___ the roses.', verb: 'watered', img: 'comic-3-a' },
        { tense: 'now', time: 'Right now', text: '{Right now}, Grandpa ___ the mango tree.', verb: 'is watering', img: 'comic-3-b' },
        { tense: 'present', time: 'Every morning', text: 'Grandpa ___ his plants {every morning}.', verb: 'waters', img: 'comic-3-c' }
      ]
    },
    {
      title: 'The Jumping Twins', cover: 'cover-4',
      panels: [
        { tense: 'now', time: 'Look!', text: '{Look!} The twins ___ on the trampoline!', verb: 'are jumping', img: 'comic-4-a' },
        { tense: 'present', time: 'Every evening', text: 'They ___ on it {every evening}.', verb: 'jump', img: 'comic-4-b' },
        { tense: 'past', time: 'Last week', text: '{Last week}, they ___ so high!', verb: 'jumped', img: 'comic-4-c' }
      ]
    },
    {
      title: 'Mei’s Paintings', cover: 'cover-5',
      panels: [
        { tense: 'past', time: 'Last Friday', text: '{Last Friday}, Mei ___ a rainbow.', verb: 'painted', img: 'comic-5-a' },
        { tense: 'present', time: 'Every afternoon', text: 'Mei ___ pictures {every afternoon}.', verb: 'paints', img: 'comic-5-b' },
        { tense: 'now', time: 'Look!', text: '{Look!} Mei ___ a big yellow sun.', verb: 'is painting', img: 'comic-5-c' }
      ]
    },
    {
      title: 'Kabir’s Bicycle', cover: 'cover-6',
      panels: [
        { tense: 'present', time: 'Every Saturday', text: 'Kabir ___ his bicycle {every Saturday}.', verb: 'cleans', img: 'comic-6-a' },
        { tense: 'now', time: 'Right now', text: '{Right now}, Kabir ___ the wheels.', verb: 'is cleaning', img: 'comic-6-b' },
        { tense: 'past', time: 'Last month', text: '{Last month}, Kabir ___ it with Dad.', verb: 'cleaned', img: 'comic-6-c' }
      ]
    },
    {
      title: 'The Noisy Ducks', cover: 'cover-7',
      panels: [
        { tense: 'now', time: 'Listen!', text: '{Listen!} The ducks ___ loudly.', verb: 'are quacking', img: 'comic-7-a' },
        { tense: 'past', time: 'Two nights ago', text: '{Two nights ago}, they ___ at the moon.', verb: 'quacked', img: 'comic-7-b' },
        { tense: 'present', time: 'Every morning', text: 'They ___ at the gate {every morning}.', verb: 'quack', img: 'comic-7-c' }
      ]
    },
    {
      title: 'Papa’s Tune', cover: 'cover-8',
      panels: [
        { tense: 'present', time: 'Every day', text: 'Papa ___ on his way to work {every day}.', verb: 'whistles', img: 'comic-8-a' },
        { tense: 'past', time: 'Yesterday', text: '{Yesterday}, Papa ___ all the way home.', verb: 'whistled', img: 'comic-8-b' },
        { tense: 'now', time: 'Listen!', text: '{Listen!} Papa ___ a happy tune.', verb: 'is whistling', img: 'comic-8-c' }
      ]
    },
    {
      title: 'Our Picnic', cover: 'cover-9',
      panels: [
        { tense: 'now', time: 'Right now', text: '{Right now}, we ___ the picnic basket.', verb: 'are packing', img: 'comic-9-a' },
        { tense: 'past', time: 'Last Sunday', text: '{Last Sunday}, we ___ mangoes and sandwiches.', verb: 'packed', img: 'comic-9-b' },
        { tense: 'present', time: 'Every holiday', text: 'We ___ a picnic lunch {every holiday}.', verb: 'pack', img: 'comic-9-c' }
      ]
    },
    {
      title: 'I Love to Dance', cover: 'cover-10',
      panels: [
        { tense: 'present', time: 'Every evening', text: 'I ___ in my room {every evening}.', verb: 'dance', img: 'comic-10-a' },
        { tense: 'now', time: 'Look!', text: '{Look!} I ___ on the stage!', verb: 'am dancing', img: 'comic-10-b' },
        { tense: 'past', time: 'Last week', text: '{Last week}, I ___ at my cousin’s wedding.', verb: 'danced', img: 'comic-10-c' }
      ]
    }
  ]
};

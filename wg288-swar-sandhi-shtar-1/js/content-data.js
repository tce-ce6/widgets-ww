/* All text and examples. Source: hi_hl_06_wg288.docx (Content 1 to 7). */
window.WIDGET_DATA = {
  /* Recorded voices: put the mp3 files in this folder and write its name here,
     for example 'assets/audio'. While it is empty the device's Hindi voice is used.
     The file name is the "audio" value of each item, for example def1.mp3. */
  audioFolder: '',

  cards: ['स्वर संधि का परिचय', 'स्वर संधि के भेद', 'अभ्यास'],

  itext: {
    home: 'कार्ड चुनो।',
    split: '"वर्ण-विच्छेद करो" बटन दबाओ।',
    pour: 'मिलने वाले दोनों वर्ण फ्लास्क में डालो।',
    mix: '"मिलाओ" बटन दबाओ।',
    introDone: 'देखो, कौन-से दो वर्ण मिले।',
    ruleDone: 'देखो, कौन-सा नया रूप बना।',
    define: 'सही शब्द खींचकर परिभाषा पूरी करो।',
    list: 'भेद चुनो।',
    group: 'नियम चुनो।',
    rule: 'नियम ध्यान से पढ़ो। फिर उदाहरण हल करो।',
    practice: 'शब्द को सही भेद की फ्लास्क में डालो।',
    end: '"ज्ञानकोश" बटन दबाकर पाँचों भेद पढ़ो।'
  },

  labels: {
    rule: 'नियम',
    definition: 'परिभाषा:',
    flask: 'मिश्रण-फ्लास्क',
    split: '✂️ वर्ण-विच्छेद करो',
    mix: '⚗️ मिलाओ',
    met: 'यहाँ मिले: स्वर + स्वर',
    show: 'उत्तर देखें',
    hide: 'उत्तर छिपाएँ',
    book: 'ज्ञानकोश',
    bookTitle: 'ज्ञानकोश: स्वर संधि',
    nextExample: 'अगला उदाहरण',
    makeDefinition: 'परिभाषा बनाओ',
    seeGroups: 'भेद देखो',
    goOn: 'आगे बढ़ो',
    openRule: 'नियम {n} खोलो',
    nextGroup: 'अगला भेद',
    practice: 'अभ्यास',
    solve: 'उदाहरण हल करो',
    backToGroup: 'भेद के नियमों पर लौटो',
    nextWord: 'अगला शब्द',
    finish: 'पूरा करो',
    restart: 'फिर से शुरू करें',
    /* read by screen readers only */
    home: 'मुख्य पृष्ठ',
    back: 'पीछे',
    close: 'बंद करो',
    blank: 'खाली स्थान',
    right: 'सही!',
    wrong: 'फिर से कोशिश करो।'
  },

  /* a + b = word. The last sound of a meets the first sound of b and gives the result. */
  intro: [
    { a: 'भोजन', aSounds: 'भ् ओ ज् अ न् अ', b: 'आलय', bSounds: 'आ ल् अ य् अ', word: 'भोजनालय', result: 'आ', audio: 'def1' },
    { a: 'यथा', aSounds: 'य् अ थ् आ', b: 'उचित', bSounds: 'उ च् इ त् अ', word: 'यथोचित', result: 'ओ', audio: 'def2' },
    { a: 'प्रति', aSounds: 'प् र् अ त् इ', b: 'उत्तर', bSounds: 'उ त् त् अ र् अ', word: 'प्रत्युत्तर', result: 'य् + उ', audio: 'def3' }
  ],

  definition: {
    parts: ['जब', 'के साथ', 'का मेल होता है, तब होने वाले परिवर्तन को', 'कहते हैं।'],
    answers: ['स्वर', 'स्वर', 'स्वर संधि'],
    tiles: ['स्वर', 'व्यंजन', 'स्वर', 'विसर्ग', 'स्वर संधि', 'व्यंजन संधि']
  },

  /* The five kinds. A rule reads: form = result + rest. sample: the word in the ज्ञानकोश. */
  groups: [
    {
      name: 'दीर्घ संधि',
      definition: 'दो समान स्वरों के मेल से उसी स्वर का दीर्घ रूप बनता है, उसे दीर्घ संधि कहते हैं।',
      rules: [
        {
          form: 'अ / आ + अ / आ', result: 'आ', rest: '', sample: 'परमार्थ',
          examples: [
            { a: 'परम', aSounds: 'प् अ र् अ म् अ', b: 'अर्थ', bSounds: 'अ र् थ् अ', word: 'परमार्थ', result: 'आ', sub: 'अ + अ = आ', audio: 'dirgh-n1-1' },
            { a: 'हिम', aSounds: 'ह् इ म् अ', b: 'आलय', bSounds: 'आ ल् अ य् अ', word: 'हिमालय', result: 'आ', sub: 'अ + आ = आ', audio: 'dirgh-n1-2' },
            { a: 'विद्या', aSounds: 'व् इ द् य् आ', b: 'अर्थी', bSounds: 'अ र् थ् ई', word: 'विद्यार्थी', result: 'आ', sub: 'आ + अ = आ', audio: 'dirgh-n1-3' },
            { a: 'महा', aSounds: 'म् अ ह् आ', b: 'आशय', bSounds: 'आ श् अ य् अ', word: 'महाशय', result: 'आ', sub: 'आ + आ = आ', audio: 'dirgh-n1-4' }
          ]
        },
        {
          form: 'इ / ई + इ / ई', result: 'ई', rest: '', sample: 'अतीव',
          examples: [
            { a: 'अति', aSounds: 'अ त् इ', b: 'इव', bSounds: 'इ व् अ', word: 'अतीव', result: 'ई', sub: 'इ + इ = ई', audio: 'dirgh-n2-1' },
            { a: 'प्रति', aSounds: 'प् र् अ त् इ', b: 'ईक्षा', bSounds: 'ई क् ष् आ', word: 'प्रतीक्षा', result: 'ई', sub: 'इ + ई = ई', audio: 'dirgh-n2-2' },
            { a: 'योगी', aSounds: 'य् ओ ग् ई', b: 'इंद्र', bSounds: 'इ ं द् र् अ', word: 'योगींद्र', result: 'ई', sub: 'ई + इ = ई', audio: 'dirgh-n2-3' },
            { a: 'नदी', aSounds: 'न् अ द् ई', b: 'ईश', bSounds: 'ई श् अ', word: 'नदीश', result: 'ई', sub: 'ई + ई = ई', audio: 'dirgh-n2-4' }
          ]
        },
        {
          form: 'उ / ऊ + उ / ऊ', result: 'ऊ', rest: '', sample: 'गुरूपदेश',
          examples: [
            { a: 'गुरु', aSounds: 'ग् उ र् उ', b: 'उपदेश', bSounds: 'उ प् अ द् ए श् अ', word: 'गुरूपदेश', result: 'ऊ', sub: 'उ + उ = ऊ', audio: 'dirgh-n3-1' },
            { a: 'लघु', aSounds: 'ल् अ घ् उ', b: 'ऊर्मि', bSounds: 'ऊ र् म् इ', word: 'लघूर्मि', result: 'ऊ', sub: 'उ + ऊ = ऊ', audio: 'dirgh-n3-2' },
            { a: 'वधू', aSounds: 'व् अ ध् ऊ', b: 'उत्सव', bSounds: 'उ त् स् अ व् अ', word: 'वधूत्सव', result: 'ऊ', sub: 'ऊ + उ = ऊ', audio: 'dirgh-n3-3' },
            { a: 'भू', aSounds: 'भ् ऊ', b: 'ऊर्ध्व', bSounds: 'ऊ र् ध् व् अ', word: 'भूर्ध्व', result: 'ऊ', sub: 'ऊ + ऊ = ऊ', audio: 'dirgh-n3-4' }
          ]
        }
      ]
    },
    {
      name: 'गुण संधि',
      definition: 'अ या आ के बाद इ / ई आए तो ए, उ / ऊ आए तो ओ और ऋ आए तो अर् बन जाता है; इसे गुण संधि कहते हैं।',
      rules: [
        {
          form: 'अ / आ + इ / ई', result: 'ए', rest: '', sample: 'स्वेच्छा',
          examples: [
            { a: 'स्व', aSounds: 'स् व् अ', b: 'इच्छा', bSounds: 'इ च् छ् आ', word: 'स्वेच्छा', result: 'ए', sub: 'अ + इ = ए', audio: 'gun-n1-1' },
            { a: 'नर', aSounds: 'न् अ र् अ', b: 'ईश', bSounds: 'ई श् अ', word: 'नरेश', result: 'ए', sub: 'अ + ई = ए', audio: 'gun-n1-2' },
            { a: 'यथा', aSounds: 'य् अ थ् आ', b: 'इष्ट', bSounds: 'इ ष् ट् अ', word: 'यथेष्ट', result: 'ए', sub: 'आ + इ = ए', audio: 'gun-n1-3' },
            { a: 'राका', aSounds: 'र् आ क् आ', b: 'ईश', bSounds: 'ई श् अ', word: 'राकेश', result: 'ए', sub: 'आ + ई = ए', audio: 'gun-n1-4' }
          ]
        },
        {
          form: 'अ / आ + उ / ऊ', result: 'ओ', rest: '', sample: 'परोपकार',
          examples: [
            { a: 'पर', aSounds: 'प् अ र् अ', b: 'उपकार', bSounds: 'उ प् अ क् आ र् अ', word: 'परोपकार', result: 'ओ', sub: 'अ + उ = ओ', audio: 'gun-n2-1' },
            { a: 'जल', aSounds: 'ज् अ ल् अ', b: 'ऊर्मि', bSounds: 'ऊ र् म् इ', word: 'जलोर्मि', result: 'ओ', sub: 'अ + ऊ = ओ', audio: 'gun-n2-2' },
            { a: 'महा', aSounds: 'म् अ ह् आ', b: 'उत्सव', bSounds: 'उ त् स् अ व् अ', word: 'महोत्सव', result: 'ओ', sub: 'आ + उ = ओ', audio: 'gun-n2-3' },
            { a: 'महा', aSounds: 'म् अ ह् आ', b: 'ऊर्मि', bSounds: 'ऊ र् म् इ', word: 'महोर्मि', result: 'ओ', sub: 'आ + ऊ = ओ', audio: 'gun-n2-4' }
          ]
        },
        {
          form: 'अ / आ + ऋ', result: 'अर्', rest: '', sample: 'सप्तर्षि',
          examples: [
            { a: 'सप्त', aSounds: 'स् अ प् त् अ', b: 'ऋषि', bSounds: 'ऋ ष् इ', word: 'सप्तर्षि', result: 'अर्', sub: 'अ + ऋ = अर्', audio: 'gun-n3-1' },
            { a: 'महा', aSounds: 'म् अ ह् आ', b: 'ऋषि', bSounds: 'ऋ ष् इ', word: 'महर्षि', result: 'अर्', sub: 'आ + ऋ = अर्', audio: 'gun-n3-2' }
          ]
        }
      ]
    },
    {
      name: 'वृद्धि संधि',
      definition: 'अ या आ के बाद ए / ऐ आए तो ऐ और ओ / औ आए तो औ बन जाता है; इसे वृद्धि संधि कहते हैं।',
      rules: [
        {
          form: 'अ / आ + ए / ऐ', result: 'ऐ', rest: '', sample: 'एकैक',
          examples: [
            { a: 'एक', aSounds: 'ए क् अ', b: 'एक', bSounds: 'ए क् अ', word: 'एकैक', result: 'ऐ', sub: 'अ + ए = ऐ', audio: 'vriddhi-n1-1' },
            { a: 'मत', aSounds: 'म् अ त् अ', b: 'ऐक्य', bSounds: 'ऐ क् य् अ', word: 'मतैक्य', result: 'ऐ', sub: 'अ + ऐ = ऐ', audio: 'vriddhi-n1-2' },
            { a: 'सदा', aSounds: 'स् अ द् आ', b: 'एव', bSounds: 'ए व् अ', word: 'सदैव', result: 'ऐ', sub: 'आ + ए = ऐ', audio: 'vriddhi-n1-3' },
            { a: 'महा', aSounds: 'म् अ ह् आ', b: 'ऐश्वर्य', bSounds: 'ऐ श् व् अ र् य् अ', word: 'महैश्वर्य', result: 'ऐ', sub: 'आ + ऐ = ऐ', audio: 'vriddhi-n1-4' }
          ]
        },
        {
          form: 'अ / आ + ओ / औ', result: 'औ', rest: '', sample: 'जलौघ',
          examples: [
            { a: 'जल', aSounds: 'ज् अ ल् अ', b: 'ओघ', bSounds: 'ओ घ् अ', word: 'जलौघ', result: 'औ', sub: 'अ + ओ = औ', audio: 'vriddhi-n2-1' },
            { a: 'वन', aSounds: 'व् अ न् अ', b: 'औषधि', bSounds: 'औ ष् अ ध् इ', word: 'वनौषधि', result: 'औ', sub: 'अ + औ = औ', audio: 'vriddhi-n2-2' },
            { a: 'महा', aSounds: 'म् अ ह् आ', b: 'ओज', bSounds: 'ओ ज् अ', word: 'महौज', result: 'औ', sub: 'आ + ओ = औ', audio: 'vriddhi-n2-3' },
            { a: 'महा', aSounds: 'म् अ ह् आ', b: 'औषध', bSounds: 'औ ष् अ ध् अ', word: 'महौषध', result: 'औ', sub: 'आ + औ = औ', audio: 'vriddhi-n2-4' }
          ]
        }
      ]
    },
    {
      name: 'यण संधि',
      definition: 'इ / ई, उ / ऊ या ऋ के बाद कोई भिन्न स्वर आए, तो वे क्रमशः य्, व् और र् में बदल जाते हैं; इसे यण संधि कहते हैं।',
      rules: [
        {
          form: 'इ / ई + भिन्न स्वर', result: 'य्', rest: ' + वही स्वर', sample: 'अत्यधिक',
          examples: [
            { a: 'अति', aSounds: 'अ त् इ', b: 'अधिक', bSounds: 'अ ध् इ क् अ', word: 'अत्यधिक', result: 'य् + अ', sub: 'इ + अ = य् + अ', audio: 'yan-n1-1' },
            { a: 'इति', aSounds: 'इ त् इ', b: 'आदि', bSounds: 'आ द् इ', word: 'इत्यादि', result: 'य् + आ', sub: 'इ + आ = य् + आ', audio: 'yan-n1-2' },
            { a: 'प्रति', aSounds: 'प् र् अ त् इ', b: 'उपकार', bSounds: 'उ प् अ क् आ र् अ', word: 'प्रत्युपकार', result: 'य् + उ', sub: 'इ + उ = य् + उ', audio: 'yan-n1-3' },
            { a: 'प्रति', aSounds: 'प् र् अ त् इ', b: 'एक', bSounds: 'ए क् अ', word: 'प्रत्येक', result: 'य् + ए', sub: 'इ + ए = य् + ए', audio: 'yan-n1-4' },
            { a: 'नदी', aSounds: 'न् अ द् ई', b: 'अर्पण', bSounds: 'अ र् प् अ ण् अ', word: 'नद्यर्पण', result: 'य् + अ', sub: 'ई + अ = य् + अ', audio: 'yan-n1-5' }
          ]
        },
        {
          form: 'उ / ऊ + भिन्न स्वर', result: 'व्', rest: ' + वही स्वर', sample: 'स्वल्प',
          examples: [
            { a: 'सु', aSounds: 'स् उ', b: 'अल्प', bSounds: 'अ ल् प् अ', word: 'स्वल्प', result: 'व् + अ', sub: 'उ + अ = व् + अ', audio: 'yan-n2-1' },
            { a: 'सु', aSounds: 'स् उ', b: 'आगत', bSounds: 'आ ग् अ त् अ', word: 'स्वागत', result: 'व् + आ', sub: 'उ + आ = व् + आ', audio: 'yan-n2-2' },
            { a: 'अनु', aSounds: 'अ न् उ', b: 'इत', bSounds: 'इ त् अ', word: 'अन्वित', result: 'व् + इ', sub: 'उ + इ = व् + इ', audio: 'yan-n2-3' },
            { a: 'अनु', aSounds: 'अ न् उ', b: 'एषण', bSounds: 'ए ष् अ ण् अ', word: 'अन्वेषण', result: 'व् + ए', sub: 'उ + ए = व् + ए', audio: 'yan-n2-4' }
          ]
        },
        {
          form: 'ऋ + भिन्न स्वर', result: 'र्', rest: ' + वही स्वर', sample: 'पित्राज्ञा',
          examples: [
            { a: 'पितृ', aSounds: 'प् इ त् ऋ', b: 'आज्ञा', bSounds: 'आ ज् ञ् आ', word: 'पित्राज्ञा', result: 'र् + आ', sub: 'ऋ + आ = र् + आ', audio: 'yan-n3-1' },
            { a: 'मातृ', aSounds: 'म् आ त् ऋ', b: 'इच्छा', bSounds: 'इ च् छ् आ', word: 'मात्रिच्छा', result: 'र् + इ', sub: 'ऋ + इ = र् + इ', audio: 'yan-n3-2' }
          ]
        }
      ]
    },
    {
      name: 'अयादि संधि',
      definition: 'ए, ऐ, ओ, औ के बाद कोई स्वर आए, तो वे क्रमशः अय्, आय्, अव् और आव् में बदल जाते हैं; इसे अयादि संधि कहते हैं।',
      rules: [
        {
          form: 'ए + स्वर', result: 'अय्', rest: ' + वही स्वर', sample: 'नयन',
          examples: [
            { a: 'ने', aSounds: 'न् ए', b: 'अन', bSounds: 'अ न् अ', word: 'नयन', result: 'अय् + अ', sub: 'ए + अ = अय् + अ', audio: 'ayadi-n1-1' },
            { a: 'शे', aSounds: 'श् ए', b: 'अन', bSounds: 'अ न् अ', word: 'शयन', result: 'अय् + अ', sub: 'ए + अ = अय् + अ', audio: 'ayadi-n1-2' }
          ]
        },
        {
          form: 'ऐ + स्वर', result: 'आय्', rest: ' + वही स्वर', sample: 'नायक',
          examples: [
            { a: 'नै', aSounds: 'न् ऐ', b: 'अक', bSounds: 'अ क् अ', word: 'नायक', result: 'आय् + अ', sub: 'ऐ + अ = आय् + अ', audio: 'ayadi-n2-1' },
            { a: 'गै', aSounds: 'ग् ऐ', b: 'अक', bSounds: 'अ क् अ', word: 'गायक', result: 'आय् + अ', sub: 'ऐ + अ = आय् + अ', audio: 'ayadi-n2-2' }
          ]
        },
        {
          form: 'ओ + स्वर', result: 'अव्', rest: ' + वही स्वर', sample: 'पवन',
          examples: [
            { a: 'पो', aSounds: 'प् ओ', b: 'अन', bSounds: 'अ न् अ', word: 'पवन', result: 'अव् + अ', sub: 'ओ + अ = अव् + अ', audio: 'ayadi-n3-1' },
            { a: 'पो', aSounds: 'प् ओ', b: 'इत्र', bSounds: 'इ त् र् अ', word: 'पवित्र', result: 'अव् + इ', sub: 'ओ + इ = अव् + इ', audio: 'ayadi-n3-2' }
          ]
        },
        {
          form: 'औ + स्वर', result: 'आव्', rest: ' + वही स्वर', sample: 'पावक',
          examples: [
            { a: 'पौ', aSounds: 'प् औ', b: 'अक', bSounds: 'अ क् अ', word: 'पावक', result: 'आव् + अ', sub: 'औ + अ = आव् + अ', audio: 'ayadi-n4-1' },
            { a: 'नौ', aSounds: 'न् औ', b: 'इक', bSounds: 'इ क् अ', word: 'नाविक', result: 'आव् + इ', sub: 'औ + इ = आव् + इ', audio: 'ayadi-n4-2' }
          ]
        }
      ]
    }
  ],

  /* group: the right flask, counted from 1 */
  practice: [
    { word: 'हिमालय', pair: 'हिम + आलय', group: 1, audio: 'mix1' },
    { word: 'नरेश', pair: 'नर + ईश', group: 2, audio: 'mix2' },
    { word: 'सदैव', pair: 'सदा + एव', group: 3, audio: 'mix3' },
    { word: 'स्वागत', pair: 'सु + आगत', group: 4, audio: 'mix4' },
    { word: 'नयन', pair: 'ने + अन', group: 5, audio: 'mix5' },
    { word: 'परोपकार', pair: 'पर + उपकार', group: 2, audio: 'mix6' },
    { word: 'भोजनालय', pair: 'भोजन + आलय', group: 1, audio: 'mix7' },
    { word: 'इत्यादि', pair: 'इति + आदि', group: 4, audio: 'mix8' },
    { word: 'पवन', pair: 'पो + अन', group: 5, audio: 'mix9' },
    { word: 'एकैक', pair: 'एक + एक', group: 3, audio: 'mix10' },
    { word: 'मतानुसार', pair: 'मत + अनुसार', group: 1, audio: 'mix11' },
    { word: 'यथोचित', pair: 'यथा + उचित', group: 2, audio: 'mix12' },
    { word: 'प्रत्येक', pair: 'प्रति + एक', group: 4, audio: 'mix13' },
    { word: 'वनौषधि', pair: 'वन + औषधि', group: 3, audio: 'mix14' },
    { word: 'चयन', pair: 'चे + अन', group: 5, audio: 'mix15' },
    { word: 'हितोपदेश', pair: 'हित + उपदेश', group: 2, audio: 'mix16' },
    { word: 'परमौषध', pair: 'परम + औषध', group: 3, audio: 'mix17' },
    { word: 'नायक', pair: 'नै + अक', group: 5, audio: 'mix18' },
    { word: 'गुरूपदेश', pair: 'गुरु + उपदेश', group: 1, audio: 'mix19' },
    { word: 'यद्यपि', pair: 'यदि + अपि', group: 4, audio: 'mix20' }
  ],

  about: 'जब स्वर के साथ स्वर का मेल होता है, तब होने वाले परिवर्तन को स्वर संधि कहते हैं। स्वर संधि के पाँच भेद हैं — दीर्घ, गुण, वृद्धि, यण और अयादि।'
};

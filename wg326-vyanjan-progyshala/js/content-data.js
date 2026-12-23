/* All text and examples. Source: hi_hl_06_wg326.docx (Content 1 to 7). */
window.WIDGET_DATA = {
  /* Recorded voices: put the mp3 files in this folder and write its name here,
     for example 'assets/audio'. While it is empty the device's Hindi voice is used.
     The file name is the "audio" value of each item, for example def1.mp3. */
  audioFolder: '',

  cards: ['व्यंजन संधि का परिचय', 'व्यंजन संधि के नियम', 'अभ्यास'],

  itext: {
    home: 'कार्ड चुनो।',
    split: '"वर्ण-विच्छेद करो" बटन दबाओ।',
    pour: 'मिलने वाले दोनों वर्ण फ्लास्क में डालो।',
    pourChange: 'बदलाव करने वाला वर्ण और बदलने वाला वर्ण फ्लास्क में डालो।',
    mix: '"मिलाओ" बटन दबाओ।',
    introDone: 'देखो, कौन-से दो वर्ण मिले।',
    ruleDone: 'देखो, कौन-सा नया रूप बना।',
    define: 'सही शब्द खींचकर परिभाषा पूरी करो।',
    list: 'नियम चुनो।',
    rule: 'नियम ध्यान से पढ़ो। फिर उदाहरण हल करो।',
    practice: 'शब्द को उसके नियम की टेस्ट ट्यूब में डालो।',
    end: '"ज्ञानकोश" बटन दबाकर सारे नियम पढ़ो।'
  },

  labels: {
    rule: 'नियम',
    flask: 'मिश्रण-फ्लास्क',
    split: '✂️ वर्ण-विच्छेद करो',
    mix: '⚗️ मिलाओ',
    met: 'यहाँ मिले:',
    show: 'उत्तर देखें',
    hide: 'उत्तर छिपाएँ',
    book: 'ज्ञानकोश',
    bookTitle: 'ज्ञानकोश: व्यंजन संधि',
    like: 'जैसे —',
    nextExample: 'अगला उदाहरण',
    makeDefinition: 'परिभाषा बनाओ',
    seeRules: 'नियम देखो',
    openRule: 'नियम {n} खोलो',
    practice: 'अभ्यास',
    solve: 'उदाहरण हल करो',
    nextRule: 'अगला नियम',
    backToRules: 'नियमों पर लौटो',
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

  /* a + b = word. The two sounds that meet are the last one of a and the first one of b;
     where it is different, meets gives their places (counted from 0). */
  intro: [
    { a: 'उत्', aSounds: 'उ त्', b: 'चारण', bSounds: 'च् आ र् अ ण् अ', word: 'उच्चारण', result: 'च्च', tag: 'व्यंजन + व्यंजन', audio: 'def1' },
    { a: 'सत्', aSounds: 'स् अ त्', b: 'आचार', bSounds: 'आ च् आ र् अ', word: 'सदाचार', result: 'दा', tag: 'व्यंजन + स्वर', audio: 'def2' },
    { a: 'सम्', aSounds: 'स् अ म्', b: 'तोष', bSounds: 'त् ओ ष् अ', word: 'संतोष', result: '◌ं + त', tag: 'व्यंजन + व्यंजन', audio: 'def3' }
  ],

  definition: {
    parts: ['जब किसी स्वर रहित', 'के साथ कोई', 'या स्वर सहित व्यंजन का मेल होने से जो विकार होता है, उसे', 'कहते हैं।'],
    answers: ['व्यंजन', 'स्वर', 'व्यंजन संधि'],
    tiles: ['व्यंजन', 'विसर्ग', 'स्वर', 'अनुस्वार', 'व्यंजन संधि', 'स्वर संधि']
  },

  /* short: on the list and the open rule. tube: on the practice tubes. example: in the ज्ञानकोश. */
  rules: [
    {
      full: 'क्, च्, ट्, प् के बाद किसी वर्ग का तीसरा या चौथा वर्ण, य, र, ल, व, ह या कोई स्वर आए, तो वे क्रमशः ग्, ज्, ड्, ब् हो जाते हैं।',
      short: 'क्, च्, ट्, प् → तीसरा वर्ण',
      tube: 'पहला → तीसरा',
      example: 'दिक् + गज = दिग्गज',
      examples: [
        { a: 'दिक्', aSounds: 'द् इ क्', b: 'गज', bSounds: 'ग् अ ज् अ', word: 'दिग्गज', result: 'ग्ग', sub: 'क् → ग्', audio: 'n1-1' },
        { a: 'दिक्', aSounds: 'द् इ क्', b: 'अंत', bSounds: 'अं त् अ', word: 'दिगंत', result: 'गं', sub: 'क् → ग्', audio: 'n1-2' },
        { a: 'अच्', aSounds: 'अ च्', b: 'अंत', bSounds: 'अं त् अ', word: 'अजंत', result: 'जं', sub: 'च् → ज्', audio: 'n1-3' },
        { a: 'षट्', aSounds: 'ष् अ ट्', b: 'यंत्र', bSounds: 'य् अं त् र् अ', word: 'षड्यंत्र', result: 'ड्य', sub: 'ट् → ड्', audio: 'n1-4' },
        { a: 'अप्', aSounds: 'अ प्', b: 'ज', bSounds: 'ज् अ', word: 'अब्ज', result: 'ब्ज', sub: 'प् → ब्', audio: 'n1-5' }
      ]
    },
    {
      full: 'क्, च्, ट्, त्, प् के बाद न या म आए, तो वे उसी वर्ग के पाँचवें वर्ण में बदल जाते हैं।',
      short: 'पहला वर्ण + न / म → पाँचवाँ वर्ण',
      tube: 'पहला → पाँचवाँ',
      example: 'वाक् + मय = वाङ्मय',
      examples: [
        { a: 'वाक्', aSounds: 'व् आ क्', b: 'मय', bSounds: 'म् अ य् अ', word: 'वाङ्मय', result: 'ङ्म', sub: 'क् → ङ्', audio: 'n2-1' },
        { a: 'षट्', aSounds: 'ष् अ ट्', b: 'मास', bSounds: 'म् आ स् अ', word: 'षण्मास', result: 'ण्म', sub: 'ट् → ण्', audio: 'n2-2' },
        { a: 'उत्', aSounds: 'उ त्', b: 'नयन', bSounds: 'न् अ य् अ न् अ', word: 'उन्नयन', result: 'न्न', sub: 'त् → न्', audio: 'n2-3' },
        { a: 'उत्', aSounds: 'उ त्', b: 'नति', bSounds: 'न् अ त् इ', word: 'उन्नति', result: 'न्न', sub: 'त् → न्', audio: 'n2-4' },
        { a: 'अप्', aSounds: 'अ प्', b: 'मय', bSounds: 'म् अ य् अ', word: 'अम्मय', result: 'म्म', sub: 'प् → म्', audio: 'n2-5' }
      ]
    },
    {
      full: 'त् के बाद ग, घ, द, ध, ब, भ, य, र, व या कोई स्वर आए, तो त् का द् हो जाता है।',
      short: 'त् + स्वर / ग घ द ध ब भ य र व → द्',
      tube: 'त् → द्',
      example: 'सत् + भावना = सद्भावना',
      examples: [
        { a: 'सत्', aSounds: 'स् अ त्', b: 'भावना', bSounds: 'भ् आ व् अ न् आ', word: 'सद्भावना', result: 'द्भ', sub: 'त् + भ → द्भ', audio: 'n3-1' },
        { a: 'तत्', aSounds: 'त् अ त्', b: 'रूप', bSounds: 'र् ऊ प् अ', word: 'तद्रूप', result: 'द्र', sub: 'त् + र → द्र', audio: 'n3-2' },
        { a: 'सत्', aSounds: 'स् अ त्', b: 'धर्म', bSounds: 'ध् अ र् म् अ', word: 'सद्धर्म', result: 'द्ध', sub: 'त् + ध → द्ध', audio: 'n3-3' },
        { a: 'सत्', aSounds: 'स् अ त्', b: 'उपयोग', bSounds: 'उ प् अ य् ओ ग् अ', word: 'सदुपयोग', result: 'दु', sub: 'त् + स्वर → द्', audio: 'n3-4' }
      ]
    },
    {
      full: 'त् के बाद च या छ हो तो च्, ज या झ हो तो ज्, ट या ठ हो तो ट्, ड या ढ हो तो ड् और ल हो तो ल् हो जाता है।',
      short: 'त् + च / ज / ट / ड / ल → वही वर्ण',
      tube: 'त् → च् ज् ट् ड् ल्',
      example: 'सत् + चरित्र = सच्चरित्र',
      examples: [
        { a: 'सत्', aSounds: 'स् अ त्', b: 'चरित्र', bSounds: 'च् अ र् इ त् र् अ', word: 'सच्चरित्र', result: 'च्च', sub: 'त् + च → च्च', audio: 'n4-1' },
        { a: 'सत्', aSounds: 'स् अ त्', b: 'जन', bSounds: 'ज् अ न् अ', word: 'सज्जन', result: 'ज्ज', sub: 'त् + ज → ज्ज', audio: 'n4-2' },
        { a: 'उत्', aSounds: 'उ त्', b: 'झटिका', bSounds: 'झ् अ ट् इ क् आ', word: 'उज्झटिका', result: 'ज्झ', sub: 'त् + झ → ज्झ', audio: 'n4-3' },
        { a: 'तत्', aSounds: 'त् अ त्', b: 'टीका', bSounds: 'ट् ई क् आ', word: 'तट्टीका', result: 'ट्ट', sub: 'त् + ट → ट्ट', audio: 'n4-4' },
        { a: 'उत्', aSounds: 'उ त्', b: 'डयन', bSounds: 'ड् अ य् अ न् अ', word: 'उड्डयन', result: 'ड्ड', sub: 'त् + ड → ड्ड', audio: 'n4-5' },
        { a: 'उत्', aSounds: 'उ त्', b: 'लास', bSounds: 'ल् आ स् अ', word: 'उल्लास', result: 'ल्ल', sub: 'त् + ल → ल्ल', audio: 'n4-6' }
      ]
    },
    {
      full: 'त् के बाद श आए, तो त् का च् और श का छ हो जाता है।',
      short: 'त् + श → च्छ',
      tube: 'त् + श → च्छ',
      example: 'उत् + श्वास = उच्छ्वास',
      examples: [
        { a: 'उत्', aSounds: 'उ त्', b: 'श्वास', bSounds: 'श् व् आ स् अ', word: 'उच्छ्वास', result: 'च्छ', sub: 'त् + श → च्छ', audio: 'n5-1' },
        { a: 'उत्', aSounds: 'उ त्', b: 'शिष्ट', bSounds: 'श् इ ष् ट् अ', word: 'उच्छिष्ट', result: 'च्छ', sub: 'त् + श → च्छ', audio: 'n5-2' },
        { a: 'सत्', aSounds: 'स् अ त्', b: 'शास्त्र', bSounds: 'श् आ स् त् र् अ', word: 'सच्छास्त्र', result: 'च्छ', sub: 'त् + श → च्छ', audio: 'n5-3' }
      ]
    },
    {
      full: 'त् के बाद ह आए, तो त् का द् और ह का ध हो जाता है।',
      short: 'त् + ह → द्ध',
      tube: 'त् + ह → द्ध',
      example: 'उत् + हार = उद्धार',
      examples: [
        { a: 'उत्', aSounds: 'उ त्', b: 'हार', bSounds: 'ह् आ र् अ', word: 'उद्धार', result: 'द्ध', sub: 'त् + ह → द्ध', audio: 'n6-1' },
        { a: 'उत्', aSounds: 'उ त्', b: 'हरण', bSounds: 'ह् अ र् अ ण् अ', word: 'उद्धरण', result: 'द्ध', sub: 'त् + ह → द्ध', audio: 'n6-2' },
        { a: 'तत्', aSounds: 'त् अ त्', b: 'हित', bSounds: 'ह् इ त् अ', word: 'तद्धित', result: 'द्ध', sub: 'त् + ह → द्ध', audio: 'n6-3' }
      ]
    },
    {
      full: 'स्वर के बाद छ आए, तो छ से पहले च् बढ़ जाता है।',
      short: 'स्वर + छ → च्छ',
      tube: 'स्वर + छ → च्छ',
      example: 'स्व + छंद = स्वच्छंद',
      examples: [
        { a: 'स्व', aSounds: 'स् व् अ', b: 'छंद', bSounds: 'छ् अं द् अ', word: 'स्वच्छंद', result: 'च्छ', sub: 'अ + छ → च्छ', audio: 'n7-1' },
        { a: 'आ', aSounds: 'आ', b: 'छादन', bSounds: 'छ् आ द् अ न् अ', word: 'आच्छादन', result: 'च्छ', sub: 'आ + छ → च्छ', audio: 'n7-2' },
        { a: 'संधि', aSounds: 'स् अं ध् इ', b: 'छेद', bSounds: 'छ् ए द् अ', word: 'संधिच्छेद', result: 'च्छ', sub: 'इ + छ → च्छ', audio: 'n7-3' },
        { a: 'अनु', aSounds: 'अ न् उ', b: 'छेद', bSounds: 'छ् ए द् अ', word: 'अनुच्छेद', result: 'च्छ', sub: 'उ + छ → च्छ', audio: 'n7-4' }
      ]
    },
    {
      full: 'म् के बाद क से म तक का कोई व्यंजन आए, तो म् अनुस्वार (◌ं) में बदल जाता है।',
      short: 'म् + क से म तक → ◌ं',
      tube: 'म् + क–म → ◌ं',
      example: 'सम् + कल्प = संकल्प',
      examples: [
        { a: 'सम्', aSounds: 'स् अ म्', b: 'कल्प', bSounds: 'क् अ ल् प् अ', word: 'संकल्प', result: '◌ं + क', sub: 'म् + क → ◌ं', audio: 'n8-1' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'चय', bSounds: 'च् अ य् अ', word: 'संचय', result: '◌ं + च', sub: 'म् + च → ◌ं', audio: 'n8-2' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'तोष', bSounds: 'त् ओ ष् अ', word: 'संतोष', result: '◌ं + त', sub: 'म् + त → ◌ं', audio: 'n8-3' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'बंध', bSounds: 'ब् अं ध् अ', word: 'संबंध', result: '◌ं + ब', sub: 'म् + ब → ◌ं', audio: 'n8-4' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'पूर्ण', bSounds: 'प् ऊ र् ण् अ', word: 'संपूर्ण', result: '◌ं + प', sub: 'म् + प → ◌ं', audio: 'n8-5' }
      ]
    },
    {
      full: 'म् के बाद म आए, तो म दो बार (म्म) लिखा जाता है।',
      short: 'म् + म → म्म',
      tube: 'म् + म → म्म',
      example: 'सम् + मान = सम्मान',
      examples: [
        { a: 'सम्', aSounds: 'स् अ म्', b: 'मान', bSounds: 'म् आ न् अ', word: 'सम्मान', result: 'म्म', sub: 'म् + म → म्म', audio: 'n9-1' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'मति', bSounds: 'म् अ त् इ', word: 'सम्मति', result: 'म्म', sub: 'म् + म → म्म', audio: 'n9-2' }
      ]
    },
    {
      full: 'म् के बाद य, र, ल, व, श, ष, स, ह में से कोई व्यंजन आए, तो म् का अनुस्वार (◌ं) हो जाता है।',
      short: 'म् + य र ल व श ष स ह → ◌ं',
      tube: 'म् + य–ह → ◌ं',
      example: 'सम् + योग = संयोग',
      examples: [
        { a: 'सम्', aSounds: 'स् अ म्', b: 'योग', bSounds: 'य् ओ ग् अ', word: 'संयोग', result: '◌ं + य', sub: 'म् + य → ◌ं', audio: 'n10-1' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'रक्षण', bSounds: 'र् अ क् ष् अ ण् अ', word: 'संरक्षण', result: '◌ं + र', sub: 'म् + र → ◌ं', audio: 'n10-2' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'लग्न', bSounds: 'ल् अ ग् न् अ', word: 'संलग्न', result: '◌ं + ल', sub: 'म् + ल → ◌ं', audio: 'n10-3' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'वाद', bSounds: 'व् आ द् अ', word: 'संवाद', result: '◌ं + व', sub: 'म् + व → ◌ं', audio: 'n10-4' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'शय', bSounds: 'श् अ य् अ', word: 'संशय', result: '◌ं + श', sub: 'म् + श → ◌ं', audio: 'n10-5' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'सार', bSounds: 'स् आ र् अ', word: 'संसार', result: '◌ं + स', sub: 'म् + स → ◌ं', audio: 'n10-6' },
        { a: 'सम्', aSounds: 'स् अ म्', b: 'हार', bSounds: 'ह् आ र् अ', word: 'संहार', result: '◌ं + ह', sub: 'म् + ह → ◌ं', audio: 'n10-7' }
      ]
    },
    {
      full: 'ऋ, र्, ष् के बाद न आए, तो न का ण हो जाता है।',
      short: 'ऋ, र्, ष् के बाद न → ण',
      tube: 'न → ण',
      example: 'परि + नाम = परिणाम',
      examples: [
        { a: 'परि', aSounds: 'प् अ र् इ', b: 'नाम', bSounds: 'न् आ म् अ', word: 'परिणाम', result: 'ण', meets: [2, 0], sub: 'र् + न → ण', audio: 'n11-1' },
        { a: 'प्र', aSounds: 'प् र् अ', b: 'मान', bSounds: 'म् आ न् अ', word: 'प्रमाण', result: 'ण', meets: [1, 2], sub: 'र् + न → ण', audio: 'n11-2' }
      ]
    },
    {
      full: 'स से पहले अ, आ से भिन्न कोई स्वर आए, तो स का ष हो जाता है।',
      short: 'अ, आ से भिन्न स्वर के बाद स → ष',
      tube: 'स → ष',
      example: 'अभि + सेक = अभिषेक',
      examples: [
        { a: 'अभि', aSounds: 'अ भ् इ', b: 'सेक', bSounds: 'स् ए क् अ', word: 'अभिषेक', result: 'ष', sub: 'इ + स → ष', audio: 'n12-1' },
        { a: 'नि', aSounds: 'न् इ', b: 'सिद्ध', bSounds: 'स् इ द् ध् अ', word: 'निषिद्ध', result: 'ष', sub: 'इ + स → ष', audio: 'n12-2' },
        { a: 'सु', aSounds: 'स् उ', b: 'सुप्ति', bSounds: 'स् उ प् त् इ', word: 'सुषुप्ति', result: 'ष', sub: 'उ + स → ष', audio: 'n12-3' }
      ]
    }
  ],

  practice: [
    { word: 'दिग्गज', pair: 'दिक् + गज', rule: 1, audio: 'mix1' },
    { word: 'सज्जन', pair: 'सत् + जन', rule: 4, audio: 'mix2' },
    { word: 'अनुच्छेद', pair: 'अनु + छेद', rule: 7, audio: 'mix3' },
    { word: 'संतोष', pair: 'सम् + तोष', rule: 8, audio: 'mix4' },
    { word: 'परिणाम', pair: 'परि + नाम', rule: 11, audio: 'mix5' },
    { word: 'उद्धार', pair: 'उत् + हार', rule: 6, audio: 'mix6' },
    { word: 'षण्मास', pair: 'षट् + मास', rule: 2, audio: 'mix7' },
    { word: 'सम्मान', pair: 'सम् + मान', rule: 9, audio: 'mix8' },
    { word: 'सद्भावना', pair: 'सत् + भावना', rule: 3, audio: 'mix9' },
    { word: 'अभिषेक', pair: 'अभि + सेक', rule: 12, audio: 'mix10' },
    { word: 'उच्छ्वास', pair: 'उत् + श्वास', rule: 5, audio: 'mix11' },
    { word: 'संसार', pair: 'सम् + सार', rule: 10, audio: 'mix12' },
    { word: 'वाग्दान', pair: 'वाक् + दान', rule: 1, audio: 'mix13' },
    { word: 'उल्लास', pair: 'उत् + लास', rule: 4, audio: 'mix14' },
    { word: 'स्वच्छंद', pair: 'स्व + छंद', rule: 7, audio: 'mix15' },
    { word: 'वाङ्मय', pair: 'वाक् + मय', rule: 2, audio: 'mix16' },
    { word: 'संकल्प', pair: 'सम् + कल्प', rule: 8, audio: 'mix17' },
    { word: 'तद्रूप', pair: 'तत् + रूप', rule: 3, audio: 'mix18' },
    { word: 'प्रमाण', pair: 'प्र + मान', rule: 11, audio: 'mix19' },
    { word: 'संयोग', pair: 'सम् + योग', rule: 10, audio: 'mix20' }
  ],

  about: 'जब किसी स्वर रहित व्यंजन के साथ कोई स्वर या स्वर सहित व्यंजन का मेल होने से जो विकार होता है, उसे व्यंजन संधि कहते हैं। इसके बारह नियम हैं।'
};

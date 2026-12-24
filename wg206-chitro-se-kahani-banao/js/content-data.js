/* Story content, asset paths, and Hindi UI strings for wg206-chitro-se-kahani-banao */
(function () {
  "use strict";

  var UI = {
    title: "चित्रों से कहानी बनाओ",
    version: "b4_wg206_261224_01",
    itext: "चित्र देखो। वाक्य सही जगह रखो।",
    bankLabel: "वाक्य",
    helpLabel: "मदद",
    playStoryLabel: "पूरी कहानी सुनें",
    stopStoryLabel: "कहानी रोकें",
    showAnswer: "उत्तर देखें",
    hideAnswer: "उत्तर छिपाएँ",
    nextExample: "अगला उदाहरण",
    playAgain: "फिर से खेलें",
    celebrateBanner: "बिलकुल सही, बहुत बढ़िया काम! पूरी कहानी सुनें या अगला उदाहरण देखें।",
    finishBanner: "गतिविधि पूरी हुई! बहुत अच्छा, तुमने सातों कहानियाँ देख लीं।",
    speakAriaPrefix: "वाक्य सुनें: ",
    dropAriaEmpty: "चित्र {num} के लिए वाक्य रखने की जगह"
  };

  var STORIES = [
    {
      id: 1,
      sentences: [
        "दीया सड़क पर साइकिल चलाती है।",
        "दीया साइकिल से गिर जाती है।",
        "दीया के घुटने में चोट लगती है।",
        "रियान दीया की मदद करता है।"
      ],
      order: [3, 1, 0, 2],
      images: [
        "./assets/images/01-a.png",
        "./assets/images/01-b.png",
        "./assets/images/01-c.png",
        "./assets/images/01-d.png"
      ],
      audios: [
        "./assets/audio/1-a.mp3",
        "./assets/audio/1-b.mp3",
        "./assets/audio/1-c.mp3",
        "./assets/audio/1-d.mp3"
      ],
      alts: [
        "दीया सड़क पर साइकिल चलाती हुई",
        "दीया साइकिल से गिरती हुई",
        "दीया अपने चोट लगे घुटने को पकड़े हुए",
        "रियान गिरने पर दीया की मदद करता हुआ"
      ]
    },
    {
      id: 2,
      sentences: [
        "आरव मिट्टी में गड्ढा खोदता है।",
        "आरव गड्ढे में बीज डालता है।",
        "आरव बीज को पानी देता है।",
        "मिट्टी से छोटा पौधा निकलता है।"
      ],
      order: [2, 0, 3, 1],
      images: [
        "./assets/images/02-a.png",
        "./assets/images/02-b.png",
        "./assets/images/02-c.png",
        "./assets/images/02-d.png"
      ],
      audios: [
        "./assets/audio/2-a.mp3",
        "./assets/audio/2-b.mp3",
        "./assets/audio/2-c.mp3",
        "./assets/audio/2-d.mp3"
      ],
      alts: [
        "आरव छोटे फावड़े से मिट्टी में गड्ढा खोदता हुआ",
        "आरव मिट्टी के गड्ढे में बीज डालता हुआ",
        "आरव पानी के डिब्बे से बीज को पानी देता हुआ",
        "मिट्टी से निकलता हुआ छोटा हरा पौधा"
      ]
    },
    {
      id: 3,
      sentences: [
        "मीरा मेज़ पर केक रखती है।",
        "मीरा के दोस्त घर आते हैं।",
        "मीरा केक की मोमबत्तियाँ बुझाती है।",
        "मीरा दोस्तों को केक बाँटती है।"
      ],
      order: [1, 3, 0, 2],
      images: [
        "./assets/images/03-a.png",
        "./assets/images/03-b.png",
        "./assets/images/03-c.png",
        "./assets/images/03-d.png"
      ],
      audios: [
        "./assets/audio/3-a.mp3",
        "./assets/audio/3-b.mp3",
        "./assets/audio/3-c.mp3",
        "./assets/audio/3-d.mp3"
      ],
      alts: [
        "मीरा मेज़ पर जन्मदिन का केक रखती हुई",
        "मीरा के दोस्त उपहार लेकर घर आते हुए",
        "मीरा केक की मोमबत्तियाँ बुझाती हुई",
        "मीरा अपने दोस्तों को केक बाँटती हुई"
      ]
    },
    {
      id: 4,
      sentences: [
        "आसमान में काले बादल आते हैं।",
        "सड़क पर तेज़ बारिश होती है।",
        "रोहन अपना नीला छाता खोलता है।",
        "रोहन छाता लेकर घर पहुँचता है।"
      ],
      order: [3, 0, 2, 1],
      images: [
        "./assets/images/04-a.png",
        "./assets/images/04-b.png",
        "./assets/images/04-c.png",
        "./assets/images/04-d.png"
      ],
      audios: [
        "./assets/audio/4-a.mp3",
        "./assets/audio/4-b.mp3",
        "./assets/audio/4-c.mp3",
        "./assets/audio/4-d.mp3"
      ],
      alts: [
        "आसमान में घने काले बादल",
        "सड़क पर तेज़ बारिश होते हुए",
        "रोहन अपना नीला छाता खोलता हुआ",
        "रोहन नीला छाता लेकर घर के दरवाज़े पर पहुँचता हुआ"
      ]
    },
    {
      id: 5,
      sentences: [
        "कबीर छत पर पतंग लाता है।",
        "कबीर पतंग में डोर बाँधता है।",
        "कबीर आसमान में पतंग उड़ाता है।",
        "पतंग एक पेड़ में फँसती है।"
      ],
      order: [2, 0, 3, 1],
      images: [
        "./assets/images/05-a.png",
        "./assets/images/05-b.png",
        "./assets/images/05-c.png",
        "./assets/images/05-d.png"
      ],
      audios: [
        "./assets/audio/5-a.mp3",
        "./assets/audio/5-b.mp3",
        "./assets/audio/5-c.mp3",
        "./assets/audio/5-d.mp3"
      ],
      alts: [
        "कबीर पतंग और डोर लेकर छत पर आता हुआ",
        "कबीर पतंग में डोर बाँधता हुआ",
        "कबीर आसमान में रंग-बिरंगी पतंग उड़ाता हुआ",
        "पेड़ की टहनियों में फँसी हुई पतंग"
      ]
    },
    {
      id: 6,
      sentences: [
        "माँ सिया को नई किताब देती हैं।",
        "सिया किताब के चित्र देखती है।",
        "सिया किताब की कहानी पढ़ती है।",
        "सिया माँ को कहानी सुनाती है।"
      ],
      order: [3, 1, 0, 2],
      images: [
        "./assets/images/06-a.png",
        "./assets/images/06-b.png",
        "./assets/images/06-c.png",
        "./assets/images/06-d.png"
      ],
      audios: [
        "./assets/audio/6-a.mp3",
        "./assets/audio/6-b.mp3",
        "./assets/audio/6-c.mp3",
        "./assets/audio/6-d.mp3"
      ],
      alts: [
        "माँ मुस्कुराते हुए सिया को नई किताब देती हुई",
        "सिया किताब खोलकर चित्र देखती हुई",
        "सिया ध्यान से किताब की कहानी पढ़ती हुई",
        "सिया खुश होकर माँ को कहानी सुनाती हुई"
      ]
    },
    {
      id: 7,
      sentences: [
        "रियान आरव की ओर गेंद फेंकता है।",
        "आरव बल्ले से गेंद मारता है।",
        "गेंद हवा में दूर जाती है।",
        "रियान दौड़कर गेंद पकड़ता है।"
      ],
      order: [1, 3, 0, 2],
      images: [
        "./assets/images/07-a.png",
        "./assets/images/07-b.png",
        "./assets/images/07-c.png",
        "./assets/images/07-d.png"
      ],
      audios: [
        "./assets/audio/7-a.mp3",
        "./assets/audio/7-b.mp3",
        "./assets/audio/7-c.mp3",
        "./assets/audio/7-d.mp3"
      ],
      alts: [
        "रियान मैदान में आरव की ओर गेंद फेंकता हुआ",
        "आरव बल्ले से गेंद मारता हुआ",
        "गेंद हवा में ऊँची और दूर जाती हुई",
        "रियान दौड़कर गेंद पकड़ता हुआ"
      ]
    }
  ];

  window.WG206_DATA = {
    UI: UI,
    STORIES: STORIES
  };
})();

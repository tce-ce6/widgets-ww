/* All text and data for the widget (no logic here). */
window.WIDGET_DATA = {
  itext: "सही क्रम में शब्द चुनो। बंदर को आम तक पहुँचाओ।",
  // Path of the i-text voice-over, e.g. "./assets/audio/itext.mp3".
  // While it is empty, the browser's Hindi voice reads the i-text.
  itextAudio: "",

  labels: {
    showAnswer: "उत्तर देखें",
    hideAnswer: "उत्तर छिपाएँ",
    example: "उदाहरण",
    done: "पूरा हुआ"
  },

  sfx: {
    correct: "./assets/audio/correct.mp3",
    wrong: "./assets/audio/incorrect.mp3",
    eat: "./assets/audio/mango-eating.mp3",
    complete: "./assets/audio/final-answer.mp3"
  },

  // Examples run in one flow: 3-word sentences, then 4-word, then 5-word.
  // Each example lists every accepted word order; उत्तर देखें uses the first
  // one that fits the words already placed.
  items: [
    [["चिड़िया", "उड़", "गई"]],
    [["बिल्ली", "सो", "गई"]],
    [["फूल", "खिल", "गया"]],
    [["मोर", "नाचता", "है"]],
    [["मैं", "पढ़ता", "हूँ"]],
    [["बंदर", "आम", "खाता", "है"]],
    [["गाय", "घास", "चरती", "है"]],
    [["माँ", "खाना", "बनाती", "है"]],
    [["बच्चे", "पतंग", "उड़ाते", "हैं"]],
    [["किसान", "खेत", "जोतता", "है"]],
    [["मछली", "पानी", "में", "तैरती", "है"], ["पानी", "में", "मछली", "तैरती", "है"]],
    [["चिड़िया", "पेड़", "पर", "बैठी", "है"], ["पेड़", "पर", "चिड़िया", "बैठी", "है"]],
    [["दादी", "मुझे", "कहानी", "सुनाती", "हैं"], ["मुझे", "दादी", "कहानी", "सुनाती", "हैं"]],
    [["बच्चे", "कक्षा", "में", "पढ़ते", "हैं"], ["कक्षा", "में", "बच्चे", "पढ़ते", "हैं"]],
    [["तोता", "हरी", "मिर्च", "खाता", "है"]]
  ]
};

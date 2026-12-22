/* All text for Word Dominoes (wg259), copied from reference/en_en_07_wg259/en_en_07_wg259.docx. No logic here. */
window.WIDGET_DATA = {
  intro: {
    // Display only. Salt and pepper is not part of the game.
    dominoes: [
      { first: "salt", join: "and", second: "pepper" },
      { first: "make", join: "or", second: "break" }
    ],
    lines: [
      "Some words always travel together, in the same order.",
      "We say salt and pepper, never pepper and salt.",
      "These are called binomial pairs. Match each pair,",
      "then work out what it really means."
    ],
    start: "Start the game"
  },

  steps: ["Match 1", "Meanings 1", "Match 2", "Meanings 2"],

  match: {
    itext: "Match the halves. Tap a word, then tap the domino it completes.",
    tray: "Partner words",
    complete: "Board complete! Now, what do these pairs mean?",
    next: "Find the meanings"
  },

  meaning: {
    itext: "Find the meaning. What does the underlined pair mean in this sentence?",
    prompt: "Pick the closest meaning.",
    retry: "Not quite. Read the whole sentence again and try another option.",
    // Label by the number of wrong options tapped: 0, 1 or 2.
    labels: ["Spot on!", "Got it on the second try.", "Here’s the answer."],
    nextSentence: "Next sentence",
    nextBoard: "Show the next board",
    finalScore: "See the final score"
  },

  end: {
    messages: [
      { min: 0.9, text: "Excellent! You know your pairs inside out." },
      { min: 0.7, text: "Well done! Play again to get the last few pairs right." },
      { min: 0.5, text: "A good start. Play again to lock the pairs in." },
      { min: 0, text: "These pairs take practice. Play again and see how many stick." }
    ],
    matching: "Matching",
    meanings: "Meanings",
    playNew: "Play new pairs",
    allPlayed: "You have now played all 24 pairs.",
    playAgain: "Play again"
  },

  // First words of pairs that must never share a board: "now and again" is also a valid pair.
  keepApart: ["now", "time"],

  // [ ] marks the underlined pair in each sentence.
  pairs: [
    {
      first: "wear", join: "and", second: "tear",
      sentence: "After ten years of daily use, Joel’s bicycle showed plenty of [wear and tear].",
      answer: "damage from everyday use",
      others: ["rips in the seat cover", "dirt from rainy rides"],
      feedback: "‘Wear and tear’ is the slow damage that comes from using something regularly."
    },
    {
      first: "odds", join: "and", second: "ends",
      sentence: "Tenzin keeps his [odds and ends] in an old shoebox under his bed.",
      answer: "small items of different kinds",
      others: ["strange and unusual objects", "things he plans to throw away"],
      feedback: "‘Odds and ends’ are small, mixed items that don’t belong to any one group."
    },
    {
      first: "by", join: "and", second: "large",
      sentence: "[By and large], the students enjoyed the Class 7 picnic, though a few complained about the rain.",
      answer: "on the whole",
      others: ["by a large margin", "in every way"],
      feedback: "‘By and large’ means on the whole, so most students enjoyed the picnic even if a few did not."
    },
    {
      first: "few", join: "and", second: "far between",
      sentence: "Good bookshops are [few and far between] in Meher’s small town.",
      answer: "rare and hard to find",
      others: ["located far from the centre", "small and poorly stocked"],
      feedback: "Things that are ‘few and far between’ are rare."
    },
    {
      first: "part", join: "and", second: "parcel",
      sentence: "Getting minor knocks and bruises is [part and parcel] of being an athlete.",
      answer: "an unavoidable part",
      others: ["a common but avoidable risk", "a minor detail"],
      feedback: "‘Part and parcel’ means a natural part of something that cannot be avoided."
    },
    {
      first: "high", join: "and", second: "dry",
      sentence: "The bride was left [high and dry] when the make-up artist pulled out of the wedding at the last minute.",
      answer: "stranded without help",
      others: ["angry and upset", "made to wait for hours"],
      feedback: "To be left ‘high and dry’ is to be stranded without help. The phrase comes from ships stuck on the shore when the tide goes out."
    },
    {
      first: "pros", join: "and", second: "cons",
      sentence: "The teacher urged her students to weigh up the [pros and cons] of each stream before choosing one after Class 10.",
      answer: "advantages and disadvantages",
      others: ["opinions of the experts", "entry requirements"],
      feedback: "‘Pros’ are points in favour and ‘cons’ are points against."
    },
    {
      first: "sick", join: "and", second: "tired",
      sentence: "Anjali was [sick and tired] of hearing the same excuse every day.",
      answer: "fed up with",
      others: ["made ill and weary by", "a little disappointed by"],
      feedback: "Here ‘sick and tired’ has nothing to do with illness. It means annoyed and fed up."
    },
    {
      first: "time", join: "and", second: "again",
      sentence: "The coach reminded us [time and again] to warm up before every match.",
      answer: "repeatedly",
      others: ["at the right time", "once again"],
      feedback: "‘Time and again’ means on many separate occasions."
    },
    {
      first: "hale", join: "and", second: "hearty",
      sentence: "At ninety, Mr D’Souza is still [hale and hearty] and walks to the market every morning.",
      answer: "strong and healthy",
      others: ["cheerful and talkative", "kind and generous"],
      feedback: "Someone who is ‘hale and hearty’ is strong and in good health, especially in old age."
    },
    {
      first: "make", join: "or", second: "break",
      sentence: "The audition was [make or break] for Nikhil; if he failed, he would have no other chance to join the choir.",
      answer: "decisive for his success",
      others: ["likely to end in failure", "harder than he expected"],
      feedback: "A ‘make or break’ moment decides whether something succeeds or fails."
    },
    {
      first: "give", join: "and", second: "take",
      sentence: "A group project only works if there is some [give and take] between the members.",
      answer: "willingness to compromise",
      others: ["sharing of materials", "equal division of work"],
      feedback: "‘Give and take’ means each person gives way a little so that everyone can agree."
    },
    {
      first: "hustle", join: "and", second: "bustle",
      sentence: "During her quiet holiday in the hills, Zoya missed the [hustle and bustle] of the city.",
      answer: "busy, noisy activity",
      others: ["pushing and shoving of crowds", "bright lights and tall buildings"],
      feedback: "‘Hustle and bustle’ is the lively, crowded activity of a busy place."
    },
    {
      first: "hard", join: "and", second: "fast",
      sentence: "There are no [hard and fast] rules for writing a good story; every writer works differently.",
      answer: "fixed and definite",
      others: ["quick and easy", "difficult and strict"],
      feedback: "‘Hard and fast’ rules are fixed and cannot be changed. Here, ‘fast’ means firm, not quick."
    },
    {
      first: "cut", join: "and", second: "dried",
      sentence: "The rules for the inter-house debate are [cut and dried], so there is little to argue about.",
      answer: "clear and settled",
      others: ["old and out of date", "strict and unfair"],
      feedback: "If something is ‘cut and dried’, it is already settled and leaves no room for doubt."
    },
    {
      first: "heart", join: "and", second: "soul",
      sentence: "Ms Menon put her [heart and soul] into directing the school’s annual play.",
      answer: "all her energy and enthusiasm",
      others: ["her deepest feelings and secrets", "a great deal of time"],
      feedback: "To put your ‘heart and soul’ into something is to give it all your energy and enthusiasm."
    },
    {
      first: "hit", join: "and", second: "miss",
      sentence: "The coffee at our neighbourhood café is [hit and miss], so we never quite know what we’ll get.",
      answer: "sometimes good, sometimes bad",
      others: ["always disappointing", "a big hit with everyone"],
      feedback: "Something ‘hit and miss’ is sometimes good and sometimes bad, so you can’t rely on it."
    },
    {
      first: "sink", join: "or", second: "swim",
      sentence: "Mary knew no English when she moved to the city; she was left to [sink or swim].",
      answer: "manage on her own, without help",
      others: ["struggle until someone helped her", "give up and go back home"],
      feedback: "Someone left to ‘sink or swim’ must manage without help, succeeding or failing by their own efforts."
    },
    {
      first: "now", join: "and", second: "then",
      sentence: "Kiran’s grandmother still writes to her old school friends [now and then].",
      answer: "from time to time",
      others: ["quite often", "straight away"],
      feedback: "‘Now and then’ means occasionally, but not regularly."
    },
    {
      first: "rise", join: "and", second: "shine",
      sentence: "‘[Rise and shine]!’ called Mr Banerjee, pulling open the curtains on the first morning of camp.",
      answer: "wake up and get out of bed",
      others: ["stand up and look your best", "come out and watch the sunrise"],
      feedback: "‘Rise and shine’ is a cheerful way of telling someone to wake up and get up."
    },
    {
      first: "black", join: "and", second: "blue",
      sentence: "After tripping on the football field, Neil’s knee was [black and blue] for a week.",
      answer: "badly bruised",
      others: ["covered in mud", "wrapped in a bandage"],
      feedback: "Skin that is ‘black and blue’ is covered in dark bruises."
    },
    {
      first: "more", join: "or", second: "less",
      sentence: "Ayesha has [more or less] finished her science model; only the labels are left to add.",
      answer: "almost",
      others: ["only partly", "completely"],
      feedback: "‘More or less’ means almost or nearly."
    },
    {
      first: "sooner", join: "or", second: "later",
      sentence: "[Sooner or later], Priya will have to tell her parents about the broken vase.",
      answer: "at some point",
      others: ["as soon as possible", "much later on"],
      feedback: "‘Sooner or later’ means at some time in the future, even if not right away."
    },
    {
      first: "spick", join: "and", second: "span",
      sentence: "Before the guests arrived, Dad made sure the living room was [spick and span].",
      answer: "spotlessly clean and tidy",
      others: ["freshly painted", "beautifully decorated"],
      feedback: "Something ‘spick and span’ is spotlessly clean and neat."
    }
  ]
};

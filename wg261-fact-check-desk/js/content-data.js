/* All text for Fact Check Desk (wg261). No logic here.
   Reports, claims and feedback: reference/en_el_7_wg261/en_el_7_wg261.docx
   Hints: reference/en_el_7_wg261/fact-check-desk.html (the Word file gives only one example)
   Case-file labels: en_el_7_wg261.xd */
window.WIDGET_DATA = {
  intro: {
    itext: "Read the report. Call it True or False. Click the sentence to show proof.",
    start: "Open the case"
  },

  play: {
    caseFile: "CASE FILE #",
    report: "The report",
    claim: "Claim",
    yes: "True",
    no: "False",
    proof: "Now find the proof. Highlight the line that proves it.",
    check: "Check it",
    readAloud: "Read aloud",
    stopReading: "Stop reading"
  },

  result: {
    correct: { title: "Correct — verified!" },
    wrongProof: { title: "Right answer! But that line doesn’t prove it.", text: "Find the line that shows it." },
    wrongAnswer: { title: "Good line to check!", text: "Now look again: is the claim true or false?" },
    wrongBoth: { title: "Not quite.", text: "Read the report again, slowly." },
    reveal: { title: "Here’s the answer.", text: "This claim is “{answer}”." },
    yourAnswer: "Your answer",
    yourProof: "Your proof",
    hint: "Hint:",
    retry: "Try again",
    nextClaim: "Next claim",
    closeCase: "Close the case"
  },

  summary: {
    stamp: "CASE CLOSED",
    stars: "{n} of {max} stars",
    firstTry: "{n} of {max} right on the first try",
    next: "Next case"
  },

  end: {
    stamp: "ALL CASES CLOSED",
    caseLabel: "Case",
    rank: "Reporter rank:",
    // Share of all stars needed for each rank.
    ranks: [
      { min: 0.85, name: "Editor" },
      { min: 0.6, name: "Reporter" },
      { min: 0, name: "Cub Reporter" }
    ],
    again: "Play again"
  },

  // answer: is the claim true? proof: line numbers that prove it (any one is accepted).
  reports: [
    {
      title: "Green Lake Clean-Up", level: "Level 1 · Rookie",
      lines: [
        "On Saturday morning, sixty students met at Green Lake.",
        "They came to pick up the plastic bottles and bags on the shore.",
        "The clean-up was Class 7’s idea, after they studied pollution.",
        "By lunchtime, they had filled forty big bags with trash.",
        "The city sent a truck to take the trash away to be recycled.",
        "“The lake looks better already,” said Meera from Class 7.",
        "The school will clean the lake again every three months."
      ],
      claims: [
        {
          text: "The clean-up was Class 7’s idea.", answer: true, proof: [3],
          hint: "Whose idea was the clean-up?",
          why: "Line 3 says the clean-up was Class 7’s idea."
        },
        {
          text: "The students worked at the lake at night.", answer: false, proof: [1],
          hint: "When did the students go to the lake?",
          why: "Line 1 says they met on Saturday morning, not at night."
        },
        {
          text: "The trash was taken away to be recycled.", answer: true, proof: [5],
          hint: "What did the city’s truck do?",
          why: "Line 5 says the truck took the trash away to be recycled."
        }
      ]
    },
    {
      title: "The New School Library", level: "Level 1 · Rookie",
      lines: [
        "The new library at Hill View School opened last Monday.",
        "It has more than three thousand books on open shelves.",
        "Students in Grades 6 to 8 can borrow two books at a time.",
        "Each book can be kept for two weeks before it must be returned.",
        "A quiet reading corner has been set up near the window.",
        "The library stays open until five o’clock on school days.",
        "“I come here every lunch break now,” said Arav, a Grade 6 student."
      ],
      claims: [
        {
          text: "Students can borrow two books at a time.", answer: true, proof: [3],
          hint: "How many books can a student borrow?",
          why: "Line 3 says students in Grades 6 to 8 can borrow two books at a time."
        },
        {
          text: "The library is only for Grade 8 students.", answer: false, proof: [3],
          hint: "Who is allowed to use the library?",
          why: "Line 3 says Grades 6 to 8 can use it, not only Grade 8."
        },
        {
          text: "A borrowed book must be returned after two weeks.", answer: true, proof: [4],
          hint: "How long can a book be kept?",
          why: "Line 4 says each book can be kept for two weeks before it must be returned."
        }
      ]
    },
    {
      title: "The School Garden", level: "Level 2 · Reporter",
      lines: [
        "Last year, Grade 7 turned the empty plot behind the canteen into a garden.",
        "They planted tomatoes, spinach and marigolds in neat rows.",
        "Because the soil was poor, the students added compost from kitchen waste.",
        "The marigolds were planted at the edges to keep harmful insects away.",
        "Within three months, the first tomatoes were ready to pick.",
        "The vegetables are now used in the school kitchen on Fridays.",
        "The garden club meets every Wednesday after class."
      ],
      claims: [
        {
          text: "The students added compost because the soil was poor.", answer: true, proof: [3],
          hint: "Why did they add compost?",
          why: "Line 3 says they added compost because the soil was poor."
        },
        {
          text: "The marigolds were grown to be sold for money.", answer: false, proof: [4],
          hint: "Why were the marigolds planted?",
          why: "Line 4 says the marigolds were planted to keep harmful insects away, not to be sold."
        },
        {
          text: "The garden club meets on Fridays.", answer: false, proof: [7],
          hint: "Which day does the club meet?",
          why: "Line 7 says the club meets on Wednesdays. Fridays (line 6) is when the vegetables are used in the kitchen."
        }
      ]
    },
    {
      title: "The Lost Phone", level: "Level 4 · Editor (Challenge)",
      lines: [
        "On Tuesday, Riya found a phone on the bus to school.",
        "The screen was cracked, but the phone still switched on.",
        "She handed it to the class teacher as soon as she reached school.",
        "The teacher announced the lost phone in every classroom that morning.",
        "By the afternoon, a Grade 8 boy named Kabir had claimed it.",
        "“I thought I would never see it again,” Kabir said with a smile.",
        "The principal thanked Riya for being honest."
      ],
      claims: [
        {
          text: "Riya kept the phone for herself.", answer: false, proof: [3],
          hint: "What did Riya do with the phone?",
          why: "Line 3 says she handed it to the class teacher as soon as she reached school."
        },
        {
          text: "The phone was broken and could not be switched on.", answer: false, proof: [2],
          hint: "Did the phone work?",
          why: "Trap: line 2 says the screen was cracked but the phone still switched on. “Cracked” does not mean it stopped working."
        },
        {
          text: "Kabir got his phone back on the same day it was found.", answer: true, proof: [1, 5],
          hint: "When was the phone found, and when was it claimed?",
          why: "Line 1 says Riya found it on Tuesday and line 5 says Kabir claimed it by that afternoon — the same day."
        }
      ]
    }
  ]
};

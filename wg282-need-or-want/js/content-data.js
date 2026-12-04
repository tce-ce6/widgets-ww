// Content for "Need or Want? It Depends" (from en_eco_9_wg282.docx and XD artboards).
// All copy, amounts, answers, and screen order live here. Interaction logic lives in script.js.
window.WIDGET_INFO = {
  "title": "Need or Want? It Depends",
  "subtitle": "",
  "insight": "<dl><dt>Need</dt><dd>Something a person cannot do without for health, safety, education or earning.</dd><dt>Want</dt><dd>Something that is nice to have but can be done without.</dd><dt>Income</dt><dd>Money a family receives for work done or services given.</dd><dt>Priority</dt><dd>What you decide to pay for first when money is limited.</dd><dt>Postpone</dt><dd>To put off a purchase until later.</dd><dt>Recurring cost</dt><dd>A cost that repeats, for example every month.</dd><dt>Emergency savings</dt><dd>Money kept aside for sudden needs.</dd></dl>"
};

window.WIDGET_SCREENS = [
  {
    "t": "context",
    "scene": [
      "papa",
      "mummy",
      "dadi",
      "ria",
      "roy"
    ],
    "chips": [
      "Income: ₹40,000 a month"
    ],
    "who": "Ria’s family earns ₹40,000 a month. Papa works at a press, and Mummy sews clothes at home to earn.",
    "job": "Help the family decide what matters most.",
    "learn": "Judge what the family suggests, count the real cost, and plan when income falls."
  },
  {
    "t": "ex",
    "icon": "scooter",
    "title": "A worked example: judging two suggestions",
    "sit": "<p>The family must save <b>₹3,600</b> this year.</p><p>Roy suggests: “Keep the music app. It is only ₹300 a month.”</p><p>Dadi suggests: “Stop servicing the scooter. The service costs ₹600, and the scooter still runs.”</p>",
    "steps": [
      "Name each item and sort it. The music app is a want. Servicing the scooter is a need, because Papa rides it to work.",
      "Turn small monthly amounts into a year. ₹300 a month is ₹300 × 12 = ₹3,600, which covers the whole saving.",
      "Count the cost of not paying. Skipping the ₹600 service saves little now, but a breakdown can cost ₹3,000 and stop Papa working.",
      "Judge each reason. “It is only ₹300 a month” ignores the yearly total. “The scooter still runs” ignores the later cost. Neither reason is strong.",
      "Decide: cancel the music app, because it is a want and covers the saving, and keep servicing the scooter.",
      "If income falls, protect the needs and a small savings buffer first. Then cut wants until the plan fits again."
    ]
  },
  {
    "t": "pick",
    "q": "Mummy’s orders may stay low, so the family wants to save ₹15,000 over the next 12 months.",
    "instruct": "1. Cards show what each spend costs every month, or once. The meter counts the saving over the whole year.<br>2. Tap a spend to cut it for the year. Tap again to put it back.<br>3. Free ₹15,000 without harming the family, then press “Check my answer”.",
    "target": 15000,
    "meter": "Saved over 12 months",
    "items": [
      {
        "id": 0,
        "name": "Groceries",
        "annualAmount": 108000,
        "displayCost": "₹9,000 a month",
        "frequency": "monthly",
        "icon": "basket",
        "k": "need",
        "cons": "Less food at home affects everyone’s health."
      },
      {
        "id": 1,
        "name": "Electricity and water",
        "annualAmount": 30000,
        "displayCost": "₹2,500 a month",
        "frequency": "monthly",
        "icon": "bolt",
        "k": "need",
        "cons": "The connection can be cut, and the reconnection fee costs more than the bill."
      },
      {
        "id": 2,
        "name": "Dadi’s medicines",
        "annualAmount": 14400,
        "displayCost": "₹1,200 a month",
        "frequency": "monthly",
        "icon": "health",
        "k": "need",
        "cons": "Skipping them risks another health scare and a bigger bill."
      },
      {
        "id": 3,
        "name": "Mummy’s cloth and thread",
        "annualAmount": 24000,
        "displayCost": "₹2,000 a month",
        "frequency": "monthly",
        "icon": "thread",
        "k": "need",
        "cons": "Mummy gets fewer sewing orders, so the family’s income falls further."
      },
      {
        "id": 4,
        "name": "Streaming subscriptions",
        "annualAmount": 9600,
        "displayCost": "₹800 a month",
        "frequency": "monthly",
        "icon": "laptop",
        "k": "want"
      },
      {
        "id": 5,
        "name": "Cable TV package",
        "annualAmount": 6000,
        "displayCost": "₹500 a month",
        "frequency": "monthly",
        "icon": "tv",
        "k": "want"
      },
      {
        "id": 6,
        "name": "Game pass",
        "annualAmount": 4800,
        "displayCost": "₹400 a month",
        "frequency": "monthly",
        "icon": "game",
        "k": "want"
      },
      {
        "id": 7,
        "name": "Festival clothes",
        "annualAmount": 3000,
        "displayCost": "₹3,000 once",
        "frequency": "once",
        "icon": "shirt",
        "k": "want"
      },
      {
        "id": 8,
        "name": "Weekend trip",
        "annualAmount": 2000,
        "displayCost": "₹2,000 once",
        "frequency": "once",
        "icon": "bus",
        "k": "want"
      },
      {
        "id": 9,
        "name": "New curtains",
        "annualAmount": 2500,
        "displayCost": "₹2,500 once",
        "frequency": "once",
        "icon": "house",
        "k": "want"
      }
    ],
    "sample": [
      4,
      5
    ],
    "sampleText": "Streaming subscriptions (₹9,600 a year) and the cable TV package (₹6,000 a year) free ₹15,600. All three one-time wants together free only ₹7,500.",
    "okText": "The saving is covered and no need was touched. Small monthly spends add up: ₹800 a month is ₹9,600 in a year.",
    "taskId": "task-1",
    "taskNumber": 1,
    "instructionLabel": "Do this"
  },
  {
    "t": "mc",
    "q": "Should the family skip Dadi’s medicines to save ₹1,200?",
    "instruct": "Read what Roy suggests. Choose the best answer.",
    "ctx": [
      [
        "Medicines for a month",
        "₹1,200"
      ],
      [
        "Hospital stay if Dadi falls ill",
        "₹8,000"
      ]
    ],
    "quote": {
      "who": "Roy",
      "icon": "health",
      "text": "Dadi says she feels fine. Let us skip her medicines this month and save ₹1,200."
    },
    "opts": [
      {
        "t": "Skip them this month. If Dadi falls ill, the family can borrow for the hospital bill then.",
        "why": "Borrowing for a bill that could have been avoided adds debt. Medicines are a health need and come first."
      },
      {
        "t": "Skip them this month, because ₹1,200 is too small an amount to matter.",
        "why": "The amount is not the issue. The risk to Dadi’s health and the larger bill are."
      },
      {
        "t": "Keep buying them, because ₹1,200 is small next to an ₹8,000 hospital bill.",
        "best": true,
        "why": "The medicines cost far less than the illness they prevent. Not paying can cost more than paying."
      },
      {
        "t": "Halve the dose to save ₹600, because half the medicine should still help.",
        "why": "The dose is set by the doctor. Taking less can leave Dadi unprotected and lead to the same larger bill."
      }
    ],
    "taskId": "task-2",
    "taskNumber": 2,
    "instructionLabel": "Do this"
  },
  {
    "t": "mc",
    "q": "Which reason best shows that the scooter repair is a need?",
    "instruct": "Read the four reasons. Choose the strongest.",
    "ctx": [
      [
        "Scooter repair",
        "₹4,500"
      ],
      [
        "Papa rides it to the press",
        "every working day"
      ]
    ],
    "opts": [
      {
        "t": "Roy: A repaired scooter will look much better than the old one.",
        "why": "Looks do not make something essential. This reason is only about appearance."
      },
      {
        "t": "Dadi: The neighbours repaired their scooter last week, so we should too.",
        "why": "What others do does not decide what this family needs."
      },
      {
        "t": "Papa: I ride it to the press every day, and that work earns our income.",
        "best": true,
        "why": "The scooter is essential for earning, so the repair is a need. This reason is about the family’s own situation."
      },
      {
        "t": "Mummy: The repair is a one-time cost, so it will not matter very much.",
        "why": "A one-time cost is still a cost. Being rare or small does not make something a need."
      }
    ],
    "taskId": "task-3",
    "taskNumber": 3,
    "instructionLabel": "Do this"
  },
  {
    "t": "mc",
    "q": "What should Mummy do about the broken machine?",
    "instruct": "Read what Mummy suggests. Choose the best answer.",
    "ctx": [
      [
        "Repair now",
        "₹1,500"
      ],
      [
        "Orders lost if she waits a month",
        "₹6,000"
      ],
      [
        "Money available",
        "₹2,000"
      ]
    ],
    "quote": {
      "who": "Mummy",
      "icon": "thread",
      "text": "The machine has stopped. Let us wait a month and repair it after the festival."
    },
    "opts": [
      {
        "t": "Wait a month, because the repair will cost the same price later.",
        "why": "The price stays the same, but the orders lost while waiting do not come back. Waiting costs about ₹6,000."
      },
      {
        "t": "Repair it now, because waiting costs far more in lost orders than the repair.",
        "best": true,
        "why": "The machine earns the family’s income. Paying ₹1,500 now avoids losing about ₹6,000."
      },
      {
        "t": "Wait a month and spend the ₹2,000 on festival gifts in the meantime.",
        "why": "Gifts are a want. The machine earns the family’s income and comes first."
      },
      {
        "t": "Repair it now and borrow ₹8,000 for a second machine, so that orders never stop.",
        "why": "A second machine is not needed, and borrowing adds a bill the family may struggle to repay."
      }
    ],
    "taskId": "task-4",
    "taskNumber": 4,
    "instructionLabel": "Do this"
  },
  {
    "t": "mc",
    "q": "Which reason is strongest for cancelling the streaming subscriptions?",
    "instruct": "Read the four reasons. Choose the strongest.",
    "ctx": [
      [
        "Streaming subscriptions",
        "₹800 a month"
      ],
      [
        "Saving needed this year",
        "₹9,000"
      ]
    ],
    "opts": [
      {
        "t": "Roy: Keep them. ₹800 is a small amount, so it will not hurt the budget.",
        "why": "A small monthly amount repeats every month. ₹800 a month is ₹9,600 in a year."
      },
      {
        "t": "Papa: Keep them. Everyone in Roy’s class has them, so he should too.",
        "why": "Many people having something does not make it a need."
      },
      {
        "t": "Dadi: Cancel them. ₹800 a month is ₹9,600 a year, and we can manage without.",
        "best": true,
        "why": "The yearly total is the real cost, and streaming is a want, so cancelling it saves money without harm."
      },
      {
        "t": "Ria: Keep them until after the festival, because a festival comes only once a year.",
        "why": "A festival does not make streaming a need, and it does not explain why the family should keep paying."
      }
    ],
    "taskId": "task-5",
    "taskNumber": 5,
    "instructionLabel": "Do this"
  },
  {
    "t": "alloc",
    "q": "Mummy’s sewing orders have fallen, so this month’s income is ₹34,000. Last month’s plan no longer fits. Rebuild it.",
    "instruct": "1. Move money with + and -.<br>2. Meet every check on the right.<br>3. Press “Check my answer”.",
    "income": 34000,
    "step": 100,
    "fixed": [
      {
        "n": "Rent",
        "a": 10000
      },
      {
        "n": "School fees",
        "a": 4000
      }
    ],
    "lines": [
      {
        "k": "groc",
        "n": "Groceries",
        "icon": "basket",
        "c": 1,
        "start": 9000,
        "min": 9000
      },
      {
        "k": "elec",
        "n": "Electricity and water",
        "icon": "bolt",
        "c": 3,
        "start": 2500,
        "min": 2500
      },
      {
        "k": "med",
        "n": "Dadi’s medicines",
        "icon": "health",
        "c": 4,
        "start": 1200,
        "min": 1200
      },
      {
        "k": "cloth",
        "n": "Mummy’s cloth and thread",
        "icon": "thread",
        "c": 5,
        "start": 2000,
        "min": 2000
      },
      {
        "k": "fest",
        "n": "Festival clothes",
        "icon": "shirt",
        "c": 2,
        "start": 2500,
        "note": "Dadi’s wish. A want."
      },
      {
        "k": "trip",
        "n": "Weekend trip",
        "icon": "bus",
        "c": 6,
        "start": 2000,
        "note": "Papa’s wish. A want."
      },
      {
        "k": "save",
        "n": "Emergency savings",
        "icon": "jar",
        "c": 7,
        "start": 4500,
        "note": "Ria’s idea. Keep at least ₹2,000."
      }
    ],
    "sample": {
      "groc": 9000,
      "elec": 2500,
      "med": 1200,
      "cloth": 2000,
      "fest": 1500,
      "trip": 1500,
      "save": 2000
    },
    "sampleText": "One workable plan: every need at its minimum, ₹2,000 kept as savings and ₹3,000 for the two wants. Other plans work too.",
    "okText": "The plan fits the lower income, covers every need and keeps a savings buffer.",
    "taskId": "task-6",
    "taskNumber": 6,
    "instructionLabel": "Do this"
  },
  {
    "t": "end",
    "scene": [
      "papa",
      "mummy",
      "dadi",
      "ria",
      "roy"
    ],
    "title": "Priorities decide what gets paid first",
    "points": [
      "Check every suggestion twice: is the item a need or a want, and what happens if the family goes ahead with it?",
      "Judge by the reason, not by the amount. These reasons are weak: it is only a small amount, it is a one-time cost, it comes only once a year, many people have one. None of them turns a want into a need.",
      "Needs are paid before wants. Only wants can wait.",
      "A small monthly cost repeats. Multiply it by 12 to see what it costs in a year, and compare it with one-time costs.",
      "Not paying can cost more than paying. Compare the saving now with the bill or the lost income it may cause later.",
      "A tool that helps earn is a need while it is broken and the family depends on it. Delaying its repair costs income.",
      "Borrowing for a want does not make it a need. It only adds a new bill.",
      "When income falls, rebuild the plan from the needs outwards: protect the needs and a small savings buffer first, then cut wants until the plan fits."
    ],
    "answers": [
      "Cut the streaming subscriptions and cable package. Together they free &#8377;15,600 a year without cutting a need.",
      "Keep Dadi&#8217;s medicines. The &#8377;1,200 cost is much lower than a possible &#8377;8,000 hospital bill.",
      "Repair the scooter because Papa relies on it to get to work and earn income.",
      "Repair Mummy&#8217;s sewing machine now. Spending &#8377;1,500 avoids about &#8377;6,000 in lost orders.",
      "Cancel streaming subscriptions. They are a want and cost &#8377;9,600 over a year.",
      "When income falls, protect every need, keep at least &#8377;2,000 in emergency savings, and limit the two wants to &#8377;3,000 together."
    ],
    "lines": [
      "Think of something at home that is a need for one person but a want for another. What makes the difference?"
    ]
  }
];

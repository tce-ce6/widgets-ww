/* Verbatim copy and scenario data for wg347 (Jurisdiction: The Supreme Court). */
window.WIDGET_DATA = {
  intro: {
    itext: 'Tap each jurisdiction to read what it means. When ready, tap Begin.',
    begin: 'Begin',
    tabs: [
      {
        key: 'original',
        label: 'ORIGINAL',
        desc: 'Two states or the Centre and a state bring their dispute directly to the Supreme Court.'
      },
      {
        key: 'appellate',
        label: 'APPELLATE',
        desc: 'The Supreme Court reviews a lower court judgment when someone believes it was wrong.'
      },
      {
        key: 'writ',
        label: 'WRIT',
        desc: 'A citizen whose fundamental right is violated can petition the Supreme Court directly for a remedy.'
      },
      {
        key: 'advisory',
        label: 'ADVISORY',
        desc: 'The President refers a legal question to the Supreme Court and receives an opinion, not a verdict.'
      }
    ]
  },

  caseUi: {
    itext: 'Tap a chip, then tap the right field to place it.',
    tapPlaceholder: 'Tap to place',
    fields: [
      { id: 'drop1', label: 'Parties', prompt: 'Who are the parties?' },
      { id: 'drop2', label: 'Relief Sought', prompt: 'What is being asked for?' },
      { id: 'drop3', label: 'Jurisdiction', prompt: 'Which jurisdiction applies?' }
    ],
    tryHarder: 'Try a Harder Set',
    startAgain: 'Start Again',
    setCompleteTitle: 'Set {set} Complete',
    setCompleteMsg: 'You have filed all four cases in Set {set}. Ready for a harder set?',
    finalSetMsg: 'You have completed Set C. You have worked through all four jurisdictions — easy, medium and hard.'
  },

  sets: [
    {
      label: 'A',
      cases: [
        {
          id: 'a1',
          img: './assets/images/a1.png',
          caption: "Two states cannot agree on how much river water each can use, and neither accepts the other's claim.",
          correct: { drop1: 'a1c1', drop2: 'a1c4', drop3: 'a1c7' },
          chips: [
            { id: 'a1c1', text: 'The two state governments' },
            { id: 'a1c2', text: 'Farmers who need water' },
            { id: 'a1c3', text: 'The Central government' },
            { id: 'a1c4', text: 'Settle the inter-state water dispute' },
            { id: 'a1c5', text: "Protect the farmers' water rights" },
            { id: 'a1c6', text: "Enforce the Centre's water policy" },
            { id: 'a1c7', text: 'Original Jurisdiction' },
            { id: 'a1c8', text: 'Appellate Jurisdiction' },
            { id: 'a1c9', text: 'Writ Jurisdiction' }
          ]
        },
        {
          id: 'a2',
          img: './assets/images/a2.png',
          caption: 'A man acquitted by the Sessions Court is convicted and sentenced to death by the High Court. He appeals to the Supreme Court.',
          correct: { drop1: 'a2c1', drop2: 'a2c4', drop3: 'a2c7' },
          chips: [
            { id: 'a2c1', text: 'The convicted man and the State' },
            { id: 'a2c2', text: "The victim's family" },
            { id: 'a2c3', text: 'The Sessions Court judge' },
            { id: 'a2c4', text: "Review the High Court's judgment" },
            { id: 'a2c5', text: 'Issue a writ against the conviction' },
            { id: 'a2c6', text: 'Settle the dispute between States' },
            { id: 'a2c7', text: 'Appellate Jurisdiction' },
            { id: 'a2c8', text: 'Writ Jurisdiction' },
            { id: 'a2c9', text: 'Original Jurisdiction' }
          ]
        },
        {
          id: 'a3',
          img: './assets/images/a3.png',
          caption: 'A journalist is detained by police without any charge or court order. His family files a petition before the Supreme Court.',
          correct: { drop1: 'a3c1', drop2: 'a3c4', drop3: 'a3c7' },
          chips: [
            { id: 'a3c1', text: 'The journalist and the State' },
            { id: 'a3c2', text: 'The newspaper and the police' },
            { id: 'a3c3', text: 'Two rival states' },
            { id: 'a3c4', text: 'Order the immediate release' },
            { id: 'a3c5', text: "Review the police's judgment" },
            { id: 'a3c6', text: 'Settle the Centre-State dispute' },
            { id: 'a3c7', text: 'Writ Jurisdiction' },
            { id: 'a3c8', text: 'Appellate Jurisdiction' },
            { id: 'a3c9', text: 'Original Jurisdiction' }
          ]
        },
        {
          id: 'a4',
          img: './assets/images/a4.png',
          caption: 'The President wants to know if a proposed law is constitutional before it is passed.',
          correct: { drop1: 'a4c1', drop2: 'a4c4', drop3: 'a4c7' },
          chips: [
            { id: 'a4c1', text: 'The President of India' },
            { id: 'a4c2', text: 'Parliament and the Supreme Court' },
            { id: 'a4c3', text: 'The Prime Minister' },
            { id: 'a4c4', text: 'An opinion on the proposed law' },
            { id: 'a4c5', text: 'A binding judgment on Parliament' },
            { id: 'a4c6', text: 'A writ to stop the law' },
            { id: 'a4c7', text: 'Advisory Jurisdiction' },
            { id: 'a4c8', text: 'Original Jurisdiction' },
            { id: 'a4c9', text: 'Writ Jurisdiction' }
          ]
        }
      ]
    },
    {
      label: 'B',
      cases: [
        {
          id: 'b1',
          img: './assets/images/b1.png',
          caption: "The Karnataka government challenges the Centre's order imposing President's Rule, calling it unconstitutional.",
          correct: { drop1: 'b1c1', drop2: 'b1c4', drop3: 'b1c7' },
          chips: [
            { id: 'b1c1', text: 'Karnataka and the Centre' },
            { id: 'b1c2', text: 'Citizens of Karnataka' },
            { id: 'b1c3', text: 'Two neighbouring states' },
            { id: 'b1c4', text: "Declare President's Rule unconstitutional" },
            { id: 'b1c5', text: 'Issue a writ to the state government' },
            { id: 'b1c6', text: "Review the High Court's ruling" },
            { id: 'b1c7', text: 'Original Jurisdiction' },
            { id: 'b1c8', text: 'Writ Jurisdiction' },
            { id: 'b1c9', text: 'Appellate Jurisdiction' }
          ]
        },
        {
          id: 'b2',
          img: './assets/images/b2.png',
          caption: "The High Court reverses the District Court's ruling in a property dispute. Company A challenges the reversal before the Supreme Court.",
          correct: { drop1: 'b2c1', drop2: 'b2c4', drop3: 'b2c7' },
          chips: [
            { id: 'b2c1', text: 'Company A and Company B' },
            { id: 'b2c2', text: 'The District Court judge' },
            { id: 'b2c3', text: 'The Centre and a state' },
            { id: 'b2c4', text: "Restore the District Court's order" },
            { id: 'b2c5', text: 'Issue a writ of Mandamus' },
            { id: 'b2c6', text: 'Settle the Centre-State dispute' },
            { id: 'b2c7', text: 'Appellate Jurisdiction' },
            { id: 'b2c8', text: 'Original Jurisdiction' },
            { id: 'b2c9', text: 'Writ Jurisdiction' }
          ]
        },
        {
          id: 'b3',
          img: './assets/images/b3.png',
          caption: 'A university denies admission to a student solely based on her caste. She approaches the Supreme Court for a remedy.',
          correct: { drop1: 'b3c1', drop2: 'b3c4', drop3: 'b3c7' },
          chips: [
            { id: 'b3c1', text: 'The student and the university' },
            { id: 'b3c2', text: 'Two states in a caste dispute' },
            { id: 'b3c3', text: 'The Centre and a state' },
            { id: 'b3c4', text: 'Direct admission and strike the denial' },
            { id: 'b3c5', text: "Review the university's appeal" },
            { id: 'b3c6', text: 'Settle the Centre-State dispute' },
            { id: 'b3c7', text: 'Writ Jurisdiction' },
            { id: 'b3c8', text: 'Original Jurisdiction' },
            { id: 'b3c9', text: 'Appellate Jurisdiction' }
          ]
        },
        {
          id: 'b4',
          img: './assets/images/b4.png',
          caption: 'The President refers to the Supreme Court whether a proposed digital currency law is constitutional before it is enacted.',
          correct: { drop1: 'b4c1', drop2: 'b4c4', drop3: 'b4c7' },
          chips: [
            { id: 'b4c1', text: 'The President of India' },
            { id: 'b4c2', text: 'Parliament and the Reserve Bank' },
            { id: 'b4c3', text: 'Two states in a currency dispute' },
            { id: 'b4c4', text: "An opinion on the bill's legality" },
            { id: 'b4c5', text: 'A binding verdict on the bill' },
            { id: 'b4c6', text: 'A writ to stop Parliament' },
            { id: 'b4c7', text: 'Advisory Jurisdiction' },
            { id: 'b4c8', text: 'Writ Jurisdiction' },
            { id: 'b4c9', text: 'Original Jurisdiction' }
          ]
        }
      ]
    },
    {
      label: 'C',
      cases: [
        {
          id: 'c1',
          img: './assets/images/c1.png',
          caption: 'The result of the Presidential election is disputed. A candidate claims the vote count was incorrect and challenges it.',
          correct: { drop1: 'c1c1', drop2: 'c1c4', drop3: 'c1c7' },
          chips: [
            { id: 'c1c1', text: 'Two candidates in the election' },
            { id: 'c1c2', text: 'Parliament and the President' },
            { id: 'c1c3', text: 'Two state governments' },
            { id: 'c1c4', text: 'Declare the election result invalid' },
            { id: 'c1c5', text: 'Issue a writ against the Election Commission' },
            { id: 'c1c6', text: "Review the High Court's ruling" },
            { id: 'c1c7', text: 'Original Jurisdiction' },
            { id: 'c1c8', text: 'Writ Jurisdiction' },
            { id: 'c1c9', text: 'Appellate Jurisdiction' }
          ]
        },
        {
          id: 'c2',
          img: './assets/images/c2.png',
          caption: 'An employee is dismissed. The High Court upholds the dismissal. She files a Special Leave Petition before the Supreme Court.',
          correct: { drop1: 'c2c1', drop2: 'c2c4', drop3: 'c2c7' },
          chips: [
            { id: 'c2c1', text: 'The employee and the company' },
            { id: 'c2c2', text: 'Two companies in a merger dispute' },
            { id: 'c2c3', text: 'The Centre and a state' },
            { id: 'c2c4', text: "Set aside the High Court's order" },
            { id: 'c2c5', text: 'Issue a writ of Certiorari' },
            { id: 'c2c6', text: 'Settle the Centre-State dispute' },
            { id: 'c2c7', text: 'Appellate Jurisdiction' },
            { id: 'c2c8', text: 'Writ Jurisdiction' },
            { id: 'c2c9', text: 'Original Jurisdiction' }
          ]
        },
        {
          id: 'c3',
          img: './assets/images/c3.png',
          caption: "A prisoner's repeated requests for medical treatment are denied by the prison authority. A petition is filed before the Supreme Court.",
          correct: { drop1: 'c3c1', drop2: 'c3c4', drop3: 'c3c7' },
          chips: [
            { id: 'c3c1', text: 'The prisoner and the prison authority' },
            { id: 'c3c2', text: 'The prison doctor and the state' },
            { id: 'c3c3', text: 'Two states in a prisoner dispute' },
            { id: 'c3c4', text: 'Direct the authority to provide treatment' },
            { id: 'c3c5', text: "Review the prison authority's appeal" },
            { id: 'c3c6', text: 'Settle the Centre-State dispute' },
            { id: 'c3c7', text: 'Writ Jurisdiction' },
            { id: 'c3c8', text: 'Appellate Jurisdiction' },
            { id: 'c3c9', text: 'Original Jurisdiction' }
          ]
        },
        {
          id: 'c4',
          img: './assets/images/c4.png',
          caption: 'The President asks the Supreme Court whether a treaty signed before the Constitution still has legal force under the Constitution.',
          correct: { drop1: 'c4c1', drop2: 'c4c4', drop3: 'c4c7' },
          chips: [
            { id: 'c4c1', text: 'The President of India' },
            { id: 'c4c2', text: 'Two states bound by the treaty' },
            { id: 'c4c3', text: 'Parliament and the Centre' },
            { id: 'c4c4', text: "An opinion on the treaty's validity" },
            { id: 'c4c5', text: 'A binding ruling on the treaty' },
            { id: 'c4c6', text: 'A writ to enforce the treaty' },
            { id: 'c4c7', text: 'Advisory Jurisdiction' },
            { id: 'c4c8', text: 'Original Jurisdiction' },
            { id: 'c4c9', text: 'Writ Jurisdiction' }
          ]
        }
      ]
    }
  ]
};

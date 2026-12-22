/* ==========================================================================
   wg333 — Build the Court (Grade 8 Social Science · The Judiciary)
   Exact content from en_ps_08_wg333.docx & Build the court.html (no fetch).
   ========================================================================== */
window.WIDGET_DATA = {
  version: 'b4_wg333_261222_01',
  title: 'Build the Court',
  iText: {
    home: 'Tap a court to start building it.',
    build: 'Tap a floor to open it. Choose the correct option.',
    celebrate: '',
    compare: 'Choose what you want to compare.'
  },
  courtOrder: ['supreme', 'high', 'district'],
  courts: {
    supreme: {
      id: 'supreme',
      name: 'Supreme Court',
      desc: 'Highest court in India',
      cardImg: 'assets/images/01-supreme-court.png',
      cutoutImg: 'assets/images/01-supreme-court-a.png',
      theme: {
        primary: '#0366d2',
        border: '#0467dc',
        dark: '#004590',
        answerText: '#0055b1',
        tick: '#004da0',
        bushDark: '#4b7d28',
        bushLight: '#619c38',
        tint: 'rgba(3, 102, 210, 0.10)',
        tintOpen: 'rgba(3, 102, 210, 0.24)',
        numTint: 'rgba(3, 102, 210, 0.30)'
      },
      celebrateTitle: 'Supreme Court built.',
      celebrateSub: 'You have identified how it is accessed, who appoints its judges, its authority, and its special power.',
      blocks: [
        {
          title: 'How is it accessed?',
          q: 'How does a citizen access this court?',
          opts: [
            'File a writ petition directly in this court',
            'File a writ petition in the High Court first',
            'File a complaint with the nearest civil court'
          ],
          correct: 0
        },
        {
          title: 'Who appoints judges?',
          q: 'Who appoints judges to this court?',
          opts: [
            'The Chief Justice of India alone',
            'The President on the advice of the CJI',
            'The Parliament after a vote in both Houses'
          ],
          correct: 1
        },
        {
          title: 'Where does it have authority?',
          q: 'Which disputes belong exclusively to this court?',
          opts: [
            'Disputes between States or a State and the Centre',
            'Disputes between citizens and their local authorities',
            'Appeals sent up from any court across India'
          ],
          correct: 0
        },
        {
          title: 'What is its special power?',
          q: 'Which power is unique to this court?',
          opts: [
            'Appoint judges to all courts across the country',
            'Grant Special Leave to appeal any judgment in India',
            'Supervise all subordinate courts across the country'
          ],
          correct: 1
        }
      ]
    },
    high: {
      id: 'high',
      name: 'High Courts',
      desc: 'Highest court at State level',
      cardImg: 'assets/images/02-high-court.png',
      cutoutImg: 'assets/images/02-high-court-a.png',
      theme: {
        primary: '#179259',
        border: '#03a359',
        dark: '#01582f',
        answerText: '#2b5907',
        tick: '#048247',
        bushDark: '#0e7444',
        bushLight: '#31b578',
        tint: 'rgba(4, 130, 71, 0.10)',
        tintOpen: 'rgba(4, 130, 71, 0.24)',
        numTint: 'rgba(4, 130, 71, 0.30)'
      },
      celebrateTitle: 'High Courts built.',
      celebrateSub: 'You have identified how it is accessed, who appoints its judges, its authority, and its special power.',
      blocks: [
        {
          title: 'How is it accessed?',
          q: 'How does a citizen access this court?',
          opts: [
            'Submit a petition to the District Court for it to refer up',
            'Approach the High Court through the State government',
            'File a writ petition in the High Court'
          ],
          correct: 2
        },
        {
          title: 'Who appoints judges?',
          q: 'Who appoints judges to this court?',
          opts: [
            'The Governor in consultation with the High Court',
            'The President with the CJI, Governor, and HC Chief Justice',
            'The President in consultation with the Chief Justice alone'
          ],
          correct: 1
        },
        {
          title: 'Where does it have authority?',
          q: 'Within which boundaries does this court exercise its powers?',
          opts: [
            'Across the entire country on constitutional matters',
            'Only in the State capital where the court is located',
            'Within the territorial limits of its State'
          ],
          correct: 2
        },
        {
          title: 'What is its special power?',
          q: 'Which power is unique to this court?',
          opts: [
            'Superintendence over all subordinate courts in its territory',
            'Grant Special Leave to appeal any judgment in its State',
            'Hear all first appeals from District Courts in its State'
          ],
          correct: 0
        }
      ]
    },
    district: {
      id: 'district',
      name: 'District Courts',
      desc: 'Closest court to citizens',
      cardImg: 'assets/images/03-district-court.png',
      cutoutImg: 'assets/images/03-district-court-a.png',
      theme: {
        primary: '#f27917',
        border: '#da6c13',
        dark: '#974300',
        answerText: '#7c1d00',
        tick: '#da6c13',
        bushDark: '#0e7444',
        bushLight: '#31b578',
        tint: 'rgba(218, 108, 19, 0.10)',
        tintOpen: 'rgba(218, 108, 19, 0.24)',
        numTint: 'rgba(218, 108, 19, 0.30)'
      },
      celebrateTitle: 'District Courts built.',
      celebrateSub: 'You have identified how it is accessed, who appoints its judges, its authority, and its special power.',
      blocks: [
        {
          title: 'How is it accessed?',
          q: 'How does a citizen access this court?',
          opts: [
            'By approaching the nearest District Court directly',
            'By registering a complaint with the local police station',
            'By submitting a petition to the district magistrate first'
          ],
          correct: 0
        },
        {
          title: 'Who appoints judges?',
          q: 'Who appoints judges to this court?',
          opts: [
            'The Governor in consultation with the High Court',
            'The President in consultation with the Chief Justice',
            'The State Legislature after recommendation by the Governor'
          ],
          correct: 0
        },
        {
          title: 'Where does it have authority?',
          q: 'Within which boundaries does this court exercise its powers?',
          opts: [
            'Across all districts in the State it is located in',
            'Within the district it is established in',
            'Within the district and all neighbouring districts under its bench'
          ],
          correct: 1
        },
        {
          title: 'What is its special power?',
          q: 'What alternative exists before a dispute reaches this court?',
          opts: [
            'Refer unresolved disputes to a higher court directly',
            'Issue writs to enforce the rights of local citizens',
            'Enable disputes to be resolved through a Lok Adalat'
          ],
          correct: 2
        }
      ]
    }
  },
  compareLenses: [
    {
      label: 'How is it accessed?',
      supreme: 'File a writ petition directly in the Supreme Court',
      high: 'File a writ petition in the High Court',
      district: 'Approach the nearest District Court directly'
    },
    {
      label: 'Who appoints judges?',
      supreme: 'The President on the advice of the CJI',
      high: 'The President with the CJI, Governor, and HC Chief Justice',
      district: 'The Governor in consultation with the High Court'
    },
    {
      label: 'Where does it have authority?',
      supreme: 'Disputes between States or a State and the Centre',
      high: 'Within the territorial limits of its State',
      district: 'Within the district it is established in'
    },
    {
      label: 'What is its special power?',
      supreme: 'Grant Special Leave to appeal any judgment in India',
      high: 'Superintendence over all subordinate courts in its territory',
      district: 'Disputes can be resolved through a Lok Adalat before reaching here'
    }
  ],
  helpSteps: [
    'Tap any court card — Supreme Court, High Courts, or District Courts — to start building it.',
    'Tap any of the four floors (in any order) to open its question and choose the correct option.',
    'When a floor is answered correctly, it locks in with the court colour. A wrong choice shakes red so you can try again.',
    'Once all four floors are completed (4/4), click Proceed to see the celebration screen and return to build another court.',
    'After all three courts are built, tap Compare all three to explore them side by side across all four lenses.'
  ]
};

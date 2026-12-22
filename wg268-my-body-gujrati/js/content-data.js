/* ==========================================================================
   wg268 — મારું શરીર, મારી ઇન્દ્રિયો (My Body, My Senses)
   Gujarati content data (Appendix A & B from Storyboard, zero fetch calls).
   ========================================================================== */
window.WIDGET_DATA = {
  version: 'b4_wg268_261222_01',
  roundPerSense: 3,
  senseOrder: ['eye', 'ear', 'nose', 'tongue', 'skin'],
  senses: {
    eye: {
      id: 'eye',
      label: 'આંખ',
      img: 'assets/images/eye.png',
      wrongFeedback: '✘ ના, આંખથી તો જોવાય છે. ફરી પ્રયત્ન કરો!',
      accentColor: '#2196f3'
    },
    ear: {
      id: 'ear',
      label: 'કાન',
      img: 'assets/images/ear.png',
      wrongFeedback: '✘ ના, કાનથી તો સંભળાય છે. ફરી પ્રયત્ન કરો!',
      accentColor: '#f59e0b'
    },
    nose: {
      id: 'nose',
      label: 'નાક',
      img: 'assets/images/nose.png',
      wrongFeedback: '✘ ના, નાકથી તો સૂંઘાય છે. ફરી પ્રયત્ન કરો!',
      accentColor: '#ec4899'
    },
    tongue: {
      id: 'tongue',
      label: 'જીભ',
      img: 'assets/images/tongue.png',
      wrongFeedback: '✘ ના, જીભથી તો સ્વાદ લેવાય છે. ફરી પ્રયત્ન કરો!',
      accentColor: '#ef4444'
    },
    skin: {
      id: 'skin',
      label: 'ચામડી',
      img: 'assets/images/hand.png',
      wrongFeedback: '✘ ના, ચામડીથી તો સ્પર્શ અનુભવાય છે. ફરી પ્રયત્ન કરો!',
      accentColor: '#22c55e'
    }
  },
  objects: [
    /* --- Eyes / આંખ --- */
    {
      id: 'rainbow',
      sense: 'eye',
      name: 'મેઘધનુષ',
      img: 'assets/svg/objects/rainbow.svg',
      question: 'મેઘધનુષના રંગો કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! મેઘધનુષ આંખથી જોવાય છે.'
    },
    {
      id: 'stars',
      sense: 'eye',
      name: 'તારા',
      img: 'assets/svg/objects/stars.svg',
      question: 'આકાશમાં તારા ચમકે છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! તારા આંખથી જોવાય છે.'
    },
    {
      id: 'painting',
      sense: 'eye',
      name: 'ચિત્ર',
      img: 'assets/svg/objects/painting.svg',
      question: 'ચિત્રના રંગો કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! ચિત્ર આંખથી જોવાય છે.'
    },
    {
      id: 'mirror',
      sense: 'eye',
      name: 'અરીસો',
      img: 'assets/svg/objects/mirror.svg',
      question: 'અરીસામાં ચહેરો દેખાય છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! અરીસામાં ચહેરો આંખથી જોવાય છે.'
    },
    /* --- Ears / કાન --- */
    {
      id: 'bell',
      sense: 'ear',
      name: 'ઘંટડી',
      img: 'assets/svg/objects/bell.svg',
      question: 'ઘંટડી વાગે છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! ઘંટડીનો અવાજ કાનથી સંભળાય છે.',
      snd: 'bell'
    },
    {
      id: 'guitar',
      sense: 'ear',
      name: 'ગિટાર',
      img: 'assets/svg/objects/guitar.svg',
      question: 'ગિટારનું સંગીત કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! ગિટારનું સંગીત કાનથી સંભળાય છે.',
      snd: 'guitar'
    },
    {
      id: 'headphone',
      sense: 'ear',
      name: 'હેડફોન',
      img: 'assets/svg/objects/headphone.svg',
      question: 'હેડફોનમાં ગીત વાગે છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! હેડફોનમાં ગીત કાનથી સંભળાય છે.',
      snd: 'tune'
    },
    {
      id: 'radio',
      sense: 'ear',
      name: 'રેડિયો',
      img: 'assets/svg/objects/radio.svg',
      question: 'રેડિયો પર ગીત વાગે છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! રેડિયો કાનથી સંભળાય છે.',
      snd: 'radio'
    },
    /* --- Nose / નાક --- */
    {
      id: 'flowers',
      sense: 'nose',
      name: 'ફૂલ',
      img: 'assets/svg/objects/flowers.svg',
      question: 'ફૂલોની સુગંધ કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! ફૂલોની સુગંધ નાકથી લેવાય છે.'
    },
    {
      id: 'perfume',
      sense: 'nose',
      name: 'અત્તર',
      img: 'assets/svg/objects/perfume.svg',
      question: 'અત્તરની સુગંધ કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! અત્તરની સુગંધ નાકથી લેવાય છે.'
    },
    {
      id: 'garbage',
      sense: 'nose',
      name: 'કચરો',
      img: 'assets/svg/objects/garbage.svg',
      question: 'કચરામાંથી દુર્ગંધ આવે છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! કચરાની દુર્ગંધ નાકથી અનુભવાય છે.'
    },
    {
      id: 'incense-stick',
      sense: 'nose',
      name: 'અગરબત્તી',
      img: 'assets/svg/objects/incense-stick.svg',
      question: 'અગરબત્તીની સુગંધ કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! અગરબત્તીની સુગંધ નાકથી લેવાય છે.'
    },
    /* --- Tongue / જીભ --- */
    {
      id: 'laddu',
      sense: 'tongue',
      name: 'લાડુ',
      img: 'assets/svg/objects/laddu.svg',
      question: 'લાડુ મીઠો છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! લાડુનો સ્વાદ જીભથી લેવાય છે.'
    },
    {
      id: 'honey',
      sense: 'tongue',
      name: 'મધ',
      img: 'assets/svg/objects/honey.svg',
      question: 'મધ મીઠું છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! મધનો મીઠો સ્વાદ જીભથી લેવાય છે.'
    },
    {
      id: 'medicine',
      sense: 'tongue',
      name: 'દવા',
      img: 'assets/svg/objects/medicine.svg',
      question: 'દવા કડવી છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! દવાનો કડવો સ્વાદ જીભથી લેવાય છે.'
    },
    {
      id: 'tamarind',
      sense: 'tongue',
      name: 'આમલી',
      img: 'assets/svg/objects/tamarind.svg',
      question: 'આમલી ખાટી છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! આમલીનો ખાટો સ્વાદ જીભથી લેવાય છે.'
    },
    /* --- Skin / ચામડી --- */
    {
      id: 'rock',
      sense: 'skin',
      name: 'પથ્થર',
      img: 'assets/svg/objects/rock.svg',
      question: 'પથ્થર કઠણ છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! પથ્થરની કઠણતા ચામડીથી અનુભવાય છે.'
    },
    {
      id: 'feather',
      sense: 'skin',
      name: 'પીંછું',
      img: 'assets/svg/objects/feather.svg',
      question: 'પીંછું નરમ છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! પીંછાની કોમળતા ચામડીથી અનુભવાય છે.'
    },
    {
      id: 'cactus',
      sense: 'skin',
      name: 'થોર',
      img: 'assets/svg/objects/cactus.svg',
      question: 'થોરના કાંટા વાગે છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! થોરના કાંટા ચામડીથી અનુભવાય છે.'
    },
    {
      id: 'ice',
      sense: 'skin',
      name: 'બરફ',
      img: 'assets/svg/objects/ice.svg',
      question: 'હાથમાં બરફ ઠંડો લાગે છે, તે કઈ ઇન્દ્રિયથી ખબર પડે?',
      okFeedback: 'સાચું! બરફની ઠંડક ચામડીથી અનુભવાય છે.'
    }
  ],
  ui: {
    title: 'મારું શરીર, મારી ઇન્દ્રિયો',
    instruction: 'વસ્તુને સાચી ઇન્દ્રિય પર ખેંચો, અથવા ઇન્દ્રિય પર ટૅપ કરો.',
    help: 'મદદ',
    prev: 'પાછળ',
    next: 'આગળ',
    showAnswer: 'જવાબ બતાવો',
    hideAnswer: 'જવાબ છુપાવો',
    reset: 'ફરી શરૂ',
    answerPrefix: 'જવાબ',
    soundOn: 'અવાજ બંધ કરો',
    soundOff: 'અવાજ ચાલુ કરો',
    endTitle: 'વાહ! રમત પૂરી!',
    endScorePrefix: 'પહેલા પ્રયત્ને સાચાં: ',
    tour: {
      title: 'કેવી રીતે રમવું',
      stepLabel: 'પગલું',
      prev: 'પાછળ',
      next: 'આગળ',
      done: 'રમવાનું શરૂ કરો',
      close: 'બંધ કરો'
    }
  }
};

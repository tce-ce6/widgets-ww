/* All text, instruments, audio paths, and round definitions for wg346 (કયું વાદ્ય વાગે?). */
window.WIDGET_DATA = {
  ui: {
    title: 'કયું વાદ્ય વાગે?',
    itext: 'અવાજ સાંભળો. સાચું વાદ્ય અને તેનો અવાજ ખાલી જગ્યામાં મૂકો.',
    vage: 'વાગે',
    showAnswer: 'જવાબ જુઓ',
    hideAnswer: 'જવાબ છુપાવો',
    next: 'આગળ',
    rotate: 'ફોન આડો કરો',
    listenAria: 'અવાજ ફરી સાંભળો',
    correctAnnouncement: 'શાબાશ! સાચો જવાબ.',
    wrongAnnouncement: 'ફરીથી પ્રયત્ન કરો.'
  },

  items: [
    { id: 'dhol', name: 'ઢોલ', snd: 'ઢમઢમ', svg: './assets/svg/dhol.svg', insAudio: './assets/audio/dhol-ins.mp3', voAudio: './assets/audio/dhol-vo.mp3' },
    { id: 'pipudi', name: 'પિપૂડી', snd: 'પીંપીં', svg: './assets/svg/pipudi.svg', insAudio: './assets/audio/pipudi-ins.mp3', voAudio: './assets/audio/pipudi-vo.mp3' },
    { id: 'damru', name: 'ડમરુ', snd: 'ડમડમ', svg: './assets/svg/damru.svg', insAudio: './assets/audio/damru-ins.mp3', voAudio: './assets/audio/damru-vo.mp3' },
    { id: 'khanjari', name: 'ખંજરી', snd: 'ખનખન', svg: './assets/svg/khanjari.svg', insAudio: './assets/audio/khanjari-ins.mp3', voAudio: './assets/audio/khanjari-vo.mp3' },
    { id: 'ghantdi', name: 'ઘંટડી', snd: 'ટનટન', svg: './assets/svg/ghantdi.svg', insAudio: './assets/audio/ghantdi-ins.mp3', voAudio: './assets/audio/ghantdi-vo.mp3' },
    { id: 'ghughra', name: 'ઘૂઘરા', snd: 'છમછમ', svg: './assets/svg/ghughra.svg', insAudio: './assets/audio/ghughra-ins.mp3', voAudio: './assets/audio/ghughra-vo.mp3' },
    { id: 'manjira', name: 'મંજીરા', snd: 'ઝનઝન', svg: './assets/svg/manjira.svg', insAudio: './assets/audio/manjira-ins.mp3', voAudio: './assets/audio/manjira-vo.mp3' },
    { id: 'tabla', name: 'તબલાં', snd: 'ધિનધિન', svg: './assets/svg/tabla.svg', insAudio: './assets/audio/tabla-ins.mp3', voAudio: './assets/audio/tabla-vo.mp3' },
    { id: 'jhanjh', name: 'ઝાંઝ', snd: 'ઝમઝમ', svg: './assets/svg/jhanjh.svg', insAudio: './assets/audio/jhanjh-ins.mp3', voAudio: './assets/audio/jhanjh-vo.mp3' },
    { id: 'nagaru', name: 'નગારું', snd: 'ધમધમ', svg: './assets/svg/nagaru.svg', insAudio: './assets/audio/nagaru-ins.mp3', voAudio: './assets/audio/nagaru-vo.mp3' }
  ],

  /* First id is the correct answer; next two are exact distractors from gu_gu_02_wg346.docx. */
  rounds: [
    ['dhol', 'ghantdi', 'pipudi'],
    ['pipudi', 'damru', 'manjira'],
    ['damru', 'tabla', 'ghughra'],
    ['khanjari', 'nagaru', 'pipudi'],
    ['ghantdi', 'dhol', 'jhanjh'],
    ['ghughra', 'dhol', 'pipudi'],
    ['manjira', 'tabla', 'nagaru'],
    ['tabla', 'khanjari', 'jhanjh'],
    ['jhanjh', 'damru', 'pipudi'],
    ['nagaru', 'ghantdi', 'manjira']
  ]
};

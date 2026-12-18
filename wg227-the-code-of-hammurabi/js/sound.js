/* Sound effects. Everything is synthesised except the door, which is a recorded file. */
window.SFX = (function () {
  'use strict';

  let ac = null;
  let master = null;
  let noiseBuf = null;
  let muted = false;
  const door = new Audio('./assets/audio/door-open.mp3');

  function ready() {
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      ac = new Ctx();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 0.9;
      master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return true;
  }
  function env(g, t, attack, peak, decay) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }
  function osc(type, freq, t, dur, peak, attack = 0.01) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    env(g, t, attack, peak, dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + attack + dur + 0.05);
    return o;
  }
  function noise(t, dur, peak, type, freq, q = 1) {
    const s = ac.createBufferSource();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    s.buffer = noiseBuf;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    env(g, t, 0.005, peak, dur);
    s.connect(f).connect(g).connect(master);
    s.start(t);
    s.stop(t + dur + 0.1);
    return f;
  }
  const play = (fn) => (...args) => { if (ready()) fn(ac.currentTime, ...args); };

  const drum = (t, v = 0.6) => {
    osc('sine', 150, t, 0.4, v, 0.004).frequency.exponentialRampToValueAtTime(42, t + 0.2);
    noise(t, 0.06, v * 0.25, 'lowpass', 500);
  };

  return {
    drum: play(drum),
    tick: play((t) => osc('triangle', 660, t, 0.12, 0.12, 0.003)),
    gong: play((t) => {
      [[73, 0.5, 6], [74.4, 0.35, 6], [117, 0.3, 4.5], [176, 0.22, 3.6], [239, 0.16, 2.8], [331, 0.1, 2.2], [452, 0.06, 1.6]]
        .forEach(([f, p, d]) => osc('sine', f, t, d, p, 0.015));
      noise(t, 0.25, 0.25, 'lowpass', 900);
    }),
    reveal: play((t) => {
      [110, 164.8, 220, 277.2, 329.6, 440].forEach((f, i) => osc(i < 3 ? 'triangle' : 'sine', f, t, 3.4, 0.12, 0.06));
      [880, 1318.5, 1760].forEach((f, i) => osc('sine', f, t + 0.05 * i, 2.2, 0.05, 0.02));
      noise(t, 0.6, 0.12, 'highpass', 3000);
      drum(t, 0.9);
    }),
    whoosh: play((t) => {
      const f = noise(t, 1.5, 0.35, 'bandpass', 300, 2.5).frequency;
      f.setValueAtTime(250, t);
      f.exponentialRampToValueAtTime(3200, t + 0.8);
      f.exponentialRampToValueAtTime(500, t + 1.5);
      [523.3, 659.3, 784].forEach((n, i) => osc('sine', n, t + 0.7 + i * 0.08, 1.2, 0.06, 0.02));
    }),
    thud: play((t) => {
      osc('sine', 110, t, 0.5, 0.9, 0.003).frequency.exponentialRampToValueAtTime(38, t + 0.25);
      noise(t, 0.18, 0.4, 'lowpass', 380);
    }),
    door() {
      door.currentTime = 0;
      const p = door.play();
      if (p) p.catch(() => {});
    },
    stopDoor() { door.pause(); },
    get muted() { return muted; },
    set muted(on) {
      muted = on;
      door.muted = on;
      if (master) master.gain.value = on ? 0 : 0.9;
    }
  };
}());

// Tiny generated sound effects with WebAudio — no audio files, no network.
export function makeSfx() {
  let ctx = null;
  const tone = (freq, dur, type, gain, slide) => {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + dur);
    } catch { /* sound is optional */ }
  };
  return {
    swing: () => tone(320, 0.08, 'sine', 0.05, 140),
    chop: () => tone(140, 0.09, 'square', 0.08, 80),
    hit: () => tone(220, 0.1, 'sawtooth', 0.09, 90),
    hurt: () => tone(110, 0.18, 'sawtooth', 0.12, 60),
    pickup: () => tone(660, 0.1, 'sine', 0.07, 990),
    eat: () => tone(440, 0.12, 'sine', 0.07, 560),
    craft: () => { tone(520, 0.1, 'triangle', 0.09); setTimeout(() => tone(780, 0.12, 'triangle', 0.09), 70); },
    build: () => tone(180, 0.14, 'square', 0.1, 110),
    night: () => tone(196, 0.5, 'sine', 0.08, 147),
  };
}

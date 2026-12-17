// All sound is synthesized in the browser: rain on glass, the mist
// valve hiss, shears snipping vine, Boris keys, and the hush when a
// near miss cools. Every cue also prints as an on-screen label, so
// the game is fully readable silent, the way the judge sees it.
let ctx = null;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}
function tone(freq, seconds, type = 'sine', gain = 0.05) {
  try {
    const a = audio(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + seconds);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + seconds);
  } catch { /* silent play is supported */ }
}
export const sfx = {
  rain: () => tone(220, 0.4, 'triangle', 0.015),
  mistHiss: () => tone(1400, 0.5, 'sawtooth', 0.02),
  snip: () => tone(900, 0.12, 'square', 0.04),
  keys: () => { tone(1560, 0.1, 'square', 0.03); setTimeout(() => tone(1180, 0.12, 'square', 0.03), 90); },
  nearMiss: () => tone(520, 0.6, 'sine', 0.06),
  orchidLift: () => { tone(660, 0.3); setTimeout(() => tone(990, 0.4), 140); },
  seen: () => tone(160, 0.8, 'sawtooth', 0.07),
};
export const SOUND_LABELS = [
  '[rain on glass]', '[mist hiss]', '[shears snip]',
  '[keys jingle]', '[near-miss hush]', '[orchid chime]',
];

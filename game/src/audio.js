// Tiny WebAudio synth: shots, hits, fire, UI. No assets, mutable.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function sfx(kind) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    const tones = { shot: [880, 220, 0.12, 'square'], hit: [160, 60, 0.18, 'sawtooth'],
      miss: [500, 700, 0.1, 'sine'], fire: [90, 40, 0.5, 'sawtooth'],
      heal: [520, 880, 0.25, 'sine'], click: [660, 660, 0.05, 'sine'],
      win: [523, 1046, 0.5, 'triangle'], lose: [330, 110, 0.7, 'triangle'] };
    const [a, b, dur, type] = tones[kind] || tones.click;
    osc.type = type; osc.frequency.setValueAtTime(a, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, b), t + dur);
    gain.gain.setValueAtTime(0.08, t); gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination); osc.start(t); osc.stop(t + dur);
  } catch (e) { /* audio is optional */ }
}

// Twin Atlas sound: tiny WebAudio synth, no audio files. A find chimes a
// pentatonic note that climbs with the streak, a miss thuds, hints shimmer,
// and clearing a world plays a small fanfare arpeggio.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function findChime(streak) {
  const note = PENTA[Math.min(streak, PENTA.length - 1)];
  tone(note, 0.34, 'sine', 0.18);
  tone(note * 2, 0.22, 'triangle', 0.07, 0.02);
}

export function missThud() {
  tone(150, 0.2, 'sine', 0.2, 0, 82);
  tone(96, 0.24, 'triangle', 0.12, 0.01, 64);
}

export function hintShimmer() {
  tone(1567.98, 0.4, 'sine', 0.08);
  tone(2093.0, 0.5, 'sine', 0.06, 0.09);
  tone(2637.02, 0.55, 'sine', 0.045, 0.18);
}

export function tickSound() { tone(1174.66, 0.07, 'square', 0.045); }

export function clearFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.5, 'triangle', 0.16, i * 0.11));
  tone(1318.51, 0.8, 'sine', 0.14, 0.46);
}

export function finaleFanfare() {
  [392, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) =>
    tone(f, 0.65, 'triangle', 0.15, i * 0.13));
}

export function clickSound() { tone(880, 0.06, 'triangle', 0.07); }

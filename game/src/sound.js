// Tiny WebAudio chimes, synthesized — no audio files to load.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Rising two-note sparkle on a find; pitch climbs with each find in a row.
export function playFound(combo) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
}

export function playWrong() {
  tone(196, 0, 0.2, 'square', 0.06);
  tone(165, 0.09, 0.26, 'square', 0.06);
}

export function playHint() {
  tone(880, 0, 0.18, 'triangle', 0.12);
  tone(1175, 0.1, 0.26, 'triangle', 0.12);
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.16));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'sine', 0.14));
}

export function playTick() {
  tone(1200, 0, 0.06, 'sine', 0.05);
}

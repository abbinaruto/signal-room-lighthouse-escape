// Procedural sound: no audio files, everything synthesised on first
// interaction (browsers require a gesture). Waves under everything,
// weight in the clicks, a bell for the win.

let ctx = null;
let master = null;
let wavesOn = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startWaves();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.15, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.12, freq = 900, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

function startWaves() {
  if (!ctx || wavesOn) return;
  wavesOn = true;
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03;         // brown-ish surf
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.055;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(); lfo.start();
}

export const sfx = {
  click() { tone(1400, 0.05, 'square', 0.04); noiseBurst(0.03, 0.05, 2400); },
  dialTick() { tone(2100, 0.035, 'square', 0.05); noiseBurst(0.02, 0.06, 3200); },
  keyBeep() { tone(880, 0.09, 'sine', 0.09); },
  wrong() { tone(160, 0.28, 'sawtooth', 0.10, 110); noiseBurst(0.12, 0.06, 300); },
  drawer() { noiseBurst(0.35, 0.10, 500); tone(220, 0.3, 'triangle', 0.06, 160); },
  clunk() { tone(90, 0.22, 'sine', 0.22, 55); noiseBurst(0.08, 0.12, 700); },
  pickup() { tone(660, 0.12, 'triangle', 0.10); tone(990, 0.16, 'triangle', 0.09, null, 0.07); },
  spark() { noiseBurst(0.06, 0.08, 5200); tone(3200, 0.05, 'square', 0.03, 1800); },
  winch() { noiseBurst(0.4, 0.07, 380); tone(140, 0.4, 'triangle', 0.05, 190); },
  barLift() { tone(75, 0.7, 'sine', 0.24, 48); noiseBurst(0.5, 0.09, 260); },
  door() { noiseBurst(0.6, 0.08, 600); tone(330, 0.5, 'triangle', 0.05, 392); },
  bell() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f, 1.4, 'sine', 0.12, null, i * 0.16);
      tone(f * 2.76, 0.5, 'sine', 0.03, null, i * 0.16);
    });
  },
  lose() { tone(196, 1.6, 'triangle', 0.14, 98); noiseBurst(1.2, 0.10, 240); },
  whisper() { tone(1174, 0.5, 'sine', 0.035, 1568); },
};

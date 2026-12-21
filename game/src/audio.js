// audio.js — tiny WebAudio sounds, made in code. One job: clicks with weight.
let ctx = null;
function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  click:  () => tone(620, 0.06, "triangle", 0.08),
  turn:   () => { tone(300, 0.05, "square", 0.05); setTimeout(() => tone(380, 0.05, "square", 0.05), 45); },
  pickup: () => { tone(660, 0.09, "sine", 0.12); setTimeout(() => tone(990, 0.12, "sine", 0.12), 70); },
  unlock: () => { tone(440, 0.1, "triangle", 0.14); setTimeout(() => tone(880, 0.22, "triangle", 0.14), 90); },
  denied: () => tone(160, 0.18, "sawtooth", 0.07, -60),
  win:    () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.14), i * 130)),
};

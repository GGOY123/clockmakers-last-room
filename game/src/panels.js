// panels.js — close-up panels: keypad, symbol dial, painting, clock, note.
import { W, H, PALETTE as P, DIAL_SYMBOLS } from "./config.js";
import { rr, box, text, drawSymbol } from "./room-art.js";

export const KEYPAD_KEYS = [];
export const DIAL_BUTTONS = [];

function frame(c, title) {
  c.fillStyle = "rgba(5,7,12,0.72)"; c.fillRect(0, 46, W, 598);
  rr(c, 390, 96, 500, 500, 18);
  c.fillStyle = "#171d2e"; c.fill();
  c.strokeStyle = P.brass; c.lineWidth = 4; c.stroke();
  text(c, title, 640, 138, 32, P.glow);
  rr(c, 838, 112, 40, 40, 10); c.fillStyle = "#31456e"; c.fill();
  c.strokeStyle = P.paper; c.lineWidth = 4; c.beginPath(); c.moveTo(848, 123); c.lineTo(868, 143); c.moveTo(868, 123); c.lineTo(848, 143); c.stroke();
}

export function drawPanel(c, s) {
  if (!s.panel) return;
  KEYPAD_KEYS.length = 0; DIAL_BUTTONS.length = 0;
  if (s.panel === "keypad") drawKeypad(c, s);
  else if (s.panel === "dial") drawDial(c, s);
  else if (s.panel === "painting") drawPaintingPanel(c);
  else if (s.panel === "clock") drawClockPanel(c);
  else if (s.panel === "note") drawNotePanel(c);
}

function drawKeypad(c, s) {
  frame(c, " Keypad lock");
  text(c, "Four digits. Something in this room stopped at a time…", 640, 178, 19, P.paper, "center", "italic");
  const shake = s.shake && Date.now() - s.shake < 350 ? Math.sin(Date.now() / 28) * 7 : 0;
  rr(c, 490 + shake, 204, 300, 66, 12); c.fillStyle = "#0d2b1c"; c.fill();
  c.strokeStyle = P.green; c.lineWidth = 3; c.stroke();
  const shown = (s.keypadEntry + "····").slice(0, 4).split("").join(" ");
  text(c, shown, 640 + shake, 238, 44, P.green);
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "<"];
  keys.forEach((k, i) => {
    const x = 500 + (i % 3) * 100, y = 292 + Math.floor(i / 3) * 72;
    rr(c, x, y, 84, 60, 12); c.fillStyle = "#2a3550"; c.fill();
    c.strokeStyle = P.brassDark; c.lineWidth = 2; c.stroke();
    text(c, k, x + 42, y + 31, 30, P.paper);
    KEYPAD_KEYS.push({ key: k, x, y, w: 84, h: 60 });
  });
}

function drawDial(c, s) {
  frame(c, "Symbol dial lock");
  text(c, "Three wheels. The harbour sky remembers the order.", 640, 178, 19, P.paper, "center", "italic");
  s.dialWheels.forEach((sym, i) => {
    const x = 478 + i * 132;
    // up / down buttons
    for (const [dy, glyph, dir] of [[216, "▲", 1], [424, "▼", -1]]) {
      rr(c, x, dy, 108, 48, 10); c.fillStyle = "#2a3550"; c.fill();
      c.strokeStyle = P.brassDark; c.lineWidth = 2; c.stroke();
      text(c, glyph, x + 54, dy + 25, 24, P.glow);
      DIAL_BUTTONS.push({ wheel: i, dir, x, y: dy, w: 108, h: 48 });
    }
    // wheel window
    rr(c, x, 276, 108, 136, 14); c.fillStyle = "#0f1422"; c.fill();
    c.strokeStyle = P.brass; c.lineWidth = 4; c.stroke();
    drawSymbol(c, DIAL_SYMBOLS[(sym + 1) % 6], x + 54, 306, 15, "rgba(232,220,192,0.35)");
    drawSymbol(c, DIAL_SYMBOLS[sym], x + 54, 346, 32, P.glow);
    drawSymbol(c, DIAL_SYMBOLS[(sym + 5) % 6], x + 54, 390, 15, "rgba(232,220,192,0.35)");
  });
  rr(c, 530, 500, 220, 58, 12); c.fillStyle = "#2e5a3c"; c.fill();
  c.strokeStyle = P.green; c.lineWidth = 3; c.stroke();
  text(c, "Try the dial", 640, 530, 26, P.paper);
  DIAL_BUTTONS.push({ try: true, x: 530, y: 500, w: 220, h: 58 });
}

function drawPaintingPanel(c) {
  frame(c, " The harbour sky");
  const sky = c.createLinearGradient(0, 190, 0, 480);
  sky.addColorStop(0, "#131f3d"); sky.addColorStop(1, "#2b3f6b");
  box(c, 440, 190, 400, 290, sky, P.brassDark);
  c.fillStyle = "#dfe9ff";
  for (let i = 0; i < 90; i++) c.fillRect(448 + ((i * 47) % 384), 198 + ((i * 31) % 272), 2, 2);
  ["star", "sun", "heart"].forEach((g, i) => {
    const x = 528 + i * 112, y = 318;
    c.strokeStyle = P.glow; c.lineWidth = 4;
    c.beginPath(); c.arc(x, y, 42, 0, 7); c.stroke();
    drawSymbol(c, g, x, y, 27, P.glow);
    if (i < 2) text(c, "›", x + 56, y, 40, P.glow);
  });
  text(c, "Star, then sun, then heart — circled in gold.", 640, 530, 22, P.paper, "center", "italic");
}

function drawClockPanel(c) {
  frame(c, " The stopped clock");
  c.fillStyle = P.paper; c.beginPath(); c.arc(640, 340, 118, 0, 7); c.fill();
  c.strokeStyle = P.brass; c.lineWidth = 8; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    text(c, ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"][i],
      640 + Math.sin(a) * 92, 340 - Math.cos(a) * 92, 24, P.ink);
  }
  const hand = (deg, len, wdt) => {
    const a = deg * Math.PI / 180;
    c.strokeStyle = P.ink; c.lineWidth = wdt; c.lineCap = "round";
    c.beginPath(); c.moveTo(640, 340);
    c.lineTo(640 + Math.sin(a) * len, 340 - Math.cos(a) * len); c.stroke();
  };
  hand(128.5, 62, 11); hand(102, 94, 7);
  c.fillStyle = P.brassDark; c.beginPath(); c.arc(640, 340, 11, 0, 7); c.fill();
  text(c, "It stopped at 4:17 — and never ticked again.", 640, 530, 24, P.paper, "center", "italic");
}

function drawNotePanel(c) {
  frame(c, " Torn note");
  c.save(); c.translate(640, 360); c.rotate(-0.03);
  box(c, -190, -140, 380, 280, P.paper, "#b8a67e");
  const lines = [
    "If you're reading this, the door",
    "has you too. Three locks, three",
    "answers, all hiding in this room:",
    "",
    "· the clock keeps the keypad's time",
    "· the painting keeps the dial's order",
    "· the brass key waits in my cabinet",
    "",
    "— E. the clockmaker",
  ];
  lines.forEach((l, i) => text(c, l, 0, -104 + i * 27, 21, P.ink, "center", "normal"));
  c.restore();
}

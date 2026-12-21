// room-art.js — paints the single-frame room. One job: how the room looks.
import { W, H, PALETTE as P, ITEMS, HOTSPOTS } from "./config.js";
import { locksOpen, elapsedText } from "./state.js";

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function box(c, x, y, w, h, fill, stroke) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.strokeRect(x, y, w, h); }
}
function text(c, t, x, y, size, color, align = "center", weight = "bold") {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, "DejaVu Sans", serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(t, x, y);
}

export function drawRoom(c, s) {
  const t = Date.now() / 1000;
  // wall + wallpaper stripes + wainscot
  const wall = c.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, P.wall); wall.addColorStop(1, P.wallDark);
  box(c, 0, 0, W, 540, wall);
  c.fillStyle = "rgba(255,255,255,0.035)";
  for (let x = 20; x < W; x += 56) c.fillRect(x, 44, 22, 496);
  box(c, 0, 496, W, 44, "#232b42"); box(c, 0, 496, W, 4, P.brassDark);
  // floor planks in perspective
  const fl = c.createLinearGradient(0, 540, 0, H);
  fl.addColorStop(0, P.floor); fl.addColorStop(1, P.floorDark);
  box(c, 0, 540, W, H - 540, fl);
  c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    c.beginPath(); c.moveTo(640 + (i - 5) * 90, 540); c.lineTo(640 + (i - 5) * 210, H); c.stroke();
  }
  for (const y of [566, 600, 642]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  drawRug(c); drawWindow(c, t); drawBookshelf(c, s); drawPainting(c);
  drawClock(c); drawVent(c, s); drawDesk(c, s, t); drawPlant(c); drawDoor(c, s, t);
  if (s.lampOn) { // warm pool of lamplight over the desk
    const g = c.createRadialGradient(520, 360, 30, 520, 400, 430);
    g.addColorStop(0, "rgba(255,205,120,0.30)"); g.addColorStop(1, "rgba(255,205,120,0)");
    c.fillStyle = g; c.fillRect(60, 60, 920, 600);
  }
  const vig = c.createRadialGradient(640, 350, 380, 640, 360, 900);
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(0,0,0,0.45)");
  c.fillStyle = vig; c.fillRect(0, 0, W, H);
  drawHud(c, s); drawInventory(c, s); drawHover(c, s);
  if (s.escaped) drawEscape(c, s);
}


// Vector item icons (no emoji font needed): key, screwdriver, note.
export function drawItemIcon(c, item, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round";
  if (item === "brasskey" || item === "smallkey") {
    c.strokeStyle = item === "brasskey" ? P.brass : "#c8cfdd"; c.lineWidth = 5;
    c.beginPath(); c.arc(-9, 0, 8, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-2, 0); c.lineTo(16, 0); c.stroke();
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(10, 0); c.lineTo(10, 8); c.moveTo(16, 0); c.lineTo(16, 10); c.stroke();
  } else if (item === "screwdriver") {
    c.strokeStyle = "#c8cfdd"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-14, 10); c.lineTo(2, -6); c.stroke();
    c.strokeStyle = "#c0392b"; c.lineWidth = 9;
    c.beginPath(); c.moveTo(3, -7); c.lineTo(13, -17); c.stroke();
  } else if (item === "note") {
    box(c, -11, -14, 22, 28, P.paper, "#b8a67e");
    c.strokeStyle = P.ink; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-7, -7 + i * 6); c.lineTo(7, -7 + i * 6); c.stroke(); }
  }
  c.restore();
}


// Vector dial symbols (star/sun/heart/rook/diamond/club) — no font glyph needed.
export function drawSymbol(c, name, x, y, r, color) {
  c.save(); c.translate(x, y); c.fillStyle = color; c.strokeStyle = color; c.lineCap = "round";
  if (name === "star") {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      i ? c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath(); c.fill();
  } else if (name === "sun") {
    c.beginPath(); c.arc(0, 0, r * 0.55, 0, 7); c.fill();
    c.lineWidth = r * 0.16;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.beginPath();
      c.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke();
    }
  } else if (name === "heart") {
    c.beginPath();
    c.moveTo(0, r * 0.85);
    c.bezierCurveTo(-r * 1.25, -r * 0.1, -r * 0.62, -r * 1.05, 0, -r * 0.38);
    c.bezierCurveTo(r * 0.62, -r * 1.05, r * 1.25, -r * 0.1, 0, r * 0.85);
    c.fill();
  } else if (name === "rook") {
    c.fillRect(-r * 0.62, -r * 0.25, r * 1.24, r * 1.05);
    for (let i = -1; i <= 1; i++) c.fillRect(i * r * 0.62 - r * 0.2, -r * 0.85, r * 0.4, r * 0.62);
    c.fillRect(-r * 0.78, r * 0.8, r * 1.56, r * 0.22);
  } else if (name === "diamond") {
    c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.72, 0); c.lineTo(0, r); c.lineTo(-r * 0.72, 0);
    c.closePath(); c.fill();
  } else { // club
    for (const [dx, dy] of [[0, -r * 0.45], [-r * 0.5, r * 0.18], [r * 0.5, r * 0.18]]) {
      c.beginPath(); c.arc(dx, dy, r * 0.48, 0, 7); c.fill();
    }
    c.beginPath(); c.moveTo(0, r * 0.1); c.lineTo(r * 0.3, r); c.lineTo(-r * 0.3, r); c.closePath(); c.fill();
  }
  c.restore();
}

function drawRug(c) {
  c.save(); c.translate(630, 604);
  c.fillStyle = "#5e2430"; c.beginPath(); c.ellipse(0, 0, 250, 42, 0, 0, 7); c.fill();
  c.strokeStyle = P.brass; c.lineWidth = 3;
  c.beginPath(); c.ellipse(0, 0, 228, 34, 0, 0, 7); c.stroke();
  c.strokeStyle = "rgba(232,220,192,0.5)"; c.lineWidth = 2;
  c.beginPath(); c.ellipse(0, 0, 180, 24, 0, 0, 7); c.stroke();
  c.restore();
}

function drawWindow(c, t) {
  box(c, 66, 88, 206, 252, "#101a30", P.woodDark);
  const sky = c.createLinearGradient(0, 88, 0, 340);
  sky.addColorStop(0, "#0d1830"); sky.addColorStop(1, "#27406e");
  box(c, 78, 100, 182, 228, sky);
  c.fillStyle = "#eef4ff";
  for (let i = 0; i < 42; i++) {
    const x = 84 + ((i * 67) % 170), y = 106 + ((i * 41) % 210);
    c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + i));
    c.fillRect(x, y, 2, 2);
  }
  c.globalAlpha = 1;
  c.fillStyle = P.moon; c.beginPath(); c.arc(216, 152, 27, 0, 7); c.fill();
  c.fillStyle = "#16264a"; c.beginPath(); c.arc(228, 144, 23, 0, 7); c.fill();
  box(c, 163, 100, 8, 228, P.woodDark); box(c, 78, 208, 182, 8, P.woodDark);
  box(c, 66, 88, 206, 12, P.wood); box(c, 58, 336, 222, 12, P.wood);
  // curtains
  for (const x of [66, 238]) {
    const g = c.createLinearGradient(x, 0, x + 34, 0);
    g.addColorStop(0, "#4a1f2b"); g.addColorStop(0.5, "#6e2b3d"); g.addColorStop(1, "#3c1822");
    box(c, x, 88, 34, 252, g);
  }
  // moonlight shaft
  c.fillStyle = "rgba(160,195,255,0.07)";
  c.beginPath(); c.moveTo(90, 340); c.lineTo(260, 340); c.lineTo(430, 560); c.lineTo(180, 560); c.closePath(); c.fill();
}

const BOOK_COLORS = ["#7a3b2e", "#2e5a4c", "#31456e", "#8a6a2a", "#5a2e5e", "#704214", "#39586b", "#83352f"];
function drawBookshelf(c, s) {
  box(c, 304, 112, 162, 388, P.woodDark, "#2c1a08");
  box(c, 314, 122, 142, 368, "#3a2410");
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 132 + shelf * 86;
    let x = 320;
    for (let i = 0; i < 9; i++) {
      const bw = 12 + ((i * 7 + shelf * 3) % 8), bh = 58 + ((i * 11 + shelf) % 16);
      box(c, x, y + 72 - bh, bw, bh, BOOK_COLORS[(i + shelf * 3) % 8]);
      box(c, x + 2, y + 72 - bh + 8, bw - 4, 3, "rgba(232,220,192,0.65)");
      x += bw + 2;
    }
    box(c, 314, y + 72, 142, 8, P.wood);
  }
  // cabinet with small lock (bottom)
  box(c, 312, 392, 146, 108, s.cabinetOpen ? "#241608" : P.wood, "#2c1a08");
  if (s.cabinetOpen) {
    box(c, 312, 392, 34, 108, P.wood, "#2c1a08"); // swung door
    drawItemIcon(c, "brasskey", 398, 432, 1.1); drawItemIcon(c, "note", 398, 472, 1);
  } else {
    c.strokeStyle = "#2c1a08"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(385, 392); c.lineTo(385, 500); c.stroke();
    c.fillStyle = P.brass; c.beginPath(); c.arc(385, 446, 13, 0, 7); c.fill();
    drawItemIcon(c, "smallkey", 385, 447, 0.55);
  }
}

function drawPainting(c) {
  box(c, 536, 84, 232, 196, P.brassDark, "#5e430f");
  const sky = c.createLinearGradient(0, 96, 0, 268);
  sky.addColorStop(0, "#131f3d"); sky.addColorStop(1, "#2b3f6b");
  box(c, 548, 96, 208, 172, sky);
  c.fillStyle = "#dfe9ff";
  for (let i = 0; i < 55; i++) c.fillRect(554 + ((i * 53) % 196), 102 + ((i * 37) % 158), 2, 2);
  // three circled symbols in a row — the dial clue, hidden in plain sight
  const syms = ["star", "sun", "heart"];
  syms.forEach((g, i) => {
    const x = 596 + i * 56, y = 158;
    c.strokeStyle = P.glow; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 24, 0, 7); c.stroke();
    drawSymbol(c, g, x, y, 15, P.glow);
    if (i < 2) text(c, "›", x + 28, y, 24, P.glow);
  });
  text(c, "the harbour sky, in order", 652, 238, 17, P.paper, "center", "italic");
}

function drawClock(c) {
  c.fillStyle = P.woodDark; c.beginPath(); c.arc(855, 146, 62, 0, 7); c.fill();
  c.fillStyle = P.paper; c.beginPath(); c.arc(855, 146, 52, 0, 7); c.fill();
  c.strokeStyle = P.brass; c.lineWidth = 4;
  c.beginPath(); c.arc(855, 146, 56, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    text(c, ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"][i],
      855 + Math.sin(a) * 40, 146 - Math.cos(a) * 40, 13, P.ink);
  }
  const hand = (deg, len, wdt) => {
    const a = deg * Math.PI / 180;
    c.strokeStyle = P.ink; c.lineWidth = wdt; c.lineCap = "round";
    c.beginPath(); c.moveTo(855, 146);
    c.lineTo(855 + Math.sin(a) * len, 146 - Math.cos(a) * len); c.stroke();
  };
  hand(128.5, 28, 6);   // hour hand just past IIII
  hand(102, 42, 4);     // minute hand on 17 minutes — stopped at 4:17
  c.fillStyle = P.brassDark; c.beginPath(); c.arc(855, 146, 6, 0, 7); c.fill();
  box(c, 838, 204, 34, 14, P.woodDark); // pendulum case hint
}

function drawVent(c, s) {
  box(c, 84, 428, 118, 84, s.ventOpen ? "#0d0f16" : "#3c4356", "#222839");
  if (s.ventOpen) {
    box(c, 84, 428, 118, 16, "#59637c", "#222839"); // lifted grille
    drawItemIcon(c, "smallkey", 143, 478, 1.1);
  } else {
    c.fillStyle = "#59637c";
    for (let i = 0; i < 5; i++) c.fillRect(94, 440 + i * 14, 98, 7);
    for (const [x, y] of [[92, 436], [186, 436], [92, 496], [186, 496]]) {
      c.fillStyle = P.brass; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
      c.strokeStyle = P.ink; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.stroke();
    }
  }
}

function drawDesk(c, s, t) {
  box(c, 470, 404, 330, 18, P.wood, "#2c1a08");           // top
  box(c, 486, 422, 300, 128, "#54341a", "#2c1a08");       // body
  box(c, 726, 438, 46, 100, "#3f2712");                    // side panel
  // drawer
  if (s.drawerOpen) {
    box(c, 556, 446, 170, 70, "#2c1a08", P.wood);
    box(c, 566, 452, 150, 52, "#1c1006");
    drawItemIcon(c, "screwdriver", 641, 478, 1.2);
    box(c, 556, 510, 170, 14, P.wood, "#2c1a08");
  } else {
    box(c, 566, 452, 150, 62, P.wood, "#2c1a08");
    c.fillStyle = P.brass; c.beginPath(); c.arc(641, 483, 9, 0, 7); c.fill();
  }
  // papers, mug, gears on top
  c.save(); c.translate(660, 398); c.rotate(-0.06); box(c, -52, -10, 104, 16, P.paper); c.restore();
  c.save(); c.translate(700, 392); c.rotate(0.1); box(c, -40, -8, 80, 14, "#d8c9a4"); c.restore();
  drawSymbol(c, "star", 762, 392, 13, P.brass); drawSymbol(c, "star", 736, 398, 9, P.brassDark);
  box(c, 606, 380, 26, 24, "#31456e", "#1c2a44"); text(c, "~", 619, 393, 20, P.paper);
  // lamp
  box(c, 500, 396, 44, 8, P.brassDark);
  c.strokeStyle = P.brassDark; c.lineWidth = 6;
  c.beginPath(); c.moveTo(522, 396); c.lineTo(522, 348); c.stroke();
  c.fillStyle = s.lampOn ? "#f2c14e" : "#7a6a45";
  c.beginPath(); c.moveTo(492, 350); c.lineTo(552, 350); c.lineTo(536, 316); c.lineTo(508, 316); c.closePath(); c.fill();
  if (s.lampOn) {
    const g = c.createRadialGradient(522, 356, 6, 522, 356, 90);
    g.addColorStop(0, `rgba(255,220,150,${0.55 + 0.05 * Math.sin(t * 7)})`);
    g.addColorStop(1, "rgba(255,220,150,0)");
    c.fillStyle = g; c.beginPath(); c.arc(522, 356, 90, 0, 7); c.fill();
  }
}

function drawPlant(c) {
  box(c, 806, 500, 52, 56, "#7a3b2e", "#4c2018");
  c.strokeStyle = "#2e5a3c"; c.lineWidth = 5; c.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    c.beginPath(); c.moveTo(832, 502);
    c.quadraticCurveTo(832 + Math.cos(a) * 34, 502 + Math.sin(a) * 44,
      832 + Math.cos(a) * 52, 502 + Math.sin(a) * 76); c.stroke();
    c.fillStyle = "#3c7a4c";
    c.beginPath(); c.ellipse(832 + Math.cos(a) * 54, 502 + Math.sin(a) * 78, 13, 7, a, 0, 7); c.fill();
  }
}

function lockLight(c, x, y, open) {
  c.fillStyle = open ? P.green : P.red;
  c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill();
  c.strokeStyle = "rgba(0,0,0,0.5)"; c.lineWidth = 2; c.stroke();
  c.strokeStyle = "#10240f"; c.lineWidth = 2.5; c.beginPath(); if (open) { c.moveTo(x - 4, y); c.lineTo(x - 1, y + 3.5); c.lineTo(x + 4.5, y - 3.5); } else { c.moveTo(x - 3.5, y - 3.5); c.lineTo(x + 3.5, y + 3.5); c.moveTo(x + 3.5, y - 3.5); c.lineTo(x - 3.5, y + 3.5); } c.stroke();
}

function drawDoor(c, s, t) {
  const open = locksOpen(s) === 3;
  box(c, 976, 62, 244, 500, P.woodDark, "#1c1006");
  if (open) {
    const g = c.createLinearGradient(986, 0, 1210, 0);
    g.addColorStop(0, "#ffe9b0"); g.addColorStop(1, "#fff7dd");
    box(c, 986, 74, 224, 486, g);
    drawSymbol(c, "sun", 1098, 220, 40, "#e8a93c");
    text(c, "the way out", 1098, 300, 26, "#7a5210", "center", "italic");
    box(c, 986, 74, 54, 486, P.wood, "#2c1a08"); // swung door edge
    return;
  }
  const dg = c.createLinearGradient(986, 0, 1210, 0);
  dg.addColorStop(0, "#5e3c1e"); dg.addColorStop(0.5, "#6f4826"); dg.addColorStop(1, "#4c2e15");
  box(c, 986, 74, 224, 486, dg);
  for (const y of [110, 300]) box(c, 1006, y, 184, 150, "rgba(0,0,0,0.14)", "#3a2410");
  c.fillStyle = "rgba(0,0,0,0.25)";
  for (let x = 1010; x < 1200; x += 34) c.fillRect(x, 74, 3, 486);
  // chain + padlock
  if (!s.locks.padlock) {
    c.strokeStyle = "#9aa3b5"; c.lineWidth = 7; c.setLineDash([10, 6]);
    c.beginPath(); c.moveTo(986, 262); c.quadraticCurveTo(1098, 322, 1210, 262); c.stroke();
    c.setLineDash([]);
    rr(c, 1072, 292, 52, 46, 8); c.fillStyle = P.brass; c.fill();
    c.strokeStyle = P.brassDark; c.lineWidth = 3; c.stroke();
    c.strokeStyle = "#c8cfdd"; c.lineWidth = 7;
    c.beginPath(); c.arc(1098, 292, 17, Math.PI, 0); c.stroke();
    c.fillStyle = P.ink; c.beginPath(); c.arc(1098, 312, 7, 0, 7); c.fill();
    c.fillRect(1095, 312, 6, 14);
  } else {
    c.strokeStyle = "#9aa3b5"; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(1012 + i * 17, 540, 8, 0, 7); c.stroke(); } // fallen chain
  }
  lockLight(c, 1098, 252, s.locks.padlock);
  // keypad on the door
  rr(c, 1146, 250, 58, 92, 8); c.fillStyle = "#1a2030"; c.fill();
  c.strokeStyle = P.brassDark; c.lineWidth = 3; c.stroke();
  box(c, 1154, 258, 42, 20, s.locks.keypad ? "#1d4028" : "#0d2b1c");
  text(c, s.locks.keypad ? "OPEN" : "····", 1175, 269, 15, P.green);
  c.fillStyle = "#39435c";
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    rr(c, 1154 + col * 15, 286 + r * 16, 12, 12, 3); c.fill();
  }
  lockLight(c, 1175, 232, s.locks.keypad);
  // symbol dial wheel
  c.fillStyle = "#2a2118"; c.beginPath(); c.arc(1055, 395, 45, 0, 7); c.fill();
  c.strokeStyle = P.brass; c.lineWidth = 5; c.stroke();
  c.fillStyle = P.brassDark; c.beginPath(); c.arc(1055, 395, 30, 0, 7); c.fill();
  const syms = ["star", "sun", "heart"];
  syms.forEach((g, i) => {
    const a = -Math.PI / 2 + i * 2.1 + (s.locks.dial ? 0 : 0.5);
    drawSymbol(c, g, 1055 + Math.cos(a) * 37, 395 + Math.sin(a) * 37, 10, P.glow);
  });
  drawSymbol(c, s.locks.dial ? "heart" : "star", 1055, 395, 13, P.paper);
  lockLight(c, 1055, 336, s.locks.dial);
  // handle
  c.fillStyle = P.brass; c.beginPath(); c.arc(1188, 420, 11, 0, 7); c.fill();
  text(c, "THREE LOCKS", 1098, 112, 21, P.glow);
}

function drawHud(c, s) {
  box(c, 0, 0, W, 46, "rgba(10,13,22,0.88)");
  text(c, "The Clockmaker's Last Room", 18, 24, 22, P.paper, "left");
  const names = [["padlock", "chain lock"], ["keypad", "keypad lock"], ["dial", "dial lock"]];
  names.forEach(([k, label], i) => {
    const x = 548 + i * 158;
    rr(c, x, 8, 150, 30, 15);
    c.fillStyle = s.locks[k] ? "rgba(87,217,119,0.25)" : "rgba(224,82,82,0.18)"; c.fill();
    c.strokeStyle = s.locks[k] ? P.green : P.red; c.lineWidth = 2; c.stroke();
    text(c, `${label} ${s.locks[k] ? "OPEN" : "shut"}`, x + 75, 24, 16, P.paper);
  });
  text(c, elapsedText(s), 1078, 24, 20, P.paper);
  rr(c, 1146, 8, 118, 30, 15); c.fillStyle = "#31456e"; c.fill();
  c.strokeStyle = P.brass; c.lineWidth = 2; c.stroke();
  text(c, "Hint (H)", 1205, 24, 17, P.paper);
}

function drawInventory(c, s) {
  box(c, 0, 644, W, 76, "rgba(10,13,22,0.92)");
  box(c, 0, 644, W, 3, P.brassDark);
  text(c, "Inventory", 18, 668, 18, P.paper, "left");
  text(c, s.message, 18, 698, 19, P.glow, "left", "italic");
  for (let i = 0; i < 5; i++) {
    const x = 880 + i * 78, y = 654;
    rr(c, x, y, 66, 56, 10);
    c.fillStyle = "rgba(255,255,255,0.06)"; c.fill();
    const item = s.inventory[i];
    c.strokeStyle = item && s.selected === item ? P.glow : "rgba(255,255,255,0.25)";
    c.lineWidth = item && s.selected === item ? 3 : 2; c.stroke();
    if (item) {
      drawItemIcon(c, item, x + 33, y + 20, 1);
      text(c, ITEMS[item].name, x + 33, y + 46, 12, P.paper);
    }
  }
}

function drawHover(c, s) {
  if (!s.hover || s.panel || s.escaped) return;
  const h = HOTSPOTS.find((x) => x.id === s.hover);
  if (!h) return;
  c.strokeStyle = "rgba(255,217,138,0.85)"; c.lineWidth = 3; c.setLineDash([8, 6]);
  rr(c, h.x, h.y, h.w, h.h, 10); c.stroke(); c.setLineDash([]);
  const label = h.label, wdt = label.length * 9.5 + 24;
  const x = Math.min(Math.max(h.x + h.w / 2 - wdt / 2, 8), W - wdt - 8);
  const y = Math.max(h.y - 40, 54);
  rr(c, x, y, wdt, 32, 8); c.fillStyle = "rgba(10,13,22,0.92)"; c.fill();
  c.strokeStyle = P.brass; c.lineWidth = 2; c.stroke();
  text(c, label, x + wdt / 2, y + 17, 17, P.paper);
}

function drawEscape(c, s) {
  c.fillStyle = "rgba(255,244,205,0.28)"; c.fillRect(0, 46, W, 598);
  rr(c, 340, 190, 600, 300, 18);
  c.fillStyle = "rgba(16,20,32,0.94)"; c.fill();
  c.strokeStyle = P.brass; c.lineWidth = 4; c.stroke();
  text(c, " YOU ESCAPED!", 640, 262, 54, P.glow);
  text(c, "All three locks open — chain, keypad and dial.", 640, 322, 24, P.paper);
  text(c, `Time ${elapsedText(s)}   ·   Moves ${s.moves}   ·   Hints ${s.hints}`, 640, 368, 24, P.paper);
  text(c, "The clockmaker tips his hat from the harbour sky.", 640, 410, 20, P.paper, "center", "italic");
  rr(c, 520, 432, 240, 44, 12); c.fillStyle = "#31456e"; c.fill();
  c.strokeStyle = P.brass; c.lineWidth = 2; c.stroke();
  text(c, "Play again (R)", 640, 455, 22, P.paper);
}
export { rr, box, text };

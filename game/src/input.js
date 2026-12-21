// input.js — mouse + keyboard. One job: turn clicks into puzzle actions.
import { HOTSPOTS } from "./config.js";
import { clickHotspot, pressKeypad, turnDial, tryDial, hint } from "./puzzles.js";
import { KEYPAD_KEYS, DIAL_BUTTONS } from "./panels.js";
import { say } from "./state.js";

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

export function bindInput(canvas, s, reset) {
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
  };
  canvas.addEventListener("mousemove", (e) => {
    const p = pos(e);
    const h = HOTSPOTS.find((r) => inRect(p.x, p.y, r));
    s.hover = h ? h.id : null;
    canvas.style.cursor = h || s.panel ? "pointer" : "default";
  });
  canvas.addEventListener("click", (e) => {
    const p = pos(e);
    if (s.escaped) { if (inRect(p.x, p.y, { x: 520, y: 432, w: 240, h: 44 })) reset(); return; }
    if (p.y < 46 && p.x > 1146) return hint(s);               // Hint button
    if (s.panel) {
      if (inRect(p.x, p.y, { x: 838, y: 112, w: 40, h: 40 })) { s.panel = null; return; }
      if (s.panel === "keypad") {
        const k = KEYPAD_KEYS.find((r) => inRect(p.x, p.y, r));
        if (k) pressKeypad(s, k.key);
      } else if (s.panel === "dial") {
        const b = DIAL_BUTTONS.find((r) => inRect(p.x, p.y, r));
        if (b?.try) tryDial(s); else if (b) turnDial(s, b.wheel, b.dir);
      }
      return;
    }
    // inventory slots: select / read the note
    if (p.y > 644) {
      for (let i = 0; i < s.inventory.length; i++) {
        if (inRect(p.x, p.y, { x: 880 + i * 78, y: 654, w: 66, h: 56 })) {
          const item = s.inventory[i];
          s.selected = item;
          if (item === "note") s.panel = "note";
          else say(s, `Selected. Now click where it belongs.`);
          return;
        }
      }
      return;
    }
    const h = HOTSPOTS.find((r) => inRect(p.x, p.y, r));
    if (h) clickHotspot(s, h.id);
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") s.panel = null;
    else if (e.key === "h" || e.key === "H") hint(s);
    else if (e.key === "r" || e.key === "R") reset();
    else if (s.panel === "keypad" && /^[0-9]$/.test(e.key)) pressKeypad(s, e.key);
    else if (s.panel === "keypad" && e.key === "Backspace") pressKeypad(s, "<");
  });
}

// state.js — game state and its transitions. One job: what is true right now.
export function newGame() {
  return {
    startedAt: Date.now(), elapsed: 0, moves: 0, hints: 0,
    inventory: [], selected: null,
    drawerOpen: false, ventOpen: false, cabinetOpen: false, lampOn: true,
    locks: { padlock: false, keypad: false, dial: false },
    panel: null,            // null | keypad | dial | painting | clock | note
    keypadEntry: "", dialWheels: [3, 4, 5],
    message: "Locked in the clockmaker's last room. Three locks on the door — search the room.",
    messageAt: Date.now(), hover: null, escaped: false, shake: 0, flash: null,
    lastProgressAt: Date.now(),
  };
}
export function say(s, text) { s.message = text; s.messageAt = Date.now(); }
export function give(s, item) {
  if (!s.inventory.includes(item)) s.inventory.push(item);
  s.selected = item; s.lastProgressAt = Date.now();
}
export function has(s, item) { return s.inventory.includes(item); }
export function locksOpen(s) { return Object.values(s.locks).filter(Boolean).length; }
export function unlock(s, lock) {
  s.locks[lock] = true; s.flash = { lock, at: Date.now() }; s.lastProgressAt = Date.now();
}
export function elapsedText(s) {
  const sec = Math.floor((s.escaped ? s.elapsed : Date.now() - s.startedAt) / 1000);
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}

// puzzles.js — the clue chain: what each click does, hints, win check.
import { KEYPAD_CODE, DIAL_ANSWER } from "./config.js";
import { say, give, has, unlock, locksOpen } from "./state.js";
import { sfx } from "./audio.js";

export function clickHotspot(s, id) {
  s.moves++;
  switch (id) {
    case "drawer":
      if (!s.drawerOpen) {
        s.drawerOpen = true; give(s, "screwdriver"); sfx.pickup();
        say(s, "Drawer open — took the screwdriver. Something in here is screwed shut…");
      } else say(s, "The drawer is empty now, but for pencil shavings.");
      break;
    case "vent":
      if (s.ventOpen) say(s, "The vent is open and empty.");
      else if (has(s, "screwdriver")) {
        s.ventOpen = true; give(s, "smallkey"); sfx.pickup();
        say(s, "Screws out — behind the vent grille, a small key!");
      } else { sfx.denied(); say(s, "A vent grille, held by four screws. I need a tool."); }
      break;
    case "cabinet":
      if (s.cabinetOpen) say(s, "The cabinet stands open.");
      else if (has(s, "smallkey")) {
        s.cabinetOpen = true; give(s, "brasskey"); give(s, "note"); s.selected = "brasskey"; sfx.pickup();
        say(s, "Small key turns! Inside: a brass key and a torn note (click it in your bag).");
      } else { sfx.denied(); say(s, "A locked cabinet. A small keyhole glints in the lamplight."); }
      break;
    case "padlock":
      if (s.locks.padlock) say(s, "The chain lies on the floor, beaten.");
      else if (has(s, "brasskey")) {
        unlock(s, "padlock"); sfx.unlock();
        say(s, `Brass key turns — chain padlock OPEN! (${locksOpen(s)}/3 locks)`);
        checkEscape(s);
      } else { sfx.denied(); say(s, "A heavy chain padlock. It wants a brass key."); }
      break;
    case "keypad":
      if (s.locks.keypad) say(s, "The keypad glows green: OPEN.");
      else { s.panel = "keypad"; s.keypadEntry = ""; sfx.click(); }
      break;
    case "dial":
      if (s.locks.dial) say(s, "The dial sits at star–sun–heart, open.");
      else { s.panel = "dial"; sfx.click(); }
      break;
    case "painting": s.panel = "painting"; sfx.click(); break;
    case "clock": s.panel = "clock"; sfx.click(); break;
    case "door": {
      const left = 3 - locksOpen(s);
      if (left === 0) checkEscape(s);
      else { sfx.denied(); say(s, `The door won't budge — ${left} lock${left > 1 ? "s" : ""} still shut (chain, keypad, dial).`); }
      break;
    }
    case "lamp":
      s.lampOn = !s.lampOn; sfx.click();
      say(s, s.lampOn ? "Lamp on. The room breathes again." : "Lamp off — moonlight only. Spooky, but I can still see the clues.");
      break;
    case "books": sfx.click(); say(s, "Clockmaking manuals, tide tables, one hollow book. Empty. Typical."); break;
    case "window": sfx.click(); say(s, "Bars on the window, harbour lights far below. The door is the only way."); break;
    case "plant": sfx.click(); say(s, "A dusty plant. Someone watered it recently — or something did."); break;
    case "rug": sfx.click(); say(s, "Under the rug: floorboards, a coin, no trapdoor. The coin is fake."); break;
  }
}

export function pressKeypad(s, key) {
  sfx.click();
  if (key === "C") s.keypadEntry = "";
  else if (key === "<") s.keypadEntry = s.keypadEntry.slice(0, -1);
  else if (s.keypadEntry.length < 4) s.keypadEntry += key;
  if (s.keypadEntry.length === 4) {
    if (s.keypadEntry === KEYPAD_CODE) {
      unlock(s, "keypad"); s.panel = null; sfx.unlock();
      say(s, `0417 — the stopped clock's time. Keypad OPEN! (${locksOpen(s)}/3 locks)`);
      checkEscape(s);
    } else {
      s.shake = Date.now(); s.keypadEntry = ""; sfx.denied();
      say(s, "Wrong code. The keypad buzzes. What time did the room stop?");
    }
  }
}

export function turnDial(s, wheel, dir) {
  s.dialWheels[wheel] = (s.dialWheels[wheel] + dir + 6) % 6;
  sfx.turn();
}
export function tryDial(s) {
  if (s.dialWheels.every((v, i) => v === DIAL_ANSWER[i])) {
    unlock(s, "dial"); s.panel = null; sfx.unlock();
    say(s, `Star–sun–heart, as the painting promised. Dial OPEN! (${locksOpen(s)}/3 locks)`);
    checkEscape(s);
  } else {
    s.shake = Date.now(); sfx.denied();
    say(s, "The dial resists. The order is painted somewhere in this room…");
  }
}

function checkEscape(s) {
  if (locksOpen(s) === 3 && !s.escaped) {
    s.escaped = true; s.elapsed = Date.now() - s.startedAt; s.panel = null;
    sfx.win(); say(s, "All three locks open — you're out!");
  }
}

// A hint only once the room has stalled: names the next link in the chain.
export function hint(s) {
  s.hints++; sfx.click();
  if (s.escaped) return say(s, "You're already out. R to play again.");
  if (!has(s, "screwdriver")) return say(s, "Start with the desk — drawers hide tools.");
  if (!s.ventOpen) return say(s, "The screwdriver fits the vent grille's four screws (left wall).");
  if (!s.cabinetOpen) return say(s, "The small key fits the bookshelf cabinet.");
  if (!s.locks.padlock) return say(s, "The brass key opens the chain padlock on the door.");
  if (!s.locks.keypad) return say(s, "Keypad: four digits — the time the wall clock stopped (click the clock).");
  if (!s.locks.dial) return say(s, "Dial: three symbols in the painting's circled order (click the painting).");
  return say(s, "Click the door.");
}

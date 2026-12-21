// shots.js — ?shot= states for real screenshots of the game's own code.
import { give, unlock, say } from "./state.js";

export function applyShot(s, name) {
  if (!name) return;
  s.startedAt = Date.now() - 167000; // 02:47 on the clock
  if (name === "cover") {
    // mid-game: chain beaten, keypad + dial still shut, bag full of clues
    s.drawerOpen = s.ventOpen = s.cabinetOpen = true;
    give(s, "screwdriver"); give(s, "smallkey"); give(s, "note"); give(s, "brasskey");
    unlock(s, "padlock"); s.moves = 9;
    say(s, "Chain padlock OPEN! (1/3 locks) — keypad and dial remain…");
  } else if (name === "keypad") {
    s.drawerOpen = s.ventOpen = s.cabinetOpen = true;
    give(s, "screwdriver"); give(s, "smallkey"); give(s, "note"); give(s, "brasskey");
    unlock(s, "padlock"); s.panel = "keypad"; s.keypadEntry = "04"; s.moves = 11;
    say(s, "Four digits. The clock stopped at…");
  } else if (name === "dial") {
    s.drawerOpen = s.ventOpen = s.cabinetOpen = true;
    give(s, "screwdriver"); give(s, "smallkey"); give(s, "note"); give(s, "brasskey");
    unlock(s, "padlock"); unlock(s, "keypad");
    s.panel = "dial"; s.dialWheels = [0, 1, 4]; s.moves = 14;
    say(s, "Star, sun… and the third symbol from the painting.");
  } else if (name === "escape") {
    s.drawerOpen = s.ventOpen = s.cabinetOpen = true;
    give(s, "screwdriver"); give(s, "smallkey"); give(s, "note"); give(s, "brasskey");
    unlock(s, "padlock"); unlock(s, "keypad"); unlock(s, "dial");
    s.escaped = true; s.elapsed = 167000; s.moves = 16; s.hints = 1;
    say(s, "All three locks open — you're out!");
  }
}

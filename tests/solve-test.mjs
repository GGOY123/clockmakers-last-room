// solve-test.mjs — headless proof the clue chain solves end to end.
import { newGame } from "../game/src/state.js";
import { clickHotspot, pressKeypad, turnDial, tryDial, hint } from "../game/src/puzzles.js";

let pass = 0, fail = 0;
const check = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? "PASS" : "FAIL"} ${name}`); };

const s = newGame();
// locked things refuse before their key exists
clickHotspot(s, "vent");    check("vent refuses without screwdriver", !s.ventOpen);
clickHotspot(s, "cabinet"); check("cabinet refuses without small key", !s.cabinetOpen);
clickHotspot(s, "padlock"); check("padlock refuses without brass key", !s.locks.padlock);
clickHotspot(s, "door");    check("door refuses with 3 locks shut", !s.escaped);
// the chain
clickHotspot(s, "drawer");  check("drawer gives screwdriver", s.inventory.includes("screwdriver"));
clickHotspot(s, "vent");    check("vent gives small key", s.inventory.includes("smallkey"));
clickHotspot(s, "cabinet"); check("cabinet gives brass key + note",
  s.inventory.includes("brasskey") && s.inventory.includes("note"));
clickHotspot(s, "padlock"); check("brass key opens chain padlock", s.locks.padlock);
// keypad: wrong then right (clock stopped 4:17)
clickHotspot(s, "keypad");
"1234".split("").forEach((d) => pressKeypad(s, d));
check("wrong keypad code rejected", !s.locks.keypad);
"0417".split("").forEach((d) => pressKeypad(s, d));
check("0417 opens keypad", s.locks.keypad);
// dial: wrong then moon-star-anchor
clickHotspot(s, "dial"); tryDial(s);
check("wrong dial order rejected", !s.locks.dial);
s.dialWheels = [3, 4, 5];
turnDial(s, 0, -3); turnDial(s, 1, -3); turnDial(s, 2, -3);
tryDial(s);
check("moon-star-anchor opens dial", s.locks.dial);
check("all three locks -> escaped", s.escaped);
// hint names a next step without solving
const s2 = newGame(); hint(s2);
check("hint works and counts", s2.hints === 1 && s2.message.includes("desk"));

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

// main.js — boot + render loop. The Clockmaker's Last Room:
// one room, three locks (chain padlock, keypad, symbol dial), a clue chain
// drawer → screwdriver → vent → small key → cabinet → brass key + note,
// the stopped clock (4:17) for the keypad, the star painting for the dial.
import { newGame } from "./state.js";
import { drawRoom } from "./room-art.js";
import { drawPanel } from "./panels.js";
import { bindInput } from "./input.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let state = newGame();
applyShot(state, new URLSearchParams(location.search).get("shot"));

function reset() {
  const fresh = newGame();
  Object.assign(state, fresh);
}
bindInput(canvas, state, reset);
canvas.dataset.state = "boot"; // playtest hook

function frame() {
  drawRoom(ctx, state);
  drawPanel(ctx, state);
  canvas.dataset.state = JSON.stringify({panel:state.panel,entry:state.keypadEntry,locks:state.locks,escaped:state.escaped,inv:state.inventory});
  requestAnimationFrame(frame);
}
frame();

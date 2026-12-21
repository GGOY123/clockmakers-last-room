// config.js — room layout, hotspots, clue constants. One job: where things are.
export const W = 1280, H = 720;
export const KEYPAD_CODE = "0417";            // the stopped clock: 4:17
export const DIAL_SYMBOLS = ["star", "sun", "heart", "rook", "diamond", "club"];
export const DIAL_ANSWER = [0, 1, 2];         // star, sun, heart — circled in the painting
export const ITEMS = {
  screwdriver: { name: "Screwdriver" },
  smallkey:    { name: "Small key" },
  brasskey:    { name: "Brass key" },
  note:        { name: "Torn note" },
};
// Clickable regions of the single-frame room. Order = draw/hit priority.
export const HOTSPOTS = [
  { id: "keypad",  x: 1146, y: 250, w: 58,  h: 92,  label: "Keypad lock" },
  { id: "dial",    x: 1012, y: 352, w: 86,  h: 86,  label: "Symbol dial lock" },
  { id: "padlock", x: 1062, y: 268, w: 66,  h: 78,  label: "Chain padlock" },
  { id: "door",    x: 986,  y: 74,  w: 224, h: 486, label: "Locked door — three locks" },
  { id: "clock",   x: 796,  y: 76,  w: 118, h: 140, label: "Stopped wall clock" },
  { id: "painting",x: 536,  y: 84,  w: 232, h: 196, label: "Star-chart painting" },
  { id: "drawer",  x: 566,  y: 452, w: 150, h: 62,  label: "Desk drawer" },
  { id: "lamp",    x: 486,  y: 318, w: 70,  h: 96,  label: "Desk lamp" },
  { id: "cabinet", x: 312,  y: 392, w: 146, h: 108, label: "Locked cabinet" },
  { id: "books",   x: 304,  y: 118, w: 162, h: 262, label: "Bookshelf" },
  { id: "vent",    x: 84,   y: 428, w: 118, h: 84,  label: "Wall vent" },
  { id: "window",  x: 66,   y: 88,  w: 206, h: 252, label: "Window — night outside" },
  { id: "plant",   x: 788,  y: 420, w: 84,  h: 140, label: "Dusty plant" },
  { id: "rug",     x: 420,  y: 566, w: 420, h: 74,  label: "Worn rug" },
];
export const PALETTE = {
  wall: "#2c3550", wallDark: "#1d2438", floor: "#4a3220", floorDark: "#33200f",
  wood: "#6b4423", woodDark: "#4c2e15", brass: "#d9a441", brassDark: "#9c7024",
  paper: "#e8dcc0", ink: "#2a2118", glow: "#ffd98a", red: "#e05252", green: "#57d977",
  moon: "#cfe3ff",
};

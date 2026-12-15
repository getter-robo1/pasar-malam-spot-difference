// scenes-town.js — pelabuhan, warung kopi, kota tua.
// Variant 1 repaints the same place at a different hour.

import {
  makeElement, paintSkyGradient, paintSun, paintMoon,
  paintWaveRows, paintGroundBand, OUTLINE,
} from "./scene-painter.js";

const W = 620;
const H = 540;

function scatterDots(ctx, count, topY, bottomY, colour, radius, seed) {
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    const x = (((Math.sin(seed + i * 127.1) * 43758.5453) % 1) + 1) % 1 * W;
    const y = topY + (((Math.sin(seed + i * 311.7) * 12543.123) % 1) + 1) % 1 * (bottomY - topY);
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  }
}

// ----------------------------------------------------------------- harbor

export function buildHarborScene(variant) {
  const palettes = [
    { skyTop: "#4361ee", skyBottom: "#bde0fe", sea: "#0077b6", dock: "#8a5a2b" },
    { skyTop: "#7209b7", skyBottom: "#ff9e6d", sea: "#3a0ca3", dock: "#6b4226" },
  ];
  return {
    id: "harbor",
    name: variant ? "Pelabuhan Senja" : "Pelabuhan",
    background: "harbor",
    palette: palettes[variant % 2],
    elements: [
      makeElement("ha-birds", "birdFlock", 160, 70, { color: "#22223b", count: 6, label: "birds", radius: 74 }),
      makeElement("ha-cloud", "cloud", 420, 64, { color: "#ffffff", s: 0.95, label: "cloud" }),
      makeElement("ha-flag", "flag", 96, 300, { color: "#ff5d5d", label: "flag" }),
      makeElement("ha-lamp-a", "lampPost", 196, 356, { color: "#ffd166", label: "dock lamp" }),
      makeElement("ha-lamp-b", "lampPost", 452, 356, { color: "#ffd166", label: "dock lamp" }),
      makeElement("ha-boat-a", "boat", 150, 452, { color: "#ff5d5d", s: 1.2, label: "boat", radius: 60 }),
      makeElement("ha-boat-b", "boat", 356, 478, { color: "#ffb627", s: 1.25, flip: true, label: "boat", radius: 62 }),
      makeElement("ha-boat-c", "boat", 530, 440, { color: "#2ec4b6", s: 1.05, label: "boat", radius: 56 }),
      makeElement("ha-fruit-a", "fruitBasket", 262, 400, { color: "#ef476f", s: 0.95, label: "cargo basket" }),
      makeElement("ha-fruit-b", "fruitBasket", 540, 372, { color: "#ff8a3d", s: 0.9, label: "cargo basket" }),
      makeElement("ha-person-a", "person", 310, 384, { color: "#4d96ff", label: "sailor" }),
      makeElement("ha-person-b", "person", 120, 380, { color: "#f15bb5", s: 0.95, flip: true, label: "sailor" }),
      makeElement("ha-cat", "cat", 404, 404, { color: "#ff8a3d", s: 0.85, label: "cat" }),
      makeElement("ha-fish", "fishSchool", 240, 512, { color: "#ffb627", count: 5, label: "fish", radius: 74 }),
      makeElement("ha-lantern", "lantern", 310, 150, { color: "#ffb627", label: "lantern" }),
      makeElement("ha-bird", "bird", 540, 140, { color: "#ffffff", label: "seagull" }),
      makeElement("ha-add-balloon", "balloon", 220, 140, { color: "#f15bb5", s: 0.9, label: "balloon", addOnly: true }),
      makeElement("ha-add-duck", "duck", 500, 510, { color: "#ffd166", s: 0.85, label: "duck", addOnly: true }),
      makeElement("ha-add-kite", "kite", 96, 150, { color: "#8be04e", s: 0.85, label: "kite", addOnly: true }),
    ],
  };
}

export function paintHarborBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  paintSun(ctx, 556, 66, 32, "#ffd6a5");
  // Lighthouse on the point.
  ctx.fillStyle = "#fff6e3";
  ctx.beginPath(); ctx.moveTo(66, 330); ctx.lineTo(80, 170); ctx.lineTo(112, 170); ctx.lineTo(126, 330); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#e63946";
  for (const y of [206, 258]) {
    ctx.beginPath();
    ctx.moveTo(76 - (y - 170) * 0.06, y); ctx.lineTo(116 + (y - 170) * 0.06, y);
    ctx.lineTo(118 + (y - 170) * 0.06, y + 26); ctx.lineTo(74 - (y - 170) * 0.06, y + 26);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#33415c";
  ctx.fillRect(78, 140, 36, 32);
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(96, 156, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.moveTo(70, 142); ctx.lineTo(96, 112); ctx.lineTo(122, 142); ctx.closePath(); ctx.fill();
  // Light beam.
  ctx.fillStyle = "rgba(255,209,102,0.28)";
  ctx.beginPath(); ctx.moveTo(107, 156); ctx.lineTo(360, 104); ctx.lineTo(360, 196); ctx.closePath(); ctx.fill();
  // Warehouses.
  for (const [x, wall] of [[250, "#f4a261"], [392, "#e9c46a"], [520, "#90e0a8"]]) {
    ctx.fillStyle = wall;
    ctx.fillRect(x - 58, 262, 116, 76);
    ctx.strokeStyle = OUTLINE; ctx.strokeRect(x - 58, 262, 116, 76);
    ctx.fillStyle = "#bc4749";
    ctx.beginPath(); ctx.moveTo(x - 68, 264); ctx.lineTo(x, 224); ctx.lineTo(x + 68, 264); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Dock and sea.
  paintGroundBand(ctx, W, 338, 84, palette.dock);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 3;
  for (let x = 0; x <= W; x += 52) { ctx.beginPath(); ctx.moveTo(x, 338); ctx.lineTo(x, 422); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 380); ctx.lineTo(W, 380); ctx.stroke();
  paintGroundBand(ctx, W, 422, H - 422, palette.sea);
  paintWaveRows(ctx, W, 430, 532, ["rgba(255,255,255,0.55)", "rgba(180,240,255,0.4)"]);
}

// ------------------------------------------------------------ coffee warung

export function buildCoffeeWarungScene(variant) {
  const palettes = [
    { skyTop: "#ffd6a5", skyBottom: "#fff3d6", wall: "#f4a261", roof: "#bc4749", ground: "#d9a05b" },
    { skyTop: "#3a2a6d", skyBottom: "#93316b", wall: "#b5654d", roof: "#7a2e3f", ground: "#8a5a3b" },
  ];
  return {
    id: "coffee-warung",
    name: variant ? "Warung Kopi Malam" : "Warung Kopi",
    background: "coffeeWarung",
    palette: palettes[variant % 2],
    elements: [
      makeElement("cw-sign", "signBoard", 310, 128, { color: "#386641", s: 1.15, label: "coffee sign", radius: 58 }),
      makeElement("cw-awning", "awning", 310, 206, { color: "#ff5d5d", s: 1.5, label: "warung awning", radius: 88 }),
      makeElement("cw-window-a", "window", 128, 268, { color: "#ffe9a8", label: "window" }),
      makeElement("cw-window-b", "window", 492, 268, { color: "#ffe9a8", label: "window" }),
      makeElement("cw-lantern-a", "lantern", 196, 286, { color: "#ffb627", label: "lantern" }),
      makeElement("cw-lantern-b", "lantern", 424, 286, { color: "#f15bb5", label: "lantern" }),
      makeElement("cw-cup-a", "coffeeCup", 150, 430, { color: "#2ec4b6", s: 1.05, label: "coffee cup" }),
      makeElement("cw-cup-b", "coffeeCup", 470, 430, { color: "#ff5d5d", s: 1.05, flip: true, label: "coffee cup" }),
      makeElement("cw-person-a", "person", 238, 420, { color: "#4d96ff", s: 1.05, label: "customer" }),
      makeElement("cw-person-b", "person", 386, 420, { color: "#f15bb5", s: 1.05, flip: true, label: "customer" }),
      makeElement("cw-cat", "cat", 310, 498, { color: "#ff8a3d", label: "cat" }),
      makeElement("cw-bicycle", "bicycle", 96, 486, { color: "#2ec4b6", s: 1.05, label: "bicycle", radius: 56 }),
      makeElement("cw-pot", "pot", 528, 492, { color: "#bc4749", label: "plant pot" }),
      makeElement("cw-flower", "flower", 528, 434, { color: "#f15bb5", s: 0.95, label: "flower" }),
      makeElement("cw-bird", "bird", 96, 120, { color: "#4d96ff", label: "bird" }),
      makeElement("cw-string", "lanternString", 310, 62, { color: "#ffb627", count: 6, label: "lantern string", radius: 84 }),
      makeElement("cw-rooster", "rooster", 196, 500, { color: "#ef476f", s: 0.85, label: "rooster" }),
      makeElement("cw-add-balloon", "balloon", 524, 120, { color: "#8be04e", s: 0.9, label: "balloon", addOnly: true }),
      makeElement("cw-add-duck", "duck", 424, 500, { color: "#ffd166", s: 0.85, label: "duck", addOnly: true }),
      makeElement("cw-add-hat", "strawHat", 150, 356, { color: "#f4d35e", s: 0.9, label: "straw hat", addOnly: true }),
    ],
  };
}

export function paintCoffeeWarungBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  if (scene.name.includes("Malam")) {
    paintMoon(ctx, 556, 64, 26);
    scatterDots(ctx, 50, 8, 190, "rgba(255,246,227,0.8)", 2, 19);
  } else {
    paintSun(ctx, 556, 64, 32);
  }
  // Warung building.
  ctx.fillStyle = palette.wall;
  ctx.fillRect(84, 196, 452, 216);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.strokeRect(84, 196, 452, 216);
  ctx.fillStyle = palette.roof;
  ctx.beginPath(); ctx.moveTo(60, 200); ctx.lineTo(310, 118); ctx.lineTo(560, 200); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 4;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(60 + i * 50, 200 - i * 16);
    ctx.lineTo(560 - i * 50, 200 - i * 16);
    ctx.stroke();
  }
  // Counter with jars and snacks.
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(196, 330, 228, 20);
  ctx.fillRect(210, 350, 16, 62);
  ctx.fillRect(394, 350, 16, 62);
  ctx.strokeStyle = OUTLINE; ctx.strokeRect(196, 330, 228, 20);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = ["#ffb627", "#ff5d5d", "#8be04e", "#f15bb5", "#2ec4b6"][i];
    ctx.beginPath(); ctx.roundRect(216 + i * 42, 298, 30, 34, 7); ctx.fill(); ctx.stroke();
  }
  paintGroundBand(ctx, W, 412, H - 412, palette.ground);
  scatterDots(ctx, 40, 424, 532, "rgba(90,50,20,0.35)", 3, 23);
  // Tables.
  for (const x of [150, 470]) {
    ctx.fillStyle = "#6b4226";
    ctx.beginPath(); ctx.ellipse(x, 452, 56, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - 6, 452, 12, 44);
  }
}

// ---------------------------------------------------------------- old town

export function buildOldTownScene(variant) {
  const palettes = [
    { skyTop: "#90e0ef", skyBottom: "#fef9c3", street: "#9d8189" },
    { skyTop: "#5e60ce", skyBottom: "#ffc8dd", street: "#6d6875" },
  ];
  return {
    id: "old-town",
    name: variant ? "Kota Tua Senja" : "Kota Tua",
    background: "oldTown",
    palette: palettes[variant % 2],
    elements: [
      makeElement("ot-window-a", "window", 92, 168, { color: "#ffe9a8", s: 0.9, label: "window" }),
      makeElement("ot-window-b", "window", 92, 292, { color: "#ffe9a8", s: 0.9, label: "window" }),
      makeElement("ot-window-c", "window", 252, 150, { color: "#caf0f8", s: 0.9, label: "window" }),
      makeElement("ot-window-d", "window", 404, 168, { color: "#ffe9a8", s: 0.9, label: "window" }),
      makeElement("ot-window-e", "window", 536, 150, { color: "#caf0f8", s: 0.9, label: "window" }),
      makeElement("ot-window-f", "window", 536, 292, { color: "#ffe9a8", s: 0.9, label: "window" }),
      makeElement("ot-lamp-a", "lampPost", 176, 420, { color: "#ffd166", s: 1.05, label: "street lamp" }),
      makeElement("ot-lamp-b", "lampPost", 452, 420, { color: "#ffd166", s: 1.05, label: "street lamp" }),
      makeElement("ot-bicycle-a", "bicycle", 262, 478, { color: "#ff5d5d", s: 1.1, label: "bicycle", radius: 58 }),
      makeElement("ot-bicycle-b", "bicycle", 392, 492, { color: "#2ec4b6", flip: true, label: "bicycle", radius: 56 }),
      makeElement("ot-person-a", "person", 120, 452, { color: "#ffb627", label: "pedestrian" }),
      makeElement("ot-person-b", "person", 522, 452, { color: "#9b5de5", flip: true, label: "pedestrian" }),
      makeElement("ot-cat", "cat", 322, 420, { color: "#3d348b", s: 0.9, label: "cat" }),
      makeElement("ot-flag", "flag", 322, 120, { color: "#ef476f", label: "flag" }),
      makeElement("ot-birds", "birdFlock", 150, 62, { color: "#33415c", count: 5, label: "birds", radius: 72 }),
      makeElement("ot-cloud", "cloud", 480, 58, { color: "#ffffff", s: 0.9, label: "cloud" }),
      makeElement("ot-flowers", "flowerPatch", 92, 512, { color: "#f15bb5", count: 5, label: "flowers", radius: 70 }),
      makeElement("ot-pot", "pot", 552, 500, { color: "#bc4749", s: 0.9, label: "plant pot" }),
      makeElement("ot-add-balloon", "balloon", 252, 262, { color: "#ff5d5d", s: 0.9, label: "balloon", addOnly: true }),
      makeElement("ot-add-duck", "duck", 196, 510, { color: "#ffd166", s: 0.85, label: "duck", addOnly: true }),
      makeElement("ot-add-lantern", "lantern", 404, 292, { color: "#ffb627", s: 0.9, label: "lantern", addOnly: true }),
    ],
  };
}

export function paintOldTownBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  paintSun(ctx, 62, 58, 30, "#ffd6a5");
  // Colonial facades with stepped gables.
  const buildings = [
    [28, 128, "#f4a261", "#bc4749"], [188, 128, "#e9c46a", "#9d4edd"],
    [340, 128, "#90e0a8", "#386641"], [472, 128, "#ffc8dd", "#7209b7"],
  ];
  for (const [x, w, wall, roof] of buildings) {
    ctx.fillStyle = wall;
    ctx.fillRect(x, 150, w, 262);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.strokeRect(x, 150, w, 262);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - 6, 152); ctx.lineTo(x + w * 0.28, 152); ctx.lineTo(x + w * 0.28, 122);
    ctx.lineTo(x + w * 0.5, 96); ctx.lineTo(x + w * 0.72, 122); ctx.lineTo(x + w * 0.72, 152);
    ctx.lineTo(x + w + 6, 152); ctx.lineTo(x + w + 6, 170); ctx.lineTo(x - 6, 170);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Door.
    ctx.fillStyle = "#5c3a21";
    ctx.beginPath(); ctx.roundRect(x + w / 2 - 20, 336, 40, 76, [18, 18, 0, 0]); ctx.fill(); ctx.stroke();
  }
  paintGroundBand(ctx, W, 412, H - 412, palette.street);
  // Cobblestones.
  ctx.strokeStyle = "rgba(24,16,54,0.3)"; ctx.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    const y = 436 + row * 28;
    for (let x = (row % 2) * 34; x < W; x += 68) {
      ctx.beginPath(); ctx.ellipse(x + 30, y, 30, 12, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

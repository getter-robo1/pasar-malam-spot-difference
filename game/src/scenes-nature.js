// scenes-nature.js — sawah terasering, candi & gunung, pantai, hutan hujan,
// kebun teh. Variant 1 repaints the same place at a different hour.

import {
  makeElement, paintSkyGradient, paintSun, paintMountainRange,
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

// ----------------------------------------------------------- rice terraces

export function buildRiceTerracesScene(variant) {
  const palettes = [
    { skyTop: "#8ecae6", skyBottom: "#fef9c3", terraceA: "#8be04e", terraceB: "#57a773", water: "#a8dadc" },
    { skyTop: "#ffb37a", skyBottom: "#ffe8c2", terraceA: "#a7c957", terraceB: "#4c956c", water: "#f4d35e" },
  ];
  return {
    id: "rice-terraces",
    name: variant ? "Sawah Terasering Sore" : "Sawah Terasering",
    background: "riceTerraces",
    palette: palettes[variant % 2],
    elements: [
      makeElement("rt-birds", "birdFlock", 150, 70, { color: "#33415c", count: 6, label: "birds", radius: 74 }),
      makeElement("rt-cloud", "cloud", 430, 66, { color: "#ffffff", label: "cloud" }),
      makeElement("rt-palm-a", "palmTree", 62, 238, { color: "#2f9e44", label: "palm tree" }),
      makeElement("rt-palm-b", "palmTree", 556, 226, { color: "#37b24d", flip: true, s: 0.95, label: "palm tree" }),
      makeElement("rt-hat-a", "strawHat", 206, 300, { color: "#f4d35e", label: "straw hat" }),
      makeElement("rt-person-a", "person", 300, 330, { color: "#ff5d5d", s: 0.95, label: "farmer" }),
      makeElement("rt-person-b", "person", 452, 316, { color: "#4d96ff", s: 0.9, flip: true, label: "farmer" }),
      makeElement("rt-duck-a", "duck", 128, 392, { color: "#ffd166", label: "duck" }),
      makeElement("rt-duck-b", "duck", 498, 414, { color: "#ffffff", s: 0.9, flip: true, label: "duck" }),
      makeElement("rt-fish", "fishSchool", 300, 462, { color: "#ff8a3d", count: 5, label: "fish", radius: 76 }),
      makeElement("rt-flowers", "flowerPatch", 96, 492, { color: "#f15bb5", count: 6, label: "flowers", radius: 72 }),
      makeElement("rt-fruit", "fruitBasket", 540, 492, { color: "#ef476f", s: 0.95, label: "fruit basket" }),
      makeElement("rt-flag", "flag", 366, 240, { color: "#ef476f", s: 0.9, label: "flag" }),
      makeElement("rt-bird", "bird", 520, 130, { color: "#f15bb5", label: "bird" }),
      makeElement("rt-tree", "tree", 150, 210, { color: "#386641", s: 0.95, label: "tree" }),
      makeElement("rt-cat", "cat", 420, 498, { color: "#ff8a3d", s: 0.85, label: "cat" }),
      makeElement("rt-coconut", "coconut", 210, 452, { color: "#57a773", s: 0.9, label: "coconut" }),
      makeElement("rt-add-kite", "kite", 310, 130, { color: "#ff5d5d", s: 0.9, label: "kite", addOnly: true }),
      makeElement("rt-add-lantern", "lantern", 86, 330, { color: "#ffb627", s: 0.9, label: "lantern", addOnly: true }),
      makeElement("rt-add-rooster", "rooster", 356, 402, { color: "#ef476f", s: 0.85, label: "rooster", addOnly: true }),
    ],
  };
}

export function paintRiceTerracesBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  paintSun(ctx, 548, 62, 32);
  paintMountainRange(ctx, W, 226, 120, "rgba(56,102,65,0.55)", 3);
  // Curved terrace steps, alternating rice green and mirror water.
  const steps = 6;
  for (let step = 0; step < steps; step++) {
    const y = 222 + step * 54;
    ctx.fillStyle = step % 2 ? palette.terraceB : palette.terraceA;
    ctx.beginPath();
    ctx.moveTo(0, y + 54);
    ctx.lineTo(0, y + 18);
    ctx.quadraticCurveTo(W * 0.3, y - 16, W * 0.58, y + 10);
    ctx.quadraticCurveTo(W * 0.82, y + 30, W, y + 6);
    ctx.lineTo(W, y + 54);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(56,102,65,0.65)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, y + 18);
    ctx.quadraticCurveTo(W * 0.3, y - 16, W * 0.58, y + 10);
    ctx.quadraticCurveTo(W * 0.82, y + 30, W, y + 6);
    ctx.stroke();
    if (step % 2 === 0) {
      ctx.fillStyle = palette.water;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(120 + step * 76, y + 36, 74, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  scatterDots(ctx, 80, 250, 532, "rgba(255,255,255,0.35)", 2.5, 13);
  // Field hut.
  ctx.fillStyle = "#b07a3f";
  ctx.fillRect(238, 196, 84, 52);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.strokeRect(238, 196, 84, 52);
  ctx.fillStyle = "#7a4a21";
  ctx.beginPath(); ctx.moveTo(226, 198); ctx.lineTo(280, 158); ctx.lineTo(334, 198); ctx.closePath(); ctx.fill(); ctx.stroke();
}

// --------------------------------------------------------- temple & volcano

export function buildTempleMountainScene(variant) {
  const palettes = [
    { skyTop: "#5e60ce", skyBottom: "#ffc8dd", volcano: "#6d6875", ground: "#386641", stone: "#8d99ae" },
    { skyTop: "#ff9e6d", skyBottom: "#ffe8c2", volcano: "#7f5539", ground: "#4c956c", stone: "#a68a64" },
  ];
  return {
    id: "temple-mountain",
    name: variant ? "Candi & Gunung Senja" : "Candi & Gunung",
    background: "templeMountain",
    palette: palettes[variant % 2],
    elements: [
      makeElement("tm-birds", "birdFlock", 128, 66, { color: "#2b2d42", count: 5, label: "birds", radius: 72 }),
      makeElement("tm-cloud-a", "cloud", 470, 60, { color: "#fff1f2", s: 0.95, label: "cloud" }),
      makeElement("tm-cloud-b", "cloud", 300, 118, { color: "#ffe5ec", s: 0.75, label: "cloud" }),
      makeElement("tm-flag-a", "flag", 118, 356, { color: "#ff5d5d", label: "flag" }),
      makeElement("tm-flag-b", "flag", 502, 356, { color: "#ffb627", flip: true, label: "flag" }),
      makeElement("tm-lantern-a", "lantern", 196, 404, { color: "#ffb627", label: "lantern" }),
      makeElement("tm-lantern-b", "lantern", 426, 404, { color: "#ff5d5d", label: "lantern" }),
      makeElement("tm-tree-a", "tree", 62, 428, { color: "#2f9e44", s: 1.1, label: "tree" }),
      makeElement("tm-tree-b", "tree", 562, 428, { color: "#386641", s: 1.1, label: "tree" }),
      makeElement("tm-person-a", "person", 252, 468, { color: "#4d96ff", label: "visitor" }),
      makeElement("tm-person-b", "person", 372, 468, { color: "#f15bb5", flip: true, label: "visitor" }),
      makeElement("tm-flowers-a", "flowerPatch", 120, 502, { color: "#f15bb5", count: 6, label: "flowers", radius: 72 }),
      makeElement("tm-flowers-b", "flowerPatch", 506, 502, { color: "#ffb627", count: 5, label: "flowers", radius: 72 }),
      makeElement("tm-pot", "pot", 310, 500, { color: "#bc4749", s: 0.9, label: "offering pot" }),
      makeElement("tm-bird", "bird", 520, 150, { color: "#2ec4b6", label: "bird" }),
      makeElement("tm-balloon", "balloon", 84, 196, { color: "#ef476f", s: 0.9, label: "balloon" }),
      makeElement("tm-cat", "cat", 176, 500, { color: "#3d348b", s: 0.85, label: "cat" }),
      makeElement("tm-add-kite", "kite", 392, 196, { color: "#ffb627", s: 0.9, label: "kite", addOnly: true }),
      makeElement("tm-add-duck", "duck", 452, 500, { color: "#ffd166", s: 0.85, label: "duck", addOnly: true }),
      makeElement("tm-add-lantern", "lantern", 310, 330, { color: "#2ec4b6", s: 0.9, label: "lantern", addOnly: true }),
    ],
  };
}

export function paintTempleMountainBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  paintSun(ctx, 92, 130, 36, "#ffd6a5");
  // Volcano with a smoke curl.
  ctx.fillStyle = palette.volcano;
  ctx.beginPath();
  ctx.moveTo(120, 380); ctx.lineTo(268, 128); ctx.lineTo(316, 112); ctx.lineTo(364, 128); ctx.lineTo(512, 380);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath(); ctx.ellipse(316, 116, 30, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(338, 88, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(362, 64, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
  paintMountainRange(ctx, W, 404, 84, "rgba(56,102,65,0.6)", 9);
  paintGroundBand(ctx, W, 404, H - 404, palette.ground);
  // Tiered candi in front of the volcano.
  const tiers = [[196, 404, 228, 30], [222, 372, 176, 32], [248, 338, 124, 34], [272, 302, 76, 36]];
  for (const [x, y, w, h] of tiers) {
    ctx.fillStyle = palette.stone;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = "rgba(24,16,54,0.35)";
    for (let dx = 14; dx < w - 10; dx += 30) ctx.fillRect(x + dx, y + 8, 12, h - 16);
  }
  ctx.fillStyle = palette.stone;
  ctx.beginPath(); ctx.moveTo(310, 238); ctx.lineTo(348, 302); ctx.lineTo(272, 302); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Stone steps up the middle.
  ctx.fillStyle = "rgba(255,246,227,0.5)";
  for (let i = 0; i < 5; i++) ctx.fillRect(292, 404 + i * 24, 36, 10);
  scatterDots(ctx, 40, 420, 532, "rgba(255,246,227,0.35)", 3, 41);
}

// ------------------------------------------------------------------ beach

export function buildBeachScene(variant) {
  const palettes = [
    { skyTop: "#48cae4", skyBottom: "#caf0f8", sea: "#0096c7", sand: "#ffe8b6" },
    { skyTop: "#ff9e6d", skyBottom: "#ffe8c2", sea: "#2a7f9e", sand: "#ffd9a0" },
  ];
  return {
    id: "beach",
    name: variant ? "Pantai Sore" : "Pantai Cerah",
    background: "beach",
    palette: palettes[variant % 2],
    elements: [
      makeElement("be-birds", "birdFlock", 170, 66, { color: "#33415c", count: 6, label: "birds", radius: 74 }),
      makeElement("be-cloud", "cloud", 452, 62, { color: "#ffffff", label: "cloud" }),
      makeElement("be-boat", "boat", 492, 262, { color: "#ff5d5d", s: 1.05, label: "boat", radius: 56 }),
      makeElement("be-boat-b", "boat", 116, 286, { color: "#2ec4b6", s: 0.9, flip: true, label: "boat" }),
      makeElement("be-palm-a", "palmTree", 56, 404, { color: "#2f9e44", s: 1.15, label: "palm tree" }),
      makeElement("be-palm-b", "palmTree", 568, 398, { color: "#37b24d", flip: true, s: 1.1, label: "palm tree" }),
      makeElement("be-umbrella-a", "umbrella", 196, 420, { color: "#ff5d5d", s: 1.1, label: "beach umbrella", radius: 56 }),
      makeElement("be-umbrella-b", "umbrella", 424, 432, { color: "#2ec4b6", s: 1.1, pattern: "dots", label: "beach umbrella", radius: 56 }),
      makeElement("be-rug", "rug", 310, 492, { color: "#f15bb5", s: 1.25, label: "beach mat", radius: 68 }),
      makeElement("be-crab", "crab", 128, 500, { color: "#ef476f", label: "crab" }),
      makeElement("be-shell-a", "shell", 492, 506, { color: "#ffb3c6", s: 0.9, label: "shell" }),
      makeElement("be-shell-b", "shell", 236, 516, { color: "#ffc8dd", s: 0.75, label: "shell" }),
      makeElement("be-coconut", "coconut", 360, 470, { color: "#57a773", s: 0.9, label: "coconut" }),
      makeElement("be-person", "person", 310, 404, { color: "#ffb627", label: "beachgoer" }),
      makeElement("be-kite", "kite", 330, 120, { color: "#9b5de5", s: 0.95, label: "kite" }),
      makeElement("be-fish", "fishSchool", 300, 330, { color: "#ffb627", count: 5, label: "fish", radius: 76 }),
      makeElement("be-balloon", "balloon", 84, 150, { color: "#f15bb5", s: 0.9, label: "balloon" }),
      makeElement("be-add-duck", "duck", 420, 340, { color: "#ffd166", s: 0.9, label: "duck", addOnly: true }),
      makeElement("be-add-cat", "cat", 520, 470, { color: "#ff8a3d", s: 0.85, label: "cat", addOnly: true }),
      makeElement("be-add-flag", "flag", 150, 430, { color: "#4d96ff", s: 0.9, label: "flag", addOnly: true }),
    ],
  };
}

export function paintBeachBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  paintSun(ctx, 556, 64, 34);
  paintGroundBand(ctx, W, 216, 150, palette.sea);
  paintWaveRows(ctx, W, 226, 356, ["rgba(255,255,255,0.65)", "rgba(180,240,255,0.5)"]);
  ctx.fillStyle = palette.sand;
  ctx.beginPath();
  ctx.moveTo(0, 372);
  ctx.quadraticCurveTo(W * 0.5, 336, W, 376);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 372); ctx.quadraticCurveTo(W * 0.5, 336, W, 376); ctx.stroke();
  scatterDots(ctx, 46, 420, 532, "rgba(190,140,70,0.4)", 3, 61);
}

// ------------------------------------------------------------- rainforest

export function buildRainforestScene(variant) {
  const palettes = [
    { skyTop: "#b7e4c7", skyBottom: "#d8f3dc", deep: "#1b4332", mid: "#2d6a4f", floor: "#40916c" },
    { skyTop: "#95d5b2", skyBottom: "#fef9c3", deep: "#14532d", mid: "#1b6a4a", floor: "#2d6a4f" },
  ];
  return {
    id: "rainforest",
    name: variant ? "Hutan Hujan Pagi" : "Hutan Hujan",
    background: "rainforest",
    palette: palettes[variant % 2],
    elements: [
      makeElement("rf-toucan-a", "toucan", 120, 150, { color: "#ffb627", s: 1.05, label: "toucan" }),
      makeElement("rf-toucan-b", "toucan", 500, 190, { color: "#ff8a3d", flip: true, label: "toucan" }),
      makeElement("rf-monkey", "monkey", 330, 170, { color: "#8a5a2b", s: 1.05, label: "monkey" }),
      makeElement("rf-bird", "bird", 222, 96, { color: "#2ec4b6", label: "bird" }),
      makeElement("rf-birds", "birdFlock", 452, 76, { color: "#1b4332", count: 5, label: "birds", radius: 72 }),
      makeElement("rf-flowers-a", "flowerPatch", 110, 470, { color: "#f15bb5", count: 6, label: "flowers", radius: 72 }),
      makeElement("rf-flowers-b", "flowerPatch", 516, 478, { color: "#ffb627", count: 5, label: "flowers", radius: 72 }),
      makeElement("rf-flower", "flower", 310, 500, { color: "#ef476f", s: 1.1, label: "flower" }),
      makeElement("rf-tree-a", "tree", 64, 330, { color: "#2d6a4f", s: 1.2, label: "tree" }),
      makeElement("rf-tree-b", "tree", 562, 322, { color: "#1b4332", s: 1.15, label: "tree" }),
      makeElement("rf-duck", "duck", 410, 470, { color: "#ffd166", s: 0.9, label: "duck" }),
      makeElement("rf-fish", "fishSchool", 220, 446, { color: "#4d96ff", count: 5, label: "fish", radius: 74 }),
      makeElement("rf-cat", "cat", 160, 392, { color: "#ff8a3d", s: 0.85, label: "cat" }),
      makeElement("rf-fruit", "fruitBasket", 462, 392, { color: "#ef476f", s: 0.9, label: "fruit basket" }),
      makeElement("rf-lantern", "lantern", 310, 300, { color: "#ffb627", s: 0.9, label: "lantern" }),
      makeElement("rf-add-monkey", "monkey", 150, 262, { color: "#a9713f", s: 0.9, flip: true, label: "monkey", addOnly: true }),
      makeElement("rf-add-balloon", "balloon", 420, 110, { color: "#ff5d5d", s: 0.9, label: "balloon", addOnly: true }),
      makeElement("rf-add-rooster", "rooster", 520, 420, { color: "#ef476f", s: 0.85, label: "rooster", addOnly: true }),
    ],
  };
}

export function paintRainforestBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  // Layered canopy blobs.
  for (const [colour, yBase, radius, seed] of [[palette.mid, 96, 74, 3], [palette.deep, 40, 84, 11]]) {
    ctx.fillStyle = colour;
    for (let i = 0; i < 9; i++) {
      const x = i * 78 + ((seed * (i + 3)) % 30);
      ctx.beginPath(); ctx.arc(x, yBase + (i % 3) * 22, radius, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Tree trunks and vines.
  for (const x of [52, 168, 452, 568]) {
    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(x - 13, 120, 26, 330);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.strokeRect(x - 13, 120, 26, 330);
  }
  ctx.strokeStyle = palette.mid; ctx.lineWidth = 6; ctx.lineCap = "round";
  for (const x of [112, 262, 392, 512]) {
    ctx.beginPath(); ctx.moveTo(x, 60); ctx.quadraticCurveTo(x + 26, 180, x - 8, 300); ctx.stroke();
    ctx.fillStyle = "#52b788";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(x + (i % 2 ? 16 : -14), 110 + i * 52, 16, 8, i, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Waterfall into a pool.
  const falls = ctx.createLinearGradient(0, 210, 0, 440);
  falls.addColorStop(0, "#caf0f8");
  falls.addColorStop(1, "#48cae4");
  ctx.fillStyle = falls;
  ctx.fillRect(282, 212, 56, 228);
  ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 4;
  for (const x of [294, 310, 326]) { ctx.beginPath(); ctx.moveTo(x, 220); ctx.lineTo(x, 432); ctx.stroke(); }
  paintGroundBand(ctx, W, 440, H - 440, palette.floor);
  ctx.fillStyle = "#48cae4";
  ctx.beginPath(); ctx.ellipse(310, 462, 150, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(310, 462, 104, 18, 0, 0, Math.PI * 2); ctx.stroke();
  scatterDots(ctx, 40, 452, 532, "rgba(255,246,227,0.35)", 3, 71);
}

// -------------------------------------------------------------- tea garden

export function buildTeaGardenScene(variant) {
  const palettes = [
    { skyTop: "#a8dadc", skyBottom: "#f1faee", hillA: "#74c69d", hillB: "#40916c", row: "#2d6a4f" },
    { skyTop: "#ffd6a5", skyBottom: "#fff3d6", hillA: "#95d5b2", hillB: "#52b788", row: "#2d6a4f" },
  ];
  return {
    id: "tea-garden",
    name: variant ? "Kebun Teh Sore" : "Kebun Teh",
    background: "teaGarden",
    palette: palettes[variant % 2],
    elements: [
      makeElement("tg-birds", "birdFlock", 150, 68, { color: "#33415c", count: 6, label: "birds", radius: 74 }),
      makeElement("tg-cloud", "cloud", 460, 64, { color: "#ffffff", label: "cloud" }),
      makeElement("tg-person-a", "person", 170, 330, { color: "#f15bb5", label: "tea picker" }),
      makeElement("tg-person-b", "person", 330, 356, { color: "#ffb627", flip: true, label: "tea picker" }),
      makeElement("tg-person-c", "person", 486, 326, { color: "#4d96ff", label: "tea picker" }),
      makeElement("tg-hat-a", "strawHat", 170, 282, { color: "#f4d35e", s: 0.9, label: "straw hat" }),
      makeElement("tg-hat-b", "strawHat", 486, 278, { color: "#f4d35e", s: 0.9, label: "straw hat" }),
      makeElement("tg-fruit-a", "fruitBasket", 240, 420, { color: "#57a773", label: "tea basket" }),
      makeElement("tg-fruit-b", "fruitBasket", 420, 440, { color: "#2d6a4f", s: 0.95, label: "tea basket" }),
      makeElement("tg-tree-a", "tree", 64, 268, { color: "#2d6a4f", s: 1.1, label: "tree" }),
      makeElement("tg-tree-b", "tree", 562, 262, { color: "#40916c", s: 1.05, label: "tree" }),
      makeElement("tg-flowers", "flowerPatch", 110, 492, { color: "#f15bb5", count: 6, label: "flowers", radius: 72 }),
      makeElement("tg-cat", "cat", 310, 492, { color: "#ff8a3d", s: 0.9, label: "cat" }),
      makeElement("tg-cup", "coffeeCup", 520, 492, { color: "#2ec4b6", label: "tea cup" }),
      makeElement("tg-flag", "flag", 310, 236, { color: "#ef476f", s: 0.9, label: "flag" }),
      makeElement("tg-bird", "bird", 540, 140, { color: "#f15bb5", label: "bird" }),
      makeElement("tg-add-kite", "kite", 310, 120, { color: "#2ec4b6", s: 0.9, label: "kite", addOnly: true }),
      makeElement("tg-add-duck", "duck", 196, 492, { color: "#ffd166", s: 0.85, label: "duck", addOnly: true }),
      makeElement("tg-add-lantern", "lantern", 96, 392, { color: "#ffb627", s: 0.9, label: "lantern", addOnly: true }),
    ],
  };
}

export function paintTeaGardenBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  paintSun(ctx, 70, 66, 32);
  paintMountainRange(ctx, W, 250, 110, "rgba(45,106,79,0.5)", 5);
  // Rolling hills with curved tea rows.
  for (const [colour, yBase, lift] of [[palette.hillA, 300, 70], [palette.hillB, 392, 80]]) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, yBase);
    ctx.quadraticCurveTo(W * 0.32, yBase - lift, W * 0.6, yBase - 18);
    ctx.quadraticCurveTo(W * 0.85, yBase + 22, W, yBase - 34);
    ctx.lineTo(W, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = palette.row;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (let row = 0; row < 6; row++) {
    const y = 318 + row * 38;
    ctx.beginPath();
    ctx.moveTo(-10, y + 26);
    ctx.quadraticCurveTo(W * 0.32, y - 34, W * 0.6, y - 6);
    ctx.quadraticCurveTo(W * 0.85, y + 30, W + 10, y - 18);
    ctx.stroke();
  }
  scatterDots(ctx, 50, 330, 532, "rgba(255,255,255,0.3)", 2.5, 83);
}

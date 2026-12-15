// scenes-market.js — pasar malam, pasar terapung, batik workshop, kite festival.
// Each builder returns a scene: palette + painted background + element list.
// Variant 1 repaints the same place at a different hour.

import {
  makeElement, paintSkyGradient, paintMoon, paintSun, paintWaveRows,
  paintGroundBand, OUTLINE,
} from "./scene-painter.js";

const W = 620;
const H = 540;

function scatterDots(ctx, count, topY, bottomY, colour, radius, seed) {
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    const x = ((Math.sin(seed + i * 127.1) * 43758.5453) % 1 + 1) % 1 * W;
    const y = topY + (((Math.sin(seed + i * 311.7) * 12543.123) % 1) + 1) % 1 * (bottomY - topY);
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  }
}

// ------------------------------------------------------------ pasar malam

export function buildNightMarketScene(variant) {
  const palettes = [
    { skyTop: "#1d1450", skyBottom: "#5b2a86", ground: "#2c1a4d", stall: "#4a2c6d" },
    { skyTop: "#2a1052", skyBottom: "#93316b", ground: "#33194a", stall: "#5c2a5e" },
  ];
  return {
    id: "night-market",
    name: variant ? "Pasar Malam Senja" : "Pasar Malam",
    background: "nightMarket",
    palette: palettes[variant % 2],
    elements: [
      makeElement("nm-stars", "starCluster", 92, 62, { color: "#ffe9a8", count: 5, label: "stars", radius: 52 }),
      makeElement("nm-cloud", "cloud", 205, 52, { color: "#3d2a72", s: 0.9, label: "cloud" }),
      makeElement("nm-string", "lanternString", 300, 96, { color: "#ff5d5d", count: 6, label: "lantern string", radius: 84 }),
      makeElement("nm-cabin-top", "ferrisCabin", 505, 72, { color: "#ff5d5d", label: "ferris wheel cabin" }),
      makeElement("nm-cabin-left", "ferrisCabin", 408, 172, { color: "#2ec4b6", label: "ferris wheel cabin" }),
      makeElement("nm-cabin-right", "ferrisCabin", 578, 196, { color: "#ffb627", s: 0.92, label: "ferris wheel cabin" }),
      makeElement("nm-flag", "flag", 96, 168, { color: "#ff5d5d", label: "flag" }),
      makeElement("nm-lantern-a", "lantern", 180, 205, { color: "#ffb627", label: "lantern" }),
      makeElement("nm-lantern-b", "lantern", 322, 218, { color: "#f15bb5", label: "lantern" }),
      makeElement("nm-balloon", "balloon", 52, 300, { color: "#4d96ff", label: "balloon" }),
      makeElement("nm-awning-a", "awning", 112, 352, { color: "#ff5d5d", s: 1.12, label: "stall awning", radius: 64 }),
      makeElement("nm-awning-b", "awning", 312, 366, { color: "#2ec4b6", s: 1.12, pattern: "dots", label: "stall awning", radius: 64 }),
      makeElement("nm-awning-c", "awning", 512, 352, { color: "#ffb627", s: 1.12, label: "stall awning", radius: 64 }),
      makeElement("nm-fruit-a", "fruitBasket", 112, 438, { color: "#ef476f", label: "fruit basket" }),
      makeElement("nm-fruit-b", "fruitBasket", 512, 438, { color: "#ffb627", label: "fruit basket" }),
      makeElement("nm-person-a", "person", 208, 452, { color: "#4d96ff", label: "visitor" }),
      makeElement("nm-person-b", "person", 404, 458, { color: "#f15bb5", flip: true, label: "visitor" }),
      makeElement("nm-cat", "cat", 300, 486, { color: "#ff8a3d", s: 0.9, label: "cat" }),
      makeElement("nm-drum", "drum", 196, 500, { color: "#9b5de5", s: 0.85, label: "drum" }),
      makeElement("nm-rooster", "rooster", 452, 498, { color: "#ef476f", s: 0.85, label: "rooster" }),
      makeElement("nm-lamp", "lampPost", 580, 452, { color: "#ffd166", s: 0.95, label: "lamp" }),
      makeElement("nm-add-balloon", "balloon", 150, 128, { color: "#8be04e", label: "balloon", addOnly: true }),
      makeElement("nm-add-lantern", "lantern", 262, 292, { color: "#2ec4b6", label: "lantern", addOnly: true }),
      makeElement("nm-add-duck", "duck", 58, 496, { color: "#ffd166", s: 0.9, label: "duck", addOnly: true }),
    ],
  };
}

export function paintNightMarketBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  scatterDots(ctx, 70, 8, 230, "rgba(255,246,227,0.75)", 2, 7);
  paintMoon(ctx, 52, 58, 26);
  // Ferris wheel behind the stalls (counter-scaled to stay round).
  ctx.save();
  ctx.translate(505, 172);
  ctx.scale(1, 540 / 680);
  ctx.strokeStyle = "rgba(255,209,102,0.85)";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 104, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * 104, Math.sin(angle) * 104);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = "#ffd166";
  ctx.beginPath(); ctx.moveTo(505, 172); ctx.lineTo(462, 330); ctx.moveTo(505, 172); ctx.lineTo(548, 330); ctx.stroke();
  // Rooftop silhouettes.
  ctx.fillStyle = "rgba(20,12,48,0.75)";
  for (const [x, w, h] of [[0, 120, 90], [110, 90, 64], [196, 130, 104], [320, 84, 70]]) {
    ctx.fillRect(x, 330 - h, w, h);
    ctx.beginPath(); ctx.moveTo(x - 6, 330 - h); ctx.lineTo(x + w / 2, 330 - h - 30); ctx.lineTo(x + w + 6, 330 - h); ctx.closePath(); ctx.fill();
  }
  // String lights across the sky.
  for (const [yBase, sag] of [[128, 34], [176, 28]]) {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = t * W;
      const y = yBase + Math.sin(t * Math.PI) * sag;
      ctx.fillStyle = ["#ffb627", "#ff5d5d", "#2ec4b6", "#f15bb5"][i % 4];
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  paintGroundBand(ctx, W, 404, H - 404, palette.ground);
  scatterDots(ctx, 46, 416, 532, "rgba(255,209,102,0.28)", 3, 31);
  // Stall bodies under the awnings.
  for (const x of [112, 312, 512]) {
    ctx.fillStyle = palette.stall;
    ctx.fillRect(x - 62, 372, 124, 78);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
    ctx.strokeRect(x - 62, 372, 124, 78);
    ctx.fillStyle = "#8a5a2b";
    ctx.fillRect(x - 68, 414, 136, 12);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = ["#ffb627", "#ff5d5d", "#8be04e", "#f15bb5"][i % 4];
      ctx.beginPath(); ctx.arc(x - 44 + i * 18, 404, 8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// -------------------------------------------------------- pasar terapung

export function buildFloatingMarketScene(variant) {
  const palettes = [
    { skyTop: "#7fd8f7", skyBottom: "#fdf0c0", river: "#1b9aaa", bank: "#57a773" },
    { skyTop: "#ffb37a", skyBottom: "#ffe3a3", river: "#2a7f9e", bank: "#4c956c" },
  ];
  return {
    id: "floating-market",
    name: variant ? "Pasar Terapung Sore" : "Pasar Terapung",
    background: "floatingMarket",
    palette: palettes[variant % 2],
    elements: [
      makeElement("fm-birds", "birdFlock", 150, 74, { color: "#33415c", count: 5, label: "birds", radius: 72 }),
      makeElement("fm-cloud-a", "cloud", 420, 62, { color: "#ffffff", label: "cloud" }),
      makeElement("fm-cloud-b", "cloud", 96, 150, { color: "#ffffff", s: 0.8, label: "cloud" }),
      makeElement("fm-palm-a", "palmTree", 48, 268, { color: "#2f9e44", label: "palm tree" }),
      makeElement("fm-palm-b", "palmTree", 566, 258, { color: "#37b24d", flip: true, label: "palm tree" }),
      makeElement("fm-window-a", "window", 196, 232, { color: "#ffd166", s: 0.85, label: "house window" }),
      makeElement("fm-window-b", "window", 430, 226, { color: "#ffd166", s: 0.85, label: "house window" }),
      makeElement("fm-boat-a", "boat", 140, 392, { color: "#ff5d5d", s: 1.15, label: "boat", radius: 58 }),
      makeElement("fm-boat-b", "boat", 330, 448, { color: "#2ec4b6", s: 1.25, flip: true, label: "boat", radius: 62 }),
      makeElement("fm-boat-c", "boat", 512, 380, { color: "#ffb627", label: "boat", radius: 54 }),
      makeElement("fm-fruit-a", "fruitBasket", 140, 330, { color: "#ef476f", s: 0.9, label: "fruit basket" }),
      makeElement("fm-fruit-b", "fruitBasket", 330, 382, { color: "#ff8a3d", s: 0.95, label: "fruit basket" }),
      makeElement("fm-person-a", "person", 212, 352, { color: "#9b5de5", s: 0.9, label: "trader" }),
      makeElement("fm-person-b", "person", 438, 404, { color: "#4d96ff", s: 0.9, flip: true, label: "trader" }),
      makeElement("fm-hat", "strawHat", 512, 316, { color: "#f4d35e", s: 0.9, label: "straw hat" }),
      makeElement("fm-duck", "duck", 66, 472, { color: "#ffd166", label: "duck" }),
      makeElement("fm-fish", "fishSchool", 520, 486, { color: "#4d96ff", count: 5, label: "fish", radius: 76 }),
      makeElement("fm-coconut", "coconut", 238, 500, { color: "#57a773", s: 0.9, label: "coconut" }),
      makeElement("fm-lantern", "lantern", 310, 150, { color: "#ff5d5d", label: "lantern" }),
      makeElement("fm-flag", "flag", 556, 150, { color: "#ef476f", s: 0.9, label: "flag" }),
      makeElement("fm-add-bird", "bird", 300, 70, { color: "#f15bb5", label: "bird", addOnly: true }),
      makeElement("fm-add-cat", "cat", 120, 500, { color: "#4d4d6b", s: 0.85, label: "cat", addOnly: true }),
      makeElement("fm-add-balloon", "balloon", 470, 120, { color: "#ff5d5d", label: "balloon", addOnly: true }),
    ],
  };
}

export function paintFloatingMarketBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  paintSun(ctx, 548, 64, 34);
  // Stilt houses along the bank.
  for (const [x, wall, roof] of [[150, "#f4a261", "#9d4edd"], [310, "#e9c46a", "#bc4749"], [470, "#90e0a8", "#386641"]]) {
    ctx.fillStyle = wall;
    ctx.fillRect(x - 62, 196, 124, 92);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.strokeRect(x - 62, 196, 124, 92);
    ctx.fillStyle = roof;
    ctx.beginPath(); ctx.moveTo(x - 76, 198); ctx.lineTo(x, 148); ctx.lineTo(x + 76, 198); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#6b4226"; ctx.lineWidth = 7;
    for (const dx of [-46, 0, 46]) { ctx.beginPath(); ctx.moveTo(x + dx, 288); ctx.lineTo(x + dx, 332); ctx.stroke(); }
  }
  paintGroundBand(ctx, W, 292, 44, palette.bank);
  paintGroundBand(ctx, W, 332, H - 332, palette.river);
  paintWaveRows(ctx, W, 344, 528, ["rgba(255,255,255,0.5)", "rgba(180,240,255,0.45)"]);
  scatterDots(ctx, 30, 350, 525, "rgba(255,246,227,0.35)", 3, 53);
}

// --------------------------------------------------------- batik workshop

export function buildBatikWorkshopScene(variant) {
  const palettes = [
    { wall: "#7a3b2e", floor: "#4a2c20", beam: "#5c3a21" },
    { wall: "#274156", floor: "#33241c", beam: "#4a3220" },
  ];
  return {
    id: "batik-workshop",
    name: variant ? "Bengkel Batik Malam" : "Bengkel Batik",
    background: "batikWorkshop",
    palette: palettes[variant % 2],
    elements: [
      makeElement("bw-cloth-a", "cloth", 92, 150, { color: "#9b5de5", s: 1.15, label: "batik cloth", radius: 56 }),
      makeElement("bw-cloth-b", "cloth", 212, 140, { color: "#ef476f", s: 1.15, pattern: "dots", label: "batik cloth", radius: 56 }),
      makeElement("bw-cloth-c", "cloth", 408, 140, { color: "#2ec4b6", s: 1.15, label: "batik cloth", radius: 56 }),
      makeElement("bw-cloth-d", "cloth", 528, 150, { color: "#ffb627", s: 1.15, pattern: "dots", label: "batik cloth", radius: 56 }),
      makeElement("bw-window", "window", 310, 132, { color: "#ffe9a8", s: 1.05, label: "window" }),
      makeElement("bw-lamp", "lampPost", 52, 330, { color: "#ffd166", label: "lamp" }),
      makeElement("bw-person", "person", 310, 392, { color: "#f15bb5", s: 1.1, label: "batik maker" }),
      makeElement("bw-pot-a", "pot", 150, 420, { color: "#bc4749", label: "dye pot" }),
      makeElement("bw-pot-b", "pot", 472, 420, { color: "#386641", label: "dye pot" }),
      makeElement("bw-pot-c", "pot", 216, 472, { color: "#4d96ff", s: 0.9, label: "dye pot" }),
      makeElement("bw-rug", "rug", 310, 478, { color: "#9b5de5", s: 1.3, label: "rug", radius: 70 }),
      makeElement("bw-cat", "cat", 520, 486, { color: "#3d348b", s: 0.9, flip: true, label: "cat" }),
      makeElement("bw-flower", "flower", 92, 478, { color: "#f15bb5", label: "flower" }),
      makeElement("bw-drum", "drum", 404, 486, { color: "#ff8a3d", s: 0.9, label: "drum" }),
      makeElement("bw-lantern-a", "lantern", 160, 300, { color: "#ffb627", s: 0.9, label: "lantern" }),
      makeElement("bw-lantern-b", "lantern", 462, 300, { color: "#ff5d5d", s: 0.9, label: "lantern" }),
      makeElement("bw-cup", "coffeeCup", 256, 452, { color: "#2ec4b6", s: 0.85, label: "coffee cup" }),
      makeElement("bw-fruit", "fruitBasket", 566, 330, { color: "#ef476f", s: 0.9, label: "fruit basket" }),
      makeElement("bw-add-cloth", "cloth", 310, 268, { color: "#8be04e", s: 0.95, label: "batik cloth", addOnly: true }),
      makeElement("bw-add-bird", "bird", 120, 330, { color: "#4d96ff", s: 0.9, label: "bird", addOnly: true }),
      makeElement("bw-add-hat", "strawHat", 452, 356, { color: "#f4d35e", s: 0.9, label: "straw hat", addOnly: true }),
    ],
  };
}

export function paintBatikWorkshopBackground(ctx, scene) {
  const palette = scene.palette;
  paintGroundBand(ctx, W, 0, 430, palette.wall);
  // Batik mega-mendung style arcs on the wall.
  ctx.strokeStyle = "rgba(255,246,227,0.16)";
  ctx.lineWidth = 7;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      ctx.beginPath();
      ctx.arc(52 + col * 104 + (row % 2) * 52, 58 + row * 104, 40, Math.PI, 0);
      ctx.stroke();
    }
  }
  ctx.fillStyle = palette.beam;
  ctx.fillRect(0, 34, W, 16);
  ctx.fillRect(0, 244, W, 12);
  paintGroundBand(ctx, W, 430, H - 430, palette.floor);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 3;
  for (let x = 0; x <= W; x += 78) { ctx.beginPath(); ctx.moveTo(x, 430); ctx.lineTo(x - 30, H); ctx.stroke(); }
  // Work table.
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(196, 428, 228, 16);
  ctx.fillRect(212, 444, 14, 58);
  ctx.fillRect(394, 444, 14, 58);
  ctx.strokeStyle = OUTLINE; ctx.strokeRect(196, 428, 228, 16);
}

// --------------------------------------------------------- kite festival

export function buildKiteFestivalScene(variant) {
  const palettes = [
    { skyTop: "#3a86ff", skyBottom: "#bde0fe", field: "#57a773" },
    { skyTop: "#ff8fab", skyBottom: "#ffe5b4", field: "#4c956c" },
  ];
  return {
    id: "kite-festival",
    name: variant ? "Festival Layangan Sore" : "Festival Layangan",
    background: "kiteFestival",
    palette: palettes[variant % 2],
    elements: [
      makeElement("kf-kite-a", "kite", 110, 110, { color: "#ff5d5d", s: 1.1, label: "kite", radius: 54 }),
      makeElement("kf-kite-b", "kite", 286, 76, { color: "#ffb627", pattern: "dots", label: "kite" }),
      makeElement("kf-kite-c", "kite", 452, 122, { color: "#2ec4b6", s: 1.15, label: "kite", radius: 56 }),
      makeElement("kf-kite-d", "kite", 556, 66, { color: "#9b5de5", s: 0.9, pattern: "dots", label: "kite" }),
      makeElement("kf-kite-e", "kite", 196, 216, { color: "#f15bb5", s: 0.95, label: "kite" }),
      makeElement("kf-kite-f", "kite", 382, 238, { color: "#4d96ff", s: 0.9, pattern: "dots", label: "kite" }),
      makeElement("kf-cloud-a", "cloud", 66, 226, { color: "#ffffff", s: 0.9, label: "cloud" }),
      makeElement("kf-cloud-b", "cloud", 548, 210, { color: "#ffffff", label: "cloud" }),
      makeElement("kf-birds", "birdFlock", 310, 160, { color: "#33415c", count: 6, label: "birds", radius: 74 }),
      makeElement("kf-tree-a", "tree", 66, 402, { color: "#2f9e44", s: 1.15, label: "tree" }),
      makeElement("kf-tree-b", "tree", 560, 396, { color: "#37b24d", s: 1.05, label: "tree" }),
      makeElement("kf-person-a", "person", 180, 452, { color: "#ff5d5d", label: "kite flyer" }),
      makeElement("kf-person-b", "person", 330, 468, { color: "#ffb627", flip: true, label: "kite flyer" }),
      makeElement("kf-person-c", "person", 470, 450, { color: "#2ec4b6", label: "kite flyer" }),
      makeElement("kf-flag", "flag", 262, 392, { color: "#ef476f", label: "flag" }),
      makeElement("kf-flowers", "flowerPatch", 120, 500, { color: "#f15bb5", count: 6, label: "flowers", radius: 72 }),
      makeElement("kf-balloon", "balloon", 520, 300, { color: "#ff8a3d", s: 0.9, label: "balloon" }),
      makeElement("kf-hat", "strawHat", 404, 506, { color: "#f4d35e", label: "straw hat" }),
      makeElement("kf-cat", "cat", 250, 506, { color: "#ff8a3d", s: 0.85, label: "cat" }),
      makeElement("kf-add-kite", "kite", 492, 300, { color: "#8be04e", s: 0.85, label: "kite", addOnly: true }),
      makeElement("kf-add-duck", "duck", 560, 500, { color: "#ffd166", s: 0.9, label: "duck", addOnly: true }),
      makeElement("kf-add-lantern", "lantern", 96, 316, { color: "#ffb627", s: 0.9, label: "lantern", addOnly: true }),
    ],
  };
}

export function paintKiteFestivalBackground(ctx, scene) {
  const palette = scene.palette;
  paintSkyGradient(ctx, W, H, palette.skyTop, palette.skyBottom);
  paintSun(ctx, 64, 62, 32);
  // Distant hills.
  ctx.fillStyle = "rgba(76,149,108,0.55)";
  ctx.beginPath();
  ctx.moveTo(0, 392);
  ctx.quadraticCurveTo(150, 322, 320, 378);
  ctx.quadraticCurveTo(480, 326, W, 384);
  ctx.lineTo(W, 430); ctx.lineTo(0, 430); ctx.closePath(); ctx.fill();
  paintGroundBand(ctx, W, 424, H - 424, palette.field);
  scatterDots(ctx, 60, 436, 532, "rgba(255,246,227,0.4)", 3, 97);
  // Kite strings running down to the field.
  ctx.strokeStyle = "rgba(24,16,54,0.35)"; ctx.lineWidth = 2;
  for (const [x1, y1, x2, y2] of [[110, 150, 180, 430], [452, 164, 470, 428], [286, 114, 330, 446]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2 + 24, (y1 + y2) / 2, x2, y2); ctx.stroke();
  }
}

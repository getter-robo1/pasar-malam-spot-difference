// scene-painter.js — shared painting primitives and every prop painter.
//
// Scenes are painted, not photographed: flat shapes, a deep-indigo
// outline, one highlight per prop. That keeps both pictures perfectly
// comparable, which is the whole game.

export const OUTLINE = "rgba(24,16,54,0.55)";

export function paintSkyGradient(ctx, width, height, topColour, bottomColour) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, topColour);
  gradient.addColorStop(1, bottomColour);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

// Backgrounds are stretched vertically to fill the tall panels
// (540 -> 680). Round sky bodies counter-scale so they stay round.
const COUNTER_SCALE_Y = 540 / 680;

export function paintSun(ctx, x, y, radius, colour = "#ffd166") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, COUNTER_SCALE_Y);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(0, 0, radius * 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

export function paintMoon(ctx, x, y, radius) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, COUNTER_SCALE_Y);
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = "#fff3c4";
  ctx.beginPath(); ctx.arc(0, 0, radius * 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(210,190,140,0.7)";
  ctx.beginPath(); ctx.arc(-radius * 0.3, -radius * 0.2, radius * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(radius * 0.25, radius * 0.35, radius * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintMountainRange(ctx, width, baseY, peakHeight, colour, seedOffset = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  const peaks = 6;
  for (let i = 0; i <= peaks; i++) {
    const x = (width / peaks) * i;
    const lift = peakHeight * (0.55 + 0.45 * Math.abs(Math.sin(seedOffset + i * 1.7)));
    ctx.lineTo(x - width / peaks / 2, baseY - lift);
    ctx.lineTo(x, baseY - lift * 0.35);
  }
  ctx.lineTo(width, baseY);
  ctx.closePath();
  ctx.fill();
}

export function paintWaveRows(ctx, width, topY, bottomY, colours) {
  const rows = 7;
  for (let row = 0; row < rows; row++) {
    const y = topY + ((bottomY - topY) / rows) * row;
    ctx.strokeStyle = colours[row % colours.length];
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (let x = (row % 2) * 34; x < width; x += 68) {
      ctx.beginPath();
      ctx.arc(x + 17, y + 10, 17, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
  }
}

export function paintGroundBand(ctx, width, topY, height, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(0, topY, width, height);
}

function shape(ctx, fillColour, drawPath) {
  ctx.beginPath();
  drawPath();
  ctx.fillStyle = fillColour;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, colour) {
  shape(ctx, colour, () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
}
function circle(ctx, x, y, r, colour) { ellipse(ctx, x, y, r, r, colour); }
function triangle(ctx, x1, y1, x2, y2, x3, y3, colour) {
  shape(ctx, colour, () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); });
}
function roundedRect(ctx, x, y, w, h, r, colour) {
  shape(ctx, colour, () => ctx.roundRect(x, y, w, h, r));
}
function thickLine(ctx, x1, y1, x2, y2, colour, width = 5) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function star(ctx, x, y, r, colour) {
  shape(ctx, colour, () => {
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const radius = i % 2 === 0 ? r : r * 0.45;
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  });
}

// ---------------------------------------------------------------- props

function paintLantern(ctx, colour) {
  thickLine(ctx, 0, -34, 0, -18, "#3a2b1a", 3);
  ellipse(ctx, 0, 4, 19, 24, colour);
  ctx.strokeStyle = "rgba(24,16,54,0.35)"; ctx.lineWidth = 2;
  for (const offset of [-11, 0, 11]) {
    ctx.beginPath(); ctx.ellipse(offset * 0.4, 4, Math.abs(offset) + 4, 23, 0, 0, Math.PI * 2); ctx.stroke();
  }
  roundedRect(ctx, -9, -24, 18, 8, 3, "#8a5a2b");
  roundedRect(ctx, -9, 24, 18, 8, 3, "#8a5a2b");
  thickLine(ctx, 0, 32, 0, 42, "#ffb627", 4);
  ctx.save();
  ctx.globalAlpha = 0.35; ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(0, 4, 34, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintLanternString(ctx, colour, count) {
  ctx.strokeStyle = "rgba(24,16,54,0.6)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-78, -26); ctx.quadraticCurveTo(0, 8, 78, -26); ctx.stroke();
  const colours = [colour, "#ffb627", "#ff5d5d", "#2ec4b6", "#f15bb5", "#8be04e", "#4d96ff"];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = -70 + t * 140;
    const y = -24 + Math.sin(t * Math.PI) * 26;
    ctx.save();
    ctx.translate(x, y + 16);
    ctx.scale(0.62, 0.62);
    paintLantern(ctx, colours[i % colours.length]);
    ctx.restore();
  }
}

function paintStarCluster(ctx, colour, count) {
  const spots = [[-34, -12], [0, -26], [34, -10], [-18, 14], [20, 16], [0, 2], [-44, 16], [46, 14]];
  for (let i = 0; i < Math.min(count, spots.length); i++) {
    star(ctx, spots[i][0], spots[i][1], 13, colour);
  }
}

function paintBird(ctx, colour) {
  ellipse(ctx, 0, 4, 24, 15, colour);
  circle(ctx, 20, -8, 11, colour);
  triangle(ctx, 29, -10, 42, -5, 29, -1, "#ffb627");
  circle(ctx, 23, -10, 2.6, "#171233");
  ellipse(ctx, -4, 2, 13, 8, "rgba(255,255,255,0.45)");
  triangle(ctx, -20, 0, -38, -10, -34, 8, colour);
  thickLine(ctx, -2, 18, -2, 28, "#8a5a2b", 3);
  thickLine(ctx, 8, 18, 8, 28, "#8a5a2b", 3);
}

function paintBirdFlock(ctx, colour, count) {
  ctx.strokeStyle = colour; ctx.lineWidth = 5; ctx.lineCap = "round";
  const spots = [[-52, 6], [-18, -16], [18, -6], [50, -22], [-34, 22], [34, 16], [0, 4], [66, 4]];
  for (let i = 0; i < Math.min(count, spots.length); i++) {
    const [x, y] = spots[i];
    ctx.beginPath();
    ctx.arc(x - 11, y, 11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + 11, y, 11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
}

function paintBoat(ctx, colour) {
  thickLine(ctx, 0, -52, 0, 6, "#6b4226", 5);
  triangle(ctx, 3, -50, 3, 2, 40, 2, "#fff6e3");
  triangle(ctx, -3, -42, -3, 2, -30, 2, colour);
  shape(ctx, colour, () => {
    ctx.moveTo(-48, 8); ctx.lineTo(48, 8); ctx.lineTo(34, 34); ctx.lineTo(-34, 34); ctx.closePath();
  });
  roundedRect(ctx, -48, 2, 96, 10, 4, "#8a5a2b");
  circle(ctx, 0, -56, 6, "#ff5d5d");
}

function paintPalmTree(ctx, colour) {
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 52); ctx.quadraticCurveTo(10, 0, 26, -38); ctx.stroke();
  ctx.strokeStyle = colour; ctx.lineWidth = 8;
  for (const angle of [-2.7, -2.1, -1.5, -0.9, -0.3]) {
    ctx.beginPath();
    ctx.moveTo(26, -40);
    ctx.quadraticCurveTo(
      26 + Math.cos(angle) * 34, -40 + Math.sin(angle) * 30 - 12,
      26 + Math.cos(angle) * 58, -40 + Math.sin(angle) * 44 + 16
    );
    ctx.stroke();
  }
  circle(ctx, 18, -32, 8, "#6b4226");
  circle(ctx, 32, -30, 8, "#6b4226");
}

function paintRoundTree(ctx, colour) {
  roundedRect(ctx, -6, 8, 12, 44, 5, "#6b4226");
  circle(ctx, -24, -12, 26, colour);
  circle(ctx, 24, -12, 26, colour);
  circle(ctx, 0, -34, 32, colour);
  circle(ctx, -12, -26, 5, "#ff5d5d");
  circle(ctx, 14, -14, 5, "#ff5d5d");
  circle(ctx, 2, -44, 5, "#ffb627");
}

function paintFlower(ctx, colour) {
  thickLine(ctx, 0, 30, 0, 2, "#2f9e44", 5);
  ellipse(ctx, -10, 18, 11, 6, "#37b24d");
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    circle(ctx, Math.cos(angle) * 15, -12 + Math.sin(angle) * 15, 11, colour);
  }
  circle(ctx, 0, -12, 10, "#ffd166");
}

function paintFlowerPatch(ctx, colour, count) {
  const spots = [[-44, 10], [-16, -4], [14, 8], [44, -6], [-30, 22], [30, 24], [0, 18], [58, 14]];
  for (let i = 0; i < Math.min(count, spots.length); i++) {
    ctx.save();
    ctx.translate(spots[i][0], spots[i][1]);
    ctx.scale(0.72, 0.72);
    paintFlower(ctx, i % 2 ? colour : "#f15bb5");
    ctx.restore();
  }
}

function paintKite(ctx, colour, pattern) {
  shape(ctx, colour, () => {
    ctx.moveTo(0, -40); ctx.lineTo(30, -6); ctx.lineTo(0, 38); ctx.lineTo(-30, -6); ctx.closePath();
  });
  if (pattern === "dots") {
    circle(ctx, 0, -18, 6, "#fff6e3"); circle(ctx, -13, 2, 5, "#fff6e3"); circle(ctx, 13, 2, 5, "#fff6e3");
  } else {
    thickLine(ctx, -30, -6, 30, -6, "#fff6e3", 6);
    thickLine(ctx, 0, -40, 0, 38, "rgba(255,246,227,0.8)", 4);
  }
  ctx.strokeStyle = "rgba(24,16,54,0.6)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 38); ctx.quadraticCurveTo(16, 58, -4, 76); ctx.stroke();
  triangle(ctx, 8, 52, 20, 58, 6, 62, "#ffb627");
  triangle(ctx, -2, 68, 10, 74, -4, 78, "#ff5d5d");
}

function paintFlag(ctx, colour) {
  thickLine(ctx, -4, 44, -4, -44, "#6b4226", 6);
  shape(ctx, colour, () => {
    ctx.moveTo(-4, -44); ctx.quadraticCurveTo(26, -36, 44, -44);
    ctx.lineTo(44, -16); ctx.quadraticCurveTo(24, -8, -4, -16); ctx.closePath();
  });
  circle(ctx, -4, -48, 6, "#ffb627");
}

function paintUmbrella(ctx, colour, pattern) {
  shape(ctx, colour, () => { ctx.arc(0, 6, 46, Math.PI, 0); ctx.closePath(); });
  if (pattern === "dots") {
    circle(ctx, -24, -14, 7, "#fff6e3"); circle(ctx, 4, -26, 7, "#fff6e3"); circle(ctx, 28, -12, 7, "#fff6e3");
  } else {
    ctx.strokeStyle = "rgba(255,246,227,0.85)"; ctx.lineWidth = 7;
    for (const x of [-28, 0, 28]) {
      ctx.beginPath(); ctx.moveTo(x, 6); ctx.quadraticCurveTo(x * 0.6, -22, 0, -38); ctx.stroke();
    }
  }
  thickLine(ctx, 0, -40, 0, -50, "#6b4226", 5);
  thickLine(ctx, 0, 6, 6, 48, "#6b4226", 6);
}

function paintCat(ctx, colour) {
  ellipse(ctx, 0, 18, 26, 20, colour);
  circle(ctx, 16, -10, 19, colour);
  triangle(ctx, 2, -24, 6, -42, 16, -27, colour);
  triangle(ctx, 20, -27, 30, -42, 32, -22, colour);
  circle(ctx, 11, -12, 3, "#171233");
  circle(ctx, 23, -12, 3, "#171233");
  triangle(ctx, 15, -5, 20, -5, 17, 0, "#f15bb5");
  ctx.strokeStyle = colour; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-24, 26); ctx.quadraticCurveTo(-46, 10, -40, -16); ctx.stroke();
  thickLine(ctx, -12, 34, -12, 44, colour, 9);
  thickLine(ctx, 14, 34, 14, 44, colour, 9);
}

function paintFruitBasket(ctx, colour) {
  circle(ctx, -20, -12, 15, "#ff8a3d");
  circle(ctx, 2, -20, 16, colour);
  circle(ctx, 22, -10, 14, "#8be04e");
  ellipse(ctx, 4, -36, 12, 6, "#37b24d");
  shape(ctx, "#b07a3f", () => {
    ctx.moveTo(-40, -2); ctx.lineTo(40, -2); ctx.lineTo(30, 36); ctx.lineTo(-30, 36); ctx.closePath();
  });
  ctx.strokeStyle = "rgba(107,66,38,0.8)"; ctx.lineWidth = 4;
  for (const y of [10, 22]) { ctx.beginPath(); ctx.moveTo(-36, y); ctx.lineTo(36, y); ctx.stroke(); }
}

function paintWindow(ctx, colour) {
  roundedRect(ctx, -24, -34, 48, 68, 6, "#fff6e3");
  roundedRect(ctx, -18, -28, 36, 56, 4, colour);
  thickLine(ctx, 0, -28, 0, 28, "#fff6e3", 5);
  thickLine(ctx, -18, 0, 18, 0, "#fff6e3", 5);
  ctx.save();
  ctx.globalAlpha = 0.3; ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintCloud(ctx, colour) {
  circle(ctx, -28, 6, 20, colour);
  circle(ctx, 0, -8, 27, colour);
  circle(ctx, 30, 6, 21, colour);
  roundedRect(ctx, -44, 2, 90, 22, 11, colour);
}

function paintFish(ctx, colour) {
  ellipse(ctx, 0, 0, 30, 17, colour);
  triangle(ctx, -26, 0, -46, -16, -46, 16, colour);
  circle(ctx, 16, -4, 3.4, "#171233");
  ctx.strokeStyle = "rgba(255,246,227,0.8)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(4, 0, 12, -1.1, 1.1); ctx.stroke();
  triangle(ctx, -2, -14, 10, -26, 14, -12, colour);
}

function paintFishSchool(ctx, colour, count) {
  const spots = [[-44, -8], [-6, -24], [34, -10], [-24, 20], [18, 16], [54, 18], [-62, 16], [4, 2]];
  for (let i = 0; i < Math.min(count, spots.length); i++) {
    ctx.save();
    ctx.translate(spots[i][0], spots[i][1]);
    ctx.scale(0.66, 0.66);
    paintFish(ctx, i % 2 ? colour : "#ffb627");
    ctx.restore();
  }
}

function paintBalloon(ctx, colour) {
  ellipse(ctx, 0, -18, 25, 31, colour);
  ellipse(ctx, -9, -30, 8, 13, "rgba(255,255,255,0.5)");
  triangle(ctx, -5, 12, 5, 12, 0, 20, colour);
  ctx.strokeStyle = "rgba(24,16,54,0.6)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 20); ctx.quadraticCurveTo(12, 36, 0, 54); ctx.stroke();
}

function paintPerson(ctx, colour) {
  circle(ctx, 0, -30, 13, "#f2c094");
  shape(ctx, colour, () => { ctx.arc(0, -38, 15, Math.PI, 0); ctx.closePath(); }); // cap / hat
  roundedRect(ctx, -13, -16, 26, 36, 9, colour);
  thickLine(ctx, -13, -8, -28, 12, colour, 9);
  thickLine(ctx, 13, -8, 28, -16, colour, 9);
  thickLine(ctx, -7, 20, -9, 46, "#33415c", 10);
  thickLine(ctx, 7, 20, 11, 46, "#33415c", 10);
}

function paintCrab(ctx, colour) {
  ellipse(ctx, 0, 8, 28, 18, colour);
  circle(ctx, -38, -12, 13, colour);
  circle(ctx, 38, -12, 13, colour);
  thickLine(ctx, -24, 2, -36, -6, colour, 8);
  thickLine(ctx, 24, 2, 36, -6, colour, 8);
  circle(ctx, -9, -12, 4.5, "#171233");
  circle(ctx, 9, -12, 4.5, "#171233");
  ctx.strokeStyle = colour; ctx.lineWidth = 6; ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * 24, 14 + i * 4);
      ctx.lineTo(side * (40 + i * 4), 26 + i * 5);
      ctx.stroke();
    }
  }
}

function paintToucan(ctx, colour) {
  ellipse(ctx, 0, 10, 20, 28, "#22223b");
  circle(ctx, 6, -24, 15, "#22223b");
  shape(ctx, colour, () => {
    ctx.moveTo(16, -32); ctx.quadraticCurveTo(52, -26, 48, -8);
    ctx.quadraticCurveTo(30, -12, 16, -14); ctx.closePath();
  });
  circle(ctx, 10, -27, 3.4, "#fff6e3");
  ellipse(ctx, 2, -6, 11, 13, "#fff6e3");
  triangle(ctx, -8, 32, 4, 32, -14, 58, "#22223b");
  thickLine(ctx, -18, 40, 30, 34, "#6b4226", 7);
}

function paintBicycle(ctx, colour) {
  ctx.strokeStyle = "#22223b"; ctx.lineWidth = 5;
  circle(ctx, -30, 24, 19, "rgba(255,255,255,0.15)");
  circle(ctx, 32, 24, 19, "rgba(255,255,255,0.15)");
  thickLine(ctx, -30, 24, -4, -8, colour, 6);
  thickLine(ctx, -4, -8, 32, 24, colour, 6);
  thickLine(ctx, -30, 24, 6, 24, colour, 6);
  thickLine(ctx, 6, 24, -4, -8, colour, 6);
  thickLine(ctx, -12, -14, 2, -14, "#22223b", 7);
  thickLine(ctx, 26, -14, 38, -18, "#22223b", 6);
  thickLine(ctx, 32, 24, 30, -12, colour, 6);
}

function paintDuck(ctx, colour) {
  ellipse(ctx, 0, 10, 30, 19, colour);
  circle(ctx, 24, -12, 14, colour);
  ellipse(ctx, 40, -8, 11, 6, "#ff8a3d");
  circle(ctx, 27, -15, 3, "#171233");
  ellipse(ctx, -4, 6, 16, 9, "rgba(255,255,255,0.4)");
  triangle(ctx, -26, 2, -42, -8, -38, 12, colour);
}

function paintMonkey(ctx, colour) {
  ellipse(ctx, 0, 16, 22, 26, colour);
  circle(ctx, 0, -22, 19, colour);
  circle(ctx, -20, -24, 9, colour);
  circle(ctx, 20, -24, 9, colour);
  ellipse(ctx, 0, -18, 13, 11, "#f2c094");
  circle(ctx, -5, -24, 2.8, "#171233");
  circle(ctx, 5, -24, 2.8, "#171233");
  ellipse(ctx, 0, 20, 13, 16, "#f2c094");
  ctx.strokeStyle = colour; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(20, 30); ctx.quadraticCurveTo(48, 22, 44, -8); ctx.stroke();
  thickLine(ctx, -18, 2, -36, -22, colour, 10);
  thickLine(ctx, 18, 2, 34, 18, colour, 10);
}

function paintRooster(ctx, colour) {
  ellipse(ctx, 0, 12, 26, 19, colour);
  circle(ctx, 22, -12, 12, colour);
  circle(ctx, 16, -26, 7, "#ff5d5d");
  circle(ctx, 25, -29, 7, "#ff5d5d");
  triangle(ctx, 32, -14, 46, -9, 32, -4, "#ffb627");
  circle(ctx, 24, -14, 2.8, "#171233");
  ctx.strokeStyle = "#2ec4b6"; ctx.lineWidth = 8; ctx.lineCap = "round";
  for (const lift of [0, 14, 28]) {
    ctx.beginPath(); ctx.moveTo(-22, 6); ctx.quadraticCurveTo(-44, -14 - lift, -34, -34 - lift); ctx.stroke();
  }
  thickLine(ctx, -4, 30, -4, 44, "#ffb627", 4);
  thickLine(ctx, 10, 30, 10, 44, "#ffb627", 4);
}

function paintAwning(ctx, colour, pattern) {
  shape(ctx, colour, () => {
    ctx.moveTo(-58, -18); ctx.lineTo(58, -18); ctx.lineTo(48, 14);
    for (let x = 48; x > -48; x -= 16) ctx.arc(x - 8, 14, 8, 0, Math.PI, false);
    ctx.lineTo(-58, -18); ctx.closePath();
  });
  if (pattern === "dots") {
    for (const x of [-36, -12, 12, 36]) circle(ctx, x, -4, 6, "#fff6e3");
  } else {
    ctx.save();
    ctx.beginPath(); ctx.rect(-58, -18, 116, 40); ctx.clip();
    ctx.fillStyle = "rgba(255,246,227,0.9)";
    for (let x = -58; x < 58; x += 29) ctx.fillRect(x, -18, 14, 42);
    ctx.restore();
  }
}

function paintCloth(ctx, colour, pattern) {
  roundedRect(ctx, -26, -44, 52, 88, 5, colour);
  if (pattern === "dots") {
    for (const y of [-28, -4, 20]) for (const x of [-13, 13]) circle(ctx, x, y, 6, "#fff6e3");
  } else {
    ctx.save();
    ctx.beginPath(); ctx.rect(-26, -44, 52, 88); ctx.clip();
    ctx.fillStyle = "rgba(255,246,227,0.85)";
    for (let y = -44; y < 44; y += 22) ctx.fillRect(-26, y, 52, 10);
    ctx.restore();
  }
  thickLine(ctx, -32, -48, 32, -48, "#6b4226", 6);
}

function paintRug(ctx, colour, pattern) {
  shape(ctx, colour, () => {
    ctx.moveTo(-52, 16); ctx.lineTo(52, 16); ctx.lineTo(38, 40); ctx.lineTo(-38, 40); ctx.closePath();
  });
  if (pattern === "dots") {
    for (const x of [-28, 0, 28]) circle(ctx, x, 28, 6, "#fff6e3");
  } else {
    thickLine(ctx, -44, 24, 44, 24, "#fff6e3", 5);
    thickLine(ctx, -40, 33, 40, 33, "#ffd166", 5);
  }
}

function paintLampPost(ctx, colour) {
  thickLine(ctx, 0, 52, 0, -34, "#33415c", 8);
  roundedRect(ctx, -16, 46, 32, 10, 4, "#33415c");
  circle(ctx, 0, -44, 17, colour);
  ctx.save();
  ctx.globalAlpha = 0.35; ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(0, -44, 34, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  triangle(ctx, -20, -56, 20, -56, 0, -72, "#33415c");
}

function paintPot(ctx, colour) {
  shape(ctx, colour, () => {
    ctx.moveTo(-26, -22); ctx.lineTo(26, -22); ctx.quadraticCurveTo(34, 22, 16, 36);
    ctx.lineTo(-16, 36); ctx.quadraticCurveTo(-34, 22, -26, -22); ctx.closePath();
  });
  ellipse(ctx, 0, -24, 27, 9, "#5c3a21");
  ctx.strokeStyle = "rgba(255,246,227,0.75)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-27, 2); ctx.quadraticCurveTo(0, 12, 27, 2); ctx.stroke();
}

function paintCoffeeCup(ctx, colour) {
  roundedRect(ctx, -24, -18, 44, 38, 7, colour);
  ctx.strokeStyle = colour; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(28, 0, 13, -1.2, 1.2); ctx.stroke();
  ellipse(ctx, -2, -18, 22, 7, "#5c3a21");
  ctx.strokeStyle = "rgba(255,246,227,0.85)"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (const x of [-12, 4]) {
    ctx.beginPath(); ctx.moveTo(x, -32); ctx.quadraticCurveTo(x + 7, -42, x, -52); ctx.stroke();
  }
  ellipse(ctx, -2, 28, 34, 8, "#fff6e3");
}

function paintSignBoard(ctx, colour) {
  roundedRect(ctx, -46, -30, 92, 52, 9, colour);
  ctx.fillStyle = "#fff6e3";
  ctx.font = "900 25px 'Avenir Next','Segoe UI',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("KOPI", 0, -4);
  thickLine(ctx, -30, 22, -30, 48, "#6b4226", 7);
  thickLine(ctx, 30, 22, 30, 48, "#6b4226", 7);
}

function paintCoconut(ctx, colour) {
  circle(ctx, 0, 6, 26, colour);
  ellipse(ctx, -9, -4, 9, 13, "rgba(255,255,255,0.35)");
  thickLine(ctx, 4, -18, 16, -40, "#ff5d5d", 7);
  circle(ctx, -7, -14, 3.4, "#3a2b1a");
  circle(ctx, 7, -16, 3.4, "#3a2b1a");
}

function paintShell(ctx, colour) {
  shape(ctx, colour, () => { ctx.arc(0, 16, 32, Math.PI, 0); ctx.closePath(); });
  ctx.strokeStyle = "rgba(255,246,227,0.85)"; ctx.lineWidth = 4;
  for (const angle of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(Math.sin(angle) * 30, 16 - Math.cos(angle) * 30);
    ctx.stroke();
  }
  roundedRect(ctx, -14, 12, 28, 12, 6, "#fff6e3");
}

function paintStrawHat(ctx, colour) {
  ellipse(ctx, 0, 8, 44, 13, colour);
  shape(ctx, colour, () => { ctx.arc(0, 8, 24, Math.PI, 0); ctx.closePath(); });
  ctx.strokeStyle = "#ff5d5d"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 8, 24, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
}

function paintDrum(ctx, colour) {
  roundedRect(ctx, -30, -28, 60, 62, 12, colour);
  ellipse(ctx, 0, -28, 30, 11, "#fff6e3");
  ctx.strokeStyle = "rgba(255,246,227,0.8)"; ctx.lineWidth = 4;
  for (let x = -24; x <= 24; x += 12) {
    ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x + 8, 24); ctx.stroke();
  }
}

function paintFerrisCabin(ctx, colour) {
  thickLine(ctx, 0, -34, 0, -14, "#33415c", 5);
  roundedRect(ctx, -24, -14, 48, 42, 10, colour);
  roundedRect(ctx, -15, -6, 30, 20, 5, "#dff6ff");
  triangle(ctx, -28, -14, 28, -14, 0, -30, colour);
}

const PROP_PAINTERS = {
  lantern: (ctx, el) => paintLantern(ctx, el.color),
  lanternString: (ctx, el) => paintLanternString(ctx, el.color, el.count || 5),
  starCluster: (ctx, el) => paintStarCluster(ctx, el.color, el.count || 5),
  bird: (ctx, el) => paintBird(ctx, el.color),
  birdFlock: (ctx, el) => paintBirdFlock(ctx, el.color, el.count || 5),
  boat: (ctx, el) => paintBoat(ctx, el.color),
  palmTree: (ctx, el) => paintPalmTree(ctx, el.color),
  tree: (ctx, el) => paintRoundTree(ctx, el.color),
  flower: (ctx, el) => paintFlower(ctx, el.color),
  flowerPatch: (ctx, el) => paintFlowerPatch(ctx, el.color, el.count || 5),
  kite: (ctx, el) => paintKite(ctx, el.color, el.pattern),
  flag: (ctx, el) => paintFlag(ctx, el.color),
  umbrella: (ctx, el) => paintUmbrella(ctx, el.color, el.pattern),
  cat: (ctx, el) => paintCat(ctx, el.color),
  fruitBasket: (ctx, el) => paintFruitBasket(ctx, el.color),
  window: (ctx, el) => paintWindow(ctx, el.color),
  cloud: (ctx, el) => paintCloud(ctx, el.color),
  fish: (ctx, el) => paintFish(ctx, el.color),
  fishSchool: (ctx, el) => paintFishSchool(ctx, el.color, el.count || 5),
  balloon: (ctx, el) => paintBalloon(ctx, el.color),
  person: (ctx, el) => paintPerson(ctx, el.color),
  crab: (ctx, el) => paintCrab(ctx, el.color),
  toucan: (ctx, el) => paintToucan(ctx, el.color),
  bicycle: (ctx, el) => paintBicycle(ctx, el.color),
  duck: (ctx, el) => paintDuck(ctx, el.color),
  monkey: (ctx, el) => paintMonkey(ctx, el.color),
  rooster: (ctx, el) => paintRooster(ctx, el.color),
  awning: (ctx, el) => paintAwning(ctx, el.color, el.pattern),
  cloth: (ctx, el) => paintCloth(ctx, el.color, el.pattern),
  rug: (ctx, el) => paintRug(ctx, el.color, el.pattern),
  lampPost: (ctx, el) => paintLampPost(ctx, el.color),
  pot: (ctx, el) => paintPot(ctx, el.color),
  coffeeCup: (ctx, el) => paintCoffeeCup(ctx, el.color),
  signBoard: (ctx, el) => paintSignBoard(ctx, el.color),
  coconut: (ctx, el) => paintCoconut(ctx, el.color),
  shell: (ctx, el) => paintShell(ctx, el.color),
  strawHat: (ctx, el) => paintStrawHat(ctx, el.color),
  drum: (ctx, el) => paintDrum(ctx, el.color),
  ferrisCabin: (ctx, el) => paintFerrisCabin(ctx, el.color),
};

// Draws one scene element at its position, honouring scale and flip.
export function paintElement(ctx, element) {
  const painter = PROP_PAINTERS[element.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(element.x, element.y);
  const scale = element.s || 1;
  ctx.scale(element.flip ? -scale : scale, scale);
  painter(ctx, element);
  ctx.restore();
}

// Factory used by every scene builder so elements share one shape.
export function makeElement(id, kind, x, y, options = {}) {
  return {
    id,
    kind,
    x,
    y,
    s: options.s ?? 1,
    color: options.color ?? "#ffb627",
    flip: options.flip ?? false,
    count: options.count ?? 5,
    pattern: options.pattern ?? "stripes",
    label: options.label ?? kind,
    radius: options.radius ?? null,
    addOnly: options.addOnly ?? false,
  };
}

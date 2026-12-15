// renderer.js — paints both pictures and everything that moves on top:
// found rings, hint pulse, miss crosses, keyboard cursor, confetti.
//
// The still pictures are rendered once per round into offscreen
// canvases; each animation frame only blits them and draws overlays.

import { PANEL_WIDTH, PANEL_HEIGHT, SCENE_HEIGHT, SCENE_TO_PANEL_Y } from "./game-state.js";
import { buildOriginalElements, buildChangedElements } from "./difference-engine.js";
import { paintElement } from "./scene-painter.js";
import {
  paintNightMarketBackground, paintFloatingMarketBackground,
  paintBatikWorkshopBackground, paintKiteFestivalBackground,
} from "./scenes-market.js";
import {
  paintRiceTerracesBackground, paintTempleMountainBackground,
  paintBeachBackground, paintRainforestBackground, paintTeaGardenBackground,
} from "./scenes-nature.js";
import {
  paintHarborBackground, paintCoffeeWarungBackground, paintOldTownBackground,
} from "./scenes-town.js";
import { updateAndDrawParticles } from "./particles.js";

const BACKGROUND_PAINTERS = {
  nightMarket: paintNightMarketBackground,
  floatingMarket: paintFloatingMarketBackground,
  batikWorkshop: paintBatikWorkshopBackground,
  kiteFestival: paintKiteFestivalBackground,
  riceTerraces: paintRiceTerracesBackground,
  templeMountain: paintTempleMountainBackground,
  beach: paintBeachBackground,
  rainforest: paintRainforestBackground,
  teaGarden: paintTeaGardenBackground,
  harbor: paintHarborBackground,
  coffeeWarung: paintCoffeeWarungBackground,
  oldTown: paintOldTownBackground,
};

export function sceneYToPanelY(sceneY) {
  return sceneY * SCENE_TO_PANEL_Y;
}

function renderStillPicture(scene, elements) {
  const canvas = document.createElement("canvas");
  canvas.width = PANEL_WIDTH;
  canvas.height = PANEL_HEIGHT;
  const ctx = canvas.getContext("2d");
  // Background stretches to fill the tall panel…
  ctx.save();
  ctx.scale(1, SCENE_TO_PANEL_Y);
  BACKGROUND_PAINTERS[scene.background](ctx, scene);
  ctx.restore();
  // …while props keep their true shape at stretched positions.
  const sorted = elements.slice().sort((a, b) => a.y - b.y);
  for (const element of sorted) {
    paintElement(ctx, { ...element, y: sceneYToPanelY(element.y) });
  }
  return canvas;
}

export function prepareRoundCanvases(state) {
  return {
    original: renderStillPicture(state.scene, buildOriginalElements(state.scene)),
    changed: renderStillPicture(state.scene, buildChangedElements(state.scene, state.differences)),
  };
}

function drawFoundRing(ctx, difference, nowMs) {
  const x = difference.x;
  const y = sceneYToPanelY(difference.y);
  const radius = Math.max(27, difference.radius * 0.74);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,246,227,0.95)"; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#2ec4b6"; ctx.lineWidth = 5; ctx.stroke();
  // Check badge on the ring.
  const badgeX = x + radius * 0.72;
  const badgeY = y - radius * 0.72;
  ctx.beginPath(); ctx.arc(badgeX, badgeY, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#2ec4b6"; ctx.fill();
  ctx.strokeStyle = "#fff6e3"; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(badgeX - 6, badgeY);
  ctx.lineTo(badgeX - 1.5, badgeY + 5);
  ctx.lineTo(badgeX + 7, badgeY - 6);
  ctx.stroke();
  ctx.restore();
}

function drawHintPulse(ctx, difference, nowMs) {
  const x = difference.x;
  const y = sceneYToPanelY(difference.y);
  const wave = (Math.sin(nowMs / 190) + 1) / 2;
  const radius = 34 + wave * 22;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffb627"; ctx.lineWidth = 7;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -nowMs / 28;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fillStyle = "#ffb627"; ctx.fill();
  ctx.strokeStyle = "#fff6e3"; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

function drawMissCross(ctx, mark, nowMs) {
  const x = mark.x;
  const y = sceneYToPanelY(mark.y);
  const age = nowMs - mark.bornMs;
  const size = 17 + Math.min(8, age / 30);
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - age / 900);
  ctx.strokeStyle = "#ff5d5d"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - size, y - size); ctx.lineTo(x + size, y + size);
  ctx.moveTo(x + size, y - size); ctx.lineTo(x - size, y + size);
  ctx.stroke();
  ctx.restore();
}

function drawKeyboardCursor(ctx, cursor, nowMs) {
  if (!cursor.visible) return;
  const x = cursor.x;
  const y = sceneYToPanelY(cursor.y);
  const radius = 30 + Math.sin(nowMs / 240) * 3;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffb627"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffb627";
  ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPanelOverlays(ctx, state, panel, nowMs) {
  for (const difference of state.differences) {
    if (difference.found) drawFoundRing(ctx, difference, nowMs);
  }
  if (state.hintDifferenceId !== null && nowMs < state.hintUntilMs) {
    const target = state.differences.find((difference) => difference.id === state.hintDifferenceId);
    if (target && !target.found) drawHintPulse(ctx, target, nowMs);
  }
  for (const mark of state.missMarks) {
    if (mark.panel === panel) drawMissCross(ctx, mark, nowMs);
  }
  drawKeyboardCursor(ctx, state.keyboardCursor, nowMs);
}

// One animation frame for both panels.
export function drawFrame(leftCtx, rightCtx, stills, state, nowMs, deltaSeconds) {
  if (!stills) return;
  leftCtx.drawImage(stills.original, 0, 0);
  rightCtx.drawImage(stills.changed, 0, 0);
  drawPanelOverlays(leftCtx, state, "left", nowMs);
  drawPanelOverlays(rightCtx, state, "right", nowMs);
  // Confetti bursts on both pictures at once; update once, draw twice.
  updateAndDrawParticles(leftCtx, deltaSeconds, nowMs);
  updateAndDrawParticles(rightCtx, 0, nowMs);
  if (state.paused && state.playing) {
    for (const ctx of [leftCtx, rightCtx]) {
      ctx.save();
      ctx.fillStyle = "rgba(16,11,42,0.72)";
      ctx.fillRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
      ctx.fillStyle = "#fff6e3";
      ctx.font = "900 64px 'Avenir Next','Segoe UI',sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("PAUSED", PANEL_WIDTH / 2, PANEL_HEIGHT / 2);
      ctx.restore();
    }
  }
}

export { PANEL_WIDTH, PANEL_HEIGHT, SCENE_HEIGHT };

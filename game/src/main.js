// main.js — wires state, modes, input, renderer, HUD and overlays.
// PASAR MALAM: 24 levels · 180 differences · 4 modes.

import {
  createGameState, countDifferencesLeft, countDifferencesFound, formatClock,
} from "./game-state.js";
import { findDifferenceAt, describeDifference } from "./difference-engine.js";
import {
  startCampaignLevel, startTimedMode, advanceTimedRound,
  startEndlessMode, advanceEndlessRound, startDailyMode, todayDateKey,
  buildSceneForLevel, calculateStars, TOTAL_LEVELS,
} from "./modes.js";
import { prepareRoundCanvases, drawFrame, sceneYToPanelY } from "./renderer.js";
import { attachPointerControls, attachKeyboardControls } from "./input-controls.js";
import { useHint, clearExpiredHint, HINT_SCORE_COST } from "./hint-system.js";
import {
  playFindSound, playMissSound, playHintSound, playWinSound,
  playClickSound, toggleMute, isMuted,
} from "./audio-synth.js";
import { spawnCelebrationParticles, spawnWinConfettiRain, clearParticles } from "./particles.js";
import {
  recordLevelStars, getStarsForLevel, countTotalStars,
  recordBestScore, markDailyDone, seedDemoProgress,
} from "./progress-store.js";

const state = createGameState();
let stills = null;
let scoreAtRoundStart = 0;
let dailyDateKey = todayDateKey();
let overlayPrimaryAction = null;
let overlaySecondaryAction = null;
const urlParams = new URLSearchParams(window.location.search);
const stagingShot = urlParams.get("shot") || (urlParams.has("level") ? "level" : null);

const elements = {
  leftCanvas: document.getElementById("panel-left"),
  rightCanvas: document.getElementById("panel-right"),
  score: document.getElementById("hud-score"),
  combo: document.getElementById("hud-combo"),
  time: document.getElementById("hud-time"),
  timerBar: document.getElementById("timer-bar"),
  leftNumber: document.getElementById("left-number"),
  leftCounter: document.getElementById("left-counter"),
  foundDots: document.getElementById("found-dots"),
  levelName: document.getElementById("level-name"),
  mistakesLabel: document.getElementById("mistakes-label"),
  message: document.getElementById("message"),
  hintButton: document.getElementById("btn-hint"),
  muteButton: document.getElementById("btn-mute"),
  pauseButton: document.getElementById("btn-pause"),
  overlay: document.getElementById("overlay"),
  overlayTitle: document.getElementById("overlay-title"),
  overlayStars: document.getElementById("overlay-stars"),
  overlayBody: document.getElementById("overlay-body"),
  levelGrid: document.getElementById("level-grid"),
  overlayPrimary: document.getElementById("btn-overlay-primary"),
  overlaySecondary: document.getElementById("btn-overlay-secondary"),
  modeTabs: [...document.querySelectorAll(".mode-tab")],
};
const leftCtx = elements.leftCanvas.getContext("2d");
const rightCtx = elements.rightCanvas.getContext("2d");

function setMessage(text, kind = "") {
  state.message = text;
  elements.message.textContent = text;
  elements.message.className = kind;
}

function roundTitle() {
  if (state.mode === "campaign") return `Level ${state.levelIndex + 1} · ${state.scene.name}`;
  if (state.mode === "timed") return `Timed · Round ${state.roundNumber} · ${state.scene.name}`;
  if (state.mode === "endless") return `Endless · Round ${state.roundNumber} · ${state.scene.name}`;
  return `Daily ${dailyDateKey} · ${state.scene.name}`;
}

function refreshRoundPresentation() {
  stills = prepareRoundCanvases(state);
  elements.levelName.textContent = roundTitle();
  elements.foundDots.innerHTML = "";
  for (const difference of state.differences) {
    const dot = document.createElement("span");
    dot.className = "dot" + (difference.found ? " found" : "");
    dot.dataset.differenceId = difference.id;
    elements.foundDots.appendChild(dot);
  }
  for (const tab of elements.modeTabs) {
    tab.classList.toggle("active", tab.dataset.mode === state.mode);
  }
  hideOverlay();
  updateHud(true);
}

function beginCampaignLevel(levelIndex, keepScore = false) {
  if (!keepScore) state.score = 0;
  startCampaignLevel(state, levelIndex);
  scoreAtRoundStart = state.score;
  clearParticles();
  refreshRoundPresentation();
  setMessage(`Find ${state.differences.length} differences in ${state.scene.name}. Click either picture.`);
}

function beginMode(mode) {
  clearParticles();
  if (mode === "campaign") { beginCampaignLevel(state.levelIndex || 0); return; }
  if (mode === "timed") startTimedMode(state);
  if (mode === "endless") startEndlessMode(state);
  if (mode === "daily") dailyDateKey = startDailyMode(state);
  scoreAtRoundStart = state.score;
  refreshRoundPresentation();
  const intro = {
    timed: "90 seconds! Clear a scene to earn +12 seconds. Wrong clicks cost 3 seconds.",
    endless: "How far can you go? Three mistakes end the run.",
    daily: "Today's scene — the same 8 differences for everyone, all day.",
  }[mode];
  setMessage(intro);
}

function restartCurrentRound() {
  if (state.mode === "campaign") {
    state.score = scoreAtRoundStart;
    startCampaignLevel(state, state.levelIndex);
  } else {
    beginMode(state.mode);
    return;
  }
  clearParticles();
  refreshRoundPresentation();
  setMessage("Fresh eyes! Find them all again.");
}

function markDifferenceFound(difference, panel) {
  difference.found = true;
  const points = 100 * state.combo;
  state.score += points;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  playFindSound(state.combo);
  spawnCelebrationParticles(difference.x, sceneYToPanelY(difference.y), 30);
  state.combo = Math.min(8, state.combo + 1);
  if (state.hintDifferenceId === difference.id) state.hintDifferenceId = null;
  const dot = elements.foundDots.querySelector(`[data-difference-id="${difference.id}"]`);
  if (dot) dot.classList.add("found");
  elements.leftCounter.classList.remove("pulse");
  void elements.leftCounter.offsetWidth;
  elements.leftCounter.classList.add("pulse");
  const left = countDifferencesLeft(state);
  setMessage(
    left > 0
      ? `Found +${points}! ${describeDifference(difference)} ${left} to go.`
      : `Found +${points}! ${describeDifference(difference)}`,
    "good"
  );
  if (left === 0) completeRound();
}

function registerMiss(x, y, panel) {
  state.mistakes += 1;
  state.combo = 1;
  state.score = Math.max(0, state.score - 50);
  playMissSound();
  const canvas = panel === "right" ? elements.rightCanvas : elements.leftCanvas;
  canvas.classList.remove("shake");
  void canvas.offsetWidth;
  canvas.classList.add("shake");
  state.missMarks.push({ x, y, panel: panel === "keyboard" ? "left" : panel, bornMs: performance.now() });
  if (state.mode === "timed") {
    state.timeLeftSeconds = Math.max(0, state.timeLeftSeconds - 3);
    setMessage("Not there — minus 3 seconds and 50 points.", "bad");
  } else if (state.mode === "endless") {
    state.livesLeft -= 1;
    if (state.livesLeft <= 0) {
      endRun("Out of lives!", `You reached round ${state.roundNumber} with ${state.score} points.`);
      return;
    }
    setMessage(`Not there — ${state.livesLeft} ${state.livesLeft === 1 ? "life" : "lives"} left.`, "bad");
  } else {
    setMessage("Not there — minus 50 points. Keep looking!", "bad");
  }
}

function pickAt(x, y, panel) {
  if (!state.playing || state.paused || state.finished) return;
  const difference = findDifferenceAt(state.differences, x, y);
  if (difference) markDifferenceFound(difference, panel);
  else registerMiss(x, y, panel);
  updateHud(true);
}

function completeRound() {
  const timeBonus = state.mode === "timed"
    ? 250
    : Math.max(0, 300 - Math.floor(state.elapsedSeconds) * 2) + state.hintsLeft * 50;
  state.score += timeBonus;
  playWinSound();
  spawnWinConfettiRain(620);

  if (state.mode === "timed") {
    advanceTimedRound(state);
    refreshRoundPresentation();
    setMessage(`Scene cleared +${timeBonus} and +12 seconds! Round ${state.roundNumber} — keep going!`, "good");
    return;
  }
  if (state.mode === "endless") {
    advanceEndlessRound(state);
    refreshRoundPresentation();
    setMessage(`Scene cleared +${timeBonus}! Round ${state.roundNumber} has ${state.differences.length} differences.`, "good");
    return;
  }

  state.finished = true;
  state.playing = false;
  const stars = calculateStars(state);
  if (state.mode === "campaign") {
    recordLevelStars(state.levelIndex, stars);
    recordBestScore("campaign", state.score);
    const isLast = state.levelIndex >= TOTAL_LEVELS - 1;
    showOverlay({
      title: isLast ? "Tour complete!" : "Level complete!",
      stars,
      body: `${state.scene.name} cleared in ${formatClock(state.elapsedSeconds)} · ${state.mistakes} mistakes · ${state.hintsUsed} hints\nScore ${state.score} · Best combo ×${state.bestCombo} · Total stars ${countTotalStars()} / 72`,
      primaryLabel: isLast ? "Play again from Level 1" : `Next: Level ${state.levelIndex + 2} →`,
      primaryAction: () => beginCampaignLevel(isLast ? 0 : state.levelIndex + 1, !isLast),
      secondaryLabel: "Level map",
      secondaryAction: showLevelMap,
    });
  } else {
    markDailyDone(dailyDateKey);
    recordBestScore("daily", state.score);
    showOverlay({
      title: "Daily complete!",
      stars,
      body: `${state.scene.name} cleared in ${formatClock(state.elapsedSeconds)} · ${state.mistakes} mistakes · ${state.hintsUsed} hints\nScore ${state.score} — come back tomorrow for a new scene.`,
      primaryLabel: "Play Campaign →",
      primaryAction: () => beginCampaignLevel(0),
      secondaryLabel: "Level map",
      secondaryAction: showLevelMap,
    });
  }
}

function endRun(title, body) {
  state.finished = true;
  state.playing = false;
  recordBestScore(state.mode, state.score);
  showOverlay({
    title,
    stars: 0,
    body: `${body}\nFound ${countDifferencesFound(state)} of ${state.differences.length} in ${state.scene.name}.`,
    primaryLabel: "Try again",
    primaryAction: () => beginMode(state.mode),
    secondaryLabel: "Level map",
    secondaryAction: showLevelMap,
  });
}

function showOverlay({ title, stars, body, primaryLabel, primaryAction, secondaryLabel, secondaryAction }) {
  elements.overlayTitle.textContent = title;
  elements.overlayStars.innerHTML = stars > 0
    ? "★".repeat(stars) + `<span class="dim">${"★".repeat(3 - stars)}</span>`
    : "";
  elements.overlayStars.style.display = stars > 0 ? "" : "none";
  elements.overlayBody.textContent = body;
  elements.levelGrid.classList.add("hidden");
  elements.overlayPrimary.textContent = primaryLabel;
  elements.overlaySecondary.textContent = secondaryLabel;
  overlayPrimaryAction = primaryAction;
  overlaySecondaryAction = secondaryAction;
  elements.overlay.classList.remove("hidden");
}

function hideOverlay() {
  elements.overlay.classList.add("hidden");
}

function showLevelMap() {
  elements.overlayTitle.textContent = "24 Levels · 180 Differences";
  elements.overlayStars.style.display = "none";
  elements.overlayBody.textContent =
    `Campaign stars: ${countTotalStars()} / 72 — pick any level. ` +
    `Timed 90s, Endless and Daily live in the tabs above.`;
  elements.levelGrid.innerHTML = "";
  for (let levelIndex = 0; levelIndex < TOTAL_LEVELS; levelIndex++) {
    const scene = buildSceneForLevel(levelIndex);
    const stars = getStarsForLevel(levelIndex);
    const cell = document.createElement("button");
    cell.className = "level-cell" + (levelIndex === state.levelIndex && state.mode === "campaign" ? " current" : "");
    cell.innerHTML =
      `<span class="num">${levelIndex + 1}</span>` +
      `<span class="stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>` +
      `<span class="scene">${scene.name.replace(" Terasering", "").replace("Festival ", "").replace("Bengkel ", "")}</span>`;
    cell.addEventListener("click", () => { playClickSound(); beginCampaignLevel(levelIndex); });
    elements.levelGrid.appendChild(cell);
  }
  elements.levelGrid.classList.remove("hidden");
  elements.overlayPrimary.textContent = "Back to game";
  elements.overlaySecondary.textContent = "Daily scene";
  overlayPrimaryAction = hideOverlay;
  overlaySecondaryAction = () => beginMode("daily");
  elements.overlay.classList.remove("hidden");
}

function requestHint() {
  const target = useHint(state, performance.now());
  if (target) {
    playHintSound();
    setMessage(`Hint: look inside the pulsing ring (−${HINT_SCORE_COST} points, ${state.hintsLeft} hints left).`);
  } else if (state.hintsLeft <= 0) {
    setMessage("No hints left this round — trust your eyes!", "bad");
  }
  updateHud(true);
}

function togglePause() {
  if (!state.playing || state.finished) return;
  state.paused = !state.paused;
  elements.pauseButton.innerHTML = state.paused ? "Resume <kbd>P</kbd>" : "Pause <kbd>P</kbd>";
  setMessage(state.paused ? "Paused. The differences are not going anywhere." : "Go! Find the next one.");
}

function toggleMuteButton() {
  const nowMuted = toggleMute();
  elements.muteButton.innerHTML = nowMuted ? "Muted <kbd>M</kbd>" : "Sound <kbd>M</kbd>";
  if (!nowMuted) playClickSound();
}

const hudCache = {};
function setHudText(key, element, text) {
  if (hudCache[key] !== text) {
    hudCache[key] = text;
    element.textContent = text;
  }
}

function updateHud(force = false) {
  setHudText("score", elements.score, String(state.score));
  setHudText("combo", elements.combo, "×" + state.combo);
  const clock = state.mode === "timed" ? state.timeLeftSeconds : state.elapsedSeconds;
  setHudText("time", elements.time, formatClock(clock));
  elements.time.classList.toggle("danger", state.mode === "timed" && state.timeLeftSeconds <= 15);
  setHudText("left", elements.leftNumber, String(countDifferencesLeft(state)));
  setHudText(
    "mistakes", elements.mistakesLabel,
    state.mode === "endless"
      ? "Lives " + "♥".repeat(Math.max(0, state.livesLeft))
      : `Mistakes ${state.mistakes}`
  );
  const hintLabel = `Hint (${state.hintsLeft}) H`;
  if (hudCache.hint !== hintLabel) {
    hudCache.hint = hintLabel;
    elements.hintButton.innerHTML = `Hint (${state.hintsLeft}) <kbd>H</kbd>`;
    elements.hintButton.disabled = state.hintsLeft <= 0;
  }
  let ratio;
  if (state.mode === "timed") ratio = state.timeLeftSeconds / Math.max(1, state.timeBudgetSeconds);
  else ratio = 1 - state.elapsedSeconds / Math.max(1, state.timeBudgetSeconds);
  ratio = Math.max(0, Math.min(1, ratio));
  elements.timerBar.style.width = (ratio * 100).toFixed(1) + "%";
  elements.timerBar.classList.toggle(
    "danger",
    state.mode === "timed" ? state.timeLeftSeconds <= 15 : ratio <= 0.18
  );
}

// ------------------------------------------------------------ wiring

attachPointerControls(elements.leftCanvas, "left", pickAt);
attachPointerControls(elements.rightCanvas, "right", pickAt);
attachKeyboardControls(state, {
  onPick: pickAt,
  onHint: requestHint,
  onPause: togglePause,
  onRestart: restartCurrentRound,
  onMute: toggleMuteButton,
  onMode: beginMode,
  onEscape: hideOverlay,
});
for (const tab of elements.modeTabs) {
  tab.addEventListener("click", () => { playClickSound(); beginMode(tab.dataset.mode); });
}
elements.hintButton.addEventListener("click", requestHint);
elements.pauseButton.addEventListener("click", togglePause);
document.getElementById("btn-restart").addEventListener("click", restartCurrentRound);
document.getElementById("btn-map").addEventListener("click", () => { playClickSound(); showLevelMap(); });
elements.muteButton.addEventListener("click", toggleMuteButton);
elements.overlayPrimary.addEventListener("click", () => { playClickSound(); if (overlayPrimaryAction) overlayPrimaryAction(); });
elements.overlaySecondary.addEventListener("click", () => { playClickSound(); if (overlaySecondaryAction) overlaySecondaryAction(); });

// ------------------------------------------------- screenshot staging
// ?shot=cover|hint|timed|map arranges a representative mid-game state
// with a frozen clock, used to capture the store screenshots.

function stageFoundDifferences(count) {
  for (let i = 0; i < count && i < state.differences.length; i++) {
    state.differences[i].found = true;
    const dot = elements.foundDots.querySelector(`[data-difference-id="${state.differences[i].id}"]`);
    if (dot) dot.classList.add("found");
  }
}

function applyStagingShot(shot) {
  if (shot === "cover") {
    startCampaignLevel(state, 12, 424242); // Pasar Malam Senja, 8 differences
    state.score = 2450; state.combo = 4; state.bestCombo = 5;
    state.elapsedSeconds = 47; state.mistakes = 1;
    refreshRoundPresentation();
    stageFoundDifferences(3);
    setMessage("Found +300! The lantern changed colour. 5 to go.", "good");
  } else if (shot === "hint") {
    startCampaignLevel(state, 13, 777001); // Pelabuhan Senja, 8 differences
    state.score = 1680; state.combo = 2; state.elapsedSeconds = 63;
    state.hintsLeft = 2; state.hintsUsed = 1;
    refreshRoundPresentation();
    stageFoundDifferences(2);
    const target = state.differences.find((difference) => !difference.found);
    state.hintDifferenceId = target.id;
    state.hintUntilMs = performance.now() + 3600000;
    setMessage("Hint: look inside the pulsing ring (−150 points, 2 hints left).");
  } else if (shot === "timed") {
    startTimedMode(state, 20261215);
    state.roundNumber = 3;
    state.score = 3850; state.combo = 6; state.bestCombo = 7;
    state.timeLeftSeconds = 37; state.timeBudgetSeconds = 90;
    state.elapsedSeconds = 53;
    refreshRoundPresentation();
    stageFoundDifferences(4);
    setMessage("Scene cleared +250 and +12 seconds! Round 3 — keep going!", "good");
  } else if (shot === "map") {
    seedDemoProgress({ 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 3, 6: 2, 7: 3, 8: 2, 9: 3, 10: 2, 11: 3, 12: 2 });
    startCampaignLevel(state, 12, 424242);
    state.score = 2450; state.elapsedSeconds = 47;
    refreshRoundPresentation();
    stageFoundDifferences(3);
    showLevelMap();
  }
  updateHud(true);
}

// ------------------------------------------------------------ main loop

let lastFrameMs = performance.now();
function animationLoop(nowMs) {
  const deltaSeconds = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;
  if (!stagingShot && state.playing && !state.paused && !state.finished) {
    state.elapsedSeconds += deltaSeconds;
    if (state.mode === "timed") {
      state.timeLeftSeconds -= deltaSeconds;
      if (state.timeLeftSeconds <= 0) {
        state.timeLeftSeconds = 0;
        endRun("Time up!", `You cleared ${state.roundNumber - 1} scenes and scored ${state.score} points.`);
      }
    }
    state.missMarks = state.missMarks.filter((mark) => nowMs - mark.bornMs < 900);
    clearExpiredHint(state, nowMs);
    updateHud();
  }
  drawFrame(leftCtx, rightCtx, stills, state, nowMs, stagingShot ? 0 : deltaSeconds);
  requestAnimationFrame(animationLoop);
}

if (stagingShot === "level") {
  const levelIndex = Math.max(0, Math.min(TOTAL_LEVELS - 1, Number(urlParams.get("level")) || 0));
  startCampaignLevel(state, levelIndex, 13579);
  state.score = 1200; state.elapsedSeconds = 34;
  refreshRoundPresentation();
  stageFoundDifferences(2);
  updateHud(true);
} else if (stagingShot) applyStagingShot(stagingShot);
else beginCampaignLevel(0);
requestAnimationFrame(animationLoop);

// Small handle for automated verification (clicks, state inspection).
window.__pasarMalam = { state, pickAt, beginMode, beginCampaignLevel };

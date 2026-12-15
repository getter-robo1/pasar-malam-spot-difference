// game-state.js — central state shape, seeded randomness, small helpers.

export const PANEL_WIDTH = 620;
export const PANEL_HEIGHT = 680;
// Scenes are authored in a 620x540 space and stretched vertically to
// fill the tall side-by-side panels; element shapes stay undistorted.
export const SCENE_HEIGHT = 540;
export const SCENE_TO_PANEL_Y = PANEL_HEIGHT / SCENE_HEIGHT;

export function createSeededRandom(seed) {
  let value = (seed >>> 0) || 1;
  return function nextRandom() {
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    value >>>= 0;
    return value / 4294967296;
  };
}

export function hashStringToSeed(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function shuffleWithRandom(items, random) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return minutes + ":" + String(seconds).padStart(2, "0");
}

export function createGameState() {
  return {
    mode: "campaign",          // campaign | timed | endless | daily
    levelIndex: 0,             // 0..23 in campaign
    roundNumber: 1,            // endless / timed round counter
    scene: null,               // { id, name, variant, background, elements }
    differences: [],           // planted differences for this round
    score: 0,
    combo: 1,
    bestCombo: 1,
    mistakes: 0,
    hintsUsed: 0,
    hintsLeft: 3,
    elapsedSeconds: 0,
    timeLeftSeconds: 0,        // timed mode countdown
    timeBudgetSeconds: 0,      // for the timer bar
    livesLeft: 3,              // endless mode
    playing: false,
    paused: false,
    finished: false,
    hintDifferenceId: null,
    hintUntilMs: 0,
    keyboardCursor: { x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, visible: false },
    missMarks: [],             // { x, y, panel, untilMs }
    foundFlashes: [],          // { x, y, startedMs }
    message: "",
    messageKind: "",
    seed: 1,
    startedAtMs: 0,
  };
}

export function countDifferencesLeft(state) {
  return state.differences.filter((difference) => !difference.found).length;
}

export function countDifferencesFound(state) {
  return state.differences.filter((difference) => difference.found).length;
}

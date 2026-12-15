// modes.js — the 24-level campaign plan and the four game modes.
//
// 12 hand-painted Indonesian scenes, each visited twice (the second
// visit repaints it at a different hour). Difference counts climb
// 5 → 10 across the campaign and total exactly 180.

import { createSeededRandom, hashStringToSeed } from "./game-state.js";
import { plantDifferences } from "./difference-engine.js";
import {
  buildNightMarketScene, buildFloatingMarketScene,
  buildBatikWorkshopScene, buildKiteFestivalScene,
} from "./scenes-market.js";
import {
  buildRiceTerracesScene, buildTempleMountainScene, buildBeachScene,
  buildRainforestScene, buildTeaGardenScene,
} from "./scenes-nature.js";
import {
  buildHarborScene, buildCoffeeWarungScene, buildOldTownScene,
} from "./scenes-town.js";

export const SCENE_BUILDERS = [
  buildNightMarketScene,
  buildRiceTerracesScene,
  buildHarborScene,
  buildBeachScene,
  buildCoffeeWarungScene,
  buildTempleMountainScene,
  buildFloatingMarketScene,
  buildKiteFestivalScene,
  buildBatikWorkshopScene,
  buildRainforestScene,
  buildOldTownScene,
  buildTeaGardenScene,
];

export const TOTAL_LEVELS = 24;
export const TOTAL_DIFFERENCES = 180;

// Campaign order: gentle scenes first, busy scenes last, then the
// whole tour again at a different hour with more differences.
const CAMPAIGN_SCENE_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
                              0, 2, 1, 5, 3, 4, 6, 10, 7, 8, 9, 11];

export function differenceCountForLevel(levelIndex) {
  return 5 + Math.floor(levelIndex / 4); // 5,5,5,5, 6,6,6,6, … 10,10,10,10
}

export function buildSceneForLevel(levelIndex) {
  const builder = SCENE_BUILDERS[CAMPAIGN_SCENE_ORDER[levelIndex]];
  const variant = levelIndex >= 12 ? 1 : 0;
  return builder(variant);
}

export function levelDisplayName(levelIndex) {
  const scene = buildSceneForLevel(levelIndex);
  return `Level ${levelIndex + 1} · ${scene.name}`;
}

function setupRound(state, scene, differenceCount, seed) {
  state.scene = scene;
  state.seed = seed;
  state.differences = plantDifferences(scene, differenceCount, createSeededRandom(seed));
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.combo = 1;
  state.elapsedSeconds = 0;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.hintDifferenceId = null;
  state.missMarks = [];
  state.foundFlashes = [];
  state.startedAtMs = performance.now();
}

export function startCampaignLevel(state, levelIndex, seedOverride = null) {
  state.mode = "campaign";
  state.levelIndex = levelIndex;
  state.roundNumber = levelIndex + 1;
  state.score = seedOverride === null ? state.score : state.score;
  state.hintsLeft = 3;
  state.timeBudgetSeconds = 180;
  state.timeLeftSeconds = 0;
  const seed = seedOverride ?? (1000 + levelIndex * 7919 + Math.floor(Math.random() * 100000));
  setupRound(state, buildSceneForLevel(levelIndex), differenceCountForLevel(levelIndex), seed);
}

export function startTimedMode(state, seedOverride = null) {
  state.mode = "timed";
  state.roundNumber = 1;
  state.score = 0;
  state.hintsLeft = 3;
  state.timeLeftSeconds = 90;
  state.timeBudgetSeconds = 90;
  const seed = seedOverride ?? Math.floor(Math.random() * 1000000000);
  const random = createSeededRandom(seed);
  const sceneIndex = Math.floor(random() * SCENE_BUILDERS.length);
  setupRound(state, SCENE_BUILDERS[sceneIndex](random() < 0.5 ? 0 : 1), 7, seed);
}

export function advanceTimedRound(state) {
  state.roundNumber += 1;
  state.timeLeftSeconds = Math.min(120, state.timeLeftSeconds + 12);
  state.timeBudgetSeconds = Math.max(state.timeBudgetSeconds, state.timeLeftSeconds);
  const seed = Math.floor(Math.random() * 1000000000);
  const random = createSeededRandom(seed);
  const sceneIndex = Math.floor(random() * SCENE_BUILDERS.length);
  const scoreBefore = state.score;
  setupRound(state, SCENE_BUILDERS[sceneIndex](random() < 0.5 ? 0 : 1), 7, seed);
  state.score = scoreBefore;
}

export function startEndlessMode(state, seedOverride = null) {
  state.mode = "endless";
  state.roundNumber = 1;
  state.score = 0;
  state.livesLeft = 3;
  state.hintsLeft = 3;
  state.timeBudgetSeconds = 180;
  state.timeLeftSeconds = 0;
  const seed = seedOverride ?? Math.floor(Math.random() * 1000000000);
  const random = createSeededRandom(seed);
  const sceneIndex = Math.floor(random() * SCENE_BUILDERS.length);
  setupRound(state, SCENE_BUILDERS[sceneIndex](0), 5, seed);
}

export function advanceEndlessRound(state) {
  state.roundNumber += 1;
  state.hintsLeft = Math.min(3, state.hintsLeft + 1);
  const differenceCount = Math.min(10, 4 + state.roundNumber);
  const seed = Math.floor(Math.random() * 1000000000);
  const random = createSeededRandom(seed);
  const sceneIndex = Math.floor(random() * SCENE_BUILDERS.length);
  const scoreBefore = state.score;
  const livesBefore = state.livesLeft;
  setupRound(state, SCENE_BUILDERS[sceneIndex](state.roundNumber % 2), differenceCount, seed);
  state.score = scoreBefore;
  state.livesLeft = livesBefore;
}

export function todayDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function startDailyMode(state, date = new Date()) {
  state.mode = "daily";
  state.roundNumber = 1;
  state.score = 0;
  state.hintsLeft = 2;
  state.timeBudgetSeconds = 240;
  state.timeLeftSeconds = 0;
  const dateKey = todayDateKey(date);
  const seed = hashStringToSeed("pasar-malam-daily-" + dateKey);
  const random = createSeededRandom(seed);
  const sceneIndex = Math.floor(random() * SCENE_BUILDERS.length);
  setupRound(state, SCENE_BUILDERS[sceneIndex](Math.floor(random() * 2)), 8, seed);
  return dateKey;
}

// Stars reward clean, fast, hint-free play.
export function calculateStars(state) {
  let stars = 3;
  if (state.mistakes >= 2 || state.hintsUsed >= 1) stars = 2;
  if (state.mistakes >= 5 || state.hintsUsed >= 2) stars = 1;
  return stars;
}

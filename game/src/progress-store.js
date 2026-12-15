// progress-store.js — campaign stars and best scores in localStorage.

const STORAGE_KEY = "pasar-malam-spot-difference-v1";

function loadRawProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (error) {
    // Storage can be unavailable (private mode); the game still runs.
  }
  return { starsByLevel: {}, bestScoreByMode: {}, dailyDoneDate: "" };
}

function saveRawProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    // Ignore: progress simply will not persist.
  }
}

export function getStarsForLevel(levelIndex) {
  const progress = loadRawProgress();
  return progress.starsByLevel[levelIndex] || 0;
}

export function recordLevelStars(levelIndex, stars) {
  const progress = loadRawProgress();
  const previous = progress.starsByLevel[levelIndex] || 0;
  if (stars > previous) {
    progress.starsByLevel[levelIndex] = stars;
    saveRawProgress(progress);
  }
  return Math.max(previous, stars);
}

export function countTotalStars() {
  const progress = loadRawProgress();
  return Object.values(progress.starsByLevel).reduce((sum, stars) => sum + stars, 0);
}

export function recordBestScore(mode, score) {
  const progress = loadRawProgress();
  const previous = progress.bestScoreByMode[mode] || 0;
  if (score > previous) {
    progress.bestScoreByMode[mode] = score;
    saveRawProgress(progress);
    return score;
  }
  return previous;
}

export function getBestScore(mode) {
  return loadRawProgress().bestScoreByMode[mode] || 0;
}

export function markDailyDone(dateKey) {
  const progress = loadRawProgress();
  progress.dailyDoneDate = dateKey;
  saveRawProgress(progress);
}

export function isDailyDone(dateKey) {
  return loadRawProgress().dailyDoneDate === dateKey;
}

// Staging screenshots seed a believable half-finished campaign.
export function seedDemoProgress(starsByLevel) {
  const progress = loadRawProgress();
  for (const [level, stars] of Object.entries(starsByLevel)) {
    progress.starsByLevel[level] = Math.max(progress.starsByLevel[level] || 0, stars);
  }
  saveRawProgress(progress);
}

// hint-system.js — hints point at one unfound difference, at a price.

export const HINT_SCORE_COST = 150;
export const HINT_TIME_COST_SECONDS = 5;
export const HINT_VISIBLE_MS = 2600;

// Picks the unfound difference the player has been missing longest
// (the one planted earliest), marks it for the renderer to pulse,
// and charges score (plus time in Timed mode).
export function useHint(state, nowMs) {
  if (!state.playing || state.paused || state.finished) return null;
  if (state.hintsLeft <= 0) return null;
  const target = state.differences.find((difference) => !difference.found);
  if (!target) return null;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_SCORE_COST);
  if (state.mode === "timed") {
    state.timeLeftSeconds = Math.max(1, state.timeLeftSeconds - HINT_TIME_COST_SECONDS);
  }
  state.combo = 1;
  state.hintDifferenceId = target.id;
  state.hintUntilMs = nowMs + HINT_VISIBLE_MS;
  return target;
}

export function clearExpiredHint(state, nowMs) {
  if (state.hintDifferenceId !== null && nowMs > state.hintUntilMs) {
    state.hintDifferenceId = null;
  }
}

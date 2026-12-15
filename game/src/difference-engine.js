// difference-engine.js — plants fair, varied differences into a scene.
//
// Every scene is a list of painted elements. A difference mutates one
// element in the right-hand picture only: recolour, hide, add, shift,
// resize, flip, change a group count, or swap a pattern. Mutations are
// chosen round-robin so one level never repeats the same trick, and
// difference centres are kept apart so clicks stay unambiguous.

import { shuffleWithRandom, clampNumber } from "./game-state.js";

const RECOLOUR_PALETTE = [
  "#ff5d5d", "#ffb627", "#2ec4b6", "#4d96ff", "#9b5de5",
  "#f15bb5", "#8be04e", "#ff8a3d", "#00c2a8", "#ef476f",
];

const FLIPPABLE_KINDS = new Set([
  "boat", "bird", "cat", "kite", "fish", "flag", "person", "crab",
  "toucan", "bicycle", "duck", "monkey", "rooster",
]);
const COUNTABLE_KINDS = new Set([
  "birdFlock", "lanternString", "flowerPatch", "fishSchool", "starCluster",
]);
const PATTERN_KINDS = new Set(["awning", "kite", "umbrella", "cloth", "rug"]);
const UNSHIFTABLE_KINDS = new Set(["awning", "cloth", "rug", "window"]);
const UNSCALABLE_KINDS = new Set(["awning", "cloth", "window", "lanternString"]);

export function eligibleMutationsFor(element) {
  if (element.addOnly) return ["add"];
  const mutations = ["recolour", "hide"];
  if (!UNSHIFTABLE_KINDS.has(element.kind)) mutations.push("shift");
  if (!UNSCALABLE_KINDS.has(element.kind)) mutations.push("scale");
  if (FLIPPABLE_KINDS.has(element.kind)) mutations.push("flip");
  if (COUNTABLE_KINDS.has(element.kind)) mutations.push("count");
  if (PATTERN_KINDS.has(element.kind)) mutations.push("pattern");
  return mutations;
}

function pickDifferentColour(currentColour, random) {
  const options = RECOLOUR_PALETTE.filter(
    (colour) => colour.toLowerCase() !== String(currentColour).toLowerCase()
  );
  return options[Math.floor(random() * options.length)];
}

function applyMutation(element, mutation, random) {
  const mutated = { ...element };
  let centreX = element.x;
  let centreY = element.y;
  switch (mutation) {
    case "recolour":
      mutated.color = pickDifferentColour(element.color, random);
      break;
    case "hide":
      return { mutatedElement: null, centreX, centreY };
    case "add":
      mutated.addOnly = false;
      break;
    case "shift": {
      const direction = random() < 0.5 ? -1 : 1;
      const distance = 34 + random() * 18;
      mutated.x = clampNumber(element.x + direction * distance, 36, 584);
      mutated.y = clampNumber(element.y + (random() - 0.5) * 22, 36, 504);
      centreX = (element.x + mutated.x) / 2;
      centreY = (element.y + mutated.y) / 2;
      break;
    }
    case "scale":
      mutated.s = element.s * (random() < 0.55 ? 1.5 : 0.58);
      break;
    case "flip":
      mutated.flip = !element.flip;
      break;
    case "count":
      mutated.count = Math.max(1, element.count + (random() < 0.5 ? -2 : 2));
      if (mutated.count === element.count) mutated.count = element.count + 2;
      break;
    case "pattern":
      mutated.pattern = element.pattern === "stripes" ? "dots" : "stripes";
      mutated.color = pickDifferentColour(element.color, random);
      break;
    default:
      break;
  }
  return { mutatedElement: mutated, centreX, centreY };
}

const MUTATION_LABELS = {
  recolour: "changed colour",
  hide: "went missing",
  add: "appeared from nowhere",
  shift: "moved",
  scale: "changed size",
  flip: "turned around",
  count: "changed number",
  pattern: "changed pattern",
};

export function describeDifference(difference) {
  return `The ${difference.elementLabel} ${MUTATION_LABELS[difference.mutation]}.`;
}

// Plants `count` differences into `scene`, returns the difference list.
// The scene itself is never modified; the renderer asks
// buildChangedElements() for the right-hand picture.
export function plantDifferences(scene, count, random) {
  const mutationCycle = shuffleWithRandom(
    ["recolour", "hide", "add", "shift", "scale", "flip", "count", "pattern"],
    random
  );
  const candidates = shuffleWithRandom(scene.elements, random);
  const differences = [];
  const usedElementIds = new Set();

  // One slot at a time: each slot first hunts for an element that can
  // take the mutation whose turn it is, so a level mixes recolour,
  // hide, add, shift, scale, flip, count and pattern tricks instead
  // of repeating the common ones. Distance rules relax as needed.
  for (let slot = 0; slot < count; slot++) {
    const wanted = mutationCycle[slot % mutationCycle.length];
    let chosen = null;
    let chosenMutation = null;
    for (const minDistance of [118, 96, 78, 58, 0]) {
      const usable = candidates.filter((element) => {
        if (usedElementIds.has(element.id)) return false;
        return !differences.some(
          (difference) => Math.hypot(difference.x - element.x, difference.y - element.y) < minDistance
        );
      });
      chosen = usable.find((element) => eligibleMutationsFor(element).includes(wanted)) || null;
      if (chosen) { chosenMutation = wanted; break; }
      if (minDistance === 0 && usable.length > 0) {
        chosen = usable[0];
        const eligible = eligibleMutationsFor(chosen);
        chosenMutation = eligible[Math.floor(random() * eligible.length)];
      }
    }
    if (!chosen) break;
    const { mutatedElement, centreX, centreY } = applyMutation(chosen, chosenMutation, random);
    const baseRadius = chosen.radius || 38 * (chosen.s || 1);
    differences.push({
      id: differences.length,
      elementId: chosen.id,
      elementLabel: chosen.label || chosen.kind,
      mutation: chosenMutation,
      x: centreX,
      y: centreY,
      radius: Math.max(34, baseRadius + (chosenMutation === "shift" ? 20 : 8)),
      mutatedElement,
      found: false,
    });
    usedElementIds.add(chosen.id);
  }
  return differences;
}

// The element list for the right-hand ("changed") picture.
export function buildChangedElements(scene, differences) {
  const byElementId = new Map(differences.map((difference) => [difference.elementId, difference]));
  const changed = [];
  for (const element of scene.elements) {
    const difference = byElementId.get(element.id);
    if (!difference) {
      if (!element.addOnly) changed.push(element);
    } else if (difference.mutatedElement) {
      changed.push(difference.mutatedElement);
    }
    // hide mutation: mutatedElement is null, element simply absent.
  }
  return changed;
}

// The element list for the left-hand ("original") picture.
export function buildOriginalElements(scene) {
  return scene.elements.filter((element) => !element.addOnly);
}

export function findDifferenceAt(differences, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const difference of differences) {
    if (difference.found) continue;
    const distance = Math.hypot(difference.x - x, difference.y - y);
    if (distance <= difference.radius && distance < bestDistance) {
      best = difference;
      bestDistance = distance;
    }
  }
  return best;
}

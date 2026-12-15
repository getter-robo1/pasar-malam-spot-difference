// input-controls.js — mouse/touch picking on either picture, plus a
// full keyboard cursor so the game plays without a mouse.

import { PANEL_WIDTH, PANEL_HEIGHT, SCENE_HEIGHT, SCENE_TO_PANEL_Y, clampNumber } from "./game-state.js";

// Converts a pointer event into scene coordinates (620x540 space),
// whatever size the canvas is displayed at.
export function pointerEventToScenePoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const panelX = ((event.clientX - rect.left) / rect.width) * PANEL_WIDTH;
  const panelY = ((event.clientY - rect.top) / rect.height) * PANEL_HEIGHT;
  return {
    x: clampNumber(panelX, 0, PANEL_WIDTH),
    y: clampNumber(panelY / SCENE_TO_PANEL_Y, 0, SCENE_HEIGHT),
  };
}

export function attachPointerControls(canvas, panel, onPick) {
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const point = pointerEventToScenePoint(event, canvas);
    onPick(point.x, point.y, panel);
  });
}

const CURSOR_STEP = 26;
const CURSOR_STEP_FINE = 8;

// Arrow keys move the visible cursor, Enter/Space picks, H/P/R/M and
// 1–4 are handled through the callbacks object.
export function attachKeyboardControls(state, callbacks) {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const cursor = state.keyboardCursor;
    const step = event.shiftKey ? CURSOR_STEP_FINE : CURSOR_STEP;
    switch (key) {
      case "arrowleft":
        cursor.x = clampNumber(cursor.x - step, 12, PANEL_WIDTH - 12);
        cursor.visible = true;
        event.preventDefault();
        break;
      case "arrowright":
        cursor.x = clampNumber(cursor.x + step, 12, PANEL_WIDTH - 12);
        cursor.visible = true;
        event.preventDefault();
        break;
      case "arrowup":
        cursor.y = clampNumber(cursor.y - step, 12, SCENE_HEIGHT - 12);
        cursor.visible = true;
        event.preventDefault();
        break;
      case "arrowdown":
        cursor.y = clampNumber(cursor.y + step, 12, SCENE_HEIGHT - 12);
        cursor.visible = true;
        event.preventDefault();
        break;
      case "enter":
      case " ":
        cursor.visible = true;
        callbacks.onPick(cursor.x, cursor.y, "keyboard");
        event.preventDefault();
        break;
      case "h": callbacks.onHint(); break;
      case "p": callbacks.onPause(); break;
      case "r": callbacks.onRestart(); break;
      case "m": callbacks.onMute(); break;
      case "1": callbacks.onMode("campaign"); break;
      case "2": callbacks.onMode("timed"); break;
      case "3": callbacks.onMode("endless"); break;
      case "4": callbacks.onMode("daily"); break;
      case "escape": callbacks.onEscape(); break;
      default: break;
    }
  });
}

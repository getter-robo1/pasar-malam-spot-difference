// audio-synth.js — procedural WebAudio sounds. No audio files, no network.

let audioContext = null;
let muted = false;

function ensureAudioContext() {
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function playTone(frequency, startOffset, duration, type = "sine", volume = 0.16) {
  if (muted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const startAt = ctx.currentTime + startOffset;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.05);
}

// Gamelan-flavoured pentatonic chime that climbs with the combo.
export function playFindSound(combo = 1) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  const step = Math.min(scale.length - 1, Math.max(0, combo - 1));
  playTone(scale[step], 0, 0.34, "triangle", 0.2);
  playTone(scale[step] * 2, 0.02, 0.22, "sine", 0.07);
  playTone(1567.98, 0.09, 0.26, "sine", 0.08);
}

export function playMissSound() {
  playTone(196, 0, 0.22, "sawtooth", 0.07);
  playTone(147, 0.07, 0.3, "sawtooth", 0.06);
}

export function playHintSound() {
  playTone(987.77, 0, 0.18, "sine", 0.12);
  playTone(1318.51, 0.12, 0.3, "sine", 0.12);
}

export function playWinSound() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((note, index) => {
    playTone(note, index * 0.13, 0.5, "triangle", 0.18);
  });
  playTone(1567.98, 0.68, 0.8, "sine", 0.12);
}

export function playClickSound() {
  playTone(740, 0, 0.08, "triangle", 0.08);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

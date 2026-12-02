// Mossbell Garden — tiny WebAudio sounds, made from oscillators, no
// audio files. Each action answers at once with its own little sound.
// Silent when the browser has no audio yet (before the first click).

let audioContext = null;

function context() {
  if (audioContext !== null) return audioContext;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioContext = new AC();
  } catch {
    return null;
  }
  return audioContext;
}

export function unlockSound() {
  const ac = context();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

function blip(freqStart, freqEnd, durationMs, type, volume) {
  const ac = context();
  if (ac === null) return;
  try {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + durationMs / 1000);
    gain.gain.setValueAtTime(volume || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000);
  } catch {
    // Sound is garnish; a failed blip never breaks the game.
  }
}

export function playPlantSound() {
  blip(320, 520, 90, 'triangle', 0.14);
}

export function playWaterSound() {
  blip(700, 240, 180, 'sine', 0.1);
  setTimeout(() => blip(520, 180, 160, 'sine', 0.08), 60);
}

export function playHarvestSound() {
  blip(660, 660, 70, 'triangle', 0.12);
  setTimeout(() => blip(880, 880, 90, 'triangle', 0.12), 70);
}

export function playCoinSound() {
  blip(990, 1320, 120, 'sine', 0.1);
}

export function playErrorSound() {
  blip(180, 120, 140, 'square', 0.06);
}

export function playEndDaySound() {
  blip(392, 392, 100, 'triangle', 0.1);
  setTimeout(() => blip(523, 523, 140, 'triangle', 0.1), 100);
}

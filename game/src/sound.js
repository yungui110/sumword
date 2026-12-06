// Tiny WebAudio blips for SUMWORD: a click on a tile, a little arpeggio on
// a won round. No audio files, no network; every call is guarded, so a
// browser without audio just plays silently.
let context = null;

function audio() {
  if (typeof window === 'undefined') return null;
  try {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

function tone(freq, startIn, dur = 0.09) {
  const ctx = audio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.05, ctx.currentTime + startIn);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startIn + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + startIn);
    osc.stop(ctx.currentTime + startIn + dur);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

/** Short click when a tile is picked. */
export function playClick() {
  tone(660, 0, 0.06);
}

/** Two-note lift when a round is won. */
export function playWin() {
  tone(880, 0, 0.1);
  tone(1318, 0.09, 0.14);
}

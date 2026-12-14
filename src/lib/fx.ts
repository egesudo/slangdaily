/**
 * Tactile and audible feedback for key moments. Haptics use navigator.vibrate (Android browsers;
 * iOS Safari ignores it). Sounds are tiny WebAudio-synthesised tones, no files. Both are no-ops
 * when unsupported or turned off in Settings.
 */
export type FxKind = "learned" | "correct" | "wrong" | "levelup" | "badge";

const prefs = { haptics: true, sound: false };

export function setFxPrefs(p: Partial<typeof prefs>) {
  Object.assign(prefs, p);
}

const VIBRATE: Record<FxKind, number | number[]> = {
  learned: 12,
  correct: 18,
  wrong: [30, 50, 30],
  levelup: [20, 60, 20, 60, 40],
  badge: [25, 50, 40],
};

/** [frequency Hz, start s, duration s] notes. */
const NOTES: Record<FxKind, [number, number, number][]> = {
  learned: [[880, 0, 0.08]],
  correct: [
    [660, 0, 0.08],
    [990, 0.08, 0.12],
  ],
  wrong: [[196, 0, 0.18]],
  levelup: [
    [523, 0, 0.1],
    [659, 0.1, 0.1],
    [784, 0.2, 0.1],
    [1047, 0.3, 0.22],
  ],
  badge: [
    [784, 0, 0.1],
    [1175, 0.1, 0.2],
  ],
};

let ctx: AudioContext | null = null;

function tone(kind: FxKind) {
  const AC = typeof window === "undefined" ? undefined : (window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
  if (!AC) return;
  ctx ??= new AC();
  const now = ctx.currentTime;
  for (const [f, start, dur] of NOTES[kind]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === "wrong" ? "triangle" : "sine";
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(0.18, now + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.02);
  }
}

export function fx(kind: FxKind) {
  try {
    if (prefs.haptics && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(VIBRATE[kind]);
    }
    if (prefs.sound) tone(kind);
  } catch {
    // Feedback is a nicety; never let it break an action.
  }
}

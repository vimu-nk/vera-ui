import type { VerdictTone } from "./verdict";

let audio: AudioContext | undefined;

/** A short tone and a tap on the hand: one rising note for yes, two low ones for a problem. */
export function signal(tone: VerdictTone): void {
  navigator.vibrate?.(tone === "good" ? 40 : [60, 50, 60]);
  if (typeof AudioContext === "undefined") return;
  audio ??= new AudioContext();
  audio.resume().catch(() => {});
  const notes =
    tone === "good"
      ? [[880, 1320, 0, 0.09]]
      : [
          [330, 330, 0, 0.09],
          [262, 262, 0.13, 0.12],
        ];
  for (const [from = 0, to = 0, wait = 0, length = 0] of notes) {
    const start = audio.currentTime + wait;
    const voice = audio.createOscillator();
    const level = audio.createGain();
    voice.type = "triangle";
    voice.frequency.setValueAtTime(from, start);
    voice.frequency.exponentialRampToValueAtTime(to, start + length);
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(0.18, start + 0.012);
    level.gain.exponentialRampToValueAtTime(0.0001, start + length);
    voice.connect(level).connect(audio.destination);
    voice.start(start);
    voice.stop(start + length + 0.02);
  }
}

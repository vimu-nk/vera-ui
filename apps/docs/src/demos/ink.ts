import type { SignatureValue, Stroke } from "@vera-ui/signature";

/** The line of a hand that writes loops: a tall first letter, then smaller ones that lean. */
function loops(turns: number): [number, number, number][] {
  const steps = 26 * turns;
  let ms = 0;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const high = (i < 30 ? 44 - i * 0.9 : 17) * (1 - t * 0.45) * (1 + 0.35 * Math.sin(t * 11));
    const up = high * (1 - Math.cos(angle));
    ms += 5 + Math.round(9 * Math.abs(Math.cos(angle)));
    return [
      Math.round((48 + t * 210 + 15 * Math.sin(angle) + up * 0.42) * 10) / 10,
      Math.round((124 - up) * 10) / 10,
      ms,
    ];
  });
}

/** A made-up signature: loops along the line, and a stroke below. Every number gives another one. */
export function inkOf(seed = 1): SignatureValue {
  const main = loops(5 + seed);
  const from = (main.at(-1)?.[2] ?? 0) + 160;
  const dash: Stroke = Array.from({ length: 22 }, (_, i) => [
    300 - i * 10,
    Math.round((134 + Math.sin(i / 7) * 8) * 10) / 10,
    from + i * 9,
  ]);
  return { kind: "drawn", strokes: [main, dash], width: 480, height: 176 };
}

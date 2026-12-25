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

/** A made-up signature: loops along the line, and a stroke below. */
export function madeUp(seed = 1): SignatureValue {
  const main = loops(5 + seed);
  const from = (main.at(-1)?.[2] ?? 0) + 160;
  const dash: Stroke = Array.from({ length: 22 }, (_, i) => [
    300 - i * 10,
    Math.round((134 + Math.sin(i / 7) * 8) * 10) / 10,
    from + i * 9,
  ]);
  return { kind: "drawn", strokes: [main, dash], width: 480, height: 176 };
}

/** Draws on the pad the way a mouse does, for the tests. */
export function drawOn(pad: Element, points: readonly (readonly [number, number])[]): void {
  const { left, top } = pad.getBoundingClientRect();
  const send = (type: string, [x, y]: readonly [number, number]) =>
    pad.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        pointerType: "mouse",
        button: 0,
        buttons: 1,
        clientX: left + x,
        clientY: top + y,
      }),
    );
  const [first, ...rest] = points;
  if (!first) return;
  send("pointerdown", first);
  for (const point of rest) send("pointermove", point);
  send("pointerup", points.at(-1) ?? first);
}

export const scribble = loops(6).map(([x, y]) => [x, y] as const);

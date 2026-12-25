/** One turning digit. `at` has no end: 9 rolls on to 10, which shows as 0. */
export interface Wheel {
  at: number;
  speed: number;
  to: number;
  /** Waits this many seconds before it starts, so the units lead and the rest follow. */
  wait: number;
  draw: (at: number) => void;
}

// Settles without swinging past: a total that bounces is hard to read.
const STIFFNESS = 170;
const DAMPING = 26;
const STEP = 1 / 240;

/** Every wheel on the page shares one clock, so a wall of live numbers stays light. */
const turning = new Set<Wheel>();
let frame = 0;
let last = 0;

function tick(now: number) {
  // A tab that was hidden carries on from where it stopped.
  let left = Math.min((now - last) / 1000, 1 / 15);
  last = now;
  while (left > 0) {
    const dt = Math.min(left, STEP);
    left -= dt;
    for (const wheel of turning) {
      if (wheel.wait > 0) {
        wheel.wait -= dt;
        continue;
      }
      wheel.speed += (STIFFNESS * (wheel.to - wheel.at) - DAMPING * wheel.speed) * dt;
      wheel.at += wheel.speed * dt;
    }
  }
  for (const wheel of turning) {
    if (Math.abs(wheel.to - wheel.at) < 0.002 && Math.abs(wheel.speed) < 0.02) {
      turning.delete(wheel);
      rest(wheel);
    } else wheel.draw(wheel.at);
  }
  frame = turning.size ? requestAnimationFrame(tick) : 0;
}

/** Puts a wheel on its digit at once. */
export function rest(wheel: Wheel): void {
  turning.delete(wheel);
  wheel.at = ((wheel.to % 10) + 10) % 10;
  wheel.to = wheel.at;
  wheel.speed = 0;
  wheel.wait = 0;
  wheel.draw(wheel.at);
}

/** Turns a wheel to a digit, forwards when the number grew. Can be called while it still turns. */
export function turn(wheel: Wheel, digit: number, up: boolean, wait: number): void {
  const on = ((wheel.to % 10) + 10) % 10;
  if (on === digit) return;
  wheel.to += up ? (digit - on + 10) % 10 : -((on - digit + 10) % 10);
  if (!turning.has(wheel)) {
    wheel.wait = wait;
    turning.add(wheel);
  }
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

export function stop(wheel: Wheel): void {
  turning.delete(wheel);
}

/**
 * Turns a spring (stiffness, damping, mass 1) into a CSS `linear()` easing and a duration,
 * so CSS transitions can have the same physical feel as Motion's springs.
 */
export function springEasing(stiffness: number, damping: number): { easing: string; ms: number } {
  const omega = Math.sqrt(stiffness);
  const zeta = damping / (2 * omega);
  // Time for the spring to settle within 0.5% of its target.
  const seconds = Math.min(1.2, 5.3 / (zeta * omega));
  const steps = 32;
  const points: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (seconds * i) / steps;
    let x: number;
    if (zeta < 1) {
      const omegaD = omega * Math.sqrt(1 - zeta * zeta);
      x =
        1 -
        Math.exp(-zeta * omega * t) *
          (Math.cos(omegaD * t) + ((zeta * omega) / omegaD) * Math.sin(omegaD * t));
    } else {
      x = 1 - Math.exp(-omega * t) * (1 + omega * t);
    }
    points.push(i === steps ? "1" : x.toFixed(3));
  }
  return { easing: `linear(${points.join(", ")})`, ms: Math.round(seconds * 1000) };
}

/** spring.bouncy from the motion tokens (stiffness 400, damping 22): for physical moments. */
export const bouncy = springEasing(400, 22);

/**
 * True when motion should stay still: the person's system setting, or
 * `data-motion="reduced"` set by the app on the page or on any part around the element.
 */
export function prefersReducedMotion(element?: Element | null): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  return Boolean((element ?? document.documentElement).closest('[data-motion="reduced"]'));
}

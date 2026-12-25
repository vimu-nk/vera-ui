import type { ReactElement } from "react";

/**
 * A container vessel from above, in a box of its own size: upright with the bow at the end unless
 * `bow` says otherwise. The lines are rows of containers across the deck.
 */
export function Hull({
  x,
  y,
  beam,
  length,
  bow = "end",
  className = "fill-shipping-vessel stroke-shipping-hull-line",
  stacks = "stroke-shipping-hull-line",
}: {
  x: number;
  y: number;
  beam: number;
  length: number;
  bow?: "start" | "end";
  className?: string;
  stacks?: string;
}): ReactElement {
  const nose = Math.min(length * 0.3, beam * 1.3);
  const round = Math.min(3, beam / 4);
  const path = `M0 ${round}Q0 0 ${round} 0H${beam - round}Q${beam} 0 ${beam} ${round}V${length - nose}Q${beam} ${length - nose * 0.35} ${beam / 2} ${length}Q0 ${length - nose * 0.35} 0 ${length - nose}Z`;
  const every = Math.max(5, length / 16);
  const lines: number[] = [];
  for (let at = every; at < length - nose; at += every) lines.push(at);
  return (
    <g
      transform={`translate(${x} ${y})${bow === "start" ? ` translate(0 ${length}) scale(1 -1)` : ""}`}
    >
      <path d={path} className={className} strokeWidth={1} />
      {beam > 8 && (
        <path
          d={lines.map((at) => `M2.5 ${at.toFixed(1)}H${beam - 2.5}`).join("")}
          className={stacks}
          strokeWidth={1}
          opacity={0.55}
        />
      )}
    </g>
  );
}

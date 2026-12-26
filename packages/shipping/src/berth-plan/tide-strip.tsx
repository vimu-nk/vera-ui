import { type Clock, readDate, type TimeScale, useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { shippingWords } from "../words";
import { type Tide, tideAt, tideWindows } from "./berths";

export const TIDE = 40;
const FOOT = 4;

/** The water over the shallowest part of the way in, and when it is deep enough for a vessel. */
export function TideStrip({
  tide,
  scale,
  clock,
  need,
  underKeel,
}: {
  tide: Tide;
  scale: TimeScale;
  clock: Clock;
  /** How deep the vessel in the hand lies. */
  need?: number;
  underKeel: number;
}): ReactElement {
  const heights = tide.levels.map((each) => each.height);
  const low = Math.min(...heights);
  const high = Math.max(...heights);
  const y = (height: number) =>
    TIDE - FOOT - ((height - low) / Math.max(0.1, high - low)) * (TIDE - FOOT - 14);
  const points: string[] = [];
  let first: number | null = null;
  const common = useWords("shipping", shippingWords);
  let last = 0;
  for (let x = 0; x <= scale.width; x += 6) {
    const height = tideAt(tide, scale.at(Math.min(x, scale.width - 0.01)));
    if (height === null) continue;
    first ??= x;
    last = x;
    points.push(`${x} ${y(height).toFixed(1)}`);
  }
  const line = points.length > 1 ? `M${points.join("L")}` : "";
  const windows = need === undefined ? [] : tideWindows(tide, need, underKeel);
  const highs = tide.levels.filter((each, i) => {
    const before = tide.levels[i - 1]?.height ?? Number.NEGATIVE_INFINITY;
    const after = tide.levels[i + 1]?.height ?? Number.NEGATIVE_INFINITY;
    return each.height > before && each.height >= after;
  });
  const room = highs.length > 1 ? scale.width / highs.length : scale.width;
  return (
    <div
      aria-hidden
      className="relative overflow-hidden"
      style={{ width: scale.width, height: TIDE }}
    >
      <svg width={scale.width} height={TIDE} className="absolute inset-0" aria-hidden="true">
        {line && (
          <path d={`${line}L${last} ${TIDE}L${first} ${TIDE}Z`} className="fill-shipping-water" />
        )}
        {line && (
          <path d={line} fill="none" strokeWidth={1.5} className="stroke-shipping-water-line" />
        )}
      </svg>
      {windows
        .filter((each) => scale.shows(each.from, each.to))
        .map((each) => (
          <span
            key={each.from}
            className="absolute bottom-0 h-1 rounded-full bg-shipping-passable"
            style={{
              left: scale.x(each.from) + 1,
              width: Math.max(2, scale.x(each.to) - scale.x(each.from) - 2),
            }}
          />
        ))}
      {highs.map((each) => {
        const at = readDate(each.at).getTime();
        const x = scale.x(at);
        if (!scale.shows(at, at + 1) || room < 60 || x < 26 || x > scale.width - 26) return null;
        return (
          <span
            key={at}
            className="absolute top-0 -translate-x-1/2 whitespace-nowrap type-label-01 text-schedule-text tabular-nums"
            style={{ left: x }}
          >
            {room > 130 && `${clock.time(at)}, `}
            {common.meters(each.height.toFixed(1))}
          </span>
        );
      })}
    </div>
  );
}

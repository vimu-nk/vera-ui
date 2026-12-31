import { cn, useWidth, useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { shortPort } from "../lib/cargo";
import { roughly } from "../lib/write";
import { shippingWords } from "../words";

const HOUR = 3_600_000;
const TALL = 176;
const TOP = 18;
const FOOT = 26;
const LEFT = 62;

/** The chosen line. The others are gray, so nobody has to match colors. */
const CHOSEN = "var(--vera-color-chart-line-03)";

export interface RecoveryLine {
  id: string;
  /** Written at the end of the line. */
  name: string;
  /** Milliseconds late at each port, `null` where she does not call. */
  late: readonly (number | null)[];
}

/** Hours late at every port ahead, a line for each option. The dates below have all of it in words. */
export function RecoveryChart({
  ports,
  lines,
  chosen,
  onTimeWithin,
}: {
  ports: readonly { code: string; name?: string }[];
  lines: readonly RecoveryLine[];
  chosen: string | null;
  onTimeWithin: number;
}): ReactElement {
  const common = useWords("shipping", shippingWords);
  const [box, width] = useWidth<HTMLDivElement>();
  const most = Math.max(
    HOUR * 12,
    ...lines.flatMap((line) => line.late.map((each) => Math.abs(each ?? 0))),
  );
  const step = [6, 12, 24, 48, 72, 168].find((each) => most / (each * HOUR) <= 4) ?? 336;
  const lines_ = Math.ceil(most / (step * HOUR));
  const high = lines_ * step * HOUR;
  const low = Math.min(0, ...lines.flatMap((line) => line.late.map((each) => each ?? 0)));
  const y = (late: number) => TOP + ((high - late) / (high - low)) * (TALL - TOP - FOOT);
  // Names stand at the end of the lines, where there is room for them.
  const named = width >= 640;
  const right = named ? 184 : 40;
  const x = (i: number) =>
    LEFT + 24 + (i / Math.max(1, ports.length - 1)) * Math.max(0, width - LEFT - 24 - right);
  // The chosen line goes on top of the others.
  const order = [...lines].sort((a, b) => Number(a.id === chosen) - Number(b.id === chosen));
  const shown = lines.find((line) => line.id === chosen);
  // The grid ends before the names, so that no line runs through a word.
  const edge = named ? width - right : width;
  const calm = onTimeWithin * HOUR;
  // The chosen one first. A name that would lie on another one is left out.
  const names: { line: RecoveryLine; top: number }[] = [];
  for (const line of named ? [...order].reverse() : []) {
    const last = line.late.at(-1);
    if (last === null || last === undefined) continue;
    const top = y(last);
    if (names.every((each) => Math.abs(each.top - top) >= 16)) names.push({ line, top });
  }
  return (
    <div
      ref={box}
      aria-hidden
      className="relative type-label-01 tabular-nums"
      style={{ height: TALL }}
    >
      {width > 0 && (
        <>
          <svg aria-hidden="true" width={width} height={TALL} className="absolute inset-0">
            <rect
              x={LEFT}
              width={edge - LEFT}
              y={y(calm)}
              height={Math.max(0, y(Math.max(low, -calm)) - y(calm))}
              className="fill-shipping-water"
            />
            {Array.from({ length: lines_ + 1 }, (_, i) => i * step * HOUR).map((late) => (
              <line
                key={late}
                x1={LEFT}
                x2={edge}
                y1={y(late)}
                y2={y(late)}
                className={late === 0 ? "stroke-plot-axis" : "stroke-plot-grid"}
              />
            ))}
            {order.map((line) => {
              const lit = line.id === chosen;
              const points = line.late.flatMap((late, i) => (late === null ? [] : [{ i, late }]));
              return (
                <g
                  key={line.id}
                  style={{ stroke: lit ? CHOSEN : "var(--vera-color-chart-other)" }}
                  className="transition-[stroke] duration-fast-02 reduced-motion:transition-none"
                >
                  {points.slice(1).map((to, k) => {
                    const from = points[k] as (typeof points)[number];
                    return (
                      <line
                        key={to.i}
                        x1={x(from.i)}
                        y1={y(from.late)}
                        x2={x(to.i)}
                        y2={y(to.late)}
                        strokeWidth={lit ? 3 : 1.5}
                        strokeLinecap="round"
                        // She passes a port on the way.
                        strokeDasharray={to.i - from.i > 1 ? "2 6" : undefined}
                      />
                    );
                  })}
                  {lit &&
                    points.map(({ i, late }) => (
                      <circle key={i} cx={x(i)} cy={y(late)} r={4.5} style={{ fill: CHOSEN }} />
                    ))}
                </g>
              );
            })}
          </svg>
          {Array.from({ length: lines_ + 1 }, (_, i) => i * step).map((hours) => (
            <span
              key={hours}
              className="absolute -translate-y-1/2 whitespace-nowrap text-end text-plot-tick"
              style={{ top: y(hours * HOUR), left: 0, width: LEFT - 8 }}
            >
              {hours === 0 ? common.onTime : roughly(hours * HOUR, common)}
            </span>
          ))}
          {names.map(({ line, top }) => (
            <span
              key={line.id}
              className={cn(
                "absolute -translate-y-1/2 truncate",
                line.id === chosen ? "font-semibold text-schedule-title" : "text-schedule-text",
              )}
              style={{ top, left: width - right + 12, maxWidth: right - 12 }}
            >
              {line.name}
            </span>
          ))}
          {ports.map((port, i) => (
            <span
              key={port.code}
              className="absolute bottom-1 -translate-x-1/2 whitespace-nowrap text-schedule-title"
              style={{ left: x(i) }}
            >
              {width / ports.length > 90 ? (port.name ?? port.code) : shortPort(port.code)}
            </span>
          ))}
          {shown?.late.map((late, i) =>
            late === null || Math.abs(late) <= calm ? null : (
              <span
                key={ports[i]?.code}
                className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-[2px] bg-schedule-background px-0.5 font-semibold text-schedule-title"
                style={{ left: x(i), top: y(late) - 7 }}
              >
                {roughly(late, common)}
              </span>
            ),
          )}
        </>
      )}
    </div>
  );
}

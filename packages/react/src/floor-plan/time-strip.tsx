import { type ReactElement, useMemo } from "react";
import { cn } from "../lib/cn";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import type { Clock } from "../schedule/clock";
import type { Span } from "../schedule/items";
import { RULER, TimeRuler } from "../schedule/ruler";
import { MINUTE, makeScale } from "../schedule/time-scale";
import { floorPlanWords } from "./words";

const STRIP = 28;

/**
 * The day as a ruler that people slide along: the flag is the time they look at, and the bars
 * under it say how much is taken at each moment, so a quiet time is easy to find.
 */
export function TimeStrip({
  day,
  hours,
  step,
  time,
  onTime,
  fullness,
  clock,
  today,
  now,
  says,
}: {
  day: string;
  hours: readonly [number, number];
  /** Minutes between two stops of the flag. */
  step: number;
  time: Span;
  onTime: (from: number) => void;
  /** How much is taken from one moment to another, from 0 to 1. */
  fullness: (span: Span) => number;
  clock: Clock;
  today: string;
  now: number;
  /** For screen readers: "9 of 14 free". */
  says: string;
}): ReactElement {
  const words = useWords("floorPlan", floorPlanWords);
  const [frame, width] = useWidth<HTMLDivElement>();
  const [from, to] = hours;
  const scale = useMemo(
    () =>
      makeScale({
        from: day,
        days: 1,
        hours: [from, to],
        width: Math.max(1, width),
        timeZone: clock.timeZone,
      }),
    [day, from, to, width, clock.timeZone],
  );
  const cells = useMemo(() => {
    const size = Math.max(step, 30) * MINUTE;
    const list: Span[] = [];
    for (let at = scale.from; at < scale.to; at += size)
      list.push({ from: at, to: Math.min(scale.to, at + size) });
    return list;
  }, [scale, step]);
  const left = scale.x(time.from);
  const right = scale.x(time.to);
  const last = scale.to - (time.to - time.from);
  return (
    <div
      ref={frame}
      className="relative overflow-hidden rounded-schedule border border-schedule-border bg-schedule-background has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-focus"
      style={{ height: RULER + STRIP + 2 }}
    >
      {width > 0 && (
        <>
          <TimeRuler
            scale={scale}
            clock={clock}
            today={today}
            now={now}
            flag={{
              x: Math.max(44, Math.min(width - 46, (left + right) / 2)),
              words: clock.times(time.from, time.to),
            }}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 border-schedule-line-strong border-t"
            style={{ height: STRIP }}
          >
            {cells.map((cell) => {
              const share = fullness(cell);
              const x = scale.x(cell.from);
              return (
                <span
                  key={cell.from}
                  className={cn(
                    "absolute bottom-0 origin-bottom transition-[scale] duration-moderate-01 reduced-motion:transition-none",
                    cell.from < time.to && cell.to > time.from
                      ? "bg-schedule-marker"
                      : "bg-floor-taken",
                  )}
                  style={{
                    left: x + 1,
                    width: Math.max(1, scale.x(cell.to) - x - 1),
                    height: STRIP - 4,
                    scale: `1 ${share}`,
                  }}
                />
              );
            })}
            {now >= scale.from && now < scale.to && (
              <span
                className="absolute inset-y-0 w-px bg-schedule-now"
                style={{ left: scale.x(now) }}
              />
            )}
          </div>
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 border-schedule-slot-border border-x transition-[left,width] duration-fast-01 reduced-motion:transition-none"
            style={{ left, width: Math.max(2, right - left), height: STRIP }}
          />
        </>
      )}
      <input
        type="range"
        aria-label={words.time}
        aria-valuetext={`${clock.times(time.from, time.to)}, ${says}`}
        min={0}
        max={Math.max(0, Math.round((last - scale.from) / MINUTE))}
        step={step}
        value={Math.round((time.from - scale.from) / MINUTE)}
        onChange={(event) => onTime(scale.from + Number(event.target.value) * MINUTE)}
        // The thumb has no width, so the pointer and the flag agree. It ends where the last start is.
        className="absolute inset-y-0 left-0 m-0 h-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:h-16 [&::-moz-range-thumb]:w-px [&::-webkit-slider-thumb]:h-16 [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
        style={{ width: Math.max(1, scale.x(last)) }}
      />
    </div>
  );
}

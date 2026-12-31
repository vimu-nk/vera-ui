import {
  addDays,
  type Clock,
  clockWords,
  cn,
  daysBetween,
  hint,
  makeScale,
  RulerLines,
  TimeRuler,
  toDay,
  useWords,
} from "@vera-ui/react/kit";
import { type ReactElement, useLayoutEffect, useMemo, useRef } from "react";
import { momentOf } from "../lib/calls";
import { shortPort } from "../lib/cargo";
import { VesselMark } from "../lib/track";
import { shippingWords, vesselScheduleWords } from "../words";
import { sayCall } from "./call-details";
import type { ReadSailing } from "./sailings";
import { callKey, type ScheduleViewProps } from "./schedule-table";

const NAMES = 168;
/** The narrowest a day gets, so a stay of a day still has room for its port. */
const DAY = 30;
const BAR = 24;

/** Every vessel on one clock: a block for each stay in port, and her way between them. */
export function ScheduleTime({
  label,
  rows,
  now,
  clock,
  clockOf,
  opened,
  onOpen,
  name,
  room,
}: Omit<ScheduleViewProps, "stops"> & { clock: Clock; room: number }): ReactElement {
  const words = useWords("vesselSchedule", vesselScheduleWords);
  const common = useWords("shipping", shippingWords);
  const times = useWords("clock", clockWords);
  const box = useRef<HTMLDivElement>(null);
  const zone = clock.timeZone;
  const ends = rows.flatMap((row) =>
    row.calls.flatMap((each) => [
      each.arrive,
      each.depart,
      momentOf(each.call.arrive.planned),
      momentOf(each.call.depart.planned),
    ]),
  );
  const first = addDays(toDay(Math.min(...ends, now), zone), -1);
  const days = daysBetween(first, toDay(Math.max(...ends, now), zone)) + 2;
  const scale = useMemo(
    () =>
      makeScale({
        from: first,
        days,
        width: Math.max(room - NAMES - 2, days * DAY, 1),
        timeZone: zone,
      }),
    [first, days, room, zone],
  );
  const start = useRef(now);
  useLayoutEffect(() => {
    if (box.current) box.current.scrollLeft = scale.x(start.current) - (room - NAMES) / 3;
  }, [scale, room]);

  return (
    <div
      ref={box}
      className="isolate overflow-x-auto overscroll-x-contain rounded-schedule border border-schedule-border bg-schedule-background"
    >
      <div className="flex" style={{ width: NAMES + scale.width }}>
        <div
          className="sticky left-0 z-20 flex shrink-0 items-end border-schedule-line-strong border-e border-b bg-schedule-background px-3 pb-1.5 type-label-01 font-medium text-schedule-text"
          style={{ width: NAMES }}
        >
          {words.vessel}
        </div>
        <div className="border-schedule-line-strong border-b">
          <TimeRuler scale={scale} clock={clock} today={toDay(now, zone)} now={now} inset={NAMES} />
        </div>
      </div>
      <ul aria-label={label} className="m-0 list-none p-0" style={{ width: NAMES + scale.width }}>
        {rows.map((row, r) => (
          <li key={row.sailing.id} className={cn("flex", r > 0 && "border-schedule-line border-t")}>
            <div
              className="sticky left-0 z-20 shrink-0 border-schedule-line-strong border-e bg-schedule-background px-3 py-2.5"
              style={{ width: NAMES }}
            >
              {name(row)}
            </div>
            <div className="relative min-h-16" style={{ width: scale.width }}>
              <RulerLines scale={scale} />
              <Sea row={row} now={now} x={scale.x} />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 z-[2] w-px bg-schedule-now"
                style={{ left: scale.x(now) }}
              />
              <ul className="m-0 list-none p-0">
                {row.calls.map((read, index) => {
                  const placed = { read, index, column: 0 };
                  const { call, state } = read;
                  const key = callKey(row, placed);
                  const gone = Boolean(row.sailing.canceled) || state === "skipped";
                  const plan = [
                    momentOf(call.arrive.planned),
                    momentOf(call.depart.planned),
                  ] as const;
                  const from = gone ? plan[0] : read.arrive;
                  const to = gone ? plan[1] : read.depart;
                  const x = scale.x(from);
                  const width = Math.max(34, scale.x(to) - x);
                  const away = !gone && !read.onTime;
                  const port = clockOf(call.timeZone);
                  return (
                    <li
                      key={key}
                      className="absolute top-1/2 z-[1] hover:z-[3] focus-within:z-[3]"
                      style={{ left: x, width, height: BAR, marginTop: -BAR / 2 }}
                    >
                      {away && (
                        <span
                          aria-hidden
                          className="pointer-events-none absolute -inset-y-1 -z-10 rounded-event border border-event-trace"
                          style={{
                            left: scale.x(plan[0]) - x,
                            width: Math.max(34, scale.x(plan[1]) - scale.x(plan[0])),
                          }}
                        />
                      )}
                      <button
                        type="button"
                        data-call={key}
                        aria-haspopup="dialog"
                        onClick={() => onOpen(row, placed)}
                        className={cn(
                          "flex size-full cursor-pointer items-center justify-center overflow-hidden rounded-event border px-1 type-label-01 font-medium outline-none transition-shadow duration-fast-02 hover:shadow-raised focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-1",
                          gone
                            ? "border-event-trace border-dashed bg-schedule-background text-schedule-text line-through"
                            : state === "done" || state === "here"
                              ? "border-event-blue-solid bg-event-blue-solid text-event-blue-solid-text"
                              : "border-event-blue-border bg-event-blue-background text-event-blue-text",
                          opened === key && "ring-2 ring-event-ring",
                        )}
                        {...hint(
                          [
                            call.name ?? call.code,
                            gone
                              ? row.sailing.canceled
                                ? common.canceled
                                : common.skipped
                              : times.to(port.short(read.arrive), port.short(read.depart)),
                            !gone && read.words,
                          ]
                            .filter(Boolean)
                            .join("\n"),
                        )}
                      >
                        <span className="sr-only">{sayCall(row, placed, port, words)}</span>
                        <span aria-hidden>{shortPort(call.code)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Her way between the ports: solid once sailed, thin ahead, with her on it at this moment. */
function Sea({
  row,
  now,
  x,
}: {
  row: ReadSailing;
  now: number;
  x: (at: number) => number;
}): ReactElement | null {
  if (row.sailing.canceled) return null;
  const real = row.calls.filter((each) => each.state !== "skipped");
  return (
    <span aria-hidden className="pointer-events-none">
      {real.slice(1).map((to, i) => {
        const from = (real[i] as (typeof real)[number]).depart;
        const left = x(from);
        const sailed = real[i]?.state === "done" ? Math.min(Math.max(now, from), to.arrive) : from;
        const at = to.state === "next" && real[i]?.state === "done";
        return (
          <span
            key={to.id}
            className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-meter-track"
            style={{ left, width: Math.max(0, x(to.arrive) - left) }}
          >
            <span
              className="absolute inset-y-0 left-0 bg-chart-categorical-01"
              style={{
                width:
                  (to.state === "done" || to.state === "here" ? x(to.arrive) : x(sailed)) - left,
              }}
            />
            {at && (
              <VesselMark
                className="stroke-schedule-background"
                style={{ left: x(sailed) - left, zIndex: 3 }}
              />
            )}
          </span>
        );
      })}
    </span>
  );
}

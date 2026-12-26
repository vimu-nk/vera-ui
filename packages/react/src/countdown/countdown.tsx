import { CheckCircle, Clock, WarningCircle, WarningOctagon } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { type DateValue, formatExact, isDayOnly, readDate, toInstant } from "../lib/time";
import { useWords, withNode } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { RollingNumber } from "../rolling-number/rolling-number";
import { countdownWords } from "./words";

export interface CountdownStage {
  /** What must be done by then, in Title Case: "First Reply". */
  label: string;
  /** When it has to be done. */
  by: DateValue;
  /** Whether it is done already. */
  done?: boolean;
}

export interface CountdownProps {
  /** What runs out, in Title Case: "Time to Resolve". */
  label: string;
  /** When it ends. A plain day ends when that day ends, in the app's time zone. */
  due: DateValue;
  /** When it started. Adds the chips that show how much of the time is gone. */
  from?: DateValue;
  /** Steps on the way, marked under the chips. */
  stages?: readonly CountdownStage[];
  /** From here on it is running short: a share of the time from `from`, 0.25 for the last quarter. @default 0.25 */
  warnFrom?: number;
  /** Or a number of hours before the end, for a countdown without `from`. @default 24 */
  warnHours?: number;
  /** It was finished, so the clock stops at this moment. */
  doneAt?: DateValue;
  /** Stops the clock while someone else has to act: "Waiting for the Customer". */
  paused?: ReactNode;
  /** The moment the pause began. The clock shows what was left then. */
  pausedAt?: DateValue;
  /** Called once, when the time runs out while the page is open. */
  onDue?: () => void;
  /** @default "md" */
  size?: "sm" | "md";
  className?: string;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const CHIPS = 24;

const VALUE = { sm: "type-heading-02", md: "type-metric-02" };

type Unit = "day" | "hour" | "minute" | "second";

/** The two or three units that matter now: days and hours, hours and minutes, or minutes and seconds. */
function unitsOf(ms: number): [value: number, unit: Unit, spoken: `${Unit}s`][] {
  const days = Math.floor(ms / DAY);
  const hours = Math.floor((ms % DAY) / HOUR);
  const minutes = Math.floor((ms % HOUR) / MINUTE);
  const seconds = Math.floor((ms % MINUTE) / 1000);
  if (days > 0)
    return [
      [days, "day", "days"],
      [hours, "hour", "hours"],
    ];
  if (hours > 0)
    return [
      [hours, "hour", "hours"],
      [minutes, "minute", "minutes"],
    ];
  return [
    [minutes, "minute", "minutes"],
    [seconds, "second", "seconds"],
  ];
}

const speak = (ms: number, words: typeof countdownWords) =>
  unitsOf(ms)
    .map(([value, , name]) => words[name](value))
    .reduce(words.and);

/**
 * How long is left, and what happens after: past the end it counts up, so people see how late it
 * is instead of a stuck zero. The exact end is always written under it.
 */
export function Countdown({
  label,
  due,
  from,
  stages = [],
  warnFrom = 0.25,
  warnHours = 24,
  doneAt,
  paused,
  pausedAt,
  onDue,
  size = "md",
  className,
}: CountdownProps): ReactElement {
  const words = useWords("countdown", countdownWords);
  const { locale, timeZone } = useFormat();
  const moment = (value: DateValue, end = true) => {
    if (!isDayOnly(value)) return readDate(value).getTime();
    const day = new Date(value);
    if (end) day.setUTCDate(day.getUTCDate() + 1);
    return toInstant(day.toISOString().slice(0, 10), "00:00", timeZone).getTime();
  };
  const [clock, setClock] = useState(() => Date.now());
  const still = doneAt ?? (paused ? pausedAt : undefined);
  const now = still === undefined ? clock : moment(still, false);
  const end = moment(due);
  const start = from === undefined ? null : moment(from, false);
  const left = end - now;
  const done = doneAt !== undefined;
  const late = left < 0;
  const short =
    !late && (start === null ? left <= warnHours * HOUR : left <= (end - start) * warnFrom);
  const state = done
    ? late
      ? "done-late"
      : "done"
    : paused
      ? "paused"
      : late
        ? "late"
        : short
          ? "short"
          : "on-time";

  // Every second only when seconds show; otherwise as each minute turns.
  const quick = Math.abs(left) < HOUR + MINUTE;
  useEffect(() => {
    if (still !== undefined) return;
    let timer: ReturnType<typeof setTimeout>;
    const beat = quick ? 1000 : MINUTE;
    const tick = () => {
      // Lands just after the shown number is due to turn, so it never drifts.
      const until = (((end - Date.now()) % beat) + beat) % beat;
      timer = setTimeout(() => {
        setClock(Date.now());
        tick();
      }, until + 5);
    };
    tick();
    const wake = () => document.visibilityState === "visible" && setClock(Date.now());
    document.addEventListener("visibilitychange", wake);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [end, quick, still]);

  // Screen readers hear the two changes that matter, never the ticking.
  const before = useRef(state);
  const told = useRef(onDue);
  told.current = onDue;
  useEffect(() => {
    if (before.current === state) return;
    if (state === "late") {
      announce(words.timeIsUp(label), "assertive");
      told.current?.();
    } else if (state === "short") announce(words.runningShort(label));
    before.current = state;
  }, [state, label, words]);

  const gone =
    start === null ? null : Math.max(0, Math.min(1, (now - start) / Math.max(1, end - start)));
  const spent =
    gone === null ? 0 : gone === 1 ? CHIPS : Math.min(CHIPS - 1, Math.floor(gone * CHIPS));
  const color =
    state === "late" || state === "done-late"
      ? "text-countdown-text-danger"
      : state === "short"
        ? "text-countdown-text-warning"
        : "text-countdown-value";
  const chip =
    state === "late" || state === "done-late"
      ? "bg-countdown-chip-danger"
      : state === "short"
        ? "bg-countdown-chip-warning"
        : "bg-countdown-chip";
  const sentence =
    state === "late" || state === "done"
      ? words[state]
      : state === "done-late"
        ? words.doneLate
        : words.left;
  const [lead, tail] = sentence("|").split("|");
  const units = unitsOf(Math.abs(left));
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)} data-state={state}>
      <span className="type-label-01 text-countdown-label">{label}</span>
      {/* A timer is silent by default: it can be read at any time, but it never interrupts. */}
      <div role="timer" className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", color)}>
        <span className="sr-only">{sentence(speak(Math.abs(left), words))}</span>
        <span aria-hidden className="flex flex-wrap items-baseline gap-x-2">
          {state !== "on-time" && state !== "paused" && (
            <Icon
              icon={
                state === "done" ? CheckCircle : state === "short" ? WarningCircle : WarningOctagon
              }
              weight="fill"
              size={size === "md" ? 20 : 16}
              className={cn("self-center", state === "done" && "text-support-success-icon")}
            />
          )}
          {lead && <span className="type-body-compact-01 font-medium">{lead}</span>}
          {units.map(([value, unit]) => (
            <span key={unit} className={cn("inline-flex items-baseline gap-0.5", VALUE[size])}>
              <RollingNumber value={value} />
              <span className="type-body-compact-01 text-countdown-unit">{words[unit]}</span>
            </span>
          ))}
          {tail && <span className="type-body-compact-01 text-countdown-unit">{tail}</span>}
        </span>
      </div>
      {gone !== null && (
        <div className="flex max-w-sm flex-col gap-1">
          <div aria-hidden className="flex h-3 gap-[3px]">
            {Array.from({ length: CHIPS }, (_, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of chips
                key={i}
                className={cn(
                  "flex-1 rounded-countdown transition-colors duration-moderate-02 reduced-motion:transition-none",
                  // What is left is colored; what is gone is gray. Late fills them all.
                  i < spent && !late ? "bg-countdown-chip-spent" : chip,
                  i === spent && !late && !still && "animate-pulse reduced-motion:animate-none",
                )}
              />
            ))}
          </div>
          {stages.length > 0 && start !== null && (
            <ol className="m-0 flex list-none flex-col gap-0.5 p-0">
              {stages.map((stage) => {
                const by = moment(stage.by);
                const missed = !stage.done && by < now;
                return (
                  <li
                    key={stage.label}
                    className={cn(
                      "flex items-center gap-1.5 type-helper-01 text-countdown-note",
                      missed && "text-countdown-text-danger",
                    )}
                  >
                    <Icon
                      icon={stage.done ? CheckCircle : missed ? WarningOctagon : Clock}
                      size={14}
                      weight={stage.done || missed ? "fill" : "regular"}
                      className={cn(stage.done && "text-support-success-icon")}
                    />
                    <span className="font-medium whitespace-nowrap">{stage.label}</span>
                    <span className="tabular-nums">
                      {stage.done
                        ? words.stageDone
                        : missed
                          ? words.stageMissed(brief(now - by, words))
                          : words.stageIn(brief(by - now, words))}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
      <span className="type-helper-01 text-countdown-note tabular-nums">
        {paused ? <>{withNode(words.paused, paused)} </> : null}
        {(done ? words.wasDue : words.due)(formatExact(due, locale, timeZone))}
      </span>
    </div>
  );
}

const brief = (ms: number, words: typeof countdownWords) =>
  unitsOf(ms)
    .filter(([value], i) => i === 0 || value > 0)
    .map(([value, unit]) => `${value} ${words[unit]}`)
    .join(" ");

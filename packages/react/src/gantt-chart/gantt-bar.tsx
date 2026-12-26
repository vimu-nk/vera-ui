import { Lock } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  memo,
  type PointerEvent,
  type ReactElement,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { prefersReducedMotion } from "../lib/motion";
import { smooth } from "../lib/overlay";
import { daysBetween } from "../lib/time";
import { useWords } from "../lib/use-words";
import type { Clock } from "../schedule/clock";
import { eventColors } from "../schedule/event-colors";
import { addDays, type TimeScale } from "../schedule/time-scale";
import { addWorkdays, countWorkdays, type DaysOff, type GanttTask, type PlanRow } from "./plan";
import { ganttChartWords } from "./words";

export interface GanttBarActions<Task extends GanttTask> {
  down: (event: PointerEvent, row: PlanRow<Task>, how: "move" | "start" | "end") => void;
  key: (event: KeyboardEvent, row: PlanRow<Task>) => void;
  click: (row: PlanRow<Task>) => void;
  focus: (row: PlanRow<Task>) => void;
  blur: () => void;
}

interface GanttBarProps<Task extends GanttTask> {
  row: PlanRow<Task>;
  /** Where it is now, also while something else pushes it. */
  start: string;
  end: string;
  /** The title of its phase. */
  phase?: string;
  /** Set on phases. */
  folded?: boolean;
  y: number;
  height: number;
  half: number;
  scale: TimeScale;
  clock: Clock;
  off: DaysOff;
  /** The critical path is shown. */
  chain: boolean;
  held: boolean;
  blocked: boolean;
  selected: boolean;
  tabStop: boolean;
  movable: boolean;
  helpId: string;
  still: RefObject<string | null>;
  onOver: (id: string | null) => void;
  on: GanttBarActions<Task>;
}

const MARK = 14;

function Bar<Task extends GanttTask>({
  row,
  start,
  end,
  phase,
  folded,
  y,
  height,
  half,
  scale,
  clock,
  off,
  chain,
  held,
  blocked,
  selected,
  tabStop,
  movable,
  helpId,
  still,
  onOver,
  on,
}: GanttBarProps<Task>): ReactElement {
  const words = useWords("ganttChart", ganttChartWords);
  const { task, progress, spare, early } = row;
  const one = scale.days[0]?.width ?? 1;
  const at = (day: string) => scale.x(Date.parse(day));
  const point = Boolean(task.milestone);
  const isPhase = folded !== undefined;
  const placeOf = (first: string, last: string) => {
    const left = at(first);
    return point
      ? { x: left + one / 2 - MARK / 2, width: MARK }
      : { x: left, width: Math.max(5, at(addDays(last, 1)) - left - 1) };
  };
  const { x, width } = placeOf(start, end);
  const el = useRef<HTMLLIElement>(null);
  const was = useRef({ x, y });
  // It glides when something pushes it, and back when saving fails. In the hand it follows at once.
  useLayoutEffect(() => {
    const before = was.current;
    was.current = { x, y };
    if (before.x === x && before.y === y) return;
    if (still.current === task.id || prefersReducedMotion(el.current)) return;
    el.current?.animate?.(
      [{ translate: `${before.x}px ${before.y}px` }, { translate: `${x}px ${y}px` }],
      {
        duration: held ? 90 : smooth.ms,
        easing: held ? "ease-out" : smooth.easing,
      },
    );
  }, [x, y, task.id, still, held]);

  const planned =
    task.planned && (task.planned.end !== end || task.planned.start !== start)
      ? task.planned
      : undefined;
  const trace = held ? { start: row.start, end: row.end } : planned;
  const traceAt = trace && placeOf(trace.start, trace.end);
  const late = task.planned && !held ? daysBetween(task.planned.end, end) : 0;
  const faded = chain && !row.chain;
  const colors = eventColors[task.color ?? "blue"];
  const days = countWorkdays(start, end, off);
  const slack =
    chain && !isPhase && spare > 0 && progress < 100
      ? at(addDays(addWorkdays(end, spare, off), 1)) - at(addDays(end, 1))
      : 0;
  const says = [
    task.title,
    phase,
    start === end ? clock.longDay(start) : clock.words.to(clock.longDay(start), clock.longDay(end)),
    point ? words.milestone : `${words.work(days)}, ${words.isDone(progress)}`,
    task.owner?.name,
    late > 0 ? words.isLate(late) : "",
    early.length > 0 ? words.isEarly(early.map((each) => each.title)) : "",
    chain && row.chain ? words.critical : "",
    task.locked ? clock.words.locked : "",
    isPhase ? (folded ? words.foldedPhase : words.phase) : "",
  ]
    .filter(Boolean)
    .join(", ");
  const top = height / 2 - half;

  return (
    <li
      ref={el}
      className={cn(
        "absolute top-0 left-0",
        held ? "z-[4]" : "z-[1] hover:z-[2] focus-within:z-[3]",
      )}
      style={{ translate: `${x}px ${y}px`, width, height }}
    >
      {traceAt &&
        (point ? (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute -z-10 rotate-45 rounded-[2px] border border-event-trace",
              held && "border-dashed",
            )}
            style={{ left: traceAt.x - x, top: height / 2 - MARK / 2, width: MARK, height: MARK }}
          />
        ) : (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute -z-10 rounded-event border border-event-trace",
              held && "border-dashed",
            )}
            style={{
              left: traceAt.x - x,
              width: traceAt.width,
              top: top - 2,
              height: half * 2 + 4,
            }}
          />
        ))}
      <button
        type="button"
        data-task={task.id}
        tabIndex={tabStop ? 0 : -1}
        aria-describedby={helpId}
        aria-haspopup="dialog"
        aria-expanded={isPhase ? !folded : undefined}
        onPointerDown={(event) => on.down(event, row, "move")}
        onKeyDown={(event) => on.key(event, row)}
        // Space picks it up, so letting go of it must not press the button.
        onKeyUp={(event) => event.key === " " && event.preventDefault()}
        onClick={() => on.click(row)}
        onFocus={() => {
          on.focus(row);
          onOver(task.id);
        }}
        onBlur={() => {
          on.blur();
          onOver(null);
        }}
        onPointerEnter={() => onOver(task.id)}
        onPointerLeave={() => onOver(null)}
        className={cn(
          "group/bar absolute inset-x-0 block touch-manipulation select-none bg-transparent p-0 outline-none",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
          point && "rotate-45 rounded-[2px]",
          !point && !isPhase && "rounded-event",
          movable ? "cursor-grab" : "cursor-pointer",
        )}
        style={
          point
            ? { top: height / 2 - MARK / 2, height: MARK }
            : isPhase
              ? { top: top - 5, height: half * 2 + 10 }
              : { top, height: half * 2 }
        }
        {...(selected || held
          ? {}
          : hint(
              [
                task.title,
                start === end
                  ? clock.longDay(start)
                  : clock.words.to(clock.shortDay(start), clock.shortDay(end)),
                point ? "" : words.isDone(progress),
              ]
                .filter(Boolean)
                .join("\n"),
            ))}
      >
        <span className="sr-only">{says}</span>
        {point ? (
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-[2px] border-2 border-gantt-milestone transition-[opacity,background-color] duration-fast-02",
              progress >= 100 ? "bg-gantt-milestone" : "bg-schedule-background",
              faded && "opacity-40",
              selected && "ring-2 ring-event-ring",
            )}
          />
        ) : isPhase ? (
          <span
            aria-hidden
            className={cn(
              "absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 transition-opacity duration-fast-02",
              faded && "opacity-40",
              selected &&
                "rounded-full ring-2 ring-event-ring ring-offset-2 ring-offset-schedule-background",
            )}
          >
            <span className="absolute inset-0 bg-gantt-phase-track" />
            <span
              className="absolute inset-y-0 left-0 bg-gantt-phase"
              style={{ width: `${progress}%` }}
            />
            {/* The notches of the ruler, where the phase starts and ends. */}
            <span className="absolute -top-0 left-0 h-3 w-0.5 bg-gantt-phase" />
            <span className="absolute -top-0 right-0 h-3 w-0.5 bg-gantt-phase" />
          </span>
        ) : (
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 flex items-center overflow-hidden rounded-event border transition-[box-shadow,opacity] duration-fast-02",
              colors.light,
              held ? "shadow-dragged ring-2 ring-event-ring" : "group-hover/bar:shadow-raised",
              held && blocked && "opacity-60 ring-schedule-clash",
              faded && "opacity-45",
              chain && row.chain && !held && "border-gantt-chain ring-1 ring-gantt-chain",
              early.length > 0 && !held && "border-schedule-clash ring-1 ring-schedule-clash",
              selected && "ring-2 ring-event-ring",
            )}
          >
            {/* What is done. */}
            <span
              className={cn("absolute -inset-y-px -left-px border-e", colors.solid)}
              style={{
                width: `calc(${progress}% + ${progress > 0 ? 1 : 0}px)`,
                borderWidth: progress === 0 ? 0 : undefined,
              }}
            />
            {task.locked && width > 30 ? (
              <Icon icon={Lock} size="sm" className="relative ms-1.5" />
            ) : (
              task.icon &&
              width > 30 &&
              progress === 0 && <Icon icon={task.icon} size="sm" className="relative ms-1.5" />
            )}
          </span>
        )}
        {movable && !point && !isPhase && width > 28 && (
          <>
            <Edge side="start" onDown={(event) => on.down(event, row, "start")} />
            <Edge side="end" onDown={(event) => on.down(event, row, "end")} />
          </>
        )}
      </button>
      {(slack > 6 || late > 0 || point) && !held && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 flex animate-enter items-center gap-1.5 whitespace-nowrap ps-1.5 type-label-01 text-schedule-text tabular-nums reduced-motion:animate-none",
          )}
          style={{ left: point ? MARK + 4 : width }}
        >
          {slack > 6 && !point ? (
            <span
              className="flex h-2.5 items-center border-gantt-spare border-e"
              style={{ width: slack - 6, marginInlineStart: -6 }}
            >
              <span className="h-px w-full bg-gantt-spare" />
            </span>
          ) : point ? (
            <span className={cn(faded && "opacity-60")}>{clock.shortDay(start)}</span>
          ) : null}
          {slack > 6 ? null : late > 0 ? (
            <span className="bg-schedule-background px-0.5">{words.lateShort(late)}</span>
          ) : null}
        </span>
      )}
    </li>
  );
}

/** A plan with hundreds of tasks stays quick, because only the bars that change are drawn. */
export const GanttBar = memo(Bar) as typeof Bar;

/** The end of a bar, which people drag to make it longer or shorter. */
function Edge({
  side,
  onDown,
}: {
  side: "start" | "end";
  onDown: (event: PointerEvent) => void;
}): ReactElement {
  return (
    <span
      aria-hidden
      onPointerDown={onDown}
      className={cn(
        "absolute inset-y-0 flex w-2 cursor-ew-resize items-center justify-center opacity-0 transition-opacity duration-fast-02 group-hover/bar:opacity-100",
        side === "start" ? "left-0" : "right-0",
      )}
    >
      <span className="h-3 w-0.5 rounded-full bg-schedule-title opacity-60" />
    </span>
  );
}

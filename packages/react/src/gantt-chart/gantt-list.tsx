import { CaretRight, Warning } from "@phosphor-icons/react";
import type { ReactElement, RefObject } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import type { Clock } from "../schedule/clock";
import { eventColors } from "../schedule/event-colors";
import type { GanttTask, PlanRow } from "./plan";
import { ganttChartWords } from "./words";

/** The plan on a phone: every task under its phase, with its days and how much is done. */
export function GanttList<Task extends GanttTask>({
  rows,
  folded,
  onFold,
  chain,
  clock,
  onOpen,
  body,
}: {
  rows: readonly PlanRow<Task>[];
  folded: ReadonlySet<string>;
  onFold: (id: string, shut: boolean) => void;
  chain: boolean;
  clock: Clock;
  onOpen: (id: string) => void;
  body: RefObject<HTMLDivElement | null>;
}): ReactElement {
  const words = useWords("ganttChart", ganttChartWords);
  const wide =
    "flex w-full cursor-pointer items-center gap-3 bg-transparent py-2.5 pe-3 text-start outline-none hover:bg-schedule-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus";
  return (
    <div ref={body}>
      <ul className="m-0 flex list-none flex-col divide-y divide-schedule-line overflow-hidden rounded-schedule border border-schedule-border bg-schedule-background p-0">
        {rows.map((row) => {
          const { task, start, end, progress, leaves, early } = row;
          const days =
            start === end
              ? clock.shortDay(start)
              : clock.words.to(clock.shortDay(start), clock.shortDay(end));
          const inset = { paddingInlineStart: 12 + row.level * 16 };
          if (leaves.length > 0) {
            const shut = folded.has(task.id);
            return (
              <li key={task.id} className="bg-schedule-group">
                <button
                  type="button"
                  data-task={task.id}
                  aria-expanded={!shut}
                  onClick={() => onFold(task.id, !shut)}
                  className={cn(wide, "py-2")}
                  style={inset}
                >
                  <Icon
                    icon={CaretRight}
                    size="sm"
                    className={cn(
                      "shrink-0 text-schedule-text transition-[rotate] duration-fast-02",
                      !shut && "rotate-90",
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate type-body-compact-01 font-semibold text-schedule-title">
                    {task.title}
                  </span>
                  <span className="type-label-01 text-schedule-text tabular-nums">{progress}%</span>
                </button>
              </li>
            );
          }
          const colors = eventColors[task.color ?? "blue"];
          return (
            <li key={task.id}>
              <button
                type="button"
                data-task={task.id}
                aria-haspopup="dialog"
                onClick={() => onOpen(task.id)}
                className={wide}
                style={inset}
              >
                {task.milestone ? (
                  <span
                    aria-hidden
                    className={cn(
                      "mx-px size-2.5 shrink-0 rotate-45 rounded-[2px] border-2 border-gantt-milestone",
                      progress >= 100 && "bg-gantt-milestone",
                    )}
                  />
                ) : (
                  // The same bar as on the ruler, standing up: solid from below is what is done.
                  <span
                    aria-hidden
                    className={cn(
                      "relative mx-[3px] h-8 w-1.5 shrink-0 overflow-hidden rounded-[2px]",
                      colors.light,
                      "border-0",
                    )}
                  >
                    <span
                      className={cn("absolute inset-x-0 bottom-0", colors.solid)}
                      style={{ height: `${progress}%` }}
                    />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate type-body-compact-01 font-medium text-schedule-title">
                    {task.title}
                  </span>
                  <span className="block truncate type-helper-01 text-schedule-text tabular-nums">
                    {[days, task.owner?.name, chain && row.chain ? words.onCriticalPath : ""]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  {early.length > 0 && (
                    <span className="flex items-center gap-1 type-helper-01 text-schedule-clash-text">
                      <Icon icon={Warning} size="sm" weight="fill" />
                      {words.startsBefore(early.slice(0, 1).map((each) => each.title))}
                    </span>
                  )}
                </span>
                {!task.milestone && (
                  <span className="type-label-01 text-schedule-text tabular-nums">{progress}%</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

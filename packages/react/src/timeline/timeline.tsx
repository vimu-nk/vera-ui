import { Check, Minus, Warning, X } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { plainSpaces, resolveLocale } from "../lib/locale";
import { toDay, useNow } from "../lib/time";
import { useWords } from "../lib/use-words";
import { timelineWords } from "./words";

export type TimelineStatus = "done" | "current" | "planned" | "late" | "failed" | "skipped";

export interface TimelineItem {
  id: string;
  /** What happened or will happen, in Title Case: "Contract Signed". */
  title: ReactNode;
  /** A sentence of detail. */
  description?: ReactNode;
  /** When it really happened. */
  date?: Date | number | null;
  /** When it should happen. Once past with no `date`, the step is late. */
  due?: Date | number | null;
  /** Worked out from the dates. Set it for `current`, `failed` and `skipped`. */
  status?: TimelineStatus;
  /** An icon in place of the plain mark, to tell kinds of event apart. */
  icon?: IconComponent;
  /** Anything else that belongs to it: files, a Change List, a button. */
  children?: ReactNode;
}

export interface TimelineProps {
  /** In the order they happen, oldest first. */
  items: readonly TimelineItem[];
  /** Names it for screen readers: "Order 2087 History". */
  label: string;
  /** Horizontal suits four to six steps, and turns vertical when there is no room. @default "vertical" */
  orientation?: "vertical" | "horizontal";
  /** Newest first suits a long history. Vertical only. @default "oldest-first" */
  order?: "oldest-first" | "newest-first";
  /** Whether hours and minutes matter. @default "time" */
  precision?: "time" | "day";
  /** Marks where today sits between what is done and what is planned. @default true */
  showNow?: boolean;
  locale?: string;
  timeZone?: string;
  /** For tests and previews: the time to measure from. */
  now?: number;
  className?: string;
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

function statusOf(item: TimelineItem, now: number): TimelineStatus {
  if (item.status) return item.status;
  if (item.date !== undefined && item.date !== null)
    return Number(item.date) <= now ? "done" : "planned";
  if (item.due !== undefined && item.due !== null && Number(item.due) < now) return "late";
  return "planned";
}

/** "2 days late", "3 hr early", or nothing when it was near enough. */
function gap(
  item: TimelineItem,
  status: TimelineStatus,
  now: number,
  precision: "time" | "day",
  locale: string,
  words: typeof timelineWords,
): { text: string; late: boolean } | null {
  if (item.due === undefined || item.due === null) return null;
  if (status !== "done" && status !== "late" && status !== "current") return null;
  const actual = status === "done" ? Number(item.date) : now;
  const ms = actual - Number(item.due);
  // Something still going on can be late, but never early.
  if (status === "current" && ms < 0) return null;
  const size = Math.abs(ms);
  const unit = size >= DAY ? "day" : precision === "time" && size >= HOUR ? "hour" : null;
  if (!unit) return null;
  const amount = new Intl.NumberFormat(locale, {
    style: "unit",
    unit,
    unitDisplay: unit === "day" ? "long" : "short",
    maximumFractionDigits: 0,
  }).format(Math.floor(size / (unit === "day" ? DAY : HOUR)));
  return { text: ms > 0 ? words.isLate(amount) : words.isEarly(amount), late: ms > 0 };
}

type Entry =
  | { kind: "item"; item: TimelineItem; status: TimelineStatus; reached: boolean }
  | { kind: "now"; reached: boolean };

/**
 * The milestones of one record, past and future. The line is solid for what has happened and
 * dashed for what is planned, with a mark for now in between, and late steps say how late.
 */
export function Timeline({
  items,
  label,
  orientation = "vertical",
  order = "oldest-first",
  precision = "time",
  showNow = true,
  locale,
  timeZone,
  now: fixedNow,
  className,
}: TimelineProps): ReactElement {
  const words = useWords("timeline", timelineWords);
  const ticking = useNow();
  const now = fixedNow ?? ticking;
  const settings = useFormat();
  const language = resolveLocale(locale ?? settings.locale);
  const zone = timeZone ?? settings.timeZone;
  const root = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || orientation !== "horizontal") return;
    // Each step needs room for its title.
    const measure = () => setNarrow(el.clientWidth < items.length * 120);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [orientation, items.length]);
  const across = orientation === "horizontal" && !narrow;

  const entries: Entry[] = items.map((item) => {
    const status = statusOf(item, now);
    return {
      kind: "item",
      item,
      status,
      reached:
        status === "done" || status === "current" || status === "failed" || status === "skipped",
    };
  });
  const hasCurrent = entries.some((entry) => entry.kind === "item" && entry.status === "current");
  const next = entries.findIndex((entry) => entry.kind === "item" && entry.status === "planned");
  if (showNow && !hasCurrent && next > 0) {
    entries.splice(next, 0, { kind: "now", reached: Boolean(entries[next - 1]?.reached) });
  }
  if (order === "newest-first" && !across) entries.reverse();

  const write = (date: Date | number) => {
    const year = toDay(date, zone).slice(0, 4) !== toDay(now, zone).slice(0, 4);
    return plainSpaces(
      new Intl.DateTimeFormat(language, {
        day: "numeric",
        month: "short",
        year: year ? "numeric" : undefined,
        ...(precision === "time" ? { hour: "numeric", minute: "2-digit" } : {}),
        timeZone: zone,
      }).format(date),
    );
  };

  return (
    <div ref={root} className={cn("@container w-full min-w-0", className)}>
      <ol aria-label={label} className={cn("flex", across ? "flex-row" : "flex-col")}>
        {entries.map((entry, index) => {
          const after = entries[index + 1];
          // The line to the next mark is solid only when both ends have been reached.
          const solid =
            order === "newest-first" && !across
              ? entry.reached
              : Boolean(after?.reached) && entry.reached;
          const line = after && (
            <span
              aria-hidden="true"
              className={cn(
                "absolute",
                across
                  ? "top-[11px] right-0 left-[26px] me-0.5 border-t-2"
                  : "start-[11px] top-[26px] bottom-0 mb-0.5 border-s-2",
                solid
                  ? "border-timeline-line border-solid"
                  : "border-timeline-line-planned border-dashed",
              )}
            />
          );
          if (entry.kind === "now") {
            return (
              <li
                key="now"
                className={cn(
                  "relative flex",
                  across ? "w-14 shrink-0 flex-col" : "gap-3 @lg:ps-36",
                )}
              >
                <span className={cn(across ? "" : "relative flex self-stretch")}>
                  <span aria-hidden="true" className="flex size-6 items-center justify-center">
                    <span
                      className={cn(
                        "rounded-full bg-timeline-node",
                        across ? "h-4 w-[3px]" : "h-[3px] w-4",
                      )}
                    />
                  </span>
                  {!across && line}
                </span>
                {across && line}
                <span
                  className={cn(
                    "type-label-01 font-semibold text-timeline-now",
                    across ? "mt-1.5" : "pt-1 pb-5 compact:pb-3.5",
                  )}
                >
                  {precision === "day" ? words.today : words.now}
                </span>
              </li>
            );
          }
          const { item, status } = entry;
          const when = item.date ?? item.due;
          const difference = gap(item, status, now, precision, language, words);
          const planned = status === "planned" || status === "late";
          const time = when !== undefined && when !== null && (
            <time dateTime={new Date(when).toISOString()}>
              {status === "late" ? words.due(write(when)) : write(when)}
            </time>
          );
          const late = difference && (
            <span
              className={cn(
                "whitespace-nowrap",
                difference.late && "font-medium text-timeline-late",
              )}
            >
              {difference.text}
            </span>
          );
          const text = (
            <>
              <span
                className={cn(
                  "block type-body-compact-01 font-medium",
                  status === "failed"
                    ? "text-timeline-failed"
                    : planned || status === "skipped"
                      ? "text-timeline-title-planned"
                      : "text-timeline-title",
                )}
              >
                {item.title}
                {status !== "done" && <span className="sr-only">, {words[status]}</span>}
              </span>
              {item.description && (
                <span className="mt-0.5 block type-body-compact-01 text-timeline-text">
                  {item.description}
                </span>
              )}
              {item.children && <div className="mt-2">{item.children}</div>}
            </>
          );
          return (
            <li
              key={item.id}
              data-status={status}
              aria-current={status === "current" ? "step" : undefined}
              className={cn("relative flex min-w-0", across ? "flex-1 flex-col" : "")}
            >
              {across ? (
                <>
                  <Node status={status} icon={item.icon} />
                  {line}
                  <div className="mt-1.5 min-w-0 pe-4">
                    {text}
                    <div className="mt-0.5 flex flex-wrap gap-x-2 type-helper-01 text-timeline-time tabular-nums">
                      {time}
                      {late}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Wide enough: the times line up in their own column, like a log. */}
                  <div className="hidden w-36 shrink-0 flex-col items-end pe-3 pt-1 text-end type-helper-01 text-timeline-time tabular-nums @lg:flex">
                    {time}
                    {late}
                  </div>
                  <span className="relative flex shrink-0 self-stretch">
                    <Node status={status} icon={item.icon} />
                    {line}
                  </span>
                  <div
                    className={cn("min-w-0 flex-1 ps-3 pt-0.75", after && "pb-5 compact:pb-3.5")}
                  >
                    {text}
                    <div className="mt-0.5 flex flex-wrap gap-x-2 type-helper-01 text-timeline-time tabular-nums @lg:hidden">
                      {time}
                      {late}
                    </div>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Filled for what happened, hollow for what is to come, and a sign when something is wrong. */
function Node({ status, icon }: { status: TimelineStatus; icon?: IconComponent }) {
  const reached = status === "done" || status === "current";
  const sign = { late: Warning, failed: X, skipped: Minus }[status as "late"];
  if (icon || sign) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full",
          status === "failed"
            ? "bg-timeline-node-failed text-icon-on-color dark:text-gray-975"
            : status === "late"
              ? "text-timeline-node-late"
              : status === "current"
                ? "animate-live bg-timeline-node text-icon-on-color reduced-motion:animate-none"
                : status === "done"
                  ? "bg-interactive-subtle text-icon-interactive"
                  : "border border-dashed border-timeline-line-planned text-timeline-node-planned",
        )}
      >
        <Icon
          icon={status === "failed" ? X : status === "late" ? Warning : (icon ?? sign ?? Check)}
          size={status === "late" ? 20 : 14}
          weight={status === "late" ? "fill" : "bold"}
        />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center">
      <span
        className={cn(
          "block rounded-full",
          status === "current"
            ? "size-3 animate-live bg-timeline-node text-timeline-node reduced-motion:animate-none"
            : reached
              ? "size-2.5 bg-timeline-node"
              : "size-2.5 border-2 border-timeline-node-planned",
        )}
      />
    </span>
  );
}

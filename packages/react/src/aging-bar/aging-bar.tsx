import type { ReactElement } from "react";
import { writers } from "../charts/words";
import { useFormat } from "../formatted-value/format-provider";
import type { FormatValueOptions } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { type DateValue, daysBetween, isDayOnly, readDate, toDay } from "../lib/time";
import { useWords } from "../lib/use-words";
import { agingBarWords } from "./words";

export interface AgeStep {
  /** In Title Case: "31 to 60 Days". */
  label: string;
  /** The amount, or the count when only things are counted. */
  value: number;
  /** How many things make up the amount. */
  count?: number;
}

export interface AgeStepsOptions<Item> {
  /** The day each one counts from: its due date, or the day it arrived. */
  date: (item: Item) => DateValue;
  /** What each one is worth. @default 1, so things are counted */
  value?: (item: Item) => number;
  /** The last day of each step but the last. @default [0, 30, 60, 90] */
  days?: readonly number[];
  /** Words for things that are not late yet. @default "Not Due" */
  notDue?: string;
  /** The day to count from, "2026-12-22". @default today, in `timeZone` */
  today?: string;
  timeZone?: string;
}

/**
 * Sorts things into steps by their age in whole days: Not Due, 1 to 30 Days, and so on. For
 * another language than English, give it your own words last.
 */
export function ageSteps<Item>(
  items: readonly Item[],
  {
    date,
    value = () => 1,
    days = [0, 30, 60, 90],
    notDue,
    today: given,
    timeZone,
  }: AgeStepsOptions<Item>,
  words: typeof agingBarWords = agingBarWords,
): (AgeStep & { count: number; items: Item[] })[] {
  const today = given ?? toDay(Date.now(), timeZone);
  const steps = [...days, Number.POSITIVE_INFINITY].map((last, i) => {
    const first = i === 0 ? null : (days[i - 1] as number) + 1;
    const label =
      last === Number.POSITIVE_INFINITY
        ? words.over(days.at(-1) ?? 0)
        : first === null
          ? last <= 0
            ? (notDue ?? words.notDue)
            : words.upTo(last)
          : words.fromTo(first, last);
    return { label, last, value: 0, count: 0, items: [] as Item[] };
  });
  for (const item of items) {
    const at = date(item);
    const age = daysBetween(isDayOnly(at) ? at : toDay(readDate(at), timeZone), today);
    const step = steps.find((each) => age <= each.last);
    if (!step) continue;
    step.value += value(item);
    step.count += 1;
    step.items.push(item);
  }
  return steps.map(({ last: _, ...step }) => step);
}

export interface AgingBarProps {
  /** What is aging, in Title Case: "Unpaid Invoices by Age". */
  label: string;
  /** The youngest first. Up to five. Use `ageSteps` to work them out from a list. */
  steps: readonly AgeStep[];
  format?: FormatValueOptions;
  /** Names what `count` counts: `["invoice", "invoices"]`. @default ["item", "items"] */
  unit?: readonly [one: string, many: string];
  /** Makes each step a button, to open the things in it. */
  onSelect?: (step: AgeStep, index: number) => void;
  /** The step that is chosen now. */
  selected?: number;
  hideLabel?: boolean;
  className?: string;
}

/** Five steps from fresh to old. Fewer steps skip the middle ones, so the last is always the deepest. */
const SHADES = [
  "bg-chart-age-01",
  "bg-chart-age-02",
  "bg-chart-age-03",
  "bg-chart-age-04",
  "bg-chart-age-05",
];
const shade = (index: number, count: number) =>
  SHADES[count <= 1 ? 0 : Math.round((index / (count - 1)) * (SHADES.length - 1))];

/**
 * How old a pile of things is: money owed, open tickets, stock on a shelf. The colors deepen
 * with age, and each step has its amount, its count and its share in words.
 */
export function AgingBar({
  label,
  steps,
  format = {},
  unit,
  onSelect,
  selected,
  hideLabel = false,
  className,
}: AgingBarProps): ReactElement {
  const words = useWords("agingBar", agingBarWords);
  const settings = useFormat();
  const { full, short, share } = writers(format, settings);
  const total = steps.reduce((sum, step) => sum + step.value, 0);
  const write = steps.some((step) => step.value >= 100_000) ? short : full;
  return (
    <figure className={cn("m-0 @container flex min-w-0 flex-col gap-3", className)}>
      <figcaption
        className={cn(
          "flex flex-wrap items-baseline justify-between gap-x-4",
          hideLabel && "sr-only",
        )}
      >
        <span className="type-heading-compact-01 text-aging-label">{label}</span>
        <span className="type-body-compact-01 font-semibold text-aging-value tabular-nums">
          {write(total)}
        </span>
      </figcaption>
      <div aria-hidden className="flex h-7 gap-[3px]">
        {total === 0 ? (
          <span className="flex-1 rounded-aging bg-chart-gridline" />
        ) : (
          steps.map(
            (step, i) =>
              step.value > 0 && (
                <span
                  key={step.label}
                  style={{ flexGrow: step.value / total }}
                  className={cn(
                    "min-w-1.5 basis-0 transition-[flex-grow,opacity] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
                    selected !== undefined && selected !== i && "opacity-40",
                  )}
                >
                  <span className={cn("block h-full rounded-aging", shade(i, steps.length))} />
                </span>
              ),
          )
        )}
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-x-3 gap-y-1 p-0 @md:auto-cols-fr @md:grid-flow-col @md:grid-cols-none">
        {steps.map((step, i) => {
          const inside = (
            <>
              <span className="flex min-w-0 items-center gap-1.5 type-label-01 text-aging-share">
                <span className={cn("size-2.5 shrink-0 rounded-aging", shade(i, steps.length))} />
                <span className="truncate" {...hint(step.label, { whenCut: true })}>
                  {step.label}
                </span>
              </span>
              <span className="type-body-01 font-semibold text-aging-value tabular-nums @max-md:ms-auto">
                {write(step.value)}
              </span>
              <span className="type-helper-01 text-aging-share tabular-nums whitespace-nowrap @max-md:min-w-28 @max-md:text-end">
                {total === 0 ? share(0) : share(step.value / total)}
                {step.count !== undefined &&
                  ` · ${step.count.toLocaleString(settings.locale)} ${(unit ?? words.unit)[step.count === 1 ? 0 : 1]}`}
              </span>
            </>
          );
          const row =
            "flex w-full min-w-0 items-center gap-x-3 @md:flex-col @md:items-start @md:gap-0.5";
          return (
            <li key={step.label} className="min-w-0">
              {onSelect ? (
                <button
                  type="button"
                  aria-pressed={selected === undefined ? undefined : selected === i}
                  onClick={() => onSelect(step, i)}
                  className={cn(
                    row,
                    "-mx-2 cursor-pointer rounded-aging px-2 py-1 text-start outline-none",
                    "transition-colors duration-fast-01 hover:bg-aging-background-hover focus-visible:outline-2 focus-visible:outline-focus",
                    selected === i && "bg-aging-background-hover",
                  )}
                >
                  {inside}
                </button>
              ) : (
                <div className={row}>{inside}</div>
              )}
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

import { CheckCircle, Warning, WarningOctagon } from "@phosphor-icons/react";
import { cn, formatExact, Icon, type IconComponent, RollingNumber, toDay } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  daysBetween,
  drawnModel,
  resolveLocale,
  useDrawn,
  useNow,
  useWidth,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { freeTimeClockWords } from "../words";
import { addDays, type FreeTimeTerms, freeTimeDays, freeTimeOn } from "./free-time";

export interface FreeTimeClockProps extends Omit<DrawnChartProps, "format">, FreeTimeTerms {
  /** What starts when the free days end, in Title Case. @default "Demurrage" */
  charge?: string;
  /** Three letters: "USD". Falls back to the FormatProvider's. */
  currency?: string;
  /** The day it was picked up or returned, which stops the clock. */
  stopped?: string;
  /** The plain day shown as today. @default today in the app's time zone */
  today?: string;
  /** From how many days left it is a warning. @default 2 */
  warnDays?: number;
  /** `sm` is one line and a bar, for lists and tables. @default "md" */
  size?: "sm" | "md";
}

const colorOf = (step: number) => `var(--vera-color-chart-age-0${Math.min(5, step + 2)})`;

/**
 * Days left before demurrage or detention starts, then what it costs. The steps are as wide as
 * their days and as high as their price, so it is plain when waiting gets expensive.
 */
export function FreeTimeClock({
  label,
  charge: givenCharge,
  currency,
  stopped,
  today: given,
  warnDays = 2,
  size = "md",
  className,
  start,
  freeDays,
  steps,
  skip,
  workingDays,
}: FreeTimeClockProps): ReactElement {
  const words = useWords("freeTimeClock", freeTimeClockWords);
  const charge = givenCharge ?? words.charge;
  const clock = useNow();
  const [box, measured] = useWidth<HTMLDivElement>();
  const terms: FreeTimeTerms = { start, freeDays, steps, skip, workingDays };
  const money = { type: "currency" as const, currency, decimals: 0 };

  // Everything is read once with the app's time zone, inside the model, so the words agree.
  const read = (zone: string | undefined) => {
    const now = stopped ?? given ?? toDay(clock, zone);
    return { now, ...freeTimeOn(terms, now) };
  };
  const textOf = (at: ReturnType<typeof read>) =>
    at.daysLeft > 0
      ? (stopped ? words.daysToSpare : words.daysLeft)(at.daysLeft)
      : at.daysLeft === 0
        ? stopped
          ? words.onLastFreeDay
          : words.lastFreeDay
        : null;

  const { model, scope, settings } = useDrawn((s) => {
    const at = read(s.timeZone);
    const { full } = writers(money, s);
    const locale = resolveLocale(s.locale);
    // What comes next, so nobody has to work it out from the steps.
    const later = freeTimeDays(terms, addDays(at.now, 60)).find(
      (each) => each.day > at.now && each.rate > at.rate,
    );
    return drawnModel(
      {
        label,
        xLabel: words.day,
        series: [
          { key: "rate", name: words.thatDay },
          { key: "cost", name: words.inAll },
        ],
        rows: freeTimeDays(terms, horizon(terms, at.now)).map((each) => ({
          id: each.day,
          label: formatExact(each.day, locale),
          values: { rate: each.rate, cost: each.cost },
          state: each.day > at.now ? ("forecast" as const) : undefined,
        })),
        format: money,
        takeaway: stopped
          ? `${words.stoppedOn(formatExact(stopped, locale))} ${at.cost > 0 ? words.costs(charge, full(at.cost)) : words.nothingToPay(charge)}`
          : `${
              at.daysLeft >= 0
                ? words.lastFreeDayIs(formatExact(at.lastFreeDay, locale))
                : words.soFar(charge, full(at.cost), full(at.rate))
            }${
              later
                ? ` ${(at.rate > 0 ? words.goesUp : words.startsCosting)(formatExact(later.day, locale), full(later.rate))}`
                : ""
            }`,
      },
      s,
    );
  });
  const at = read(settings.timeZone);
  const { full } = writers(money, settings);
  const locale = resolveLocale(settings.locale);
  const short = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const text = textOf(at);
  const state = at.daysLeft < 0 ? "bad" : at.daysLeft <= warnDays && !stopped ? "warn" : "good";
  const [icon, color] = (
    {
      good: [CheckCircle, "text-meter-text-success"],
      warn: [Warning, "text-meter-text-warning"],
      bad: [WarningOctagon, "text-meter-text-danger"],
    } satisfies Record<typeof state, [IconComponent, string]>
  )[state];

  if (size === "sm") {
    const used = Math.max(
      0,
      Math.min(
        1,
        (daysBetween(start, at.now) + 1) / Math.max(1, daysBetween(start, at.lastFreeDay) + 1),
      ),
    );
    return (
      <span className={cn("inline-flex min-w-28 flex-col gap-1", className)}>
        <span
          className={cn(
            "flex items-center gap-1 type-label-01 font-semibold whitespace-nowrap",
            color,
          )}
        >
          <Icon icon={icon} size={14} weight="fill" className="shrink-0" />
          {text ?? words.chargeOf(full(at.cost), charge)}
        </span>
        <span aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-meter-track">
          <span
            style={{ width: `${used * 100}%` }}
            className={cn(
              "block h-full",
              state === "bad"
                ? "bg-drawing-bad"
                : state === "warn"
                  ? "bg-meter-fill-warning"
                  : "bg-chart-categorical-01",
            )}
          />
        </span>
      </span>
    );
  }

  const days = freeTimeDays(terms, horizon(terms, at.now));
  const most = Math.max(1, ...days.map((each) => each.rate));
  const width = measured || 640;
  const cell = width / days.length;
  const HIGH = 76;
  const LOW = 14;
  // Days of one kind lie together as one solid step.
  const runs: { step: number; from: number; count: number; rate: number }[] = [];
  days.forEach((each, i) => {
    const last = runs.at(-1);
    if (last && last.step === each.step) last.count += 1;
    else runs.push({ step: each.step, from: i, count: 1, rate: each.rate });
  });
  const here = days.findIndex((each) => each.day === at.now);
  const every = [1, 2, 5, 7, 14].find((each) => each * cell > 46) ?? 28;

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      header={
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <span className={cn("flex items-center gap-2 type-metric-02", color)}>
            <Icon icon={icon} size={24} weight="fill" className="shrink-0" />
            {text ?? <RollingNumber {...money} value={at.cost} />}
          </span>
          <span className="type-body-compact-01 text-plot-note">
            {text === null
              ? stopped
                ? words.chargeInAll(charge)
                : words.chargeSoFar(charge, full(at.rate))
              : words.freeUntil(short.format(Date.parse(at.lastFreeDay)))}
          </span>
        </div>
      }
      marks={days.map((each, i) => ({
        id: each.day,
        title: words.numbered(short.format(Date.parse(each.day)), i + 1),
        rows:
          each.kind === "charged"
            ? [
                { key: "rate", name: words.thatDay, value: full(each.rate) },
                { key: "cost", name: words.inAll, value: full(each.cost) },
              ]
            : [
                {
                  key: "free",
                  name: words.cost,
                  value: each.kind === "skipped" ? words.notCounted : words.free,
                },
              ],
      }))}
    >
      {(active) => (
        <div ref={box} aria-hidden="true" className="flex flex-col">
          <div className="relative" style={{ height: HIGH + 24 }}>
            {runs.map((run) => {
              const free = run.step < 0;
              const paint = free ? "var(--vera-color-interactive)" : colorOf(run.step);
              const tall = free ? LOW : LOW + (run.rate / most) * (HIGH - LOW);
              const past = Math.max(0, Math.min(run.count, here + 1 - run.from));
              const wide = run.count * cell;
              const brief = free ? words.days(run.count) : full(run.rate);
              const whole = free ? words.daysFree(run.count) : words.aDay(full(run.rate));
              return (
                <span
                  key={run.from}
                  style={{ left: run.from * cell, width: wide - 2, height: tall }}
                  className="absolute bottom-0"
                >
                  <span
                    style={{
                      backgroundColor: `color-mix(in oklab, ${paint} 24%, var(--vera-plot-surface))`,
                      borderColor: paint,
                    }}
                    className="absolute inset-0 rounded-t-drawing border border-b-0"
                  />
                  {past > 0 && (
                    <span
                      style={{ width: past * cell - 2, backgroundColor: paint }}
                      className="absolute inset-y-0 left-0 rounded-t-drawing"
                    />
                  )}
                  <span className="absolute bottom-full left-0 pb-0.5 type-label-01 whitespace-nowrap text-plot-series-text tabular-nums">
                    {wide > whole.length * 6.8 ? whole : wide > brief.length * 6.8 ? brief : ""}
                  </span>
                </span>
              );
            })}
            {days.map((each, i) => (
              <span
                key={each.day}
                data-mark={each.day}
                style={{ left: i * cell, width: cell }}
                className={cn(
                  "absolute inset-y-0",
                  each.kind === "skipped" &&
                    "bg-[repeating-linear-gradient(135deg,var(--vera-plot-surface)_0_2px,transparent_2px_5px)] bg-[length:100%_14px] bg-bottom bg-no-repeat",
                  active === each.day && "shadow-[inset_0_0_0_1.5px_var(--vera-drawing-active)]",
                )}
              />
            ))}
          </div>
          {/* The ruler: a notch for each day, and today on a flag. */}
          <div className="relative h-8 border-t border-plot-axis font-condensed type-label-condensed-01 text-plot-tick tabular-nums">
            {days.map((each, i) => (
              <span key={each.day} style={{ left: i * cell }} className="absolute top-0">
                <span
                  className={cn(
                    "absolute top-0 left-0 w-px bg-plot-axis",
                    i % every === 0 ? "h-2" : "h-1",
                  )}
                />
                {i % every === 0 &&
                  Math.abs(i - here) * cell > 58 &&
                  (days.length - i) * cell > 30 && (
                    <span className="absolute top-2.5 left-0 whitespace-nowrap">
                      {short.format(Date.parse(each.day))}
                    </span>
                  )}
              </span>
            ))}
            {here >= 0 && (
              <span
                style={{ left: Math.max(24, Math.min(width - 26, (here + 0.5) * cell)) }}
                className="absolute top-2 -translate-x-1/2 rounded-[2px] bg-drawing-pin-background px-1.5 py-px font-semibold whitespace-nowrap text-drawing-pin-text"
              >
                {stopped ? words.stopped : words.today}
              </span>
            )}
          </div>
        </div>
      )}
    </Drawing>
  );
}

/** How far to draw: past every price step, and always some days beyond today. */
function horizon(terms: FreeTimeTerms, now: string): string {
  const { lastFreeDay } = freeTimeOn(terms, terms.start);
  const priced = terms.steps.reduce((sum, step) => sum + (step.days ?? 5), 0);
  const end = addDays(lastFreeDay, priced);
  const soon = addDays(now, 3);
  return daysBetween(end, soon) > 0 ? soon : end;
}

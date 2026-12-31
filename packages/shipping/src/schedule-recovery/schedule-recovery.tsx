import { SealCheck, Warning, X } from "@phosphor-icons/react";
import { announce, Button, Icon, LiveValue, Lozenge, useFormat } from "@vera-ui/react";
import { chartColor, colorAt } from "@vera-ui/react/chart-kit";
import {
  cn,
  type DateValue,
  hint,
  makeClock,
  PlaceProblem,
  resolveLocale,
  type Saving,
  scheduleWords,
  toDay,
  useWidth,
  useWords,
} from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useId, useMemo, useState } from "react";
import { lateness, momentOf } from "../lib/calls";
import type { Port } from "../lib/cargo";
import { CallChip } from "../lib/track";
import { listed, tonnes } from "../lib/write";
import { scheduleRecoveryWords, shippingWords } from "../words";
import { RecoveryChart } from "./recovery-chart";

/** A port ahead, as one option would serve it. */
export interface RecoveryCall {
  /** The code of the port. */
  port: string;
  /** When she would arrive. Leave it out when she skips the port. */
  arrive?: DateValue;
}

export interface RecoveryPort extends Port {
  timeZone?: string;
  /** When she should arrive. */
  planned: DateValue;
}

export interface RecoveryOption {
  id: string;
  /** In Title Case: "Sail Faster". */
  title: string;
  /** What would be done, in plain words: "19.5 kn to Savannah instead of 16". */
  actions?: readonly string[];
  /** When she would arrive at each port. */
  calls: readonly RecoveryCall[];
  /** Tonnes of fuel more than now. Below zero saves some. */
  fuel?: number;
  /** What it costs more than now, in `currency`. */
  cost?: number;
  /** Bookings that arrive late, by another vessel or not at all. */
  bookings?: number;
  /** Marks one option. A text says why: "Best for the reefers in New York". */
  recommended?: boolean | string;
  /** Why it can't be done: "No berth free in New York before January 4". */
  unavailable?: string;
}

export interface RecoveryFact {
  id: string;
  /** In Title Case: "Extra Carbon". */
  name: string;
  value: (option: RecoveryOption) => number | string | undefined;
  /** Writes a number: `(n) => \`${n} t\``. */
  write?: (value: number) => string;
  /** Which way is better, to mark the best one. */
  better?: "lower" | "higher";
}

export interface ScheduleRecoveryProps {
  /** Which voyage this is about: "Vera Horizon, 612W". */
  label: string;
  /** Beside the name: "14 h late from New York". */
  description?: ReactNode;
  /** The ports ahead of her, in order, with the plan. */
  ports: readonly RecoveryPort[];
  /** Two to five ways to go on. The first is usually to change nothing. */
  options: readonly RecoveryOption[];
  /** More to compare, after fuel, cost and bookings. */
  facts?: readonly RecoveryFact[];
  value?: string | null;
  /** @default the recommended one, else the first */
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Uses the option. When the promise fails, it says why and nothing is changed. */
  onChoose?: (option: RecoveryOption) => Saving;
  /** @default "Use This Option" */
  chooseLabel?: string;
  /** For costs: "USD". @default the app's */
  currency?: string;
  /** Hours that still count as on time, early or late. @default 2 */
  onTimeWithin?: number;
  /** From how many hours a delay is serious. @default 24 */
  lateFrom?: number;
  className?: string;
}

/**
 * Ways to catch up a late vessel, side by side: skip a port, sail faster, stay shorter. The lines
 * show how late she would be at every port, and the table what each way costs in fuel, money and
 * bookings. Your app works out the numbers, people make the choice.
 */
export function ScheduleRecovery({
  label,
  description,
  ports,
  options,
  facts: more = [],
  value,
  defaultValue,
  onValueChange,
  onChoose,
  chooseLabel,
  currency,
  onTimeWithin = 2,
  lateFrom = 24,
  className,
}: ScheduleRecoveryProps): ReactElement {
  const words = useWords("scheduleRecovery", scheduleRecoveryWords);
  const common = useWords("shipping", shippingWords);
  const schedule = useWords("schedule", scheduleWords);
  const settings = useFormat();
  const locale = resolveLocale(settings.locale);
  const money = currency ?? settings.currency;
  const [frame, width] = useWidth<HTMLElement>();
  const narrow = width > 0 && width < 260 + options.length * 150;
  const [own, setOwn] = useState(
    defaultValue ?? options.find((each) => each.recommended)?.id ?? options[0]?.id ?? null,
  );
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const group = useId();
  const picked = value === undefined ? own : value;
  const chosen = options.find((each) => each.id === picked) ?? null;
  const pick = (id: string) => {
    if (value === undefined) setOwn(id);
    setFailure(null);
    onValueChange?.(id);
  };

  const read = useMemo(
    () =>
      options.map((option, i) => {
        const calls = ports.map((port) => {
          const arrive = option.calls.find((each) => each.port === port.code)?.arrive;
          if (arrive === undefined) return null;
          const at = momentOf(arrive);
          const late = at - momentOf(port.planned);
          return { at, late, ...lateness(late, { onTimeWithin, lateFrom }, common) };
        });
        // From this port on, she keeps to the plan again.
        let back: number | null = null;
        for (let at = calls.length - 1; at >= 0; at -= 1) {
          const call = calls[at];
          if (call && call.tone !== "good") break;
          if (call) back = at;
        }
        return { option, calls, back, color: chartColor(colorAt(i)) };
      }),
    [options, ports, onTimeWithin, lateFrom, common],
  );
  type Row = (typeof read)[number];

  const facts = useMemo((): RecoveryFact[] => {
    const signed = (write: (size: number) => string) => (amount: number) =>
      amount === 0 ? words.noChange : `${amount > 0 ? "+" : "−"}${write(Math.abs(amount))}`;
    const cash = new Intl.NumberFormat(locale, {
      ...(money && { style: "currency" as const, currency: money }),
      maximumFractionDigits: 0,
    });
    const all: RecoveryFact[] = [
      {
        id: "fuel",
        name: words.fuel,
        value: (option) => option.fuel,
        write: signed((n) => tonnes(n, locale, 0, common)),
        better: "lower",
      },
      {
        id: "cost",
        name: words.cost,
        value: (option) => option.cost,
        write: signed((n) => cash.format(n)),
        better: "lower",
      },
      {
        id: "bookings",
        name: words.bookings,
        value: (option) => option.bookings,
        write: (n) => (n === 0 ? words.none : n.toLocaleString(locale)),
        better: "lower",
      },
    ];
    return [
      ...all.filter((fact) => options.some((each) => fact.value(each) !== undefined)),
      ...more,
    ];
  }, [options, more, locale, money, words, common]);
  const best = (fact: RecoveryFact): number | null => {
    const values = options.flatMap((each) => {
      const found = fact.value(each);
      return typeof found === "number" && !each.unavailable ? [found] : [];
    });
    if (!fact.better || new Set(values).size < 2) return null;
    return fact.better === "lower" ? Math.min(...values) : Math.max(...values);
  };
  const soonest = Math.min(
    ...read.map((each) => (each.option.unavailable ? 99 : (each.back ?? 99))),
  );
  const nameOf = (port: RecoveryPort | undefined) => port?.name ?? port?.code ?? "";
  const written = (port: RecoveryPort, at: number) => {
    const clock = makeClock(locale, port.timeZone ?? settings.timeZone);
    return `${clock.shortDay(toDay(at, clock.timeZone))}, ${clock.time(at)}`;
  };

  const factCell = (fact: RecoveryFact, option: RecoveryOption) => {
    const found = fact.value(option);
    const text =
      found === undefined
        ? words.notKnown
        : typeof found === "number"
          ? (fact.write?.(found) ?? found.toLocaleString(locale))
          : found;
    return (
      <Best is={found !== undefined && found === best(fact) && !option.unavailable}>{text}</Best>
    );
  };
  const backCell = (row: Row) => (
    <Best
      is={
        row.back !== null &&
        row.back === soonest &&
        !row.option.unavailable &&
        read.some((each) => each.back !== soonest)
      }
    >
      {row.back === null ? words.notOnThisVoyage : words.from(nameOf(ports[row.back]))}
    </Best>
  );
  const callCell = (row: Row, i: number) => {
    const call = row.calls[i];
    const port = ports[i] as RecoveryPort;
    if (!call) return <CallChip tone="skipped">{common.skipped}</CallChip>;
    return (
      <span className="flex flex-col items-start">
        <span>{written(port, call.at)}</span>
        <CallChip tone={call.tone}>{call.words}</CallChip>
      </span>
    );
  };
  const head = (row: Row) => {
    const { option } = row;
    return (
      <label
        className={cn(
          "flex items-start gap-2.5 type-body-compact-01",
          option.unavailable ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        <input
          type="radio"
          name={group}
          value={option.id}
          checked={option.id === picked}
          disabled={Boolean(option.unavailable)}
          onChange={() => pick(option.id)}
          aria-describedby={`${group}-${option.id}`}
          className="m-0 mt-[calc((1lh-1rem)/2)] size-4 shrink-0 cursor-[inherit] appearance-none rounded-full border border-choice-border bg-choice-background outline-none transition-[border-width,border-color] duration-fast-02 checked:border-[5px] checked:border-choice-background-checked checked:bg-choice-mark hover:border-choice-border-hover checked:hover:border-choice-background-checked focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 disabled:opacity-40 reduced-motion:transition-none"
        />
        <span className="flex min-w-0 flex-col gap-1">
          <span
            className={cn(
              "font-semibold",
              option.unavailable ? "text-schedule-text" : "text-schedule-title",
            )}
          >
            {option.title}
          </span>
          <span
            aria-hidden
            className="h-1 w-7 rounded-full"
            style={{ backgroundColor: row.color }}
          />
        </span>
      </label>
    );
  };
  const about = ({ option }: Row) => (
    <span
      id={`${group}-${option.id}`}
      className="flex flex-col items-start gap-1 type-label-01 text-schedule-text"
    >
      {option.actions?.map((each) => (
        <span key={each}>{each}</span>
      ))}
      {option.recommended && !option.unavailable && (
        <>
          <Lozenge tone="info" icon={SealCheck}>
            {words.recommended}
          </Lozenge>
          {typeof option.recommended === "string" && <span>{option.recommended}</span>}
        </>
      )}
      {option.unavailable && (
        <span className="flex gap-1 text-meter-text-warning">
          <Icon icon={Warning} size={14} weight="fill" className="h-lh shrink-0" />
          {option.unavailable}
        </span>
      )}
    </span>
  );

  const use = async () => {
    if (!chosen || !onChoose) return;
    setFailure(null);
    setSaving(true);
    try {
      await onChoose(chosen);
      announce(words.isUsed(chosen.title, label));
    } catch (error) {
      const reason = error instanceof Error && error.message ? error.message : schedule.notSaved;
      setFailure(reason);
      announce(words.notChangedBecause(reason), "assertive");
    } finally {
      setSaving(false);
    }
  };
  const now = read.find((each) => each.option.id === picked);
  const leftOut = listed(ports.filter((_, i) => now && !now.calls[i]).map(nameOf), common);
  const outcome =
    now &&
    (now.back === null ? words.staysLate(leftOut) : words.isBack(nameOf(ports[now.back]), leftOut));
  const cell = "border-schedule-line border-t px-3 py-2.5 align-top";
  const tint = (row: Row) => row.option.id === picked && "bg-schedule-background-hover";

  return (
    <section ref={frame} aria-label={label} className={cn("min-w-0", className)}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pb-3">
        <h3 className="m-0 type-heading-compact-02 text-schedule-title">{label}</h3>
        {description && <span className="type-helper-01 text-schedule-text">{description}</span>}
      </div>
      <div className="overflow-hidden rounded-schedule border border-schedule-border bg-schedule-background text-schedule-title tabular-nums">
        <div className="px-3 pt-3">
          <RecoveryChart
            ports={ports}
            lines={read.map(({ option, calls, color }) => ({
              id: option.id,
              color,
              late: calls.map((each) => each?.late ?? null),
            }))}
            chosen={picked}
            onTimeWithin={onTimeWithin}
          />
        </div>
        {narrow ? (
          <div role="radiogroup" aria-label={words.options}>
            {read.map((row) => {
              const open = row.option.id === picked;
              return (
                <div
                  key={row.option.id}
                  className={cn("border-schedule-line border-t p-3", tint(row))}
                >
                  {head(row)}
                  <div className="ps-6.5 pt-1.5">{about(row)}</div>
                  <dl
                    className={cn(
                      "m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 pt-2.5 ps-6.5 type-body-compact-01",
                      !open && "gap-y-1",
                    )}
                  >
                    <dt className="text-schedule-text">{words.backOnTime}</dt>
                    <dd className="m-0">{backCell(row)}</dd>
                    {open &&
                      ports.map((port, i) => (
                        <Fact key={port.code} name={nameOf(port)}>
                          {callCell(row, i)}
                        </Fact>
                      ))}
                    {facts.map((fact) => (
                      <Fact key={fact.id} name={fact.name}>
                        {factCell(fact, row.option)}
                      </Fact>
                    ))}
                  </dl>
                </div>
              );
            })}
          </div>
        ) : (
          <table className="mt-1 w-full table-fixed border-separate border-spacing-0 type-body-compact-01">
            <caption className="sr-only">{words.optionsFor(label)}</caption>
            <thead>
              <tr>
                <td className={cn(cell, "w-44 type-label-01 text-schedule-text")} />
                {read.map((row) => (
                  <th
                    key={row.option.id}
                    scope="col"
                    className={cn(cell, "pb-3 text-start font-normal", tint(row))}
                  >
                    {head(row)}
                    <span className="block ps-6.5 pt-2">{about(row)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className={cn(cell, "text-start font-normal text-schedule-text")}>
                  {words.backOnTime}
                </th>
                {read.map((row) => (
                  <td key={row.option.id} className={cn(cell, tint(row))}>
                    {backCell(row)}
                  </td>
                ))}
              </tr>
              {ports.map((port, i) => (
                <tr key={port.code}>
                  <th scope="row" className={cn(cell, "text-start font-normal text-schedule-text")}>
                    <span className="block text-schedule-title">{nameOf(port)}</span>
                    <span className="block type-label-01">
                      {common.plan(written(port, momentOf(port.planned)))}
                    </span>
                  </th>
                  {read.map((row) => (
                    <td key={row.option.id} className={cn(cell, tint(row))}>
                      {callCell(row, i)}
                    </td>
                  ))}
                </tr>
              ))}
              {facts.map((fact) => (
                <tr key={fact.id}>
                  <th scope="row" className={cn(cell, "text-start font-normal text-schedule-text")}>
                    {fact.name}
                  </th>
                  {read.map((row) => (
                    <td key={row.option.id} className={cn(cell, tint(row))}>
                      {factCell(fact, row.option)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {onChoose && chosen && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-schedule-line-strong border-t px-3 py-3">
            <span className="flex min-w-0 flex-col type-body-compact-01">
              <span className="font-semibold">
                <LiveValue value={chosen.title} />
              </span>
              <span className="text-schedule-text">
                <LiveValue value={outcome} />
              </span>
            </span>
            <span className="flex flex-wrap items-center gap-3">
              {failure && (
                <span className="flex animate-enter items-center gap-1 reduced-motion:animate-none">
                  <PlaceProblem words={[words.notChanged, failure]} blocked />
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    aria-label={schedule.dismiss}
                    onClick={() => setFailure(null)}
                    {...hint(schedule.dismiss)}
                  >
                    <Icon icon={X} />
                  </Button>
                </span>
              )}
              <Button loading={saving} disabled={Boolean(chosen.unavailable)} onClick={use}>
                {chooseLabel ?? words.choose}
              </Button>
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

function Fact({ name, children }: { name: string; children: ReactNode }): ReactElement {
  return (
    <>
      <dt className="text-schedule-text">{name}</dt>
      <dd className="m-0">{children}</dd>
    </>
  );
}

function Best({ is, children }: { is: boolean; children: string }): ReactElement {
  const words = useWords("scheduleRecovery", scheduleRecoveryWords);
  if (!is) return <span>{children}</span>;
  return (
    <span className="inline-flex items-start gap-1.5 font-semibold text-compare-best-text">
      {children}
      <Icon
        icon={SealCheck}
        size="sm"
        weight="fill"
        className="h-lh shrink-0 text-compare-best-icon"
      />
      <span className="sr-only">{words.best}</span>
    </span>
  );
}

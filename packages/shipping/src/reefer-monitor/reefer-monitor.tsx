import {
  CheckCircle,
  PlugsConnected,
  Question,
  Warning,
  WarningOctagon,
} from "@phosphor-icons/react";
import { cn, type DateValue, formatValue, Icon, type IconComponent } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  drawnModel,
  minus,
  readDate,
  resolveLocale,
  useDrawn,
  useNow,
  useWidth,
} from "@vera-ui/react/chart-kit";
import { useWords, writeCount } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { momentOf } from "../lib/calls";
import { SpotKey, useSpot } from "../lib/spot-key";
import { lasting } from "../lib/write";
import { reeferMonitorWords, shippingWords } from "../words";

export interface ReeferReading {
  /** "VERU 482910 6" */
  number: string;
  /** The temperature it is set to, in °C. */
  set: number;
  /** What it reads now, in °C. Null when it sends nothing. */
  actual: number | null;
  /** False when it has no power. @default true */
  power?: boolean;
  /** An alarm from the unit itself: "Compressor fault". */
  alarm?: string;
  /** Since when something is wrong. It then says for how long. */
  since?: DateValue;
  /** Earlier readings, oldest first, evenly spaced. */
  history?: readonly number[];
  /** "Bay 14, Row 08" or "Block R2" */
  place?: string;
  /** "Bananas" */
  cargo?: string;
  /** How far it may drift, when this cargo differs from the rest. */
  tolerance?: number;
}

export interface ReeferMonitorProps extends Omit<DrawnChartProps, "format"> {
  /** Every cooled container, in any order. */
  containers: readonly ReeferReading[];
  /** Degrees it may drift from its set temperature. @default 1 */
  tolerance?: number;
  /** From how many degrees it is an alarm. @default 3 */
  alarmFrom?: number;
  /** `sm` draws one small tile for each, so hundreds fit on one screen. @default "md" */
  size?: "sm" | "md";
  /** Puts the worst first. @default true */
  worstFirst?: boolean;
  /** The moment shown as now. @default the current time */
  now?: DateValue;
  onSelect?: (container: ReeferReading) => void;
}

type State = "alarm" | "off" | "silent" | "drifting" | "ok";
const STATES: Record<State, { icon: IconComponent; text: string; box: string; line: string }> = {
  alarm: {
    icon: WarningOctagon,
    text: "text-meter-text-danger",
    box: "bg-support-danger-bg-subtle border-support-danger-border",
    line: "stroke-drawing-bad",
  },
  off: {
    icon: PlugsConnected,
    text: "text-meter-text-danger",
    box: "bg-support-danger-bg-subtle border-support-danger-border",
    line: "stroke-drawing-bad",
  },
  silent: {
    icon: Question,
    text: "text-plot-note",
    box: "border-dashed border-plot-axis bg-plot-range",
    line: "stroke-plot-axis",
  },
  drifting: {
    icon: Warning,
    text: "text-meter-text-warning",
    box: "bg-support-warning-bg-subtle border-support-warning-border",
    line: "stroke-meter-fill-warning",
  },
  ok: {
    icon: CheckCircle,
    text: "text-meter-text-success",
    box: "border-plot-tip-border bg-(--vera-plot-surface)",
    line: "stroke-chart-categorical-01",
  },
};
const ORDER: readonly State[] = ["alarm", "off", "silent", "drifting", "ok"];
/** At −10 °C and below the cargo is frozen, and colder than set does it no harm. */
const FROZEN = -10;

/**
 * Many reefers on one screen. The ones that need a look come first, with the reason and how long it
 * has lasted. All the others are small.
 */
export function ReeferMonitor({
  label,
  containers,
  tolerance = 1,
  alarmFrom = 3,
  size = "md",
  worstFirst = true,
  now: given,
  onSelect,
  className,
}: ReeferMonitorProps): ReactElement {
  const words = useWords("reeferMonitor", reeferMonitorWords);
  const common = useWords("shipping", shippingWords);
  const clock = useNow();
  const now = given === undefined ? clock : readDate(given).getTime();
  const [box, measured] = useWidth<HTMLDivElement>();
  const narrow = (measured || 800) < 620;
  const lit = useSpot();
  const read = containers.map((reefer) => {
    const off = reefer.actual === null ? null : reefer.actual - reefer.set;
    const drift = off === null ? 0 : reefer.set <= FROZEN ? Math.max(0, off) : Math.abs(off);
    const state: State =
      reefer.power === false
        ? "off"
        : reefer.alarm || drift >= alarmFrom
          ? "alarm"
          : reefer.actual === null
            ? "silent"
            : drift > (reefer.tolerance ?? tolerance)
              ? "drifting"
              : "ok";
    return { reefer, off, drift, state };
  });
  const sorted = worstFirst
    ? [...read].sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || b.drift - a.drift)
    : read;
  const needy = sorted.filter((each) => each.state !== "ok");
  const calm = sorted.filter((each) => each.state === "ok");
  const count = (state: State) => read.filter((each) => each.state === state).length;

  const { model, scope, settings } = useDrawn((s) => {
    const degrees = (value: number) =>
      minus(formatValue(value, { type: "unit", unit: "celsius", decimals: 1 }, s));
    const worst = needy.find((each) => each.state === "alarm" || each.state === "off");
    const all = writeCount(read.length, s.locale);
    return drawnModel(
      {
        label,
        xLabel: words.container,
        series: [
          { key: "set", name: words.set, write: degrees },
          { key: "actual", name: words.actual, write: degrees },
          {
            key: "state",
            name: words.state,
            text: true,
            write: (at) => words[ORDER[at] as State],
          },
        ],
        rows: sorted.map(({ reefer, state }) => ({
          id: reefer.number,
          label: reefer.number,
          values: { set: reefer.set, actual: reefer.actual, state: ORDER.indexOf(state) },
        })),
        takeaway: worst
          ? `${words.needHelp(needy.length, read.length, all)} ${
              worst.state === "off"
                ? words.hasNoPower(worst.reefer.number)
                : worst.reefer.alarm
                  ? words.reports(worst.reefer.number, worst.reefer.alarm)
                  : words.isAt(
                      worst.reefer.number,
                      degrees(worst.reefer.actual as number),
                      degrees(worst.reefer.set),
                    )
            }`
          : needy.length > 0
            ? words.needHelp(needy.length, read.length, all)
            : words.allInRange(read.length, all),
      },
      s,
    );
  });
  const degrees = (value: number, decimals = 1) =>
    minus(formatValue(value, { type: "unit", unit: "celsius", decimals }, settings));
  // A difference has no zero point to move, only a size.
  const far = (value: number) =>
    (Math.abs(value) * (settings.units === "imperial" ? 1.8 : 1)).toLocaleString(
      resolveLocale(settings.locale),
      { minimumFractionDigits: 1, maximumFractionDigits: 1 },
    );
  const apart = (value: number) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${far(value)}`;
  const reasonOf = ({ reefer, off, state }: (typeof read)[number]) =>
    reefer.alarm ??
    (off === null || state === "off"
      ? words[state]
      : (off > 0 ? words.tooWarm : words.tooCold)(far(off)));

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      onSelect={
        onSelect &&
        ((id) => {
          const hit = containers.find((reefer) => reefer.number === id);
          if (hit) onSelect(hit);
        })
      }
      header={
        size === "sm" && (
          <SpotKey
            label={words.states}
            state={lit}
            items={ORDER.filter((state) => count(state) > 0).map((state) => ({
              key: state,
              name: words[state],
              mark: (
                <Icon
                  icon={STATES[state].icon}
                  size={14}
                  weight="fill"
                  className={STATES[state].text}
                />
              ),
              value: count(state),
            }))}
          />
        )
      }
      marks={sorted.map(({ reefer, off, state }) => ({
        id: reefer.number,
        title: [reefer.number, reefer.cargo].filter(Boolean).join(", "),
        rows: [
          { key: "set", name: words.set, value: degrees(reefer.set) },
          {
            key: "actual",
            name: words.actual,
            value:
              reefer.actual === null || off === null
                ? null
                : `${degrees(reefer.actual)} (${apart(off)})`,
          },
          ...(reefer.place ? [{ key: "place", name: words.where, value: reefer.place }] : []),
        ],
        footer: reefer.alarm ?? words[state],
      }))}
    >
      {(active) =>
        size === "sm" ? (
          <div
            aria-hidden="true"
            className="grid grid-cols-[repeat(auto-fill,minmax(46px,1fr))] gap-1"
          >
            {sorted.map(({ reefer, off, state }) => {
              const look = STATES[state];
              return (
                <span
                  key={reefer.number}
                  data-mark={reefer.number}
                  className={cn(
                    "flex h-8 min-w-0 items-center justify-center rounded-plot border font-condensed text-[13px] leading-none tabular-nums transition-opacity duration-fast-02",
                    look.box,
                    state === "ok" ? "text-plot-series-text" : cn("font-semibold", look.text),
                    lit.spot && lit.spot !== state && "opacity-25",
                    active === reefer.number && "outline-2 outline-drawing-active",
                  )}
                >
                  {state === "off" || state === "silent" || off === null ? (
                    <Icon icon={look.icon} size={16} weight="fill" />
                  ) : (
                    apart(off)
                  )}
                </span>
              );
            })}
          </div>
        ) : (
          <div ref={box} aria-hidden="true" className="flex flex-col gap-4">
            {needy.length > 0 && (
              <div className="flex flex-col gap-2">
                <GroupName count={needy.length}>{words.needsLook}</GroupName>
                <div
                  className={cn(
                    "grid gap-x-5",
                    narrow
                      ? "grid-cols-[minmax(0,1fr)_auto]"
                      : "grid-cols-[auto_auto_minmax(0,1fr)_6rem_auto]",
                  )}
                >
                  {needy.map((each) => {
                    const { reefer, state } = each;
                    const look = STATES[state];
                    const why = (
                      <span
                        className={cn(
                          "flex items-start gap-1.5 type-body-compact-01 font-semibold",
                          look.text,
                        )}
                      >
                        <Icon icon={look.icon} size={16} weight="fill" className="h-lh shrink-0" />
                        {reasonOf(each)}
                      </span>
                    );
                    const since = reefer.since !== undefined && (
                      <span className="type-body-compact-01 text-plot-note tabular-nums">
                        {words.lasts(lasting(now - momentOf(reefer.since), common))}
                      </span>
                    );
                    return (
                      <div
                        key={reefer.number}
                        data-mark={reefer.number}
                        className={cn(
                          "col-span-full grid grid-cols-subgrid items-center gap-y-1 border-t border-plot-grid py-2.5 transition-colors duration-fast-02",
                          active === reefer.number && "bg-plot-band",
                        )}
                      >
                        <span className="flex min-w-0 flex-col">
                          <span className="type-body-compact-01 whitespace-nowrap text-plot-series-text tabular-nums">
                            {reefer.number}
                          </span>
                          {reefer.place && (
                            <span className="type-helper-01 text-plot-note">{reefer.place}</span>
                          )}
                        </span>
                        {!narrow && why}
                        {!narrow && <span>{since}</span>}
                        {!narrow && (
                          <Trace
                            reefer={reefer}
                            tolerance={reefer.tolerance ?? tolerance}
                            line={look.line}
                          />
                        )}
                        <span className="flex items-baseline justify-end gap-3 whitespace-nowrap tabular-nums">
                          <span className="type-heading-compact-02 text-plot-series-text">
                            {reefer.actual === null ? "–" : degrees(reefer.actual)}
                          </span>
                          <span className="min-w-20 text-end type-helper-01 text-plot-note">
                            {words.setTo(degrees(reefer.set, Number.isInteger(reefer.set) ? 0 : 1))}
                          </span>
                        </span>
                        {narrow && (
                          <span className="col-span-full flex flex-wrap gap-x-3">
                            {why}
                            {since}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            {calm.length > 0 && (
              <div className="flex flex-col gap-2">
                <GroupName count={calm.length}>{words.ok}</GroupName>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(168px,1fr))] gap-1.5">
                  {calm.map(({ reefer }) => (
                    <span
                      key={reefer.number}
                      data-mark={reefer.number}
                      className={cn(
                        "flex justify-between gap-2 rounded-plot border border-plot-tip-border px-2.5 py-1.5 type-label-01 whitespace-nowrap text-plot-note tabular-nums",
                        active === reefer.number && "outline-2 outline-drawing-active",
                      )}
                    >
                      {reefer.number}
                      <span className="font-semibold text-plot-series-text">
                        {degrees(reefer.actual as number)}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      }
    </Drawing>
  );
}

function GroupName({ count, children }: { count: number; children: string }): ReactElement {
  return (
    <span className="type-body-compact-01 font-semibold text-plot-series-text">
      {children} <span className="font-normal text-plot-note tabular-nums">{count}</span>
    </span>
  );
}

/** The last readings, with a band for how far they may drift from the set temperature. */
function Trace({
  reefer,
  tolerance,
  line,
}: {
  reefer: ReeferReading;
  tolerance: number;
  line: string;
}): ReactElement {
  const values = [...(reefer.history ?? []), ...(reefer.actual === null ? [] : [reefer.actual])];
  const far = Math.max(tolerance * 2, ...values.map((value) => Math.abs(value - reefer.set)));
  const y = (off: number) => 16 - (off / far) * 14;
  const x = (i: number) => (values.length < 2 ? 100 : (i / (values.length - 1)) * 100);
  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-8 w-full overflow-visible"
    >
      <rect
        x={0}
        width={100}
        y={y(tolerance)}
        height={y(-tolerance) - y(tolerance)}
        className="fill-plot-axis/25"
      />
      {values.length > 1 && (
        <polyline
          points={values.map((value, i) => `${x(i)},${y(value - reefer.set)}`).join(" ")}
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className={line}
        />
      )}
    </svg>
  );
}

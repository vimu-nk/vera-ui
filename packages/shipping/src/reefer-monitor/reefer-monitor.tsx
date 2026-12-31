import {
  CheckCircle,
  PlugsConnected,
  Question,
  Warning,
  WarningOctagon,
} from "@phosphor-icons/react";
import { cn, formatValue, Icon, type IconComponent } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  drawnModel,
  minus,
  useDrawn,
} from "@vera-ui/react/chart-kit";
import { useWords, writeCount } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { SpotKey, useSpot } from "../lib/spot-key";
import { reeferMonitorWords } from "../words";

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
  /** `sm` fits hundreds on one screen. @default "md" */
  size?: "sm" | "md";
  /** Puts the ones that need someone first. @default true */
  worstFirst?: boolean;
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

/** Many reefers on one screen: set temperature against actual, with the ones in trouble first. */
export function ReeferMonitor({
  label,
  containers,
  tolerance = 1,
  alarmFrom = 3,
  size = "md",
  worstFirst = true,
  onSelect,
  className,
}: ReeferMonitorProps): ReactElement {
  const words = useWords("reeferMonitor", reeferMonitorWords);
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
  const count = (state: State) => read.filter((each) => each.state === state).length;

  const { model, scope, settings } = useDrawn((s) => {
    const degrees = (value: number) =>
      minus(formatValue(value, { type: "unit", unit: "celsius", decimals: 1 }, s));
    const bad = sorted.filter((each) => each.state === "alarm" || each.state === "off");
    const worst = bad[0];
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
          ? `${words.needHelp(bad.length, read.length, all)} ${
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
          : (count("drifting") ? words.noAlarms : words.allInRange)(read.length, all),
      },
      s,
    );
  });
  const degrees = (value: number, decimals = 1) =>
    minus(formatValue(value, { type: "unit", unit: "celsius", decimals }, settings));
  // A difference has no zero point to move, only a size.
  const apart = (value: number) => {
    const shown = settings.units === "imperial" ? value * 1.8 : value;
    return `${shown > 0 ? "+" : shown < 0 ? "−" : ""}${Math.abs(shown).toFixed(1)}`;
  };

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
      {(active) => (
        <div
          aria-hidden="true"
          className={cn("grid", size === "sm" ? "gap-1" : "gap-2")}
          style={{
            gridTemplateColumns: `repeat(auto-fill, minmax(${size === "sm" ? 46 : 148}px, 1fr))`,
          }}
        >
          {sorted.map(({ reefer, off, state }) => {
            const look = STATES[state];
            const box = cn(
              "min-w-0 rounded-plot border transition-opacity duration-fast-02",
              look.box,
              lit.spot && lit.spot !== state && "opacity-25",
              active === reefer.number && "outline-2 outline-drawing-active",
            );
            if (size === "sm")
              return (
                <span
                  key={reefer.number}
                  data-mark={reefer.number}
                  className={cn(
                    box,
                    "flex h-8 items-center justify-center font-condensed text-[13px] leading-none tabular-nums",
                    state === "ok" ? "text-plot-series-text" : cn("font-semibold", look.text),
                  )}
                >
                  {state === "off" || state === "silent" || off === null ? (
                    <Icon icon={look.icon} size={16} weight="fill" />
                  ) : (
                    apart(off)
                  )}
                </span>
              );
            return (
              <span
                key={reefer.number}
                data-mark={reefer.number}
                className={cn(box, "flex flex-col gap-1.5 px-2.5 py-2")}
              >
                <span className="flex items-center justify-between gap-1">
                  <span className="truncate font-condensed text-[13px] leading-4 text-plot-series-text">
                    {reefer.number}
                  </span>
                  <Icon
                    icon={look.icon}
                    size={16}
                    weight="fill"
                    className={cn("shrink-0", look.text)}
                  />
                </span>
                <span className="type-heading-03 whitespace-nowrap text-plot-series-text tabular-nums">
                  {reefer.actual === null ? "–" : degrees(reefer.actual)}
                </span>
                <Trace reefer={reefer} tolerance={reefer.tolerance ?? tolerance} line={look.line} />
                <span className="flex justify-between gap-2 type-helper-01 whitespace-nowrap text-plot-note tabular-nums">
                  {!reefer.alarm && (
                    <span>
                      {words.setTo(degrees(reefer.set, Number.isInteger(reefer.set) ? 0 : 1))}
                    </span>
                  )}
                  {/* What is wrong: the unit's own words, or how far off it is. */}
                  <span
                    className={cn("truncate", state !== "ok" && cn("font-semibold", look.text))}
                  >
                    {reefer.alarm ?? (state === "off" || off === null ? words[state] : apart(off))}
                  </span>
                </span>
              </span>
            );
          })}
        </div>
      )}
    </Drawing>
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

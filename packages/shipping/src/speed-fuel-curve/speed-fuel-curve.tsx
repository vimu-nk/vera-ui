import { cn, formatValue, useFormat } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  type DrawnMark,
  drawnModel,
  readValues,
  roundScale,
  useDrawn,
  useWidth,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords } from "@vera-ui/react/kit";
import type { ReactElement, ReactNode } from "react";
import { lasting } from "../lib/write";
import { shippingWords, speedFuelCurveWords } from "../words";

export interface FuelPoint {
  /** In knots. */
  speed: number;
  /** Tonnes a day. */
  fuel: number;
}

/**
 * Fuel for each speed from one that is known. Fuel follows about the cube of the speed, so a
 * tenth slower burns about a quarter less.
 */
export function fuelCurve(
  known: FuelPoint,
  {
    from = 10,
    to = 24,
    step = 1,
    power = 3,
  }: { from?: number; to?: number; step?: number; power?: number } = {},
): FuelPoint[] {
  const count = Math.round((to - from) / step);
  return Array.from({ length: count + 1 }, (_, i) => {
    const speed = from + i * step;
    return { speed, fuel: known.fuel * (speed / known.speed) ** power };
  });
}

export interface SpeedFuelCurveProps extends Omit<DrawnChartProps, "format"> {
  /** Measured on this vessel, or made with `fuelCurve`. From slow to fast. */
  curve: readonly FuelPoint[];
  /** The speed of this voyage, in knots. */
  speed: number;
  /** What she really burns now, in tonnes a day, if it is measured. */
  actualFuel?: number;
  /** What is left to sail, in nautical miles. Adds the time and the savings. */
  distance?: number;
  /** Price of a tonne of fuel, in `currency`. */
  price?: number;
  /** Three letters, such as USD. */
  currency?: string;
  /** Knots between the speeds people can point at. @default 0.5 */
  step?: number;
  /** @default 280 */
  height?: number;
  /** Someone chose another speed. */
  onSelect?: (speed: number) => void;
}

const HOUR = 3_600_000;

/**
 * Fuel for each day at sea at every speed, with this voyage marked. Pointing at another speed says
 * what it would save, or cost, and how much later or earlier she would arrive.
 */
export function SpeedFuelCurve({
  label,
  curve,
  speed,
  actualFuel,
  distance,
  price,
  currency,
  step = 0.5,
  height = 280,
  onSelect,
  className,
}: SpeedFuelCurveProps): ReactElement {
  const words = useWords("speedFuelCurve", speedFuelCurveWords);
  const common = useWords("shipping", shippingWords);
  const [box, measured] = useWidth<HTMLDivElement>();
  const known = [...curve].sort((a, b) => a.speed - b.speed);
  const first = known[0]?.speed ?? 0;
  const last = known.at(-1)?.speed ?? 1;
  /** Between two measured speeds, along a cube curve rather than a straight line. */
  const fuelAt = (at: number) => {
    const next = known.findIndex((point) => point.speed >= at);
    const b = known[next < 0 ? known.length - 1 : next] as FuelPoint;
    const a = known[Math.max(0, (next < 0 ? known.length : next) - 1)] as FuelPoint;
    if (a.speed === b.speed || at <= a.speed) return at <= a.speed ? a.fuel : b.fuel;
    const share = (at ** 3 - a.speed ** 3) / (b.speed ** 3 - a.speed ** 3);
    return a.fuel + (b.fuel - a.fuel) * share;
  };
  const now = actualFuel ?? fuelAt(speed);
  const trip = (at: number, fuel: number) =>
    distance === undefined ? null : { hours: distance / at, fuel: (distance / at / 24) * fuel };
  const base = trip(speed, now);

  const { model, scope, settings } = useDrawn((s) => {
    const { full } = writers({ decimals: 0 }, s);
    const slower = Math.max(first, speed - 2);
    const less = 1 - fuelAt(slower) / fuelAt(speed);
    return drawnModel(
      {
        label,
        xLabel: words.speed,
        series: [{ key: "fuel", name: words.fuel }],
        rows: known.map((point) => ({
          id: String(point.speed),
          label: words.knots(point.speed),
          values: { fuel: Math.round(point.fuel * 10) / 10 },
        })),
        takeaway: `${words.burns(speed, full(now))}${
          slower < speed ? ` ${words.less(slower, writers({}, s).share(less))}` : ""
        }`,
      },
      s,
    );
  });
  const format = useFormat();
  const { full } = writers({ decimals: 0 }, settings);
  const width = (measured || 640) - 44;
  const tall = scope.height ?? height;
  const fuels = [...known.map((point) => point.fuel), now];
  const sy = roundScale(fuels, 5);
  const sx = [first, last] as const;
  const px = (at: number) => ((at - sx[0]) / (sx[1] - sx[0] || 1)) * width;
  const py = (fuel: number) => tall - (fuel / sy.domain[1]) * tall;
  const { tick } = readValues(sy.ticks, {}, settings);
  const every = [1, 2, 4].find((each) => width / ((last - first) / each) > 34) ?? 4;

  const speeds: number[] = [];
  for (let i = 0; first + i * step <= last + 1e-6; i += 1) speeds.push(first + i * step);
  if (!speeds.some((each) => Math.abs(each - speed) < 1e-6)) speeds.push(speed);
  speeds.sort((a, b) => a - b);

  const line = Array.from({ length: 61 }, (_, i) => {
    const at = first + ((last - first) * i) / 60;
    return `${px(at).toFixed(1)} ${py(fuelAt(at)).toFixed(1)}`;
  }).join("L");
  const money = price !== undefined && (currency ?? format.currency) !== undefined;
  const say = (at: number): DrawnMark => {
    const fuel = Math.abs(at - speed) < 1e-6 ? now : fuelAt(at);
    const there = trip(at, fuel);
    const saved = there && base ? base.fuel - there.fuel : null;
    const same = Math.abs(at - speed) < 1e-6;
    const wait = there && base ? (there.hours - base.hours) * HOUR : 0;
    return {
      id: String(at),
      title: (same ? words.thisVoyage : words.knots)(at),
      rows: [
        {
          key: "fuel",
          name: words.tonnesADay,
          value: full(fuel),
          amount: fuel,
          format: { decimals: 0 },
        },
        ...(there
          ? [
              {
                key: "trip",
                name: words.tonnesToGo,
                value: full(there.fuel),
                amount: there.fuel,
                format: { decimals: 0 },
              },
            ]
          : []),
        ...(saved !== null && !same && money
          ? [
              {
                key: "money",
                name: saved >= 0 ? words.saves : words.costsMore,
                value: formatValue(
                  Math.abs(saved * (price as number)),
                  { type: "currency", currency, decimals: 0 },
                  settings,
                ),
                amount: Math.abs(saved * (price as number)),
                format: { type: "currency" as const, currency, decimals: 0 },
              },
            ]
          : []),
      ],
      footer:
        !same && there
          ? (wait > 0 ? words.later : words.earlier)(lasting(wait, common))
          : there
            ? words.toSail(lasting(there.hours * HOUR, common))
            : undefined,
    };
  };

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      readout="above"
      rest={String(speed)}
      marks={speeds.map(say)}
      onSelect={onSelect && ((id) => onSelect(Number(id)))}
      nearest={(cx, _, frame) => {
        const at = first + ((cx - (frame.right - width)) / width) * (last - first);
        const best = speeds.reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a), speed);
        return String(best);
      }}
    >
      {(active) => {
        const at = active === null ? speed : Number(active);
        const other = Math.abs(at - speed) > 1e-6;
        const there = other ? fuelAt(at) : now;
        const slow = Math.min(at, speed);
        const fast = Math.max(at, speed);
        return (
          <div
            ref={box}
            aria-hidden="true"
            className="font-condensed type-label-condensed-01 text-plot-tick"
          >
            <div className="h-6 font-sans type-helper-01">{words.tonnesADay}</div>
            <div className="relative ms-11" style={{ height: tall }}>
              {sy.ticks.map((value) => (
                <span
                  key={value}
                  style={{ top: py(value) }}
                  className={cn(
                    "absolute inset-x-0 h-px",
                    value === 0 ? "bg-plot-axis" : "bg-plot-grid",
                  )}
                >
                  <span className="absolute -start-2 -translate-x-full -translate-y-1/2 whitespace-nowrap tabular-nums">
                    {tick(value)}
                  </span>
                </span>
              ))}
              <svg
                viewBox={`0 0 ${width} ${tall}`}
                width={width}
                height={tall}
                aria-hidden="true"
                className="absolute inset-0 overflow-visible"
              >
                {/* What lies between the two speeds: the saving, or the extra. */}
                {other && (
                  <rect
                    x={px(slow)}
                    y={Math.min(py(there), py(now))}
                    width={px(fast) - px(slow)}
                    height={Math.abs(py(there) - py(now))}
                    className={
                      at < speed ? "fill-drawing-good opacity-20" : "fill-drawing-bad opacity-20"
                    }
                  />
                )}
                <path
                  d={`M${line}`}
                  fill="none"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  className="stroke-chart-categorical-01"
                />
              </svg>
              <Mark x={px(speed)} y={py(now)} tall={tall} strong={!other}>
                {words.knotsShort(speed)}
              </Mark>
              {other && (
                <Mark x={px(at)} y={py(there)} tall={tall} strong>
                  {words.knotsShort(at)}
                </Mark>
              )}
              {speeds.map((each) => (
                <span
                  key={each}
                  data-mark={String(each)}
                  style={{ left: px(each) - 4, width: 8 }}
                  className="absolute inset-y-0"
                />
              ))}
              {known
                .map((point) => point.speed)
                .filter(
                  (each) =>
                    Number.isInteger(each) &&
                    (each - Math.ceil(first)) % every === 0 &&
                    // The flag of this voyage needs its place.
                    Math.abs(px(each) - px(speed)) > 30,
                )
                .map((each) => (
                  <span
                    key={each}
                    style={{ left: px(each) }}
                    className="absolute top-full mt-2 -translate-x-1/2 tabular-nums"
                  >
                    {each}
                  </span>
                ))}
            </div>
            <div className="flex h-12 items-end justify-end font-sans type-helper-01">
              <span>{words.speedAxis}</span>
            </div>
          </div>
        );
      }}
    </Drawing>
  );
}

/** A dot on the curve with its speed on a flag at the foot. */
function Mark({
  x,
  y,
  tall,
  strong,
  children,
}: {
  x: number;
  y: number;
  tall: number;
  strong: boolean;
  children: ReactNode;
}): ReactElement {
  return (
    <>
      <span
        style={{ left: x, top: y, height: tall - y }}
        className={cn(
          "absolute w-px -translate-x-1/2",
          strong ? "bg-drawing-pin-background" : "bg-plot-axis",
        )}
      />
      <span
        style={{ left: x, top: y }}
        className={cn(
          "absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-(--vera-plot-surface) outline-2",
          strong
            ? "bg-chart-categorical-01 outline-chart-categorical-01"
            : "bg-plot-axis outline-plot-axis",
        )}
      />
      <span
        style={{ left: x, top: tall }}
        className={cn(
          "absolute z-1 mt-1 -translate-x-1/2 rounded-[2px] px-1.5 py-0.5 whitespace-nowrap tabular-nums",
          strong
            ? "bg-drawing-pin-background font-semibold text-drawing-pin-text"
            : "bg-(--vera-plot-surface) text-plot-series-text",
        )}
      >
        {children}
      </span>
    </>
  );
}

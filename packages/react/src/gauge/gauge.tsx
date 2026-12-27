import type { CSSProperties, ReactElement } from "react";
import { useFormat } from "../formatted-value/format-provider";
import {
  type FormatValueOptions,
  formatValue,
  resolveFormat,
} from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { arcPath, pointAt } from "../lib/arc";
import { cn } from "../lib/cn";
import { springEasing } from "../lib/motion";
import { useWords } from "../lib/use-words";
import { METER_ICONS, type MeterTone } from "../meter/meter";
import { gaugeWords } from "./words";

/** One stretch of the dial. Zones run on from each other, lowest first. */
export interface GaugeZone {
  /** Where it ends. The last one runs to `max`. */
  to?: number;
  tone: MeterTone;
  /** What it means, in Title Case: "Too Hot". Shown under the reading. */
  label: string;
}

export interface GaugeProps {
  /** The reading now. Nothing shows the dial with no needle and "No Reading". */
  value: number | null | undefined;
  /** Where the dial starts. @default 0 */
  min?: number;
  /** Where the dial ends. @default 100 */
  max?: number;
  /** What it reads, in Title Case: "Engine Temperature". */
  label: string;
  /** How to write the reading: `{ type: "unit", unit: "celsius" }`. */
  format?: FormatValueOptions;
  /** What each part of the dial means. */
  zones?: readonly GaugeZone[];
  /** How wide the dial is, in pixels. It shrinks to fit. @default 200 */
  size?: number;
  className?: string;
}

const START = -110;
const SWEEP = 220;
const ZONES: Record<MeterTone, string> = {
  neutral: "stroke-gauge-zone",
  success: "stroke-gauge-zone-success",
  warning: "stroke-gauge-zone-warning",
  danger: "stroke-gauge-zone-danger",
};
const WORDS: Record<MeterTone, string> = {
  neutral: "text-gauge-unit",
  success: "text-meter-text-success",
  warning: "text-meter-text-warning",
  danger: "text-meter-text-danger",
};
// A needle has weight: it swings to the new reading and settles.
const SWING = springEasing(120, 15);
const TICKS = 20;

/**
 * A dial for one live reading, such as speed, temperature or load. The zones say what the
 * reading means, in words as well as color. For how full something is, use a Meter.
 */
export function Gauge({
  value,
  min = 0,
  max = 100,
  label,
  format,
  zones = [],
  size = 200,
  className,
}: GaugeProps): ReactElement {
  const words = useWords("gauge", gaugeWords);
  const settings = useFormat();
  const known = value !== null && value !== undefined && !Number.isNaN(value);
  const share = (at: number) => Math.max(0, Math.min(1, (at - min) / (max - min || 1)));
  const angle = (at: number) => START + share(at) * SWEEP;
  const ends = zones.map((zone, i) => (i === zones.length - 1 ? max : (zone.to ?? max)));
  const at = known ? zones.findIndex((_, i) => value < (ends[i] ?? max)) : -1;
  const zone = known ? (zones[at] ?? zones.at(-1)) : undefined;
  const tone = zone?.tone ?? "neutral";
  const icon = METER_ICONS[tone];
  const text = known ? formatValue(value, format, settings) : words.noReading;
  const made = known ? resolveFormat(value, format ?? {}, settings) : null;
  const parts = made
    ? new Intl.NumberFormat(made.locale, made.format).formatToParts(made.shown)
    : [];
  const quiet = new Set(["unit", "currency", "percentSign"]);
  const ending = (which: number) =>
    formatValue(which, { ...format, compact: true, decimals: undefined }, settings);

  return (
    // biome-ignore lint/a11y/useSemanticElements: the native meter cannot draw a dial
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={known ? Math.max(min, Math.min(max, value)) : min}
      aria-valuetext={zone ? `${text}, ${zone.label}` : text}
      data-tone={tone}
      style={{ width: size }}
      className={cn("@container relative max-w-full", className)}
    >
      <svg viewBox="0 0 200 146" aria-hidden="true" className="block w-full fill-none">
        {/* Zones on the rim, thin, so the reading stays the loudest thing. */}
        {zones.length === 0 ? (
          <path
            d={arcPath(100, 100, 92, START, START + SWEEP)}
            strokeWidth="6"
            className="stroke-gauge-track"
          />
        ) : (
          zones.map((each, i) => {
            const from = angle(i === 0 ? min : (ends[i - 1] ?? min)) + (i === 0 ? 0 : 0.9);
            const to = angle(ends[i] ?? max) - (i === zones.length - 1 ? 0 : 0.9);
            return (
              <path
                key={each.label}
                d={arcPath(100, 100, 92, from, Math.max(from, to))}
                strokeWidth={each === zone ? 8 : 4}
                className={cn(
                  "transition-[stroke-width] duration-moderate-01 reduced-motion:transition-none",
                  ZONES[each.tone],
                )}
              />
            );
          })
        )}
        {zones.length === 0 && known && (
          <path
            d={arcPath(100, 100, 92, START, START + SWEEP)}
            pathLength={1}
            strokeWidth="6"
            strokeDasharray="1 1"
            strokeDashoffset={1 - share(value)}
            className="animate-gauge-fill stroke-gauge-zone transition-[stroke-dashoffset] duration-moderate-02 reduced-motion:animate-none reduced-motion:transition-none"
          />
        )}
        {/* An instrument's scale: a longer mark every quarter. */}
        {Array.from({ length: TICKS + 1 }, (_, i) => {
          const turn = START + (SWEEP * i) / TICKS;
          const long = i % 5 === 0;
          const [x1, y1] = pointAt(100, 100, 82, turn);
          const [x2, y2] = pointAt(100, 100, long ? 73 : 78, turn);
          return (
            <line
              key={turn}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth={long ? 1.5 : 1}
              className="stroke-gauge-tick"
            />
          );
        })}
        {known && (
          <g
            style={
              {
                "--turn-from": `${START}deg`,
                transform: `rotate(${angle(value)}deg)`,
                transformOrigin: "100px 100px",
                transitionDuration: `${SWING.ms}ms`,
                transitionTimingFunction: SWING.easing,
              } as CSSProperties
            }
            className="animate-gauge-turn transition-transform reduced-motion:animate-none reduced-motion:transition-none"
          >
            {/* A pointer on the rim rather than a hand from the middle, which would cross the number. */}
            <path
              d="M100 12 L106 30 Q100 27 94 30 Z"
              className="fill-gauge-needle stroke-gauge-hub"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[34%] flex flex-col items-center gap-0.5 text-center"
      >
        <span
          className={cn(
            "leading-none font-semibold tabular-nums tracking-tight",
            known
              ? "text-[length:clamp(1.25rem,17cqw,3rem)] text-gauge-value"
              : "type-body-compact-01 text-gauge-unit",
          )}
        >
          {known
            ? parts.map((part, i) =>
                quiet.has(part.type) ? (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: parts of one number never move
                    key={i}
                    className="text-[0.55em] font-medium tracking-normal text-gauge-unit"
                  >
                    {part.value}
                  </span>
                ) : (
                  part.value
                ),
              )
            : text}
        </span>
        {zone && (
          <span className={cn("flex items-center gap-1 type-label-01 font-medium", WORDS[tone])}>
            {icon && <Icon icon={icon} size={14} weight="fill" />}
            {zone.label}
          </span>
        )}
      </div>
      <div
        aria-hidden="true"
        className="flex justify-between px-[4%] type-label-condensed-01 text-gauge-tick-label"
      >
        <span>{ending(min)}</span>
        <span>{ending(max)}</span>
      </div>
      <div aria-hidden="true" className="mt-1 text-center type-label-01 text-gauge-label">
        {label}
      </div>
    </div>
  );
}

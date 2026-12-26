import { type ReactElement, useState } from "react";
import { type ChartColor, chartColor, colorAt } from "../charts/colors";
import { useFormat } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { proportionBarWords } from "./words";

export interface ProportionPart {
  /** In Title Case: "Permanent". */
  label: string;
  value: number;
  /** @default the next chart color */
  color?: ChartColor;
}

export interface ProportionBarProps {
  /** What is being split, in Title Case: "Headcount by Contract". */
  label: string;
  /** One piece for each part, two to five. */
  parts: readonly ProportionPart[];
  /** The whole, when the parts don't fill it: 40 bays, 31 in use. */
  total?: number;
  /** Names what is left over. @default "Free" */
  restLabel?: string;
  format?: FormatValueOptions;
  /** What the key says for each part. @default "both" */
  show?: "value" | "percent" | "both";
  hideLabel?: boolean;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const HEIGHTS = { sm: "h-1.5", md: "h-3", lg: "h-5" };

/**
 * One bar split into the parts of a whole, with a key that carries the numbers. It reads faster
 * than a donut and takes one line. Best with two to six parts.
 */
export function ProportionBar({
  label,
  parts,
  total,
  restLabel,
  format,
  show = "both",
  hideLabel = false,
  size = "md",
  className,
}: ProportionBarProps): ReactElement {
  const words = useWords("proportionBar", proportionBarWords);
  const settings = useFormat();
  const [active, setActive] = useState<string | null>(null);
  const sum = parts.reduce((all, part) => all + Math.max(0, part.value), 0);
  const whole = Math.max(total ?? sum, sum);
  const rest = whole - sum;
  const write = (value: number) => formatValue(value, format, settings);
  const percent = (value: number) =>
    formatValue(whole ? value / whole : 0, { type: "percent", decimals: 0 }, settings);
  const rows = [
    ...parts.map((part, i) => ({
      ...part,
      paint: chartColor(part.color ?? colorAt(i)),
      rest: false,
    })),
    ...(rest > 0
      ? [{ label: restLabel ?? words.rest, value: rest, paint: undefined, rest: true }]
      : []),
  ];
  return (
    <figure aria-label={label} className={cn("flex w-full flex-col gap-2", className)}>
      {!hideLabel && (
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 type-label-01">
          <span className="text-share-label">{label}</span>
          <span className="tabular-nums text-share-percent">{write(whole)}</span>
        </figcaption>
      )}
      <div
        aria-hidden="true"
        className={cn("flex w-full gap-0.5 overflow-hidden rounded-share", HEIGHTS[size])}
      >
        {rows.map(
          (row) =>
            row.value > 0 && (
              <span
                key={row.label}
                onPointerEnter={() => setActive(row.label)}
                onPointerLeave={() => setActive(null)}
                style={{ flexGrow: row.value, flexBasis: 0, backgroundColor: row.paint }}
                className={cn(
                  "min-w-0.5 transition-[flex-grow,opacity] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
                  row.rest && "bg-share-rest",
                  active !== null && active !== row.label && "opacity-35",
                )}
              />
            ),
        )}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 type-label-01">
        {rows.map((row) => (
          <li
            key={row.label}
            onPointerEnter={() => setActive(row.label)}
            onPointerLeave={() => setActive(null)}
            className="flex min-w-0 items-center gap-1.5"
          >
            <span
              aria-hidden="true"
              style={{ backgroundColor: row.paint }}
              className={cn("size-2.5 shrink-0 rounded-[2px]", row.rest && "bg-share-rest")}
            />
            <span className="min-w-0 break-words text-share-label">{row.label}</span>
            {show !== "percent" && (
              <span className="font-semibold tabular-nums text-share-value">
                {write(row.value)}
              </span>
            )}
            {show !== "value" && (
              <span className="tabular-nums text-share-percent">{percent(row.value)}</span>
            )}
          </li>
        ))}
      </ul>
    </figure>
  );
}

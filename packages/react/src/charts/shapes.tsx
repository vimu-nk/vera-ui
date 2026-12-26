import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { chartWords } from "./chart.words";
import { type ChartColor, chartColor } from "./colors";

/** Four marks that differ in shape as well as in color, so neither has to do the work alone. */
export const SHAPES = ["circle", "square", "diamond", "triangle"] as const;
export type MarkShape = (typeof SHAPES)[number];
export const shapeAt = (index: number): MarkShape => SHAPES[index % SHAPES.length] as MarkShape;

const PATHS: Record<MarkShape, string> = {
  circle: "M8 1.5a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13Z",
  square: "M3.5 2.5h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z",
  diamond:
    "M8.7 1.2l6.1 6.1a1 1 0 0 1 0 1.4l-6.1 6.1a1 1 0 0 1-1.4 0L1.2 8.7a1 1 0 0 1 0-1.4l6.1-6.1a1 1 0 0 1 1.4 0Z",
  triangle: "M8.9 2l6 10.6a1 1 0 0 1-.9 1.5H2a1 1 0 0 1-.9-1.5L7.1 2a1 1 0 0 1 1.8 0Z",
};

/** One mark, with an edge in the color of the page so that overlapping ones stay apart. */
export function Shape({
  shape,
  color,
  size = 14,
  hollow = false,
  className,
}: {
  shape: MarkShape;
  color: ChartColor;
  size?: number;
  hollow?: boolean;
  className?: string;
}): ReactElement {
  const paint = chartColor(color);
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn("block shrink-0 overflow-visible", className)}
    >
      <path
        d={PATHS[shape]}
        style={{
          fill: hollow ? "var(--vera-plot-surface)" : paint,
          stroke: hollow ? paint : "var(--vera-plot-surface)",
          strokeWidth: hollow ? 2.5 : 1.5,
        }}
      />
    </svg>
  );
}

/** Says which mark is which. */
export function ShapeKey({
  items,
  label,
}: {
  items: readonly {
    key: string;
    name: string;
    color: ChartColor;
    shape: MarkShape;
    hollow?: boolean;
  }[];
  label?: string;
}): ReactElement {
  const words = useWords("chart", chartWords);
  return (
    <ul aria-label={label ?? words.series} className="flex flex-wrap gap-x-4 gap-y-1 type-label-01">
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-1.5 text-plot-key-text">
          <Shape shape={item.shape} color={item.color} hollow={item.hollow} size={12} />
          {item.name}
        </li>
      ))}
    </ul>
  );
}

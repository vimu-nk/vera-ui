import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { appear, appears } from "./appear";
import { readValues } from "./axis";
import { chartWords, heatmapWords } from "./chart.words";
import { Drawing, type DrawnChartProps, useDrawn } from "./drawing";
import { drawnModel } from "./model";
import type { Readout } from "./plot";
import { StepKey, stepFill, stepScale, stepText } from "./step-scale";
import { writers } from "./words";

export interface HeatmapProps extends DrawnChartProps {
  /** The names along the top, in order: hours, months, shifts. */
  columns: readonly string[];
  /** One row for each name, with a value for each column. Nothing leaves the place open. */
  rows: readonly { label: string; values: readonly (number | null)[] }[];
  /** What the values are, in Title Case: "Trucks at the Gate". */
  valueLabel?: string;
  /** `diverging` colors both ways from a middle: change on last year. @default "sequential" */
  scale?: "sequential" | "diverging";
  /** The middle of a diverging scale. @default 0 */
  middle?: number;
  /** Writes the number in each cell. @default when there is room */
  showValues?: boolean;
  /** Of one row, in pixels. @default 32 */
  rowHeight?: number;
  /** @default "above" */
  readout?: Readout;
  onSelect?: (row: string, column: string) => void;
}

/** Color strength across two sets of names: busy hours by weekday, absences by team and month. */
export function Heatmap({
  label,
  columns,
  rows,
  valueLabel: givenValue,
  scale: kind = "sequential",
  middle = 0,
  showValues,
  rowHeight = 32,
  readout = "above",
  format = {},
  onSelect,
  className,
}: HeatmapProps): ReactElement {
  const words = useWords("chart", chartWords);
  const own = useWords("heatmap", heatmapWords);
  const valueLabel = givenValue ?? words.amount;
  const cells = rows.flatMap((row, r) =>
    columns.map((column, c) => ({
      id: `${r}-${c}`,
      row: row.label,
      column,
      value: row.values[c] ?? null,
    })),
  );
  const known = cells.filter(
    (cell): cell is typeof cell & { value: number } => cell.value !== null,
  );
  const top = known.reduce<(typeof known)[number] | undefined>(
    (a, b) => (!a || b.value > a.value ? b : a),
    undefined,
  );
  const { model, scope, settings } = useDrawn((s) => {
    const { short } = writers(format, s);
    const low = known.reduce<(typeof known)[number] | undefined>(
      (a, b) => (!a || b.value < a.value ? b : a),
      undefined,
    );
    return drawnModel(
      {
        label,
        series: columns.map((column) => ({ key: column, name: column })),
        rows: rows.map((row) => ({
          id: row.label,
          label: row.label,
          values: Object.fromEntries(columns.map((column, c) => [column, row.values[c] ?? null])),
        })),
        format,
        takeaway:
          top && low
            ? own.highestAndLowest(
                { ...top, amount: short(top.value) },
                { ...low, amount: short(low.value) },
              )
            : null,
      },
      s,
    );
  });
  const { full } = writers(format, settings);
  const [box, measured] = useWidth<HTMLDivElement>();
  const values = known.map((cell) => cell.value);
  const scale = stepScale(values, kind, middle);
  const { tick, caption } = readValues(scale.edges, format, settings);
  const longest = Math.max(0, ...values.map((value) => tick(value).length));
  const names = Math.min(140, Math.max(24, ...rows.map((row) => row.label.length * 7)));
  const cell = ((measured || 640) - names - 12) / Math.max(1, columns.length);
  const written = showValues ?? cell >= longest * 7 + 10;
  const wide = Math.max(0, ...columns.map((column) => column.length)) * 6 + 6;
  const every = Math.max(1, Math.ceil(wide / cell));
  const tall = scope.height
    ? Math.min(64, (scope.height - 60) / Math.max(1, rows.length))
    : rowHeight;

  const cellText = (value: number) =>
    kind === "diverging" && value !== 0
      ? `${value < 0 ? "−" : "+"}${tick(Math.abs(value))}`
      : tick(value);

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      readout={readout}
      rest={top?.id}
      onSelect={
        onSelect &&
        ((id) => {
          const hit = cells.find((each) => each.id === id);
          if (hit) onSelect(hit.row, hit.column);
        })
      }
      marks={cells.map((each) => ({
        id: each.id,
        title: `${each.row}, ${each.column}`,
        rows: [
          {
            key: "value",
            name: valueLabel,
            value: each.value === null ? null : full(each.value),
            amount: each.value,
            format,
          },
        ],
      }))}
    >
      {(active) => {
        const at = cells.find((each) => each.id === active);
        return (
          <div ref={box} className="flex min-w-0 flex-col gap-3">
            <div
              aria-hidden="true"
              className="grid min-w-0"
              style={{
                gridTemplateColumns: `minmax(0, max-content) repeat(${columns.length}, minmax(0, 1fr))`,
              }}
            >
              <span />
              {columns.map((column, c) => (
                <span
                  key={column}
                  className={cn(
                    "relative h-5 type-helper-01 text-plot-tick",
                    at?.column === column && "font-semibold text-plot-series-text",
                  )}
                >
                  {(c % every === 0 || at?.column === column) && (
                    <span
                      className={cn(
                        "absolute left-1/2 -translate-x-1/2 whitespace-nowrap",
                        at?.column === column && "z-1 bg-(--vera-plot-surface) px-0.5",
                      )}
                    >
                      {column}
                    </span>
                  )}
                </span>
              ))}
              {rows.map((row, r) => (
                <div key={row.label} className="contents">
                  <span
                    className={cn(
                      "flex max-w-36 min-w-0 items-center pe-2 type-label-01 text-plot-series-text",
                      at?.row === row.label && "font-semibold",
                    )}
                  >
                    <span className="truncate">{row.label}</span>
                  </span>
                  {columns.map((column, c) => {
                    const id = `${r}-${c}`;
                    const value = row.values[c] ?? null;
                    return (
                      <span
                        key={column}
                        data-mark={id}
                        style={{ height: tall }}
                        className="flex p-px"
                      >
                        <span
                          style={
                            value === null
                              ? undefined
                              : {
                                  // Along the diagonal, the way it is read.
                                  ...appear("cell", r + c, rows.length + columns.length),
                                  backgroundColor: stepFill(scale, value),
                                  color: stepText(scale, value),
                                }
                          }
                          className={cn(
                            "flex min-w-0 flex-1 items-center justify-center rounded-drawing type-label-01 tabular-nums",
                            "transition-[background-color,scale] duration-fast-02 reduced-motion:transition-none",
                            value === null
                              ? "border border-dashed border-drawing-join/60"
                              : appears,
                            active === id &&
                              "z-1 outline-2 outline-offset-1 outline-drawing-active",
                          )}
                        >
                          {written && value !== null && cellText(value)}
                        </span>
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <StepKey
              scale={scale}
              tick={tick}
              caption={caption ? `${valueLabel}, ${caption}` : valueLabel}
              active={at?.value}
              empty={known.length < cells.length ? words.noData : undefined}
            />
          </div>
        );
      }}
    </Drawing>
  );
}

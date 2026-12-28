import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { Marker } from "../lib/marker";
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

export interface HeatmapRow {
  /** Tells rows with the same name apart. @default its `label` */
  id?: string;
  /** Its name, at the start of the row. */
  label: string;
  /** A second, quieter line under the name, such as an ID. */
  description?: string;
  /** The numbers that color the cells, one for each column. Nothing leaves the place open. */
  values: readonly (number | null)[];
  /**
   * What people read in each cell in place of its number: "7 of 10". Also in the tooltip and the
   * table. Nothing keeps the number.
   */
  texts?: readonly (string | null | undefined)[];
}

export interface HeatmapProps extends DrawnChartProps {
  /** The names along the top, in order: hours, months, shifts. */
  columns: readonly string[];
  /** One row for each name, with a value for each column. */
  rows: readonly HeatmapRow[];
  /** What the values are, in Title Case: "Trucks at the Gate". */
  valueLabel?: string;
  /** `diverging` colors both ways from a middle: change on last year. @default "sequential" */
  scale?: "sequential" | "diverging";
  /** The middle of a diverging scale. @default 0 */
  middle?: number;
  /** Writes the number in each cell. @default when there is room */
  showValues?: boolean;
  /** Of one row, in pixels. @default 32, or 44 when rows have a description */
  rowHeight?: number;
  /** @default "above" */
  readout?: Readout;
  /** Called with the `id` of the row, or its name without one, and the column of a cell. */
  onSelect?: (row: string, column: string) => void;
  /** The `id` of the row that is picked, or its name without one. */
  selectedRow?: string | null;
  /** Makes the name of each row a button, for example to open its detail below. */
  onRowSelect?: (row: string) => void;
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
  rowHeight,
  readout = "above",
  format = {},
  onSelect,
  selectedRow,
  onRowSelect,
  className,
}: HeatmapProps): ReactElement {
  const words = useWords("chart", chartWords);
  const own = useWords("heatmap", heatmapWords);
  const valueLabel = givenValue ?? words.amount;
  const cells = rows.flatMap((row, r) =>
    columns.map((column, c) => ({
      id: `${r}-${c}`,
      r,
      row: row.label,
      column,
      value: row.values[c] ?? null,
      text: row.texts?.[c] ?? undefined,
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
        rows: rows.map((row, r) => ({
          id: row.id ?? String(r),
          label: fullName(row),
          values: Object.fromEntries(columns.map((column, c) => [column, row.values[c] ?? null])),
          texts:
            row.texts &&
            Object.fromEntries(columns.map((column, c) => [column, row.texts?.[c] ?? undefined])),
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
  const longest = Math.max(
    0,
    ...cells.map((each) => (each.text ?? (each.value === null ? "" : tick(each.value))).length),
  );
  const names = Math.min(
    140,
    Math.max(
      24,
      ...rows.map((row) => Math.max(row.label.length, row.description?.length ?? 0) * 7),
    ),
  );
  const cell = ((measured || 640) - names - 12) / Math.max(1, columns.length);
  const written = showValues ?? cell >= longest * 7 + 10;
  const wide = Math.max(0, ...columns.map((column) => column.length)) * 6 + 6;
  const every = Math.max(1, Math.ceil(wide / cell));
  const tall = scope.height
    ? Math.min(64, (scope.height - 60) / Math.max(1, rows.length))
    : (rowHeight ?? (rows.some((row) => row.description) ? 44 : 32));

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
          const row = hit && rows[hit.r];
          if (row) onSelect(row.id ?? row.label, hit.column);
        })
      }
      marks={cells.map((each) => ({
        id: each.id,
        title: `${fullName(rows[each.r] as HeatmapRow)}, ${each.column}`,
        rows: [
          {
            key: "value",
            name: valueLabel,
            value: each.text ?? (each.value === null ? null : full(each.value)),
            // A number can roll, words can't.
            amount: each.text === undefined ? each.value : undefined,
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
              className="relative grid min-w-0"
              style={{
                gridTemplateColumns: `minmax(0, max-content) repeat(${columns.length}, minmax(0, 1fr))`,
              }}
            >
              <span aria-hidden="true" />
              {columns.map((column, c) => (
                <span
                  key={column}
                  aria-hidden="true"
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
                <div key={row.id ?? `${r} ${row.label}`} className="contents">
                  <RowName
                    row={row}
                    strong={at?.r === r}
                    picked={selectedRow != null && selectedRow === (row.id ?? row.label)}
                    onPick={onRowSelect}
                  />
                  {columns.map((column, c) => {
                    const id = `${r}-${c}`;
                    const value = row.values[c] ?? null;
                    const text = row.texts?.[c] ?? (value === null ? null : cellText(value));
                    return (
                      <span
                        key={column}
                        aria-hidden="true"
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
                              ? "border border-dashed border-drawing-join/60 text-plot-tick"
                              : appears,
                            active === id &&
                              "z-1 outline-2 outline-offset-1 outline-drawing-active",
                          )}
                        >
                          {written && text}
                        </span>
                      </span>
                    );
                  })}
                </div>
              ))}
              {selectedRow != null && (
                <Marker
                  axis="y"
                  watch={selectedRow}
                  inset={4}
                  className="start-0 rounded-full bg-item-marker"
                />
              )}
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

/** For the tooltip and the table, where the second line has no place of its own. */
const fullName = (row: HeatmapRow) =>
  row.description ? `${row.label}, ${row.description}` : row.label;

/** The name at the start of a row. Screen readers get it from the table, unless it is a button. */
function RowName({
  row,
  strong,
  picked,
  onPick,
}: {
  row: HeatmapRow;
  strong: boolean;
  picked: boolean;
  onPick?: (row: string) => void;
}): ReactElement {
  const inside = (
    <span className="flex min-w-0 flex-col text-start">
      <span className="truncate">{row.label}</span>
      {row.description && (
        <span className="truncate type-helper-01 font-normal text-plot-note">
          {row.description}
        </span>
      )}
    </span>
  );
  const look = cn(
    "flex max-w-36 min-w-0 items-center pe-2 type-label-01 text-plot-series-text",
    (strong || picked) && "font-semibold",
  );
  if (!onPick)
    return (
      <span
        aria-hidden="true"
        data-nav-current={picked || undefined}
        className={cn(look, picked && "ps-2.5")}
      >
        {inside}
      </span>
    );
  return (
    <button
      type="button"
      aria-pressed={picked}
      data-nav-current={picked || undefined}
      onClick={() => onPick(row.id ?? row.label)}
      className={cn(
        look,
        "cursor-pointer rounded-control ps-2.5 outline-none transition-colors duration-fast-02",
        "hover:bg-item-background-hover active:bg-item-background-active focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
        picked && "bg-item-background-selected",
      )}
    >
      {inside}
    </button>
  );
}
